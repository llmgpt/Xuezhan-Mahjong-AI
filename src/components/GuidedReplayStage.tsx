import { useCallback, useEffect, useMemo, useState } from "react";
import type { ActionBreakdownRow } from "./tileBreakdown";
import { MahjongFace, TileBack, TilePiece } from "./MahjongTile";
import { PlayerAvatar } from "./PlayerAvatar";
import type { Meld } from "../game/scoring";
import { labelOf, suitOf, type Suit, type Tile } from "../game/tiles";
import { evaluateReplayStep, guidedActionKey } from "../replay/engine";
import type {
  GuidedAction,
  GuidedOpponentSnapshot,
  GuidedReplayCase,
  GuidedReplayStep,
  StepEvaluation,
} from "../replay/types";

const suits: { key: Suit; label: string; tile: Tile }[] = [
  { key: "wan", label: "万", tile: 0 },
  { key: "tiao", label: "条", tile: 9 },
  { key: "tong", label: "筒", tile: 18 },
];

const responseLabels = {
  pass: "过",
  hu: "点胡",
  pung: "碰",
  kong: "直杠",
} as const;

function suitLabel(suit?: Suit): string {
  return suits.find((item) => item.key === suit)?.label ?? "未定";
}

function shantenText(shanten?: number): string | undefined {
  if (shanten === undefined) return undefined;
  if (shanten < 0) return "直接和牌";
  if (shanten === 0) return "已听牌";
  return `${shanten} 向听`;
}

function ReplayMelds({ melds }: { melds: readonly Meld[] }) {
  if (!melds.length) return null;
  return (
    <div className="melds">
      {melds.map((meld, index) => {
        const isConcealed =
          meld.type === "kong" && meld.kongKind === "concealed";
        const kindText = isConcealed
          ? "暗杠"
          : meld.type === "kong"
            ? meld.kongKind === "added"
              ? "补杠"
              : "直杠"
            : "碰";
        return (
          <div
            className={`meldGroup ${isConcealed ? "is-concealed" : ""}`}
            key={`${meld.type}-${meld.tile}-${index}`}
            aria-label={`${kindText}${labelOf(meld.tile)}`}
          >
            <span className="meldLabel">{kindText}</span>
            {Array.from({ length: meld.type === "kong" ? 4 : 3 }, (_, copy) => (
              <TilePiece tile={meld.tile} className="tile-meld" key={copy} />
            ))}
          </div>
        );
      })}
    </div>
  );
}

function ReplayOpponent({
  opponent,
  active,
}: {
  opponent: GuidedOpponentSnapshot;
  active: boolean;
}) {
  const backCount = Math.max(
    0,
    Math.min(
      opponent.won && opponent.winTile !== undefined
        ? opponent.handCount - 1
        : opponent.handCount,
      13,
    ),
  );
  return (
    <div
      className={`opponent seat-${opponent.seat} ${opponent.won ? "winner" : ""} ${active ? "active" : ""}`}
    >
      <div className="opponentIdentity">
        <div className="avatarFrame">
          <PlayerAvatar seat={opponent.seat} />
          {opponent.won && <span className="wonBadge">胡</span>}
        </div>
        <div className="opponentInfo">
          <strong>{opponent.name}</strong>
          <span
            className={`missingBadge ${opponent.missing ? "determined" : ""}`}
          >
            缺{suitLabel(opponent.missing)}
          </span>
          {opponent.readNote && (
            <span className="replayReadPill">{opponent.readNote}</span>
          )}
        </div>
      </div>
      <div className="opponentTiles">
        <div
          className="opponentHand"
          aria-label={`${opponent.name}手牌 ${opponent.handCount} 张`}
        >
          {Array.from({ length: backCount }, (_, index) => (
            <TileBack key={index} />
          ))}
          {opponent.won && opponent.winTile !== undefined && (
            <span className="opponentWonTile">
              <TilePiece
                tile={opponent.winTile}
                label={`${labelOf(opponent.winTile)}，胡牌`}
                className="tile-meld tile-opponent-won"
              />
              <span className="opponentWinMark" aria-hidden="true">
                胡
              </span>
            </span>
          )}
        </div>
        <ReplayMelds melds={opponent.melds} />
      </div>
    </div>
  );
}

