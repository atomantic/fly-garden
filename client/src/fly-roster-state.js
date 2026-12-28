import { podRosterEntry } from './visitor-phase.js';
import { languageRosterStatus } from './language-reply-ledger.js';
import { visitScope } from '../../shared/visitor-scope.js';

/** Pure roster assembly: the individual list, the health pod roster and the language ledger become
 * one row per individual. A row carries the runtime session the list reported for it, so its own
 * controls bind to what the caretaker saw; it never inherits another row's session or the selected
 * fly's state. */
export function buildFlyRoster({ individuals = [], visitorRoster = [], selectedId = '', ledger = null } = {}) {
  const pods = new Map(visitorRoster.filter(entry => entry?.individualId).map(entry => [entry.individualId, entry]));
  return individuals.filter(item => typeof item?.individualId === 'string' && item.individualId).map(item => ({
    individualId: item.individualId,
    sessionId: typeof item.sessionId === 'string' && item.sessionId ? item.sessionId : null,
    resident: Boolean(item.resident),
    selected: item.individualId === selectedId,
    pod: pods.get(item.individualId) ?? podRosterEntry({ individualId: item.individualId }),
    language: ledger ? languageRosterStatus(ledger, item.individualId) : null,
  }));
}

/** A visitor reply refreshes that fly's roster entry in place; the next health read stays authoritative. */
export function mergeRosterReply(visitorRoster, state) {
  if (typeof state?.individualId !== 'string' || !state.individualId || !state.visitor || typeof state.visitor !== 'object') return visitorRoster;
  const entry = podRosterEntry({ ...state.visitor, individualId: state.individualId });
  const previous = visitorRoster.find(item => item.individualId === state.individualId);
  if (!previous) return [...visitorRoster, entry];
  if (entry.visitGeneration < previous.visitGeneration) return visitorRoster;
  return visitorRoster.map(item => item === previous ? entry : item);
}

/** Roving selection: the row an arrow, Home or End key lands on, or null for any other key. */
export function rosterKeyTarget(key, index, length) {
  if (!Number.isInteger(length) || length < 1) return null;
  const current = Number.isInteger(index) && index >= 0 && index < length ? index : 0;
  switch (key) {
    case 'ArrowDown': case 'ArrowRight': return (current + 1) % length;
    case 'ArrowUp': case 'ArrowLeft': return (current - 1 + length) % length;
    case 'Home': return 0;
    case 'End': return length - 1;
    default: return null;
  }
}

/** The envelope a row's own controls use. Never the selected fly's; null when the row cannot be commanded. */
export function rowCommandTarget(row) {
  return row?.resident && typeof row.sessionId === 'string' && row.sessionId
    ? { individualId: row.individualId, sessionId: row.sessionId, visitor: visitScope(row.pod) } : null;
}

/** A refused admission leaves the resident at home and eligible for an explicit retry. */
export function rowVisitorActions(row, { bridgeConfigured = false } = {}) {
  const target = rowCommandTarget(row);
  return { target, canReturn: Boolean(target) && Boolean(row.pod?.owned),
    canVisit: Boolean(target) && !row.pod?.owned && ['home', 'blocked'].includes(row.pod?.phase) && bridgeConfigured };
}
