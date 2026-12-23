// 질문마다 맞는 답변 순서: 칸 이름, 안내 질문, 한글 예시 이야기 세 가지, 시작 말, 잇는 말.
// 과거 경험 질문은 묻는 것이 서로 달라 네 종류로 나눕니다(문제가 생긴 일, 기억에 남는 일, 시작한 이야기, 최근에 한 일).
import { FRAMES } from '../curriculum';
import { APPROACH } from './think';
import { JOINS } from './build';
import { leadOf } from './short';
import { A1, type AskRow } from './ask1';
import { A2 } from './ask2';

export const ASKS: Record<string, AskRow> = { ...A1, ...A2 };
export const EXP_KINDS = ['trouble', 'memo', 'first', 'recent'] as const;
/** 질문이나 유형만 아는 자리에서도 쓸 수 있게 qk는 없어도 됩니다. */
export interface QRef { qk?: string; frame: string }
export interface Slot { name: string; start: string; ask: string; ex: string[] }

/** 과거 경험의 종류: 이름, 기본 칸 이름과 시작 말, 칸 앞의 잇는 말, 말하는 요령 */
export const KIND: Record<string, { ko: string; ask: string; steps: [string, string][]; joins: string[][]; how: string }> = {
  trouble: { ko: '문제가 생긴 일', ask: '무슨 일이 있었고 어떻게 해결했나요?', steps: FRAMES.exp.steps, joins: JOINS.exp, how: APPROACH.exp.how },
  memo: { ko: '기억에 남는 일', ask: '가장 기억에 남는 ○○는 무엇인가요?',
    steps: [['언제, 누구와', 'It was about ... ago, and I was with ...'], ['그날 한 일', 'At that time, we were ...ing ...'], ['가장 기억나는 순간', 'And then, the most memorable part was when ...'], ['그다음', 'In the end, we ...'], ['기억에 남은 까닭', 'Looking back, it was special because ...']],
    joins: [['', 'Well,'], ['At that time,', 'So', 'And then,', 'One day,'], ['And then,', 'But then,', 'Suddenly,'], ['In the end,', 'After that,', 'So'], ['Looking back,', "That's why", 'Since then,']],
    how: '언제 누구와 있었는지로 시작해서 가장 기억나는 순간 하나를 크게 말하고, 왜 기억에 남는지로 닫습니다. 큰 문제가 없었어도 됩니다.' },
  first: { ko: '처음 시작한 이야기', ask: '어떻게 시작했고 어떻게 달라졌나요?',
    steps: [['시작한 때', 'I first started ... about ... ago.'], ['계기', 'One day, my ... told me to ...'], ['처음의 어려움', 'But at first, it was hard because ...'], ['나아진 과정', 'After that, I ... little by little.'], ['지금', 'These days, I ...']],
    joins: [['', 'Well,'], ['One day,', 'So', ''], ['But at first,', 'At first,', 'Honestly,'], ['After that,', 'But then,', 'Luckily,'], ['These days,', 'Now,', 'Looking back,']],
    how: '언제 왜 시작했는지에서 지금까지 시간 순서로 갑니다. 처음과 지금이 어떻게 달라졌는지가 핵심입니다.' },
  recent: { ko: '최근에 한 일', ask: '마지막으로 ○○했을 때 무엇을 했나요?',
    steps: [['언제, 누구와', 'It was last ..., and I was with ...'], ['한 일', 'First, we ...'], ['달라진 점', 'But then, ...'], ['그다음', 'After that, we ...'], ['느낌', 'Honestly, it was ...']],
    joins: [['', 'Well,'], ['First,', 'So', ''], ['But then,', 'And then,', 'Suddenly,'], ['After that,', 'So', 'In the end,'], ['Honestly,', 'Overall,', 'Looking back,']],
    how: '한 일을 순서대로 말합니다. 큰 사건은 없어도 되고, 예상과 달랐던 작은 일 하나면 이야기가 살아납니다.' },
};
/** 이 순서가 그 유형의 질문에 맞는 까닭(② 화면) */
const WHY: Record<string, string> = {
  trouble: '뜻밖의 일을 묻는 질문이라, 문제와 해결이 가운데에 옵니다.',
  memo: '왜 기억에 남는지 묻는 질문이라, 기억나는 순간 하나를 가운데에 둡니다. 큰 문제가 없었어도 됩니다.',
  first: '시작한 이야기를 묻는 질문이라, 계기에서 지금까지 시간 순서로 갑니다.',
  recent: '무엇을 했는지 차례로 묻는 질문입니다. 큰 사건은 필요 없습니다.',
  desc: '지금 어떤지 그려 달라는 질문이라 사건이 필요 없습니다. 먼저 답하고, 모습을 그려 줍니다.',
  routine: '평소에 어떻게 하는지 묻는 질문이라, 하는 순서대로 말합니다.',
  compare: '예전과 지금을 묻는 질문이라, 둘로 나눠 말한 뒤 까닭과 생각으로 닫습니다.',
  versus: '둘을 견주는 질문이라, 하나씩 말한 뒤 가장 큰 차이를 짚습니다.',
  issue: '사회 이야기를 묻는 질문이라, 무슨 일인지에서 까닭, 영향, 내 생각으로 갑니다.',
  rp11: '전화해서 물어보는 역할이라, 왜 연락했는지 밝히고 바로 질문합니다.',
  rp12: '문제를 풀어야 하는 역할이라, 상황을 말하고 다른 방법을 두세 가지 내놓습니다.',
  intro: '나를 소개하는 질문이라, 하는 일에서 성격, 취미로 넓혀 갑니다.',
};
/** 질문의 이야기에 더 맞는 시작 말: 질문 → [칸 번호, 시작 말] */
const START_AT: Record<string, [number, string][]> = {
  'c1-mon2': [[3, 'What I like most is ... It really helps me ...']],
  'c1-tue1': [[0, 'I watched it about ... ago.'], [1, 'I chose it because ... It was about ...'], [3, 'In the end, ...'], [4, 'Looking back, I still remember it because ...']],
  'c1-a2': [[1, 'When I ..., I noticed that ...']],
  'c1-b1': [[0, 'It was about ... ago, when I ...'], [1, 'I looked for ... because ...'], [2, 'But at first, it was hard because ...'], [3, 'Luckily, the video ...'], [4, 'Since then, I always ...']],
  'c1-b2': [[0, 'When I first used the Internet, I ...']],
  'c2-b1': [[0, 'About ... ago, I used to ...'], [1, 'So I decided to ... because ...']],
  'c2-b2': [[0, 'In the past, people used to ...']],
  'c3-mon2': [[0, 'I usually start preparing about ... before the trip.']],
  'c3-tue1': [[0, 'About ... ago, I went to ... with ...'], [1, 'As soon as we arrived, we ...']],
  'c3-a2': [[0, 'It was about ... ago, and we went to ... for ...'], [1, 'We ordered ..., and ...']],
  'c3-fri1': [[0, 'In the past, I used to ... when I traveled.']],
  'c3-b2': [[0, 'In the past, buses and subways used to ...']],
  'c4-mon1': [[2, 'My favorite ... is ... because ...']],
  'c4-tue1': [[0, 'I first became interested in music when I was ...'], [1, 'One day, my ... gave me ...']],
  'c4-tue2': [[0, 'About ... ago, I went to ... with ...'], [1, 'Before it started, we ...']],
  'c4-fri2': [[0, 'These days, many people ... instead of ...'], [2, 'As a result, some people say ..., but others worry that ...']],
  'c4-a1': [[2, 'The feature I use most is ... because ...']],
  'c4-b1': [[0, 'About ... ago, I went shopping for ...'], [1, 'I went to ... with ...'], [3, 'In the end, I bought ...']],
  'c4-b2': [[0, 'In the past, people used to ...']],
  'c5-tue1': [[0, 'I first learned to ... when I was ...'], [1, 'I started because ...'], [3, 'Luckily, my ... helped me by ...']],
  'c5-fri1': [[0, 'When I first started exercising, I used to ...']],
  'c5-a1': [[2, 'Personally, I usually ... on ...'], [3, "Honestly, I think it's ..."]],
  'c5-a2': [[1, 'So I put ... in ...']],
  'c6-mon2': [[0, 'When I travel abroad, I usually ...'], [3, 'What I like most is ... because ...']],
  'c6-tue1': [[0, 'About ... ago, I went to ... with ...'], [1, 'Before we left, I was really ... because ...'], [4, 'Looking back, that trip ...']],
  'c6-fri1': [[0, 'In the past, I used to ... when I went abroad.']],
  'c6-a1': [[2, 'Personally, I like that my family ...'], [3, 'For me, it is ...']],
  'c6-a2': [[0, 'When I was ..., my family went to ... for ...'], [1, 'At that time, I was ...ing with ...']],
  'c6-b2': [[0, 'In the past, people used to ... at the bank.']],
  'c7-a1': [[3, "So that's why people here ..."]],
  'c7-tue1': [[0, 'I first learned to ... when I was ...'], [1, 'My ... taught me how to ...'], [4, 'Looking back, I was so ..., and these days I still ...']],
  'c7-tue2': [[0, 'About ... ago, I ... in ...'], [1, 'At that time, we were ...'], [4, 'Looking back, it was unforgettable because ...']],
  'c7-a2': [[0, 'About ... ago, I went to ... with ...'], [1, 'At that time, the weather was ..., and we were ...ing ...'], [2, 'But then, ...'], [4, 'Since then, I always ...']],
  'c7-b1': [[1, 'When I ..., I noticed that ...']],
  'c8-mon2': [[0, 'During my vacation at home, I usually spend time with ...'], [2, 'But I also need time ...']],
  'c8-tue1': [[0, 'It was last ..., and I took ... days off because ...'], [1, 'First, I ...'], [3, 'After that, I ...']],
  'c8-tue2': [[0, 'About ... ago, I planned to ... at home.'], [1, 'At that time, I was ...ing ...'], [3, 'So we ...']],
  'c8-a1': [[0, "I'd like to talk about my ..., who ..."], [1, 'First of all, he or she is ...'], [2, 'When we meet, we usually ...'], [3, "That's why I feel ..."]],
  'c8-a2': [[0, "It was about ... ago, and it was my ...'s ..."], [1, 'We got ready by ...ing ...']],
  'c8-b1': [[0, 'About ... ago, I went to ...'], [1, 'At that time, I was ... because ...'], [4, 'Looking back, I was glad that ...']],
  's-i1': [[3, "Anyway, I'm studying English because ..."]],
  's-m1': [[2, 'My favorite ... is ... because ...']],
};

