// "AL 답변 만드는 법"에 쓰는 질문별 재료: 묻는 것, 문단마다의 한글 메모, 쉬운 영어로 바꾸기 포인트, 유형별 접근법.
import { N1 } from './notes1';
import { N2 } from './notes2';
import { ASK_AT } from './askmap';

export const NOTES: Record<string, string[]> = { ...N1, ...N2 };

export type Think = { ask: string[]; at: number[][]; memos: string[]; tip: { ko: string; en: string } | null };
/** 질문 하나의 생각 과정: 묻는 것(과 그것에 답한 줄), 추천 답변 각 줄의 한글 메모, 한국어→영어 바꾸기 포인트 */
export function thinkOf(qk: string): Think | null {
  const n = NOTES[qk];
  if (!n || n.length < 3) return null;
  const last = n[n.length - 1], cut = last.indexOf(' => '), has = cut > 0;
  const ask = n[0].split(' / ');
  return { ask, at: ask.map((_, i) => (ASK_AT[qk] && ASK_AT[qk][i]) || []), memos: n.slice(1, has ? -1 : undefined), tip: has ? { ko: last.slice(0, cut), en: last.slice(cut + 4) } : null };
}

/** 유형별 접근법: 시제, 한 줄 요령, 뼈대 칸마다 스스로에게 던지는 질문 */
export const APPROACH: Record<string, { first: string; last: string; tense: string; how: string; asks: string[] }> = {
  desc: { first: '질문에 대한 답을 첫 문장에서 바로 말합니다.', last: '그래서 내가 어떻게 하는지로 닫습니다.', tense: '현재', how: '한 문장으로 먼저 답하고, 눈에 보이는 특징을 두세 개 그림 그리듯 말합니다.',
    asks: ['한마디로 뭐라고 답할까?', '눈에 띄는 특징 두세 가지는? (크기, 모습, 있는 것)', '그중 뭐가 제일 좋은가? 왜?', '그래서 나는 어떻게 하나?'] },
  routine: { first: '얼마나 자주, 언제 하는지부터 말합니다.', last: '하고 난 뒤의 느낌으로 닫습니다.', tense: '현재 (usually, always)', how: '얼마나 자주, 언제 하는지부터 말하고 시간 순서대로 나열합니다.',
    asks: ['얼마나 자주? 언제? 누구와?', '처음, 그다음, 마지막에 하는 일은?', '평소와 다르게 하는 때는?', '하고 나면 기분이 어떤가?'] },
  exp: { first: '언제, 어디서 있었던 일인지부터 말하고 과거 시제로 갑니다.', last: '느낀 점과 그 뒤로 달라진 것으로 닫습니다.', tense: '과거 (했다, 하고 있었다, 해 뒀었다)', how: '언제 어디서 누구와 있었는지로 시작해서 그때 상황, 문제, 해결, 느낀 점 순서로 갑니다.',
    asks: ['언제? 어디서? 누구와? 그때 뭘 하고 있었나?', '무엇을 하려고 했나? 어떤 상황이었나?', '무슨 일이 생겼나? 기분은?', '어떻게 했나? 누가 도왔나? 결과는?', '무엇을 느꼈나? 그 뒤로 달라진 것은?'] },
  compare: { first: '예전 모습을 한 덩어리로 먼저 말합니다.', last: '그 변화에 대한 내 생각으로 닫습니다.', tense: '과거(used to)에서 현재로', how: '과거 한 덩어리, 현재 한 덩어리로 나누고 바뀐 이유와 내 생각으로 닫습니다.',
    asks: ['예전에는 어땠나? (구체적인 장면 하나)', '요즘은 어떤가? (달라진 것 두세 가지)', '왜 바뀌었나?', '나는 그 변화를 어떻게 생각하나?'] },
  versus: { first: '한쪽을 먼저 골라 설명합니다.', last: '내 선택과 이유로 닫습니다.', tense: '현재', how: '한쪽을 먼저 말하고 다른 쪽을 말한 뒤, 가장 큰 차이 하나를 짚습니다.',
    asks: ['첫 번째는 어떤가? 언제 하나?', '두 번째는 어떻게 다른가?', '가장 큰 차이 하나는? 공통점은?', '나는 어느 쪽인가? 왜?'] },
  issue: { first: '무슨 이슈인지 한 문장으로 소개합니다.', last: '내 의견과 주변 사례로 닫습니다.', tense: '현재 (사례는 과거)', how: '이슈를 한 문장으로 소개하고 원인, 영향, 내 의견 순서로 갑니다. 사례는 주변 한 사람 이야기면 충분합니다.',
    asks: ['사람들이 뭐라고들 하나? 무엇이 문제인가?', '왜 그런 일이 생기나?', '그래서 어떤 일이 벌어지나?', '내 생각은? 내가 겪거나 들은 사례는?'] },
  rp11: { first: '왜 연락했는지 먼저 밝힙니다.', last: '감사 인사와 다음에 할 일로 닫습니다.', tense: '현재, 의문문', how: '왜 연락했는지 한 문장으로 말하고 질문을 서너 개 합니다. 바로 묻는 질문과 돌려 묻는 질문을 섞습니다.',
    asks: ['누구에게, 왜 연락했나?', '꼭 알아야 할 것 서너 가지는? (시간, 가격, 조건, 방법)', '어떻게 마무리할까? (감사, 다음에 할 일)'] },
  rp12: { first: '무슨 문제인지 먼저 말합니다.', last: '상대의 의견을 물으며 닫습니다.', tense: '현재 + 제안 (could, how about)', how: '무슨 문제인지 먼저 말하고, 내 사정을 덧붙인 뒤 대안을 두세 개 내놓고 상대 의견을 묻습니다.',
    asks: ['무슨 문제가 생겼나? (원래 계획과 지금 상황)', '왜 곤란한가? 내 사정이나 미안한 마음은?', '대안 두세 가지는? (바꾸기, 미루기, 다른 방법)', '상대에게 어떻게 물어볼까?'] },
  intro: { first: '하는 일부터 말합니다.', last: '한 문장으로 소개를 닫습니다.', tense: '현재, 현재완료', how: '하는 일, 성격과 일상, 취미 순서로 말합니다. 뒤 질문에 다시 쓸 이야기 재료를 여기서 미리 꺼내 둡니다.',
    asks: ['무슨 일을 하나? 얼마나 됐나?', '어떤 성격인가? 평일은 어떤가?', '쉴 때 뭘 하나? (서베이에서 고른 것)', '어떻게 마무리할까?'] },
};

