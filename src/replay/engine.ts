import {
  buildTileBreakdown,
  summarizeBreakdownHeadline,
  type ActionBreakdownRow,
} from "../components/tileBreakdown";
import type { DecisionAction } from "../game/advice";
import type { PublicTile } from "../game/game";
import { analyzeMissingChoices, SUIT_NAMES } from "../game/openingAdvice";
import { isWinningHand } from "../game/rules";
import { labelOf, suitOf, type Suit, type Tile } from "../game/tiles";
import type { PlayerView } from "../game/view";
import type {
  GuidedAction,
  GuidedReplayCase,
  GuidedReplayStep,
  MissingComparisonRow,
  StepEvaluation,
} from "./types";

const responseLabels = {
  pass: "过",
  pung: "碰",
  kong: "直杠",
  hu: "点胡",
} as const;

export function guidedActionKey(action: GuidedAction): string {
  if (action.type === "missing") return `missing:${action.suit}`;
  if (action.type === "discard") return `discard:${action.tile}`;
  return `respond:${action.choice}`;
}

export function formatGuidedAction(
  action: GuidedAction,
  pendingTile?: Tile,
): string {
  if (action.type === "missing") return `缺${SUIT_NAMES[action.suit]}`;
  if (action.type === "discard") return `打 ${labelOf(action.tile)}`;
  if (action.choice === "pass") return "过";
  const tileText = pendingTile !== undefined ? ` ${labelOf(pendingTile)}` : "";
  return `${responseLabels[action.choice]}${tileText}`;
}

function legalDiscardsForStep(step: GuidedReplayStep): Tile[] {
  if (step.kind !== "discard" || !step.missing) return [];
  const missingTiles = step.hand.filter(
    (item) => suitOf(item) === step.missing,
  );
  return missingTiles.length > 0 ? missingTiles : [...step.hand];
}

export function buildReplayPlayerView(step: GuidedReplayStep): PlayerView {
  const publicTiles: PublicTile[] = [];
  for (const opponent of step.opponents) {
    if (opponent.won && opponent.winTile !== undefined) {
      publicTiles.push({
        kind: "self-win",
        seat: opponent.seat,
        tile: opponent.winTile,
      });
    }
  }

  const decision: PlayerView["decision"] =
    step.kind === "respond" && step.pending
      ? {
          kind: "respond",
          responseKind: step.pending.kind,
          from: step.pending.from,
          tile: step.pending.tile,
          choices: [...step.pending.choices],
        }
      : step.kind === "discard"
        ? {
            kind: "self",
            canWin: false,
            concealedKongs: [],
            addedKongs: [],
          }
        : undefined;

  return {
    seat: 0,
    hand: [...step.hand],
    melds: step.melds.map((meld) => ({ ...meld })),
    missing: step.missing,
    legalDiscards: legalDiscardsForStep(step),
    ownDiscards: [...step.ownDiscards],
    opponents: step.opponents.map((opponent) => ({
      seat: opponent.seat,
      handCount: opponent.handCount,
      melds: opponent.melds.map((meld) => ({ ...meld })),
      discards: [...opponent.discards],
      missing: opponent.missing,
      won: opponent.won,
      score: 0,
    })),
    wallRemaining: step.wallRemaining,
    publicTiles,
    decision,
  };
}

function toDecisionAction(action: GuidedAction): DecisionAction {
  if (action.type === "missing") {
    return { type: "missing", suit: action.suit };
  }
  if (action.type === "discard") {
    return { type: "discard", tile: action.tile };
  }
  return { type: "respond", choice: action.choice };
}

function decisionActionToGuided(
  action?: DecisionAction,
): GuidedAction | undefined {
  if (!action) return undefined;
  if (action.type === "missing") return { type: "missing", suit: action.suit };
  if (action.type === "discard") return { type: "discard", tile: action.tile };
  if (action.type === "respond") {
    return { type: "respond", choice: action.choice };
  }
  return undefined;
}

function countOccurrences(tiles: readonly Tile[], target: Tile): number {
  let total = 0;
  for (const item of tiles) {
    if (item === target) total += 1;
  }
  return total;
}

function removeOneTile(tiles: readonly Tile[], target: Tile): Tile[] {
  const next = [...tiles];
  const index = next.indexOf(target);
  if (index >= 0) next.splice(index, 1);
  return next;
}

function sameTileMultiset(a: readonly Tile[], b: readonly Tile[]): boolean {
  if (a.length !== b.length) return false;
  const sa = [...a].sort((x, y) => x - y);
  const sb = [...b].sort((x, y) => x - y);
  return sa.every((value, index) => value === sb[index]);
}

