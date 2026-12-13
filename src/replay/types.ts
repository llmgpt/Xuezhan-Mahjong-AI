import type {
  ActionBreakdownRow,
  TileBreakdown,
} from "../components/tileBreakdown";
import type { ResponseChoice } from "../game/game";
import type { Meld } from "../game/scoring";
import type { Suit, Tile } from "../game/tiles";
import type { PlayerView } from "../game/view";

export type GuidedAction =
  | { type: "missing"; suit: Suit }
  | { type: "discard"; tile: Tile }
  | { type: "respond"; choice: ResponseChoice };

export type GuidedStepKind = "choose-missing" | "discard" | "respond";

export interface GuidedOpponentSnapshot {
  seat: 1 | 2 | 3;
  name: string;
  handCount: number;
  melds: Meld[];
  discards: Tile[];
  missing?: Suit;
  won: boolean;
  winTile?: Tile;
  readNote?: string;
}

export interface GuidedPendingOffer {
  kind: "discard" | "rob-kong";
  from: 1 | 2 | 3;
  tile: Tile;
  choices: ResponseChoice[];
  afterKongDiscard?: boolean;
}

export interface GuidedReplayStep {
  id: string;
  stepNumber: number;
  kind: GuidedStepKind;
  stepLabel: string;
  stageTag: string;
  timestamp: string;
  isKeyDecision: boolean;
  forcedSingleChoice?: boolean;
  skipNote?: string;
  tableEvent: string;
  wallRemaining: number;
  hand: Tile[];
  drawnTile?: Tile;
  melds: Meld[];
  missing?: Suit;
  ownDiscards: Tile[];
  opponents: GuidedOpponentSnapshot[];
  pending?: GuidedPendingOffer;
  streamerAction: GuidedAction;
  streamerPrinciple: string;
  /** 原视频字幕中的主播原话；若原视频该步未停顿解说则留空。 */
  streamerQuote?: string;
  /** 结合当前牌面整理的补充牌理说明（与主播原话严格区分）。 */
  analysisNote: string;
  takeawayTip: string;
}

export interface GuidedReplaySummaryRule {
  title: string;
  detail: string;
  stepId: string;
}

export interface GuidedReplayCase {
  id: string;
  title: string;
  subtitle: string;
  sourceLabel: string;
  sourceUrl: string;
  ruleDifferenceNote: string;
  playerName: string;
  outcomeSummary: string;
  summaryRules: GuidedReplaySummaryRule[];
  steps: GuidedReplayStep[];
}

export interface MissingComparisonRow {
  suit: Suit;
  label: string;
  count: number;
  retainedShanten: number;
  retainedMelds: number;
  retainedEffectiveDraws: number;
  isTopEfficiency: boolean;
  isStreamer: boolean;
  isUser: boolean;
}

export interface StepEvaluation {
  step: GuidedReplayStep;
  view: PlayerView;
  userAction: GuidedAction;
  userActionLabel: string;
  streamerActionLabel: string;
  mathTopAction?: GuidedAction;
  mathTopLabel?: string;
  matchesStreamer: boolean;
  streamerMatchesMath: boolean;
  userMatchesMath: boolean;
  userRow?: ActionBreakdownRow;
  streamerRow?: ActionBreakdownRow;
  mathTopRow?: ActionBreakdownRow;
  tiedTopLabels?: string[];
  missingRows?: MissingComparisonRow[];
  breakdown?: TileBreakdown;
  mathHeadline: string;
  divergenceHighlight?: string;
}
