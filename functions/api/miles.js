/**
 * Cloudflare Pages Function: /api/miles
 * GET  - returns all entries (each with its team) + totals
 * POST - adds a new mileage entry
 * Requires KV binding: FUNDRAISER_KV
 * Bind in Cloudflare Pages → Settings → Functions → KV namespace bindings
 *   Variable name: FUNDRAISER_KV  →  Namespace: crazy-strength-fundraiser
 */

import { TEAMS, teamFor, teamForName, ENTRIES_CLOSE } from '../_teams.js';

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
    const stored = raw ? JSON.parse(raw) : [];
    // Team is worked out on the way out, so older entries join a team without rewriting stored data.
    const entries = stored.map(e => ({ ...e, team: teamFor(e) }));
    const totalMiles = entries.reduce((s, e) => s + e.miles, 0);
    return json({ entries, totalMiles, teams: TEAMS });
  } catch (err) {
    return json({ error: 'Failed to load entries' }, 500);
  }
}

export async function onRequestPost(context) {
  if (Date.now() >= ENTRIES_CLOSE) {
    return json({ error: 'Entries are now closed. Thank you to everyone who walked.', closed: true }, 403);
  }
  try {
    const body = await context.request.json();
    const { name, activity, miles } = body;
    const team = teamFor({ name, team: body.team });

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
    if (team) entry.team = team;

    entries.unshift(entry); // newest first
    await context.env.FUNDRAISER_KV.put('entries', JSON.stringify(entries));

    const totalMiles = entries.reduce((s, e) => s + e.miles, 0);
    return json({ success: true, entry, totalMiles });
  } catch (err) {
    return json({ error: 'Failed to save entry' }, 500);
  }
}