export function validateGuidedReplay(replay: GuidedReplayCase): string[] {
  const errors: string[] = [];
  if (replay.steps.length === 0) {
    return ["复盘对局缺少任何步骤。"];
  }

  for (let index = 0; index < replay.steps.length; index += 1) {
    const step = replay.steps[index];
    const prefix = `步骤 ${index + 1} (${step.id})`;
    const counts = Array<number>(27).fill(0);
    const addTile = (value: Tile, amount = 1) => {
      if (!Number.isInteger(value) || value < 0 || value >= 27) {
        errors.push(`${prefix} 存在无效牌值 ${value}`);
        return;
      }
      counts[value] += amount;
    };

    for (const item of step.hand) addTile(item);
    for (const meld of step.melds) {
      addTile(meld.tile, meld.type === "kong" ? 4 : 3);
    }
    for (const item of step.ownDiscards) addTile(item);

    const seats = new Set<number>();
    for (const opponent of step.opponents) {
      seats.add(opponent.seat);
      for (const meld of opponent.melds) {
        addTile(meld.tile, meld.type === "kong" ? 4 : 3);
      }
      for (const item of opponent.discards) addTile(item);
      if (opponent.won && opponent.winTile !== undefined) {
        addTile(opponent.winTile);
      }
    }
    if (seats.size !== 3) {
      errors.push(`${prefix} 对手座位数应为 3，实际为 ${seats.size}`);
    }

    for (let tileValue = 0; tileValue < 27; tileValue += 1) {
      if (counts[tileValue] > 4) {
        errors.push(
          `${prefix} 公开与本家手牌中 ${labelOf(tileValue)} 共计 ${counts[tileValue]} 张，超过 4 张上限`,
        );
      }
    }

    if (step.kind === "choose-missing") {
      if (step.hand.length !== 13 && step.hand.length !== 14) {
        errors.push(
          `${prefix} 定缺阶段手牌张数应为 13 或 14，实际 ${step.hand.length}`,
        );
      }
      if (step.streamerAction.type !== "missing") {
        errors.push(`${prefix} 定缺步骤的主播动作必须是 missing`);
      }
    } else if (step.kind === "discard") {
      const expected = 14 - step.melds.length * 3;
      if (step.hand.length !== expected) {
        errors.push(
          `${prefix} 出牌阶段手牌张数应为 ${expected}，实际 ${step.hand.length}`,
        );
      }
      if (!step.missing) {
        errors.push(`${prefix} 出牌阶段缺少定缺花色`);
      }
      if (step.drawnTile !== undefined && !step.hand.includes(step.drawnTile)) {
        errors.push(`${prefix} 新摸张 ${labelOf(step.drawnTile)} 不在手牌中`);
      }
      if (step.streamerAction.type !== "discard") {
        errors.push(`${prefix} 出牌步骤的主播动作必须是 discard`);
      } else {
        const legal = legalDiscardsForStep(step);
        if (!legal.includes(step.streamerAction.tile)) {
          errors.push(
            `${prefix} 主播弃牌 ${labelOf(step.streamerAction.tile)} 不在合法弃牌集合内`,
          );
        }
      }
    } else if (step.kind === "respond") {
      const expected = 13 - step.melds.length * 3;
      if (step.hand.length !== expected) {
        errors.push(
          `${prefix} 响应阶段手牌张数应为 ${expected}，实际 ${step.hand.length}`,
        );
      }
      if (!step.pending) {
        errors.push(`${prefix} 响应阶段缺少 pending 响应牌信息`);
      } else if (step.streamerAction.type !== "respond") {
        errors.push(`${prefix} 响应阶段主播动作必须是 respond`);
      } else {
        const choice = step.streamerAction.choice;
        if (!step.pending.choices.includes(choice)) {
          errors.push(`${prefix} 主播响应 ${choice} 不在合法选项内`);
        }
        const inHand = countOccurrences(step.hand, step.pending.tile);
        if (choice === "pung" && inHand < 2) {
          errors.push(
            `${prefix} 碰 ${labelOf(step.pending.tile)} 需要至少 2 张暗牌`,
          );
        }
        if (choice === "kong" && inHand < 3) {
          errors.push(
            `${prefix} 直杠 ${labelOf(step.pending.tile)} 需要至少 3 张暗牌`,
          );
        }
        if (
          choice === "hu" &&
          (!step.missing ||
            !isWinningHand(
              [...step.hand, step.pending.tile],
              step.missing,
              step.melds.length,
            ))
        ) {
          errors.push(
            `${prefix} 点胡 ${labelOf(step.pending.tile)} 未通过和牌规则判定`,
          );
        }
      }
    }

    // 校验相邻非跳过步骤的手牌衔接
    if (index > 0 && !step.skipNote) {
      const prev = replay.steps[index - 1];
      if (prev.kind === "choose-missing" && step.kind === "discard") {
        const expectedHand =
          step.drawnTile !== undefined
            ? [...prev.hand, step.drawnTile]
            : prev.hand;
        if (!sameTileMultiset(expectedHand, step.hand)) {
          errors.push(`${prefix} 定缺后进入出牌手牌未与上一步衔接`);
        }
      } else if (
        prev.kind === "discard" &&
        prev.streamerAction.type === "discard" &&
        step.kind === "discard" &&
        step.drawnTile !== undefined
      ) {
        const expectedHand = [
          ...removeOneTile(prev.hand, prev.streamerAction.tile),
          step.drawnTile,
        ];
        if (!sameTileMultiset(expectedHand, step.hand)) {
          errors.push(`${prefix} 摸打手牌未与上一步弃牌 + 本步新摸牌衔接`);
        }
      } else if (
        prev.kind === "discard" &&
        prev.streamerAction.type === "discard" &&
        step.kind === "respond"
      ) {
        const expectedHand = removeOneTile(prev.hand, prev.streamerAction.tile);
        if (!sameTileMultiset(expectedHand, step.hand)) {
          errors.push(`${prefix} 响应手牌未与上一步弃牌结果衔接`);
        }
      } else if (
        prev.kind === "respond" &&
        prev.pending &&
        prev.streamerAction.type === "respond" &&
        step.kind === "discard"
      ) {
        if (prev.streamerAction.choice === "pung") {
          const expectedHand = removeOneTile(
            removeOneTile(prev.hand, prev.pending.tile),
            prev.pending.tile,
          );
          if (!sameTileMultiset(expectedHand, step.hand)) {
            errors.push(`${prefix} 碰后出牌手牌未扣减两张被碰暗牌`);
          }
        } else if (
          prev.streamerAction.choice === "kong" &&
          step.drawnTile !== undefined
        ) {
          const expectedHand = [
            ...removeOneTile(
              removeOneTile(
                removeOneTile(prev.hand, prev.pending.tile),
                prev.pending.tile,
              ),
              prev.pending.tile,
            ),
            step.drawnTile,
          ];
          if (!sameTileMultiset(expectedHand, step.hand)) {
            errors.push(`${prefix} 直杠补摸后手牌未正确扣减三张并补 1 张`);
          }
        }
      }
    }
  }

  return errors;
}

