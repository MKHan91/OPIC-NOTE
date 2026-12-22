/* AL 답변 만드는 길: ① 뼈대 → ② 한글 키워드 → ③ 영어로 짧게 → ④ 다시 길게 → ⑤ 하나로 잇기
 *
 * ① 뼈대는 레슨의 "이 순서로 말합니다"(curriculum.ts의 FRAMES)를 그대로 씁니다.
 * 뼈대 칸의 시작 말은 두 역할로 나뉩니다. 문장 틀(It was about ... ago, I decided to ...)은 ③에서,
 * 앞의 잇는 말(So, But then, Luckily, Looking back)은 ⑤에서 씁니다.
 * ④는 영어로 길게 말하기 1번(때 · 누구·어디 · 이유 · 느낌)을 칸마다 한두 문장씩 붙이는 일입니다.
 * ⑤는 칸 사이에 뼈대의 잇는 말을, 칸 안에서는 2번 이어 주는 말을 씁니다.
 */
import { ExLine, parseTpl } from './expand';
import { leadOf } from './short';

export const STAGES = ['뼈대', '한글 키워드', '영어로 짧게', '다시 길게', '하나로 잇기'];
export const STAGE_SUB = ['이 순서로 말합니다', '칸마다 한두 단어', '칸마다 한 문장', '칸마다 한두 문장 더', '잇는 말로 한 덩어리'];

/** 만드는 법 강의(답변 탭 > 만드는 법) */
export const BUILD_GUIDE = {
  lead: '레슨의 “이 순서로 말합니다”가 답변의 뼈대입니다. 뼈대 칸마다 한글 키워드를 적고, 영어로 짧게 한 문장씩 말한 뒤, 한두 문장씩 살을 붙여 길게 만들고, 잇는 말로 한 덩어리로 이어 말합니다. 처음에는 단계마다 멈춰도 괜찮습니다. 익숙해지면 ②~⑤가 머릿속에서 10초 안에 지나갑니다.',
  steps: [
    { pts: [
      '질문 유형을 알아보면 말할 순서가 정해집니다. 과거 경험이면 배경 → 사건 → 문제 → 해결 → 느낀 점입니다.',
      '시제를 정합니다. 질문의 동사를 따라갑니다. What happened면 과거, What do you usually면 현재입니다.',
      '묻는 것을 셉니다. what, where, why마다 답이 한 덩어리씩 필요합니다. 빠뜨린 것이 없는지 뼈대 칸에 하나씩 맞춰 봅니다.'] },
    { pts: [
      '뼈대 칸마다 한글 키워드를 한두 개만 적습니다. 문장으로 다 쓰면 외우게 되고, 외운 답은 티가 납니다.',
      '숫자, 이름, 장소 중 하나를 꼭 넣습니다. "자주" 대신 "일주일에 세 번"이라고 적으면 ④에서 쓸 재료가 됩니다.',
      '사실 그대로일 필요는 없습니다. 말하기 쉬운 쪽으로 바꿔도 됩니다.'] },
    { pts: [
      '칸마다 영어 한 문장만 말합니다. 주어와 동사부터, 쉬운 단어로, 열 단어 안팎이면 충분합니다.',
      '한글을 통째로 번역하지 않습니다. 어려운 한국어는 쉬운 한국어로 바꾼 뒤 영어로 옮깁니다(아래 표).',
      '뼈대 칸의 문장 틀을 빌리면 쉽습니다. 잇는 말(So, But then …)은 아직 붙이지 않습니다. ⑤에서 붙입니다.',
      '짧은 문장만 이어 말해도 질문에 대한 답은 다 들어 있습니다. 다만 30~40단어, 20초쯤이라 AL 분량에는 모자랍니다.'] },
    { pts: [
      '짧은 문장마다 한두 문장을 덧붙입니다. 무엇을 붙일지는 길게 말하기 1번의 네 가지로 스스로 묻습니다. 언제? 누구와·어디서? 왜? 기분은?',
      '예를 들기(For example), 풀어 말하기(I mean), 그다음 일(And then)도 좋은 살입니다.',
      '덧붙인 문장도 짧게 끊습니다. 한 문장에 정보 하나씩이 말하기 쉽습니다.',
      '칸마다 두 문장씩만 붙여도 다섯 칸이면 열 문장이 늘어 1분이 넘는 분량이 됩니다.'] },
    { pts: [
      '칸이 바뀌는 자리에 뼈대의 잇는 말을 붙입니다. 과거 경험이면 So → But then → Luckily → Looking back입니다. 듣는 사람이 이야기의 흐름을 따라옵니다.',
      '칸 안의 문장은 길게 말하기 2번의 이어 주는 말(and then, because, so, but)로 잇습니다.',
      '마지막 칸은 정리 신호로 엽니다(Looking back, That\'s why, So). 끝이 분명해야 답이 완성돼 보입니다.',
      '말하다 막히면 4번 시간 버는 말(Well, Let me think)로 버티고, 틀리면 I mean으로 고쳐 이어 갑니다. 다 이었으면 3번처럼 세 번 말해 입에 붙입니다.'] },
  ] as { pts: string[] }[],
  /** AL 기준과 이 방법을 잇는 설명(만드는 법 화면 아래쪽) */
  why: [
    ['문단으로 말하기', '③ 한 문장을 ④에서 문단으로 키웁니다.'],
    ['문장을 이어 말하기', '⑤에서 칸 사이와 칸 안을 잇는 말로 연결합니다.'],
    ['시제 지키기', '① 뼈대에서 시제를 정하고 끝까지 지킵니다.'],
    ['돌발 상황 풀기', '롤플레이 12번 뼈대(상황 → 사과 → 대안 → 의견 묻기)로 연습합니다.'],
  ] as [string, string][],
};