function MetricRow({ row }: { row?: ActionBreakdownRow }) {
  if (!row) return null;
  const sText = shantenText(row.shanten);
  return (
    <div className="replayMetricBlock">
      <div className="replayStatRow">
        {sText && <span className="replayStatPill">{sText}</span>}
        {row.shanten !== undefined && row.shanten >= 0 && (
          <span className="replayStatPill">
            {row.shanten === 0 ? "可胡" : "进张"}余 {row.effectiveTotal} 张
          </span>
        )}
        {row.maxWinPoints !== undefined && (
          <span className="replayStatPill points">
            底算 {row.maxWinPoints} 分
          </span>
        )}
      </div>
      {row.waits.length > 0 && (
        <div className="replayWaitList">
          {row.waits.slice(0, 6).map((wait) => (
            <span className="replayWaitChip" key={wait.tile}>
              {labelOf(wait.tile)}×{wait.remaining}
            </span>
          ))}
          {row.waits.length > 6 && (
            <span className="replayWaitChip">等 {row.waits.length} 种</span>
          )}
        </div>
      )}
      {row.exhaustedWaits.length > 0 && (
        <p className="replaySubNote">
          已见完：{row.exhaustedWaits.map((w) => labelOf(w.tile)).join("、")}
        </p>
      )}
      {row.note && <p className="replaySubNote">{row.note}</p>}
    </div>
  );
}

function orderReplayHand(
  hand: readonly Tile[],
  drawnTile?: Tile,
): Array<{ tile: Tile; key: string; drawn: boolean }> {
  let drawnIndex = -1;
  if (drawnTile !== undefined) {
    for (let i = hand.length - 1; i >= 0; i -= 1) {
      if (hand[i] === drawnTile) {
        drawnIndex = i;
        break;
      }
    }
  }
  const base = hand
    .map((tileValue, index) => ({ tile: tileValue, index }))
    .filter((item) => item.index !== drawnIndex)
    .sort((a, b) => a.tile - b.tile || a.index - b.index)
    .map((item) => ({
      tile: item.tile,
      key: `${item.tile}-${item.index}`,
      drawn: false,
    }));

  if (drawnIndex >= 0) {
    base.push({
      tile: hand[drawnIndex],
      key: `drawn-${hand[drawnIndex]}-${drawnIndex}`,
      drawn: true,
    });
  }
  return base;
}

