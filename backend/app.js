const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');

// The order positions appear on the ballot. Any other position comes after these, by name.
const POSITION_ORDER = [
  'Chairperson', 'President', 'Vice Chairperson', 'Vice President', 'Secretary General', 'Secretary', 'Treasurer',
  'Organizing Secretary', 'Resources Manager', 'Public Relations Officer', 'Tech Lead', 'Social Media Lead',
  'DICT Representative',
].map((p) => p.toLowerCase());

const CODE_LIFETIME = 10 * 60 * 1000;
const CODE_ATTEMPTS = 5;
const RESEND_AFTER = 60 * 1000;
const HOUR = 60 * 60 * 1000;
const CODES_PER_HOUR = 5;
const ADMIN_FAILURES_PER_HOUR = 10;

class ApiError extends Error {
  constructor(status, message, extra = {}) {
    super(message);
    this.status = status;
    this.extra = extra;
  }
}

const byPosition = (a, b) => {
  const rank = (p) => {
    const i = POSITION_ORDER.indexOf(p.toLowerCase());
    return i === -1 ? POSITION_ORDER.length : i;
  };
  return rank(a) - rank(b) || a.localeCompare(b);
};

const sameSecret = (a, b) => {
  const hash = (s) => crypto.createHash('sha256').update(String(s)).digest();
  return crypto.timingSafeEqual(hash(a), hash(b));
};

const cleanAdmission = (value) => {
  const text = typeof value === 'string' ? value.trim().toUpperCase() : '';
  return /^\d{6}$/.test(text) ? `${text.slice(0, 2)}-${text.slice(2)}` : text;
};

const asDate = (name, value) => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) throw new Error(`${name} is not a date. Use a form like 2026-03-20T17:00:00+03:00`);
  return date;
};

/** Create the tables that are missing. Safe to run on every start. */
const prepareDatabase = (pool) => pool.query(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));

/**
 * pool: a pg Pool. findStudent(admissionNumber): the student's record on the DITA server.
 * sendCode(email, code): sends the sign-in email.
 */
