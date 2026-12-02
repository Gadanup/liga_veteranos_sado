// Suspensions above this are exclusions from the tournament (recorded as 20,
// 30 or 100 games) and 0 is used for "irradiado": neither is ever served by
// playing games, so neither gets a progress count.
const MAX_SERVABLE_GAMES = 5;

const toDay = (date) => String(date).slice(0, 10);

/**
 * How many of a suspension's games the player's team has played: matches
 * with a result, any competition (Regulamento art. 26), dated after the
 * suspension.
 *
 * @param {Object} suspension - { suspension_date, matches_suspended, players: { team_id } }
 * @param {Array} matches - played matches, each with { match_date, home_team_id, away_team_id }
 * @returns {{ played: number, required: number, due: boolean } | null}
 *   null when the suspension is not served by playing games.
 */
export const getSuspensionProgress = (suspension, matches) => {
  const required = Number(suspension.matches_suspended);
  const teamId = suspension.players?.team_id;

  if (!teamId || required < 1 || required > MAX_SERVABLE_GAMES) return null;

  const since = toDay(suspension.suspension_date);
  const played = (matches ?? []).filter(
    (match) =>
      toDay(match.match_date) > since &&
      (match.home_team_id === teamId || match.away_team_id === teamId)
  ).length;

  return { played: Math.min(played, required), required, due: played >= required };
};