export function GuidedReplayStage({ replay }: { replay: GuidedReplayCase }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, GuidedAction>>({});
  const [showSummary, setShowSummary] = useState(false);

  const step: GuidedReplayStep = replay.steps[stepIndex];
  const userAction = answers[step.id];
  const isLastStep = stepIndex === replay.steps.length - 1;

  const evaluation: StepEvaluation | undefined = useMemo(
    () => (userAction ? evaluateReplayStep(step, userAction) : undefined),
    [step, userAction],
  );

  const legalDiscardSet = useMemo(() => {
    if (step.kind !== "discard" || !step.missing) return new Set<Tile>();
    const missingTiles = step.hand.filter(
      (item) => suitOf(item) === step.missing,
    );
    return new Set<Tile>(missingTiles.length > 0 ? missingTiles : step.hand);
  }, [step]);

  const sortedHand = useMemo(
    () => orderReplayHand(step.hand, step.drawnTile),
    [step.hand, step.drawnTile],
  );

  const opponentBySeat = useMemo(() => {
    const map = new Map<number, GuidedOpponentSnapshot>();
    for (const opp of step.opponents) map.set(opp.seat, opp);
    return map;
  }, [step.opponents]);

  const handleChoose = useCallback(
    (action: GuidedAction) => {
      if (answers[step.id]) return;
      setAnswers((prev) => ({ ...prev, [step.id]: action }));
      // 唯一合法清缺牌不拖节奏：记入选择后直接推进下一步（随时可点顶栏圆点回看）
      if (step.forcedSingleChoice && stepIndex < replay.steps.length - 1) {
        setStepIndex((idx) => Math.min(idx + 1, replay.steps.length - 1));
      }
    },
    [answers, replay.steps.length, step.forcedSingleChoice, step.id, stepIndex],
  );

  const handleNext = useCallback(() => {
    if (!isLastStep) {
      setStepIndex((idx) => Math.min(idx + 1, replay.steps.length - 1));
    } else {
      setShowSummary(true);
    }
  }, [isLastStep, replay.steps.length]);

  const handleRestart = () => {
    setStepIndex(0);
    setAnswers({});
    setShowSummary(false);
  };

  const jumpToStepById = (stepId: string) => {
    const idx = replay.steps.findIndex((item) => item.id === stepId);
    if (idx >= 0) {
      setStepIndex(idx);
      setShowSummary(false);
    }
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (showSummary) return;
      if (event.key !== "Enter") return;
      const target = event.target;
      const onInteractiveButton =
        target instanceof HTMLButtonElement &&
        !target.disabled &&
        !target.classList.contains("tile");
      if (onInteractiveButton) return;

      if (answers[step.id]) {
        event.preventDefault();
        handleNext();
      } else if (step.forcedSingleChoice) {
        event.preventDefault();
        handleChoose(step.streamerAction);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    answers,
    handleChoose,
    handleNext,
    showSummary,
    step.forcedSingleChoice,
    step.id,
    step.streamerAction,
  ]);

  // 统计全盘与核心考点表现
  const stats = useMemo(() => {
    let answeredCount = 0;
    let matchedCount = 0;
    let keyTotal = 0;
    let keyMatched = 0;
    const divergedSteps: GuidedReplayStep[] = [];
    for (const item of replay.steps) {
      if (item.isKeyDecision) keyTotal += 1;
      const ans = answers[item.id];
      if (!ans) continue;
      answeredCount += 1;
      const ok = guidedActionKey(ans) === guidedActionKey(item.streamerAction);
      if (ok) {
        matchedCount += 1;
        if (item.isKeyDecision) keyMatched += 1;
      } else {
        divergedSteps.push(item);
      }
    }
    return {
      answeredCount,
      matchedCount,
      keyTotal,
      keyMatched,
      divergedSteps,
    };
  }, [answers, replay.steps]);

  // 揭晓后标记手牌上的 你 / 主 / 效 徽标
  const userDiscardTile =
    evaluation?.userAction.type === "discard"
      ? evaluation.userAction.tile
      : undefined;
  const streamerDiscardTile =
    evaluation && step.streamerAction.type === "discard"
      ? step.streamerAction.tile
      : undefined;
  const mathDiscardTile =
    evaluation?.mathTopAction?.type === "discard"
      ? evaluation.mathTopAction.tile
      : undefined;

  const markedUser = new Set<Tile>();
  const markedStreamer = new Set<Tile>();
  const markedMath = new Set<Tile>();

  const wonCount = step.opponents.filter((opp) => opp.won).length;
  const pendingFromOpponent = step.pending
    ? opponentBySeat.get(step.pending.from)
    : undefined;
  const forcedTile =
    step.forcedSingleChoice && step.streamerAction.type === "discard"
      ? step.streamerAction.tile
      : undefined;

  return (
    <>
      <div className="replayRibbon" aria-label="实战打谱进度栏">
        <div className="replayRibbonMeta">
          <span className="replaySourceTag">实战打谱</span>
          <strong>{replay.title}</strong>
          <a
            className="replaySourceLink"
            href={replay.sourceUrl}
            target="_blank"
            rel="noreferrer"
            title={replay.ruleDifferenceNote}
          >
            {replay.sourceLabel}
          </a>
        </div>
        <div className="replayStepper" role="list" aria-label="对局步骤">
          {replay.steps.map((item, idx) => {
            const ans = answers[item.id];
            const canPreviewLabel = idx <= stepIndex || Boolean(ans);
            const matched =
              ans &&
              guidedActionKey(ans) === guidedActionKey(item.streamerAction);
            const stateClass =
              idx === stepIndex
                ? "is-current"
                : ans
                  ? matched
                    ? "is-match"
                    : "is-diff"
                  : "";
            return (
              <button
                key={item.id}
                type="button"
                className={`replayStepDot ${stateClass} ${item.isKeyDecision ? "is-key" : ""} ${item.forcedSingleChoice ? "is-forced" : ""}`}
                title={
                  canPreviewLabel
                    ? `第 ${item.stepNumber} 步（${item.timestamp}）${item.stepLabel}${item.isKeyDecision ? " · 关键手" : ""}`
                    : `第 ${item.stepNumber} 步（${item.timestamp}）${item.isKeyDecision ? " · 关键手" : ""}`
                }
                aria-label={
                  canPreviewLabel
                    ? `跳到第 ${item.stepNumber} 步：${item.stepLabel}`
                    : `跳到第 ${item.stepNumber} 步`
                }
                aria-current={idx === stepIndex ? "step" : undefined}
                onClick={() => {
                  setStepIndex(idx);
                  setShowSummary(false);
                }}
              >
                {item.stepNumber}
              </button>
            );
          })}
        </div>
        <div className="replayRibbonActions">
          <button
            type="button"
            className="replayMiniBtn"
            disabled={stepIndex === 0}
            onClick={() => {
              setStepIndex((idx) => Math.max(0, idx - 1));
              setShowSummary(false);
            }}
          >
            ← 上一步
          </button>
          <button
            type="button"
            className="replayMiniBtn"
            onClick={handleRestart}
          >
            重打本局
          </button>
        </div>
      </div>

      <section className="gameStage replayStage" aria-label="实战互动打谱牌桌">
        <div className="scenery" aria-hidden="true">
          <div className="lantern lantern-left" />
          <div className="lantern lantern-right" />
          <div className="mountain mountain-one" />
          <div className="mountain mountain-two" />
        </div>
        <div className="tableSurface" aria-hidden="true">
          <div className="tableInner" />
        </div>
        <div className="roomPlaque">
          实战复盘<span>无换三张 · 逐手先想后看</span>
        </div>

        {step.opponents.map((opponent) => (
          <ReplayOpponent
            key={opponent.seat}
            opponent={opponent}
            active={step.pending?.from === opponent.seat}
          />
        ))}

        <div className="publicArea">
          {[2, 3, 1, 0].map((seat) => {
            const opp = opponentBySeat.get(seat);
            const discards =
              seat === 0 ? step.ownDiscards : (opp?.discards ?? []);
            const seatLabel =
              seat === 0 ? "本家弃牌" : `${opp?.name ?? ""} · 弃牌`;
            return (
              <div
                className={`discardZone discard-seat-${seat}`}
                key={seat}
                aria-label={seatLabel}
              >
                <span className="discardName">{seatLabel}</span>
                <div className="discardTiles">
                  {discards.map((tileValue, idx) => (
                    <TilePiece
                      tile={tileValue}
                      className="tile-discard"
                      key={`${tileValue}-${idx}`}
                    />
                  ))}
                </div>
              </div>
            );
          })}
          <div className="tableCenter">
            {step.pending ? (
              <div className="latestDiscard" key={step.id}>
                <span>
                  {pendingFromOpponent?.name ?? "对手"}
                  {step.pending.afterKongDiscard ? "杠后打出" : "刚打出"}
                </span>
                <TilePiece tile={step.pending.tile} className="tile-latest" />
              </div>
            ) : step.drawnTile !== undefined ? (
              <div className="latestDiscard" key={step.id}>
                <span>本步摸入</span>
                <TilePiece tile={step.drawnTile} className="tile-latest" />
              </div>
            ) : (
              <div className="tableEmblem">
                <span>实战</span>
                <strong>第 {step.stepNumber} 步</strong>
                <i>{step.stageTag}</i>
              </div>
            )}
            <div className="wallCounter">
              余牌 <b>{step.wallRemaining}</b>
              <span>·</span>已胡 <b>{wonCount}</b> 家<span>·</span>
              {step.timestamp}
            </div>
          </div>
        </div>

        <div className="playerArea">
          {step.skipNote && (
            <div className="replaySkipBanner" role="note">
              <span>衔接</span>
              <p>{step.skipNote}</p>
            </div>
          )}

          <div className="actionBar" aria-live="polite">
            <div className="actionMessage">
              <span className="roundBadge">
                {step.stepNumber}/{replay.steps.length} · {step.stepLabel}
              </span>
              <p>{step.tableEvent}</p>
            </div>
            <div className="actionChoices">
              {!userAction &&
                step.kind === "choose-missing" &&
                suits.map((suit) => (
                  <button
                    className="missingChoice"
                    key={suit.key}
                    type="button"
                    onClick={() =>
                      handleChoose({ type: "missing", suit: suit.key })
                    }
                  >
                    <TilePiece tile={suit.tile} className="tile-choice" />
                    <span>缺{suit.label}</span>
                  </button>
                ))}

              {!userAction &&
                step.kind === "respond" &&
                step.pending &&
                step.pending.choices.map((choice) => (
                  <button
                    key={choice}
                    type="button"
                    className={`gameButton responseAction ${choice === "pass" ? "secondary" : "primary"}`}
                    onClick={() => handleChoose({ type: "respond", choice })}
                  >
                    {choice === "pass"
                      ? responseLabels.pass
                      : `${responseLabels[choice]} ${labelOf(step.pending!.tile)}`}
                  </button>
                ))}

              {!userAction &&
                step.forcedSingleChoice &&
                forcedTile !== undefined && (
                  <button
                    type="button"
                    className="gameButton primary replayNextButton"
                    onClick={() => handleChoose(step.streamerAction)}
                  >
                    打出 {labelOf(forcedTile)} 进下一步 →
                    <kbd className="replayKeyHint">Enter</kbd>
                  </button>
                )}

              {userAction && (
                <button
                  type="button"
                  className="gameButton primary replayNextButton"
                  onClick={handleNext}
                >
                  {isLastStep
                    ? "查看整局思路总结"
                    : "下一步 · 沿主播原局继续 →"}
                  <kbd className="replayKeyHint">Enter</kbd>
                </button>
              )}
            </div>
          </div>

          {!evaluation ? (
            step.forcedSingleChoice && forcedTile !== undefined ? (
              <aside
                className="inlineAdvice thinkFirstPrompt replayForcedPrompt"
                aria-label="必打清缺提示"
              >
                <div className="coachSummary">
                  <div>
                    <strong>
                      强制清缺（唯一合法张：{labelOf(forcedTile)}）
                    </strong>
                    <p>
                      {step.streamerQuote
                        ? `原视频原话：「${step.streamerQuote}」——直接点下方 ${labelOf(forcedTile)} 或按 Enter 秒过。`
                        : `本步没有分歧选择，直接点下方 ${labelOf(forcedTile)} 或按 Enter 秒过（随时可点顶栏圆点回看）。`}
                    </p>
                  </div>
                </div>
              </aside>
            ) : (
              <aside
                className="inlineAdvice thinkFirstPrompt"
                aria-label="先自己想一想"
              >
                <div className="coachSummary">
                  <div>
                    <strong>
                      先自己判断这手怎么选
                      {step.isKeyDecision ? "（本局核心考点）" : ""}
                    </strong>
                    <p>
                      {step.kind === "choose-missing"
                        ? "点击上方「缺万 / 缺条 / 缺筒」选出定缺，选完就地对比主播原话与数学算账。"
                        : step.kind === "respond"
                          ? "点击上方响应按钮做出选择，选完就地展开「你 vs 数学牌效 vs 主播实战」三方对照。"
                          : "直接点击下方亮起手牌出牌，选完就地展开「你 vs 数学牌效 vs 主播实战」三方对照。"}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  className="revealAdviceButton"
                  onClick={() => handleChoose(step.streamerAction)}
                >
                  跳过盲选 · 直接看解析
                </button>
              </aside>
            )
          ) : (
            <aside
              className="inlineAdvice inlineAdviceExpanded replayCompareCard"
              aria-label="三方就地对照"
            >
              <div className="replayCompareGrid">
                <section
                  className={`replayCompareCol is-user ${evaluation.matchesStreamer ? "is-match" : "is-diff"}`}
                >
                  <header className="replayColHead">
                    <span className="replayColBadge user">你的选择</span>
                    <strong>{evaluation.userActionLabel}</strong>
                    <span
                      className={`replayResultTag ${evaluation.matchesStreamer ? "match" : "diff"}`}
                    >
                      {evaluation.matchesStreamer ? "与主播一致" : "与主播不同"}
                    </span>
                  </header>
                  <MetricRow row={evaluation.userRow} />
                </section>

                <section className="replayCompareCol is-math">
                  <header className="replayColHead">
                    <span className="replayColBadge math">数学牌效</span>
                    <strong>{evaluation.mathTopLabel ?? "唯一合法"}</strong>
                    {evaluation.tiedTopLabels && (
                      <span className="replayTiedTag">
                        并列：{evaluation.tiedTopLabels.slice(0, 2).join("、")}
                      </span>
                    )}
                  </header>
                  <MetricRow row={evaluation.mathTopRow} />
                  {evaluation.divergenceHighlight && (
                    <p className="replayDivergeText">
                      {evaluation.divergenceHighlight}
                    </p>
                  )}
                </section>

                <section className="replayCompareCol is-streamer">
                  <header className="replayColHead">
                    <span className="replayColBadge streamer">主播实战</span>
                    <strong>{evaluation.streamerActionLabel}</strong>
                    <span className="replayTimeTag">{step.timestamp}</span>
                  </header>
                  <p className="replayPrincipleLine">
                    {step.streamerPrinciple}
                  </p>
                  <div className="replayQuoteBox">
                    <span className="replaySourceMiniLabel">原视频原话</span>
                    {step.streamerQuote ? (
                      <p className="replayQuoteText">
                        「{step.streamerQuote}」
                      </p>
                    ) : (
                      <p className="replayQuoteEmpty">
                        原视频直接出牌带过，未停顿解说此步。
                      </p>
                    )}
                  </div>
                  <p className="replayAnalysisLine">
                    <span className="replayAnalysisLabel">补充牌理</span>
                    {step.analysisNote}
                  </p>
                  <p className="replayTakeawayLine">
                    <b>带去牌桌：</b>
                    {step.takeawayTip}
                  </p>
                </section>
              </div>
            </aside>
          )}

          <div className="handTray">
            <div className="playerIdentity">
              <div className="avatarFrame">
                <PlayerAvatar seat={0} />
              </div>
              <div>
                <strong>{replay.playerName}</strong>
                <span className="missingBadge">
                  缺{suitLabel(step.missing)}
                </span>
              </div>
            </div>
            <div className="handContent">
              <ReplayMelds melds={step.melds} />
              <div className="hand" role="group" aria-label="本家手牌">
                {sortedHand.map(({ tile: tileValue, key, drawn }) => {
                  const canPlay =
                    !userAction &&
                    step.kind === "discard" &&
                    legalDiscardSet.has(tileValue);

                  let isUserMark = false;
                  let isStreamerMark = false;
                  let isMathMark = false;

                  if (evaluation) {
                    if (
                      userDiscardTile === tileValue &&
                      !markedUser.has(tileValue)
                    ) {
                      isUserMark = true;
                      markedUser.add(tileValue);
                    }
                    if (
                      streamerDiscardTile === tileValue &&
                      !markedStreamer.has(tileValue)
                    ) {
                      isStreamerMark = true;
                      markedStreamer.add(tileValue);
                    }
                    if (
                      mathDiscardTile === tileValue &&
                      mathDiscardTile !== streamerDiscardTile &&
                      !markedMath.has(tileValue)
                    ) {
                      isMathMark = true;
                      markedMath.add(tileValue);
                    }
                  }

                  const markText =
                    isUserMark && isStreamerMark
                      ? "你·主"
                      : isStreamerMark
                        ? "主"
                        : isUserMark
                          ? "你"
                          : isMathMark
                            ? "效"
                            : undefined;

                  return (
                    <button
                      key={key}
                      type="button"
                      className={`tile mahjongTile ${canPlay ? "playable" : ""} ${drawn ? "tile-drawn" : ""} ${isStreamerMark ? "recommended" : ""} ${isUserMark && !isStreamerMark ? "replayPicked" : ""} ${!userAction && step.kind === "discard" && !canPlay ? "unavailable" : ""}`}
                      disabled={!canPlay}
                      aria-label={`${labelOf(tileValue)}${drawn ? "，新摸" : ""}${markText ? `，${markText}` : ""}`}
                      onClick={() =>
                        canPlay &&
                        handleChoose({ type: "discard", tile: tileValue })
                      }
                    >
                      <MahjongFace tile={tileValue} />
                      {drawn && <span className="drawnMark">摸</span>}
                      {markText && (
                        <span
                          className={`replayTileMark ${isStreamerMark ? "is-streamer" : isUserMark ? "is-user" : "is-math"}`}
                        >
                          {markText}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {showSummary && (
          <div className="resultBackdrop">
            <section
              className="resultPanel replaySummaryPanel"
              aria-label="实战打谱总结"
            >
              <span className="resultSeal">打谱复盘</span>
              <h2>本局实战思路提炼</h2>
              <p className="resultSubtitle">{replay.outcomeSummary}</p>

              <div className="replaySummaryStats">
                <div>
                  <span>全部步骤一致</span>
                  <b>
                    {stats.matchedCount} / {replay.steps.length}
                  </b>
                </div>
                <div>
                  <span>核心考点一致</span>
                  <b>
                    {stats.keyMatched} / {stats.keyTotal}
                  </b>
                </div>
                <div>
                  <span>出现分歧的手</span>
                  <b>{stats.divergedSteps.length} 步</b>
                </div>
              </div>

              <div className="replaySummaryRules">
                {replay.summaryRules.map((rule) => (
                  <article className="replayRuleCard" key={rule.stepId}>
                    <div>
                      <strong>{rule.title}</strong>
                      <p>{rule.detail}</p>
                    </div>
                    <button
                      type="button"
                      className="replayMiniBtn"
                      onClick={() => jumpToStepById(rule.stepId)}
                    >
                      回看这手
                    </button>
                  </article>
                ))}
              </div>

              {stats.divergedSteps.length > 0 && (
                <div className="replayDivergeJumpBox">
                  <span>你与主播思路不同的手（点击回看）：</span>
                  <div className="replayDivergeChips">
                    {stats.divergedSteps.map((item) => (
                      <button
                        type="button"
                        key={item.id}
                        className="replayMiniBtn"
                        onClick={() => jumpToStepById(item.id)}
                      >
                        第 {item.stepNumber} 步 · {item.stepLabel}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="resultLearningActions">
                <button
                  type="button"
                  className="gameButton secondary"
                  onClick={() => setShowSummary(false)}
                >
                  查看牌桌
                </button>
                <button
                  type="button"
                  className="gameButton primary"
                  onClick={handleRestart}
                >
                  再刷一遍
                </button>
              </div>
            </section>
          </div>
        )}
      </section>

      <footer className="tableToolbar replayFooter">
        <div className="replayFooterNote">
          <span>规则提示：{replay.ruleDifferenceNote}</span>
        </div>
        <div>
          <button
            type="button"
            className="textButton"
            onClick={() => setShowSummary(true)}
          >
            整局思路总结
          </button>
        </div>
      </footer>
    </>
  );
}
