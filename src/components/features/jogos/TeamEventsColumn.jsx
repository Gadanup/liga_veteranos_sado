import React from "react";
import { Avatar, Box, IconButton, Typography } from "@mui/material";
import { Delete } from "@mui/icons-material";
import { theme } from "../../../styles/theme.js";
import { MATCH_EDITOR } from "../../../constants/const";

const OWN_GOAL = 4;

/**
 * One team's events in the match editor, grouped per player and type
 * ("× 4"). The header compares the goals the events give this team with the
 * typed score, so a missing goal shows on the side it is missing from.
 *
 * @param {string} teamName
 * @param {Array} groups - from groupEventsByPlayer, already this team's only
 * @param {number} eventGoals - goals the events give this team (own goals by the opponent included)
 * @param {string|number} scoreGoals - the typed score for this team, "" if not typed
 * @param {Object} eventTypes - event type -> { label, short, color }
 * @param {Function} renderIcon - event type -> icon element
 * @param {Function} onDeleteOne - called with one event id
 * @param {string} accentColor - border colour that tells the two columns apart
 */
export const TeamEventsColumn = ({
  teamName,
  groups,
  eventGoals,
  scoreGoals,
  eventTypes,
  renderIcon,
  onDeleteOne,
  accentColor,
}) => {
  const scoreTyped = scoreGoals !== "" && scoreGoals !== null;
  const mismatch = scoreTyped && Number(scoreGoals) !== eventGoals;

  return (
    <Box
      sx={{
        border: `2px solid ${accentColor}`,
        borderRadius: "12px",
        overflow: "hidden",
        minWidth: 0,
      }}
    >
      <Box
        sx={{
          px: { xs: 1, sm: 1.5 },
          py: 1,
          backgroundColor: theme.colors.background.tertiary,
        }}
      >
        <Typography variant="subtitle2" fontWeight="bold" noWrap>
          {teamName}
        </Typography>
        <Typography
          variant="caption"
          sx={{
            fontWeight: 600,
            color: mismatch
              ? theme.colors.warning[700]
              : theme.colors.text.secondary,
          }}
        >
          {scoreTyped
            ? MATCH_EDITOR.TEAM_GOALS_VS_SCORE(eventGoals, scoreGoals)
            : MATCH_EDITOR.TEAM_GOALS(eventGoals)}
        </Typography>
      </Box>

      {groups.length === 0 ? (
        <Typography
          variant="body2"
          color={theme.colors.text.secondary}
          sx={{ p: 2, textAlign: "center" }}
        >
          {MATCH_EDITOR.NO_TEAM_EVENTS}
        </Typography>
      ) : (
        groups.map((group) => {
          const type = eventTypes[group.eventType];
          const name = group.player?.name || "Jogador Desconhecido";

          return (
            <Box
              key={group.key}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: { xs: 0.5, sm: 1 },
                pl: { xs: 1, sm: 1.5 },
                borderTop: `1px solid ${theme.colors.border.primary}`,
              }}
            >
              <Avatar
                src={group.player?.photo_url}
                sx={{
                  width: 28,
                  height: 28,
                  display: { xs: "none", sm: "flex" },
                }}
              />
              <Box sx={{ display: "flex", flexShrink: 0 }}>
                {renderIcon(group.eventType)}
              </Box>
              <Typography
                variant="body2"
                fontWeight={600}
                sx={{ flex: 1, minWidth: 0, overflowWrap: "anywhere" }}
              >
                {name}
                {group.eventType === OWN_GOAL &&
                  ` (${MATCH_EDITOR.OWN_GOAL_TAG})`}
              </Typography>
              {group.ids.length > 1 && (
                <Typography
                  variant="body2"
                  fontWeight="bold"
                  sx={{ flexShrink: 0 }}
                >
                  × {group.ids.length}
                </Typography>
              )}
              <IconButton
                onClick={() => onDeleteOne(group.ids[group.ids.length - 1])}
                aria-label={MATCH_EDITOR.REMOVE_ONE(type?.label ?? "", name)}
                sx={{
                  width: 44,
                  height: 44,
                  flexShrink: 0,
                  color: theme.colors.error[500],
                }}
              >
                <Delete fontSize="small" />
              </IconButton>
            </Box>
          );
        })
      )}
    </Box>
  );
};
