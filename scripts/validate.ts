// 모든 문항에 추천 답변이 있는지, 뼈대 단계와 표현 표기가 맞는지,
// 그리고 회차별 변형 문장에 눈에 띄는 오류가 없는지 검사합니다.
// `node .tmp/validate.mjs --review`로 실행하면 대체 표현이 들어간 문장 표본을 출력합니다.
import { plan, FRAMES, START } from '../src/curriculum';
import { ANSWERS, EXPR, segments, meaning, plainAnswer, sentencesOf } from '../src/answers';
import { ALTS, Q_RULES, varyQuestion } from '../src/answers/variants';
import { wc, addDays } from '../src/util';
import { NOTES, thinkOf, APPROACH, spot } from '../src/answers/think';
import { ASK_AT } from '../src/answers/askmap';
import { linesFor, sentenceOf, hintsFor, LINKERS, FILLERS, pairIdx, linksUsed, HANGUL } from '../src/answers/expand';
import { splitSentences, marksIn } from '../src/answers/core';
import { SHORT, leadOf } from '../src/answers/short';
import { stepsOf, joinsOf, kindOf, ASKS, KIND, whyOf } from '../src/answers/ask';
import { phraseHints, putWord } from '../src/answers/fit';
import { JOINS, GROW, growLines, jointOf, addsOf, joinText, defaultJoin } from '../src/answers/build';
import { KO } from '../src/answers/ko';
import { timeFrames, slipsIn, genericIn, audit, needOf, shiftsOf, shiftCheck, followOf, wpmOf, GENERIC, DRILLS, BASIS, AIMS, AIM_FIX, AIM_NAME, EXAM_NOTES, AROUND } from '../src/train';
import { units, itemsOf, itemOf, pairsOf, buildSession, buildReview, prepEx, rngOf, chunksOf, wordsOf, norm, tileOk, speakScore, rvWrong, rvRight, dueOf, quizDoc, nextUp, nextStep, orderOf, stepsDone, stagesDone, weekOf, milestones, SPEAK_STAGE, GOALS_Q, secName, SHORT_KO, GAPS, type RvMap } from '../src/quiz';
import { FIT, fitLines, koParts, normFit } from '../src/answers/fit';
import { REC, partsOf, keyOf, clipsOf } from '../src/voice';

const seen = new Map<string, any>();
const add = (k: string) => plan(k).qs.forEach((q: any) => seen.set(q.qk, q));
for (let i = 0; i < 56; i++) add(addDays(START, i));
['2026-12-18', '2026-12-19', '2026-12-20'].forEach(add);

const problems: string[] = [];
let words = 0, min = 1e9, max = 0;
seen.forEach((q, qk) => {
  const segs = segments(qk);
  if (!segs.length) { problems.push(`${qk}: 추천 답변 없음`); return; }
  const steps = FRAMES[q.frame].steps.length;
  let last = -1;
  segs.forEach(s => {
    if (s.step >= steps) problems.push(`${qk}: 단계 ${s.step}가 뼈대(${q.frame}) 범위를 벗어남`);
    if (s.step < last) problems.push(`${qk}: 단계 순서가 뒤바뀜`);
    last = s.step;
    s.parts.filter(p => p.x).forEach(p => { if (!meaning(p.t)) problems.push(`${qk}: 사전에 없는 표현 "${p.t}"`); });
  });
  if ((ANSWERS[qk].join(' ').match(/\*/g) || []).length % 2) problems.push(`${qk}: 별표 짝이 맞지 않음`);
  const n = wc(plainAnswer(qk)); words += n; min = Math.min(min, n); max = Math.max(max, n);
});
Object.keys(ANSWERS).forEach(k => { if (!seen.has(k)) problems.push(`${k}: 쓰이지 않는 답안`); });
console.log(`문항 ${seen.size}개 · 추천 답변 ${Object.keys(ANSWERS).length}개 · 평균 ${Math.round(words / seen.size)}단어 (최소 ${min}, 최대 ${max})`);