/* ---------- ⑤ 칸 사이 잇는 말: 칸마다 고를 수 있는 말(맨 앞이 기본, ''은 잇는 말 없이) ---------- */
export const JOINS: Record<string, string[][]> = {
  desc: [['Well,', ''], ['First of all,', 'Also,', ''], ['Personally,', 'Most of all,', ''], ["That's why", 'So', 'Anyway,']],
  routine: [['', 'Well,'], ['First,', 'Usually,', ''], ['But', 'However,', 'Sometimes,'], ['Honestly,', 'Overall,', '']],
  exp: [['', 'Well,'], ['So', 'And then,', 'One day,'], ['But then,', 'Suddenly,', 'Unfortunately,'], ['Luckily,', 'In the end,', 'So'], ['Looking back,', 'Since then,', 'In the end,']],
  compare: [['', 'In the past,', 'Well,'], ['But these days,', 'Now,', 'On the other hand,'], ["I think that's mainly because", 'I think', ''], ['Personally,', 'Honestly,', 'Overall,']],
  issue: [['', 'Well,', 'These days,'], ["I think it's because", 'This is because', ''], ['As a result,', 'Because of this,', 'So'], ['In my opinion,', 'Personally,', 'Honestly,']],
  rp11: [['Hi,', ''], ['First,', 'Also,', ''], ['Okay,', 'Great,', '']],
  rp12: [['Hi,', 'Excuse me,', ''], ['', 'Unfortunately,'], ['So', 'If possible,', 'First,'], ['', 'So']],
  versus: [['', 'Well,'], ['On the other hand,', 'But', ''], ['I think', 'Overall,', ''], ['Personally,', 'Honestly,', 'So']],
  intro: [['Hi,', 'Well,', ''], ["I'd say", 'Also,', ''], ['In my free time,', 'Also,', ''], ['Anyway,', 'So', '']],
};

/* ---------- ④ 살 붙이기 문장 틀: 칸마다 한두 개 ({종류|한국어 안내|영어 예}) ----------
 * 종류가 키워드 사전(expand.ts)에 있으면 그 칸의 한글 키워드에서 찾은 영어를 힌트로 보여 줍니다.
 */
