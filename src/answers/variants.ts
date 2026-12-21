// 표현 변형 엔진의 재료.
// 8주 사이클이 한 바퀴 돌 때마다(9주째, 17주째, …) 질문 문형과 추천 답변의 핵심 표현을 바꿉니다.
// AI 없이 동작합니다. 여기 있는 대체 표현은 원래 표현 자리에 그대로 넣어도
// 문법과 뜻이 맞는 것만 골라 직접 써 둔 것이고, scripts/validate.ts가 모든 조합을 검사합니다.

/** 원래 표현(소문자) → 대체 표현들. 회차마다 [원래, 대체1, 대체2, …] 순서로 돌아갑니다. */
export const ALTS: Record<string, string[]> = {
  // 묘사
  'when it comes to': ['as for', 'speaking of', 'in terms of'],
  "i'd say": ['I would say', 'I guess', 'I have to say'],
  'first of all': ['To begin with', 'First off', 'To start with'],
  'on top of that': ['In addition', "What's more", 'Besides'],
  'what i like most is': ['The best part is', 'What I love most is', 'The thing I like most is'],
  "that's why": ['This is why', 'That is the reason', 'For that reason,'],
  'to be honest': ['Honestly', 'Frankly', 'To tell you the truth'],
  'i mean': ['You know', 'In other words', 'What I mean is'],
  'for example': ['For instance', 'To give you an example', 'As an example'],
  'as for me': ['In my case', 'As for myself'],
  // 습관
  'i usually': ['I normally', 'I typically', 'I tend to'],
  'after that': ['Then', 'Next', 'Afterwards'],
  'once or twice a week': ['a couple of times a week', 'one or two times a week'],
  'it really helps me': ['It allows me to', "It's a great way for me to", 'It makes it easier for me to'],
  'whenever': ['Every time', 'Each time', 'Any time'],
  'i make sure to': ['I always try to', 'I never forget to', "I'm careful to"],
  'in my free time': ['in my spare time', 'when I have free time', "whenever I'm free"],
  // 과거 경험
  'i still remember': ['I can still remember', "I'll never forget", 'I clearly remember'],
  'at that time': ['Back then', 'Around that time', 'At the time'],
  'but then': ['However', 'And then'],
  'something unexpected happened': ['something surprising happened', "things didn't go as planned", 'something went wrong'],
  'luckily': ['Fortunately', 'Thankfully', 'To my relief'],
  'looking back': ['When I look back', 'Thinking back', 'In hindsight'],
  'it turned out': ['It turned out that', 'I found out that', 'As it turned out,'],
  'as soon as': ['The moment', 'Right after', 'The minute'],
  'i had never': ["I'd never", "I hadn't ever"],
  'in the end': ['Ultimately', 'When all was said and done', 'After all that'],
  'since then': ['Ever since then', 'From that day on', 'After that experience'],
  'to make matters worse': ['Even worse', 'Worse still', 'What was worse'],
  'i had no choice but to': ['I was forced to', 'All I could do was', 'I simply had to'],
  'it was worth it': ['It was worth the effort', 'It was totally worth it', 'It paid off'],
  'i was so relieved': ['I felt so relieved', 'It was such a relief', 'I was really relieved'],
  'i was really embarrassed': ['I felt really embarrassed', 'I was so embarrassed', 'It was really embarrassing'],
  'i realized that': ['It hit me that', 'It dawned on me that', 'I came to realize that'],
  'i learned that': ['This taught me that', 'That experience showed me that', 'The lesson was that'],
  'before i knew it': ['In no time', 'Very soon', 'Almost without noticing'],
  // 비교·변화
  'these days': ['Nowadays', 'Today', 'Now'],
  'compared to': ['Compared with', 'In contrast to', 'In comparison with'],
  'the biggest difference is': ['The main difference is', 'The key difference is', "What's really different is"],
  'mainly because': ['mostly because', 'largely because', 'primarily because'],
  'on the other hand': ['On the flip side', 'In contrast'],
  'both of them': ['both', 'the two of them'],
  'personally': ['For my part', 'Speaking for myself', 'Speaking personally'],
  // 이슈
  'more and more people': ['a growing number of people', 'an increasing number of people', 'many more people'],
  'one issue people often talk about is': ['One thing people often discuss is', 'A common concern these days is', 'One problem that often comes up is'],
  "i think it's because": ['The main reason is that', 'This is probably because', 'I believe the reason is that'],
  'as a result': ['Because of this', 'Consequently', 'For this reason'],
  'in my opinion': ['In my view', 'From my perspective', 'As I see it'],
  // 롤플레이
  "i'm calling to ask about": ["I'm calling to find out about", "I'd like to ask about", 'I have a few questions about'],
  'could you tell me': ['Can you tell me', 'Would you mind telling me', 'May I ask'],
  'i was wondering if': ["I'd like to know if", 'I wanted to ask if', "I'm curious if"],
  "i'd also like to know": ['I also want to know', "I'm also wondering", 'Please also tell me'],
  'thanks for your help': ['Thank you for your help', 'I really appreciate your help', 'Thanks a lot for the information'],
  "there's a problem with": ["there's an issue with", "I've run into a problem with", 'I have a problem with'],
  "i'm really sorry, but": ["I'm so sorry, but", 'I apologize, but', 'I hate to say this, but'],
  "if that's not possible": ["If that doesn't work", "If that's difficult", "If that's not an option"],
  'how about': ['what about', 'would you consider', 'would you be okay with'],
  'or maybe': ['Or perhaps', 'Another option is that', 'Alternatively,'],
  'which option works best for you': ['Which one would you prefer', 'Which of these is easiest for you', 'What would be the best solution'],
  'let me know what you think': ['Tell me what you think', 'Just let me know your thoughts', 'Let me know what works for you'],
  // 자기소개
  "that's a little bit about me": ["That's a quick snapshot of who I am", "That's me in a nutshell", "So that's who I am"],
};

