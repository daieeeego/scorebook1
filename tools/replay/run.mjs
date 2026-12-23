/* 紙のスコアを書き起こしたデータをルールエンジンで再生し、紙と突き合わせる。
   使い方: node tools/replay/run.mjs [games/xxxx.mjs ...] */
import { buildGame } from "./dsl.mjs";
import { deriveState, sheetSummary, uniformOf, halfKey } from "../../src/rules.js";

const files = process.argv.slice(2);
const list = files.length ? files : ["games/2026-11-14.mjs", "games/2026-11-15.mjs", "games/2026-11-22a.mjs", "games/2026-11-22b.mjs", "games/2026-11-23.mjs", "games/2026-11-28.mjs", "games/2026-11-29.mjs"];
let bad = 0;

for (const f of list) {
  const spec = (await import(new URL(f, import.meta.url))).default;
  const { setup, events, checks } = buildGame(spec);
  const s = deriveState(events, setup);
  const sum = sheetSummary(events, setup);
  const out = [];
  const ng = (msg) => { out.push("  ✗ " + msg); bad++; };

  for (const c of checks) {
    if (c.kind === "batter") {
      const e = c.expect, g = c.got;
      if (e.inning !== g.inning || e.isTop !== g.isTop || e.order !== g.order) {
        ng(`打者のずれ: 紙は ${e.inning}回${e.isTop ? "表" : "裏"} ${e.order}番 / アプリは ${g.inning}回${g.isTop ? "表" : "裏"} ${g.order}番`);
      }
    } else if (c.expect !== c.got) {
      ng(`アウト数のずれ（${c.label || "#" + c.at}）: 紙 ${c.expect} / アプリ ${c.got}`);
    }
  }

  /* 得点 */
  for (const side of ["away", "home"]) {
    const paper = spec.paper.line[side];
    const app = paper.map((_, i) => (sum.inn[side].get(i + 1) || { run: 0 }).run);
    const ok = paper.every((v, i) => v === app[i]);
    out.push(`  ${ok ? "✓" : "✗"} ${setup.teamName[side]} 得点 紙 ${paper.join(" ")} = ${paper.reduce((a, b) => a + b, 0)} / アプリ ${app.join(" ")} = ${s.score[side]}`);
    if (!ok) bad++;
  }
  /* 投球数（回ごと・投手ごと） */
  for (const side of ["away", "home"]) {
    const paper = spec.paper.inningPitches[side];
    const app = paper.map((_, i) => (sum.inn[side].get(i + 1) || { pitches: 0 }).pitches);
    const ok = paper.every((v, i) => v === app[i]);
    out.push(`  ${ok ? "✓" : "✗"} ${setup.teamName[side]} の攻撃の回ごとの投球数 紙 ${paper.join(" ")} / アプリ ${app.join(" ")}`);
    if (!ok) bad++;
  }
  for (const [id, n] of Object.entries(spec.paper.pitchers)) {
    const got = s.pitchCount[id] || 0;
    out.push(`  ${got === n ? "✓" : "✗"} 投手 ${setup.teamName[id.split("#")[0]]} #${uniformOf(id)} 紙 ${n}球 / アプリ ${got}球`);
    if (got !== n) bad++;
  }
  const extra = Object.keys(s.pitchCount).filter((id) => !(id in spec.paper.pitchers));
  if (extra.length) ng(`紙にない投手に球数が付いた: ${extra.map((id) => `${id}=${s.pitchCount[id]}`).join(", ")}`);
  /* 残塁 */
  const lobNg = [];
  for (const [k, n] of Object.entries(spec.paper.lob)) {
    const got = (s.leftOnBase[k] || []).length;
    if (got !== n) lobNg.push(`${k} 紙${n}/アプリ${got}`);
  }
  out.push(`  ${lobNg.length ? "✗" : "✓"} 残塁 ${lobNg.length ? lobNg.join("、") : "全イニング一致"}`);
  if (lobNg.length) bad++;
  /* 試合が終わった位置 */
  out.push(`  終了時の盤面: ${s.inning}回${s.isTop ? "表" : "裏"} アウト${s.outs}`);
  if (s.issues.length) ng(`記録の食い違い: ${s.issues.map((i) => i.text).join(" / ")}`);

  /* 集計 */
  const tot = { away: {}, home: {} };
  for (const [id, r] of sum.bat) {
    const t = tot[id.split("#")[0]];
    for (const k of ["h1", "h2", "h3", "hr", "bb", "so", "sb", "rbi", "run", "sacB"]) t[k] = (t[k] || 0) + r[k];
  }
  for (const side of ["away", "home"]) {
    const t = tot[side];
    out.push(`  集計 ${setup.teamName[side]}: 安打${t.h1 + t.h2 + t.h3 + t.hr} 四死球${t.bb} 三振${t.so} 盗塁${t.sb} 犠打${t.sacB} 打点${t.rbi} 得点${t.run}`);
  }
  const wp = [...sum.pit].map(([id, p]) => `#${uniformOf(id)} 暴投${p.wp}`).filter((x) => !x.endsWith("暴投0"));
  if (wp.length) out.push(`  投手の暴投数: ${wp.join("、")}`);

  console.log(`■ ${spec.title}（イベント ${events.length} 件）`);
  console.log(out.join("\n"));
  if (process.env.LOG) console.log(s.log.map((l) => "    " + l.text).join("\n"));
}
process.exitCode = bad ? 1 : 0;