export const GROW: Record<string, [string, string][][]> = {
  exp: [
    [['누구·어디', 'I was {where|어디에|at the movie theater} {who|누구와|with my close friend}.'], ['그때 기분', 'At that time, I was feeling {feelP|그때 기분이나 상태|really tired}.']],
    [['이유', 'I did that because {why|왜 그랬는지|I wanted to relax}.'], ['그다음', 'And then, we {act|그다음 한 일|bought some popcorn}.']],
    [['느낌', 'Honestly, I felt {feelP|그때 기분|really embarrassed}.'], ['자세히', 'I mean, {why|자세히 무슨 일이었는지|the power went out}.']],
    [['누가 도왔나', 'It was thanks to {helper|누구 덕분인지|a kind staff member}.'], ['결과', 'So in the end, we {act|결국 어떻게 됐는지|watched the rest of the movie}.']],
    [['느낌', 'Honestly, it was {feelWas|어땠는지|an unforgettable experience}.'], ['그 뒤로', 'Since then, I always {actP|그 뒤로 하는 일|check the reviews first}.']],
  ],
  desc: [
    [['얼마나', "I've liked it for {dur|얼마나 됐는지|about five years}."], ['누구와', 'I usually enjoy it {who|누구와|with my close friend}.']],
    [['또', 'On top of that, it has {feat|또 다른 특징|a great view of the river}.'], ['예', 'For example, {ex|예를 들면|the last one I saw had a shocking ending}.']],
    [['이유', 'I like it because {whyP|왜|it helps me relieve stress}.'], ['느낌', 'It makes me feel {feelP|기분이 어떤지|so relaxed}.']],
    [['얼마나 자주', 'I enjoy it {freq|얼마나 자주|almost every weekend}.'], ['나에게', "To me, it's {feelWas|나에게 어떤 것인지|a big part of my life}."]],
  ],
  routine: [
    [['누구·어디', 'I usually do it {where|어디서|at a park near my place} {who|누구와|with my dog}.'], ['언제', "It's mostly {time|주로 언제|after work}."]],
    [['그다음', 'After that, I {actP|그다음 하는 일|grab a coffee}.'], ['얼마나', 'It usually takes {dur|얼마나 걸리는지|about an hour}.']],
    [['이유', "That's because {whyP|왜|it rains a lot these days}."], ['그래도', 'Still, I try to {actP|그래도 하는 일|stretch at home}.']],
    [['느낌', 'Honestly, it makes me feel {feelP|기분이 어떤지|so relaxed}.'], ['자세히', 'I mean, {whyP|자세히|I sleep much better at night}.']],
  ],
  compare: [
    [['누가', 'Back then, {people|누가|most people} used to {pastAct|그때 하던 일|buy CDs}.'], ['예', 'For example, {ex|예를 들면|we had to line up for tickets}.']],
    [['또', 'Also, {people|요즘 누가|most people} {nowAct|요즘 하는 일|stream movies at home}.'], ['얼마나', "It's much {cmp|얼마나 달라졌는지|faster and easier} than before."]],
    [['예', 'For example, {ex|예를 들면|now we can do everything with one app}.'], ['또 다른 이유', 'On top of that, {whyP|또 다른 이유|people are busier than before}.']],
    [['이유', "That's because {whyP|왜|I can save a lot of time}."], ['그래도', 'But to be honest, I miss {miss|그리운 것|the old small theaters}.']],
  ],
  issue: [
    [['누구에게', "It's a big problem for {people|누구에게|many families} {where|어디서|in apartment buildings}."], ['얼마나 자주', 'You can hear about it {seen|어디서 듣는지|on the news almost every day}.']],
    [['또 다른 이유', 'On top of that, {whyP|또 다른 이유|streaming is cheap and easy}.'], ['예', 'For example, {ex|예를 들면|a movie ticket costs fifteen dollars now}.']],
    [['누구에게', "It's especially hard for {people|누구에게|small business owners}."], ['그래서', 'Because of this, {people|누가|many people} {nowAct|어떻게 하는지|just stay home}.']],
    [['예', 'For example, {ex|내 주변 사례|my friend watches everything at home now}.'], ['내 생각', 'Honestly, I feel {opinion|내 생각|we need clearer rules}.']],
  ],
  rp11: [
    [['언제', "I'm planning to {plan|하려는 일|see a movie with my friend} {whenR|언제|this Saturday}."]],
    [['어디', 'Also, I was wondering {whereQ|어디인지 묻기|where the theater is}.'], ['얼마', 'And how much {costQ|얼마인지 묻기|are the tickets}?']],
    [['다음 할 일', "Thanks for your help. I'll {next|다음에 할 일|book the tickets online}."]],
  ],
  rp12: [
    [['무슨 일', 'I {act|무슨 일이 있었는지|bought two tickets online} {when|언제|yesterday}.']],
    [['이유', "That's because {why|왜|I have to work late that day}."]],
    [['다른 방법', "If that's not possible, could I {alt|다른 해결책|get a refund}?"], ['또 다른 방법', 'Or maybe I could {alt2|세 번째 방법|come back tomorrow}.']],
    [['한 번 더 사과', "Again, I'm really sorry about {what|무엇에 대해|the trouble}."]],
  ],
  versus: [
    [['언제 좋은지', "It's great when {whyP|언제 좋은지|I want to relax}."], ['예', 'For example, {ex|예를 들면|I listen to ballads before bed}.']],
    [['언제 좋은지', "It's great when {whyP|언제 좋은지|I need some energy}."], ['예', 'For example, {ex|예를 들면|people dance to it at parties}.']],
    [['자세히', 'I mean, {whyP|자세히|one calms me down, and the other wakes me up}.'], ['공통점', 'But they also have one thing in common: {same|공통점|both are fun}.']],
    [['이유', "That's because {whyP|왜|I can focus on the lyrics}."], ['그래도', 'Still, I {actP|그래도 하는 일|listen to dance music at the gym}.']],
  ],
  intro: [
    [['사는 곳', 'I live {where|어디에|in Seoul} {who|누구와|with my family}.'], ['얼마나', "I've been doing this job for {dur|얼마나 됐는지|about five years}."]],
    [['평일', 'On weekdays, I {actP|평일에 하는 일|go to work early and come home late}.']],
    [['이유', 'I enjoy it because {whyP|왜|it helps me relieve stress}.'], ['얼마나 자주', 'I do it {freq|얼마나 자주|almost every weekend}.']],
    [['바라는 것', 'Someday, I hope to {goal|바라는 것|travel abroad more often}.']],
  ],
};
/**
 * 살 붙이기 틀의 한국어 뜻(예를 넣은 문장). GROW와 같은 자리에 하나씩 둡니다.
 * {종류|한국어 예}는 영어 틀의 같은 종류 빈칸과 짝이라, 화면에서 같은 번호(①, ②)를 붙여 보여 줍니다.
 */
