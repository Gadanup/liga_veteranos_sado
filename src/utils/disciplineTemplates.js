import {
  DISCIPLINE_TEMPLATES,
  SUSPENSION_KINDS,
} from "../constants/const";

// punishment_types ids (production, 2026-12-02): 1 "Ausência de bolas",
// 9 "Jogo Castigo". The rest share the generic text.
const PUNISHMENT_TYPE_BALLS = 1;
export const PUNISHMENT_TYPE_SUSPENSION_GAMES = 9;

// matches.round for a knockout cup is the number of teams left ("8" is the
// round of 16); group-stage Final Four rounds are stored as text.
const KNOCKOUT_ROUND_LABELS = {
  8: "Oitavos de Final",
  4: "Quartos de Final",
  2: "Semifinais",
  1: "Final",
};

// Games a suspension of this kind starts with (Regulamento 2026/27,
// Disciplina arts. 1–3). Aggression is decided case by case, so it has none.
export const DEFAULT_GAMES_BY_KIND = {
  [SUSPENSION_KINDS.YELLOWS]: 1,
  [SUSPENSION_KINDS.DOUBLE_YELLOW]: 1,
  [SUSPENSION_KINDS.DIRECT_RED]: 2,
  [SUSPENSION_KINDS.CARRY_OVER]: 1,
};

const formatDate = (date) => {
  const [year, month, day] = String(date).slice(0, 10).split("-");
  return `${day}/${month}/${year}`;
};

const roundLabel = (match) => {
  if (match.competition_type === "League") {
    return DISCIPLINE_TEMPLATES.leagueRound(match.week);
  }
  if (match.competition_type === "Supercup") return DISCIPLINE_TEMPLATES.supercup;
  return DISCIPLINE_TEMPLATES.cupRound(
    KNOCKOUT_ROUND_LABELS[match.round] || match.group_name || match.round
  );
};

const opponentOf = (match, teamId) =>
  match.home_team_id === teamId
    ? match.away_team?.short_name
    : match.home_team?.short_name;

/** "Jornada 8 vs Curvas (28/11/2026)" — the match as written in a text. */
export const describeMatch = (match, teamId) =>
  match
    ? DISCIPLINE_TEMPLATES.matchLabel(
        roundLabel(match),
        opponentOf(match, teamId),
        formatDate(match.match_date)
      )
    : "";

/** "28/11/2026 · Jornada 8 vs Curvas · 2-1" — one option of the match picker. */
export const matchOptionLabel = (match, teamId) =>
  DISCIPLINE_TEMPLATES.matchOption(
    formatDate(match.match_date),
    roundLabel(match),
    opponentOf(match, teamId),
    `${match.home_goals}-${match.away_goals}`
  );

/**
 * The "Motivo" of a suspension, or "" when there is not enough to write it
 * (no player, or a kind written by hand).
 */
export const buildSuspensionReason = ({
  kind,
  playerName,
  yellowCards,
  match,
  teamId,
  games,
}) => {
  if (!playerName || !kind || kind === SUSPENSION_KINDS.OTHER) return "";

  const matchText = describeMatch(match, teamId);
  const gamesText = DISCIPLINE_TEMPLATES.games(Number(games) || 1);
  const templates = DISCIPLINE_TEMPLATES.reason;

  if (kind === SUSPENSION_KINDS.YELLOWS) {
    return templates.yellows(playerName, yellowCards || 3, matchText, gamesText);
  }
  if (kind === SUSPENSION_KINDS.CARRY_OVER) {
    return templates.carry_over(playerName, gamesText);
  }
  return templates[kind](playerName, matchText, gamesText);
};

/** The description of a castigo, or "" until a type is chosen. */
export const buildPunishmentDescription = ({
  type,
  teamName,
  playerName,
  match,
  teamId,
  quantity,
}) => {
  if (!type) return "";

  const matchText = describeMatch(match, teamId);
  const templates = DISCIPLINE_TEMPLATES.castigo;

  if (type.punishment_type_id === PUNISHMENT_TYPE_BALLS) {
    return templates.balls(teamName, matchText);
  }
  if (type.punishment_type_id === PUNISHMENT_TYPE_SUSPENSION_GAMES) {
    return templates.suspensionGames(playerName, Number(quantity) || 1, matchText);
  }
  return templates.generic(type.description, teamName, playerName, matchText);
};