/** 만드는 길 ③에서 쓰는 표: 어려운 한국어 → 쉬운 한국어 → 영어 (다섯 단계 강의는 build.ts) */
export const GUIDE = {
  /** 어려운 한국어 → 쉬운 한국어 → 영어 */
  swaps: [
    ['스트레스가 해소된다', '기분이 나아진다', 'I feel much better.'],
    ['접근성이 좋다', '집에서 가깝다', "It's close to my home."],
    ['가성비가 좋다', '싼데 품질이 좋다', "It's cheap, but the quality is good."],
    ['인파가 몰린다', '사람이 너무 많다', 'There are too many people.'],
    ['환불받았다', '돈을 돌려받았다', 'I got my money back.'],
    ['과식했다', '너무 많이 먹었다', 'I ate too much.'],
    ['일정이 빡빡했다', '할 일이 너무 많았다', 'I had too many things to do.'],
    ['당황했다', '뭘 해야 할지 몰랐다', "I didn't know what to do."],
    ['뿌듯했다', '내가 자랑스러웠다', 'I was proud of myself.'],
    ['우연히 알게 됐다', '친구가 말해 줬다', 'My friend told me about it.'],
    ['분위기가 좋다', '조용하고 편안하다', "It's quiet and comfortable."],
    ['재충전한다', '쉬면서 힘을 얻는다', 'I rest and get my energy back.'],
  ] as [string, string, string][],
};