/* ---------- 변형 검사 ---------- */
const dict = new Set(EXPR.map(e => e[0].toLowerCase()));
Object.keys(ALTS).forEach(base => {
  if (!dict.has(base)) problems.push(`대체 표현의 원래 표현이 사전에 없음: "${base}"`);
  ALTS[base].forEach(a => { if (a.toLowerCase().replace(/,$/, '') === base) problems.push(`대체 표현이 원래 표현과 같음: "${a}"`); });
});
const owner: Record<string, string> = {};
Object.keys(ALTS).forEach(base => ALTS[base].forEach(a => {
  const k = a.toLowerCase().replace(/,$/, '');
  if (dict.has(k)) problems.push(`대체 표현이 다른 기본 표현과 같음: "${a}"`);
  if (owner[k] && owner[k] !== base) problems.push(`대체 표현이 두 표현에 겹침: "${a}" (${owner[k]}, ${base})`);
  owner[k] = base;
}));
const bad = (sen: string): string => {
  if (/^[a-z]/.test(sen)) return '소문자로 시작';
  if (/ {2,}/.test(sen)) return '공백 두 칸';
  if (/,\s*,|,\s*\.|\s,/.test(sen)) return '쉼표가 어긋남';
  if (/(^|[\s"(])i(['\s])/.test(sen)) return '소문자 i';
  if (/\*/.test(sen)) return '별표가 남음';
  if (/\b(\w+) \1\b/i.test(sen) && !/\b(had had|that that)\b/i.test(sen)) return '같은 단어 반복';
  return '';
};
const ROUNDS = [1, 2, 3, 4, 5];
let changed = 0, total = 0;
const samples: Record<string, Map<string, string>> = {};
ROUNDS.forEach(r => Object.keys(ANSWERS).forEach(qk => {
  sentencesOf(qk, r).forEach(sen => { const why = bad(sen); if (why) problems.push(`${qk} 회차 ${r}: ${why} → ${sen}`); });
  segments(qk, r).forEach(s => s.parts.forEach((p, i) => {
    if (!p.x) return;
    total++; if (!p.alt) return; changed++;
    const key = p.t.toLowerCase(), next = (s.parts[i + 1]?.t || '').trim().split(/\s+/)[0]?.toLowerCase() || '(끝)';
    const sen = sentencesOf(qk, r).find(x => x.toLowerCase().includes(key.replace(/,$/, ''))) || s.plain;
    (samples[key] ||= new Map()).set(next, sen);
  }));
}));
const qSamples: string[] = [];
ROUNDS.forEach(r => seen.forEach((q, qk) => {
  const v = varyQuestion(q.text, r);
  if (/ {2,}/.test(v) || !/[.?!]$/.test(v)) problems.push(`${qk} 질문 회차 ${r}: 형식 오류 → ${v}`);
  (v.match(/[^.!?]+[.!?]+/g) || []).forEach(sen => { const t = sen.trim(); if (/^[a-z]/.test(t)) problems.push(`${qk} 질문 회차 ${r}: 소문자로 시작 → ${t}`); });
}));
// 규칙마다, 회차마다 실제로 바뀐 질문 문장을 서로 다른 뒷말이 나오게 최대 3개씩 모읍니다.
Q_RULES.forEach(([from, to]) => to.forEach((alt, ai) => {
  const got = new Set<string>();
  seen.forEach(q => {
    if (got.size >= 3 || !q.text.includes(from)) return;
    const v = varyQuestion(q.text, ai + 1), sen = (v.match(/[^.!?]+[.!?]+/g) || []).map(x => x.trim()).find(x => x.includes(alt.trim()));
    if (sen) { const key = sen.slice(sen.indexOf(alt.trim()) + alt.trim().length).trim().split(/\s+/)[0]; if (![...got].some(g => g.startsWith(key + '|'))) got.add(key + '|' + sen); }
  });
  got.forEach(g => qSamples.push(`[${from.trim()} → 회차 ${ai + 1}] ${g.split('|').slice(1).join('|')}`));
}));
console.log(`변형: 회차 ${ROUNDS.join(', ')}에서 핵심 표현 ${total}곳 중 ${changed}곳이 대체 표현으로 바뀜 · 대체 표현 ${Object.values(ALTS).reduce((t, a) => t + a.length, 0)}개`);
/* ---------- 생각 과정(한글 메모) 검사 ---------- */
let memoCount = 0;
seen.forEach((q, qk) => {
  const t = thinkOf(qk);
  if (!t) { problems.push(`${qk}: 생각 과정 없음`); return; }
  if (t.memos.length !== ANSWERS[qk].length) problems.push(`${qk}: 한글 메모 ${t.memos.length}개인데 답안은 ${ANSWERS[qk].length}줄`);
  if (t.ask.some(a => !a.trim()) || t.memos.some(m => !m.trim())) problems.push(`${qk}: 빈 항목이 있음`);
  if (!t.tip) problems.push(`${qk}: 바꾸기 포인트 없음`);
  else [0, 1, 2, 3, 4, 5].forEach(r => { if (!plainAnswer(qk, r).includes(t.tip!.en)) problems.push(`${qk}: 바꾸기 포인트의 영어가 회차 ${r} 답안에 없음 → ${t.tip!.en}`); });
  const en = (t.memos.join(' ') + ' ' + t.ask.join(' ')).replace(/TV|SNS|CD/g, '').match(/[A-Za-z]{2,}/g);
  if (en) problems.push(`${qk}: 한글 메모에 영어가 섞임 → ${en.join(', ')}`);
  const A = APPROACH[q.frame];
  if (!A || A.asks.length !== FRAMES[q.frame].steps.length) problems.push(`유형 ${q.frame}: 생각 질문 수가 뼈대 칸 수와 다름`);
  memoCount += t.memos.length;
  const at = ASK_AT[qk];
  if (!at) problems.push(`${qk}: 묻는 것과 답한 줄의 짝이 없음`);
  else {
    if (at.length !== t.ask.length) problems.push(`${qk}: 묻는 것 ${t.ask.length}개인데 짝은 ${at.length}개`);
    at.forEach((idx, i) => { if (!idx.length) problems.push(`${qk}: 묻는 것 ${i + 1}에 답한 줄이 없음`); idx.forEach(n => { if (!(n >= 0 && n < ANSWERS[qk].length)) problems.push(`${qk}: 줄 번호 ${n}가 범위를 벗어남`); }); });
  }
  if (!A || !A.first || !A.last) problems.push(`유형 ${q.frame}: 첫 문단, 마지막 문단 설명 없음`);
});
Object.keys(ASK_AT).forEach(k => { if (!seen.has(k)) problems.push(`${k}: 쓰이지 않는 짝`); });
// 추천 답변에서 찾아낸 숫자·때·장소(dt)와 기분·평가(fe)
const found: Record<string, Map<string, number>> = { dt: new Map(), fe: new Map() };
let noDetail = 0;
Object.keys(ANSWERS).forEach(qk => {
  const t = thinkOf(qk); let dt = 0;
  segments(qk).forEach(s => s.parts.forEach(p => { if (!p.x) spot(p.t, t && t.tip ? t.tip.en : '').forEach(tk => { if (tk.k === 'dt' || tk.k === 'fe') { found[tk.k].set(tk.t, (found[tk.k].get(tk.t) || 0) + 1); if (tk.k === 'dt') dt++; } }); }));
  if (!dt) noDetail++;
});
console.log(`적용 표시: 숫자·때·장소 ${[...found.dt.values()].reduce((a, b) => a + b, 0)}곳 · 기분·평가 ${[...found.fe.values()].reduce((a, b) => a + b, 0)}곳 · 디테일 표시가 하나도 없는 답변 ${noDetail}개`);
if (process.argv.includes('--spots')) { console.log('\n[dt] ' + [...found.dt.keys()].sort().join(' | ')); console.log('\n[fe] ' + [...found.fe.keys()].sort().join(' | ')); }
Object.keys(NOTES).forEach(k => { if (!seen.has(k)) problems.push(`${k}: 쓰이지 않는 생각 과정`); });
console.log(`생각 과정: 질문 ${Object.keys(NOTES).length}개 · 한글 메모 ${memoCount}개 · 바꾸기 포인트 ${Object.keys(NOTES).filter(k => thinkOf(k)?.tip).length}개`);
// 길게 말하기: 문장 틀(유형마다 4개의 문장, 예로 채우면 완성), 하루 두 개씩 닷새에 열 개, 이어 주는 말 예문은 스스로 맞아야 합니다.
let exBlanks = 0;
Object.keys(FRAMES).forEach(f => {
  const L = linesFor(f);
  if (L.length !== 4) problems.push(`${f}: 4개의 문장 틀이 ${L.length}개`);
  L.forEach((ln, i) => {
    exBlanks += ln.blanks.length;
    if (!ln.blanks.length || ln.blanks.length > 2) problems.push(`${f} ${i + 1}번 문장: 빈칸 ${ln.blanks.length}개`);
    if (typeof ln.parts[0] !== 'string') problems.push(`${f} ${i + 1}번 문장이 빈칸으로 시작함`);
    const full = sentenceOf(ln, ln.blanks.map(b => b.ex));
    if (!full || HANGUL.test(full) || !/[.?!]$/.test(full)) problems.push(`${f} ${i + 1}번 문장 예가 완성되지 않음: ${full}`);
    if (sentenceOf(ln, ln.blanks.map(() => '자동차'))) problems.push(`${f} ${i + 1}번: 한글 빈칸을 완성으로 봄`);
  });
});
const cover = new Set<number>(); for (let d = 0; d < 5; d++) pairIdx(d).forEach(i => cover.add(i));
if (LINKERS.length !== 10 || cover.size !== 10 || FILLERS.length !== 3) problems.push(`이어 주는 말 ${LINKERS.length}개, 닷새에 ${cover.size}개, 시간 버는 말 ${FILLERS.length}개`);
LINKERS.forEach((L, i) => { if (!linksUsed(L.ex, [i])[0]) problems.push(`이어 주는 말 예문에서 '${L.en}'을 찾지 못함: ${L.ex}`); });
const kwSamples: [string, string, string][] = [['2년 전 친구랑 액션 영화', 'when', 'about two years ago'], ['2년 전 친구랑 액션 영화', 'act', 'watched an action movie'], ['부산에 갔다', 'where', 'in Busan'], ['혼자 산에 감', 'where', 'in the mountains'], ['재미없는 영화', 'feelWas', 'pretty boring'], ['일주일에 두 번', 'freq', 'twice a week'], ['토요일로 바꾸고 싶어요', 'alt', 'move it to Saturday']];
kwSamples.forEach(([kw, k, want]) => { const h = hintsFor(kw, k).map(x => x.en); if (h[0] !== want) problems.push(`힌트 '${kw}' ${k}: ${h.join(' / ') || '없음'} (기대: ${want})`); });
if (hintsFor('부산에 갔다', 'where').some(h => h.en === 'in the mountains')) problems.push('부산의 산을 산으로 읽음');
console.log(`길게 말하기: 질문 유형 ${Object.keys(FRAMES).length}개 × 4개의 문장 · 빈칸 ${exBlanks}개 · 이어 주는 말 ${LINKERS.length}개 · 힌트 표본 ${kwSamples.length}개 확인`);
// AL 답변 만드는 길: 문단마다 짧게 한 문장(③), 문단 첫머리의 잇는 말(⑤), 살 붙이기 문장 틀(④)과 잇는 말 선택지(⑤)
{
  const frameOfQk: Record<string, string> = {};
  ['2026-12-18', '2026-12-19', '2026-12-20'].forEach(k => plan(k).qs.forEach((q: any) => { frameOfQk[q.qk] = q.frame; }));
  for (let d = 0; d < 56; d++) plan(addDays(START, d)).qs.forEach((q: any) => { frameOfQk[q.qk] = q.frame; });
  let nShort = 0, wShort = 0, maxShort = 0, jLink = 0, jSign = 0, grew = 0, wLong = 0;
  Object.keys(ANSWERS).forEach(qk => {
    const f = frameOfQk[qk]; if (!f) { problems.push(`만드는 길: ${qk}의 질문 유형을 찾지 못함`); return; }
    for (let r = 0; r <= 3; r++) {
      const per = segments(qk, r).flatMap(sg => splitSentences(sg.plain)), all = sentencesOf(qk, r);
      if (per.join('|') !== all.join('|')) problems.push(`따라 말하기: ${qk} 변형 ${r}에서 문단별 문장 나누기가 따라 말하기와 다름`);
    }
    const segs = segments(qk), sh = SHORT[qk];
    if (!sh) { problems.push(`짧게: ${qk}에 짧은 문장이 없음`); return; }
    if (sh.length !== segs.length) problems.push(`짧게: ${qk} 문장 ${sh.length}개, 문단 ${segs.length}개`);
    sh.forEach((t, i) => {
      const n = wc(t); nShort++; wShort += n; maxShort = Math.max(maxShort, n);
      if (n > 12) problems.push(`짧게: ${qk} ${i + 1}번이 ${n}단어`);
      if (!/^[A-Z]/.test(t) || !/[.?!]$/.test(t) || /\s{2}/.test(t) || HANGUL.test(t)) problems.push(`짧게: ${qk} ${i + 1}번 모양: ${t}`);
      if (leadOf(t).lead && !/^These days, /.test(t)) problems.push(`짧게: ${qk} ${i + 1}번이 잇는 말로 시작: ${t}`);
    });
    segs.forEach((sg, i) => {
      const j = jointOf(f, sg.step, sg.plain);
      if (j.len && sg.plain.slice(0, j.len) !== j.text) problems.push(`잇는 말: ${qk} ${i + 1}번 문단 첫머리와 다름`);
      if (j.kind === 'link') jLink++; else if (j.kind === 'sign') jSign++;
      if (!j.why) problems.push(`잇는 말: ${qk} ${i + 1}번 설명 없음`);
      if (sh[i]) { wLong += wc(sg.plain) - wc(sh[i]); if (addsOf(sh[i], sg.plain.slice(j.len)).length) grew++; }
    });
    // 표시가 겹치지 않아야 합니다.
    splitSentences(plainAnswer(qk)).forEach(t => { const m = marksIn(t, [0, 1]); m.forEach((a, i) => { if (i && a.a < m[i - 1].b) problems.push(`이어 주는 말 표시 겹침: ${qk}`); if (a.b <= a.a) problems.push(`빈 표시: ${qk}`); }); });
  });
  for (const f of Object.keys(SHORT)) if (!ANSWERS[f]) problems.push(`짧게: 추천 답변에 없는 ${f}`);
  let tpl = 0;
  Object.keys(FRAMES).forEach(f => {
    const n = FRAMES[f].steps.length;
    if ((JOINS[f] || []).length !== n) problems.push(`잇는 말 선택지: ${f} 칸 수가 다름`);
    if ((GROW[f] || []).length !== n) problems.push(`살 붙이기: ${f} 칸 수가 다름`);
    for (let i = 0; i < n; i++) {
      const L = growLines(f, i); if (!L.length && !(f === 'rp11' && i === 2)) problems.push(`살 붙이기: ${f} ${i + 1}번 칸에 문장 틀 없음`);
      L.forEach(l => { tpl++; const t = sentenceOf(l, l.blanks.map(b => b.ex)); if (!t || !/[.?!]$/.test(t) || typeof l.parts[0] !== 'string' || !l.blanks.length) problems.push(`살 붙이기: ${f} ${i + 1}번 '${l.cat}' 틀 이상`); });
      ((JOINS[f] || [])[i] || []).forEach(o => { if (o && (/\s$/.test(o) || /^[a-z]/.test(o))) problems.push(`잇는 말 선택지 모양: ${f} '${o}'`); });
    }
  });
  const joinCases: [string, number, string, string][] = [
    ['exp', 1, 'I was watching a movie.', 'At that time, I was watching a movie.'],
    ['exp', 1, 'At that time, I was tired.', 'At that time, I was tired.'],
    ['exp', 2, 'The screen went black.', 'But then, the screen went black.'],
    ['compare', 1, 'These days, I book seats online.', 'These days, I book seats online.'],
    ['compare', 2, 'Technology has developed fast.', "I think that's mainly because technology has developed fast."],
    ['rp12', 1, "I'm sorry, but I can't go.", "I'm sorry, but I can't go."],
    ['intro', 0, "Hi, I'm Minsu.", "Hi, I'm Minsu."],
    ['exp', 4, 'Jeju is still my favorite place.', 'Looking back, Jeju is still my favorite place.'],
  ];
  joinCases.forEach(([f, i, t, want]) => { const got = joinText(defaultJoin((JOINS[f] || [])[i] || [''], t), t); if (got !== want) problems.push(`잇기 표본: ${got} (기대: ${want})`); });
  const lt = marksIn('We bought popcorn, and then we found our seats, so it was fun.', [0, 1]).filter(m => m.k === 'lt').length;
  if (lt !== 2) problems.push(`오늘의 이어 주는 말 표시: ${lt}개(기대 2개)`);
  console.log(`만드는 길: 짧게 ${nShort}문장(평균 ${(wShort / Math.max(1, nShort)).toFixed(1)}단어, 최대 ${maxShort}) · 길게 문단마다 평균 +${(wLong / Math.max(1, nShort)).toFixed(1)}단어, 붙인 살을 찾은 문단 ${grew}개 · 잇는 말 ${jLink}곳, 뼈대 시작 말 ${jSign}곳 · 예전 틀 ${tpl}개 · 잇기 표본 ${joinCases.length}개 확인`);
}
// ④ 다시 길게의 한국어 뜻: 문단과 1:1, 한글로 쓴 문장, 영어 낱말이 섞이지 않았는지.
// 살 붙이기 틀의 한국어 뜻: 틀과 같은 자리에 하나씩, 영어 틀의 빈칸 종류가 한 번씩 모두 들어 있는지.
{
  let nKo = 0, cKo = 0, nTpl = 0;
  const OK_LATIN = /\b(?:SNS|TV|CD|PC)\b/g;
  Object.keys(ANSWERS).forEach(qk => {
    const k = KO[qk];
    if (!k) { problems.push(`${qk}: ④ 한국어 뜻 없음`); return; }
    if (k.length !== ANSWERS[qk].length) problems.push(`${qk}: ④ 한국어 뜻 ${k.length}줄인데 답안은 ${ANSWERS[qk].length}줄`);
    k.forEach((t, i) => {
      nKo++; cKo += t.length;
      if (!t.trim() || !HANGUL.test(t)) problems.push(`${qk} 문단 ${i}: 한국어 뜻이 비었거나 한글이 아님`);
      if (/[A-Za-z]{2,}/.test(t.replace(OK_LATIN, ''))) problems.push(`${qk} 문단 ${i}: 한국어 뜻에 영어 낱말이 섞임 → ${t}`);
      if (!/[.?!]$/.test(t.trim())) problems.push(`${qk} 문단 ${i}: 한국어 뜻이 문장부호로 끝나지 않음`);
    });
  });
  Object.keys(KO).forEach(k => { if (!ANSWERS[k]) problems.push(`${k}: 답안 없는 한국어 뜻`); });
  // 질문·칸마다의 살 붙이기 틀: 칸 수가 추천 답변과 같고, 틀마다 빈칸 하나, 한국어 뜻의 빈칸도 하나, 고정된 말로 시작.
  let nAll = 0; const lens: number[] = [];
  Object.keys(ANSWERS).forEach(qk => {
    const f = FIT[qk];
    if (!f) { problems.push(`${qk}: 살 붙이기 틀 없음`); return; }
    if (f.length !== ANSWERS[qk].length) problems.push(`${qk}: 살 붙이기 ${f.length}칸인데 답안은 ${ANSWERS[qk].length}칸`);
    f.forEach((lines, slot) => {
      const at = `${qk} ${slot + 1}번 칸`, sh = (SHORT[qk] || [])[slot] || '';
      if (lines.length < 1 || lines.length > 2) problems.push(`${at}: 틀이 ${lines.length}개`);
      const seen = new Set<string>();
      fitLines(qk, slot).forEach((L, li) => {
        nTpl++; nAll++;
        const full = sentenceOf(L, L.blanks.map(b => b.ex)), w = full.split(/\s+/).length; lens.push(w);
        if (L.blanks.length !== 1) problems.push(`${at} 틀 ${li + 1}: 빈칸 ${L.blanks.length}개`);
        if (typeof L.parts[0] !== 'string' || !String(L.parts[0]).trim()) problems.push(`${at} 틀 ${li + 1}: 빈칸으로 시작`);
        if (!/[.?!]$/.test(full) || / [,.?!]|  /.test(full) || /[{}|]/.test(full)) problems.push(`${at} 틀 ${li + 1}: 문장 꼴 → ${full}`);
        if (w > 18) problems.push(`${at} 틀 ${li + 1}: ${w}단어로 김 → ${full}`);
        if (HANGUL.test(full) || !HANGUL.test(L.blanks[0] ? L.blanks[0].cue : '') || !HANGUL.test(L.cat)) problems.push(`${at} 틀 ${li + 1}: 언어가 섞임`);
        if (koParts(L.ko).filter(p => typeof p !== 'string').length !== 1 || !/[.?!]$/.test(L.ko)) problems.push(`${at} 틀 ${li + 1}: 한국어 뜻 꼴 → ${L.ko}`);
        if (/[A-Za-z]{2,}/.test(L.ko.replace(OK_LATIN, ''))) problems.push(`${at} 틀 ${li + 1}: 한국어 뜻에 영어 → ${L.ko}`);
        if (seen.has(L.cat)) problems.push(`${at}: 이름이 같은 틀 둘(${L.cat})`); seen.add(L.cat);
        const norm = (t: string) => t.toLowerCase().replace(/[^a-z ]/g, '');
        if (norm(full) === norm(sh)) problems.push(`${at} 틀 ${li + 1}: 짧은 문장과 같은 말`);
      });
    });
  });
  Object.keys(FIT).forEach(k => { if (!ANSWERS[k]) problems.push(`${k}: 답안 없는 살 붙이기 틀`); });
  // AI가 돌려준 틀 다듬기 표본
  const nf = normFit({ frames: [{ label: '때', en: 'I noticed it when [ ].', cue: '언제', ex: 'I got home.', ko: '[집에 왔을] 때 알아챘어요.' }, { label: '느낌', en: 'I felt ___', cue: '기분', ex: 'cold', ko: '[추웠어요].' }, { en: '[ ] was cold.', ex: 'It' }, { en: 'No blank here.', ex: 'x' }, { en: 'I was [ ] and [ ].', ex: 'x' }, { en: 'I was [ ].', ex: '추운' }] });
  if (nf.length !== 2 || nf[0].e !== 'I noticed it when {x|언제|I got home}.' || nf[0].k !== '{집에 왔을} 때 알아챘어요.' || nf[1].e !== 'I felt {x|기분|cold}.') problems.push('AI 틀 다듬기 표본이 다름: ' + JSON.stringify(nf));
  console.log(`살 붙이기 틀(질문·칸마다): ${nAll}개, 예를 넣으면 평균 ${(lens.reduce((a, b) => a + b, 0) / lens.length).toFixed(1)}단어`);
  console.log(`④ 한국어 뜻: 문단 ${nKo}개(평균 ${Math.round(cKo / Math.max(1, nKo))}자) · 살 붙이기 틀 ${nTpl}개`);
}
// 질문마다 맞는 순서: 모든 질문에 칸 수만큼, 칸 이름이 한 질문 안에서 겹치지 않고, 안내 질문은 물음, 한글 예시는 셋씩, 시작 말과 잇는 말이 어긋나지 않는지.
{
  let nEx = 0; const kinds: Record<string, number> = {}, names = new Set<string>();
  const OK_LATIN = /\b(?:SNS|TV|CD|PT|PC)\b/g;
  seen.forEach((q, qk) => {
    const row = ASKS[qk], n = FRAMES[q.frame].steps.length;
    if (!row) { problems.push(`${qk}: 맞춤 순서 없음`); return; }
    if (row.length !== n + 1) problems.push(`${qk}: 맞춤 칸 ${row.length - 1}개인데 뼈대는 ${n}칸`);
    if (q.frame === 'exp' ? !KIND[row[0]] : row[0] !== q.frame) problems.push(`${qk}: 종류 ${row[0]}가 유형 ${q.frame}과 다름`);
    if (q.frame === 'exp') kinds[row[0]] = (kinds[row[0]] || 0) + 1;
    if (!whyOf(q)) problems.push(`${qk}: 이 순서인 까닭 없음`);
    const S = stepsOf(q);
    if (new Set(S.map(x => x.name)).size !== S.length) problems.push(`${qk}: 칸 이름이 겹침`);
    S.forEach((x, i) => {
      const at = `${qk} ${i + 1}번 칸`; names.add(x.name);
      if (row[i + 1] && row[i + 1].split('|').length !== 5) problems.push(`${at}: 항목 ${row[i + 1].split('|').length}개(기대 5개)`);
      if (!x.name || x.name.length > 14) problems.push(`${at}: 칸 이름 길이 → ${x.name}`);
      if (!/[?.)]$/.test(x.ask)) problems.push(`${at}: 안내 질문이 문장부호로 끝나지 않음 → ${x.ask}`);
      if (x.ex.length !== 3 || new Set(x.ex).size !== 3) problems.push(`${at}: 예시가 셋이 아님`);
      x.ex.forEach(e => { nEx++; if (e.length > 34) problems.push(`${at}: 예시가 김(${e.length}자) → ${e}`); if (/[A-Za-z]{2,}/.test((e + x.ask + x.name).replace(OK_LATIN, ''))) problems.push(`${at}: 예시에 영어 → ${e}`); });
      if (HANGUL.test(x.start)) problems.push(`${at}: 시작 말에 한글`);
      const J = joinsOf(q, i); if (new Set(J).size !== J.length || J.length < 2) problems.push(`${at}: 잇는 말 선택지 → ${J.join('/')}`);
    });
  });
  Object.keys(ASKS).forEach(k => { if (!seen.has(k)) problems.push(`${k}: 질문 없는 맞춤 순서`); });
  Object.keys(KIND).forEach(k => { if (KIND[k].steps.length !== 5 || KIND[k].joins.length !== 5) problems.push(`경험 종류 ${k}: 다섯 칸이 아님`); });
  if (kindOf({ frame: 'desc', qk: 'c1-mon1' }) || kindOf({ frame: 'exp' }) !== 'trouble') problems.push('경험 종류 기본값이 다름');
  const pw = [putWord('친구랑 갔어요', '친구', 'my friend'), putWord('I met 친구.', '친구', 'my friend'), putWord('없는 말', '바다', 'the sea')].join('|');
  if (pw !== 'my friend 갔어요|I met my friend.|the sea') problems.push('낱말 바꿔 넣기 표본이 다름: ' + pw);
  if (!phraseHints('회사 근처').length || phraseHints('친구').length) problems.push('비슷한 예 찾기 표본이 다름');
  console.log(`맞춤 순서: 질문 ${Object.keys(ASKS).length}개 · 칸 이름 ${names.size}가지 · 한글 예시 ${nEx}개 · 과거 경험 종류 ${Object.keys(kinds).map(k => `${KIND[k].ko} ${kinds[k]}`).join(', ')}`);
}
// 5분 퀴즈: 한국어 뜻이 짧은 문장과 1:1인지, 모든 단계의 퀴즈가 풀 수 있게 만들어지는지, 채점과 복습 간격.
{
  const U = units(); let nEx = 0, nKo = 0; const types: Record<string, number> = {};
  if (U.length !== seen.size || new Set(U.map(u => u.qk)).size !== U.length) problems.push(`퀴즈 단계 ${U.length}개(질문 ${seen.size}개)`);
  Object.keys(SHORT).forEach(qk => {
    const K = SHORT_KO[qk] || [];
    if (K.length !== SHORT[qk].length) { problems.push(`${qk}: 짧은 문장 ${SHORT[qk].length}개인데 한국어 뜻 ${K.length}개`); return; }
    if (new Set(K).size !== K.length) problems.push(`${qk}: 한국어 뜻이 겹침`);
    K.forEach((k, i) => { nKo++; if (!HANGUL.test(k) || !/[.?]$/.test(k) || k.length > 44 || /[A-Za-z]{2,}/.test(k.replace(/\bTV\b/g, ''))) problems.push(`${qk} ${i + 1}: 한국어 뜻 꼴 → ${k}`); });
  });
  Object.keys(SHORT_KO).forEach(qk => { if (!SHORT[qk]) problems.push(`${qk}: 짧은 문장 없는 한국어 뜻`); });
  const okTile = (t: string) => /^[A-Za-z0-9'$%-]+( [A-Za-z0-9'$%-]+)*$/.test(t);
  U.forEach((u, ui) => {
    const I = itemsOf(u.qk), all = I.s.concat(I.j, ...I.f);
    if (I.s.length !== u.n || I.s.length < 3) problems.push(`${u.qk}: 퀴즈 문장 ${I.s.length}개`);
    if (I.f.some(x => !x.length)) problems.push(`${u.qk}: 살 붙인 문장이 없는 칸`);
    all.forEach(it => {
      const back = itemOf(it.id); if (!back || back.en !== it.en || back.ko !== it.ko) problems.push(`${it.id}: 이름으로 다시 찾은 재료가 다름`);
      if (!speakScore(it.en, it.en).ok || !speakScore(it.en, it.en.toLowerCase().replace(/[.,?!]/g, '')).ok) problems.push(`${it.id}: 정답을 그대로 말해도 틀림`);
      const c = chunksOf(it.en), w = wordsOf(it.en);
      if (c.join(' ') !== w.join(' ') || c.length > 8 || c.some(x => x.split(' ').length > 4 || !okTile(x))) problems.push(`${it.id}: 낱말 조각 → ${c.join(' | ')}`);
    });
    I.s.forEach(a => I.s.forEach(b => { if (a !== b && speakScore(a.en, b.en).ok) problems.push(`${u.qk}: 다른 문장을 말해도 맞음 → ${a.en} / ${b.en}`); }));
    [0, 1].forEach(w => { const P = pairsOf(u.qk, w); if (P.length !== 4 || new Set(P.map(x => x[0])).size !== 4 || new Set(P.map(x => x[1].toLowerCase())).size !== 4) problems.push(`${u.qk}: 짝 맞추기 ${w + 1} → ${P.map(x => x.join('=')).join(' / ')}`); });
    for (let st = 0; st < 3; st++) for (let seed = 0; seed < 3; seed++) {
      const ses = buildSession(u.qk, st, { listen: seed !== 2, rng: rngOf(ui * 31 + st * 7 + seed) }), at = `${u.qk} ${st + 1}단계`;
      if (ses.length < 6 || ses.length > 11) problems.push(`${at}: 문제 ${ses.length}개`);
      if (st < 2 && ses[0].type !== 'pairs') problems.push(`${at}: 짝 맞추기로 시작하지 않음`);
      if (st === 2 && (ses[ses.length - 1].type !== 'whole' || ses.filter(x => x.type === 'speak').length < u.n)) problems.push(`${at}: 말하기 문제가 모자람`);
      if (seed === 2 && ses.some(x => x.type === 'lmean' || x.type === 'ltile')) problems.push(`${at}: 소리가 없는데 듣기 문제`);
      ses.forEach((ex, k) => {
        nEx++; types[ex.type] = (types[ex.type] || 0) + 1;
        const P = prepEx(ex, rngOf(ui * 131 + st * 17 + seed * 5 + k)), it = ex.item;
        if (ex.type === 'pairs') { if (!P.left || P.left.length !== 4 || P.left.some(x => (P.rightCol || []).indexOf((P.map || {})[x]) < 0)) problems.push(`${at}: 짝 문제 꼴`); return; }
        if (ex.type === 'whole') { if (!P.lines || P.lines.length !== u.n || !P.full || P.lines.some(l => !l.ko || !l.en || !l.name)) problems.push(`${at}: 이어 말하기 꼴`); return; }
        if (!it) { problems.push(`${at}: 재료 없는 문제`); return; }
        if (ex.type === 'tile' || ex.type === 'ltile') {
          const T = P.tiles || [], c = chunksOf(it.en), left = T.slice();
          const got = c.every(x => { const i = left.indexOf(x); if (i < 0) return false; left.splice(i, 1); return true; });
          if (!got || !tileOk(c, P.answer || '') || T.length > 10 || T.length < c.length + 1 || T.some(x => !okTile(x)) || tileOk(T.slice(0, c.length), P.answer || '')) problems.push(`${at}: 낱말 놓기 → ${T.join(' | ')} (${it.en})`);
          if (left.some(x => norm(it.en).split(' ').indexOf(norm(x)) >= 0)) problems.push(`${at}: 헷갈리는 낱말이 정답에 있는 말 → ${left.join(', ')} (${it.en})`);
        } else if (ex.type === 'mean' || ex.type === 'lmean') {
          const O = P.opts || []; if (O.length !== 3 || new Set(O).size !== 3 || O[P.right as number] !== it.ko) problems.push(`${at}: 뜻 고르기 보기`);
        } else if (ex.type === 'cloze') {
          const O = P.opts || [], ok = new Set(joinsOf(u, it.slot));
          if (O.length !== 3 || new Set(O).size !== 3 || O[P.right as number] !== it.conn || !it.use || !it.prev || !it.rest || O.some((o, i) => i !== P.right && ok.has(o))) problems.push(`${at}: 잇는 말 보기 → ${O.join(' / ')} (${it.conn})`);
        } else if (ex.type === 'speak') { if (!it.ko || HANGUL.test(it.en)) problems.push(`${at}: 말하기 재료`); }
      });
    }
  });
  // 채점 표본
  const sp = (t: string, x: string) => speakScore(t, x).ok;
  if (!sp('I saw a movie about a month ago.', 'i saw movie about one month ago') || !sp("I'm calling to ask about this weekend's movies.", 'I am calling to ask about this weekends movies') || sp('I prefer soccer.', 'I like soccer') || sp('It happened two years ago.', '2년 전에 happened') || sp('I went to see it alone.', '') || !sp('It happened two years ago.', 'it happened 2 years ago') || sp('I jog three times a week.', 'i jog i jog three times a week and I also swim and run and walk every day in the park with my friends')) problems.push('말하기 채점 표본이 다름');
  if (!tileOk(['I', 'saw', 'a', 'movie'], norm('I saw a movie.')) || tileOk(['I', 'a', 'saw', 'movie'], norm('I saw a movie.'))) problems.push('낱말 놓기 채점 표본이 다름');
  // 간격 복습: 틀리면 다음 날, 맞히면 3일, 7일, 14일 뒤, 그다음엔 빠짐
  const rv: RvMap = {}, id = 'c1-tue1|s0', d0 = '2026-12-22';
  rvWrong(rv, id, d0); const steps = [rv[id].d];
  let day = rv[id].d; for (let i = 0; i < 4 && rv[id]; i++) { rvRight(rv, id, day); if (rv[id]) { steps.push(rv[id].d); day = rv[id].d; } }
  if (steps.join() !== '2026-12-23,2026-12-26,2027-01-02,2027-01-16' || rv[id] || GAPS.join() !== '1,3,7,14') problems.push('복습 간격이 다름: ' + steps.join());
  rvWrong(rv, 'c1-tue1|s1', d0); rvWrong(rv, 'c1-tue1|s1', d0); rvWrong(rv, 'c1-tue1|j2', '2026-12-20'); rvWrong(rv, 'nope|s9', d0); rvWrong(rv, 'c1-tue1|f0.0', '2026-12-25');
  const due = dueOf(rv, '2026-12-23');
  if (due.map(x => x.it.id).join() !== 'c1-tue1|j2,c1-tue1|s1' || rv['c1-tue1|s1'].w !== 2 || dueOf(rv, '2026-12-20').length) problems.push('차례가 된 복습 재료가 다름: ' + due.map(x => x.it.id).join());
  const withDue = buildSession('c1-tue1', 0, { listen: true, rng: rngOf(3), due });
  if (withDue[0].type !== 'cloze' || !withDue[0].review || withDue.filter(x => x.review).length !== 2 || withDue.filter(x => x.item && x.item.id === 'c1-tue1|s1' && x.type === 'tile').length !== 1) problems.push('퀴즈 앞에 붙는 복습 문제가 다름');
  if (buildReview(due, true).map(x => x.type).join() !== 'cloze,tile' || buildReview([{ it: due[1].it, box: 1 }, { it: due[1].it, box: 2 }], true).map(x => x.type).join() !== 'ltile,speak') problems.push('복습 문제 꼴이 다름');
  // 기록 다듬기와 다음 퀴즈 고르기
  const doc = quizDoc({ u: { 'c1-tue1': 9, x: 'a', 'c1-tue2': 1 }, rv: { a: { b: 9, d: 'bad' }, 'c1-tue1|s0': { b: 9, d: '2026-12-23', w: 0 } }, days: { '2026-12-22': [2, '5', -1], nope: [1] }, goal: 7 });
  if (doc.u['c1-tue1'] !== 3 || doc.u.x || doc.rv.a || doc.rv['c1-tue1|s0'].b !== 3 || doc.days['2026-12-22'].join() !== '2,5,0' || doc.days.nope || doc.goal !== 3 || quizDoc(null).goal !== 1) problems.push('퀴즈 기록 다듬기가 다름');
  const n1 = nextUp({}, '2026-12-22'), n2 = nextUp({ 'c1-tue1': 3 }, '2026-12-22'), n3 = nextUp({ 'c1-tue1': 3, 'c1-tue2': 3 }, '2026-12-22'), full: Record<string, number> = {}; U.forEach(u => { full[u.qk] = 3; });
  const n4 = nextUp({ ...full, 's-d1': 0, 'c2-mon1': 0 }, '2026-12-22'), n5 = nextUp({ ...full, 'c2-mon1': 1 }, '2026-12-22');
  if (!n1 || n1.qk !== 'c1-tue1' || n1.stage !== 0 || !n1.today || !n2 || n2.qk !== 'c1-tue2' || !n3 || n3.qk !== 'c1-mon1' || n3.today || !n4 || n4.qk !== 's-d1' || !n5 || n5.qk !== 'c2-mon1' || n5.stage !== 1 || nextUp(full, '2026-12-22') || stagesDone(full) !== U.length * 3) problems.push('다음 퀴즈 고르기가 다름');
  // 학습법(퀴즈 길): 단계마다 그 질문이 나오는 레슨 날짜, 풀 차례, 실전 답하기까지의 다음 걸음, 하루 목표, 주간 집계, 고비 축하
  U.forEach(u => { const q = plan(u.k).qs.find((x: any) => x.qk === u.qk); if (!q || q.text !== u.text) problems.push(`${u.qk}: 실전 답하기에 쓸 질문을 ${u.k} 레슨에서 찾지 못함`); });
  // 학습 길에서 직접 고른 질문: 끝까지 이어서, 그다음 같은 묶음을 한 바퀴, 묶음을 다 하면 원래 차례
  const base = U.filter(u => u.sec === 0).map(u => u.qk), no = () => false, allBase: Record<string, number> = {}; base.forEach(q => { allBase[q] = 3; });
  const P = (u: Record<string, number>, sp: (qk: string) => boolean, from: string) => { const r = nextStep(u, sp, '2026-12-22', from); return r ? r.qk + ':' + r.stage : ''; }, last = base[base.length - 1];
  if (P({ [base[0]]: 1 }, no, base[0]) !== base[0] + ':1' || P({ [base[0]]: 3 }, no, base[0]) !== base[0] + ':' + SPEAK_STAGE || P({ [base[0]]: 3 }, q => q === base[0], base[0]) !== base[1] + ':0' || P({ [last]: 3 }, q => q === last, last) !== base[0] + ':0' || P(allBase, q => base.indexOf(q) >= 0, base[0]) !== 'c1-tue1:0' || P({}, no, '없는 질문') !== 'c1-tue1:0') problems.push('직접 고른 질문 뒤의 차례가 다름');
  U.forEach(u => { const o = orderOf('2026-12-22', u.qk); if (o.length !== U.length || new Set(o.map(x => x.u.qk)).size !== U.length || o[0].u !== u) problems.push(`${u.qk}: 고른 뒤의 차례에 빠지거나 겹친 질문이 있음`); });
  const O = orderOf('2026-12-22');
  if (O.length !== U.length || new Set(O.map(o => o.u.qk)).size !== U.length || O[0].u.qk !== 'c1-tue1' || O[1].u.qk !== 'c1-tue2' || !O[1].today || O[2].today || O[2].u.qk !== 'c1-mon1') problems.push('퀴즈를 푸는 차례가 다름');
  ['2026-12-18', '2026-12-22', '2026-12-27', '2027-01-13', '2027-03-02'].forEach(day => { [{}, { 'c1-tue1': 3 }, full, { ...full, 'c3-a1': 2 }].forEach((u: any) => { const a = nextUp(u, day), o = orderOf(day).find(x => (u[x.u.qk] || 0) < 3); if ((a ? a.qk + a.stage + a.today : '') !== (o ? o.u.qk + (u[o.u.qk] || 0) + o.today : '')) problems.push(`${day}: 다음 퀴즈와 푸는 차례가 어긋남`); }); });
  const none = () => false, all = () => true, only = (...qs: string[]) => (qk: string) => qs.indexOf(qk) >= 0;
  const s1 = nextStep({}, none, '2026-12-22'), s2 = nextStep({ 'c1-tue1': 3 }, none, '2026-12-22'), s3 = nextStep({ 'c1-tue1': 3 }, only('c1-tue1'), '2026-12-22'), s4 = nextStep({ 'c1-tue1': 2 }, only('c1-tue1'), '2026-12-22'), s5 = nextStep(full, only(...U.map(u => u.qk).filter(q => q !== 'c5-b2')), '2026-12-22');
  if (!s1 || s1.qk !== 'c1-tue1' || s1.stage !== 0 || !s2 || s2.qk !== 'c1-tue1' || s2.stage !== SPEAK_STAGE || !s2.today || !s3 || s3.qk !== 'c1-tue2' || s3.stage !== 0 || !s4 || s4.qk !== 'c1-tue1' || s4.stage !== 2 || !s5 || s5.qk !== 'c5-b2' || s5.stage !== SPEAK_STAGE || s5.today || nextStep(full, all, '2026-12-22') || !nextStep(full, none, '2026-12-22')) problems.push('퀴즈 길의 다음 걸음이 다름');
  if (stepsDone({}, none) !== 0 || stepsDone(full, all) !== U.length * 4 || stepsDone({ 'c1-tue1': 2 }, only('c1-tue1', 'c1-tue2')) !== 4) problems.push('퀴즈 길에서 끝낸 걸음 수가 다름');
  if (quizDoc(null).goalQ !== 4 || quizDoc({ goalQ: 8 }).goalQ !== 8 || quizDoc({ goalQ: 6 }).goalQ !== 4 || quizDoc({ goalQ: '2' }).goalQ !== 2 || GOALS_Q.join() !== '2,4,8' || doc.goalQ !== 4) problems.push('퀴즈 길의 하루 목표 다듬기가 다름');
  const W = weekOf({ '2026-12-21': [1, 7, 9], '2026-12-22': [3, 20, 27], '2026-12-27': [1, 5, 8], '2026-12-28': [9, 9, 9] }, '2026-12-24');
  if (W.length !== 7 || W[0].k !== '2026-12-21' || W[6].k !== '2026-12-27' || W.map(x => x.right).join() !== '7,20,0,0,0,0,5' || W[1].n !== 3 || weekOf({}, '2026-12-27')[0].k !== '2026-12-21' || weekOf({}, '2026-12-28')[0].k !== '2026-12-28') problems.push('이번 주 집계가 다름');
  const sec1 = U.filter(u => u.sec === 1), sec1u: Record<string, number> = {}; sec1.forEach(u => { sec1u[u.qk] = 3; });
  const m1 = milestones({ streak0: 2, streak1: 3, u0: {}, u1: { 'c1-tue1': 3 }, qk: 'c1-tue1' }), m2 = milestones({ streak0: 3, streak1: 3, u0: { 'c1-tue1': 3 }, u1: { 'c1-tue1': 3, 'c1-tue2': 2 }, qk: 'c1-tue2' });
  const m3 = milestones({ streak0: 4, streak1: 5, u0: { ...sec1u, 'c1-b2': 2 }, u1: sec1u, qk: 'c1-b2' }), m4 = milestones({ streak0: 6, streak1: 7, u0: { ...full, 'c8-b2': 2 }, u1: full, qk: 'c8-b2' }), m5 = milestones({ streak0: 0, streak1: 1, u0: full, u1: full, qk: null });
  if (m1.join('|') !== '연속 3일째예요|첫 질문의 퀴즈 세 번을 모두 끝냈어요' || m2.length || m3.join('|') !== '1주차 · 영화 보기 묶음의 퀴즈를 모두 끝냈어요' || m4.join('|') !== '연속 7일째예요|모든 질문의 퀴즈를 끝냈어요|' + secName(8) + ' 묶음의 퀴즈를 모두 끝냈어요' || m5.length) problems.push(`고비 축하가 다름: ${[m1, m2, m3, m4, m5].map(x => x.join('|')).join(' / ')}`);
  // 훈련 길: 시간 틀 표지, 현재형으로 미끄러진 곳, 흔한 말, 고칠 것 고르기, 시간 틀 바꾸기 문항, 돌발 꼬리 질문
  {
    const S1 = "It was about a month ago. I went to see a movie alone. The story was good and the music was good. Then I go to a cafe and we eat cake. If I take a break, I feel better. These days, I usually go there every week.";
    const tf = timeFrames(S1), sl = slipsIn(S1), tf2 = timeFrames("Next time, I'm going to book early and I will check the time. I'd like to go again.");
    if (tf.past.n < 3 || tf.past.words.indexOf('went') < 0 || tf.future.n !== 0 || tf.present.words.indexOf('these days') < 0 || tf2.future.n !== 4 || tf2.present.n !== 0 || timeFrames("I am tired and excited.").past.n !== 0 || timeFrames("I used to walk.").past.n !== 1) problems.push(`훈련: 시간 틀 표지 세기가 다름 ${JSON.stringify([tf, tf2])}`);
    if (sl.map(x => `${x.said}>${x.fix}`).join() !== 'I go>went,we eat>ate' || slipsIn("She goes there. He went home.").map(x => x.fix).join() !== 'went' || slipsIn("Now I go there every day.").length) problems.push(`훈련: 현재형으로 미끄러진 곳 찾기가 다름 ${JSON.stringify(sl)}`);
    const gi = genericIn("It was good, really good. A lot of things were good and a lot  of people came.");
    if (gi[0].w !== 'good' || gi[0].n !== 3 || !gi[0].flag || gi.find(x => x.w === 'a lot of')!.n !== 2 || gi.find(x => x.w === 'really')!.flag || genericIn("I felt relaxed.").length) problems.push('훈련: 흔한 말 찾기가 다름');
    const a1 = audit(S1, 'exp', 80), a2 = audit("First of all, I went there. Then I ate lunch because I was hungry. After that, I got home and I felt tired. " + "It was a long day. ".repeat(12), 'exp', 80), a3 = audit("These days, I usually go there. But it is small.", 'routine', 80);
    if (a1.pick !== 'time' || a1.time.ok || a1.vocab.ok || a2.time.ok !== true || a2.para.ok !== true || a2.pick !== 'para' || !a2.allOk || a3.pick !== 'para' || !a3.time.ok || a3.para.ok || needOf('compare').join() !== 'past,present' || needOf('rp12').join() !== 'present') problems.push(`훈련: 고칠 것 고르기가 다름 ${[a1.pick, a2.pick, a3.pick, a2.time.ok, a2.para.ok, a2.vocab.ok].join()}`);
    // 추천 답변은 시간 틀 기준을 모두 넘어야 합니다(멀쩡한 답을 틀렸다고 하지 않는지).
    U.forEach(u => { const A = audit(plainAnswer(u.qk, 0), u.frame, 80); if (!A.time.ok) problems.push(`훈련: ${u.qk} 추천 답변이 시간 틀 점검에 걸림(${A.time.slips.map(x => x.said).join('/')})`); });
    const vocabFlag = U.filter(u => !audit(plainAnswer(u.qk, 0), u.frame, 80).vocab.ok).length;
    if (vocabFlag > 10) problems.push(`훈련: 추천 답변 ${vocabFlag}개가 흔한 말 점검에 걸림`);
    Array.from(new Set(U.map(u => u.frame))).forEach(f => {
      const SH = shiftsOf(f), need = needOf(f);
      if (SH.length !== 2 || SH[0].to === SH[1].to || !SH.some(x => need.indexOf(x.to) < 0)) problems.push(`훈련: ${f} 시간 틀 바꾸기 문항이 맞지 않음`);
      SH.forEach(x => { if (!x.ko || x.start.length < 2) problems.push(`훈련: ${f} 시간 틀 바꾸기 문항에 안내나 시작하는 말이 모자람`); x.start.forEach(st => { if (timeFrames(st)[x.to].n < 1) problems.push(`훈련: ${f}의 시작하는 말 "${st}"에 ${x.to} 표지가 없음`); }); if (!shiftCheck(x.start.join(' ') + ' and it was fine for me.', x.to).ok) problems.push(`훈련: ${f}의 시작하는 말로 말해도 통과하지 못함(${x.to})`); });
    });
    let nFollow = 0;
    for (let w = 0; w < 8; w++) {
      const seen = new Set<string>();
      for (let i = 0; i < 7; i++) {
        const day = addDays(START, w * 7 + i), pl = plan(day), f = followOf(day);
        if (pl.kind !== 'lesson') { if (f) problems.push(`훈련: ${day}는 레슨 날이 아닌데 꼬리 질문이 있음`); continue; }
        if (!f || pl.qs.some((q: any) => q.qk === f.qk) || ['rp12', 'compare', 'issue', 'versus'].indexOf(f.frame) < 0 || !plan(f.k).qs.some((q: any) => q.qk === f.qk)) { problems.push(`훈련: ${day}의 꼬리 질문이 맞지 않음`); continue; }
        seen.add(f.qk); nFollow++;
      }
      if (seen.size < 3) problems.push(`훈련: ${w + 1}주차 꼬리 질문이 ${seen.size}가지뿐`);
    }
    Object.keys(GENERIC).forEach(w => { const G = GENERIC[w]; if (G.alts.length < 4 || G.alts.some(a => !a[0] || !a[1] || !!GENERIC[a[0]])) problems.push(`훈련: ${w}의 바꿔 쓸 말이 모자라거나 흔한 말과 겹침`); });
    if (DRILLS.length !== 7 || BASIS.length !== 5 || AIMS.some(a => !AIM_FIX[a] || !AIM_NAME[a]) || AROUND.length < 3 || EXAM_NOTES.official.length < 4 || EXAM_NOTES.lore.length < 2 || EXAM_NOTES.outside.length < 3 || wpmOf(120, 60) !== 120 || wpmOf(10, 4) !== 0) problems.push('훈련: 안내 문구나 눈금이 맞지 않음');
    console.log(`훈련 길: 추천 답변 ${U.length}개가 시간 틀 점검 통과(흔한 말 표시 ${vocabFlag}개) · 꼬리 질문 ${nFollow}일 · 흔한 말 ${Object.keys(GENERIC).length}개`);
  }
  console.log(`퀴즈: 단계 ${U.length}개 · 한국어 뜻 ${nKo}개 · 만들어 본 문제 ${nEx}개(${Object.keys(types).map(k => `${k} ${types[k]}`).join(', ')})`);
}
if (process.argv.includes('--review')) {
  console.log('\n===== 대체 표현이 들어간 문장 표본(뒤따르는 말이 다른 경우별) =====');
  Object.keys(samples).sort().forEach(k => { let n = 0; samples[k].forEach(sen => { if (n++ < 4) console.log(`· [${k}] ${sen}`); }); });
  console.log('\n===== 바뀐 질문 문장 표본 =====');
  qSamples.forEach(s => console.log('· ' + s));
}
if (problems.length) { console.log('\n문제 ' + problems.length + '건\n' + problems.slice(0, 60).join('\n')); process.exit(1); }
{
  // 담아 둔 목소리: 문장 나누기, 곱은따옴표 맞추기, 열쇠 겹침, 녹음이 없으면 기기 목소리로 넘기기
  const same = (a: any, b: any, m: string) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error('목소리: ' + m + ' ' + JSON.stringify(a)); };
  same(partsOf('I didn’t  know. "Really?" she said! used to'), ["I didn't know.", '"Really?"', 'she said!', 'used to'], '문장 나누기'); same(partsOf('한글만 …'), [], '영어 없는 글'); same(clipsOf('Nobody recorded this.'), null, '녹음 없는 문장');
  const by: Record<string, string> = {}; let n = 0;
  for (const u of units()) for (let r = 0; r < 4; r++) for (const s of [...partsOf(u.text), ...sentencesOf(u.qk, r).flatMap(partsOf), ...itemsOf(u.qk).s.concat(itemsOf(u.qk).j, ...itemsOf(u.qk).f).flatMap(x => partsOf(x.en))]) { const k = keyOf(s); if (by[k] && by[k] !== s) throw new Error('목소리: 열쇠가 겹침 ' + s + ' / ' + by[k]); if (!by[k]) { by[k] = s; n++; } }
  same(new Set(REC.map(r => r.id)).size, 5, '목소리 다섯'); console.log(`담아 둔 목소리: 목소리 ${REC.length}개 · 문장 ${n}개의 열쇠가 겹치지 않음`);
}
console.log('검증 통과');
