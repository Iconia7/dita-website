const { test } = require('node:test');
const assert = require('node:assert/strict');
const { codeEmail } = require('../email');
const { startServer } = require('./helpers');

test('the code email shows the code and escapes the election name', () => {
  const email = codeEmail('123456', 'Science & Tech <2027>');
  for (const part of [email.subject, email.text, email.html]) assert.match(part, /123456/);
  assert.match(email.html, /Science &#38; Tech &#60;2027&#62;/);
});

const election = (name, options, body) => test(name, async (t) => {
  const s = await startServer(options);
  t.after(s.close);
  await body(s);
});

const idOf = async (s, name) => (await s.call('GET', '/candidates')).data.find((c) => c.name === name).id;

const vote = async (s, token, ...names) =>
  s.call('POST', '/ballot', { token, body: { candidateIds: await Promise.all(names.map((n) => idOf(s, n))) } });

election('a voter casts a ballot with a position skipped and sees results', {}, async (s) => {
  await s.upload();
  const { token } = (await s.signIn('One@daystar.ac.ke', '230001')).data;
  assert.deepEqual((await s.call('GET', '/election')).data.positions, ['Chairperson', 'Treasurer']);
  assert.equal((await s.call('GET', '/results', { token })).status, 403);

  assert.equal((await vote(s, token, 'Ben')).status, 200);
  assert.equal((await vote(s, token, 'Cat')).status, 409);
  assert.deepEqual((await s.call('GET', '/ballot', { token })).data, { admissionNumber: '23-0001', finished: true });
  const results = (await s.call('GET', '/results', { token })).data;
  assert.deepEqual(results.map((r) => [r.name, r.vote_count]), [['Ben', 1], ['Cat', 0], ['Ann', 0]]);
  assert.equal((await s.call('GET', '/election')).data.voted, 1);
});

election('a refused ballot stores nothing and can be sent again', {}, async (s) => {
  await s.upload();
  const { token } = (await s.signIn('one@daystar.ac.ke', '23-0001')).data;
  assert.equal((await vote(s, token, 'Ben', 'Cat')).status, 400, 'two for one position');
  assert.equal((await vote(s, token, 'Ben', 'Ben')).status, 400, 'the same one twice');
  assert.equal((await s.call('POST', '/ballot', { token, body: { candidateIds: [999] } })).status, 400);
  assert.equal((await s.call('POST', '/ballot', { token, body: { candidateIds: '1' } })).status, 400);
  assert.equal((await s.call('POST', '/ballot', { body: { candidateIds: [] } })).status, 401);
  assert.equal((await vote(s, token, 'Ben', 'Ann')).status, 200);
  assert.equal((await s.pool.query('SELECT * FROM ballots', [])).rows.length, 2);
});

election('stored ballots say nothing about the voter', {}, async (s) => {
  await s.upload();
  const { rows } = await s.pool.query("SELECT column_name FROM information_schema.columns WHERE table_name = 'ballots'", []);
  assert.deepEqual(rows.map((r) => r.column_name).sort(), ['candidate_id', 'id']);
});

election('one admission number votes with one email', {}, async (s) => {
  await s.upload();
  assert.equal((await s.signIn('one@daystar.ac.ke', '23-0001')).status, 200);
  s.state.time += 61_000;
  const other = await s.signIn('friend@daystar.ac.ke', '23-0001');
  assert.equal(other.status, 403);
  assert.match(other.data.error, /another email/);
});

election('sign-in is refused for the wrong people', {}, async (s) => {
  await s.upload();
  assert.equal((await s.signIn('one@gmail.com', '23-0001')).status, 400);
  assert.equal((await s.signIn('x@daystar.ac.ke', '99-9999')).status, 403);
  assert.equal((await s.signIn('x@daystar.ac.ke', '23-0002')).status, 403, "someone else's admission number");
  s.state.studentsDown = true;
  assert.equal((await s.signIn('one@daystar.ac.ke', '23-0001')).status, 503);
});

election('only members can vote when the election says so', { config: { membersOnly: true } }, async (s) => {
  await s.upload();
  assert.equal((await s.signIn('one@daystar.ac.ke', '23-0001')).status, 403);
  s.state.students['23-0001'].is_member = true;
  assert.equal((await s.signIn('one@daystar.ac.ke', '23-0001')).status, 200);
});

election('a code cannot be guessed, reused or asked for endlessly', {}, async (s) => {
  await s.upload();
  const body = { email: 'one@daystar.ac.ke', admissionNumber: '23-0001' };
  await s.call('POST', '/auth/send-otp', { body });
  assert.equal((await s.call('POST', '/auth/send-otp', { body })).status, 429);
  const otp = s.state.codes[body.email];
  for (let i = 0; i < 5; i += 1) await s.call('POST', '/auth/verify-otp', { body: { email: body.email, otp: '000000' } });
  assert.equal((await s.call('POST', '/auth/verify-otp', { body: { email: body.email, otp } })).status, 400);

  s.state.time += 61_000;
  await s.call('POST', '/auth/send-otp', { body });
  s.state.time += 601_000;
  assert.equal((await s.call('POST', '/auth/verify-otp', { body: { email: body.email, otp: s.state.codes[body.email] } })).status, 400);
});

election('voting follows the opening and closing times',
  { config: { opensAt: '2030-01-01T08:00:00+03:00', closesAt: '2030-01-01T17:00:00+03:00' } }, async (s) => {
    const at = (iso) => { s.state.time = Date.parse(iso); };
    const phase = async () => (await s.call('GET', '/election')).data.phase;
    assert.equal(await phase(), 'none');
    await s.upload();
    assert.equal(await phase(), 'upcoming');
    assert.equal((await s.signIn('one@daystar.ac.ke', '23-0001')).status, 403);
    at('2030-01-01T12:00:00+03:00');
    const { token } = (await s.signIn('one@daystar.ac.ke', '23-0001')).data;
    at('2030-01-01T17:00:00+03:00');
    assert.equal(await phase(), 'closed');
    assert.equal((await vote(s, token, 'Ben')).status, 403);
    assert.equal((await s.call('GET', '/results', { token })).status, 200, 'results open to every verified voter');
  });

election('voting stays shut until an opening time is set', { config: { opensAt: '' } }, async (s) => {
  await s.upload();
  assert.equal((await s.call('GET', '/election')).data.phase, 'upcoming');
  assert.equal((await s.signIn('one@daystar.ac.ke', '23-0001')).status, 403);
});

election('uploading candidates needs the key, checks the file and protects votes', {}, async (s) => {
  const body = { candidates: [{ name: 'Mallory', position: 'Chairperson' }] };
  assert.equal((await s.call('POST', '/admin/candidates/bulk', { body })).status, 403);
  assert.equal((await s.upload([])).status, 400);
  assert.equal((await s.upload([{ name: 'No position' }])).status, 400);
  await s.upload();
  const { token } = (await s.signIn('one@daystar.ac.ke', '23-0001')).data;
  await vote(s, token, 'Ben');
  const refused = await s.upload(body.candidates);
  assert.deepEqual([refused.status, refused.data.votes], [409, 1]);
  assert.equal((await s.call('GET', '/candidates')).data.length, 3);
  assert.deepEqual((await s.upload(body.candidates, { deleteVotes: true })).data, { candidates: 1, votesDeleted: 1 });
  assert.equal((await s.call('GET', '/ballot', { token })).status, 401, 'old sessions end');
});

election('an unset admin key refuses everyone', { config: { adminKey: undefined } }, async (s) => {
  assert.equal((await s.call('POST', '/admin/candidates/bulk', { body: { candidates: [] } })).status, 403);
  assert.equal((await s.call('POST', '/admin/candidates/bulk', { body: {}, headers: { 'X-Internal-Key': 'undefined' } })).status, 403);
});

const OLD_TABLES = `
  CREATE TABLE candidates (id SERIAL PRIMARY KEY, name VARCHAR(255) NOT NULL, position VARCHAR(255) NOT NULL,
    image_url TEXT, manifesto TEXT, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
  CREATE TABLE votes (id SERIAL PRIMARY KEY, voter_email VARCHAR(255) NOT NULL,
    candidate_id INTEGER REFERENCES candidates(id), position VARCHAR(255) NOT NULL, UNIQUE(voter_email, position));
  INSERT INTO candidates (name, position) VALUES ('Old', 'Chairperson');
  INSERT INTO votes (voter_email, candidate_id, position) VALUES ('a@daystar.ac.ke', 1, 'Chairperson');`;

election('an older database is upgraded without losing its votes', { before: OLD_TABLES }, async (s) => {
  assert.equal((await s.call('GET', '/candidates')).data[0].name, 'Old');
  assert.equal((await s.upload()).status, 409);
  assert.equal((await s.pool.query('SELECT * FROM votes', [])).rows.length, 1);
});