export function evaluateReplayStep(
  step: GuidedReplayStep,
  userAction: GuidedAction,
): StepEvaluation {
  const view = buildReplayPlayerView(step);
  const pendingTile = step.pending?.tile;
  const userActionLabel = formatGuidedAction(userAction, pendingTile);
  const streamerActionLabel = formatGuidedAction(
    step.streamerAction,
    pendingTile,
  );
  const matchesStreamer =
    guidedActionKey(userAction) === guidedActionKey(step.streamerAction);

  if (step.kind === "choose-missing") {
    const ranked = analyzeMissingChoices(step.hand);
    const topSuit: Suit = ranked[0].suit;
    const mathTopAction: GuidedAction = { type: "missing", suit: topSuit };
    const missingRows: MissingComparisonRow[] = ranked.map((item, idx) => ({
      suit: item.suit,
      label: `缺${SUIT_NAMES[item.suit]}`,
      count: item.count,
      retainedShanten: item.retainedShanten,
      retainedMelds: item.retainedMelds,
      retainedEffectiveDraws: item.retainedEffectiveDraws,
      isTopEfficiency: idx === 0,
      isStreamer:
        step.streamerAction.type === "missing" &&
        step.streamerAction.suit === item.suit,
      isUser: userAction.type === "missing" && userAction.suit === item.suit,
    }));

    const toPseudoRow = (
      row?: MissingComparisonRow,
    ): ActionBreakdownRow | undefined =>
      row
        ? {
            key: `missing:${row.suit}`,
            action: { type: "missing", suit: row.suit },
            label: row.label,
            shanten: row.retainedShanten,
            effectiveTotal: row.retainedEffectiveDraws,
            waits: [],
            exhaustedWaits: [],
            note: `需清 ${row.count} 张 · 保留两门含 ${row.retainedMelds} 组面子 · ${row.retainedShanten} 向听`,
            isTopEfficiency: row.isTopEfficiency,
            isRecommended: row.isStreamer,
            isChosen: row.isUser,
          }
        : undefined;

    const userMissing = missingRows.find((r) => r.isUser);
    const streamerMissing = missingRows.find((r) => r.isStreamer);
    const topMissing = missingRows[0];
    const streamerMatchesMath =
      guidedActionKey(step.streamerAction) === guidedActionKey(mathTopAction);
    const userMatchesMath =
      guidedActionKey(userAction) === guidedActionKey(mathTopAction);

    return {
      step,
      view,
      userAction,
      userActionLabel,
      streamerActionLabel,
      mathTopAction,
      mathTopLabel: topMissing.label,
      matchesStreamer,
      streamerMatchesMath,
      userMatchesMath,
      userRow: toPseudoRow(userMissing),
      streamerRow: toPseudoRow(streamerMissing),
      mathTopRow: toPseudoRow(topMissing),
      missingRows,
      mathHeadline: `纯牌面定缺最优为${topMissing.label}（仅需清 ${topMissing.count} 张，保留两门 ${topMissing.retainedShanten} 向听、有效进张 ${topMissing.retainedEffectiveDraws} 张）。`,
      divergenceHighlight: !streamerMatchesMath
        ? `主播未取纯牌面最优的${topMissing.label}，而是改选${streamerActionLabel}，请对照下方主播大局观理由。`
        : undefined,
    };
  }

  const breakdown = buildTileBreakdown(view, {
    recommendedAction: toDecisionAction(step.streamerAction),
    chosenAction: toDecisionAction(userAction),
  });

  const userKey = guidedActionKey(userAction);
  const streamerKey = guidedActionKey(step.streamerAction);
  const userRow = breakdown.rows.find((row) => row.key === userKey);
  const streamerRow = breakdown.rows.find((row) => row.key === streamerKey);
  const topEfficiencyRows = breakdown.rows.filter((row) =>
    row.shanten === -1 ? true : Boolean(row.isTopEfficiency),
  );
  const mathTopRow =
    breakdown.rows.find((row) => row.shanten === -1) ??
    (streamerRow?.isTopEfficiency ? streamerRow : undefined) ??
    topEfficiencyRows[0] ??
    breakdown.rows[0];
  const tiedTopLabels = topEfficiencyRows
    .filter((row) => row.key !== mathTopRow?.key)
    .map((row) => row.label);
  const mathTopAction = decisionActionToGuided(mathTopRow?.action);
  const mathTopLabel = mathTopRow?.label;
  const streamerMatchesMath = Boolean(
    streamerRow &&
    (streamerRow.shanten === -1 ||
      streamerRow.isTopEfficiency ||
      breakdown.kind === "missing"),
  );
  const userMatchesMath = Boolean(
    userRow &&
    (userRow.shanten === -1 ||
      userRow.isTopEfficiency ||
      breakdown.kind === "missing"),
  );

  const mathHeadline =
    summarizeBreakdownHeadline(breakdown) ??
    (mathTopRow
      ? `当前纯牌效最优为 ${mathTopRow.label}。`
      : "当前无多余分支。");

  let divergenceHighlight: string | undefined;
  if (!streamerMatchesMath && mathTopRow && streamerRow) {
    const mathDetail =
      mathTopRow.shanten === 0
        ? `听牌余 ${mathTopRow.effectiveTotal} 张${mathTopRow.maxWinPoints ? `、底算 ${mathTopRow.maxWinPoints} 分` : ""}`
        : `${mathTopRow.shanten} 向听、进张余 ${mathTopRow.effectiveTotal} 张`;
    const streamerDetail =
      streamerRow.shanten === 0
        ? `听牌余 ${streamerRow.effectiveTotal} 张${streamerRow.maxWinPoints ? `、底算 ${streamerRow.maxWinPoints} 分` : ""}`
        : `${streamerRow.shanten} 向听、进张余 ${streamerRow.effectiveTotal} 张`;
    divergenceHighlight = `核心取舍：纯数学牌效最高为「${mathTopRow.label}」（${mathDetail}），主播实际选了「${streamerRow.label}」（${streamerDetail}）——重点看主播为何为番型、读牌或防炮做出取舍。`;
  }

  return {
    step,
    view,
    userAction,
    userActionLabel,
    streamerActionLabel,
    mathTopAction,
    mathTopLabel,
    matchesStreamer,
    streamerMatchesMath,
    userMatchesMath,
    userRow,
    streamerRow,
    mathTopRow,
    tiedTopLabels: tiedTopLabels.length > 0 ? tiedTopLabels : undefined,
    breakdown,
    mathHeadline,
    divergenceHighlight,
  };
}
