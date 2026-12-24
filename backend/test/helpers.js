const { PGlite } = require('@electric-sql/pglite');
const { createApp, prepareDatabase } = require('../app');

/** A real Postgres running in memory, with the parts of a pg Pool the server uses. */
function memoryPool() {
  const db = new PGlite();
  const query = async (sql, params) => (params ? db.query(sql, params) : (await db.exec(sql)).at(-1));
  return { query, connect: async () => ({ query, release() {} }), end: () => db.close() };
}

const CANDIDATES = [
  { name: 'Ann', position: 'Treasurer' },
  { name: 'Ben', position: 'Chairperson', course: 'Year 3 · BBIT', manifesto: 'Talks, and more' },
  { name: 'Cat', position: 'Chairperson' },
];

/** The server on a free port, with students and emails held in memory and a clock that can be moved. */
async function startServer({ config = {}, before } = {}) {
  const pool = memoryPool();
  if (before) await pool.query(before);
  await prepareDatabase(pool);
  const state = {
    time: Date.now(),
    codes: {},
    students: { '23-0001': { is_user: true, email: null }, '23-0002': { is_user: true, email: 'two@daystar.ac.ke' } },
  };
  const app = createApp({
    pool,
    findStudent: async (n) => {
      if (state.studentsDown) throw new Error('down');
      return state.students[n] || { is_user: false };
    },
    sendCode: async (email, code) => { state.codes[email] = code; },
    now: () => state.time,
    config: { name: 'Test election', opensAt: '2020-01-01T00:00:00+03:00', jwtSecret: 'x'.repeat(32), adminKey: 'admin-key', origins: ['https://dita.co.ke'], ...config },
  });
  const server = await new Promise((resolve) => { const s = app.listen(0, () => resolve(s)); });
  const call = async (method, path, { body, token, headers } = {}) => {
    const response = await fetch(`http://127.0.0.1:${server.address().port}/api${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }), ...headers },
      body: body && JSON.stringify(body),
    });
    return { status: response.status, data: await response.json() };
  };
  const upload = (candidates = CANDIDATES, extra = {}) =>
    call('POST', '/admin/candidates/bulk', { body: { candidates, ...extra }, headers: { 'X-Internal-Key': 'admin-key' } });
  const signIn = async (email, admissionNumber) => {
    const sent = await call('POST', '/auth/send-otp', { body: { email, admissionNumber } });
    if (sent.status !== 200) return sent;
    return call('POST', '/auth/verify-otp', { body: { email, otp: state.codes[email.toLowerCase()] } });
  };
  const close = async () => { server.close(); server.closeAllConnections(); await pool.end(); };
  return { pool, state, call, upload, signIn, close };
}

module.exports = { startServer, CANDIDATES };
