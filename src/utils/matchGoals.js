const GOAL = 1;
const OWN_GOAL = 4;

/**
 * Goals each side scored according to the match events. An own goal counts
 * for the opponent of the player's team.
 *
 * @param {Array} events - match events, each with { player_id, event_type }
 * @param {Function} getPlayerSide - player id -> "home" | "away" | null
 * @returns {{ home: number, away: number }}
 */
export const countGoalsFromEvents = (events, getPlayerSide) => {
  const goals = { home: 0, away: 0 };

  for (const event of events ?? []) {
    const side = getPlayerSide(event.player_id);
    if (!side) continue;

    if (event.event_type === GOAL) goals[side] += 1;
    if (event.event_type === OWN_GOAL) {
      goals[side === "home" ? "away" : "home"] += 1;
    }
  }

  return goals;
};

/**
 * Whether the typed score and the goal events disagree. A score that has not
 * been typed yet (empty) is not a mismatch.
 *
 * @param {{ home: string|number, away: string|number }} score
 * @param {{ home: number, away: number }} eventGoals
 * @returns {boolean}
 */
export const scoreMismatchesEvents = (score, eventGoals) => {
  if (score.home === "" || score.away === "") return false;

  return (
    Number(score.home) !== eventGoals.home ||
    Number(score.away) !== eventGoals.away
  );
};

// Order of the groups inside a team's column: what the ficha lists first.
const GROUP_ORDER = [GOAL, OWN_GOAL, 2, 5, 3];

/**
 * One entry per player and event type, so four goals by the same player read
 * as one line "× 4". `ids` keeps every event, oldest first, so a single one
 * can still be deleted.
 *
 * @param {Array} events - match events with { id, player_id, event_type, players }
 * @returns {Array<{ key: string, player: Object, eventType: number, ids: number[] }>}
 */
export const groupEventsByPlayer = (events) => {
  const groups = new Map();

  for (const event of events ?? []) {
    const key = `${event.player_id}-${event.event_type}`;
    if (!groups.has(key)) {
      groups.set(key, {
        key,
        player: event.players,
        eventType: event.event_type,
        ids: [],
      });
    }
    groups.get(key).ids.push(event.id);
  }

  return [...groups.values()].sort(
    (a, b) =>
      GROUP_ORDER.indexOf(a.eventType) - GROUP_ORDER.indexOf(b.eventType) ||
      (a.player?.name ?? "").localeCompare(b.player?.name ?? "")
  );
};
