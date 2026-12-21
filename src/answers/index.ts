import { c1 } from './c1';
import { c2 } from './c2';
import { c3 } from './c3';
import { c4 } from './c4';
import { c5 } from './c5';
import { c6 } from './c6';
import { c7 } from './c7';
import { c8 } from './c8';
import { ALTS, PLAIN, baseOf, variantOf, altAt } from './variants';
export { varyQuestion, roundName } from './variants';

/** 문항 키 → 모범 답안. 각 줄은 "뼈대 단계 번호 + 공백 + 문장들" 형식입니다. */
export const ANSWERS: Record<string, string[]> = { ...c1, ...c2, ...c3, ...c4, ...c5, ...c6, ...c7, ...c8 };

/** 여러 주제에 돌려 쓰는 핵심 표현 사전. 모범 답안의 *별표* 표현과 짝을 이룹니다. */
export const EXPR: [string, string, string][] = [
  // [표현, 뜻, 쓰임]
  ['when it comes to', '~에 관해서라면', '묘사'],
  ["I'd say", '~라고 할 수 있어요', '묘사'],
  ['First of all', '우선', '묘사'],
  ['On top of that', '게다가', '묘사'],
  ['What I like most is', '가장 좋은 점은', '묘사'],
  ["That's why", '그래서 ~해요', '묘사'],
  ['To be honest', '솔직히 말하면', '묘사'],
  ['I mean', '그러니까 제 말은', '묘사'],
  ['For example', '예를 들어', '묘사'],
  ['As for me', '저 같은 경우에는', '묘사'],
  ['I usually', '저는 보통', '습관'],
  ['After that', '그다음에', '습관'],
  ['once or twice a week', '일주일에 한두 번', '습관'],
  ['It really helps me', '~하는 데 정말 도움이 돼요', '습관'],
  ['Whenever', '~할 때마다', '습관'],
  ['I make sure to', '꼭 ~하려고 해요', '습관'],
  ['Depending on', '~에 따라', '습관'],
  ['in my free time', '여가 시간에', '습관'],
  ['at least', '적어도', '습관'],
  ['I still remember', '아직도 기억나요', '과거 경험'],
  ['At that time', '그 당시에', '과거 경험'],
  ['But then', '그런데 그때', '과거 경험'],
  ['something unexpected happened', '예상치 못한 일이 생겼어요', '과거 경험'],
  ['Luckily', '다행히', '과거 경험'],
  ['Looking back', '돌이켜 보면', '과거 경험'],
  ['It turned out', '알고 보니 ~였어요', '과거 경험'],
  ['As soon as', '~하자마자', '과거 경험'],
  ['By the time', '~했을 때쯤에는', '과거 경험'],
  ['I had never', '그 전에는 한 번도 ~한 적이 없었어요', '과거 경험'],
  ['In the end', '결국에는', '과거 경험'],
  ['Since then', '그 이후로', '과거 경험'],
  ['To make matters worse', '설상가상으로', '과거 경험'],
  ['I had no choice but to', '~할 수밖에 없었어요', '과거 경험'],
  ['It was worth it', '그럴 만한 가치가 있었어요', '과거 경험'],
  ['I was so relieved', '정말 안심했어요', '과거 경험'],
  ['I was really embarrassed', '정말 당황했어요', '과거 경험'],
  ['I realized that', '~라는 걸 깨달았어요', '과거 경험'],
  ['I learned that', '~라는 걸 배웠어요', '과거 경험'],
  ['before I knew it', '어느새', '과거 경험'],
  ['used to', '예전에는 ~하곤 했어요', '비교·변화'],
  ['These days', '요즘은', '비교·변화'],
  ['Compared to', '~와 비교하면', '비교·변화'],
  ['The biggest difference is', '가장 큰 차이는', '비교·변화'],
  ['mainly because', '주로 ~때문에', '비교·변화'],
  ['On the other hand', '반면에', '비교·변화'],
  ['both of them', '둘 다', '비교·변화'],
  ['Personally', '개인적으로는', '비교·변화'],
  ['more and more people', '점점 더 많은 사람들이', '이슈'],
  ['One issue people often talk about is', '사람들이 자주 이야기하는 문제는', '이슈'],
  ["I think it's because", '그건 ~때문인 것 같아요', '이슈'],
  ['As a result', '그 결과', '이슈'],
  ['In my opinion', '제 생각에는', '이슈'],
  ["I'm calling to ask about", '~에 대해 여쭤보려고 전화했어요', '롤플레이'],
  ['Could you tell me', '~을 알려주실 수 있나요', '롤플레이'],
  ['I was wondering if', '~인지 궁금해서요', '롤플레이'],
  ["I'd also like to know", '~도 알고 싶어요', '롤플레이'],
  ['Thanks for your help', '도와주셔서 감사합니다', '롤플레이'],
  ["there's a problem with", '~에 문제가 있어요', '롤플레이'],
  ["I'm really sorry, but", '정말 죄송하지만', '롤플레이'],
  ["If that's not possible", '그게 어렵다면', '롤플레이'],
  ['how about', '~는 어떨까요', '롤플레이'],
  ['Or maybe', '아니면', '롤플레이'],
  ['Which option works best for you', '어떤 방법이 가장 괜찮으세요', '롤플레이'],
  ['Let me know what you think', '어떻게 생각하는지 알려 주세요', '롤플레이'],
  ["That's a little bit about me", '이 정도가 제 소개예요', '자기소개'],
];

