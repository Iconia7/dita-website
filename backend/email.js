const escape = (text) => String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** The sign-in email. It looks like the DITA server's emails (apps/website/templates/website/email.html there). */
function codeEmail(code, electionName) {
  const name = escape(electionName);
  return {
    subject: `${code} is your DITA election code`,
    text: `${electionName}\n\nYour code is ${code}. Enter it on the website to open your ballot.\n\nIt expires in 10 minutes. Never share it: DITA will not ask you for it. If you didn't ask for a code, ignore this email.`,
    html: `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="light"><title>${name}</title></head>
<body style="margin:0;padding:0;background:#EDF0F5">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#EDF0F5;font-family:Inter,'Segoe UI',Arial,sans-serif;color:#0E1726">
<tr><td align="center" style="padding:28px 14px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:540px;background:#FFFFFF;border-radius:28px;overflow:hidden">
<tr><td style="background:#003366;border-bottom:6px solid #F4C23B;padding:26px 30px">
<img src="https://dita.co.ke/images/wordmark.png" width="95" height="28" alt="DITA" style="display:block;border:0;color:#FFFFFF;font-size:24px;font-weight:bold">
</td></tr>
<tr><td style="padding:32px 30px">
<p style="margin:0;font-size:12px;font-weight:bold;letter-spacing:1.4px;text-transform:uppercase;color:#7A5600">${name}</p>
<h1 style="margin:8px 0 0;font-size:28px;line-height:1.15;letter-spacing:-0.6px">Your voting code</h1>
<p style="margin:12px 0 0;font-size:16px;line-height:1.6;color:#4F5D73">Enter this code on the website to open your ballot.</p>
<p style="margin:24px 0 0;padding:22px 10px;background:#EDF0F5;border-radius:20px;text-align:center;font-size:38px;line-height:1.2;font-weight:bold;letter-spacing:9px;color:#003366">${escape(code)}</p>
<p style="margin:24px 0 0;font-size:14px;line-height:1.6;color:#4F5D73">It expires in 10 minutes. Never share it: DITA will not ask you for it. If you didn't ask for a code, ignore this email.</p>
</td></tr>
</table>
<p style="margin:20px 0 0;font-size:13px;line-height:1.6;color:#5F6E84">Daystar Information Technology Association<br><a href="https://dita.co.ke" style="color:#003366;font-weight:bold;text-decoration:none">dita.co.ke</a></p>
</td></tr>
</table>
</body>
</html>`,
  };
}

module.exports = { codeEmail };
