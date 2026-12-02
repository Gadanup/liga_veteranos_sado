import { useCallback, useEffect, useState } from "react";
import {
  fetchActiveSuspensionsToServe,
  fetchPlayedMatchesSince,
} from "../../../api/suspensions";
import { getSuspensionProgress } from "../../../utils/suspensionProgress";

/**
 * Progress of every active suspension of a season, so the admin can see which
 * ones have had all their games played and only need "Cumprir".
 *
 * @param {number|null} seasonId
 * @param {boolean} enabled - only admins need it; nothing is fetched otherwise
 * @returns {{ progressById: Object, dueSuspensions: Array, refetch: Function }}
 *   progressById maps a suspension id to { played, required, due };
 *   dueSuspensions lists the ones with due = true, with player name and team.
 */
export const useSuspensionsToServe = (seasonId, enabled) => {
  const [progressById, setProgressById] = useState({});
  const [dueSuspensions, setDueSuspensions] = useState([]);

  const load = useCallback(async () => {
    if (!seasonId || !enabled) {
      setProgressById({});
      setDueSuspensions([]);
      return;
    }

    try {
      const suspensions = await fetchActiveSuspensionsToServe(seasonId);
      if (suspensions.length === 0) {
        setProgressById({});
        setDueSuspensions([]);
        return;
      }

      const earliest = suspensions
        .map((suspension) => String(suspension.suspension_date).slice(0, 10))
        .sort()[0];
      const matches = await fetchPlayedMatchesSince(earliest);

      const progress = {};
      const due = [];
      for (const suspension of suspensions) {
        const entry = getSuspensionProgress(suspension, matches);
        if (!entry) continue;
        progress[suspension.id] = entry;
        if (entry.due) {
          due.push({
            id: suspension.id,
            playerName: suspension.players.name,
            teamId: suspension.players.team_id,
            ...entry,
          });
        }
      }

      setProgressById(progress);
      setDueSuspensions(due);
    } catch (error) {
      console.error("Error checking suspensions to serve:", error);
    }
  }, [seasonId, enabled]);

  useEffect(() => {
    load();
  }, [load]);

  return { progressById, dueSuspensions, refetch: load };
};
