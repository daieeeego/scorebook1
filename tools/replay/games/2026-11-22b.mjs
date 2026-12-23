/* 2026-11-22 練習試合 第2回戦（午後・世良田公園） 大原少年野球会 5 - 2 尾島ビガーズ。
   紙: 大原の攻撃（1枚目）、尾島の攻撃（2枚目）。
   この試合の紙の尾島の背番号は他の試合と書き方が違う（佐竹 2、加藤 0 など）ため、
   他の試合と同じ背番号で入れている（背番号は識別にしか使わない）。 */
const H = (z, b = "ゴロ", x = {}) => ({ r: "安打", z, b, ...x });
const G = (z, x = {}) => ({ r: "ゴロアウト", z, ...x });
const FL = (z, x = {}) => ({ r: "フライアウト", z, ...x });
const steal = (from, x = {}) => ({ from, reason: "盗塁", ...x });
const wp = (from, x = {}) => ({ from, reason: "暴投", ...x });

export default {
  title: "11/22（午後）大原少年野球会 5-2 尾島ビガーズ",
  date: "2026-11-22", venue: "世良田公園",
  teamName: { away: "大原少年野球会", home: "尾島ビガーズ" },
  lineup: {
    away: [[26, 4], [2, 2], [18, 3], [96, 1], [13, 8], [21, 5], [5, 7], [16, 9], [65, 6]],
    home: [[10, 1], [14, 8], [32, 2], [31, 6], [33, 5], [21, 3], [7, 7], [23, 9], [20, 4]],
  },
  paper: {
    line: { away: [1, 1, 0, 1, 2, 0], home: [0, 0, 2, 0, 0, 0] },
    pitchers: { "home#10": 46, "home#31": 61, "away#96": 70, "away#65": 3, "away#21": 25 },
    inningPitches: { away: [25, 21, 11, 16, 21, 13], home: [19, 12, 17, 25, 11, 14] },
    lob: { "1表": 3, "2表": 1, "3表": 0, "4表": 1, "5表": 0, "6表": 0, "1裏": 1, "2裏": 1, "3裏": 1, "4裏": 3, "5裏": 0, "6裏": 0 },
  },
  halves: [
    { inning: 1, top: true, items: [
      { o: 1, p: 1, res: FL(8), outs: 1 },
      { o: 2, p: 6, res: H(9, "ライナー"), outs: 1 },
      { o: 3, p: 3, res: H(8, "ゴロ", { mv: [[0, 3]] }), outs: 1, label: "一塁走者が単打で生還" },
      { o: 4, p: 6, res: "BB", outs: 1 },
      { o: 5, p: 4, res: { r: "バントヒット", z: 5 }, outs: 1 },
      { o: 6, p: 1, res: { r: "ファールフライ", z: 2 }, outs: 2 },
      { o: 7, p: 4, res: G(1), outs: 3 },
    ] },
    { inning: 1, top: false, items: [
      { o: 1, p: 4, res: G(6), outs: 1 },
      { o: 2, p: 5, res: G(5), outs: 2 },
      { o: 3, p: 5, res: H(5, "ゴロ", { f: [5] }), outs: 2 },
      { o: 4, p: 5, at: [[2, steal(0)]], res: "K", outs: 3, label: "紙は走者側に「↑」とエラーらしき記号。三塁まで進んだかは読み切れず二塁止まりで入力" },
    ] },
    { inning: 2, top: true, items: [
      { o: 8, p: 4, res: "K", outs: 1 },
      { o: 9, p: 5, res: G(1, { touch: "A" }), outs: 2 },
      { o: 1, p: 6, res: { r: "ゴロエラー", z: 5 }, outs: 2 },
      { o: 2, p: 4, at: [[1, steal(0)]], res: H(7, "ライナー", { mv: [[1, 3], [-1, 1]] }), outs: 2, label: "7-6-2 の送球の間に打者は二塁へ" },
      { o: 3, p: 2, res: H(5, "ゴロ", { f: [5], mv: [[1, -1]] }), outs: 3, label: "内野安打の間に二塁走者がアウト（5TO）" },
    ] },
    { inning: 2, top: false, items: [
      { o: 5, p: 2, res: FL(8), outs: 1 },
      { o: 6, p: 6, res: "SO", outs: 2 },
      { o: 7, p: 2, res: { r: "ゴロエラー", z: 5 }, outs: 2 },
      { o: 8, p: 2, at: [[1, steal(0)]], res: G(3, { touch: "A" }), outs: 3 },
    ] },
    { inning: 3, top: true, items: [
      { sub: { side: "home", kind: "守備位置変更", moves: [{ order: 1, position: 6 }, { order: 4, position: 1 }] } },
      { o: 4, p: 3, res: { r: "ファールフライ", z: 2 }, outs: 1 },
      { o: 5, p: 3, res: G(1), outs: 2 },
      { o: 6, p: 5, res: G(2), outs: 3 },
    ] },
    { inning: 3, top: false, items: [
      { o: 9, p: 3, res: G(5), outs: 1 },
      { o: 1, p: 4, res: { r: "悪送球（高投）", z: 5, f: [5, 3], e: 0 }, outs: 1, label: "紙は 5-3E（受け手のエラーにも読める）" },
      { o: 2, p: 4, at: [[2, steal(0)], [3, steal(1)]], res: G(9, { mv: [[2, 3]] }), outs: 2, label: "9-3 の間に三塁走者生還" },
      { o: 3, p: 2, res: H(7, "ライナー"), outs: 2 },
      { o: 4, p: 2, at: [[1, steal(0)]], res: { r: "二塁打", z: 7, b: "ライナー" }, outs: 2 },
      { o: 5, p: 2, res: { r: "ライナーアウト", z: 6 }, outs: 3 },
    ] },
    { inning: 4, top: true, items: [
      { sub: { side: "home", order: 8, kind: "守備交代", num: 12, position: 9 } },
      { o: 7, p: 3, res: { r: "三塁打", z: 9, b: "フライ" }, outs: 0 },
      { o: 8, p: 6, res: "BB", outs: 0 },
      { o: 9, p: 2, res: G(3, { touch: "A", mv: [[2, 3], [0, 1]] }), outs: 1 },
      { o: 1, p: 2, res: { r: "ライナーアウト", z: 6 }, outs: 2 },
      { o: 2, p: 3, res: G(3, { touch: "A" }), outs: 3 },
    ] },
    { inning: 4, top: false, items: [
      { o: 6, p: 7, res: "BB", outs: 0 },
      { o: 7, p: 4, at: [[3, steal(0)]], res: FL(3), outs: 1, label: "S3(7): 7番の3球目に一塁走者が盗塁" },
      { o: 8, p: 6, res: "BB", outs: 1 },
      { o: 9, p: 2, res: { r: "犠牲バント", z: 2 }, outs: 2 },
      { o: 1, p: 3, res: { r: "死球" }, outs: 2 },
      { sub: { side: "away", kind: "守備位置変更", moves: [{ order: 9, position: 1 }, { order: 4, position: 3 }, { order: 3, position: 6 }] } },
      { o: 2, p: 3, res: FL(5), outs: 3 },
    ] },
    { inning: 5, top: true, items: [
      { sub: { side: "home", order: 6, kind: "守備交代", num: 24, position: 7 } },
      { sub: { side: "home", kind: "守備位置変更", moves: [{ order: 7, position: 3 }] } },
      { o: 3, p: 4, res: H(7, "ライナー"), outs: 0 },
      { o: 4, p: 4, at: [[2, wp(0)], [3, wp(1)]], res: "BB", outs: 0, label: "WP2(4)・WP4(4)。4球目は四球の球なので3球目の暴投で代用" },
      { o: 5, p: 4, res: { r: "犠牲バント", z: 2, mv: [[2, 3], [0, 2]] }, outs: 1, label: "△2-3 のスクイズ。捕手の送球エラー（2E-1-4）で一塁走者は三塁へ" },
      { o: 6, p: 3, res: { r: "犠牲フライ", z: 9 }, outs: 2 },
      { o: 7, p: 6, res: G(3, { touch: "A" }), outs: 3 },
    ] },
    { inning: 5, top: false, items: [
      { sub: { side: "away", kind: "守備位置変更", moves: [{ order: 6, position: 1 }, { order: 9, position: 6 }, { order: 3, position: 5 }] } },
      { sub: { side: "away", order: 8, kind: "守備交代", num: 19, position: 9 } },
      { o: 3, p: 4, res: G(6), outs: 1 },
      { o: 4, p: 4, res: "BB", outs: 1 },
      { o: 5, p: 3, at: [[2, steal(0)], [2, { from: 1, reason: "けん制でアウト", out: true, fielders: [1, 5] }]], res: G(1), outs: 3, label: "二塁へ盗塁のあと 1-5 TO" },
    ] },
    { inning: 6, top: true, items: [
      { o: 8, p: 1, res: FL(1), outs: 1 },
      { o: 9, p: 6, res: "SO", outs: 2 },
      { o: 1, p: 6, res: G(1), outs: 3 },
    ] },
    { inning: 6, top: false, items: [
      { o: 6, p: 6, res: G(5), outs: 1 },
      { o: 7, p: 2, res: G(4), outs: 2 },
      { o: 8, p: 6, res: "K", outs: 3 },
    ] },
  ],
};
