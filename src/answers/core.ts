/* 영어로 길게 말하기를 추천 답변에 겹쳐 보기
 *
 * 1번 4개의 문장: AL 추천 답변에서 길게 말하기 1번의 4칸(질문 유형별 문장 틀의 칸: 때 · 누구·어디 · 이유 · 느낌 등)에
 *   해당하는 문장을 하나씩 골라 "4개의 문장 버전"을 만듭니다. 초보는 이 4개의 문장부터 말하고,
 *   나머지 문장은 이어 주는 말(2번)로 붙여 AL 길이로 늘립니다.
 * 2번 이어 주는 말, 4번 시간 버는 말: 답변에서 그 말이 쓰인 자리를 찾습니다.
 *
 * AI 없이 규칙으로 고릅니다. 칸마다 그 칸에 맞는 단서(ago, with my, because, honestly 같은 말)에 점수를 주고,
 * 서로 다른 문장 4개의 점수 합이 가장 큰 조합을 고릅니다. 단서가 하나도 없는 칸은 비워 둡니다.
 * 롤플레이 11번(질문하기)은 첫 용건 문장과 앞쪽 질문 세 개를 고릅니다.
 */
import { linesFor, modeOf, LINKERS } from './expand';

type Rx = [RegExp, number];
const Q_END = /\?\s*$/;

