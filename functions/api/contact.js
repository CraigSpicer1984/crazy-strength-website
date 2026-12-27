/**
 * Cloudflare Pages Function: POST /api/contact
 * Emails a contact form enquiry to the gym through Brevo.
 * Requires environment variable: BREVO_API_KEY (already used by /api/subscribe).
 */
const TO = 'contact@crazystrength.co.uk';
const FROM = 'craig@crazystrength.co.uk'; // verified Brevo sender
const ORIGINS = ['https://crazystrength.co.uk', 'https://www.crazystrength.co.uk'];

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}

const line = (v, max) => String(v || '').replace(/[\r\n]+/g, ' ').trim().slice(0, max);

export async function onRequestPost(context) {
  try {
    const origin = context.request.headers.get('Origin');
    if (origin && !ORIGINS.includes(origin)) return json({ error: 'Not allowed' }, 403);

    const body = await context.request.json();

    // Hidden field that people never see. Bots fill it in, so drop those quietly.
    if (body.website) return json({ ok: true });

    const name = line(body.name, 120);
    const email = line(body.email, 200);
    const phone = line(body.phone, 40);
    const service = line(body.service, 80);
    const message = String(body.message || '').trim().slice(0, 5000);

    if (!name || !service || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return json({ error: 'Missing or invalid details' }, 400);
    }
    if (!context.env.BREVO_API_KEY) return json({ error: 'Server configuration error' }, 500);

    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': context.env.BREVO_API_KEY,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        sender: { name: 'Crazy Strength Website', email: FROM },
        to: [{ email: TO }],
        replyTo: { email, name },
        subject: `Website enquiry: ${service} - ${name}`,
        textContent: [
          `Name: ${name}`,
          `Email: ${email}`,
          `Phone: ${phone || 'Not given'}`,
          `Interested in: ${service}`,
          '',
          message,
          '',
          'Sent from the contact form at crazystrength.co.uk/contact. Reply to this email to answer them directly.',
        ].join('\n'),
        tags: ['website-enquiry'],
      }),
    });

    if (!res.ok) {
      console.error('Brevo error:', res.status, await res.text());
      return json({ error: 'Could not send' }, 502);
    }
    return json({ ok: true });
  } catch (err) {
    console.error('Contact function error:', err);
    return json({ error: 'Server error' }, 500);
  }
}