function createApp({ pool, findStudent, sendCode, config, now = Date.now }) {
  const opensAt = asDate('ELECTION_OPENS_AT', config.opensAt);
  const closesAt = asDate('ELECTION_CLOSES_AT', config.closesAt);
  const codes = new Map(); // email -> { code, admissionNumber, expires, attempts }
  const sends = new Map(); // email or admission number -> times a code was sent
  let adminFailures = [];

  const app = express();
  app.disable('x-powered-by');
  app.use(cors({ origin: config.origins, methods: ['GET', 'POST'] }));
  app.use(express.json({ limit: '1mb' }));

  const route = (handler) => (req, res, next) => handler(req, res).catch(next);

  const transaction = async (work) => {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const result = await work(client);
      await client.query('COMMIT');
      return result;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  };

  const getPositions = async (db = pool) => {
    const { rows } = await db.query('SELECT DISTINCT position FROM candidates');
    return rows.map((r) => r.position).sort(byPosition);
  };

  const getPhase = (positions) => {
    if (positions.length === 0) return 'none';
    // Without an opening time, uploading the candidates must not start the vote
    if (!opensAt || now() < opensAt.getTime()) return 'upcoming';
    if (closesAt && now() >= closesAt.getTime()) return 'closed';
    return 'open';
  };

  const requireOpen = async () => {
    const phase = getPhase(await getPositions());
    if (phase === 'closed') throw new ApiError(403, 'Voting has closed.');
    if (phase !== 'open') throw new ApiError(403, 'Voting is not open yet.');
  };

  const requireVoter = async (req) => {
    let decoded;
    try {
      decoded = jwt.verify((req.headers.authorization || '').split(' ')[1] || '', config.jwtSecret, { algorithms: ['HS256'] });
    } catch {
      throw new ApiError(401, 'Your session has ended. Verify your email again.');
    }
    const { rows } = await pool.query(
      'SELECT email, admission_number, finished FROM voters WHERE email = $1 AND admission_number = $2',
      [decoded.email, decoded.admissionNumber]
    );
    // A new list of candidates clears the voters, so an old session can't carry over
    if (!rows.length) throw new ApiError(401, 'Your session has ended. Verify your email again.');
    return rows[0];
  };

  const limitSends = (key) => {
    const recent = (sends.get(key) || []).filter((t) => now() - t < HOUR);
    const wait = recent.length ? RESEND_AFTER - (now() - recent[recent.length - 1]) : 0;
    if (wait > 0) throw new ApiError(429, `Wait ${Math.ceil(wait / 1000)} seconds before asking for another code.`);
    if (recent.length >= CODES_PER_HOUR) throw new ApiError(429, 'Too many codes were sent. Try again in an hour.');
    return recent;
  };

  const forgetExpired = () => {
    for (const [email, entry] of codes) if (entry.expires < now()) codes.delete(email);
    for (const [key, times] of sends) if (now() - times[times.length - 1] > HOUR) sends.delete(key);
  };

  /** One admission number votes with one email, and the other way round. */
  const checkPairing = async (email, admissionNumber) => {
    const { rows } = await pool.query(
      'SELECT email, admission_number FROM voters WHERE email = $1 OR admission_number = $2',
      [email, admissionNumber]
    );
    if (rows.some((r) => r.email !== email)) {
      throw new ApiError(403, 'This admission number has already been used with another email.');
    }
    if (rows.some((r) => r.admission_number !== admissionNumber)) {
      throw new ApiError(403, 'This email has already been used with another admission number.');
    }
  };

  app.get('/api/election', route(async (req, res) => {
    const positions = await getPositions();
    const { rows } = await pool.query('SELECT CAST(COUNT(*) AS INTEGER) AS voted FROM voters WHERE finished');
    res.json({
      name: config.name,
      phase: getPhase(positions),
      opensAt,
      closesAt,
      membersOnly: config.membersOnly,
      positions,
      voted: rows[0].voted,
    });
  }));

  app.get('/api/candidates', route(async (req, res) => {
    const { rows } = await pool.query('SELECT id, name, position, course, image_url, manifesto FROM candidates ORDER BY name');
    res.json(rows.sort((a, b) => byPosition(a.position, b.position)));
  }));

  app.post('/api/auth/send-otp', route(async (req, res) => {
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const admissionNumber = cleanAdmission(req.body.admissionNumber);
    if (!/^[^\s@]+@daystar\.ac\.ke$/.test(email)) throw new ApiError(400, 'Use your @daystar.ac.ke student email.');
    if (!admissionNumber) throw new ApiError(400, 'Enter your admission number.');
    if (getPhase(await getPositions()) !== 'closed') await requireOpen();

    forgetExpired();
    const sentToEmail = limitSends(email);
    const sentToNumber = limitSends(admissionNumber);

    let student;
    try {
      student = await findStudent(admissionNumber);
    } catch (err) {
      console.error('Could not check a student with the DITA server:', err.message);
      throw new ApiError(503, "We can't check student records right now. Please try again shortly.");
    }
    if (!student.is_user) {
      throw new ApiError(403, 'This admission number is not registered in the DITA app. Register in the app first, then vote.');
    }
    if (student.email && student.email.toLowerCase() !== email) {
      throw new ApiError(403, 'Use the student email on your DITA app account.');
    }
    if (config.membersOnly && !student.is_member) {
      throw new ApiError(403, 'Only paid-up DITA members can vote. Renew your membership in the app first.');
    }
    await checkPairing(email, admissionNumber);

    const code = String(crypto.randomInt(100000, 1000000));
    sends.set(email, [...sentToEmail, now()]);
    sends.set(admissionNumber, [...sentToNumber, now()]);
    try {
      await sendCode(email, code);
    } catch (err) {
      console.error('Could not send a code:', err.message);
      sends.set(email, sentToEmail);
      sends.set(admissionNumber, sentToNumber);
      throw new ApiError(502, "We couldn't send the email. Please try again.");
    }
    codes.set(email, { code, admissionNumber, expires: now() + CODE_LIFETIME, attempts: 0 });
    res.json({ expiresIn: CODE_LIFETIME / 1000, resendIn: RESEND_AFTER / 1000 });
  }));

  app.post('/api/auth/verify-otp', route(async (req, res) => {
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const entry = codes.get(email);
    if (!entry || entry.expires < now()) throw new ApiError(400, 'This code has expired. Ask for a new one.');
    if (typeof req.body.otp !== 'string' || !sameSecret(entry.code, req.body.otp)) {
      entry.attempts += 1;
      if (entry.attempts >= CODE_ATTEMPTS) {
        codes.delete(email);
        throw new ApiError(400, 'Too many wrong codes. Ask for a new one.');
      }
      throw new ApiError(400, "That code isn't right. Check the email and try again.");
    }
    codes.delete(email);
    const { admissionNumber } = entry;
    await pool.query('INSERT INTO voters (email, admission_number) VALUES ($1, $2) ON CONFLICT DO NOTHING', [email, admissionNumber]);
    await checkPairing(email, admissionNumber);
    res.json({ token: jwt.sign({ email, admissionNumber }, config.jwtSecret, { expiresIn: '1h' }) });
  }));

  app.get('/api/ballot', route(async (req, res) => {
    const voter = await requireVoter(req);
    res.json({ admissionNumber: voter.admission_number, finished: voter.finished });
  }));

  // The whole ballot at once, with positions left out if the voter skipped them. It can't be changed afterwards.
  app.post('/api/ballot', route(async (req, res) => {
    const voter = await requireVoter(req);
    await requireOpen();
    const ids = req.body.candidateIds;
    if (!Array.isArray(ids) || ids.some((id) => !Number.isInteger(id) || id < 1 || id > 2147483647)) {
      throw new ApiError(400, 'The ballot could not be read.');
    }
    await transaction(async (db) => {
      // Marking the voter first makes a second ballot sent at the same moment wait, then fail
      const marked = await db.query(
        'UPDATE voters SET finished = TRUE WHERE email = $1 AND NOT finished RETURNING email', [voter.email]
      );
      if (!marked.rows.length) throw new ApiError(409, 'You have already voted.');
      const { rows } = await db.query('SELECT id, position FROM candidates WHERE id = ANY($1::int[])', [ids]);
      if (rows.length !== ids.length) throw new ApiError(400, 'A candidate on your ballot is no longer standing. Reload the page and choose again.');
      if (new Set(rows.map((r) => r.position)).size !== rows.length) {
        throw new ApiError(400, 'Choose one candidate for each position.');
      }
      // The choices are stored without the voter, so nobody can look up who chose whom
      for (const id of ids) await db.query('INSERT INTO ballots (candidate_id) VALUES ($1)', [id]);
    });
    res.json({ finished: true });
  }));

  app.get('/api/results', route(async (req, res) => {
    const voter = await requireVoter(req);
    if (!voter.finished && getPhase(await getPositions()) !== 'closed') {
      throw new ApiError(403, 'Results open once you have voted.');
    }
    const { rows } = await pool.query(
      `SELECT c.id, c.name, c.position, c.image_url, CAST(COUNT(b.id) AS INTEGER) AS vote_count
       FROM candidates c LEFT JOIN ballots b ON b.candidate_id = c.id
       GROUP BY c.id ORDER BY vote_count DESC, c.name`
    );
    res.json(rows.sort((a, b) => byPosition(a.position, b.position)));
  }));

  app.post('/api/admin/candidates/bulk', route(async (req, res) => {
    adminFailures = adminFailures.filter((t) => now() - t < HOUR);
    if (adminFailures.length >= ADMIN_FAILURES_PER_HOUR) throw new ApiError(429, 'Too many wrong keys. Try again in an hour.');
    // An unset key must lock the door, not open it
    if (!config.adminKey || !sameSecret(config.adminKey, req.headers['x-internal-key'] || '')) {
      adminFailures.push(now());
      throw new ApiError(403, "That admin key isn't right.");
    }
    const text = (value) => (typeof value === 'string' ? value.trim() : '');
    const candidates = (Array.isArray(req.body.candidates) ? req.body.candidates : []).map((c) => ({
      name: text(c?.name), position: text(c?.position), course: text(c?.course),
      manifesto: text(c?.manifesto), image_url: text(c?.image_url),
    }));
    if (!candidates.length) throw new ApiError(400, 'The file has no candidates.');
    candidates.forEach((c, i) => {
      if (!c.name || !c.position) throw new ApiError(400, `Candidate ${i + 1} needs a name and a position.`);
      if (c.image_url && !/^https:\/\/\S+$/.test(c.image_url)) {
        throw new ApiError(400, `The photo for ${c.name} must be a link starting with https://`);
      }
    });

    const oldVotes = await pool.query("SELECT to_regclass('votes') AS found");
    const votes = await transaction(async (db) => {
      await db.query('LOCK TABLE ballots IN ACCESS EXCLUSIVE MODE');
      let { count } = (await db.query('SELECT CAST(COUNT(*) AS INTEGER) AS count FROM ballots')).rows[0];
      // Votes from before ballots were anonymous
      if (oldVotes.rows[0].found) {
        count += (await db.query('SELECT CAST(COUNT(*) AS INTEGER) AS count FROM votes')).rows[0].count;
      }
      if (count && req.body.deleteVotes !== true) {
        throw new ApiError(409, `This would delete ${count} ${count === 1 ? 'vote' : 'votes'} already cast.`, { votes: count });
      }
      await db.query('TRUNCATE candidates, ballots, voters RESTART IDENTITY CASCADE');
      for (const c of candidates) {
        await db.query(
          'INSERT INTO candidates (name, position, course, manifesto, image_url) VALUES ($1, $2, $3, $4, $5)',
          [c.name, c.position, c.course || null, c.manifesto || null, c.image_url || null]
        );
      }
      return count;
    });
    res.json({ candidates: candidates.length, votesDeleted: votes });
  }));

  app.use((req, res) => res.status(404).json({ error: 'Not found' }));

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err instanceof ApiError) return res.status(err.status).json({ error: err.message, ...err.extra });
    if (err.status && err.status < 500) return res.status(err.status).json({ error: 'The request could not be read.' });
    console.error(err);
    return res.status(500).json({ error: 'Something went wrong on our side. Please try again.' });
  });

  return app;
}

module.exports = { createApp, prepareDatabase };
