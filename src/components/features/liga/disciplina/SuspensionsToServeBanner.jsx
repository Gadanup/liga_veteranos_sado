import React from "react";
import { Alert, AlertTitle, Box, Chip, Typography } from "@mui/material";
import { SUSPENSIONS_TO_SERVE } from "../../../../constants/const";

/**
 * Admin-only list of active suspensions whose games have all been played.
 * Tapping one opens that team's discipline modal, where "Cumprir" is.
 *
 * @param {Array} dueSuspensions - from useSuspensionsToServe
 * @param {Object} teamNames - team id -> short name
 * @param {Function} onOpenTeam - called with the team id
 */
export const SuspensionsToServeBanner = ({
  dueSuspensions,
  teamNames,
  onOpenTeam,
}) => {
  if (dueSuspensions.length === 0) return null;

  return (
    <Alert severity="warning" sx={{ mb: 3, borderRadius: "12px" }}>
      <AlertTitle>
        {SUSPENSIONS_TO_SERVE.BANNER_TITLE(dueSuspensions.length)}
      </AlertTitle>
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, my: 1 }}>
        {dueSuspensions.map((suspension) => (
          <Chip
            key={suspension.id}
            clickable
            onClick={() => onOpenTeam(suspension.teamId)}
            label={`${suspension.playerName}${
              teamNames[suspension.teamId]
                ? ` (${teamNames[suspension.teamId]})`
                : ""
            } · ${SUSPENSIONS_TO_SERVE.PROGRESS(
              suspension.played,
              suspension.required
            )}`}
            sx={{ minHeight: 44, fontWeight: 600 }}
          />
        ))}
      </Box>
      <Typography variant="caption" sx={{ display: "block" }}>
        {SUSPENSIONS_TO_SERVE.BANNER_HINT}
      </Typography>
    </Alert>
  );
};
