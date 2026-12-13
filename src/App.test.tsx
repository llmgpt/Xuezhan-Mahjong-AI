import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import App from "./App";

describe("App 实战打谱入口", () => {
  it("打开首页直接进入实战打谱，不渲染已移除的自由对局或托管入口", () => {
    const markup = renderToStaticMarkup(<App />);
    expect(markup).toContain("血战到底 · 实战打谱");
    expect(markup).toContain("波波实战第 3 局");
    expect(markup).toContain("先自己判断这手怎么选");
    expect(markup).not.toContain("自由对局");
    expect(markup).not.toContain("自动托管");
    expect(markup).not.toContain("随机开局");
  });
});