const LOOKUP: Record<string, string> = {};
const DISPLAY: Record<string, string> = {};
const USE: Record<string, string> = {};
EXPR.forEach(([en, ko, use]) => { const k = en.toLowerCase(); LOOKUP[k] = ko; DISPLAY[k] = en; USE[k] = use; });
/** 표현의 한국어 뜻. 대체 표현이면 원래 표현의 뜻을 돌려줍니다. 사전에 없으면 빈 문자열. */
export const meaning = (en: string) => { const k = String(en).toLowerCase().replace(/,$/, ''); return LOOKUP[k] || LOOKUP[baseOf(k)] || ''; };

export type Part = { t: string; x: boolean; alt: boolean; base: string };
/** 답변을 뼈대 단계별 조각으로 풉니다. round가 1 이상이면 핵심 표현을 그 회차의 대체 표현으로 바꿉니다. */
export function segments(qk: string, round = 0): { step: number; parts: Part[]; plain: string }[] {
  return (ANSWERS[qk] || []).map(line => {
    const step = +line[0] || 0, parts: Part[] = [];
    let before = '';
    line.slice(2).split('*').forEach((t, i) => {
      if (!t) return;
      if (i % 2 === 1) {
        const v = variantOf(t, round, before);
        parts.push({ t: v, x: true, alt: v.toLowerCase() !== t.toLowerCase(), base: t });
        before += v;
      } else { parts.push({ t, x: false, alt: false, base: '' }); before += t; }
    });
    return { step, parts, plain: parts.map(p => p.t).join('') };
  });
}
export const plainAnswer = (qk: string, round = 0) => segments(qk, round).map(s => s.plain).join(' ');
export const sentencesOf = (qk: string, round = 0) => plainAnswer(qk, round).match(/[^.!?]+[.!?]+/g)?.map(s => s.trim()).filter(Boolean) || [];
/** 그 답변의 핵심 표현 목록: [표현, 뜻, 대체 표현일 때 원래 표현] */
export function expressionsOf(qk: string, round = 0): [string, string, string][] {
  const seen = new Set<string>(), out: [string, string, string][] = [];
  segments(qk, round).forEach(s => s.parts.forEach(p => {
    const en = p.t.replace(/,$/, ''), k = en.toLowerCase();
    if (p.x && !seen.has(k)) { seen.add(k); out.push([en, meaning(en), p.alt ? (DISPLAY[p.base.toLowerCase()] || p.base) : '']); }
  }));
  return out;
}
/** 복습 카드에 쓸 표현 전체: 기본 표현에, 지금까지 지나온 회차의 대체 표현을 더합니다. */
export function exprPool(round: number): { en: string; ko: string; use: string; base: string; k: string }[] {
  const out = EXPR.map(([en, ko, use]) => ({ en, ko, use, base: '', k: en.toLowerCase() })), seen = new Set(out.map(x => x.k));
  for (let r = 1; r <= round; r++) EXPR.forEach(([en, ko, use]) => {
    const a = altAt(en, r), k = a.toLowerCase();
    if (a && !PLAIN.has(k) && !seen.has(k)) { seen.add(k); out.push({ en: a, ko, use, base: en, k }); }
  });
  return out;
}
/** 표현이 실제로 쓰인 추천 답변 문장 하나(복습 카드의 예문). 표시된 표현이 들어간 문장만 색인합니다. */
const EXAMPLES: Record<number, Record<string, string>> = {};
function exampleIndex(round: number): Record<string, string> {
  if (EXAMPLES[round]) return EXAMPLES[round];
  const idx: Record<string, string> = {};
  Object.keys(ANSWERS).forEach(qk => {
    const segs = segments(qk, round), full = segs.map(s => s.plain).join(' ');
    const spans: [number, number][] = []; const re = /[^.!?]+[.!?]+/g; let m: RegExpExecArray | null;
    while ((m = re.exec(full))) spans.push([m.index, m.index + m[0].length]);
    let pos = 0;
    segs.forEach(s => { s.parts.forEach(p => {
      if (p.x) { const k = p.t.toLowerCase().replace(/,$/, ''); if (!(k in idx)) { const sp = spans.find(([a, b]) => pos >= a && pos < b); if (sp) idx[k] = full.slice(sp[0], sp[1]).trim(); } }
      pos += p.t.length;
    }); pos += 1; });
  });
  return (EXAMPLES[round] = idx);
}
export function exampleFor(en: string, round = 0): string {
  const k = String(en).toLowerCase().replace(/,$/, '');
  for (let r = round; r >= 0; r--) { const hit = exampleIndex(r)[k]; if (hit) return hit; }
  return '';
}
export const alternatesOf = (en: string): string[] => (ALTS[String(en).toLowerCase()] || []).map(a => a.replace(/,$/, ''));
/** 자가 점검용: 답변에서 찾은 연결·전개 표현 */
const CONNECTORS = ['first of all', 'on top of that', 'after that', 'but then', 'luckily', 'in the end', 'since then', 'looking back', 'as a result', 'for example', 'these days', 'on the other hand', 'that\'s why', 'at that time', 'as soon as', 'because', 'so ', 'however', 'also', 'then', 'first', 'second', 'finally', 'instead', 'if that\'s not possible', 'or maybe', 'compared to', 'personally', 'in my opinion', 'to be honest', 'when i was',
  // 길게 말하기 2번의 이어 주는 말
  'and then', 'but', 'actually', 'i mean', 'the thing is', 'anyway'];
export function connectorsIn(text: string): string[] {
  const t = ' ' + String(text).toLowerCase().replace(/[’`]/g, "'") + ' ';
  const found: string[] = [];
  CONNECTORS.forEach(c => { if (new RegExp('[^a-z]' + c.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[^a-z]').test(t)) found.push(c.trim()); });
  // 'first of all'이 있으면 'first' 중복 제거
  return found.filter(c => !(c === 'first' && found.includes('first of all')) && !(c === 'then' && (found.includes('and then') || found.includes('but then'))) && !(c === 'but' && found.includes('but then')));
}
