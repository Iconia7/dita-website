const nodemailer = require('nodemailer');
const { Pool } = require('pg');
require('dotenv').config();
const { createApp, prepareDatabase } = require('./app');

const { env } = process;

const missing = ['DATABASE_URL', 'JWT_SECRET', 'INTERNAL_API_KEY', 'DJANGO_API_URL', 'EMAIL_HOST', 'EMAIL_USER', 'EMAIL_PASS']
  .filter((name) => !env[name]);
if (missing.length) {
  console.error(`Set these in .env first: ${missing.join(', ')}`);
  process.exit(1);
}
if (env.JWT_SECRET.length < 32) {
  console.error('JWT_SECRET must be a random text of at least 32 characters. Make one with: openssl rand -hex 32');
  process.exit(1);
}

const pool = new Pool({ connectionString: env.DATABASE_URL });
pool.on('error', (err) => console.error('Database connection lost:', err.message));

const port = Number(env.EMAIL_PORT) || 587;
const transporter = nodemailer.createTransport({
  host: env.EMAIL_HOST,
  port,
  secure: port === 465,
  auth: { user: env.EMAIL_USER, pass: env.EMAIL_PASS },
});

const findStudent = async (admissionNumber) => {
  const url = new URL('/api/verify-voter/', env.DJANGO_API_URL);
  url.searchParams.set('admission_number', admissionNumber);
  const response = await fetch(url, {
    headers: { 'X-Internal-Key': env.INTERNAL_API_KEY },
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
};

const sendCode = (email, code) => transporter.sendMail({
  from: `"DITA Elections" <${env.EMAIL_USER}>`,
  to: email,
  subject: `${code} is your DITA election code`,
  text: `Your DITA election code is ${code}.\n\nIt expires in 10 minutes. If you didn't ask for it, ignore this email.`,
  html: `<div style="font-family:Arial,sans-serif;max-width:480px;padding:28px;background:#EDF0F5;border-radius:20px;color:#0E1726">
    <h2 style="margin:0 0 12px;color:#003366">DITA elections</h2>
    <p style="margin:0">Your code is:</p>
    <p style="margin:16px 0;font-size:34px;font-weight:bold;letter-spacing:6px;color:#003366">${code}</p>
    <p style="margin:0;color:#4F5D73;font-size:14px">It expires in 10 minutes. If you didn't ask for it, ignore this email.</p>
  </div>`,
});

const app = createApp({
  pool,
  findStudent,
  sendCode,
  config: {
    name: env.ELECTION_NAME || 'DITA General Elections',
    opensAt: env.ELECTION_OPENS_AT,
    closesAt: env.ELECTION_CLOSES_AT,
    membersOnly: env.MEMBERS_ONLY === 'true',
    jwtSecret: env.JWT_SECRET,
    adminKey: env.INTERNAL_API_KEY,
    origins: (env.FRONTEND_URL || 'https://dita.co.ke,https://www.dita.co.ke').split(',').map((o) => o.trim().replace(/\/$/, '')),
  },
});

const start = async () => {
  // The database container can take a few seconds longer to start than this one
  for (let attempt = 1; ; attempt += 1) {
    try {
      await prepareDatabase(pool);
      break;
    } catch (err) {
      if (attempt === 10) throw err;
      console.error(`Database not ready (${err.message}), trying again`);
      await new Promise((resolve) => { setTimeout(resolve, 3000); });
    }
  }
  const listenOn = env.PORT || 5000;
  app.listen(listenOn, () => console.log(`Server running on port ${listenOn}`));
};

start().catch((err) => {
  console.error('Could not start:', err.message);
  process.exit(1);
});