/** 답안에는 쓰지만 복습 카드로는 만들지 않는 아주 쉬운 대체어 */
export const PLAIN = new Set(['then', 'next', 'now', 'today', 'both']);

/** 대체 표현(소문자, 끝 쉼표 제외) → 원래 표현(소문자) */
export const ALT_BASE: Record<string, string> = {};
const norm = (s: string) => String(s).toLowerCase().replace(/,$/, '');
Object.keys(ALTS).forEach(base => ALTS[base].forEach(a => { const k = norm(a); if (!(k in ALT_BASE)) ALT_BASE[k] = base; }));
export const baseOf = (en: string) => ALT_BASE[norm(en)] || '';

/** 문장 안 위치에 맞게 첫 글자의 대소문자를 맞춥니다. I, I'd, I'm 같은 말은 건드리지 않습니다. */
function fitCase(alt: string, sentenceStart: boolean) {
  if (sentenceStart) return alt.charAt(0).toUpperCase() + alt.slice(1);
  if (/^I(?![a-z])/.test(alt)) return alt;
  return alt.charAt(0).toLowerCase() + alt.slice(1);
}
/** 이번 회차에 쓸 표현. before는 같은 줄에서 이 표현 앞에 놓인 글입니다. */
export function variantOf(original: string, round: number, before: string): string {
  const alts = ALTS[original.toLowerCase()];
  if (!round || !alts || !alts.length) return original;
  const idx = round % (alts.length + 1);
  if (idx === 0) return original;
  const start = !before.trim() || /[.!?]["')\]]?\s*$/.test(before);
  return fitCase(alts[idx - 1], start);
}
/** 회차 r에 그 표현이 무엇으로 바뀌는지(바뀌지 않으면 빈 문자열). 복습 카드 목록에 씁니다. */
export function altAt(base: string, round: number): string {
  const alts = ALTS[base.toLowerCase()];
  if (!round || !alts || !alts.length) return '';
  const idx = round % (alts.length + 1);
  return idx === 0 ? '' : alts[idx - 1].replace(/,$/, '');
}

/* ---------- 질문 문형 바꾸기 ---------- */
export const Q_RULES: [string, string[]][] = [
  ["I'd like to give you a situation and ask you to act it out.", ['Here is a situation for you to act out.', 'Let me give you a situation to act out.', 'I am going to give you a situation to act out.']],
  ["I'm sorry, but there is a problem you need to resolve.", ['Unfortunately, there is a problem you have to solve.', 'There is a problem that you need to deal with.', "I'm afraid there is a problem you need to handle."]],
  ["That's the end of the situation.", ['That is the end of the role play.', 'The situation is now over.', 'That concludes the situation.']],
  ['You indicated in the survey that you', ['In the survey, you said that you', 'You mentioned in the survey that you', 'According to your survey, you']],
  ['You indicated that you', ['You said that you', 'You mentioned that you', 'In the survey, you said you']],
  ['Tell me the whole story.', ['Tell me everything that happened.', 'Walk me through what happened.', 'Describe the experience from beginning to end.']],
  ['Tell me what happened', ['Explain what happened', 'Please tell me what happened', 'Describe what happened']],
  ['Tell me about', ['Please describe', "I'd like to hear about", 'Talk to me about']],
  ['Describe ', ['Tell me about ', 'Talk about ', 'Please describe ']],
  ['in as much detail as possible', ['with as many details as you can', 'as specifically as you can', 'in detail']],
  ['Give me specific examples.', ['Please include specific examples.', 'Use specific examples.', 'Support your answer with examples.']],
  ['Give me some examples.', ['Please include some examples.', 'Use some examples.', 'Support your answer with examples.']],
];
const Q_MAP: Record<string, string[]> = {};
Q_RULES.forEach(([from, to]) => { Q_MAP[from] = to; });
const Q_RE = new RegExp(Q_RULES.map(r => r[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g');
/** 회차에 맞춰 질문의 말머리와 지시문을 바꿉니다. 묻는 내용은 그대로입니다. */
export function varyQuestion(text: string, round: number): string {
  if (!round) return text;
  return text.replace(Q_RE, m => { const alts = Q_MAP[m]; const idx = round % (alts.length + 1); return idx === 0 ? m : alts[idx - 1]; });
}
/** 회차 이름 */
export const roundName = (r: number) => r ? `변형 ${r}회차` : '기본';