/* ---------- 추천 답변 속에서 만드는 법이 쓰인 자리 찾기 ---------- */
const NUM = '(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|sixty|seventy|a few|a couple of|thousands of|millions of|\\d+)';
const UNIT = '(?:seconds?|minutes?|hours?|days?|nights?|weeks?|weekends?|months?|years?|times?|people|kilograms?|percent|stations?|tables?|seats?|goals?|rooms?|kids|friends|songs|suits|blankets|bags|machines|tickets|islands)';
/** 숫자, 때, 장소: 답을 구체적으로 만드는 말 */
const DETAIL: RegExp[] = [
  new RegExp(`\\b(?:once|twice|${NUM} times) (?:a|per) (?:day|week|month|year)\\b`, 'gi'),
  new RegExp(`\\b(?:about |almost |over |more than |only |just )?${NUM}(?:-| )(?:[a-z]+ )?${UNIT}\\b(?: ago| old| earlier| later| early| late)?`, 'gi'),
  /\b(?:about |almost )?(?:a|an) (?:minute|hour|day|week|month|year)\b(?: ago| later| earlier)?/gi,
  /\b(?:last|next|this|every) (?:Saturday|Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|weekend|week|month|year|summer|winter|spring|fall|night|morning|evening|day)\b/gi,
  /\b(?:two|three) summers ago\b/gi,
  /\b(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)s?(?: (?:nights?|mornings?|evenings?|afternoons?))?\b/g,
  /\b(?:seven|ten|\d+) o'clock\b/gi,
  /\b(?:at|until|by) (?:seven|ten|noon|midnight)\b/gi,
  /\b(?:early in the morning|late at night|in the (?:morning|afternoon|evening)|at night)\b/gi,
  /\b(?:tonight|yesterday|tomorrow(?: (?:evening|morning))?)\b/gi,
  /\bfor (?:hours|weeks|months|years)\b/gi,
  /\bin (?:January|February|March|April|June|July|August|September|October|November|December)\b/g,
  /\bon the (?:first|second|third|fourth|fifth|last|tenth) (?:day|floor)\b/gi,
  /\b(?:Jeju Island|Jeju|Osaka|Japan|Busan|Thailand|Italy|Vietnam|Seoul|Europe|Southeast Asia)\b/g,
  /\b(?:near|next to|along|close to) (?:my |the |your )?(?:home|apartment|office|river|theater|beach|lake|place|coast)\b/gi,
  /\bin my (?:neighborhood|hometown)\b/gi,
];
/** 기분과 평가: "그래서 어땠나"에 답하는 말 */
const FEEL: RegExp[] = [
  /\b(?:really |so |very |a little |completely |too )?(?:embarrassed|relieved|excited|nervous|disappointed|frustrated|scared|worried|proud|surprised|refreshed|confused|bored|afraid|glad|annoying|awkward|stressful|terrible|amazing|happy|happier|funny|lazy)\b/gi,
  /\b(?:it made my day|I panicked|felt left out|feels? (?:really |much |so )?(?:great|calm|bad|lighter|better|free)|felt (?:so |really )?(?:free|great|calm))\b/gi,
  /\bthe (?:best|happiest|most exciting|warmest|most memorable) (?:night|day|part|holiday|moment|time)[a-z' ]{0,40}?(?:of my (?:life|childhood)|of the (?:trip|year)|for our family)\b/gi,
];
const RANK: Record<string, number> = { sw: 0, fe: 1, dt: 2 };
/** 표시가 없는 글 조각에서 쉬운 영어(sw), 기분·평가(fe), 숫자·때·장소(dt)를 찾아 조각으로 나눕니다. */
export function spot(text: string, tipEn = ''): { t: string; k: string }[] {
  const hits: [number, number, string][] = [];
  if (tipEn) { const i = text.indexOf(tipEn); if (i >= 0) hits.push([i, i + tipEn.length, 'sw']); }
  const scan = (list: RegExp[], k: string) => list.forEach(re => {
    re.lastIndex = 0; let m: RegExpExecArray | null;
    while ((m = re.exec(text))) { if (!m[0]) { re.lastIndex++; continue; } if (k === 'dt' && (/^One (?:day|night)$/.test(m[0]) || /New Year/.test(m[0]))) continue; hits.push([m.index, m.index + m[0].length, k]); }
  });
  scan(FEEL, 'fe'); scan(DETAIL, 'dt');
  hits.sort((a, b) => RANK[a[2]] - RANK[b[2]] || (b[1] - b[0]) - (a[1] - a[0]) || a[0] - b[0]);
  const keep: [number, number, string][] = [];
  hits.forEach(h => { if (!keep.some(t => h[0] < t[1] && t[0] < h[1])) keep.push(h); });
  keep.sort((a, b) => a[0] - b[0]);
  const out: { t: string; k: string }[] = []; let pos = 0;
  keep.forEach(([a, b, k]) => { if (a > pos) out.push({ t: text.slice(pos, a), k: '' }); out.push({ t: text.slice(a, b), k }); pos = b; });
  if (pos < text.length) out.push({ t: text.slice(pos), k: '' });
  return out;
}
