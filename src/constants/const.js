export const MATCH_EDITOR = {
  SCORE_MISMATCH_TITLE: "Os golos registados não batem com o resultado",
  SCORE_MISMATCH_LINE: (teamName, eventGoals, scoreGoals) =>
    `${teamName}: ${eventGoals} ${eventGoals === 1 ? "golo registado" : "golos registados"}, resultado ${scoreGoals}`,
  SCORE_MISMATCH_HINT:
    "Pode guardar na mesma (ex.: falta de comparência). Confirme os eventos com a ficha de jogo.",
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
