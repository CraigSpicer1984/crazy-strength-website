/**
 * Cloudflare Pages Function: /api/miles
 * GET  - returns all entries + totals
 * POST - adds a new mileage entry
 * Requires KV binding: FUNDRAISER_KV
 * Bind in Cloudflare Pages → Settings → Functions → KV namespace bindings
 *   Variable name: FUNDRAISER_KV  →  Namespace: crazy-strength-fundraiser
 */

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json' },
  });
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS });
}

export async function onRequestGet(context) {
  try {
    const raw = await context.env.FUNDRAISER_KV.get('entries');
    const entries = raw ? JSON.parse(raw) : [];
    const totalMiles = entries.reduce((s, e) => s + e.miles, 0);
    return json({ entries, totalMiles });
  } catch (err) {
    return json({ error: 'Failed to load entries' }, 500);
  }
}

export async function onRequestPost(context) {
  try {
    const body = await context.request.json();
    const { name, activity, miles } = body;

    if (!name || !name.trim()) return json({ error: 'Name is required' }, 400);
    if (!miles || isNaN(miles) || Number(miles) <= 0) return json({ error: 'Miles must be a positive number' }, 400);

    const raw = await context.env.FUNDRAISER_KV.get('entries');
    const entries = raw ? JSON.parse(raw) : [];

    const entryDate = body.date && /^\d{4}-\d{2}-\d{2}$/.test(body.date) ? body.date : new Date().toISOString().split('T')[0];

    const entry = {
      id: Date.now(),
      name: name.trim().substring(0, 100),
      activity: (activity || 'Walking').trim().substring(0, 100),
      miles: Math.round(Number(miles) * 10) / 10,
      date: entryDate,
    };

    entries.unshift(entry); // newest first
    await context.env.FUNDRAISER_KV.put('entries', JSON.stringify(entries));

    const totalMiles = entries.reduce((s, e) => s + e.miles, 0);
    return json({ success: true, entry, totalMiles });
  } catch (err) {
    return json({ error: 'Failed to save entry' }, 500);
  }
}
