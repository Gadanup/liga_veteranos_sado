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
