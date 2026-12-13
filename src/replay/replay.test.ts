import { describe, expect, it } from "vitest";
import { tile } from "../game/tiles";
import { boboGame3Replay } from "./cases/boboGame3";
import {
  buildReplayPlayerView,
  evaluateReplayStep,
  validateGuidedReplay,
} from "./engine";

describe("guided replay validation and evaluation", () => {
  it("validates tile conservation, hand sizes, and legal streamer actions for boboGame3", () => {
    const errors = validateGuidedReplay(boboGame3Replay);
    expect(errors).toEqual([]);
    expect(boboGame3Replay.steps.length).toBeGreaterThanOrEqual(12);
  });

  it("evaluates opening missing-suit step with live opening analysis", () => {
    const openingStep = boboGame3Replay.steps[0];
    expect(openingStep.kind).toBe("choose-missing");
    const result = evaluateReplayStep(openingStep, {
      type: "missing",
      suit: "tiao",
    });
    expect(result.matchesStreamer).toBe(true);
    expect(result.mathTopAction).toEqual({ type: "missing", suit: "tiao" });
    expect(result.userRow?.label).toBe("缺条");
  });

  it("deducts three visible 7wan tiles on the table when evaluating the 6wan-draw discard step", () => {
    const step = boboGame3Replay.steps.find(
      (item) => item.id === "draw-6wan-cut-5wan",
    );
    expect(step).toBeDefined();
    const view = buildReplayPlayerView(step!);
    const visibleSevenWan =
      view.ownDiscards.filter((t) => t === tile("wan", 7)).length +
      view.opponents.reduce(
        (sum, opp) =>
          sum + opp.discards.filter((t) => t === tile("wan", 7)).length,
        0,
      );
    expect(visibleSevenWan).toBe(3);

    const evaluation = evaluateReplayStep(step!, {
      type: "discard",
      tile: tile("wan", 5),
    });
    expect(evaluation.matchesStreamer).toBe(true);
    expect(evaluation.streamerRow?.shanten).toBe(1);
    expect(evaluation.streamerRow?.effectiveTotal).toBeGreaterThan(0);

    // 对比用户如果没看堂子选择保留 56 万、打掉 6 万的算账差异
    const altEval = evaluateReplayStep(step!, {
      type: "discard",
      tile: tile("wan", 6),
    });
    expect(altEval.matchesStreamer).toBe(false);
    expect(altEval.userRow?.label).toContain("6万");
    expect(
      altEval.userRow?.waits.find((w) => w.tile === tile("wan", 7))?.remaining,
    ).toBe(1);
  });

  it("verifies final ron win step evaluates as legal winning hand with dui-dui-hu and root", () => {
    const finalStep = boboGame3Replay.steps[boboGame3Replay.steps.length - 1];
    expect(finalStep.kind).toBe("respond");
    expect(finalStep.streamerAction).toEqual({ type: "respond", choice: "hu" });
    const evaluation = evaluateReplayStep(finalStep, {
      type: "respond",
      choice: "hu",
    });
    expect(evaluation.matchesStreamer).toBe(true);
    expect(evaluation.streamerRow?.shanten).toBe(-1);
    expect(evaluation.streamerRow?.maxWinPoints).toBeGreaterThanOrEqual(4);
  });

  it("highlights divergence when streamer trades 1 draw or prioritizes dui-dui-hu over pure efficiency", () => {
    const step9 = boboGame3Replay.steps.find(
      (item) => item.id === "draw-4tong-avoid-greed",
    )!;
    const eval9 = evaluateReplayStep(step9, step9.streamerAction);
    expect(eval9.streamerMatchesMath).toBe(false);
    expect(eval9.divergenceHighlight).toContain("核心取舍");

    const step12 = boboGame3Replay.steps.find(
      (item) => item.id === "after-pung-6wan-cut-4tong",
    )!;
    const eval12 = evaluateReplayStep(step12, step12.streamerAction);
    expect(eval12.streamerRow?.maxWinPoints).toBe(4);
    expect(eval12.divergenceHighlight).toContain("4 分");
  });

  it("prefers streamer tile as mathTopRow when tied for top efficiency and lists tied peers", () => {
    const step5 = boboGame3Replay.steps.find(
      (item) => item.id === "after-kong-cut-9wan",
    )!;
    const eval5 = evaluateReplayStep(step5, step5.streamerAction);
    expect(eval5.streamerMatchesMath).toBe(true);
    expect(eval5.mathTopLabel).toBe("打 9万");
    expect(eval5.tiedTopLabels?.length).toBeGreaterThan(0);
  });

  it("detects tile conservation violations when a tile appears more than 4 times", () => {
    const broken = {
      ...boboGame3Replay,
      steps: [
        {
          ...boboGame3Replay.steps[0],
          ownDiscards: [tile("tong", 7), tile("tong", 7)],
        },
      ],
    };
    const errors = validateGuidedReplay(broken);
    expect(
      errors.some((line) => line.includes("7筒") && line.includes("超过 4 张")),
    ).toBe(true);
  });
});
