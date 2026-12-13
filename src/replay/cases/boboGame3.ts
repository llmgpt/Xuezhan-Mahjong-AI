import type { Meld } from "../../game/scoring";
import { tile, type Tile } from "../../game/tiles";
import type { GuidedOpponentSnapshot, GuidedReplayCase } from "../types";

const w = (rank: number): Tile => tile("wan", rank);
const t = (rank: number): Tile => tile("tiao", rank);
const b = (rank: number): Tile => tile("tong", rank);

function meldPung(tileValue: Tile, from: number): Meld {
  return { type: "pung", tile: tileValue, from };
}

function meldKong(
  tileValue: Tile,
  from: number | null,
  kongKind: "direct" | "concealed" | "added",
): Meld {
  return { type: "kong", tile: tileValue, from, kongKind };
}

function makeOpponents(
  seat1: Partial<GuidedOpponentSnapshot>,
  seat2: Partial<GuidedOpponentSnapshot>,
  seat3: Partial<GuidedOpponentSnapshot>,
): GuidedOpponentSnapshot[] {
  return [
    {
      seat: 1,
      name: "下家 · 鲨鱼辣椒",
      handCount: 13,
      melds: [],
      discards: [],
      missing: "tiao",
      won: false,
      ...seat1,
    },
    {
      seat: 2,
      name: "对家 · 小张",
      handCount: 13,
      melds: [],
      discards: [],
      missing: "wan",
      won: false,
      ...seat2,
    },
    {
      seat: 3,
      name: "上家 · 孙姐",
      handCount: 13,
      melds: [],
      discards: [],
      missing: "wan",
      won: false,
      ...seat3,
    },
  ];
}

/**
 * 真实公开实战复盘：B站 UP主「四川麻将波波」《四川麻将技巧：听口选择，有依据没问题，凭感觉全是错》第 3 局（03:38–06:11）。
 * 所有手牌、摸打、碰杠与桌面关键现张均逐帧核对视频实拍画面，并严格区分「原视频原话」与「补充牌理」。
 */
