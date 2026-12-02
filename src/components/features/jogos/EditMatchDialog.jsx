import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  TextField,
  Button,
  Typography,
  Grid,
  IconButton,
  Alert,
  AlertTitle,
  Tabs,
  Tab,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Chip,
  ToggleButton,
  useMediaQuery,
} from "@mui/material";
import {
  Close,
  Save,
  EmojiEvents,
  SportsSoccer,
  Shield,
  Add,
  Remove,
  Delete,
} from "@mui/icons-material";
import dayjs from "dayjs";
import { supabase } from "../../../lib/supabase";
import { theme } from "../../../styles/theme.js";
import CardIcon from "./CardIcon";
import { formatMatchTime } from "../../../utils/matchTime";
import {
  countGoalsFromEvents,
  scoreMismatchesEvents,
} from "../../../utils/matchGoals";
import { MATCH_EDITOR } from "../../../constants/const";

const GOAL_EVENT = 1;
const MAX_GOALS_AT_ONCE = 9;

/**
 * EditMatchDialog Component
 * Dialog for admins to edit match details and manage match events
 *
 * @param {boolean} open - Whether dialog is open
 * @param {Function} onClose - Close dialog callback
 * @param {Object} matchDetails - Current match details
 * @param {Array} suspendedPlayerIds - Array of suspended player IDs
 * @param {Function} onSuccess - Success callback to refresh data
 */
