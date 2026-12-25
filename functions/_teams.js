/**
 * Internal teams for the Walking Home for Christmas fundraiser.
 * New entries carry the team picked on the form. Entries logged before
 * teams existed are matched by name here (case and spacing ignored).
 * Not a route: Cloudflare Pages ignores files starting with "_".
 */
// Entries close at the end of 25 December 2026 (UK time is UTC in December).
export const ENTRIES_CLOSE = Date.parse('2026-12-26T00:00:00Z');

export const TEAMS = ['Powerlifting', 'Weightlifting', 'Ladies That Lift', 'Coaching Team', 'B-Fit'];

const NAMES = {
  'rosemay venus': 'Weightlifting',
  'rosemary venus': 'Weightlifting',
  'karl dyderski': 'Weightlifting',
  'vicki sheps': 'Weightlifting',
  'pip moody': 'Weightlifting',
  'rachel grey': 'Weightlifting',
  'rachel gray': 'Weightlifting',

  'debbie c': 'Powerlifting',
  'pauline hopkins': 'Powerlifting',
  'dave sherwin': 'Powerlifting',
  'david sherwin': 'Powerlifting',
  'amanda dunning': 'Powerlifting',
  'hannah sherwin': 'Powerlifting',
  'james collette': 'Powerlifting',
  'iris daunt-withers': 'Powerlifting',
  'graeme deeley': 'Powerlifting',
  'graeme deeley0': 'Powerlifting',
  'powerpuffs': 'Powerlifting',
  'kelly': 'Powerlifting',
  'natalie lovejoy': 'Powerlifting',
  'cj farrow': 'Powerlifting',
  'karen gooch': 'Powerlifting',

  'beccy mccoy': 'Ladies That Lift',
  'emma danby': 'Ladies That Lift',
  'roni vaughan': 'Ladies That Lift',
  'bettina sim': 'Ladies That Lift',
  'maureen batty': 'Ladies That Lift',

  'ann parry': 'B-Fit',
  'anne parry': 'B-Fit',
  'emma stevens': 'B-Fit',
  'samantha ward': 'B-Fit',
  'sam ward': 'B-Fit',

  'louise jones': 'Coaching Team',
  'rae stanley': 'Coaching Team',
  'craig spicer': 'Coaching Team',
  'pip fox': 'Coaching Team',
  'lauren pitt': 'Coaching Team',
  'dan ling': 'Coaching Team',
  'dan': 'Coaching Team',
  'sarah': 'Coaching Team',
};

export function normName(name) {
  return String(name || '').trim().replace(/\s+/g, ' ').toLowerCase();
}

// Some people are assigned to a team by name no matter what they picked on the form.
const FIXED = new Set(['B-Fit']);

export function teamFor(entry) {
  const byName = NAMES[normName(entry && entry.name)];
  if (FIXED.has(byName)) return byName;
  if (entry && TEAMS.includes(entry.team)) return entry.team;
  return NAMES[normName(entry && entry.name)] || null;
}

export function teamForName(name) {
  return NAMES[normName(name)] || null;
}
