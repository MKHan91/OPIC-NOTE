// 5분 퀴즈: 짧은 문장을 바로바로 꺼내 보는 연습. 문제 만들기, 채점, 틀린 문제의 간격 복습, 학습 길과 하루 목표.
// 화면과 저장은 main.ts가 맡고, 여기에는 화면 없이 돌릴 수 있는 계산만 둡니다(검사 스크립트도 이 파일을 그대로 씁니다).
// 내용은 모두 이 앱의 추천 답변에서 가져옵니다: ③ 짧은 문장과 그 한국어 뜻, ④ 살 붙이기 틀의 예, ⑤ 잇는 말, 핵심 표현.
import { START, TOPICS, plan } from './curriculum';
import { addDays, dowOf } from './util';
import { SHORT, leadOf } from './answers/short';
import { K1 } from './answers/shortko1';
import { K2 } from './answers/shortko2';
import { fitLines, koParts } from './answers/fit';
import { stepsOf, joinsOf, typeKo } from './answers/ask';
import { defaultJoin, joinText, linkUse } from './answers/build';
import { expressionsOf } from './answers';
import { LINKERS, HANGUL } from './answers/expand';

/** 짧은 문장의 한국어 뜻 */
export const SHORT_KO: Record<string, string[]> = { ...K1, ...K2 };

/* ---------- 학습 길: 질문 하나가 단계 하나, 단계마다 퀴즈 세 번 ---------- */
/** k: 이 질문이 처음 나오는 레슨 날짜(실전 답하기에서 그날의 질문을 그대로 씁니다) */
export interface Unit { qk: string; frame: string; text: string; label: string; topic: string; sec: number; n: number; k: string }
export const STAGE_NAMES = ['뜻 익히기', '잇고 붙이기', '말하기'];
export const STAGE_HINT = ['뜻을 알아보고 낱말을 순서대로 놓습니다', '잇는 말을 고르고 살 붙인 문장을 만듭니다', '한글만 보고 영어로 말합니다'];
let UNITS: Unit[] | null = null;
const SPECIAL = ['2026-12-18', '2026-12-19', '2026-12-20'];
/** 길의 단계들: 기초 문항, 그다음 1~8주차의 레슨 순서 그대로 */
export function units(): Unit[] {
  if (UNITS) return UNITS;
  const out: Unit[] = [], seen = new Set<string>();
  const add = (k: string, sec: number) => { const pl = plan(k); if (pl.kind === 'mock') return; pl.qs.forEach((q: any) => { if (seen.has(q.qk) || !SHORT[q.qk] || !SHORT_KO[q.qk]) return; seen.add(q.qk); out.push({ qk: q.qk, frame: q.frame, text: q.text, label: q.label, topic: pl.topic, sec, n: SHORT[q.qk].length, k }); }); };
  SPECIAL.forEach(k => add(k, 0));
  for (let i = 0; i < 56; i++) add(addDays(START, i), Math.floor(i / 7) + 1);
  return UNITS = out;
}
export const unitOf = (qk: string) => units().find(u => u.qk === qk) || null;
export const secName = (sec: number) => sec ? `${sec}주차 · ${TOPICS[sec - 1].ko}` : '기초';
/** 화면에 적는 단계 이름: 주제와 답변 유형 */
export const unitName = (u: Unit) => `${u.topic} · ${typeKo(u).replace(/^롤플레이 /, '')}`;

