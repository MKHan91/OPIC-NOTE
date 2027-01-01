// 훈련 길: AL 채점 기준에서 IH 답변이 무너지는 곳(시간 틀, 문단, 어휘)과 돌발 상황, 외운 티를 하나씩 겨냥한 하루 훈련의 규칙.
// 화면과 저장은 main.ts가 맡고, 여기에는 화면 없이 돌릴 수 있는 계산과 직접 쓴 안내 문구만 둡니다(검사 스크립트도 이 파일을 그대로 씁니다).
// 근거: ACTFL Proficiency Guidelines 2024(말하기), ACTFL OPIc Familiarization Guide 2024, ACTFL이 IH 수험자에게 주는 피드백 문서,
// 그리고 말하기 연구(말하기 전 계획, 과제 반복과 4/3/2, 섀도잉, 덩어리 표현, 자기 말 점검, 소통 전략 훈련). docs/DETAILS.md에 출처를 적어 두었습니다.
import { plan } from './curriculum';
import { addDays, dowOf, wc } from './util';
import { connectorsIn } from './answers';

/* ---------- 시간 틀: 과거·현재·미래의 표지를 셉니다 ---------- */
export type Tf = 'past' | 'present' | 'future';
export const TF_NAME: Record<Tf, string> = { past: '과거', present: '현재', future: '미래' };
/** 과거형이 따로 있는 동사(현재형 → 과거형). 과거 이야기에서 현재형으로 미끄러진 곳을 찾는 데도 씁니다. */
const IRR: [string, string][] = [['go', 'went'], ['come', 'came'], ['see', 'saw'], ['eat', 'ate'], ['drink', 'drank'], ['take', 'took'], ['get', 'got'], ['make', 'made'], ['buy', 'bought'], ['meet', 'met'], ['find', 'found'], ['leave', 'left'], ['tell', 'told'], ['say', 'said'], ['give', 'gave'], ['run', 'ran'], ['spend', 'spent'], ['sit', 'sat'], ['stand', 'stood'], ['drive', 'drove'], ['fly', 'flew'], ['lose', 'lost'], ['pay', 'paid'], ['wear', 'wore'], ['write', 'wrote'], ['bring', 'brought'], ['catch', 'caught'], ['fall', 'fell'], ['forget', 'forgot'], ['hear', 'heard'], ['keep', 'kept'], ['sleep', 'slept'], ['speak', 'spoke'], ['win', 'won'], ['begin', 'began'], ['break', 'broke'], ['build', 'built'], ['choose', 'chose'], ['hold', 'held'], ['send', 'sent'], ['sell', 'sold'], ['teach', 'taught'], ['ride', 'rode'], ['swim', 'swam'], ['wake', 'woke'], ['become', 'became'], ['grow', 'grew'], ['sing', 'sang'], ['throw', 'threw']];
const PAST_OF: Record<string, string> = {}; IRR.forEach(([a, b]) => { PAST_OF[a] = b; });
/** 3인칭 현재형(goes, flies …)도 현재형으로 봅니다. */
const third = (v: string) => /(s|sh|ch|x|o)$/.test(v) ? v + 'es' : /[^aeiou]y$/.test(v) ? v.slice(0, -1) + 'ies' : v + 's';
const BASE_OF: Record<string, string> = {}; IRR.forEach(([a]) => { BASE_OF[a] = a; BASE_OF[third(a)] = a; });
const PAST_WORDS = new Set<string>([...IRR.map(x => x[1]), 'was', 'were', 'had', 'did', 'felt', 'thought', 'knew', 'could', "didn't", "wasn't", "weren't", "couldn't", 'ended', 'happened']);
/** -ed로 끝나지만 과거형이 아닌 말(형용사, 명사 등) */
const ED_NOT = new Set('need bed red hundred indeed feed speed seed weed shed bleed breed proceed succeed exceed tired excited interested bored scared surprised relaxed crowded worried embarrassed married supposed pleased satisfied disappointed shocked amazed confused stressed exhausted frustrated annoyed depressed thrilled delighted frightened terrified impressed limited advanced complicated detailed experienced talented related located beloved used'.split(' '));
const FUTURE_RE = /\b(will|won't|i'll|we'll|he'll|she'll|they'll|it'll|you'll|gonna)\b|\b(?:am|is|are|i'm|we're|they're|he's|she's|it's) going to\b|\b(?:plan|planning|hope|hoping|intend) to\b|\b(?:would|i'd|we'd) like to\b|\b(?:next|this coming) (?:time|week|weekend|month|year|summer|winter|vacation)\b|\bin the future\b|\bsomeday\b/g;
const PRESENT_RE = /\b(usually|normally|always|often|sometimes|these days|nowadays|whenever|every (?:day|morning|evening|night|week|weekend|month|year|time)|(?:once|twice) a (?:day|week|month|year))\b|\b(am|is|are|isn't|aren't|do|does|don't|doesn't|i'm|it's|there's|that's|he's|she's|we're|they're|you're)\b/g;
/** 주어 바로 뒤에 온 현재형 동사(I go, we usually meet, she works)도 현재의 표지로 셉니다. */
const REG_PRES = 'work live like love enjoy watch play use listen walk start visit talk need want look stay cook clean study exercise jog try prefer help call check plan travel shop relax compare order book tend'.split(' ');
const PRES_VERB = new Set<string>([...Object.keys(BASE_OF), ...REG_PRES, ...REG_PRES.map(third)]);
const SUBJ_RE = /\b(i|we|they|you|he|she|it|people)\s+(?:(?:usually|often|always|sometimes|also|just|really|normally)\s+)?([a-z]+)\b/g;
const clean = (t: any) => String(t || '').toLowerCase().replace(/[’‘`]/g, "'");
const uniq = (a: string[], n = 6) => Array.from(new Set(a)).slice(0, n);
export interface TfCount { n: number; words: string[] }
/** 글에서 과거·현재·미래의 표지를 찾습니다. 기계가 찾는 것이라 대략의 눈금입니다. */
export function timeFrames(text: any): Record<Tf, TfCount> {
  const t = clean(text), past: string[] = [], present: string[] = [], future: string[] = [];
  (t.match(/\bused to\b/g) || []).forEach(x => past.push(x));
  (t.match(/[a-z']+/g) || []).forEach(w => { if (PAST_WORDS.has(w) || (/^[a-z]{2,}ed$/.test(w) && !ED_NOT.has(w))) past.push(w); });
  const fut = t.match(FUTURE_RE) || [];
  fut.forEach(x => future.push(x));
  (t.match(PRESENT_RE) || []).forEach(x => present.push(x));
  { const re = new RegExp(SUBJ_RE.source, 'g'); let m: RegExpExecArray | null; while ((m = re.exec(t))) if (PRES_VERB.has(m[2])) present.push(`${m[1] === 'i' ? 'I' : m[1]} ${m[2]}`); }
  // "I'm going to"의 I'm은 미래로만 칩니다.
  const pres = present.slice();
  fut.filter(x => / going to$/.test(x)).forEach(x => { const i = pres.indexOf(x.split(' ')[0]); if (i >= 0) pres.splice(i, 1); });
  return { past: { n: past.length, words: uniq(past) }, present: { n: pres.length, words: uniq(pres) }, future: { n: future.length, words: uniq(future) } };
}
/** 답변 유형마다 꼭 들어가야 하는 시간 틀 */
export function needOf(frame: string): Tf[] { return frame === 'exp' ? ['past'] : frame === 'compare' ? ['past', 'present'] : ['present']; }
const HABIT_RE = /\b(usually|normally|always|often|sometimes|these days|nowadays|whenever|every|still|now)\b/;
/**
 * 과거 이야기에서 현재형으로 미끄러진 것으로 보이는 곳: 'I go', 'we eat'처럼 주어 바로 뒤에 온 현재형.
 * 요즘 습관을 말하는 문장(usually, these days …)과 조건절(if I take …)은 빼고, 생각을 말하는 동사(think, feel …)는 처음부터 보지 않습니다.
 */
export function slipsIn(text: any): { said: string; fix: string }[] {
  const out: { said: string; fix: string }[] = [], seen = new Set<string>();
  clean(text).split(/[.!?\n]+/).forEach(s => {
    if (HABIT_RE.test(s)) return;
    const re = /\b(i|we|he|she|they|it)\s+([a-z]+)\b/g; let m: RegExpExecArray | null;
    while ((m = re.exec(s))) { const base = BASE_OF[m[2]]; if (!base || /\b(if|whenever|every time)\s+$/.test(s.slice(0, m.index))) continue; const said = `${m[1] === 'i' ? 'I' : m[1]} ${m[2]}`; if (!seen.has(said)) { seen.add(said); out.push({ said, fix: PAST_OF[base] }); } }
  });
  return out.slice(0, 6);
}

/* ---------- 어휘: 자주 되풀이하는 흔한 말과, 바꿔 쓸 또렷한 말(직접 고른 낱말) ---------- */
export interface Generic { ko: string; min: number; alts: [string, string][] }
export const GENERIC: Record<string, Generic> = {
  good: { ko: '좋은', min: 2, alts: [['relaxing', '편안한'], ['convenient', '편리한'], ['impressive', '인상적인'], ['affordable', '값이 알맞은'], ['reliable', '믿을 만한'], ['helpful', '도움이 되는']] },
  nice: { ko: '좋은, 멋진', min: 2, alts: [['cozy', '아늑한'], ['friendly', '친절한'], ['peaceful', '평화로운'], ['pleasant', '기분 좋은'], ['spacious', '널찍한'], ['neat', '깔끔한']] },
  fun: { ko: '재미있는', min: 2, alts: [['exciting', '신나는'], ['entertaining', '즐거움을 주는'], ['refreshing', '기분 전환이 되는'], ['thrilling', '짜릿한'], ['enjoyable', '즐거운']] },
  interesting: { ko: '흥미로운', min: 2, alts: [['fascinating', '마음을 사로잡는'], ['eye-opening', '눈이 뜨이는'], ['unusual', '색다른'], ['memorable', '기억에 남는'], ['thought-provoking', '생각하게 하는']] },
  bad: { ko: '나쁜', min: 2, alts: [['disappointing', '실망스러운'], ['frustrating', '답답한'], ['stressful', '스트레스가 되는'], ['inconvenient', '불편한'], ['unpleasant', '불쾌한'], ['awful', '끔찍한']] },
  big: { ko: '큰', min: 2, alts: [['huge', '아주 큰'], ['spacious', '널찍한'], ['massive', '거대한'], ['enormous', '엄청나게 큰']] },
  very: { ko: '아주', min: 3, alts: [['extremely', '몹시'], ['incredibly', '믿기 어려울 만큼'], ['absolutely', '완전히'], ['exhausted', 'very tired 대신'], ['packed', 'very crowded 대신'], ['thrilled', 'very happy 대신']] },
  really: { ko: '정말', min: 3, alts: [['truly', '참으로'], ['definitely', '분명히'], ['honestly', '솔직히'], ['quite', '꽤'], ['pretty', '꽤(구어)']] },
  'a lot of': { ko: '많은', min: 2, alts: [['plenty of', '넉넉한'], ['a wide range of', '폭넓은'], ['quite a few', '꽤 여러'], ['countless', '셀 수 없이 많은'], ['tons of', '엄청 많은(구어)']] },
  things: { ko: '것들', min: 2, alts: [['activities', '활동'], ['features', '특징'], ['facilities', '시설'], ['options', '선택지'], ['details', '세부 사항']] },
};
/** 글에서 흔한 말을 찾아 많이 쓴 순서로. flag: 바꿔 보라고 권할 만큼 되풀이했는지 */
export function genericIn(text: any): { w: string; n: number; flag: boolean }[] {
  const t = clean(text);
  return Object.keys(GENERIC).map(w => { const n = (t.match(new RegExp('\\b' + w.replace(/ /g, '\\s+') + '\\b', 'g')) || []).length; return { w, n, flag: n >= GENERIC[w].min }; }).filter(x => x.n > 0).sort((a, b) => b.n - a.n || (a.w < b.w ? -1 : 1));
}

/* ---------- 내 답 점검: IH가 무너지는 세 곳 ---------- */
export type Aim = 'time' | 'para' | 'vocab';
export const AIMS: Aim[] = ['time', 'para', 'vocab'];
export const AIM_NAME: Record<Aim, string> = { time: '시간 틀', para: '문단', vocab: '어휘' };
/** 다시 말할 때 고칠 것(한 번에 하나만) */
export const AIM_FIX: Record<Aim, string> = {
  time: '이야기의 시간 틀을 끝까지 지키세요. 과거 일은 마지막 문장까지 과거형으로 말하고, 표시된 말이 있으면 고쳐 말합니다.',
  para: '문장을 나열하지 말고 이으세요. 칸이 바뀔 때마다 잇는 말을 넣고, 짧은 문장 둘은 because, so, when으로 붙입니다.',
  vocab: '되풀이한 흔한 말을 또렷한 말로 바꾸세요. 아래 낱말 중 두 개를 골라 넣어 말합니다.',
};
export interface Audit {
  time: { need: Tf[]; got: Record<Tf, TfCount>; slips: { said: string; fix: string }[]; ok: boolean };
  para: { words: number; conn: string[]; target: number; ok: boolean };
  vocab: { hits: { w: string; n: number; flag: boolean }[]; ok: boolean };
  pick: Aim; allOk: boolean;
}
/** frame: 답변 유형, target: 목표 단어 수 */
export function audit(text: any, frame: string, target: number): Audit {
  const got = timeFrames(text), need = needOf(frame), slips = frame === 'exp' ? slipsIn(text) : [];
  const timeOk = need.every(f => got[f].n >= (f === 'past' && need.length === 1 ? 4 : 2)) && slips.length === 0;
  const words = wc(text), conn = connectorsIn(String(text || '')), paraOk = conn.length >= 3 && words >= Math.round(target * 0.8);
  const hits = genericIn(text), vocabOk = !hits.some(h => h.flag);
  const pick: Aim = !timeOk ? 'time' : !paraOk ? 'para' : !vocabOk ? 'vocab' : 'para';
  return { time: { need, got, slips, ok: timeOk }, para: { words, conn, target, ok: paraOk }, vocab: { hits, ok: vocabOk }, pick, allOk: timeOk && paraOk && vocabOk };
}
/** 분당 단어 수(5초보다 짧으면 재지 않습니다) */
export const wpmOf = (words: number, secs: number) => secs >= 5 ? Math.round(words / secs * 60) : 0;

/* ---------- 시간 틀 바꿔 말하기: 같은 이야기를 다른 시간 틀로 30초씩 ---------- */
export interface Shift { to: Tf; ko: string; start: string[] }
const SHIFT: Record<string, Shift[]> = {
  exp: [
    { to: 'present', ko: '요즘은 어떻게 하나요? 지금의 습관으로 말해 보세요.', start: ['These days, I usually …', 'Now, I tend to …'] },
    { to: 'future', ko: '다음에 같은 일이 생기면 어떻게 할 건가요?', start: ["Next time, I'm going to …", 'If it happens again, I will …'] },
  ],
  desc: [
    { to: 'past', ko: '예전에는 어땠나요? 처음 봤을 때나 몇 해 전의 모습을 말해 보세요.', start: ['A few years ago, it was …', 'When I first saw it, it had …'] },
    { to: 'future', ko: '앞으로 어떻게 바꾸거나 할 계획인가요?', start: ["In the future, I'd like to …", "I'm planning to …"] },
  ],
  routine: [
    { to: 'past', ko: '예전에는 어떻게 했나요? 지금과 달랐던 때를 말해 보세요.', start: ['I used to …, but …', 'Back then, I usually went …'] },
    { to: 'future', ko: '이번 주말이나 다음 달에는 어떻게 할 건가요?', start: ["This weekend, I'm going to …", 'Next month, I will …'] },
  ],
  compare: [
    { to: 'past', ko: '그렇게 바뀐 계기가 된 일 하나를 과거형으로 말해 보세요.', start: ['One day, I realized …', 'It all changed when …'] },
    { to: 'future', ko: '앞으로는 어떻게 될 것 같나요?', start: ['In the future, I think it will …', "Ten years from now, people will …"] },
  ],
  issue: [
    { to: 'past', ko: '이 문제가 예전에는 어땠나요?', start: ['In the past, people used to …', 'When I was a child, it was …'] },
    { to: 'future', ko: '앞으로 어떻게 될 것 같나요? 무엇을 해야 할까요?', start: ['I think it will …', "If nothing changes, we'll …"] },
  ],
  rp11: [
    { to: 'past', ko: '전에 비슷한 것을 알아본 적이 있나요? 그때 일을 말해 보세요.', start: ['Last time, I called and asked …', 'A while ago, I had to …'] },
    { to: 'future', ko: '답을 듣고 나서 무엇을 할 건가요?', start: ["After this call, I'm going to …", "Then I'll …"] },
  ],
  rp12: [
    { to: 'past', ko: '방금 있었던 일을 친구에게 과거형으로 전해 보세요.', start: ['So what happened was …', 'I called them and explained …'] },
    { to: 'future', ko: '다음에는 같은 문제를 막으려고 어떻게 할 건가요?', start: ["Next time, I'll make sure to …", "From now on, I'm going to …"] },
  ],
  intro: [
    { to: 'past', ko: '지금 하는 일을 어떻게 시작했나요?', start: ['I started … about … years ago.', 'At first, I was …'] },
    { to: 'future', ko: '앞으로의 계획을 말해 보세요.', start: ["In a few years, I'd like to …", "I'm planning to …"] },
  ],
};
SHIFT.versus = SHIFT.compare;
export const shiftsOf = (frame: string): Shift[] => SHIFT[frame] || SHIFT.exp;
/** 바꿔 말한 답에 그 시간 틀의 표지가 둘 이상 있는지 */
export function shiftCheck(text: any, to: Tf): { ok: boolean; n: number; words: string[] } { const g = timeFrames(text)[to]; return { ok: g.n >= 2 && wc(text) >= 8, n: g.n, words: g.words }; }

/* ---------- 돌발 꼬리 질문: 그 주의 문제 해결·비교·이슈 질문 가운데 오늘 하지 않는 것 하나 ---------- */
const HARD = ['rp12', 'compare', 'issue', 'versus'];
export const HARD_NAME: Record<string, string> = { rp12: '문제 해결', compare: '비교·변화', issue: '이슈', versus: '비교' };
/** 요일마다 돌아가며 고릅니다. k: 그 질문이 나오는 레슨 날짜 */
export function followOf(day: string): { qk: string; k: string; frame: string } | null {
  const pl = plan(day); if (pl.kind !== 'lesson') return null;
  const idx = (dowOf(day) + 6) % 7, mon = addDays(day, -idx), mine = new Set<string>(pl.qs.map((q: any) => q.qk)), list: { qk: string; k: string; frame: string }[] = [];
  for (let i = 0; i < 7; i++) { const k = addDays(mon, i), p = plan(k); if (p.kind !== 'lesson') continue; p.qs.forEach((q: any) => { if (HARD.indexOf(q.frame) >= 0 && !mine.has(q.qk) && !list.some(x => x.qk === q.qk)) list.push({ qk: q.qk, k, frame: q.frame }); }); }
  return list.length ? list[idx % list.length] : null;
}

/* ---------- 안내 문구: 겨냥하는 기준과 그 근거 ---------- */
export const TRAIN_MIN = 25;
/** 하루 훈련의 순서(안내와 결과 화면에 씁니다) */
export const DRILLS: { k: string; name: string; aim: string; how: string }[] = [
  { k: 'again', name: '어제 답 다시 말하기', aim: '즉흥', how: '어제의 질문에 메모만 보고 1분. 외운 글이 아니라 그 자리에서 만든 말로.' },
  { k: 'shadow', name: '듣고 따라 말하기', aim: '어휘·유창성', how: '추천 답변을 문장마다 듣고 따라 하며 덩어리 표현과 리듬을 익힙니다.' },
  { k: 'speak', name: '1분 계획하고 말하기', aim: '문단', how: '질문을 시험처럼 듣고, 뼈대 칸에 키워드만 적은 뒤 문단 길이로 말합니다.' },
  { k: 'audit', name: '무너진 곳 찾기', aim: '시간 틀·문단·어휘', how: '내 답에서 시간 틀, 이어 말하기, 되풀이한 말을 찾아 고칠 것 하나를 고릅니다.' },
  { k: 'redo', name: '고쳐서 다시, 줄여서 다시', aim: '정확성·유창성', how: '같은 답을 두 번 더. 한 번은 고치는 데, 한 번은 더 짧은 시간에 말하는 데 집중합니다.' },
  { k: 'shift', name: '시간 틀 바꿔 말하기', aim: '시간 틀', how: '같은 이야기를 다른 시간 틀(과거·현재·미래)로 30초씩 말합니다.' },
  { k: 'follow', name: '돌발 꼬리 질문', aim: '돌발', how: '문제 해결·비교·이슈 질문 하나에 준비 없이 답하고 추천 답변과 견줍니다.' },
];
/** 기준마다: 무엇이 무너지는지, 어느 훈련이 겨냥하는지, 무엇을 근거로 했는지 */
export const BASIS: { aim: string; why: string; drill: string; src: string }[] = [
  { aim: '시간 틀', why: 'IH 답변은 서술과 묘사를 알맞은 시간 틀로 끝까지 이어 가지 못할 때 무너집니다. AL은 과거·현재·미래를 일관되게 다룹니다.', drill: '무너진 곳 찾기, 시간 틀 바꿔 말하기', src: 'ACTFL 말하기 지침 2024 · ACTFL의 IH 피드백(과거 시제 집중 연습, 처음부터 끝까지 이야기하기)' },
  { aim: '문단', why: 'Advanced는 문장을 이어 문단 길이로 말하는 수준입니다. 틀리지 않으려고 말을 줄이면 오히려 문단에 닿지 못합니다.', drill: '1분 계획하고 말하기, 고쳐서 다시·줄여서 다시', src: '말하기 전 계획 연구 종합(Suzuki 2017) · 과제 반복과 4/3/2(Nation 1989, De Jong & Perfetti 2011, Lambert 외 2017, Boers 2014)' },
  { aim: '어휘', why: '이어 말할 때 어휘의 폭이 줄어드는 것이 IH의 또 다른 무너짐입니다. 덩어리 표현을 많이 쓸수록 더 능숙하게 들립니다.', drill: '듣고 따라 말하기, 흔한 말 바꾸기', src: '덩어리 표현 연구(Boers 외 2006, François & Albakry 2021) · 섀도잉 문헌 고찰(2024)' },
  { aim: '돌발', why: '예상하지 못한 전개를 풀어내는 것이 Advanced의 과제입니다. 막혔을 때 돌려 말하거나 시간을 버는 말은 훈련으로 늡니다.', drill: '돌발 꼬리 질문, 막힐 때 쓰는 말', src: 'ACTFL의 IH 피드백(뜻밖의 전개가 있는 상황극) · 소통 전략 훈련(Dörnyei 1995, Nakatani 2005)' },
  { aim: '즉흥', why: '외워서 말한 답은 채점 대상이 아니며 등급에 불리합니다. 채점자는 외운 말을 알아보도록 훈련받습니다.', drill: '어제 답을 메모만 보고 다시 말하기, 키워드만 적고 말하기', src: 'ACTFL 수험자 안내 · Gates 외 2020(한국인 OPIc 답변의 암기 표시 연구)' },
];
/** 시험 운영 메모: 공식으로 확인되는 것과 수험자들 사이의 통념을 나눠 적습니다. */
export const EXAM_NOTES: { official: string[]; lore: string[]; outside: string[] } = {
  official: [
    '채점은 과제 수행, 정확성, 내용과 맥락, 문단 구성을 따로 점수 내지 않고 종합해서 봅니다.',
    'AL은 Advanced 과제를 가끔이 아니라 문항마다 꾸준히 해내는 등급입니다. 가장 약한 답을 끌어올리는 것이 지름길입니다.',
    '첫 질문(자기소개)은 채점하지 않는 몸풀기입니다.',
    '외운 답은 불리합니다. 완벽하게 말하려 하지 말고, 멈추지 않고 많이 말하세요.',
    '본시험은 40분이고 문항마다 시간 제한은 없습니다. 15문항이면 문항당 평균 2분 40초(듣기와 생각 포함)입니다.',
  ],
  lore: [
    'AL을 노리는 사람들은 난이도 5나 6을 흔히 고릅니다. 다만 어느 단계가 어느 시험지인지는 공개되지 않았습니다.',
    '마지막 두 문항(비교, 사회 이슈)에서 IH와 AL이 갈린다는 말이 많습니다. 그래서 돌발 꼬리 질문을 날마다 넣었습니다.',
    '문항당 1~2분을 권하는 강사가 많습니다.',
  ],
  // ACTFL이 IH 수험자에게 권하는 것 가운데 앱 밖에서 하는 것
  outside: [
    '뉴스나 영상을 하나 보고, 본 내용을 과거형으로 1분 다시 말합니다. 뉴스는 과거 서술의 좋은 본보기입니다.',
    '그날 있었던 일을 메모 몇 줄로 적고, 메모만 보고 말합니다.',
    '익숙한 사람이나 장소 하나를 골라, 짧은 문장에서 시작해 형용사와 이유를 붙여 가며 그림 그리듯 묘사합니다.',
    '시사와 사회 이슈를 평소에 훑어 둡니다. 시험 전 몇 시간은 영어로만 듣고 말하며 몸을 풉니다.',
  ],
};
/** 단어가 떠오르지 않을 때 돌려 말하는 말(직접 쓴 예) */
export const AROUND: [string, string][] = [
  ["It's a kind of …", '…의 한 종류예요'],
  ["It's something you use to …", '…할 때 쓰는 거예요'],
  ["I don't know the exact word, but it's like …", '정확한 단어는 모르지만 …같은 거예요'],
  ['What I mean is …', '제 말은 …'],
  ['Let me put it another way.', '다르게 말해 볼게요'],
];