const EditMatchDialog = ({
  open,
  onClose,
  matchDetails,
  suspendedPlayerIds = [],
  onSuccess,
}) => {
  const [activeTab, setActiveTab] = useState(0);
  const [formData, setFormData] = useState({
    home_goals: "",
    away_goals: "",
    match_sheet: "",
    home_penalties: "",
    away_penalties: "",
  });
  const [matchEvents, setMatchEvents] = useState([]);
  const [homePlayers, setHomePlayers] = useState([]);
  const [awayPlayers, setAwayPlayers] = useState([]);
  const [newEvent, setNewEvent] = useState({
    player_id: "",
    event_type: "",
    minute: "",
  });
  const [goalCount, setGoalCount] = useState(1);
  const [addingEvent, setAddingEvent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  // Same 768px threshold as the rest of the app, but reactive: read during
  // render, window.innerWidth never updated on rotation or resize.
  const isMobile = useMediaQuery((t) => t.breakpoints.down("md"));

  // Event type mapping. `short` is what fits under the icon in the picker;
  // `label` is the full name used in the list of recorded events.
  const eventTypes = {
    1: { label: "Golo", short: "Golo", color: theme.colors.sports.goals },
    2: { label: "Cartão Amarelo", short: "Amarelo", color: "#ffcd00" },
    3: { label: "Cartão Vermelho", short: "Vermelho", color: "#ef4444" },
    4: {
      label: "Auto-Golo",
      short: "Auto-golo",
      color: theme.colors.error[500],
    },
    5: { label: "Duplo Amarelo", short: "Duplo", color: "#ff6b00" },
  };

  // Display order of the picker: goal, then the cards by severity, own goal
  // last. Not the numeric order of the keys, which puts own goal in the middle.
  const eventTypeOrder = [1, 2, 3, 5, 4];

  useEffect(() => {
    if (matchDetails && open) {
      setError(null); // Clear any previous errors
      setGoalCount(1);
      loadData();
    }
  }, [matchDetails, open]);

  const loadData = async () => {
    try {
      // Load match details
      setFormData({
        home_goals: matchDetails.home_goals ?? "",
        away_goals: matchDetails.away_goals ?? "",
        match_sheet: matchDetails.match_sheet || "",
        home_penalties: matchDetails.home_penalties ?? "",
        away_penalties: matchDetails.away_penalties ?? "",
      });

      // Load players from both teams
      const { data: playersData, error: playersError } = await supabase
        .from("players")
        .select("id, name, photo_url, team_id, previousClub")
        .or(
          `team_id.eq.${matchDetails.home_team.id},team_id.eq.${matchDetails.away_team.id},previousClub.eq.${matchDetails.home_team.id},previousClub.eq.${matchDetails.away_team.id}`
        );

      if (playersError) {
        console.error("Error loading players:", playersError);
        setError("Erro ao carregar jogadores: " + playersError.message);
        return;
      }

      if (playersData) {
        const home = playersData.filter(
          (p) =>
            p.team_id === matchDetails.home_team.id ||
            p.previousClub === matchDetails.home_team.id
        );
        const away = playersData.filter(
          (p) =>
            (p.team_id === matchDetails.away_team.id ||
              p.previousClub === matchDetails.away_team.id) &&
            !home.find((h) => h.id === p.id)
        );

        // Suspended players stay in the list, marked (B5). They used to be
        // filtered out, which made old matches impossible to correct: the
        // suspensions query matches `active = true`, which is a *current*
        // state, so a player suspended today was missing from the editor of a
        // match played weeks before that suspension existed.
        //
        // Recording what happened is this dialog's job, not validating it. If
        // a suspended player did take the field, the league has to be able to
        // enter it — and then punish the team for it.
        const homeFiltered = [...home].sort((a, b) =>
          a.name.localeCompare(b.name)
        );
        const awayFiltered = [...away].sort((a, b) =>
          a.name.localeCompare(b.name)
        );

        setHomePlayers(homeFiltered);
        setAwayPlayers(awayFiltered);
      }

      // Load existing match events
      const { data: eventsData, error: eventsError } = await supabase
        .from("match_events")
        .select("id, match_id, player_id, event_type, minute")
        .eq("match_id", matchDetails.id)
        .order("minute", { ascending: true, nullsFirst: false });

      if (eventsError) {
        console.error("Error loading events:", eventsError);
        setError("Erro ao carregar eventos: " + eventsError.message);
        return;
      }

      if (eventsData && eventsData.length > 0) {
        // Fetch player data for all events
        const playerIds = [...new Set(eventsData.map((e) => e.player_id))];
        const { data: playersForEvents, error: playersForEventsError } =
          await supabase
            .from("players")
            .select("id, name, photo_url, team_id")
            .in("id", playerIds);

        if (playersForEventsError) {
          console.error(
            "Error loading players for events:",
            playersForEventsError
          );
        }

        // Combine events with player data
        const eventsWithPlayers = eventsData.map((event) => ({
          ...event,
          players:
            playersForEvents?.find((p) => p.id === event.player_id) || null,
        }));

        setMatchEvents(eventsWithPlayers);
      } else {
        setMatchEvents([]);
      }
    } catch (err) {
      console.error("Unexpected error in loadData:", err);
      setError("Erro inesperado ao carregar dados");
    }
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setError(null);
  };

  const handleAddEvent = async () => {
    if (!newEvent.player_id || !newEvent.event_type) {
      setError("Por favor, selecione um jogador e tipo de evento");
      return;
    }

    const count = newEvent.event_type === GOAL_EVENT ? goalCount : 1;

    setAddingEvent(true);
    try {
      // One insert for all the goals: Postgres saves every row or none, so a
      // failure can never leave the player with only some of them.
      const { data: insertedEvents, error: insertError } = await supabase
        .from("match_events")
        .insert(
          Array.from({ length: count }, () => ({
            match_id: matchDetails.id,
            player_id: newEvent.player_id,
            event_type: newEvent.event_type,
            minute: count === 1 ? newEvent.minute || null : null,
          }))
        )
        .select("id, match_id, player_id, event_type, minute");

      if (insertError) throw insertError;

      // Then fetch the player data separately
      const { data: playerData, error: playerError } = await supabase
        .from("players")
        .select("id, name, photo_url, team_id")
        .eq("id", newEvent.player_id)
        .single();

      if (playerError) throw playerError;

      setMatchEvents([
        ...matchEvents,
        ...insertedEvents.map((event) => ({ ...event, players: playerData })),
      ]);
      setNewEvent({ player_id: "", event_type: "", minute: "" });
      setGoalCount(1);
      setError(null);
    } catch (err) {
      console.error("Error adding event:", err);
      setError(err.message || "Erro ao adicionar evento");
    } finally {
      setAddingEvent(false);
    }
  };

  const handleDeleteEvent = async (eventId) => {
    try {
      const { error: deleteError } = await supabase
        .from("match_events")
        .delete()
        .eq("id", eventId);

      if (deleteError) throw deleteError;

      setMatchEvents(matchEvents.filter((e) => e.id !== eventId));
    } catch (err) {
      setError(err.message || "Erro ao remover evento");
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);

    try {
      const updateData = {
        home_goals:
          formData.home_goals === "" ? null : parseInt(formData.home_goals),
        away_goals:
          formData.away_goals === "" ? null : parseInt(formData.away_goals),
        match_sheet: formData.match_sheet || null,
        home_penalties:
          formData.home_penalties === ""
            ? null
            : parseInt(formData.home_penalties),
        away_penalties:
          formData.away_penalties === ""
            ? null
            : parseInt(formData.away_penalties),
      };

      const { error: updateError } = await supabase
        .from("matches")
        .update(updateData)
        .eq("id", matchDetails.id);

      if (updateError) throw updateError;

      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onSuccess();
        onClose();
      }, 1500);
    } catch (err) {
      setError(err.message || "Erro ao atualizar o jogo");
    } finally {
      setLoading(false);
    }
  };

  const getPlayerTeam = (playerId) => {
    if (homePlayers.find((p) => p.id === playerId)) return "home";
    if (awayPlayers.find((p) => p.id === playerId)) return "away";
    return null;
  };

  // The picker shows the real card graphics — including the yellow cut with red
  // used for the double yellow — instead of emoji, which rendered differently
  // on every platform.
  const renderEventIcon = (type) => {
    const cardType = { 2: "yellow", 3: "red", 5: "double-yellow" }[type];

    if (cardType) {
      // CardIcon carries a 4px right margin for inline use next to text; the
      // negative margin cancels it so the icon sits centred in the button.
      return (
        <Box sx={{ display: "flex", mr: "-4px" }}>
          <CardIcon cardType={cardType} />
        </Box>
      );
    }

    return (
      <SportsSoccer sx={{ fontSize: 20, color: eventTypes[type].color }} />
    );
  };

  // Rendered for each team separately, so the two selects below cannot drift
  // apart.
  const renderPlayerOptions = (players) =>
    players.map((player) => (
      <MenuItem key={player.id} value={player.id}>
        <Box display="flex" alignItems="center" gap={1}>
          <Avatar src={player.photo_url} sx={{ width: 24, height: 24 }} />
          <Typography variant="body2">{player.name}</Typography>
          {suspendedPlayerIds.includes(player.id) && (
            <Typography
              variant="caption"
              sx={{ color: theme.colors.error[600], fontWeight: "bold" }}
            >
              Suspenso
            </Typography>
          )}
        </Box>
      </MenuItem>
    ));

  if (!matchDetails) return null;

  const isCup = matchDetails.competition_type === "Cup";
  const isLeague = matchDetails.competition_type === "League";
  const isSupercup = matchDetails.competition_type === "Supercup";

  // Which of the two player selects is holding the current selection. There is
  // still a single `player_id` in state — the two selects just show it in the
  // right place, so picking in one clears the other without extra bookkeeping.
  const selectedPlayerTeam = newEvent.player_id
    ? getPlayerTeam(newEvent.player_id)
    : null;

  const eventGoals = countGoalsFromEvents(matchEvents, getPlayerTeam);
  const showScoreMismatch = scoreMismatchesEvents(
    { home: formData.home_goals, away: formData.away_goals },
    eventGoals
  );

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      fullScreen={isMobile}
      PaperProps={{
        sx: {
          borderRadius: isMobile ? 0 : "20px",
          maxHeight: isMobile ? "100vh" : "90vh",
        },
      }}
    >
      {/* Header */}
      <DialogTitle
        sx={{
          background: theme.colors.themed.purpleGradient,
          color: "white",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          py: 2,
        }}
      >
        <Box display="flex" alignItems="center" gap={1}>
          <EmojiEvents />
          <Typography variant="h6" fontWeight="bold">
            Editar Jogo
          </Typography>
        </Box>
        <IconButton onClick={onClose} sx={{ color: "white" }}>
          <Close />
        </IconButton>
      </DialogTitle>

      {/* Tabs */}
      <Box
        sx={{
          borderBottom: 1,
          borderColor: "divider",
          bgcolor: theme.colors.background.tertiary,
        }}
      >
        <Tabs
          value={activeTab}
          onChange={(e, newValue) => setActiveTab(newValue)}
          variant="fullWidth"
          sx={{
            "& .MuiTab-root": {
              textTransform: "none",
              fontWeight: 600,
              fontSize: isMobile ? "14px" : "16px",
            },
          }}
        >
          <Tab label="Resultado" icon={<SportsSoccer />} iconPosition="start" />
          <Tab label="Eventos" icon={<Shield />} iconPosition="start" />
        </Tabs>
      </Box>

      <DialogContent sx={{ mt: 2, px: isMobile ? 2 : 3 }}>
        {/* Match Info */}
        <Box
          sx={{
            mb: 3,
            p: 2,
            backgroundColor: theme.colors.background.tertiary,
            borderRadius: "12px",
          }}
        >
          <Typography
            variant="body2"
            color={theme.colors.text.secondary}
            gutterBottom
          >
            {matchDetails.home_team.short_name} vs{" "}
            {matchDetails.away_team.short_name}
          </Typography>
          <Typography variant="caption" color={theme.colors.text.secondary}>
            {dayjs(matchDetails.match_date).format("DD/MM/YYYY")} •{" "}
            {formatMatchTime(matchDetails.match_time)}
            {" • "}
            {isCup && `Taça - Ronda ${matchDetails.round}`}
            {isLeague && `Campeonato - Jornada ${matchDetails.week}`}
            {isSupercup && "Supertaça"}
          </Typography>
        </Box>

        {showScoreMismatch && (
          <Alert severity="warning" sx={{ mb: 3, borderRadius: "12px" }}>
            <AlertTitle>{MATCH_EDITOR.SCORE_MISMATCH_TITLE}</AlertTitle>
            <Typography variant="body2">
              {MATCH_EDITOR.SCORE_MISMATCH_LINE(
                matchDetails.home_team.short_name,
                eventGoals.home,
                formData.home_goals
              )}
            </Typography>
            <Typography variant="body2">
              {MATCH_EDITOR.SCORE_MISMATCH_LINE(
                matchDetails.away_team.short_name,
                eventGoals.away,
                formData.away_goals
              )}
            </Typography>
            <Typography variant="caption" sx={{ display: "block", mt: 1 }}>
              {MATCH_EDITOR.SCORE_MISMATCH_HINT}
            </Typography>
          </Alert>
        )}

        {/* Tab 0: Match Result */}
        {activeTab === 0 && (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography
                variant="subtitle1"
                fontWeight="bold"
                color={theme.colors.primary[600]}
                gutterBottom
              >
                Resultado
              </Typography>
            </Grid>

            <Grid item xs={6}>
              <TextField
                fullWidth
                label={`Golos ${matchDetails.home_team.short_name}`}
                type="number"
                value={formData.home_goals}
                onChange={(e) => handleChange("home_goals", e.target.value)}
                inputProps={{ min: 0 }}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "12px" } }}
              />
            </Grid>

            <Grid item xs={6}>
              <TextField
                fullWidth
                label={`Golos ${matchDetails.away_team.short_name}`}
                type="number"
                value={formData.away_goals}
                onChange={(e) => handleChange("away_goals", e.target.value)}
                inputProps={{ min: 0 }}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "12px" } }}
              />
            </Grid>

            {(isCup || isSupercup) && (
              <>
                <Grid item xs={12}>
                  <Typography
                    variant="subtitle1"
                    fontWeight="bold"
                    color={theme.colors.primary[600]}
                    gutterBottom
                    sx={{ mt: 2 }}
                  >
                    Grandes Penalidades (Opcional)
                  </Typography>
                </Grid>

                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label={`Penáltis ${matchDetails.home_team.short_name}`}
                    type="number"
                    value={formData.home_penalties}
                    onChange={(e) =>
                      handleChange("home_penalties", e.target.value)
                    }
                    inputProps={{ min: 0 }}
                    sx={{
                      "& .MuiOutlinedInput-root": { borderRadius: "12px" },
                    }}
                  />
                </Grid>

                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label={`Penáltis ${matchDetails.away_team.short_name}`}
                    type="number"
                    value={formData.away_penalties}
                    onChange={(e) =>
                      handleChange("away_penalties", e.target.value)
                    }
                    inputProps={{ min: 0 }}
                    sx={{
                      "& .MuiOutlinedInput-root": { borderRadius: "12px" },
                    }}
                  />
                </Grid>
              </>
            )}

            <Grid item xs={12}>
              <Typography
                variant="subtitle1"
                fontWeight="bold"
                color={theme.colors.primary[600]}
                gutterBottom
                sx={{ mt: 2 }}
              >
                Ficha de Jogo Completa
              </Typography>
              <Typography
                variant="caption"
                color={theme.colors.text.secondary}
                paragraph
              >
                Link para a ficha de jogo oficial preenchida
              </Typography>
              <TextField
                fullWidth
                label="Link da Ficha de Jogo"
                value={formData.match_sheet}
                onChange={(e) => handleChange("match_sheet", e.target.value)}
                placeholder="https://..."
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "12px" } }}
              />
            </Grid>
          </Grid>
        )}

        {/* Tab 1: Match Events */}
        {activeTab === 1 && (
          <Box>
            {/* Add New Event Section */}
            <Box
              sx={{
                p: 2,
                mb: 3,
                backgroundColor: theme.colors.background.tertiary,
                borderRadius: "12px",
              }}
            >
              <Typography
                variant="subtitle1"
                fontWeight="bold"
                color={theme.colors.primary[600]}
                gutterBottom
              >
                Adicionar Evento
              </Typography>

              <Grid container spacing={2} sx={{ mt: 1 }}>
                {/* One select per team instead of a single list of both
                    squads: ~40 names in one dropdown meant scrolling past the
                    other team to reach the player who scored. */}
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel id="home-player-label">
                      {matchDetails.home_team.short_name}
                    </InputLabel>
                    <Select
                      labelId="home-player-label"
                      value={
                        selectedPlayerTeam === "home" ? newEvent.player_id : ""
                      }
                      onChange={(e) =>
                        setNewEvent({ ...newEvent, player_id: e.target.value })
                      }
                      label={matchDetails.home_team.short_name}
                      sx={{ borderRadius: "12px" }}
                    >
                      {renderPlayerOptions(homePlayers)}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel id="away-player-label">
                      {matchDetails.away_team.short_name}
                    </InputLabel>
                    <Select
                      labelId="away-player-label"
                      value={
                        selectedPlayerTeam === "away" ? newEvent.player_id : ""
                      }
                      onChange={(e) =>
                        setNewEvent({ ...newEvent, player_id: e.target.value })
                      }
                      label={matchDetails.away_team.short_name}
                      sx={{ borderRadius: "12px" }}
                    >
                      {renderPlayerOptions(awayPlayers)}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12}>
                  <Typography
                    variant="caption"
                    color={theme.colors.text.secondary}
                    sx={{ display: "block", mb: 1 }}
                  >
                    Tipo de evento
                  </Typography>
                  <Box
                    sx={{
                      // A grid rather than a row, so the five options keep a
                      // 44px+ tap target at 360px by wrapping to 3 + 2.
                      display: "grid",
                      gridTemplateColumns: {
                        xs: "repeat(3, 1fr)",
                        sm: "repeat(5, 1fr)",
                      },
                      gap: 1,
                    }}
                  >
                    {eventTypeOrder.map((type) => (
                      <ToggleButton
                        key={type}
                        value={type}
                        selected={newEvent.event_type === type}
                        onChange={() =>
                          setNewEvent({ ...newEvent, event_type: type })
                        }
                        aria-label={eventTypes[type].label}
                        sx={{
                          flexDirection: "column",
                          gap: 0.5,
                          minHeight: 64,
                          borderRadius: "12px",
                          border: `1px solid ${theme.colors.border.primary}`,
                          textTransform: "none",
                          color: theme.colors.text.secondary,
                          "&.Mui-selected": {
                            border: `2px solid ${eventTypes[type].color}`,
                            backgroundColor: `${eventTypes[type].color}22`,
                            color: theme.colors.text.primary,
                            fontWeight: 700,
                            "&:hover": {
                              backgroundColor: `${eventTypes[type].color}33`,
                            },
                          },
                        }}
                      >
                        {renderEventIcon(type)}
                        <Typography
                          variant="caption"
                          sx={{
                            fontSize: "11px",
                            lineHeight: 1.1,
                            fontWeight: "inherit",
                          }}
                        >
                          {eventTypes[type].short}
                        </Typography>
                      </ToggleButton>
                    ))}
                  </Box>
                </Grid>

                {newEvent.event_type === GOAL_EVENT && (
                  <Grid item xs={12}>
                    <Typography
                      variant="caption"
                      color={theme.colors.text.secondary}
                      sx={{ display: "block", mb: 1 }}
                    >
                      {MATCH_EDITOR.GOAL_COUNT_LABEL}
                    </Typography>
                    <Box display="flex" alignItems="center" gap={1}>
                      <IconButton
                        onClick={() => setGoalCount((n) => Math.max(1, n - 1))}
                        disabled={goalCount <= 1}
                        aria-label={MATCH_EDITOR.GOAL_COUNT_LESS}
                        sx={{
                          width: 44,
                          height: 44,
                          border: `1px solid ${theme.colors.border.primary}`,
                        }}
                      >
                        <Remove />
                      </IconButton>
                      <Typography
                        variant="h6"
                        fontWeight="bold"
                        sx={{ minWidth: 32, textAlign: "center" }}
                        aria-live="polite"
                      >
                        {goalCount}
                      </Typography>
                      <IconButton
                        onClick={() =>
                          setGoalCount((n) => Math.min(MAX_GOALS_AT_ONCE, n + 1))
                        }
                        disabled={goalCount >= MAX_GOALS_AT_ONCE}
                        aria-label={MATCH_EDITOR.GOAL_COUNT_MORE}
                        sx={{
                          width: 44,
                          height: 44,
                          border: `1px solid ${theme.colors.border.primary}`,
                        }}
                      >
                        <Add />
                      </IconButton>
                    </Box>
                  </Grid>
                )}

                <Grid item xs={4} sm={3}>
                  <TextField
                    fullWidth
                    label="Min"
                    type="number"
                    disabled={newEvent.event_type === GOAL_EVENT && goalCount > 1}
                    helperText={
                      newEvent.event_type === GOAL_EVENT && goalCount > 1
                        ? MATCH_EDITOR.GOAL_COUNT_NO_MINUTE
                        : undefined
                    }
                    value={
                      newEvent.event_type === GOAL_EVENT && goalCount > 1
                        ? ""
                        : newEvent.minute
                    }
                    onChange={(e) =>
                      setNewEvent({ ...newEvent, minute: e.target.value })
                    }
                    inputProps={{ min: 0, max: 120 }}
                    placeholder="90"
                    sx={{
                      "& .MuiOutlinedInput-root": { borderRadius: "12px" },
                    }}
                  />
                </Grid>

                <Grid item xs={8} sm={9}>
                  <Button
                    fullWidth
                    variant="contained"
                    startIcon={<Add />}
                    onClick={handleAddEvent}
                    disabled={addingEvent}
                    sx={{
                      height: "100%",
                      minHeight: 56,
                      borderRadius: "12px",
                      textTransform: "none",
                      fontWeight: 600,
                      backgroundColor: theme.colors.primary[600],
                      "&:hover": { backgroundColor: theme.colors.primary[700] },
                    }}
                  >
                    {newEvent.event_type === GOAL_EVENT && goalCount > 1
                      ? MATCH_EDITOR.ADD_GOALS(goalCount)
                      : "Adicionar Evento"}
                  </Button>
                </Grid>
              </Grid>
            </Box>

            {/* Existing Events List */}
            <Typography
              variant="subtitle1"
              fontWeight="bold"
              color={theme.colors.primary[600]}
              gutterBottom
            >
              Eventos do Jogo ({matchEvents.length})
            </Typography>

            {matchEvents.length === 0 ? (
              <Box
                sx={{
                  p: 4,
                  textAlign: "center",
                  backgroundColor: theme.colors.background.tertiary,
                  borderRadius: "12px",
                }}
              >
                <Typography variant="body2" color={theme.colors.text.secondary}>
                  Nenhum evento registado
                </Typography>
              </Box>
            ) : (
              <List
                sx={{
                  maxHeight: isMobile ? "300px" : "400px",
                  overflow: "auto",
                }}
              >
                {matchEvents.map((event) => {
                  const eventInfo = eventTypes[event.event_type];
                  const playerTeam = getPlayerTeam(event.player_id);

                  return (
                    <ListItem
                      key={event.id}
                      sx={{
                        mb: 1,
                        backgroundColor: theme.colors.background.tertiary,
                        borderRadius: "12px",
                        border: `2px solid ${
                          playerTeam === "home"
                            ? theme.colors.primary[200]
                            : theme.colors.accent[200]
                        }`,
                      }}
                      secondaryAction={
                        <IconButton
                          edge="end"
                          onClick={() => handleDeleteEvent(event.id)}
                          sx={{ color: theme.colors.error[500] }}
                        >
                          <Delete />
                        </IconButton>
                      }
                    >
                      <ListItemAvatar>
                        <Avatar src={event.players?.photo_url} />
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Box
                            display="flex"
                            alignItems="center"
                            gap={1}
                            flexWrap="wrap"
                          >
                            <Typography variant="body1" fontWeight="600">
                              {event.players?.name || "Jogador Desconhecido"}
                            </Typography>
                            <Chip
                              label={eventInfo?.label}
                              size="small"
                              sx={{
                                backgroundColor: eventInfo?.color,
                                color: "white",
                                fontWeight: 600,
                                fontSize: "11px",
                              }}
                            />
                            {event.minute && (
                              <Chip
                                label={`${event.minute}'`}
                                size="small"
                                variant="outlined"
                                sx={{ fontSize: "11px" }}
                              />
                            )}
                          </Box>
                        }
                        secondary={
                          <Typography
                            variant="caption"
                            color={theme.colors.text.secondary}
                          >
                            {playerTeam === "home"
                              ? matchDetails.home_team.short_name
                              : matchDetails.away_team.short_name}
                          </Typography>
                        }
                      />
                    </ListItem>
                  );
                })}
              </List>
            )}
          </Box>
        )}

        {/* Error/Success Messages */}
        {error && (
          <Alert severity="error" sx={{ mt: 3, borderRadius: "12px" }}>
            {error}
          </Alert>
        )}
        {success && (
          <Alert severity="success" sx={{ mt: 3, borderRadius: "12px" }}>
            Jogo atualizado com sucesso!
          </Alert>
        )}
      </DialogContent>

      {/* Actions */}
      <DialogActions
        sx={{ p: 3, gap: 2, backgroundColor: theme.colors.background.tertiary }}
      >
        <Button
          onClick={onClose}
          disabled={loading}
          sx={{
            borderRadius: "12px",
            textTransform: "none",
            fontWeight: 600,
            px: 3,
          }}
        >
          Cancelar
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={loading}
          variant="contained"
          startIcon={<Save />}
          sx={{
            borderRadius: "12px",
            textTransform: "none",
            fontWeight: 600,
            px: 3,
            backgroundColor: theme.colors.primary[600],
            "&:hover": { backgroundColor: theme.colors.primary[700] },
          }}
        >
          {loading ? "A guardar..." : "Guardar Alterações"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default EditMatchDialog;