/* ---------- 문제의 재료 ---------- */
/** s: 짧은 문장, f: 살 붙인 문장, j: 잇는 말 */
export interface Item { id: string; qk: string; slot: number; kind: 's' | 'f' | 'j'; en: string; ko: string; conn?: string; prev?: string; use?: string; rest?: string }
/** 잇는 말의 쓰임(build.ts에 없는 것) */
const USE_MORE: Record<string, string> = {
  "i think that's mainly because": '변화의 까닭을 말할 때', "i think it's because": '까닭을 말할 때', 'this is because': '까닭을 말할 때', 'but these days': '예전과 다른 요즘 이야기로 넘어갈 때',
  'now': '요즘 이야기로 넘어갈 때', 'most of all': '가장 좋은 점을 꼽을 때', 'overall': '전체를 정리할 때', 'usually': '평소에 하는 일을 말할 때', 'sometimes': '가끔 다르게 하는 일을 말할 때',
  'suddenly': '갑자기 생긴 일을 말할 때', 'unfortunately': '안 좋은 일을 꺼낼 때', 'if possible': '부탁을 꺼낼 때', 'in my free time': '여가 이야기로 넘어갈 때',
};
const useOf = (conn: string) => linkUse(conn) || USE_MORE[conn.toLowerCase().replace(/[,\s]+$/, '')] || '';
/** 살 붙이기 틀에 예를 넣은 문장과 그 뜻 */
function fitItem(qk: string, slot: number, li: number): Item | null {
  const L = fitLines(qk, slot)[li]; if (!L) return null;
  const en = L.parts.map(p => typeof p === 'string' ? p : p.ex).join('').replace(/\s+/g, ' ').trim();
  const ko = koParts(L.ko).map(p => typeof p === 'string' ? p : p.t).join('').replace(/\s+/g, ' ').trim();
  return en && ko ? { id: `${qk}|f${slot}.${li}`, qk, slot, kind: 'f', en, ko } : null;
}
function joinItem(u: Unit, slot: number): Item | null {
  const en = SHORT[u.qk][slot], prev = SHORT[u.qk][slot - 1]; if (!en || !prev || leadOf(en).lead) return null;
  const conn = defaultJoin(joinsOf(u, slot), en), use = conn ? useOf(conn) : '';
  if (!conn || !use) return null;
  return { id: `${u.qk}|j${slot}`, qk: u.qk, slot, kind: 'j', en: joinText(conn, en), ko: SHORT_KO[u.qk][slot], conn, prev, use, rest: joinText(conn, en).slice(conn.length + 1) };
}
const shortItem = (qk: string, slot: number): Item => ({ id: `${qk}|s${slot}`, qk, slot, kind: 's', en: SHORT[qk][slot], ko: SHORT_KO[qk][slot] });
/** 단계 하나의 재료 전부 */
export function itemsOf(qk: string): { s: Item[]; f: Item[][]; j: Item[] } {
  const u = unitOf(qk); if (!u) return { s: [], f: [], j: [] };
  const s = SHORT[qk].map((_, i) => shortItem(qk, i));
  const f = s.map((_, i) => fitLines(qk, i).map((__, li) => fitItem(qk, i, li)).filter(Boolean) as Item[]);
  const j = s.map((_, i) => i ? joinItem(u, i) : null).filter(Boolean) as Item[];
  return { s, f, j };
}
/** 복습할 때: 적어 둔 이름으로 재료를 다시 찾습니다. 내용이 바뀌어 없어진 재료면 null */
export function itemOf(id: string): Item | null {
  const m = /^([\w-]+)\|([sfj])(\d+)(?:\.(\d+))?$/.exec(id); if (!m) return null;
  const u = unitOf(m[1]), slot = +m[3]; if (!u || slot >= u.n) return null;
  return m[2] === 's' ? shortItem(u.qk, slot) : m[2] === 'f' ? fitItem(u.qk, slot, +(m[4] || 0)) : joinItem(u, slot);
}
/** 짝 맞추기에 쓸 [한국어, 영어] 짝: 그 답변의 핵심 표현, 모자라면 잇는 말 */
export function pairsOf(qk: string, which: number): [string, string][] {
  const seenKo = new Set<string>(), seenEn = new Set<string>(), out: [string, string][] = [];
  const add = (ko: string, en: string) => { const k = ko.trim(), e = en.trim(); if (!k || !e || seenKo.has(k) || seenEn.has(e.toLowerCase())) return; seenKo.add(k); seenEn.add(e.toLowerCase()); out.push([k, e]); };
  const ex = expressionsOf(qk, 0).filter(x => x[1]);
  if (which === 0) ex.forEach(([en, ko]) => add(ko, en));
  else ex.slice(4).forEach(([en, ko]) => add(ko, en));
  const at = Math.max(0, units().findIndex(u => u.qk === qk)) + which * 3;
  for (let i = 0; out.length < 4 && i < LINKERS.length; i++) { const L = LINKERS[(at + i) % LINKERS.length]; add(L.ko, L.en); }
  return out.slice(0, 4);
}