export const boboGame3Replay: GuidedReplayCase = {
  id: "bobo-BV1n2VA61EeZ-g3",
  title: "波波实战第 3 局：看堂子拆搭 + 听口两度转换",
  subtitle:
    "一局看完：定缺定位 → 直杠定调 → 见三张7万果断拆5万 → 拒贪大对子跑路 → 碰6万换单钓 → 反换3筒吃杠上炮",
  sourceLabel: "B站 · BV1n2VA61EeZ",
  sourceUrl: "https://www.bilibili.com/video/BV1n2VA61EeZ?t=218",
  ruleDifferenceNote:
    "原实拍为成都血战到底（无换三张、直接定缺、血战到底），每步向听、扣桌牌有效进张与底算均由本地规则引擎实时计算。",
  playerName: "波波（本家）",
  outcomeSummary:
    "全盘 14 步收官：上家补杠 8筒 开弯雨，杠上摸出 3筒 放炮，本家单钓 3筒 吃杠上炮（对对胡 + 1 根）拿下。",
  summaryRules: [
    {
      title: "1. 开杠后立刻重新定调，不死磕清一色",
      detail:
        "起手两家缺万本来考虑过万子清一色，但 7筒 直杠落地后立刻转「带根速胡」，避免后面纠结两头落空。",
      stepId: "kong-7tong",
    },
    {
      title: "2. 拆搭前先扫堂子：外面现三张的两面要降级",
      detail:
        "摸到 6万 成对时，因为堂子已现三张 7万，56万 的进张价值大跌，果断打 5万 留 66万 对子，专心摸 1、4万 与 3筒。",
      stepId: "draw-6wan-cut-5wan",
    },
    {
      title: "3. 对手清一色已听牌时，绝不为了大番拖慢速度",
      detail:
        "摸到 4筒 成对可转大对子，但多家收筒难碰且对家条子清一色已下叫，果断打 4筒 维持最宽进张，先求跑路。",
      stepId: "draw-4tong-avoid-greed",
    },
    {
      title: "4. 听口不是定了就不改：摸到新牌就修正外面的牌型推理",
      detail:
        "先碰 6万 避开未知的 3筒 改单钓 2筒；终盘摸到 3筒 证明外面不是一坎 3筒，反推低张筒子为两套连子、外面会多 3筒，反换单钓 3筒成功收炮。",
      stepId: "draw-3tong-switch-wait",
    },
  ],
  steps: [
    {
      id: "opening-missing",
      stepNumber: 1,
      kind: "choose-missing",
      stepLabel: "开局定缺",
      stageTag: "开局定调",
      timestamp: "03:41",
      isKeyDecision: true,
      tableEvent:
        "13 张起手完毕（本局无换三张，直接定缺）。分布：6 张万、5 张筒（含 7筒 一坎）、仅 2 张条（一对 3条）。",
      wallRemaining: 55,
      hand: [
        w(2),
        w(2),
        w(3),
        w(6),
        w(8),
        w(9),
        t(3),
        t(3),
        b(2),
        b(4),
        b(7),
        b(7),
        b(7),
      ],
      melds: [],
      ownDiscards: [],
      opponents: makeOpponents(
        { missing: undefined },
        { missing: undefined },
        { missing: undefined },
      ),
      streamerAction: { type: "missing", suit: "tiao" },
      streamerPrinciple: "最少门清缺快，保住 6 张万 + 7筒暗刻",
      streamerQuote:
        "这局起手的牌除了 689 万，其他的都还比较成型。两家缺万，两家缺条，2 对 2。",
      analysisNote:
        "条子只有一对 3条 最少，两步即可清完；保留万子 6 张与筒子一坎 7筒 加 24筒，向听和进张都是三门里最好的。",
      takeawayTip:
        "只有 2 张的门除非另两门极烂，否则优先定缺；两步清完就能迅速转入进攻节奏。",
    },
    {
      id: "clear-missing-1",
      stepNumber: 2,
      kind: "discard",
      stepLabel: "第 1 手必打清缺",
      stageTag: "清缺阶段",
      timestamp: "03:46",
      isKeyDecision: false,
      forcedSingleChoice: true,
      tableEvent:
        "各家定缺亮明：上家、对家缺万，下家与本家缺条。本家摸入 5万 连成 56万，按规则必须先打缺门 3条。",
      wallRemaining: 50,
      hand: [
        w(2),
        w(2),
        w(3),
        w(5),
        w(6),
        w(8),
        w(9),
        t(3),
        t(3),
        b(2),
        b(4),
        b(7),
        b(7),
        b(7),
      ],
      drawnTile: w(5),
      melds: [],
      missing: "tiao",
      ownDiscards: [],
      opponents: makeOpponents(
        { handCount: 13, discards: [t(2)] },
        { handCount: 10, melds: [meldPung(t(9), 1)], discards: [w(5)] },
        { handCount: 13, discards: [w(9), w(1)] },
      ),
      streamerAction: { type: "discard", tile: t(3) },
      streamerPrinciple: "唯一合法清缺牌，趁清缺记住两家缺万红利",
      analysisNote:
        "本步只有 3条 合法可打；此时上家、对家都缺万，后续万子进张与碰牌会很宽松。",
      takeawayTip: "清缺轮顺手记住谁缺哪门，提前定好主攻花色。",
    },
    {
      id: "clear-missing-2",
      stepNumber: 3,
      kind: "discard",
      stepLabel: "清完最后一张缺门",
      stageTag: "清缺阶段",
      timestamp: "03:54",
      isKeyDecision: false,
      forcedSingleChoice: true,
      tableEvent:
        "下家碰 9筒、对家碰 9条；本家摸入 1筒 成 124筒，打出最后一张 3条 完成清缺。",
      wallRemaining: 45,
      hand: [
        w(2),
        w(2),
        w(3),
        w(5),
        w(6),
        w(8),
        w(9),
        t(3),
        b(1),
        b(2),
        b(4),
        b(7),
        b(7),
        b(7),
      ],
      drawnTile: b(1),
      melds: [],
      missing: "tiao",
      ownDiscards: [t(3)],
      opponents: makeOpponents(
        {
          handCount: 10,
          melds: [meldPung(b(9), 2)],
          discards: [t(2), t(6)],
        },
        {
          handCount: 10,
          melds: [meldPung(t(9), 1)],
          discards: [w(5), w(8)],
        },
        { handCount: 13, discards: [w(9), w(1), w(9)] },
      ),
      streamerAction: { type: "discard", tile: t(3) },
      streamerPrinciple: "清完缺门，观望 7筒 动向决定做不做万子清一色",
      streamerQuote:
        "万子虽然缺门上有优势，但是筒子这边有一坎 7 筒，能不能规划去做万子清一色，那就要看情况了。",
      analysisNote:
        "本步同样为唯一合法清缺张；清完缺门时先在心里列出两条候选路线（两门速胡 vs 万子清一色），看下一手来牌拍板。",
      takeawayTip: "清完缺门那一刻就要有路线预案，别边走边犹豫。",
    },
    {
      id: "kong-7tong",
      stepNumber: 4,
      kind: "respond",
      stepLabel: "7筒来了，杠不杠？",
      stageTag: "路线定调",
      timestamp: "03:57",
      isKeyDecision: true,
      tableEvent:
        "对家小张（缺万）打出 7筒！手里正好有一坎 7筒：直杠收杠钱并补摸 1 张，还是过牌保留万子清一色可能？",
      wallRemaining: 43,
      hand: [
        w(2),
        w(2),
        w(3),
        w(5),
        w(6),
        w(8),
        w(9),
        b(1),
        b(2),
        b(4),
        b(7),
        b(7),
        b(7),
      ],
      melds: [],
      missing: "tiao",
      ownDiscards: [t(3), t(3)],
      opponents: makeOpponents(
        {
          handCount: 10,
          melds: [meldPung(b(9), 2)],
          discards: [t(2), t(6), t(4)],
        },
        {
          handCount: 10,
          melds: [meldPung(t(9), 1)],
          discards: [w(5), w(8), b(7)],
        },
        { handCount: 13, discards: [w(9), w(1), w(9)] },
      ),
      pending: {
        kind: "discard",
        from: 2,
        tile: b(7),
        choices: ["kong", "pass"],
      },
      streamerAction: { type: "respond", choice: "kong" },
      streamerPrinciple: "直杠落袋带根，立刻定调「带根速胡」",
      streamerQuote:
        "7 筒出来了，下个直雨。那这手牌最好的结局可能就是带根自摸。",
      analysisNote:
        "直杠既有确定杠钱又直接锁定 1 根加番，同时彻底断掉清一色念头，让后续每一步都围绕速度来打。",
      takeawayTip:
        "两门结构已成型且自带暗刻开直杠时，别为了强追清一色放弃确定收益与速度。",
    },
    {
      id: "after-kong-cut-9wan",
      stepNumber: 5,
      kind: "discard",
      stepLabel: "杠后补 1筒，怎么拆搭？",
      stageTag: "牌效拆搭",
      timestamp: "04:03",
      isKeyDecision: true,
      tableEvent:
        "直杠 7筒 后补摸到 1筒（形成 1124筒）。当前万子 2235689万、筒子 1124筒，搭子溢出，先拆哪张？",
      wallRemaining: 42,
      hand: [w(2), w(2), w(3), w(5), w(6), w(8), w(9), b(1), b(1), b(2), b(4)],
      drawnTile: b(1),
      melds: [meldKong(b(7), 2, "direct")],
      missing: "tiao",
      ownDiscards: [t(3), t(3)],
      opponents: makeOpponents(
        {
          handCount: 10,
          melds: [meldPung(b(9), 2)],
          discards: [t(2), t(6), t(4)],
        },
        {
          handCount: 10,
          melds: [meldPung(t(9), 1)],
          discards: [w(5), w(8)],
        },
        { handCount: 13, discards: [w(9), w(1), w(9)] },
      ),
      streamerAction: { type: "discard", tile: w(9) },
      streamerPrinciple: "搭子够数先砍最弱边搭 89万，9万堂子已现两张",
      analysisNote:
        "已有 7筒 一杠，手内 223万、56万、11筒、24筒 搭子已满，89万 是最弱边搭且 9万 已现两张，切 9万 保住全部好搭与 19 张有效进张。",
      takeawayTip:
        "手牌够五搭（含已成副露）时，第一时间砍掉 12/89 最弱边搭，保留两面与带对复合搭。",
    },
    {
      id: "pung-1tong",
      stepNumber: 6,
      kind: "respond",
      stepLabel: "下家已胡走，1筒碰不碰？",
      stageTag: "中盘提速",
      timestamp: "04:35",
      isKeyDecision: true,
      skipNote:
        "04:06–04:34 无变化摸打省略：期间上家碰 8筒、对家碰 4条，上家打 2万 被下家点胡退场，对家连打筒子露出条子清一色信号。",
      tableEvent:
        "下家已点胡 2万 退场，对家小张接连打出 6筒、5筒，现在又打出 1筒！手里有一对 1筒，碰不碰？",
      wallRemaining: 28,
      hand: [w(2), w(2), w(3), w(5), w(6), w(8), b(1), b(1), b(2), b(4)],
      melds: [meldKong(b(7), 2, "direct")],
      missing: "tiao",
      ownDiscards: [t(3), t(3), w(9), t(6), t(8)],
      opponents: makeOpponents(
        {
          handCount: 10,
          melds: [meldPung(b(9), 2)],
          discards: [t(2), t(6), w(8), w(7)],
          won: true,
          winTile: w(2),
          readNote: "已点胡 2万 退场",
        },
        {
          handCount: 7,
          melds: [meldPung(t(9), 1), meldPung(t(4), 1)],
          discards: [w(5), w(8), w(7), b(6), b(5), b(1)],
          readNote: "连打筒子，疑似条子清一色",
        },
        {
          handCount: 10,
          melds: [meldPung(b(8), 2)],
          discards: [w(9), w(1), w(9), w(7), w(3)],
        },
      ),
      pending: {
        kind: "discard",
        from: 2,
        tile: b(1),
        choices: ["pung", "pass"],
      },
      streamerAction: { type: "respond", choice: "pung" },
      streamerPrinciple: "碰 1筒 推进标准一向听，抢在对家清一色前下叫",
      streamerQuote:
        "对家小张一直在打筒出来，那肯定是条子清一色。一筒碰了打八万，上张 47 万或者卡 3 筒都可以下叫。",
      analysisNote:
        "面对对手清一色大牌威胁，碰下 1筒 直接把一向听理顺成「56万 + 24筒 + 223万」，速度明显快于过牌硬摸。",
      takeawayTip:
        "对手露出清一色信号时，能直接降低向听、理清搭子的关键碰牌不要手软。",
    },
    {
      id: "after-pung-1tong-cut-8wan",
      stepNumber: 7,
      kind: "discard",
      stepLabel: "碰 1筒 后清理孤张",
      stageTag: "牌效拆搭",
      timestamp: "04:36",
      isKeyDecision: false,
      tableEvent:
        "碰下 1筒 后手牌剩 8 张：223万、56万、8万、24筒。选一张打出进入干净的一向听。",
      wallRemaining: 28,
      hand: [w(2), w(2), w(3), w(5), w(6), w(8), b(2), b(4)],
      melds: [meldKong(b(7), 2, "direct"), meldPung(b(1), 2)],
      missing: "tiao",
      ownDiscards: [t(3), t(3), w(9), t(6), t(8)],
      opponents: makeOpponents(
        {
          handCount: 10,
          melds: [meldPung(b(9), 2)],
          discards: [t(2), t(6), w(8), w(7)],
          won: true,
          winTile: w(2),
          readNote: "已点胡 2万 退场",
        },
        {
          handCount: 7,
          melds: [meldPung(t(9), 1), meldPung(t(4), 1)],
          discards: [w(5), w(8), w(7), b(6), b(5)],
          readNote: "连打筒子，疑似条子清一色",
        },
        {
          handCount: 10,
          melds: [meldPung(b(8), 2)],
          discards: [w(9), w(1), w(9), w(7), w(3)],
        },
      ),
      streamerAction: { type: "discard", tile: w(8) },
      streamerPrinciple: "清掉无用孤张 8万，保留 47万 / 3筒 进张",
      streamerQuote: "一筒碰了打八万，上张 47 万或者卡 3 筒都可以下叫。",
      analysisNote:
        "碰完只剩 8 张手牌，8万 是唯一不参与组合的孤张；打掉后 223万、56万、24筒 结构最干净（后续摸 1/2/6万 也都能改良）。",
      takeawayTip: "碰牌变短手后，多余孤张第一时间出清，留下的每张都服务听牌。",
    },
    {
      id: "draw-6wan-cut-5wan",
      stepNumber: 8,
      kind: "discard",
      stepLabel: "摸 6万 成对：看堂子拆哪张？",
      stageTag: "看堂子算余张",
      timestamp: "04:46",
      isKeyDecision: true,
      tableEvent:
        "对家摸到 2条 都直接打出（疑似条子清一色已下叫）！本家摸入 6万 变 223万 + 566万 + 24筒。扫一眼桌面：堂子已现 3 张 7万！",
      wallRemaining: 24,
      hand: [w(2), w(2), w(3), w(5), w(6), w(6), b(2), b(4)],
      drawnTile: w(6),
      melds: [meldKong(b(7), 2, "direct"), meldPung(b(1), 2)],
      missing: "tiao",
      ownDiscards: [t(3), t(3), w(9), t(6), t(8), w(8)],
      opponents: makeOpponents(
        {
          handCount: 10,
          melds: [meldPung(b(9), 2)],
          discards: [t(2), t(6), w(8), w(7)],
          won: true,
          winTile: w(2),
          readNote: "已点胡 2万 退场",
        },
        {
          handCount: 7,
          melds: [meldPung(t(9), 1), meldPung(t(4), 1)],
          discards: [w(5), w(8), w(7), b(6), b(5), t(2)],
          readNote: "摸 2条 都打，疑似条子清一色已下叫",
        },
        {
          handCount: 10,
          melds: [meldPung(b(8), 2)],
          discards: [w(9), w(1), w(9), w(7), w(3), w(6)],
        },
      ),
      streamerAction: { type: "discard", tile: w(5) },
      streamerPrinciple: "7万堂子已现三张！砍伪两面 5万，留 66万 摸 14万",
      streamerQuote:
        "对家小张摸到二条都打，说明已经统一颜色，并且应该已经下叫了。六万摸成后对，因为七万堂子上已经现了三张了，那我们就打五万，去摸 14 万来下叫。",
      analysisNote:
        "扣掉三张已现 7万 后，切 6万 留 56万 只剩 9 张进张；切 5万 留 66万 反而多出 1万×3、2万×1、6万×1，进张涨到 13 张，实算与主播完全一致。",
      takeawayTip:
        "拆搭前先扫两面那头在堂子里现了几张：现了三张的两面实际只剩单边，不如留对子多吃两头。",
    },
    {
      id: "draw-4tong-avoid-greed",
      stepNumber: 9,
      kind: "discard",
      stepLabel: "摸 4筒 成对：贪大对子还是跑路？",
      stageTag: "大局观防贪",
      timestamp: "04:57",
      isKeyDecision: true,
      tableEvent:
        "摸入 4筒 成后对！手牌 223万 + 66万 + 244筒：已有三对可转大对子，但对家条子清一色已下叫！",
      wallRemaining: 21,
      hand: [w(2), w(2), w(3), w(6), w(6), b(2), b(4), b(4)],
      drawnTile: b(4),
      melds: [meldKong(b(7), 2, "direct"), meldPung(b(1), 2)],
      missing: "tiao",
      ownDiscards: [t(3), t(3), w(9), t(6), t(8), w(8), w(5)],
      opponents: makeOpponents(
        {
          handCount: 10,
          melds: [meldPung(b(9), 2)],
          discards: [t(2), t(6), w(8), w(7)],
          won: true,
          winTile: w(2),
          readNote: "已点胡 2万 退场",
        },
        {
          handCount: 7,
          melds: [meldPung(t(9), 1), meldPung(t(4), 1)],
          discards: [w(5), w(8), w(7), b(6), b(5), t(2), t(5)],
          readNote: "条子清一色大概率已听牌",
        },
        {
          handCount: 10,
          melds: [meldPung(b(8), 2)],
          discards: [w(9), w(1), w(9), w(7), w(3), w(6), w(4)],
        },
      ),
      streamerAction: { type: "discard", tile: b(4) },
      streamerPrinciple: "敌方大牌已下叫 + 多家收筒难碰，拒贪对对胡先跑路",
      streamerQuote:
        "这里 4 筒摸成后对，我在想要不要奔着大对子去。因为下家胡 2 万，2 万我们应该是碰得到的，但是多家人收筒，4 筒不一定碰得出来，加上对家条子清一色都已经下叫了，所以我们也不去想大对子牌型，目标是尽量跑路。",
      analysisNote:
        "纯数学算打 2万 仅多 1 张理论进张（13 vs 12），但会拆掉 22万 且留更难碰的 44筒；切 4筒 保住 1/4万、2万、6万、3筒 全套速听口，攻防性价比更高。",
      takeawayTip:
        "中后盘见到对手做清一色听牌时，加番念头立刻让位给跑路速度，别被贪心拖死。",
    },
    {
      id: "draw-2wan-tenpai",
      stepNumber: 10,
      kind: "discard",
      stepLabel: "摸 2万 成坎，正式下叫！",
      stageTag: "听牌阶段",
      timestamp: "05:24",
      isKeyDecision: false,
      skipNote:
        "05:05–05:23 省略无变化摸打：期间上家孙姐连摸并打出三张 4万，本家手牌未变，直到本轮摸到第三张 2万 成暗刻。",
      tableEvent:
        "上家孙姐把 4万 几乎摸光，幸好本家自己摸起第三张 2万 成刻子！切出一张立刻下叫。",
      wallRemaining: 14,
      hand: [w(2), w(2), w(2), w(3), w(6), w(6), b(2), b(4)],
      drawnTile: w(2),
      melds: [meldKong(b(7), 2, "direct"), meldPung(b(1), 2)],
      missing: "tiao",
      ownDiscards: [t(3), t(3), w(9), t(6), t(8), w(8), w(5), b(4), t(4)],
      opponents: makeOpponents(
        {
          handCount: 10,
          melds: [meldPung(b(9), 2)],
          discards: [t(2), t(6), w(8), w(7)],
          won: true,
          winTile: w(2),
          readNote: "已点胡 2万 退场",
        },
        {
          handCount: 7,
          melds: [meldPung(t(9), 1), meldPung(t(4), 1)],
          discards: [w(5), w(8), w(7), b(6), b(5), t(2), t(5), t(7)],
          readNote: "条子清一色听牌中",
        },
        {
          handCount: 10,
          melds: [meldPung(b(8), 2)],
          discards: [w(9), w(1), w(9), w(7), w(3), w(6), w(4), w(4), w(4)],
        },
      ),
      streamerAction: { type: "discard", tile: w(3) },
      streamerPrinciple: "切 3万 下卡 3筒 叫口，先站稳听牌底线",
      streamerQuote:
        "我们想摸张 14 万来下叫，结果被上家孙姐摸完，二万摸成坎，终于下了个叫。",
      analysisNote:
        "切 3万 下叫卡 3筒（带 1 根，桌面 3筒 余 4 张），同时手里保留 66万 随时还能借碰升级对对胡。",
      takeawayTip:
        "先下叫站住不花猪不查叫的底线，再在听牌基础上伺机换好叫或加番。",
    },
    {
      id: "pung-6wan-upgrade",
      stepNumber: 11,
      kind: "respond",
      stepLabel: "听口博弈 ①：6万来了，碰不碰换单钓？",
      stageTag: "听口博弈",
      timestamp: "05:35",
      isKeyDecision: true,
      tableEvent:
        "本家正卡听 3筒，此时上家孙姐（缺万）打出 6万！过牌继续卡 3筒，还是碰 6万 换单钓 2筒（顺带升对对胡）？",
      wallRemaining: 12,
      hand: [w(2), w(2), w(2), w(6), w(6), b(2), b(4)],
      melds: [meldKong(b(7), 2, "direct"), meldPung(b(1), 2)],
      missing: "tiao",
      ownDiscards: [t(3), t(3), w(9), t(6), t(8), w(8), w(5), b(4), t(4), w(3)],
      opponents: makeOpponents(
        {
          handCount: 10,
          melds: [meldPung(b(9), 2)],
          discards: [t(2), t(6), w(8), w(7)],
          won: true,
          winTile: w(2),
          readNote: "已点胡 2万 退场",
        },
        {
          handCount: 7,
          melds: [meldPung(t(9), 1), meldPung(t(4), 1)],
          discards: [w(5), w(8), w(7), b(6), b(5), t(2), t(5), t(7)],
          readNote: "条子清一色听牌中",
        },
        {
          handCount: 10,
          melds: [meldPung(b(8), 2)],
          discards: [
            w(9),
            w(1),
            w(9),
            w(7),
            w(3),
            w(6),
            w(4),
            w(4),
            w(4),
            w(6),
          ],
        },
      ),
      pending: {
        kind: "discard",
        from: 3,
        tile: w(6),
        choices: ["pung", "pass"],
      },
      streamerAction: { type: "respond", choice: "pung" },
      streamerPrinciple: "防 3筒 被暗刻扣死，碰 6万 改单钓 2筒 + 升级对对胡",
      streamerQuote:
        "哪晓得还有六万，三筒也看不到有没有牌胡，如果有人手里面是一坎三筒的话，那么我们就看二筒能不能多一张出来，所以这里六万我们还是碰到，去下单钓二筒的叫。",
      analysisNote:
        "左中算账默认按「余张最多」给碰后打 2万（仍卡 3筒×4、2 分），但主播碰 6万 实际瞄的是下一步打 4筒 升级「对对胡 + 1 根（4 分）」并换活口单钓。",
      takeawayTip:
        "单张卡口迟迟未现且怀疑被对手握成刻子时，借碰换单钓还能翻倍番型非常划算。",
    },
    {
      id: "after-pung-6wan-cut-4tong",
      stepNumber: 12,
      kind: "discard",
      stepLabel: "单钓二选一：留 2筒 还是留 4筒？",
      stageTag: "听口博弈",
      timestamp: "05:39",
      isKeyDecision: true,
      tableEvent:
        "碰下 6万 已成对对胡听口！手里剩 222万 + 2筒 + 4筒，切 4筒 单钓 2筒，还是切 2筒 单钓 4筒？",
      wallRemaining: 12,
      hand: [w(2), w(2), w(2), b(2), b(4)],
      melds: [
        meldKong(b(7), 2, "direct"),
        meldPung(b(1), 2),
        meldPung(w(6), 3),
      ],
      missing: "tiao",
      ownDiscards: [t(3), t(3), w(9), t(6), t(8), w(8), w(5), b(4), t(4), w(3)],
      opponents: makeOpponents(
        {
          handCount: 10,
          melds: [meldPung(b(9), 2)],
          discards: [t(2), t(6), w(8), w(7)],
          won: true,
          winTile: w(2),
          readNote: "已点胡 2万 退场",
        },
        {
          handCount: 7,
          melds: [meldPung(t(9), 1), meldPung(t(4), 1)],
          discards: [w(5), w(8), w(7), b(6), b(5), t(2), t(5), t(7)],
          readNote: "条子清一色听牌中",
        },
        {
          handCount: 10,
          melds: [meldPung(b(8), 2)],
          discards: [w(9), w(1), w(9), w(7), w(3), w(6), w(4), w(4), w(4)],
        },
      ),
      streamerAction: { type: "discard", tile: b(4) },
      streamerPrinciple: "4筒已现过一张且偏中张，切 4筒 保 2筒×3 兼 4 分对对胡",
      streamerQuote: "所以这里六万我们还是碰到，去下单钓二筒的叫。",
      analysisNote:
        "纯牌效推打 2万 卡 3筒（余 4 张但掉回 2 分）；切 4筒 既守住「对对胡 + 1 根（4 分）」，又避开自己第 9 步已打过一张的 4筒（外面只剩 2 张），留余 3 张且 1筒 已断的 2筒 更优。",
      takeawayTip:
        "单钓二选一优先留「外面余张更多 + 邻张已现（不易被别家留顺子）」的那张。",
    },
    {
      id: "draw-3tong-switch-wait",
      stepNumber: 13,
      kind: "discard",
      stepLabel: "听口博弈 ②：摸到 3筒，换不换单钓 3筒？",
      stageTag: "听口博弈",
      timestamp: "05:54",
      isKeyDecision: true,
      skipNote:
        "05:45–05:52 省略：上家孙姐摸到 5条 点走对家小张，场上只剩本家与上家 1v1 血战，本家随后摸到 3筒。",
      tableEvent:
        "对家条子清一色已被上家点走，残局 1v1！本家竟然摸起了之前担心绝张的 3筒——守 2筒，还是打 2筒 反换单钓 3筒？",
      wallRemaining: 6,
      hand: [w(2), w(2), w(2), b(2), b(3)],
      drawnTile: b(3),
      melds: [
        meldKong(b(7), 2, "direct"),
        meldPung(b(1), 2),
        meldPung(w(6), 3),
      ],
      missing: "tiao",
      ownDiscards: [
        t(3),
        t(3),
        w(9),
        t(6),
        t(8),
        w(8),
        w(5),
        b(4),
        t(4),
        w(3),
        b(4),
        t(8),
      ],
      opponents: makeOpponents(
        {
          handCount: 10,
          melds: [meldPung(b(9), 2)],
          discards: [t(2), t(6), w(8), w(7)],
          won: true,
          winTile: w(2),
          readNote: "已点胡 2万 退场",
        },
        {
          handCount: 7,
          melds: [meldPung(t(9), 1), meldPung(t(4), 1)],
          discards: [w(5), w(8), w(7), b(6), b(5), t(2), t(5), t(7)],
          won: true,
          winTile: t(5),
          readNote: "吃上家 5条 点胡退场",
        },
        {
          handCount: 10,
          melds: [meldPung(b(8), 2)],
          discards: [w(9), w(1), w(9), w(7), w(3), w(6), w(4), w(4), w(4)],
          readNote: "1v1 血战对手（缺万）",
        },
      ),
      streamerAction: { type: "discard", tile: b(2) },
      streamerPrinciple: "摸到 3筒 推翻「别人一坎 3筒」假设，反手换单钓 3筒",
      streamerQuote:
        "还有 3 筒，那现在他们手里的牌型就不一样了，那外面的低张筒子就应该是两个连子，这样的话就会多张 3 筒出来，因此我们又换成去单钓 3 筒。",
      analysisNote:
        "客观余张上看，打 2筒（钓 3筒×3，4 分）与打 3筒（钓 2筒×3，4 分）同为 3 张 4 分；区别全在场上推理：摸到 3筒 说明别家不是暗刻 3筒，反推外面更容易多出 3筒。（注：打 2万 拆刻子虽也可听 1筒×1（2 根 4 分）+ 4筒×2（2 分），但仅 1 张高番口且拆了稳健刻子。）",
      takeawayTip:
        "读牌不是一锤子买卖：摸到新牌推翻了旧假设（以为别人握刻子其实没有），就要果断更新听口。",
    },
    {
      id: "final-ron-3tong",
      stepNumber: 14,
      kind: "respond",
      stepLabel: "绝杀收官：上家补杠 8筒 杠上炮点出 3筒！",
      stageTag: "收官绝杀",
      timestamp: "06:06",
      isKeyDecision: true,
      tableEvent:
        "上家孙姐摸到第四张 8筒 开弯雨（补杠），杠上补摸起 3筒 被迫打出——精准命中刚才反换的单钓 3筒！",
      wallRemaining: 4,
      hand: [w(2), w(2), w(2), b(3)],
      melds: [
        meldKong(b(7), 2, "direct"),
        meldPung(b(1), 2),
        meldPung(w(6), 3),
      ],
      missing: "tiao",
      ownDiscards: [
        t(3),
        t(3),
        w(9),
        t(6),
        t(8),
        w(8),
        w(5),
        b(4),
        t(4),
        w(3),
        b(4),
        t(8),
        b(2),
      ],
      opponents: makeOpponents(
        {
          handCount: 10,
          melds: [meldPung(b(9), 2)],
          discards: [t(2), t(6), w(8), w(7)],
          won: true,
          winTile: w(2),
          readNote: "已点胡 2万 退场",
        },
        {
          handCount: 7,
          melds: [meldPung(t(9), 1), meldPung(t(4), 1)],
          discards: [w(5), w(8), w(7), b(6), b(5), t(2), t(5), t(7)],
          won: true,
          winTile: t(5),
          readNote: "吃上家 5条 点胡退场",
        },
        {
          handCount: 10,
          melds: [meldKong(b(8), 2, "added")],
          discards: [
            w(9),
            w(1),
            w(9),
            w(7),
            w(3),
            w(6),
            w(4),
            w(4),
            w(4),
            b(3),
          ],
          readNote: "补杠 8筒 后杠上打出 3筒",
        },
      ),
      pending: {
        kind: "discard",
        from: 3,
        tile: b(3),
        choices: ["hu", "pass"],
        afterKongDiscard: true,
      },
      streamerAction: { type: "respond", choice: "hu" },
      streamerPrinciple: "单钓换口成功，杠上炮 + 对对胡 + 1 根完美收尾",
      streamerQuote:
        "上家孙姐摸到 8 筒的弯雨，杠张 3 筒起来，没办法只有点我们。",
      analysisNote:
        "按 V1 底算对对胡 + 1 根已达 4 分（若叠原局杠后炮再加 1 番），直接落袋收官。",
      takeawayTip:
        "听口选择建立在公开信息与牌张结构推理上——即便不能每把必中，长期坚持「有依据选叫」远胜凭感觉。",
    },
  ],
};

export const guidedReplayCases: readonly GuidedReplayCase[] = [boboGame3Replay];