const cache: Record<string, Slot[]> = {};
/** 경험 질문의 종류. 다른 유형은 빈 문자열 */
export function kindOf(q: QRef): string {
  if (q.frame !== 'exp') return '';
  const k = (ASKS[q.qk || ''] || [])[0];
  return KIND[k] ? k : 'trouble';
}
/** 질문에 맞춘 칸들: 이름, 시작 말, 안내 질문, 한글 예시 셋. 모르는 질문이면 유형의 기본 칸 */
export function stepsOf(q: QRef): Slot[] {
  const fr = FRAMES[q.frame] ? q.frame : 'exp', key = `${fr}:${q.qk || ''}`;
  if (cache[key]) return cache[key];
  const k = kindOf({ qk: q.qk, frame: fr }), base: [string, string][] = k ? KIND[k].steps : FRAMES[fr].steps, row = ASKS[q.qk || ''], at = START_AT[q.qk || ''] || [], ok = !!row && row.length === base.length + 1;
  return cache[key] = base.map(([name, start], i) => {
    const p = ok ? row[i + 1].split('|') : [], s = ok ? at.find(x => x[0] === i) : null;
    return { name: (p[0] || '').trim() || name, start: s ? s[1] : start, ask: (p[1] || '').trim() || APPROACH[fr].asks[i] || '', ex: p.slice(2).map(x => x.trim()).filter(Boolean) };
  });
}
/** 칸 앞에 붙일 잇는 말들(첫 번째가 기본). 시작 말이 잇는 말로 열리면 그 말을 기본으로 둡니다. */
export function joinsOf(q: QRef, i: number): string[] {
  const k = kindOf(q), base = ((k ? KIND[k].joins : JOINS[q.frame]) || [])[i] || [''];
  if (!(START_AT[q.qk || ''] || []).some(x => x[0] === i)) return base;
  const st = stepsOf(q)[i], lead = st ? leadOf(st.start).lead.replace(/\s+$/, '') : '';
  return [lead, ...base].filter((x, n, all) => all.indexOf(x) === n);
}
/** 화면에 적는 유형 이름: 과거 경험은 종류까지 */
export const typeKo = (q: QRef) => (FRAMES[q.frame] || FRAMES.exp).ko + (q.qk && kindOf(q) ? ` · ${KIND[kindOf(q)].ko}` : '');
export const howOf = (q: QRef) => { const k = kindOf(q); return k ? KIND[k].how : (APPROACH[q.frame] || APPROACH.exp).how; };
export const whyOf = (q: QRef) => WHY[kindOf(q) || q.frame] || '';
