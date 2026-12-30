// Emails a contact form message to the Kijijini mailbox through Resend.
// Needs the RESEND_API_KEY environment variable, set in Vercel and never in this repository.
import { createHash } from 'node:crypto';

const TO = 'info@kijijini.africa';
// Resend's shared address only delivers to the email that owns the Resend account, so that account must be TO.
// Once kijijini.africa is verified in Resend, change this to 'Kijijini website <website@kijijini.africa>'.
const FROM = 'Kijijini website <onboarding@resend.dev>';
const LIMITS = { name: 100, email: 200, topic: 100, message: 5000 };

const reply = (status, error) => Response.json(error ? { error } : { ok: true }, { status });

export async function POST(request) {
  // Only accept messages posted from the site's own pages.
  const origin = request.headers.get('origin');
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== request.headers.get('host')) return reply(403, 'forbidden');

  let form;
  try { form = await request.json(); } catch { return reply(400, 'invalid'); }
  if (!form || typeof form !== 'object') return reply(400, 'invalid');

  // People never see the "website" box. Spam bots fill it in, so pretend it worked and drop the message.
  if (form.website) return reply(200);

  const clean = {};
  for (const [key, max] of Object.entries(LIMITS)) {
    const value = typeof form[key] === 'string' ? form[key].trim() : '';
    if (!value || value.length > max) return reply(400, 'invalid');
    clean[key] = key === 'message' ? value : value.replace(/\s+/g, ' ');
  }
  if (!/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(clean.email)) return reply(400, 'invalid');

  if (!process.env.RESEND_API_KEY) {
    console.error('RESEND_API_KEY is not set');
    return reply(503, 'unavailable');
  }

  const body = JSON.stringify({
    from: FROM,
    to: [TO],
    reply_to: clean.email,
    subject: `Website enquiry from ${clean.name}: ${clean.topic}`,
    text: `${clean.message}\n\nName: ${clean.name}\nEmail: ${clean.email}\nInterested in: ${clean.topic}\n\nPress Reply to answer ${clean.name} directly.`
  });
  try {
    const sent = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
        // The same message sent twice (a retry or double click) arrives once.
        'Idempotency-Key': 'contact/' + createHash('sha256').update(body).digest('hex')
      },
      body,
      signal: AbortSignal.timeout(10000)
    });
    if (sent.ok) return reply(200);
    console.error('Resend refused the message:', sent.status, (await sent.json().catch(() => ({}))).name);
  } catch (err) {
    console.error('Could not reach Resend:', err.name);
  }
  return reply(502, 'unavailable');
}
