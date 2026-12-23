/* 紙のスコアを打席単位で書き起こしたものから、アプリと同じイベント列を作る。
   画面の操作（投球→打った→結果→走者の行き先の確認）で生まれるイベントをそのまま並べる。
   走者の行き先は画面と同じく defaultMoves を初期値にして、紙と違う走者だけ書き換える。 */
import {
  toSlots, deriveState, defaultMoves, batterOrder, questionFor, stateBefore,
} from "../../src/rules.js";

const B = "ボール", K = "見逃し", S = "空振り", F = "ファール";

/** 打席の投球を並べる。最後の1球の扱いは結果による */
function pitchesFor(p, kind) {
  if (kind === "BB") {
    const others = p - 4;
    const st = Math.min(2, Math.max(0, others));
    return [...Array(st).fill(K), ...Array(Math.max(0, others - st)).fill(F), B, B, B, B];
  }
  if (kind === "K" || kind === "SO") {
    const before = p - 3;
    const balls = Math.min(3, Math.max(0, before));
    const fouls = Math.max(0, before - balls);
    return [K, S, ...Array(fouls).fill(F), ...Array(balls).fill(B), kind === "K" ? K : S];
  }
  if (kind === "K3") {          // 3バント失敗: 2ストライクまで並べ、最後は結果イベント
    const before = p - 1;
    const st = Math.min(2, before);
    const balls = Math.min(3, before - st);
    return [...Array(st).fill(K), ...Array(balls).fill(B), ...Array(Math.max(0, before - st - balls)).fill(F)];
  }
  if (kind === "D3") {          // 振り逃げ: 2ストライク後、3球目の空振りが結果イベント
    const before = p - 1;
    const st = Math.min(2, before);
    const balls = Math.min(3, before - st);
    return [...Array(st).fill(S), ...Array(balls).fill(B), ...Array(Math.max(0, before - st - balls)).fill(F)];
  }
  /* 打球・死球など: 最後の1球は結果イベントが数える */
  const before = p - 1;
  const balls = Math.min(3, before);
  const st = Math.min(2, before - balls);
  return [...Array(st).fill(K), ...Array(Math.max(0, before - balls - st)).fill(F), ...Array(balls).fill(B)];
}

export function buildGame(spec) {
  const setup = {
    date: spec.date, venue: spec.venue,
    teamName: spec.teamName,
    lineup: {
      away: toSlots("away", spec.lineup.away.map((x) => x[0]), spec.lineup.away.map((x) => x[1])),
      home: toSlots("home", spec.lineup.home.map((x) => x[0]), spec.lineup.home.map((x) => x[1])),
    },
  };
  const events = [];
  const checks = [];               // 紙と照合する箇所
  const st = () => deriveState(events, setup);

  for (const half of spec.halves) {
    for (const it of half.items) {
      if (it.sub) { events.push({ t: "sub", ...it.sub }); continue; }
      if (it.resolve) {
        /* 保留の確定。確定は打席の時点の盤面で質問し直す */
        const idx = it.resolve.target === "last-hold" ? lastHold(events) : it.resolve.target;
        const before = stateBefore(events, setup, idx);
        const q = questionFor(before, events[idx].zone, it.resolve.result);
        const answer = it.resolve.answer || (q ? q.options[0] : undefined);
        events.push({ t: "resolve", target: idx, result: it.resolve.result, answer });
        continue;
      }
      const s0 = st();
      checks.push({
        kind: "batter", at: events.length, label: it.label,
        expect: { inning: half.inning, isTop: half.top, order: it.o },
        got: { inning: s0.inning, isTop: s0.isTop, order: batterOrder(s0) },
      });
      const res = it.res;
      const kind = typeof res === "string" ? res
        : res.r === "3バント失敗" ? "K3" : res.r === "振り逃げ" ? "D3" : "IP";
      const seq = pitchesFor(it.p, kind);
      const at = new Map();
      for (const [k, ev] of it.at || []) {
        if (!at.has(k)) at.set(k, []);
        at.get(k).push(ev);
      }
      seq.forEach((r, i) => {
        events.push({ t: "pitch", r });
        for (const ev of at.get(i + 1) || []) events.push({ t: "runner", out: false, ...ev });
      });
      if (kind === "IP" || kind === "K3" || kind === "D3") {
        if (res.hold) {
          /* 画面の「あとで決める」は行き先を聞かずに記録する（App.jsx の hold-note） */
          events.push({ t: "inplay", zone: res.z ?? null, result: "保留", note: res.note || "紙に結果なし" });
        } else {
          const s = st();
          const moves = defaultMoves(s, res.r);
          for (const [from, to] of res.mv || []) {
            const m = moves.find((x) => x.from === from);
            if (m) m.to = to; else moves.push({ from, to });
          }
          const ev = { t: "inplay", zone: res.z ?? null, result: res.r, moves };
          if (res.z2 != null) ev.zone2 = res.z2;
          if (res.b) ev.batted = res.b;
          if (res.f) { ev.fielders = res.f; ev.errorAt = res.e ?? null; ev.errorKind = res.ek || ""; }
          if (res.touch) ev.touch = res.touch;
          events.push(ev);
        }
      }
      for (const ev of it.after || []) events.push({ t: "runner", out: false, ...ev });
      if (it.outs != null) {
        const s1 = st();
        const ended = s1.inning !== half.inning || s1.isTop !== half.top;
        checks.push({ kind: "outs", at: events.length, label: it.label, expect: it.outs, got: ended ? 3 : s1.outs });
      }
    }
  }
  return { setup, events, checks };
}

const lastHold = (events) => {
  for (let i = events.length - 1; i >= 0; i--) if (events[i].t === "inplay" && events[i].result === "保留") return i;
  return -1;
};