export const GROW_KO: Record<string, string[][]> = {
  exp: [
    ['저는 {who|친한 친구와} {where|영화관에} 있었어요.', '그때 저는 {feelP|정말 피곤한} 상태였어요.'],
    ['{why|좀 쉬고 싶어서} 그렇게 했어요.', '그다음에 우리는 {act|팝콘을 좀 샀어요}.'],
    ['솔직히 저는 {feelP|정말 당황스러웠어요}.', '그러니까, {why|전기가 나간 거예요}.'],
    ['{helper|친절한 직원} 덕분이었어요.', '그래서 결국 우리는 {act|영화를 끝까지 봤어요}.'],
    ['솔직히 {feelWas|잊지 못할 경험}이었어요.', '그 뒤로 저는 항상 {actP|후기부터 확인해요}.'],
  ],
  desc: [
    ['좋아한 지 {dur|5년쯤} 됐어요.', '보통 {who|친한 친구와} 즐겨요.'],
    ['게다가 {feat|강이 아주 잘 보이는 경치}도 있어요.', '예를 들어, {ex|지난번에 본 건 결말이 충격적이었어요}.'],
    ['{whyP|스트레스를 푸는 데 도움이 돼서} 좋아요.', '덕분에 {feelP|아주 편안한} 기분이 들어요.'],
    ['{freq|거의 주말마다} 즐겨요.', '저에게 그건 {feelWas|삶의 큰 부분}이에요.'],
  ],
  routine: [
    ['보통 {where|집 근처 공원에서} {who|우리 개와} 해요.', '주로 {time|퇴근 후}에 해요.'],
    ['그다음에 저는 {actP|커피를 한 잔 사요}.', '보통 {dur|한 시간쯤} 걸려요.'],
    ['{whyP|요즘 비가 많이 오기} 때문이에요.', '그래도 {actP|집에서 스트레칭을} 하려고 해요.'],
    ['솔직히 덕분에 {feelP|아주 편안한} 기분이 들어요.', '그러니까, {whyP|밤에 잠을 훨씬 잘 자요}.'],
  ],
  compare: [
    ['그때는 {people|대부분의 사람들이} {pastAct|CD를 사곤} 했어요.', '예를 들어, {ex|표를 사려면 줄을 서야 했어요}.'],
    ['또 요즘은 {people|대부분의 사람들이} {nowAct|집에서 스트리밍으로 영화를 봐요}.', '예전보다 훨씬 {cmp|빠르고 쉬워요}.'],
    ['예를 들어, {ex|이제는 앱 하나로 다 할 수 있어요}.', '게다가 {whyP|사람들이 예전보다 바빠졌어요}.'],
    ['{whyP|시간을 많이 아낄 수 있기} 때문이에요.', '하지만 솔직히 {miss|옛날의 작은 극장들}이 그리워요.'],
  ],
  issue: [
    ['{where|아파트에 사는} {people|많은 가족}에게 큰 문제예요.', '{seen|거의 매일 뉴스에서} 그 이야기를 들을 수 있어요.'],
    ['게다가 {whyP|스트리밍은 싸고 쉬워요}.', '예를 들어, {ex|요즘 영화표가 15달러나 해요}.'],
    ['특히 {people|작은 가게 사장님들}에게 힘든 일이에요.', '이것 때문에 {people|많은 사람들이} {nowAct|그냥 집에 있어요}.'],
    ['예를 들어, {ex|제 친구는 이제 뭐든 집에서 봐요}.', '솔직히 저는 {opinion|더 분명한 규칙이 필요하다고} 느껴요.'],
  ],
  rp11: [
    ['{whenR|이번 토요일에} {plan|친구와 영화를 볼} 계획이에요.'],
    ['그리고 {whereQ|극장이 어디에 있는지} 궁금해요.', '그리고 {costQ|표가} 얼마인가요?'],
    ['도와주셔서 감사해요. {next|온라인으로 표를 예매}할게요.'],
  ],
  rp12: [
    ['{when|어제} {act|온라인으로 표를 두 장 샀어요}.'],
    ['{why|그날 늦게까지 일해야 하기} 때문이에요.'],
    ['그게 안 되면 {alt|환불받을} 수 있을까요?', '아니면 {alt2|내일 다시 올} 수도 있어요.'],
    ['다시 한번 {what|불편을 드려서} 정말 죄송해요.'],
  ],
  versus: [
    ['{whyP|쉬고 싶을} 때 아주 좋아요.', '예를 들어, {ex|저는 자기 전에 발라드를 들어요}.'],
    ['{whyP|힘이 필요할} 때 아주 좋아요.', '예를 들어, {ex|사람들은 파티에서 그 음악에 맞춰 춤을 춰요}.'],
    ['그러니까, {whyP|하나는 마음을 가라앉혀 주고, 다른 하나는 잠을 깨워 줘요}.', '하지만 둘에게는 공통점도 하나 있어요. {same|둘 다 재미있다는 거예요}.'],
    ['{whyP|가사에 집중할 수 있기} 때문이에요.', '그래도 저는 {actP|헬스장에서는 댄스 음악을 들어요}.'],
  ],
  intro: [
    ['저는 {where|서울에서} {who|가족과} 살아요.', '이 일을 한 지 {dur|5년쯤} 됐어요.'],
    ['평일에는 {actP|일찍 출근하고 늦게 퇴근해요}.'],
    ['{whyP|스트레스를 푸는 데 도움이 돼서} 즐겨요.', '{freq|거의 주말마다} 해요.'],
    ['언젠가는 {goal|해외여행을 더 자주 가고} 싶어요.'],
  ],
};
/** 살 붙이기 틀 하나의 한국어 뜻을 글과 빈칸으로 나눕니다. 빈칸 번호(b)는 영어 틀에서 같은 종류 빈칸의 순서입니다. */
export function growKo(frame: string, slot: number, li: number): (string | { b: number; t: string })[] {
  const s = ((GROW_KO[frame] || [])[slot] || [])[li], L = growLines(frame, slot)[li];
  if (!s || !L) return [];
  const out: (string | { b: number; t: string })[] = [];
  let last = 0;
  s.replace(/\{(\w+)\|([^}]+)\}/g, (all: string, k: string, t: string, at: number) => {
    if (at > last) out.push(s.slice(last, at));
    out.push({ b: L.blanks.findIndex(x => x.k === k), t });
    last = at + all.length;
    return all;
  });
  if (last < s.length) out.push(s.slice(last));
  return out;
}
const growCache: Record<string, ExLine[]> = {};
/** 칸 하나의 살 붙이기 문장 틀 */
export function growLines(frame: string, slot: number): ExLine[] {
  const key = frame + ':' + slot;
  if (growCache[key]) return growCache[key];
  const g = (GROW[frame] || [])[slot] || [];
  return (growCache[key] = g.map(([cat, s]) => parseTpl(cat, s)));
}

