import type { ChampionSummary, HousePointsSummary, ResultRecord, Student } from "@sports-centre/domain";

export function computeHouseSummaries(
  results: ResultRecord[],
  students: Student[],
  houseLookup: Map<string, string>
): HousePointsSummary[] {
  const totals = new Map<string, number>();

  for (const result of results) {
    const student = students.find((item) => item.id === result.studentId);
    const houseId = student?.houseId ?? result.houseId;
    if (!houseId) continue;
    totals.set(houseId, (totals.get(houseId) ?? 0) + result.pointsAwarded);
  }

  return [...totals.entries()]
    .map(([houseId, totalPoints]) => ({
      houseId,
      houseName: houseLookup.get(houseId) ?? "Unknown",
      totalPoints,
      rank: 0
    }))
    .sort((a, b) => b.totalPoints - a.totalPoints)
    .map((item, index) => ({ ...item, rank: index + 1 }));
}

export function computeChampionSummaries(results: ResultRecord[], students: Student[]): ChampionSummary[] {
  const points = new Map<string, number>();

  for (const row of results) {
    points.set(row.studentId, (points.get(row.studentId) ?? 0) + row.pointsAwarded);
  }

  return [...points.entries()]
    .map(([studentId, totalPoints]) => {
      const student = students.find((item) => item.id === studentId);
      return {
        studentId,
        studentName: student ? `${student.firstName} ${student.lastName}` : "Unknown",
        houseId: student?.houseId ?? "",
        totalPoints,
        rank: 0
      };
    })
    .sort((a, b) => b.totalPoints - a.totalPoints)
    .map((item, index) => ({ ...item, rank: index + 1 }));
}
