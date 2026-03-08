import { describe, expect, it } from "vitest";
import { scorePlaceBasedEvent } from "./index";

describe("scorePlaceBasedEvent", () => {
  it("splits points for tied places", () => {
    const scored = scorePlaceBasedEvent(
      [
        { studentId: "a", performanceValue: 28.5, status: "OK" },
        { studentId: "b", performanceValue: 29.2, status: "OK" },
        { studentId: "c", performanceValue: 29.2, status: "OK" }
      ],
      {
        scoreType: "place-based",
        pointsTables: { standard: { "1": 10, "2": 8, "3": 6, "9+": 0 } },
        participationPoints: 2,
        tieHandling: "split-points",
        minPlaceForPoints: 1,
        maxPlaceForPoints: 8
      }
    );

    expect(scored.find((x) => x.studentId === "a")?.totalPoints).toBe(12);
    expect(scored.find((x) => x.studentId === "b")?.totalPoints).toBe(9);
    expect(scored.find((x) => x.studentId === "c")?.totalPoints).toBe(9);
  });
});
