export const MATCH_EDITOR = {
  SCORE_MISMATCH_TITLE: "Os golos registados não batem com o resultado",
  SCORE_MISMATCH_LINE: (teamName, eventGoals, scoreGoals) =>
    `${teamName}: ${eventGoals} ${eventGoals === 1 ? "golo registado" : "golos registados"}, resultado ${scoreGoals}`,
  SCORE_MISMATCH_HINT:
    "Pode guardar na mesma (ex.: falta de comparência). Confirme os eventos com a ficha de jogo.",
};
