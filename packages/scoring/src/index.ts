import type { PlaceBasedConfig, ResultInput, ScoreResult } from "@sports-centre/domain";

function pointsForPlace(table: Record<string, number>, place: number): number {
  const exact = table[String(place)];
  if (typeof exact === "number") {
    return exact;
  }

  const openEnded = Object.entries(table)
    .filter(([key]) => key.endsWith("+"))
    .map(([key, value]) => ({
      threshold: Number(key.slice(0, -1)),
      value
    }))
    .filter((entry) => Number.isFinite(entry.threshold))
    .sort((a, b) => a.threshold - b.threshold);

  for (const entry of openEnded) {
    if (place >= entry.threshold) {
      return entry.value;
    }
  }

  return 0;
}

function splitPoints(basePointsByPlace: number[]): number {
  if (basePointsByPlace.length === 0) {
    return 0;
  }
  const total = basePointsByPlace.reduce((acc, value) => acc + value, 0);
  return total / basePointsByPlace.length;
}

function toGroupedByPerformance(results: ResultInput[]): ResultInput[][] {
  const sortable = results
    .filter((item) => item.status !== "DNS" && item.status !== "DNF" && item.status !== "DSQ")
    .sort((a, b) => {
      if (typeof a.explicitPlace === "number" && typeof b.explicitPlace === "number") {
        return a.explicitPlace - b.explicitPlace;
      }
      const aValue = a.performanceValue ?? Number.POSITIVE_INFINITY;
      const bValue = b.performanceValue ?? Number.POSITIVE_INFINITY;
      return aValue - bValue;
    });

  const groups: ResultInput[][] = [];
  for (const row of sortable) {
    const lastGroup = groups.at(-1);
    if (!lastGroup || lastGroup.length === 0) {
      groups.push([row]);
      continue;
    }

    const first = lastGroup[0];
    if (!first) {
      groups.push([row]);
      continue;
    }
    const sameExplicit =
      typeof row.explicitPlace === "number" &&
      typeof first.explicitPlace === "number" &&
      row.explicitPlace === first.explicitPlace;

    const samePerformance =
      typeof row.performanceValue === "number" &&
      typeof first.performanceValue === "number" &&
      row.performanceValue === first.performanceValue;

    if (sameExplicit || samePerformance) {
      lastGroup.push(row);
    } else {
      groups.push([row]);
    }
  }

  return groups;
}

export function scorePlaceBasedEvent(
  inputs: ResultInput[],
  config: PlaceBasedConfig,
  eventKind: "standard" | "relay" | "novelty" = "standard",
  eventId?: string
): ScoreResult[] {
  const table =
    (eventKind === "novelty" && eventId && config.noveltyEventsPointsOverride?.[eventId]) ||
    (eventKind === "relay" ? config.pointsTables.relay : undefined) ||
    (eventKind === "novelty" ? config.pointsTables.novelty : undefined) ||
    config.pointsTables.standard;

  const nonFinishers = new Set(
    inputs
      .filter((item) => item.status === "DNS" || item.status === "DNF" || item.status === "DSQ")
      .map((item) => item.studentId)
  );

  const groups = toGroupedByPerformance(inputs);
  const scored: ScoreResult[] = [];
  let placeCursor = 1;

  for (const group of groups) {
    const groupPlaces = group.map((_, idx) => placeCursor + idx);
    const basePointsByPlace = groupPlaces.map((place) =>
      place >= config.minPlaceForPoints && place <= config.maxPlaceForPoints ? pointsForPlace(table, place) : 0
    );

    const distributedPoints =
      config.tieHandling === "split-points"
        ? splitPoints(basePointsByPlace)
        : config.tieHandling === "all-awarded"
          ? basePointsByPlace[0] ?? 0
          : 0;

    group.forEach((row, index) => {
      const eventPoints =
        config.tieHandling === "athlete-order" ? (basePointsByPlace[index] ?? 0) : distributedPoints;
      const participationPoints =
        row.status === "OK" || row.status === "participation-only" ? config.participationPoints : 0;

      scored.push({
        studentId: row.studentId,
        place: groupPlaces[index] ?? placeCursor,
        eventPoints,
        participationPoints,
        totalPoints: eventPoints + participationPoints
      });
    });

    placeCursor += group.length;
  }

  for (const studentId of nonFinishers) {
    scored.push({
      studentId,
      place: Number.POSITIVE_INFINITY,
      eventPoints: 0,
      participationPoints: 0,
      totalPoints: 0
    });
  }

  return scored;
}