const PAST_TIME: Rx[] = [
  [/\b(\d+|a|an|one|two|three|four|five|six|seven|eight|nine|ten|a few|a couple of|several)\s+(years?|months?|weeks?|days?|summers?|winters?|springs?|falls?)\s+ago\b/i, 3],
  [/\blast (year|month|week|weekend|summer|winter|spring|fall|autumn|night|sunday|monday|tuesday|wednesday|thursday|friday|saturday|holiday|vacation)\b/i, 3],
  [/\bwhen I (was|first|moved|started)\b|\bback (in|when)\b|\bin (19|20)\d\d\b|\bit happened\b/i, 3],
  [/\b(yesterday|recently|the other day|this (past )?(summer|winter|spring|year|month|week)|during (my|the|our))\b/i, 2],
  [/\bit was (a|an) (\w+ ){0,2}(night|morning|afternoon|evening|day|weekend|holiday)\b/i, 2],
  [/\b(at that time|at the time|back then|around that time|for the first time|one day|that day|that night)\b/i, 1],
];
const HABIT_TIME: Rx[] = [
  [/\b(usually|normally|typically|I tend to|every (day|week|weekend|morning|night|month|year|sunday|saturday|evening|summer|winter)|(once|twice|three times|a few times|a couple of times|once or twice|one or two times) a (day|week|month|year)|at least once)\b/i, 3],
  [/\b(on (weekends|weekdays|sundays|saturdays|friday nights?|saturday nights?)|in the (morning|evening|afternoon)|before work|after work|whenever|every time|each time|any time)\b/i, 2],
  [/\b(always|often|sometimes|these days|nowadays|almost every)\b/i, 1],
  [/\b(when|whenever|while) I (\w+ )?(drive|cook|commute|study|travel|run|walk|jog|work out|exercise|take|get|go|leave|finish|need|feel|watch|listen)\b/i, 1],
];
const WHO: Rx[] = [
  [/\bwith (my|our|his|her|two|three|a few|other) |\bwith (a|an) (friend|coworker|colleague|group|partner|neighbor|classmate|guide)\b|\b(my|our) (\w+ )?(friends?|family|sister|brother|parents|wife|husband|coworkers?|colleagues?) and I\b/i, 2],
  [/\b(alone|by myself|on my own)\b/i, 2],
  [/\b(at|in|to|near|around|into|along) (the|a|an|my|our|this|that) /i, 1],
  [/\b(park|theater|theatre|cinema|beach|gym|pool|mountains?|river|cafe|restaurant|hotel|airport|station|stadium|field|trail|museum|market|island|city|town|village|countryside|neighborhood|apartment|office|home)\b/i, 1],
  [/\b(friends?|family|wife|husband|parents|mom|dad|brother|sister|kids|son|daughter|coworkers?|colleagues?|team(mates)?|neighbors?|boss|doctor|teacher|staff|owner)\b|\bjoin (me|him|her|us|them)\b/i, 1],
  [/\b(at|to|from) (work|school|home)\b|\bon (my|the) way\b/i, 1],
];
const WHY: Rx[] = [
  [/\bbecause\b/i, 3],
  [/\bthat'?s why\b|\bthis is why\b|\bwhich is why\b|\bthe reason\b|\bfor that reason\b/i, 3],
  [/\bsince\b(?! then)/i, 2],
  [/(^|[,;]\s*)so,?\s+(?!(much|many|far|good|bad|fun|happy|tired|long|big|hard|cold|hot|well|excited|glad|sorry|close|kind|nice|great)\b)[a-z]+/i, 2],
  [/\b(it|this|that|they|music|exercise|planning|running|jogging) (really |also )?helps? me\b/i, 2],
  [/\bto (relieve|clear|save|avoid|relax|stay|keep|blow off)\b|\b(had|have) to\b/i, 1],
];
const FEEL: Rx[] = [
  [/\b(honestly|to be honest|to tell you the truth|personally|for my part|speaking for myself|looking back|when I look back|thinking back|in hindsight|frankly)\b/i, 3],
  [/\b(felt|feel|feels|feeling)\b|\bmakes? me (feel|happy|calm|relaxed)\b/i, 2],
  [/\bwhat I (like|love) most\b|\bthe (best part|thing I like most)\b/i, 3],
  [/\bI (really )?(love|loved|enjoy|enjoyed|like|liked|prefer|hate|hated)\b/i, 2],
  [/\b(will never forget|can'?t forget|couldn'?t believe|the best|the worst|I learned|this taught me|that experience showed me|the lesson was|worth (it|the effort)|it paid off|such a relief)\b/i, 2],
  [/\bI was (so |really |very |pretty |a little |completely )?(\w+ed|happy|sad|nervous|upset|worried|glad|proud)\b/i, 2],
  [/\b(memorable|unforgettable|amazing|awesome|fantastic|wonderful|great|terrible|awful|scary|exciting|relaxing|refreshing|happy|sad|proud|relieved|embarrassed|embarrassing|frustrated|disappointed|worth it|fun|enjoyable|perfect|beautiful|stressful|peaceful|comfortable|convenient|favorite|glad|lucky|calm|excited|nervous|shocked|surprised)\b/i, 1],
  [/\bin my (opinion|view)\b|\bfrom my perspective\b|\bas I see it\b|\bI (think|believe|guess)\b/i, 1],
];
const OPINION: Rx[] = [
  [/\b(in my (opinion|view)|from my perspective|as I see it|personally|for my part|speaking for myself|honestly|to be honest|frankly)\b/i, 3],
  [/\bI (think|believe|feel|hope)\b|\bwe (should|need|have to)\b/i, 2],
  [/\b(important|serious|good change|worth)\b/i, 1],
];
const PAST: Rx[] = [[/\b(used to|when I (was|first)|back (in|when|then)|in the past|years ago|as a (kid|child)|growing up|in (high school|college|university|elementary school))\b/i, 3]];
const NOW: Rx[] = [[/\b(these days|nowadays|today|recently|lately)\b/i, 3], [/\bnow\b/i, 1]];
const ISSUE: Rx[] = [[/\b(one issue|an issue|a big issue|people (often )?(talk about|discuss)|a common concern|one problem that|a (big|serious|hot) (problem|topic|issue))\b/i, 3], [/\b(these days|nowadays|recently|lately)\b/i, 1]];
const AFFECT: Rx[] = [[/\b(people|families|students|workers|young people|older people|parents|children|kids|everyone|residents|local people|tourists|drivers|riders|listeners)\b/i, 2], [/\bfor (many|most|a lot of|some)\b/i, 1], [/\b(as a result|because of this|consequently|for this reason)\b/i, 1]];
const RP_SITU: Rx[] = [
  [/\b(there'?s a problem|I'?m calling (because|about)|has been (canceled|cancelled|delayed)|I (just )?(booked|bought|ordered|reserved|signed up|made a reservation))\b/i, 3],
  [/\b(excuse me|my (flight|order|reservation|ticket|booking|membership))\b/i, 1],
];
const RP_SORRY: Rx[] = [[/\b(I'?m (really |so |very )?sorry|unfortunately|I'?m afraid)\b/i, 3]];
const RP_WHY: Rx[] = [[/\bbecause\b|\bso I (really )?(need|have)\b/i, 3], [/\b(I have to|I need to|my boss|already|nothing changed|I tried)\b/i, 2], [/\b(waiting|traveled|travelled|for weeks)\b/i, 1]];
const RP_ALT: Rx[] = [
  [/\b(could (you|I|we)|how about|what about|would you (consider|be okay with)|or maybe|or perhaps|another option is|alternatively|what if|would it be possible|is there any way|we could|maybe (I|we|you) could)\b/i, 3],
  [/\b(instead|refund|exchange|reschedule)\b/i, 1],
];
const ASK_OPEN = /\b(calling to (ask|make)|I'?d like to (ask|rent|book)|I have (a few|some|a couple of) questions|I'?m calling to|I'?m looking for|ask a few things)\b/i;
const ASKING = /\b(I'?d (also )?like to know|I was wondering|I wanted to ask|I'?m curious|could you tell me|can you tell me|would you mind telling me|may I ask|do you know)\b/i;
const V_FIRST: Rx[] = [[/\b(let me start with|let me compare|to begin with|first of all)\b/i, 3]];
const V_SECOND: Rx[] = [[/\b(on the other hand|on the flip side|whereas|in contrast)\b/i, 3]];
const V_DIFF: Rx[] = [[/\b(the (biggest|main|major|real|key) difference|what'?s really different|unlike|compared (to|with))\b/i, 3], [/\bwhile\b|\bdifferen(t|ce)\b/i, 1]];
const V_PICK: Rx[] = [[/\b(personally|for my part|speaking for myself|I prefer|I'?d (rather|choose|pick))\b/i, 3]];
const I_JOB: Rx[] = [[/\b(I'?m (a|an) (\w+ ){0,2}(worker|student|engineer|researcher|teacher|designer|developer|nurse|employee|manager)|I work|working (at|as|for)|my job)\b/i, 3]];
const I_HOME: Rx[] = [[/\bI live\b/i, 3], [/\b(my family|my home|my place|on weekdays|busy)\b/i, 1]];
const I_FREE: Rx[] = [[/\b(in my (free|spare) time|when I have free time|whenever I'?m free|my hobby)\b/i, 3], [/\b(I enjoy|I also (go|play|like))\b/i, 2], [/\b(twice a week|on weekends)\b/i, 1]];
const I_PERSON: Rx[] = [[/\bI'?d say I'?m\b|\bI'?m (a|an) (\w+ ){0,3}person\b/i, 3], [/\b(positive|active|easygoing|outgoing|calm|friendly|curious|shy)\b/i, 1]];

/** 질문 유형(모드)별 4칸: 문장 틀(expand.ts)의 칸 순서와 같습니다. */
const SPEC: Record<string, Rx[][]> = {
  past: [PAST_TIME, WHO, WHY, FEEL],
  present: [HABIT_TIME, WHO, WHY, FEEL],
  compare: [PAST, NOW, WHY, OPINION],
  issue: [ISSUE, AFFECT, WHY, OPINION],
  rp12: [RP_SITU, RP_SORRY, RP_WHY, RP_ALT],
  versus: [V_FIRST, V_SECOND, V_DIFF, V_PICK],
  intro: [I_JOB, I_HOME, I_FREE, I_PERSON],
};
const scoreOf = (rx: Rx[], s: string) => Math.min(6, rx.reduce((t, [re, w]) => t + (re.test(s) ? w : 0), 0));

/** 문장 나누기(따라 말하기와 같은 규칙) */
export const splitSentences = (text: string): string[] => (String(text).match(/[^.!?]+[.!?]+/g) || []).map(s => s.trim()).filter(Boolean);

export interface CorePick { cat: string; i: number; text: string }

/** 롤플레이 11번 질문 문장에 붙일 이름: 묻는 것이 때·어디·얼마면 그 이름, 아니면 '질문' */
function askCat(s: string): string {
  if (/\b(how much|cost|price|fee|discount)\b/i.test(s)) return '얼마';
  if (/\b(where|how to get|location|address|parking)\b/i.test(s)) return '어디';
  if (/\b(what time|when|how long|which day|schedule|open|close|start)\b/i.test(s)) return '때';
  return '질문';
}

/**
 * 문장 목록에서 4칸에 하나씩 문장을 고릅니다. 결과는 칸 순서대로이고, 고르지 못한 칸은 null입니다.
 * 한 문장이 두 칸까지 채울 수 있지만 다른 문장이 있으면 그쪽을 고르고, 칸 순서와 답변 순서가 같을수록 조금 더 점수를 줍니다.
 */
export function coreFour(frame: string, sents: string[]): (CorePick | null)[] {
  const m = modeOf(frame), cats = linesFor(frame).map(l => l.cat), n = sents.length;
  if (m === 'rp11') {
    const open = sents.findIndex(s => ASK_OPEN.test(s)), asks: number[] = [];
    sents.forEach((s, i) => { if (i !== open && asks.length < 3 && (Q_END.test(s) || ASKING.test(s)) && s.split(/\s+/).length >= 4) asks.push(i); });
    return [open >= 0 ? { cat: cats[0], i: open, text: sents[open] } : null, ...[0, 1, 2].map(j => (asks[j] !== undefined ? { cat: askCat(sents[asks[j]]), i: asks[j], text: sents[asks[j]] } : null))];
  }
  const R = SPEC[m] || SPEC.past;
  // 질문으로 끝나는 문장은 이유나 느낌 칸에 쓰지 않습니다(롤플레이의 '대안'은 질문이어도 됩니다).
  const sc = R.map((rx, j) => sents.map(s => (Q_END.test(s) && !(m === 'rp12' && j === 3) ? 0 : scoreOf(rx, s))));
  let best = -1, pick: number[] = [-1, -1, -1, -1];
  const cur: number[] = [-1, -1, -1, -1];
  const walk = (j: number, total: number) => {
    if (j === 4) {
      let order = 0, prev = -1;
      cur.forEach(x => { if (x >= 0) { if (x >= prev) order++; prev = x; } });
      const t = total + order * 0.4;
      if (t > best) { best = t; pick = cur.slice(); }
      return;
    }
    cur[j] = -1; walk(j + 1, total);
    for (let i = 0; i < n; i++) {
      if (sc[j][i] < 2) continue;
      // 한 문장이 두 칸을 채우는 것(It was last summer, and I went there with my sister.)도 되지만, 다른 문장이 있으면 그쪽을 고릅니다.
      const again = cur.indexOf(i) >= 0 ? (cur.filter(x => x === i).length >= 1 ? 2.2 : 0) : 0;
      if (cur.filter(x => x === i).length >= 2) continue;
      cur[j] = i; walk(j + 1, total + sc[j][i] + 1 - again);
    }
    cur[j] = -1;
  };
  walk(0, 0);
  return pick.map((i, j) => (i >= 0 ? { cat: cats[j], i, text: sents[i] } : null));
}

/* ---------- 이어 주는 말(2번)과 시간 버는 말(4번)이 쓰인 자리 ---------- */
/** 추천 답변에서 잇는 말로 표시할 것: 길게 말하기 2번의 열 개에, AL 답변에 자주 나오는 전개 표현을 더합니다. */
const MORE_LINKS = ['first of all', 'to begin with', 'first off', 'to start with', 'on top of that', 'in addition', "what's more", 'besides', 'after that', 'afterwards', 'next(?=,)', 'but then', 'however',
  'luckily', 'fortunately', 'thankfully', 'to my relief', 'in the end', 'ultimately', 'since then', 'ever since then', 'from that day on', 'as a result', 'because of this', 'consequently', 'for this reason',
  'on the other hand', 'on the flip side', 'in contrast', 'in other words', 'to give you an example', 'as an example', 'at first', 'finally', 'also', 'first(?=,)', 'then(?=,)'];
export interface Mark { a: number; b: number; k: 'lk' | 'lt' | 'fl'; i?: number }
const FILLER_RX = /\b(well,|let me think|how can i put it|what i'?m trying to say is|you know,)/gi;
/**
 * 한 문장 안에서 표시할 자리를 찾습니다. lt: 오늘의 이어 주는 말(today에 든 LINKERS 번호), lk: 다른 이어 주는 말, fl: 시간 버는 말.
 * 겹치면 긴 쪽을 고릅니다(But then은 But과 then 둘이 아니라 하나). 고른 말 안에 오늘의 말이 들어 있으면 오늘의 말로 표시합니다.
 */
export function marksIn(s: string, today: number[]): Mark[] {
  const cand: Mark[] = [];
  const scan = (re: RegExp, k: Mark['k'], i?: number) => {
    const g = new RegExp(re.source, 'gi'); let mm: RegExpExecArray | null;
    while ((mm = g.exec(s))) {
      if (!mm[0]) { g.lastIndex++; continue; }
      const lead = mm[0].length - mm[0].replace(/^[^A-Za-z']+/, '').length, tail = mm[0].length - mm[0].replace(/[\s,]+$/, '').length;
      if (mm[0].length - lead - tail > 0) cand.push({ a: mm.index + lead, b: mm.index + mm[0].length - tail, k, i });
    }
  };
  today.forEach(i => { const L = LINKERS[i]; if (L) scan(L.re, 'lt', i); });
  LINKERS.forEach((L, i) => { if (today.indexOf(i) < 0) scan(L.re, 'lk', i); });
  scan(FILLER_RX, 'fl');
  MORE_LINKS.forEach(w => scan(new RegExp('(^|[^a-z])' + w.replace(/ /g, '\\s+') + '(?![a-z])'), 'lk'));
  const order = cand.slice().sort((x, y) => (y.b - y.a) - (x.b - x.a) || x.a - y.a || (x.k === 'lt' ? -1 : 1));
  const keep: Mark[] = [];
  order.forEach(m => {
    if (keep.some(h => m.a < h.b && h.a < m.b)) return;
    const inner = m.k === 'lk' ? cand.find(t => t.k === 'lt' && t.a >= m.a && t.b <= m.b) : undefined;
    keep.push(inner ? { ...m, k: 'lt', i: inner.i } : m);
  });
  return keep.sort((x, y) => x.a - y.a);
}