/* ---------- ⑤ 칸 사이 잇는 말 붙이기 ---------- */
/** 문장 첫머리에 와도 대문자로 두는 말(사람 이름은 다 알 수 없어 흔한 것만 둡니다) */
const KEEP = /^(?:I|I'm|I've|I'd|I'll|OPIc|Korea|Korean|Koreans|Seoul|Busan|Jeju|Japan|Japanese|English|Christmas|Chuseok|Netflix|YouTube|Google|Instagram|Samsung|Apple|Starbucks|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|January|February|March|April|May|June|July|August|September|October|November|December|Mr|Mrs|Ms|Dr)$/;
function lowerFirst(t: string) {
  const w = (/^[A-Za-z']+/.exec(t) || [''])[0];
  if (!w || KEEP.test(w) || /[A-Z]/.test(w.slice(1))) return t;
  return t.charAt(0).toLowerCase() + t.slice(1);
}
const capFirst = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const words = (t: string) => t.toLowerCase().replace(/[^a-z' ]/g, ' ').split(/\s+/).filter(Boolean);
/** 글이 이미 이 잇는 말처럼 시작하는지(같은 말을 두 번 붙이지 않으려고) */
export function startsLike(text: string, joint: string) {
  const a = words(text), b = words(joint), n = Math.min(2, b.length);
  return n > 0 && a.length >= n && a.slice(0, n).join(' ') === b.slice(0, n).join(' ');
}
/** 칸의 글 앞에 잇는 말을 붙입니다. 잇는 말이 없으면 첫 글자만 대문자로 둡니다. */
export function joinText(joint: string, text: string) {
  const t = String(text || '').replace(/\s+/g, ' ').trim();
  if (!t) return '';
  return joint ? `${joint} ${lowerFirst(t)}` : capFirst(t);
}
/** 기본 잇는 말: 글이 이미 잇는 말로 시작하면 붙이지 않습니다(내 말 그대로). */
export function defaultJoin(frame: string, slot: number, text: string) {
  const opts = (JOINS[frame] || [])[slot] || [''], t = String(text || '').trim();
  if (!t) return opts[0];
  if (leadOf(t).lead) return '';
  if (opts.some(o => o && startsLike(t, o))) return '';
  return opts[0];
}

/* ---------- 추천 답변 문단의 잇는 말 찾기 ---------- */
/** 칸을 여는 뼈대 시작 말(잇는 말이 없을 때): [찾는 말, 하는 일] */
const SIGNS: Record<string, ([RegExp, string] | null)[]> = {
  desc: [[/^when it comes to [^,]+,/i, '주제를 꺼내며 바로 답합니다'], null, [/^(?:what i like most is|my favorite [a-z]+ is)\b/i, '좋아하는 점을 꺼내는 말로 칸을 엽니다'], null],
  routine: [[/^(?:i usually|whenever i [^,]+,|during my [^,]+,)/i, '얼마나 자주, 언제 하는지로 바로 답합니다'], null, [/^on (?:sundays|saturdays|weekends),/i, '평소와 다른 때를 먼저 꺼냅니다'], null],
  exp: [[/^(?:i still remember|it happened|yes, i have\.|about [a-z ]+ ago,|i (?:first )?(?:started|learned|became)\b)/i, '언제 있었던 일인지로 바로 답합니다'], null, [/^(?:it turned out|the first day was)\b/i, '무슨 일이 생겼는지로 넘어갑니다'], null, null],
  compare: [[/^(?:when i (?:was|first)[^,]*,|[a-z]+ years ago,)/i, '예전 이야기로 시작합니다'], null, [/^(?:i think [^.]{0,40}?because|the biggest difference is|[a-z ]{0,25}changed mainly because)\b/i, '바뀐 이유를 꺼내는 말로 칸을 엽니다'], null],
  issue: [[/^one issue people often talk about is\b/i, '이슈를 소개하는 말로 시작합니다'], [/^i think it'?s because\b/i, '원인을 꺼내는 말로 칸을 엽니다'], null, null],
  rp11: [[/^hi, (?:i'm calling to ask about|it's me\.|i'm looking for|i'd like to)/i, '왜 연락했는지로 시작합니다'], null, [/^okay,/i, '대화를 정리하는 말로 칸을 엽니다']],
  rp12: [[/^(?:excuse me,|hi, (?:it's me\.|i'm calling because|i need to))/i, '무슨 문제인지로 시작합니다'], [/^i'm (?:really )?sorry, but\b/i, '미안한 마음부터 말합니다'], null, [/^(?:which option works best for you\?|let me know what you think\.)/i, '상대 의견을 묻는 말로 닫습니다']],
  versus: [[/^let me (?:start with|compare)\b/i, '첫 번째 대상으로 시작합니다'], null, [/^the biggest difference is\b/i, '차이를 꺼내는 말로 칸을 엽니다'], null],
  intro: [[/^hi,/i, '인사하며 시작합니다'], [/^i'd say i'm\b/i, '어떤 사람인지 꺼내는 말로 칸을 엽니다'], [/^in my free time,/i, '취미를 꺼내는 말로 칸을 엽니다'], null],
};
/** 잇는 말이 하는 일 */
const LINK_USE: Record<string, string> = {
  'so': '앞 칸의 결과로 이어질 때', 'and then': '그다음 일로 넘어갈 때', 'then': '그다음 일로 넘어갈 때', 'but then': '예상과 다른 일로 넘어갈 때', 'but': '앞과 다른 이야기로 넘어갈 때',
  'luckily': '해결로 넘어갈 때', 'fortunately': '해결로 넘어갈 때', 'thankfully': '해결로 넘어갈 때', 'in the end': '결과로 마무리할 때', 'finally': '마지막 일로 넘어갈 때',
  'looking back': '돌아보며 느낀 점을 말할 때', 'when i look back': '돌아보며 느낀 점을 말할 때', 'thinking back': '돌아보며 느낀 점을 말할 때', 'since then': '그 뒤로 달라진 것을 말할 때',
  'at first': '처음 상황부터 꺼낼 때', 'one day': '사건을 꺼낼 때', 'first of all': '하나씩 꺼내기 시작할 때', 'first': '하나씩 꺼내기 시작할 때', 'to begin with': '하나씩 꺼내기 시작할 때',
  "that's why": '앞에서 말한 이유를 받아 정리할 때', "so that's why": '앞에서 말한 이유를 받아 정리할 때', 'this is why': '앞에서 말한 이유를 받아 정리할 때',
  'personally': '내 생각으로 넘어갈 때', 'in my opinion': '내 생각으로 넘어갈 때', 'as for me': '내 이야기로 넘어갈 때', 'these days': '요즘 이야기로 넘어갈 때', 'nowadays': '요즘 이야기로 넘어갈 때',
  'in the past': '예전 이야기로 시작할 때', 'as a result': '결과와 영향을 말할 때', 'because of this': '결과와 영향을 말할 때', 'on the other hand': '다른 쪽으로 넘어갈 때', 'however': '앞과 다른 이야기로 넘어갈 때',
  'to be honest': '솔직한 느낌을 말할 때', 'honestly': '솔직한 느낌을 말할 때', 'i mean': '앞 말을 풀어 다시 말할 때', 'well': '말을 꺼낼 때 쓰는 시간 버는 말', 'actually': '의외의 사실을 덧붙일 때',
  'also': '덧붙일 때', 'on top of that': '덧붙일 때', 'in addition': '덧붙일 때', 'plus': '덧붙일 때', 'besides': '덧붙일 때', 'for example': '예를 들 때', 'for instance': '예를 들 때',
  'anyway': '이야기를 정리할 때', 'of course': '당연한 이야기를 덧붙일 때', 'after that': '그다음 일로 넘어갈 때', 'afterwards': '그다음 일로 넘어갈 때', 'again': '한 번 더 말할 때',
};
const normLead = (l: string) => l.toLowerCase().replace(/[,\s]+$/g, '').replace(/\s+/g, ' ').trim();
export interface Joint { text: string; len: number; kind: 'link' | 'sign' | 'none'; why: string }
/**
 * 추천 답변 문단(뼈대 칸 하나)이 어떤 말로 앞 칸과 이어지는지.
 * 문단 첫머리의 잇는 말(But then, Looking back …)을 먼저 찾고, 없으면 뼈대 시작 말(What I like most is …)을 찾습니다.
 */
export function jointOf(frame: string, slot: number, plain: string): Joint {
  const { lead, rest } = leadOf(plain), sg = (SIGNS[frame] || [])[slot];
  const sm = sg ? sg[0].exec(rest) : null, sign = sm ? sm[0] : '';
  const raw = (lead + sign).replace(/\s+$/, ''), len = raw.length;
  if (lead) {
    const k = normLead(lead), first = normLead(leadOf(lead).lead || lead);
    const use = LINK_USE[k] || LINK_USE[first] || (k.split(' ').length > 1 ? LINK_USE[k.split(' ').slice(-2).join(' ')] : '') || '앞 칸과 이어 주는 말';
    const why = slot === 0 ? `${sg && sign ? sg[1] : '질문에 바로 답하며 시작합니다'} (‘${lead.trim().replace(/,$/, '')}’: ${use})` : use;
    return { text: raw, len, kind: 'link', why };
  }
  if (sign && sg) return { text: raw, len, kind: 'sign', why: sg[1] };
  return { text: '', len: 0, kind: 'none', why: slot === 0 ? '질문에 바로 답하며 시작합니다' : '앞 칸 이야기를 이어받아 잇는 말 없이 바로 시작합니다' };
}

/* ---------- ④ 붙인 살 찾기: 긴 문단에 있고 짧은 문장에는 없는 것 ---------- */
const ADDS: [string, RegExp][] = [
  ['때', /\b(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten|a few|a couple of)\s+(?:minutes?|hours?|days?|weeks?|months?|years?|times?)\b|\b(?:ago|yesterday|tonight|tomorrow|weekends?|weekdays?|last (?:week|month|year|summer|winter|spring|fall|night|time)|every (?:day|week|month|year|morning|night|evening)|in the (?:morning|evening|afternoon)|at night|once|twice|mornings?|evenings?|(?:mon|tues|wednes|thurs|fri|satur|sun)days?|at that time|that day|on the (?:first|second|third|last) day|right (?:before|after)|earlier|before|after)\b/i],
  ['누구·어디', /\b(?:with|by) (?:my|a|an|some|our|his|her|two|three|the)\b|\b(?:friends?|family|coworkers?|colleagues?|mother|mom|father|dad|parents|brother|sister|wife|husband|kids|children|cousins?|grandparents|staff|owner|manager|teacher|trainer|neighbors?|boyfriend|girlfriend|alone|myself|people)\b|\b(?:at|in|near|along|to|on) (?:the |a |my |our |this |that )?(?:home|house|apartment|office|work|school|theater|cinema|park|river|beach|gym|pool|restaurant|cafe|station|airport|hotel|store|shop|market|mall|street|city|town|country|island|mountain|field|room|counter|bank|hospital|lake|phone|app|online|internet)\b/i],
  ['이유', /\b(?:because|since(?! then)|that'?s why|the reason|due to)\b/i],
  ['결과', /,\s*so\b|\bso\s+(?:I|we|he|she|they|it|my|the|people)\b|\b(?:as a result|ended up|turned out|in the end)\b/i],
  ['느낌', /\b(?:felt|feel|feels|feeling|happy|sad|excited|nervous|scared|worried|relieved|proud|embarrassed|surprised|disappointed|frustrated|stressed|tired|bored|angry|upset|glad|grateful|refreshed|relaxed|comfortable|amazing|terrible|awesome|wonderful|great|fun|funny|exciting|boring|annoying|awkward|memorable|unforgettable|special|perfect|beautiful|delicious|lucky|calm|peaceful|happier|better|love|loved|enjoy|enjoyed|miss|favorite|worth|convenient|easier|appreciate|laugh|helps me|makes me)\b/i],
  ['예', /\bfor (?:example|instance)\b|\bsuch as\b/i],
  ['다른 면', /\b(?:but|however|although|though|still|instead|even so)\b/i],
  ['순서', /\b(?:and then|after that|then|next|finally|later|as soon as)\b/i],
];
const catsIn = (t: string) => ADDS.filter(([, re]) => re.test(t)).map(([k]) => k);
const wcount = (t: string) => String(t || '').split(/\s+/).filter(Boolean).length;
/**
 * 길게 만든 문단에서 짧은 문장에는 없던 살의 종류(때, 누구·어디, 이유, 결과, 느낌, 예, 다른 면, 순서).
 * 찾은 종류가 없어도 문장이 꽤 늘었으면 '자세히'로 셉니다. long에는 문단 첫머리의 잇는 말을 뺀 글을 넘깁니다.
 */
export function addsOf(short: string, long: string): string[] {
  const s = catsIn(short || ''), out = catsIn(long || '').filter(k => s.indexOf(k) < 0);
  if (!out.length && wcount(long) >= wcount(short) + 4) out.push('자세히');
  return out;
}
