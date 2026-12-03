export const MATCH_EDITOR = {
  SCORE_MISMATCH_TITLE: "Os golos registados não batem com o resultado",
  SCORE_MISMATCH_LINE: (teamName, eventGoals, scoreGoals) =>
    `${teamName}: ${eventGoals} ${eventGoals === 1 ? "golo registado" : "golos registados"}, resultado ${scoreGoals}`,
  SCORE_MISMATCH_HINT:
    "Pode guardar na mesma (ex.: falta de comparência). Confirme os eventos com a ficha de jogo.",
  GOAL_COUNT_LABEL: "Quantos golos deste jogador",
  GOAL_COUNT_LESS: "Menos um golo",
  GOAL_COUNT_MORE: "Mais um golo",
  ADD_GOALS: (count) => `Adicionar ${count} golos`,
  TEAM_GOALS: (eventGoals) =>
    `${eventGoals} ${eventGoals === 1 ? "golo" : "golos"}`,
  TEAM_GOALS_VS_SCORE: (eventGoals, scoreGoals) =>
    `${eventGoals} de ${scoreGoals} golos`,
  NO_TEAM_EVENTS: "Sem eventos",
  REMOVE_ONE: (label, name) => `Remover um ${label} de ${name}`,
  OWN_GOAL_TAG: "p.b.",
};

export const SUSPENSIONS_TO_SERVE = {
  BANNER_TITLE: (count) =>
    count === 1
      ? "1 suspensão já tem os jogos cumpridos"
      : `${count} suspensões já têm os jogos cumpridos`,
  BANNER_HINT:
    "A equipa já jogou os jogos do castigo. Abra a equipa e carregue em \"Cumprir\".",
  PROGRESS: (played, required) => `${played}/${required} jogos`,
  DUE_CHIP: "Por cumprir",
  PROGRESS_TOOLTIP:
    "Jogos da equipa com resultado, em qualquer competição, depois da data da suspensão. Jogos adiados não contam.",
};

export const SUSPENSION_KINDS = {
  YELLOWS: "yellows",
  DOUBLE_YELLOW: "double_yellow",
  DIRECT_RED: "direct_red",
  AGGRESSION: "aggression",
  CARRY_OVER: "carry_over",
  OTHER: "other",
};

export const DISCIPLINE_TEMPLATES = {
  KIND_LABEL: "Tipo de suspensão",
  MATCH_LABEL: "Jogo",
  MATCH_HELPER: "Preenche a data e o texto. A data passa a ser a do jogo.",
  NO_MATCH: "Sem jogo",
  KINDS: {
    yellows: "Acumulação de amarelos (3º, 6º, 9º…)",
    double_yellow: "Duplo amarelo",
    direct_red: "Vermelho direto",
    aggression: "Agressão",
    carry_over: "Transitado da época anterior",
    other: "Outro (escrever à mão)",
  },
  ALSO_CREATE_CASTIGO: "Criar também o castigo \"Jogo Castigo\" com o mesmo texto e jogos",
  CASTIGO_FAILED:
    "Suspensão criada, mas o castigo não foi gravado. Adicione-o à mão.",
  RESET_TEXT: "Repor texto automático",
  games: (count) => `${count} ${count === 1 ? "jogo" : "jogos"} de suspensão`,
  leagueRound: (week) => `Jornada ${week}`,
  cupRound: (label) => `Taça — ${label}`,
  supercup: "Supertaça",
  matchLabel: (roundLabel, opponent, date) =>
    `${roundLabel} vs ${opponent} (${date})`,
  matchOption: (date, roundLabel, opponent, score) =>
    `${date} · ${roundLabel} vs ${opponent} · ${score}`,
  reason: {
    yellows: (player, count, match, games) =>
      `${player} — ${count}º cartão amarelo da época${match ? `, ${match}` : ""}. ${games}.`,
    double_yellow: (player, match, games) =>
      `${player} — expulso por duplo amarelo${match ? `, ${match}` : ""}. ${games}.`,
    direct_red: (player, match, games) =>
      `${player} — expulso com vermelho direto${match ? `, ${match}` : ""}. ${games}.`,
    aggression: (player, match, games) =>
      `${player} — expulso por agressão${match ? `, ${match}` : ""}. ${games}.`,
    carry_over: (player, games) =>
      `${player} — castigo transitado da época anterior. ${games}.`,
  },
  castigo: {
    balls: (team, match) =>
      `${team} não apresentou as bolas oficiais${match ? ` — ${match}` : ""}.`,
    suspensionGames: (player, quantity, match) =>
      `${player ? `${player} — ` : ""}${quantity} ${quantity === 1 ? "jogo" : "jogos"} de castigo${match ? `, ${match}` : ""}.`,
    generic: (type, team, player, match) =>
      `${type} — ${player || team}${match ? `, ${match}` : ""}.`,
  },
};