/* ---------- 낱말 조각 ---------- */
export const norm = (t: string) => String(t || '').toLowerCase().replace(/[’‘]/g, "'").replace(/[.,!?;:"()]/g, ' ').replace(/\s+/g, ' ').trim();
/** 문장을 낱말로 나눕니다(문장부호는 뺌). 문장 첫 낱말은 I가 아니면 소문자로 */
export function wordsOf(en: string): string[] {
  const w = String(en || '').replace(/[’‘]/g, "'").replace(/[.,!?;:"()]/g, ' ').split(/\s+/).filter(Boolean);
  if (w.length && !/^I(?:'|$)/.test(w[0]) && /^[A-Z][a-z']*$/.test(w[0]) && !PROPER.has(w[0])) w[0] = w[0].toLowerCase();
  return w;
}
const PROPER = new Set(['Jeju', 'Busan', 'Osaka', 'Korea', 'Korean', 'Seoul', 'Italy', 'Thailand', 'Vietnam', 'English', 'Internet', 'Sunday', 'Saturday', 'Friday', 'October', 'TV']);
const PREP = new Set(['and', 'but', 'so', 'because', 'when', 'that', 'if', 'or', 'then', 'with', 'for', 'from', 'about', 'after', 'before', 'during', 'until', 'since', 'at', 'in', 'on', 'to', 'by', 'of', 'without', 'instead', 'than', 'as', 'while', 'where', 'which', 'who', 'near', 'into', 'under', 'along', 'around', 'through', 'across', 'behind', 'between', 'over', 'inside', 'outside', 'toward', 'onto', 'like']);
const CONJ = new Set(['and', 'but', 'so', 'because', 'when', 'that', 'if', 'or', 'then', 'while', 'where', 'which', 'who', 'than', 'as']);
const SUBJ = new Set(['i', 'we', 'he', 'she', 'they', 'you', 'it', 'there', 'this', "i'm", "i've", "i'd", "i'll", "we're", "it's", "that's", "there's"]);
const AUX = new Set(['is', 'are', 'was', 'were', 'am', 'be', 'been', 'could', 'would', 'can', 'will', 'should', 'do', 'does', 'did', 'have', 'has', 'had', "don't", "didn't", "can't", "couldn't", "doesn't", "wasn't", "isn't"]);
const DET = new Set(['a', 'an', 'the', 'my', 'our', 'his', 'her', 'your', 'their', 'its', 'these', 'those', 'some', 'any', 'no', 'every', 'each', 'another', 'one', 'two', 'three', 'four', 'five', 'six', 'ten', 'many', 'most', 'last', 'next']);
const ADV = new Set(['also', 'always', 'usually', 'often', 'never', 'just', 'still', 'now', 'today', 'again', 'together', 'especially', 'instead', 'first', 'online']);
/** 낱말 i 앞에서 끊기 좋은 정도: 쉼표 뒤, 전치사·접속사·주어 앞이 좋고, 'in | the', 'I | was'처럼 붙어 다니는 말 사이는 나쁩니다. */
function cutScore(raw: string[], w: string[], i: number): number {
  const p = w[i - 1].toLowerCase(), t = w[i].toLowerCase(), comma = /,$/.test(raw[i - 1]) ? 3 : 0;
  if (t === 'not' || p === 'not') return comma - 2;
  if (PREP.has(t)) return comma + (PREP.has(p) && !CONJ.has(p) ? -1 : p === 'want' || p === 'wanted' || p === 'like' || p === 'have' || p === 'had' || p === 'need' ? 1 : 3);
  if (SUBJ.has(t)) return comma + (CONJ.has(p) ? -1.5 : AUX.has(p) ? -1.5 : PREP.has(p) ? -2 : 2.5);
  if (AUX.has(t)) return comma + (SUBJ.has(p) || p === 'that' || p === 'who' || p === 'which' ? -2 : AUX.has(p) ? -2 : 1.5);
  if (DET.has(t)) return comma + (PREP.has(p) && !CONJ.has(p) ? -2 : DET.has(p) ? -2 : 1.5);
  if (ADV.has(t)) return comma + 0.5;
  return comma;
}
/** 긴 문장은 뜻이 통하는 덩어리로 묶어 조각 수를 줄입니다(아홉 낱말부터, 다섯에서 여덟 조각). */
export function chunksOf(en: string): string[] {
  const w = wordsOf(en), n = w.length;
  if (n <= 8) return w;
  const raw = String(en || '').replace(/[.!?;:"()]/g, ' ').split(/\s+/).filter(Boolean);
  const K = n <= 10 ? 5 : n <= 12 ? 6 : n <= 15 ? 7 : 8, max = n <= 15 ? 3 : 4;
  // best[i][k]: 앞의 i낱말을 k조각으로 나눌 때 가장 좋은 점수
  const best: number[][] = [], from: number[][] = [];
  for (let i = 0; i <= n; i++) { best.push(new Array(K + 1).fill(-1e9)); from.push(new Array(K + 1).fill(-1)); }
  best[0][0] = 0;
  for (let i = 1; i <= n; i++) for (let k = 1; k <= Math.min(K, i); k++) for (let len = 1; len <= Math.min(max, i); len++) {
    const j = i - len, prev = best[j][k - 1]; if (prev < -1e8) continue;
    const sc = prev + (j > 0 && raw.length === n ? cutScore(raw, w, j) : 0) - (len === 1 ? 0.6 : 0);
    if (sc > best[i][k]) { best[i][k] = sc; from[i][k] = j; }
  }
  let k = K; if (K > 5 && best[n][K - 1] > best[n][K] + 0.5) k = K - 1;
  const cuts: number[] = []; let i = n;
  if (best[n][k] < -1e8) return w;
  while (k > 0) { const j = from[i][k]; cuts.unshift(j); i = j; k--; }
  return cuts.map((c, x) => w.slice(c, x + 1 < cuts.length ? cuts[x + 1] : n).join(' '));
}
/** 헷갈리기 쉬운 꼴: 시제를 가려 쓰는 연습이 되도록 보기에 섞습니다. */
const FORMS: [string, string][] = [['go', 'went'], ['see', 'saw'], ['is', 'was'], ['are', 'were'], ['have', 'had'], ['make', 'made'], ['come', 'came'], ['take', 'took'], ['get', 'got'], ['give', 'gave'], ['find', 'found'], ['feel', 'felt'], ['fall', 'fell'], ['tell', 'told'], ['buy', 'bought'], ['run', 'ran'], ['sing', 'sang'], ['sleep', 'slept'], ['keep', 'kept'], ['meet', 'met'], ['wear', 'wore'], ['break', 'broke'], ['bring', 'brought'], ['teach', 'taught'], ['become', 'became'], ['begin', 'began'], ['do', 'did'], ['lose', 'lost'], ['pay', 'paid'], ['send', 'sent'], ['say', 'said'], ['ride', 'rode'], ['eat', 'ate'], ['hurt', 'hurts'], ['put', 'puts'], ['read', 'reads'], ['spend', 'spent'], ['understand', 'understood'], ['forgive', 'forgave'], ['blow', 'blew'], ['can', 'could'], ["can't", "couldn't"], ["don't", "didn't"], ["doesn't", "didn't"], ['has', 'had'], ['am', 'was'], ["i'm", 'i was'], ['goes', 'went']];
const FORM_OF: Record<string, string> = {};
FORMS.forEach(([a, b]) => { if (!FORM_OF[a]) FORM_OF[a] = b; if (!FORM_OF[b]) FORM_OF[b] = a; });
const REG = 'watch book start want show help fix plan cancel move change arrive rain travel visit play learn lift use open wash invite miss apologize borrow drop order look stay walk call ask like love enjoy listen check report rest score snow bake turn try prepare finish save happen remind stretch jog work warm sign follow separate sort charge clean celebrate join need return decide laugh talk wait cook practice remember'.split(' ');
REG.forEach(b => { const p = /e$/.test(b) ? b + 'd' : /[^aeiou]y$/.test(b) ? b.slice(0, -1) + 'ied' : /^(plan|drop|jog|stop)$/.test(b) ? b + b.slice(-1) + 'ed' : b + 'ed'; if (!FORM_OF[b]) FORM_OF[b] = p; if (!FORM_OF[p]) FORM_OF[p] = b; });
/** 문장에 없는 헷갈리는 낱말을 n개까지 고릅니다. 먼저 시제가 다른 꼴, 모자라면 같은 단계의 다른 문장에서 */
export function decoys(en: string, pool: string[], n: number, rng: () => number): string[] {
  const w = wordsOf(en), has = new Set(w.map(x => x.toLowerCase())), out: string[] = [];
  shuffle(w.map(x => FORM_OF[x.toLowerCase()]).filter(x => x && x.indexOf(' ') < 0 && !has.has(x)), rng).forEach(x => { if (out.length < Math.min(n, 1) && out.indexOf(x) < 0) out.push(x); });
  const more = shuffle(Array.from(new Set(pool.join(' ').split(/\s+/).map(x => norm(x)).filter(x => x.length >= 3 && !has.has(x) && !FORM_OF[x] && x !== 'the'))), rng);
  for (const x of more) { if (out.length >= n) break; if (out.indexOf(x) < 0) out.push(PROPER.has(x.charAt(0).toUpperCase() + x.slice(1)) ? x.charAt(0).toUpperCase() + x.slice(1) : x); }
  return out;
}

/* ---------- 무작위 ---------- */
export function rngOf(seed: number): () => number { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export function shuffle<T>(a: T[], rng: () => number): T[] { const o = a.slice(); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; }
const pick = <T>(a: T[], n: number, rng: () => number) => shuffle(a, rng).slice(0, n);

/* ---------- 문제 ---------- */
/**
 * pairs 짝 맞추기 · mean 영어 문장의 뜻 고르기 · lmean 듣고 뜻 고르기 · tile 한글을 보고 낱말 놓기 · ltile 듣고 낱말 놓기
 * cloze 잇는 말 고르기 · speak 한글을 보고 영어로 말하기 · whole 답 전체를 이어 말하기
 */
export type ExType = 'pairs' | 'mean' | 'lmean' | 'tile' | 'ltile' | 'cloze' | 'speak' | 'whole';
export interface Ex { type: ExType; item?: Item; pairs?: [string, string][]; qk?: string; review?: boolean; retry?: boolean }
export const EX_ASK: Record<ExType, string> = {
  pairs: '뜻이 같은 것끼리 짝지으세요', mean: '이 문장의 뜻을 고르세요', lmean: '듣고 뜻을 고르세요', tile: '이 뜻이 되게 낱말을 놓으세요', ltile: '들은 문장을 만드세요',
  cloze: '빈칸에 알맞은 잇는 말을 고르세요', speak: '영어로 말해 보세요', whole: '이어서 한 번에 말해 보세요',
};
export interface SessionOpts { listen: boolean; rng: () => number; due?: { it: Item; box: number }[] }
/** 틀려서 다시 나온 재료를 어떤 문제로 낼지: 처음엔 낱말 놓기, 간격이 벌어지면 말하기 */
export function reviewEx(it: Item, box: number, listen: boolean): Ex {
  const type: ExType = it.kind === 'j' ? 'cloze' : it.kind === 'f' ? 'tile' : box >= 2 ? 'speak' : box === 1 && listen ? 'ltile' : 'tile';
  return { type, item: it, review: true };
}
/** 단계 하나의 퀴즈 한 번(stage 0~2). 앞에 복습 문제(due)를 셋까지 붙입니다. */
export function buildSession(qk: string, stage: number, o: SessionOpts): Ex[] {
  const { s, f, j } = itemsOf(qk), out: Ex[] = [], rng = o.rng;
  if (!s.length) return out;
  const L = (t: ExType, alt: ExType): ExType => o.listen ? t : alt;
  if (stage <= 0) {
    out.push({ type: 'pairs', pairs: pairsOf(qk, 0), qk });
    const two = pick(s, 2, rng);
    out.push({ type: 'mean', item: two[0] });
    s.forEach((it, i) => { out.push({ type: 'tile', item: it }); if (i === 1 && two[1]) out.push({ type: L('lmean', 'mean'), item: two[1] }); });
    const rest = s.filter(x => two.indexOf(x) < 0);
    if (rest.length) out.push({ type: L('lmean', 'mean'), item: pick(rest, 1, rng)[0] });
  } else if (stage === 1) {
    out.push({ type: 'pairs', pairs: pairsOf(qk, 1), qk });
    const heard = pick(s, 2, rng), cl = pick(j, 3, rng), slots = pick(s.map((_, i) => i).filter(i => f[i] && f[i].length), 4, rng).sort((a, b) => a - b);
    s.forEach((it, i) => {
      const c = cl.find(x => x.slot === i); if (c) out.push({ type: 'cloze', item: c });
      if (slots.indexOf(i) >= 0) out.push({ type: 'tile', item: f[i][0] });
      if (heard.indexOf(it) >= 0) out.push({ type: L('ltile', 'tile'), item: it });
    });
  } else {
    s.forEach(it => out.push({ type: 'speak', item: it }));
    const c = pick(j, 1, rng)[0]; if (c) out.splice(Math.min(out.length, 2), 0, { type: 'cloze', item: c });
    const more = pick(f.map(x => x[1] || x[0]).filter(Boolean), 2, rng).sort((a, b) => a.slot - b.slot);
    more.forEach(it => out.push({ type: 'speak', item: it }));
    out.push({ type: 'whole', qk });
  }
  // 이번 퀴즈에 이미 들어 있는 재료는 그 문제를 복습으로 칩니다.
  const due = o.due || [], ids = new Set(due.map(d => d.it.id));
  out.forEach(x => { if (x.item && ids.has(x.item.id) && x.type !== 'mean' && x.type !== 'lmean') { x.review = true; ids.delete(x.item.id); } });
  return due.filter(d => ids.has(d.it.id)).slice(0, 3).map(d => reviewEx(d.it, d.box, o.listen)).concat(out);
}
/** 복습만 하는 퀴즈: 차례가 된 재료 열 개까지 */
export function buildReview(due: { it: Item; box: number }[], listen: boolean): Ex[] { return due.slice(0, 10).map(d => reviewEx(d.it, d.box, listen)); }

/* ---------- 문제마다 화면에 놓을 것(들어갈 때 한 번 정합니다) ---------- */
/** 뜻이 뚜렷이 다른 잇는 말들. 같은 묶음끼리는 보기로 같이 내지 않습니다. */
const FAMILY: [string, string[]][] = [
  ['contrast', ['But then,', 'Suddenly,', 'Unfortunately,', 'But', 'However,', 'On the other hand,', 'But these days,', 'Sometimes,']],
  ['solve', ['Luckily,', 'In the end,', 'Fortunately,']],
  ['reflect', ['Looking back,', 'Since then,']],
  ['scene', ['At that time,', 'One day,', 'In the past,', 'Now,']],
  ['order', ['First of all,', 'First,', 'Also,', 'After that,', 'And then,', 'Usually,', 'If possible,']],
  ['reason', ["That's why", 'So', 'As a result,', 'Because of this,', "I think that's mainly because", "I think it's because", 'This is because']],
  ['opinion', ['Personally,', 'Honestly,', 'In my opinion,', 'Overall,', 'Most of all,', 'I think', 'In my free time,', 'Anyway,']],
];
const famOf = (c: string) => { const f = FAMILY.find(x => x[1].indexOf(c) >= 0); return f ? f[0] : c; };
const CLEAR = ['But then,', 'Luckily,', 'Looking back,', 'At that time,', 'First of all,', "That's why", 'Personally,', 'As a result,', 'On the other hand,'];
export interface Prep { tiles?: string[]; answer?: string; opts?: string[]; right?: number; left?: string[]; rightCol?: string[]; map?: Record<string, string>; lines?: { ko: string; en: string; name: string }[]; full?: string }
export function prepEx(ex: Ex, rng: () => number): Prep {
  const it = ex.item;
  if (ex.type === 'pairs') { const p = ex.pairs || []; const map: Record<string, string> = {}; p.forEach(([k, e]) => { map[k] = e; }); return { left: p.map(x => x[0]), rightCol: shuffle(p.map(x => x[1]), rng), map }; }
  if (ex.type === 'whole') {
    const u = unitOf(ex.qk || ''); if (!u) return {};
    const S = stepsOf(u), lines = SHORT[u.qk].map((en, i) => ({ ko: SHORT_KO[u.qk][i], en: joinText(defaultJoin(joinsOf(u, i), en), en), name: S[i] ? S[i].name : '' }));
    return { lines, full: lines.map(l => /[.!?]$/.test(l.en) ? l.en : l.en + '.').join(' ') };
  }
  if (!it) return {};
  if (ex.type === 'tile' || ex.type === 'ltile') {
    const c = chunksOf(it.en), long = c.length !== wordsOf(it.en).length;
    const pool = (SHORT[it.qk] || []).filter(x => x !== it.en);
    let tiles = shuffle(c.concat(decoys(it.en, pool, long ? 1 : 2, rng)), rng);
    if (tiles.slice(0, c.length).join(' ') === c.join(' ')) tiles = tiles.slice(1).concat(tiles[0]); // 섞었는데 정답 순서 그대로면 한 칸 돌립니다
    return { tiles, answer: norm(it.en) };
  }
  if (ex.type === 'mean' || ex.type === 'lmean') {
    const others = shuffle((SHORT_KO[it.qk] || []).filter(k => k !== it.ko), rng).slice(0, 2), opts = shuffle([it.ko].concat(others), rng);
    return { opts, right: opts.indexOf(it.ko) };
  }
  if (ex.type === 'cloze') {
    const u = unitOf(it.qk), okHere = new Set(u ? joinsOf(u, it.slot) : []), fam = famOf(it.conn || ''), used = new Set([fam]), wrong: string[] = [];
    shuffle(CLEAR, rng).forEach(c => { const f = famOf(c); if (wrong.length < 2 && !used.has(f) && !okHere.has(c)) { used.add(f); wrong.push(c); } });
    const opts = shuffle([it.conn || ''].concat(wrong), rng);
    return { opts, right: opts.indexOf(it.conn || '') };
  }
  return {};
}

/* ---------- 채점 ---------- */
export const tileOk = (picked: string[], answer: string) => norm(picked.join(' ')) === answer;
const EXPAND: Record<string, string> = { "i'm": 'i am', "it's": 'it is', "that's": 'that is', "there's": 'there is', "i'd": 'i would', "i'll": 'i will', "i've": 'i have', "can't": 'can not', 'cannot': 'can not', "couldn't": 'could not', "don't": 'do not', "doesn't": 'does not', "didn't": 'did not', "wasn't": 'was not', "isn't": 'is not', "we're": 'we are', "they're": 'they are', "he's": 'he is', "she's": 'she is', "won't": 'will not', "aren't": 'are not', "weren't": 'were not', "haven't": 'have not' };
const NUMS: Record<string, string> = { '1': 'one', '2': 'two', '3': 'three', '4': 'four', '5': 'five', '6': 'six', '7': 'seven', '8': 'eight', '9': 'nine', '10': 'ten', '11': 'eleven', '12': 'twelve' };
const SKIP = new Set(['a', 'an', 'the', 'really', 'so', 'very']);
const bag = (t: string) => norm(t).split(' ').map(w => EXPAND[w] || NUMS[w] || w).join(' ').replace(/-/g, ' ').split(' ').filter(w => w && !SKIP.has(w));
/**
 * 말한(적은) 문장이 정답과 얼마나 겹치는지. 받아쓰기가 틀릴 수 있어 너그럽게 봅니다:
 * 관사는 빼고, 줄임말과 숫자는 같은 것으로 보고, 낱말의 85%가 들어 있으면 맞은 것으로 칩니다(네 낱말 이하는 모두).
 */
export function speakScore(target: string, said: string): { ok: boolean; rate: number; miss: string[] } {
  const T = bag(target), S = bag(said), left = S.slice(), miss: string[] = [];
  T.forEach(w => { const i = left.indexOf(w); if (i >= 0) left.splice(i, 1); else miss.push(w); });
  const rate = T.length ? (T.length - miss.length) / T.length : 0;
  const ok = !!S.length && !HANGUL.test(said) && (T.length <= 4 ? miss.length === 0 : rate >= 0.85) && S.length <= T.length * 2 + 3;
  return { ok, rate, miss };
}

/* ---------- 틀린 문제의 간격 복습 ---------- */
/** 틀린 재료는 1일 뒤, 맞히면 3일, 7일, 14일 뒤에 다시. 14일 뒤에도 맞히면 복습에서 빠집니다. */
export const GAPS = [1, 3, 7, 14];
export interface Rv { b: number; d: string; w: number }
export type RvMap = Record<string, Rv>;
export function rvWrong(rv: RvMap, id: string, day: string) { const o = rv[id]; rv[id] = { b: 0, d: addDays(day, GAPS[0]), w: ((o && o.w) || 0) + 1 }; }
export function rvRight(rv: RvMap, id: string, day: string) { const o = rv[id]; if (!o) return; if (o.b + 1 >= GAPS.length) delete rv[id]; else rv[id] = { b: o.b + 1, d: addDays(day, GAPS[o.b + 1]), w: o.w }; }
/** 차례가 된 재료: 오래 밀린 것, 많이 틀린 것부터 */
export function dueOf(rv: RvMap, day: string): { it: Item; box: number }[] {
  return Object.keys(rv).filter(id => rv[id] && rv[id].d <= day).sort((a, b) => rv[a].d < rv[b].d ? -1 : rv[a].d > rv[b].d ? 1 : rv[b].w - rv[a].w || (a < b ? -1 : 1)).map(id => ({ it: itemOf(id) as Item, box: rv[id].b })).filter(x => x.it);
}

/* ---------- 진도, 하루 목표, 연속 학습 ---------- */
/** goal: 만드는 길에서 곁들이는 퀴즈의 하루 목표(1~3회), goalQ: 퀴즈 길의 하루 목표(2·4·8회. 질문 하나에 퀴즈 세 번과 실전 답하기 한 번, 모두 4회가 듭니다) */
export interface QuizDoc { u: Record<string, number>; rv: RvMap; days: Record<string, number[]>; goal: number; goalQ: number; at?: number }
export const GOALS = [1, 2, 3], GOALS_Q = [2, 4, 8];
export function quizDoc(raw: any): QuizDoc {
  const r = raw && typeof raw === 'object' ? raw : {}, obj = (x: any) => x && typeof x === 'object' && !Array.isArray(x) ? x : {};
  const u: Record<string, number> = {}, rv: RvMap = {}, days: Record<string, number[]> = {};
  Object.keys(obj(r.u)).forEach(k => { const n = Math.round(+r.u[k]); if (n > 0) u[k] = Math.min(3, n); });
  Object.keys(obj(r.rv)).forEach(k => { const x = r.rv[k]; if (x && typeof x.d === 'string' && /^\d{4}-\d\d-\d\d$/.test(x.d)) rv[k] = { b: Math.max(0, Math.min(GAPS.length - 1, Math.round(+x.b) || 0)), d: x.d, w: Math.max(1, Math.round(+x.w) || 1) }; });
  Object.keys(obj(r.days)).forEach(k => { const x = r.days[k]; if (/^\d{4}-\d\d-\d\d$/.test(k) && Array.isArray(x)) days[k] = [Math.max(0, Math.round(+x[0]) || 0), Math.max(0, Math.round(+x[1]) || 0), Math.max(0, Math.round(+x[2]) || 0)]; });
  const gq = Math.round(+r.goalQ);
  return { u, rv, days, goal: Math.max(1, Math.min(3, Math.round(+r.goal) || 1)), goalQ: GOALS_Q.indexOf(gq) >= 0 ? gq : 4 };
}
/** 풀 차례: 오늘 레슨의 질문이 먼저, 그다음 이번 주, 지난 주(가까운 주부터), 마지막으로 앞으로 올 주. from: 학습 길에서 직접 고른 질문이 있으면 그 질문부터 같은 묶음을 먼저 */
export function orderOf(day: string, from = ''): { u: Unit; today: boolean }[] {
  const U = units(), pl = plan(day), first: Unit[] = [];
  pl.qs.forEach((q: any) => { const x = unitOf(q.qk); if (x && first.indexOf(x) < 0) first.push(x); });
  const cur = pl.special ? 0 : Math.min(8, pl.C || 0), rank = (sec: number) => sec === cur ? 0 : sec < cur ? cur - sec : 100 + sec;
  const rest = U.map((x, i) => ({ x, i })).filter(o => first.indexOf(o.x) < 0).sort((a, b) => rank(a.x.sec) - rank(b.x.sec) || a.i - b.i).map(o => o.x);
  const all = first.map(x => ({ u: x, today: true })).concat(rest.map(x => ({ u: x, today: false }))), f = unitOf(from);
  if (!f) return all;
  const S = U.filter(x => x.sec === f.sec), i = S.indexOf(f);
  return S.slice(i).concat(S.slice(0, i)).map(x => ({ u: x, today: first.indexOf(x) >= 0 })).concat(all.filter(o => o.u.sec !== f.sec));
}
/** 다음에 풀 퀴즈(만드는 길에서 곁들일 때): 퀴즈 세 번이 남은 첫 질문 */
export function nextUp(u: Record<string, number>, day: string, from = ''): { qk: string; stage: number; today: boolean } | null {
  const o = orderOf(day, from).find(x => (u[x.u.qk] || 0) < 3);
  return o ? { qk: o.u.qk, stage: u[o.u.qk] || 0, today: o.today } : null;
}
/** 실전 답하기의 단계 번호(퀴즈 세 번 0~2 다음) */
export const SPEAK_STAGE = 3;
/**
 * 퀴즈 길의 다음 걸음: 질문마다 퀴즈 세 번을 끝내면 실전 답하기(stage 3)까지 하고 다음 질문으로 넘어갑니다.
 * spoke: 그 질문에 길게 답한 기록이 있는지(레슨에서 답한 것도 칩니다)
 */
export function nextStep(u: Record<string, number>, spoke: (qk: string) => boolean, day: string, from = ''): { qk: string; stage: number; today: boolean } | null {
  const o = orderOf(day, from).find(x => (u[x.u.qk] || 0) < 3 || !spoke(x.u.qk));
  return o ? { qk: o.u.qk, stage: Math.min(SPEAK_STAGE, u[o.u.qk] || 0), today: o.today } : null;
}
/** 퀴즈 길에서 끝낸 걸음 수: 질문마다 퀴즈 세 번과 실전 답하기 한 번 */
export const stepsDone = (u: Record<string, number>, spoke: (qk: string) => boolean) => units().reduce((n, x) => n + Math.min(3, u[x.qk] || 0) + (spoke(x.qk) ? 1 : 0), 0);
export const stagesDone = (u: Record<string, number>) => units().reduce((n, x) => n + Math.min(3, u[x.qk] || 0), 0);

/* ---------- 이번 주 그래프, 고비 축하 ---------- */
/** 그 주(월~일)의 날마다: 퀴즈 횟수와 한 번에 맞힌 문제 수 */
export function weekOf(days: Record<string, number[]>, day: string): { k: string; n: number; right: number }[] {
  const mon = addDays(day, -((dowOf(day) + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => { const k = addDays(mon, i), x = days[k] || [0, 0, 0]; return { k, n: x[0] || 0, right: x[1] || 0 }; });
}
export const STREAK_MARKS = [3, 7, 14, 21, 30, 50, 75, 100, 150, 200, 300, 365];
export const UNIT_MARKS = [1, 10, 25, 50, 75, 110];
/** 축하할 고비: 연속 학습이 새 고비에 닿았을 때, 퀴즈를 끝낸 질문 수가 고비를 넘었을 때, 한 묶음을 다 끝냈을 때 */
export function milestones(o: { streak0: number; streak1: number; u0: Record<string, number>; u1: Record<string, number>; qk?: string | null }): string[] {
  const out: string[] = [], U = units(), cnt = (u: Record<string, number>) => U.filter(x => (u[x.qk] || 0) >= 3).length;
  if (o.streak1 > o.streak0 && STREAK_MARKS.indexOf(o.streak1) >= 0) out.push(`연속 ${o.streak1}일째예요`);
  const a = cnt(o.u0), b = cnt(o.u1), m = UNIT_MARKS.filter(x => a < x && b >= x).pop();
  if (m) out.push(m === 1 ? '첫 질문의 퀴즈 세 번을 모두 끝냈어요' : b >= U.length ? '모든 질문의 퀴즈를 끝냈어요' : `질문 ${m}개의 퀴즈를 끝냈어요`);
  const un = o.qk ? unitOf(o.qk) : null;
  if (un) { const list = U.filter(x => x.sec === un.sec), all = (u: Record<string, number>) => list.every(x => (u[x.qk] || 0) >= 3); if (!all(o.u0) && all(o.u1)) out.push(`${secName(un.sec)} 묶음의 퀴즈를 모두 끝냈어요`); }
  return out;
}
