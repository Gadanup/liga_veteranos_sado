import { supabase } from "../lib/supabase";

/**
 * Every active suspension of a season, with the suspended player's name and
 * team.
 *
 * One call covers a whole page: a league matchweek shows seven matches, and
 * between them they involve all fourteen teams, so the per-match queries this
 * replaces were each asking for a slice of the same small set.
 *
 * `players!inner` keeps the existing behaviour: a suspension whose player row
 * is missing is dropped rather than rendered without a name.
 */
export const fetchActiveSuspensions = async (seasonId) => {
  const { data, error } = await supabase
    .from("suspensions")
    .select("player_id, players!inner (name, team_id)")
    .eq("active", true)
    .eq("season", seasonId);

  if (error) throw error;
  return data ?? [];
};

/**
 * Groups what fetchActiveSuspensions returns by team.
 *
 * @returns {Object} team id -> array of suspended player names
 */
export const groupSuspensionsByTeam = (suspensions) => {
  const byTeam = {};

  for (const suspension of suspensions ?? []) {
    const teamId = suspension.players?.team_id;
    const name = suspension.players?.name;
    if (!teamId || !name) continue;

    if (!byTeam[teamId]) byTeam[teamId] = [];
    byTeam[teamId].push(name);
  }

  return byTeam;
};

/**
 * Active suspensions of a season with what is needed to tell whether they
 * have been served: the date, the number of games and the player's current
 * team, which is the team whose games he sits out.
 */
export const fetchActiveSuspensionsToServe = async (seasonId) => {
  const { data, error } = await supabase
    .from("suspensions")
    .select(
      "id, player_id, suspension_date, matches_suspended, players!inner (name, team_id)"
    )
    .eq("active", true)
    .eq("season", seasonId);

  if (error) throw error;
  return data ?? [];
};

/**
 * Matches with a result played after a date. A postponed match has no result
 * yet, so it is left out on purpose: it does not count towards a suspension.
 */
export const fetchPlayedMatchesSince = async (fromDate) => {
  const { data, error } = await supabase
    .from("matches")
    .select("id, match_date, home_team_id, away_team_id")
    .gt("match_date", fromDate)
    .not("home_goals", "is", null)
    .not("away_goals", "is", null);

  if (error) throw error;
  return data ?? [];
};

/**
 * A team's matches with a result in a season, newest first, with what a
 * discipline text needs: competition, round and both team names.
 */
export const fetchTeamPlayedMatches = async (teamId, seasonId) => {
  const { data, error } = await supabase
    .from("matches")
    .select(
      `id, match_date, competition_type, week, round, group_name,
       home_team_id, away_team_id, home_goals, away_goals,
       home_team:teams!matches_home_team_id_fkey (short_name),
       away_team:teams!matches_away_team_id_fkey (short_name)`
    )
    .eq("season", seasonId)
    .or(`home_team_id.eq.${teamId},away_team_id.eq.${teamId}`)
    .not("home_goals", "is", null)
    .not("away_goals", "is", null)
    .order("match_date", { ascending: false });

  if (error) throw error;
  return data ?? [];
};
