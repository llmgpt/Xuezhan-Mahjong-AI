import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { boboGame3Replay } from "../replay/cases/boboGame3";
import { GuidedReplayStage } from "./GuidedReplayStage";

describe("GuidedReplayStage 实战互动打谱", () => {
  it("初始步骤隐藏主播原话与补充牌理，展示正确位置提示与定缺按钮", () => {
    const markup = renderToStaticMarkup(
      <GuidedReplayStage replay={boboGame3Replay} />,
    );
    expect(markup).toContain("波波实战第 3 局");
    expect(markup).toContain("先自己判断这手怎么选");
    expect(markup).toContain("点击上方「缺万 / 缺条 / 缺筒」");
    expect(markup).not.toContain("点击右上角");
    expect(markup).not.toContain("三方就地对照");
    expect(markup).not.toContain(boboGame3Replay.steps[0].streamerQuote ?? "");
    expect(markup).not.toContain(boboGame3Replay.steps[0].analysisNote);
  });

  it("所有步骤严格区分原视频原话与补充牌理字段，过渡步允许原话留空", () => {
    const withQuote = boboGame3Replay.steps.filter((s) =>
      Boolean(s.streamerQuote),
    );
    const withoutQuote = boboGame3Replay.steps.filter((s) => !s.streamerQuote);
    expect(withQuote.length).toBeGreaterThanOrEqual(10);
    expect(withoutQuote.length).toBeGreaterThanOrEqual(2);
    expect(
      boboGame3Replay.steps.every((s) => s.analysisNote.trim().length > 0),
    ).toBe(true);
  });
});
