/* 영어로 길게 말하기 연습
 *
 * 1번  키워드 하나를 영어 4개의 문장으로 늘리기(때 · 누구·어디 · 이유 · 느낌)
 * 2번  이어 주는 말 10개를 하루 두 개씩 익히기
 * 3번  같은 답을 세 번 말하기(화면은 main.ts)
 * 4번  막힐 때 시간 버는 말
 *
 * AI 없이 동작합니다. 질문 유형마다 영어 문장 틀 네 개를 두고, 사용자가 적은 한글 키워드에서
 * 아는 말을 찾아 빈칸 힌트로 보여 줍니다. 힌트는 빈칸을 대신 채우지 않습니다(사용자가 직접 씁니다).
 */

export const HANGUL = /[ㄱ-ㅎㅏ-ㅣ가-힣]/;

/* ---------- 1번: 문장 틀 ----------
 * {종류|한국어 안내|영어 예} 가 빈칸 하나입니다. 종류는 힌트를 찾을 때 씁니다.
 * 빈칸으로 문장을 시작하지 않습니다(빈칸 앞에 늘 고정된 말이 있어야 대문자 걱정이 없습니다).
 */
const TPL: Record<string, [string, string][]> = {
  past: [
    ['때', 'It was {when|언제|about two years ago}.'],
    ['누구·어디', 'I was {where|어디에|at the movie theater} {who|누구와|with my close friend}.'],
    ['이유', 'I {act|무엇을 했는지|picked an action movie} because {why|왜|I love car chases}.'],
    ['느낌', 'Honestly, it was {feelWas|어땠는지|way better than I expected}.'],
  ],
  present: [
    ['때', 'I usually {actP|무엇을 하는지|go to the park} {freq|얼마나 자주|about twice a week}.'],
    ['누구·어디', 'I usually do it {where|어디서|at a park near my place} {who|누구와|with my dog}.'],
    ['이유', 'I like it because {whyP|왜|it helps me clear my head}.'],
    ['느낌', 'Honestly, it makes me feel {feelP|기분이 어떤지|so relaxed}.'],
  ],
  compare: [
    ['예전', 'Back {pastWhen|예전 언제|when I was in college}, I used to {pastAct|그때 하던 일|buy CDs}.'],
    ['요즘', 'But these days, {people|요즘 누가|most people} {nowAct|요즘 하는 일|stream music on their phones}.'],
    ['이유', "I think that's mainly because {whyP|왜 바뀌었는지|smartphones made it so easy}."],
    ['느낌', "Personally, I feel {opinion|내 생각|it's much more convenient now}."],
  ],
  issue: [
    ['이슈', 'These days, people often talk about {issue|어떤 이슈|noise between floors}.'],
    ['누구에게', "It's a big problem for {people|누구에게|many families} {where|어디서|in apartment buildings}."],
    ['이유', "I think it's happening because {whyP|왜 생기는지|the walls are pretty thin}."],
    ['내 생각', 'Honestly, I feel {opinion|내 생각|we need clearer rules}.'],
  ],
  rp12: [
    ['상황', "Hi, I'm calling about {what|무엇 때문에|the concert tickets} for {whenR|언제 것인지|this Friday}."],
    ['사과', "I'm really sorry, but {who2|누가|my friend and I} can't {act2|무엇을 못 하는지|make it}."],
    ['이유', "That's because {why|왜|I have to work late that day}."],
    ['대안', 'Is there any way I could {alt|원하는 해결책|change it to Saturday}?'],
  ],
  rp11: [
    ['용건', "Hi, I'm calling to ask about {what|무엇을 묻는지|your yoga class}."],
    ['때', 'First, could you tell me {whenQ|언제인지 묻기|what time it starts}?'],
    ['어디', 'Also, I was wondering {whereQ|어디인지 묻기|where the class is held}.'],
    ['얼마', 'And how much {costQ|얼마인지 묻기|is it per month}?'],
  ],
  versus: [
    ['첫째', "Let me start with {a|첫 번째 대상|watching movies at home}. It's {aTrait|그 특징|really comfortable}."],
    ['둘째', 'On the other hand, {b|두 번째 대상|going to a theater} is {bTrait|그 특징|much more exciting}.'],
    ['차이', 'The biggest difference is {diff|가장 큰 차이|the screen and the sound}.'],
    ['내 선택', 'Personally, I prefer {pick|내 선택|the theater} because {whyP|왜|I love the big screen}.'],
  ],
  intro: [
    ['하는 일', "These days, I'm {nowDoing|요즘 하는 일|working as a researcher}."],
    ['사는 곳', 'I live {where|어디에|in Seoul} {who|누구와|with my family}.'],
    ['취미', 'In my free time, I {actP|쉬는 날 하는 일|play soccer} because {whyP|왜|it helps me relieve stress}.'],
    ['성격', "Honestly, I'd say I'm {person|어떤 사람인지|a pretty easygoing person}."],
  ],
};
const MODE: Record<string, string> = { exp: 'past', desc: 'present', routine: 'present', compare: 'compare', issue: 'issue', rp12: 'rp12', rp11: 'rp11', versus: 'versus', intro: 'intro' };
/** 질문 유형에 맞는 시제 안내 */
export const MODE_TENSE: Record<string, string> = { past: '과거시제', present: '현재시제', compare: '과거와 현재', issue: '현재시제', rp12: '전화로 말하기', rp11: '전화로 묻기', versus: '현재시제', intro: '현재시제' };
export const modeOf = (frame: string) => MODE[frame] || 'past';

export interface Blank { k: string; cue: string; ex: string }
export interface ExLine { cat: string; parts: (string | Blank)[]; blanks: Blank[] }
const cache: Record<string, ExLine[]> = {};
/** 문장 틀 하나를 고정된 말과 빈칸으로 나눕니다. ({종류|한국어 안내|영어 예}) */
export function parseTpl(cat: string, s: string): ExLine {
  const parts: (string | Blank)[] = [], blanks: Blank[] = [];
  let last = 0;
  s.replace(/\{(\w+)\|([^|}]+)\|([^}]+)\}/g, (all: string, k: string, cue: string, ex: string, at: number) => {
    if (at > last) parts.push(s.slice(last, at));
    const b = { k, cue, ex };
    parts.push(b); blanks.push(b);
    last = at + all.length;
    return all;
  });
  if (last < s.length) parts.push(s.slice(last));
  return { cat, parts, blanks };
}
export function linesFor(frame: string): ExLine[] {
  const m = modeOf(frame);
  if (cache[m]) return cache[m];
  return (cache[m] = TPL[m].map(([cat, s]) => parseTpl(cat, s)));
}
/** 빈칸 값 다듬기: 공백 정리, 끝의 문장부호 빼기(문장 틀이 붙여 줍니다) */
export const cleanBlank = (v: any) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().replace(/[.!?。]+$/, '').trim();
/** 빈칸이 모두 영어로 채워졌으면 완성 문장, 아니면 빈 문자열 */
export function sentenceOf(L: ExLine, vals: any[]): string {
  let bi = 0, out = '';
  for (const p of L.parts) {
    if (typeof p === 'string') { out += p; continue; }
    const v = cleanBlank(vals && vals[bi]); bi++;
    if (!v || HANGUL.test(v)) return '';
    out += v;
  }
  return out.charAt(0).toUpperCase() + out.slice(1);
}

/* ---------- 1번: 키워드에서 힌트 찾기 ---------- */
type Entry = [RegExp, Record<string, string>, string?];
const A = (past: string, base: string) => ({ act: past, actP: base, pastAct: base, nowAct: base });
const NUM: Record<string, number> = { 한: 1, 두: 2, 세: 3, 네: 4, 다섯: 5, 여섯: 6, 일곱: 7, 여덟: 8, 아홉: 9, 열: 10 };
const EN_NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
const toN = (s: string) => (/^\d+$/.test(s) ? +s : NUM[s] || 0);
const nWord = (n: number) => (n <= 20 ? EN_NUM[n] : String(n));
const SEASON: Record<string, string> = { 봄: 'spring', 여름: 'summer', 가을: 'fall', 겨울: 'winter' };
const DAY: Record<string, string> = { 월: 'Monday', 화: 'Tuesday', 수: 'Wednesday', 목: 'Thursday', 금: 'Friday', 토: 'Saturday', 일: 'Sunday' };
const UNIT: Record<string, string> = { 년: 'year', 해: 'year', 달: 'month', 개월: 'month', 주: 'week', 주일: 'week', 일: 'day' };

/** 숫자가 들어가 표를 만들기 어려운 말: 2년 전, 일주일에 두 번, 지난 여름, 금요일 */
function dynamic(t: string): { from: string; f: Record<string, string>; g: string }[] {
  const out: { from: string; f: Record<string, string>; g: string }[] = [];
  const ago = /(\d+|한|두|세|네|다섯|여섯|일곱|여덟|아홉|열)\s*(년|해|개월|달|주일|주|일)\s*(?:쯤|정도)?\s*전/.exec(t);
  if (ago) {
    const n = toN(ago[1]), u = UNIT[ago[2]];
    if (n && u) { const p = n === 1 ? `a ${u}` : `${nWord(n)} ${u}s`; out.push({ from: ago[0], f: { when: `about ${p} ago`, pastWhen: `${p} ago` }, g: 't' }); }
  }
  const fq = /(일주일|1주일|한\s?주|한\s?달|1달|하루)에\s*(\d+|한|두|세|네|다섯)\s*번/.exec(t);
  if (fq) {
    const n = toN(fq[2]), per = /달/.test(fq[1]) ? 'a month' : /하루/.test(fq[1]) ? 'a day' : 'a week';
    if (n) out.push({ from: fq[0], f: { freq: `${n === 1 ? 'once' : n === 2 ? 'twice' : nWord(n) + ' times'} ${per}` }, g: 'f' });
  }
  const ls = /지난\s?(봄|여름|가을|겨울)/.exec(t);
  if (ls) out.push({ from: ls[0], f: { when: `last ${SEASON[ls[1]]}`, pastWhen: `last ${SEASON[ls[1]]}` }, g: 't' });
  const sv = /(봄|여름|가을|겨울)\s?(휴가|방학)/.exec(t);
  if (sv) out.push({ from: sv[0], f: { when: `during my ${SEASON[sv[1]]} vacation`, freq: `every ${SEASON[sv[1]]}` }, g: 't3' });
  else { const se = /(봄|여름|가을|겨울)(에|마다|이면|철)/.exec(t); if (se) out.push({ from: se[0], f: { when: `last ${SEASON[se[1]]}`, freq: `every ${SEASON[se[1]]}` }, g: 't3' }); }
  const wd = /(월|화|수|목|금|토|일)요일/.exec(t);
  if (wd) out.push({ from: wd[0], f: { whenR: `this ${DAY[wd[1]]}`, freq: `on ${DAY[wd[1]]}s` }, g: 'r' });
  // '토요일로 바꾸고 싶다'처럼 바꿀 날을 말한 경우만 해결책 힌트로 씁니다.
  const to = /(월|화|수|목|금|토|일)요일로/.exec(t);
  if (to) out.push({ from: to[0], f: { alt: `move it to ${DAY[to[1]]}` }, g: 'al' });
  return out;
}

/* 순서가 중요합니다: 같은 묶음(세 번째 값)에서는 처음 맞는 것 하나만 씁니다. 자세한 말을 먼저 둡니다. */
const GL: Entry[] = [
  // 때
  [/일주일\s?전/, { when: 'about a week ago', pastWhen: 'a week ago' }, 't'],
  [/재작년/, { when: 'two years ago', pastWhen: 'two years ago' }, 't'],
  [/작년|지난\s?해/, { when: 'last year', pastWhen: 'last year' }, 't'],
  [/올해/, { when: 'earlier this year' }, 't'],
  [/지난\s?달/, { when: 'last month' }, 't'],
  [/지난\s?주말/, { when: 'last weekend' }, 't'],
  [/지난\s?주/, { when: 'last week' }, 't'],
  [/그저께|그제/, { when: 'the day before yesterday' }, 't'],
  [/어제/, { when: 'yesterday' }, 't'],
  [/어렸을\s?때|어릴\s?때|어린\s?시절|꼬마/, { when: 'when I was a kid', pastWhen: 'when I was a kid' }, 't2'],
  [/초등학생|초등학교|초딩/, { when: 'when I was in elementary school', pastWhen: 'in elementary school' }, 't2'],
  [/중학생|중학교|중딩/, { when: 'when I was in middle school', pastWhen: 'in middle school' }, 't2'],
  [/고등학생|고등학교|고딩/, { when: 'when I was in high school', pastWhen: 'in high school' }, 't2'],
  [/대학생|대학교|대학\s?(때|시절)|대학원/, { when: 'when I was in college', pastWhen: 'in college' }, 't2'],
  [/20대|이십\s?대/, { pastWhen: 'in my twenties' }, 't2'],
  [/신입|처음\s?입사|입사/, { when: 'when I first started working', pastWhen: 'when I first started working' }, 't2'],
  [/군대|군\s?복무/, { when: 'when I was in the army', pastWhen: 'in the army' }, 't2'],
  [/추석/, { when: 'during the Chuseok holidays' }, 't3'],
  [/설날|구정/, { when: 'during the Lunar New Year holidays' }, 't3'],
  [/연휴|명절/, { when: 'during the holidays' }, 't3'],
  [/크리스마스/, { when: 'on Christmas', whenR: 'Christmas Eve' }, 't3'],
  [/생일/, { when: 'on my birthday' }, 't3'],
  [/새해/, { when: "on New Year's Day" }, 't3'],
  [/연말/, { when: 'at the end of the year' }, 't3'],
  [/휴가/, { when: 'during my vacation' }, 't3'],
  [/방학/, { when: 'during vacation' }, 't3'],
  // 예약한 날
  [/내일/, { whenR: 'tomorrow' }, 'r'],
  [/모레/, { whenR: 'the day after tomorrow' }, 'r'],
  [/오늘/, { whenR: 'tonight' }, 'r'],
  [/다음\s?주말|이번\s?주말/, { whenR: 'this weekend' }, 'r'],
  [/다음\s?주/, { whenR: 'next week' }, 'r'],
  [/다음\s?달/, { whenR: 'next month' }, 'r'],
  // 얼마나 자주
  [/거의\s?매일/, { freq: 'almost every day' }, 'f'],
  [/매일\s?아침|아침마다/, { freq: 'every morning' }, 'f'],
  [/매일|날마다/, { freq: 'every day' }, 'f'],
  [/주말/, { freq: 'on weekends', when: 'on a weekend', whenR: 'this weekend' }, 'f'],
  [/매주|일주일마다|주마다/, { freq: 'every week' }, 'f'],
  [/가끔|종종|이따금/, { freq: 'once in a while' }, 'f'],
  [/자주/, { freq: 'pretty often' }, 'f'],
  [/퇴근\s?(후|하고|길)/, { freq: 'after work' }, 'f2'],
  [/출근\s?(전|길)|출퇴근/, { freq: 'on my way to work' }, 'f2'],
  [/점심/, { freq: 'during my lunch break' }, 'f2'],
  [/저녁/, { freq: 'in the evening' }, 'f2'],
  [/아침/, { freq: 'in the morning' }, 'f2'],
  [/자기\s?전|밤에|밤마다/, { freq: 'at night before bed' }, 'f2'],
  // 어디
  [/영화관|극장|시네마|CGV|메가박스|롯데시네마/i, { where: 'at the movie theater' }, 'w'],
  [/집\s?근처\s?공원|동네\s?공원|아파트\s?공원/, { where: 'at a park near my place' }, 'w'],
  [/한강/, { where: 'at Han River Park' }, 'w'],
  [/공원/, { where: 'at the park' }, 'w'],
  [/헬스장|체육관|피트니스/, { where: 'at the gym' }, 'w'],
  [/수영장/, { where: 'at the swimming pool' }, 'w'],
  [/축구장|운동장|풋살장/, { where: 'at the soccer field' }, 'w'],
  [/바다|해변|해수욕장|비치/, { where: 'at the beach' }, 'w'],
  [/(^|\s)산(에|으로)|뒷산|등산|산\s?정상|북한산|한라산|설악산|지리산/, { where: 'in the mountains' }, 'w'],
  [/캠핑장/, { where: 'at a campsite' }, 'w'],
  [/카페|커피숍|스타벅스/, { where: 'at a cafe' }, 'w'],
  [/식당|레스토랑|맛집/, { where: 'at a restaurant' }, 'w'],
  [/콘서트|공연/, { where: 'at a concert' }, 'w'],
  [/호텔|숙소|리조트|에어비앤비/, { where: 'at a hotel' }, 'w'],
  [/공항/, { where: 'at the airport' }, 'w'],
  [/기차|KTX/i, { where: 'on the train' }, 'w'],
  [/지하철/, { where: 'on the subway' }, 'w'],
  [/버스/, { where: 'on the bus' }, 'w'],
  [/차\s?안|차에서|내\s?차|운전/, { where: 'in my car' }, 'w'],
  [/회사|사무실|직장/, { where: 'at work' }, 'w'],
  [/집\s?근처/, { where: 'near my place' }, 'w'],
  [/집에서|우리\s?집|집콕|집에|집으로/, { where: 'at home' }, 'w'],
  [/동네/, { where: 'in my neighborhood' }, 'w'],
  [/아파트/, { where: 'in apartment buildings' }, 'w'],
  [/제주/, { where: 'on Jeju Island' }, 'w2'],
  [/부산/, { where: 'in Busan' }, 'w2'],
  [/강릉/, { where: 'in Gangneung' }, 'w2'],
  [/경주/, { where: 'in Gyeongju' }, 'w2'],
  [/여수/, { where: 'in Yeosu' }, 'w2'],
  [/전주/, { where: 'in Jeonju' }, 'w2'],
  [/속초/, { where: 'in Sokcho' }, 'w2'],
  [/서울/, { where: 'in Seoul' }, 'w2'],
  [/도쿄/, { where: 'in Tokyo' }, 'w2'],
  [/오사카/, { where: 'in Osaka' }, 'w2'],
  [/후쿠오카/, { where: 'in Fukuoka' }, 'w2'],
  [/교토/, { where: 'in Kyoto' }, 'w2'],
  [/일본/, { where: 'in Japan' }, 'w2'],
  [/방콕/, { where: 'in Bangkok' }, 'w2'],
  [/태국/, { where: 'in Thailand' }, 'w2'],
  [/다낭/, { where: 'in Da Nang' }, 'w2'],
  [/베트남/, { where: 'in Vietnam' }, 'w2'],
  [/괌/, { where: 'in Guam' }, 'w2'],
  [/하와이/, { where: 'in Hawaii' }, 'w2'],
  [/뉴욕/, { where: 'in New York' }, 'w2'],
  [/미국/, { where: 'in the U.S.' }, 'w2'],
  [/파리/, { where: 'in Paris' }, 'w2'],
  [/런던/, { where: 'in London' }, 'w2'],
  [/유럽/, { where: 'in Europe' }, 'w2'],
  [/대만|타이베이/, { where: 'in Taiwan' }, 'w2'],
  [/중국|상하이|베이징/, { where: 'in China' }, 'w2'],
  [/싱가포르/, { where: 'in Singapore' }, 'w2'],
  [/호주|시드니/, { where: 'in Australia' }, 'w2'],
  [/필리핀|세부/, { where: 'in the Philippines' }, 'w2'],
  [/해외/, { where: 'abroad' }, 'w2'],
  // 누구와
  [/혼자/, { who: 'by myself', who2: 'I' }, 'p'],
  [/여자\s?친구|여친/, { who: 'with my girlfriend', who2: 'my girlfriend and I' }, 'p'],
  [/남자\s?친구|남친/, { who: 'with my boyfriend', who2: 'my boyfriend and I' }, 'p'],
  [/친한\s?친구|베프|절친/, { who: 'with my close friend', who2: 'my friend and I' }, 'p'],
  [/친구들/, { who: 'with my friends', who2: 'my friends and I' }, 'p'],
  [/친구/, { who: 'with my friend', who2: 'my friend and I' }, 'p'],
  [/가족/, { who: 'with my family', who2: 'my family and I' }, 'p'],
  [/부모님/, { who: 'with my parents', who2: 'my parents and I' }, 'p'],
  [/엄마|어머니/, { who: 'with my mom', who2: 'my mom and I' }, 'p'],
  [/아빠|아버지/, { who: 'with my dad', who2: 'my dad and I' }, 'p'],
  [/남동생/, { who: 'with my younger brother', who2: 'my brother and I' }, 'p'],
  [/여동생/, { who: 'with my younger sister', who2: 'my sister and I' }, 'p'],
  [/동생/, { who: 'with my younger brother / with my younger sister', who2: 'my brother and I / my sister and I' }, 'p'],
  [/오빠|친형|(^|\s)형(이랑|하고|과|와|\s|$)/, { who: 'with my older brother', who2: 'my brother and I' }, 'p'],
  [/누나|언니/, { who: 'with my older sister', who2: 'my sister and I' }, 'p'],
  [/아내|와이프|부인/, { who: 'with my wife', who2: 'my wife and I' }, 'p'],
  [/남편/, { who: 'with my husband', who2: 'my husband and I' }, 'p'],
  [/아들/, { who: 'with my son', who2: 'my son and I' }, 'p'],
  [/우리\s?딸|(^|\s)딸(이랑|하고|과|와|\s|$)/, { who: 'with my daughter', who2: 'my daughter and I' }, 'p'],
  [/아이들|애들|아이랑|아이와|아기/, { who: 'with my kids', who2: 'my kids and I' }, 'p'],
  [/동료|팀원|직장\s?사람|회사\s?사람/, { who: 'with my coworkers', who2: 'my coworkers and I' }, 'p'],
  [/동호회|모임|클럽/, { who: 'with people from my club', who2: 'my club members and I' }, 'p'],
  [/강아지|반려견|우리\s?개/, { who: 'with my dog', who2: 'my dog and I' }, 'p'],
  [/룸메/, { who: 'with my roommate', who2: 'my roommate and I' }, 'p'],
  // 누가(이슈·비교의 주어)
  [/요즘\s?사람|사람들|대부분/, { people: 'most people' }, 'pp'],
  [/젊은|20대|청년|MZ/i, { people: 'young people' }, 'pp'],
  [/아이들|어린이|애들/, { people: 'kids' }, 'pp'],
  [/학생/, { people: 'students' }, 'pp'],
  [/직장인|회사원/, { people: 'office workers' }, 'pp'],
  [/노인|어르신|나이\s?드신/, { people: 'older people' }, 'pp'],
  [/가족|가정/, { people: 'many families' }, 'pp'],
  [/이웃|주민/, { people: 'neighbors' }, 'pp'],
  [/관광객|여행객/, { people: 'tourists' }, 'pp'],
  [/운전자/, { people: 'drivers' }, 'pp'],
  [/나는|저는/, { people: 'I' }, 'pp'],
  // 무엇을 했는지(영화 장르를 먼저)
  [/액션/, A('watched an action movie', 'watch action movies'), 'a'],
  [/공포|호러/, A('watched a horror movie', 'watch horror movies'), 'a'],
  [/코미디|코메디/, A('watched a comedy', 'watch comedies'), 'a'],
  [/로맨스|로맨틱|멜로/, A('watched a romantic movie', 'watch romantic movies'), 'a'],
  [/애니|만화\s?영화/, A('watched an animated movie', 'watch animated movies'), 'a'],
  [/SF|에스에프|공상\s?과학/i, A('watched a sci-fi movie', 'watch sci-fi movies'), 'a'],
  [/스릴러/, A('watched a thriller', 'watch thrillers'), 'a'],
  [/다큐/, A('watched a documentary', 'watch documentaries'), 'a'],
  [/마블|히어로/, A('watched a superhero movie', 'watch superhero movies'), 'a'],
  [/넷플릭스|OTT/i, A('watched Netflix', 'watch Netflix'), 'a'],
  [/유튜브/, A('watched YouTube videos', 'watch YouTube videos'), 'a'],
  [/드라마/, A('watched a drama series', 'watch dramas'), 'a'],
  [/영화/, A('watched a movie', 'watch movies'), 'a'],
  [/콘서트|공연|페스티벌/, A('went to a concert', 'go to concerts'), 'a'],
  [/케이팝|K-?pop|아이돌/i, A('listened to K-pop', 'listen to K-pop'), 'a'],
  [/발라드/, A('listened to ballads', 'listen to ballads'), 'a'],
  [/힙합|랩/, A('listened to hip-hop', 'listen to hip-hop'), 'a'],
  [/클래식/, A('listened to classical music', 'listen to classical music'), 'a'],
  [/재즈/, A('listened to jazz', 'listen to jazz'), 'a'],
  [/팝송/, A('listened to pop songs', 'listen to pop songs'), 'a'],
  [/록\s?음악|락\s?음악|록\s?밴드|밴드/, A('listened to rock music', 'listen to rock music'), 'a'],
  [/음악|노래|플레이리스트/, A('listened to music', 'listen to music'), 'a'],
  [/풋살/, A('played futsal', 'play futsal'), 'a'],
  [/축구/, A('played soccer', 'play soccer'), 'a'],
  [/수영/, A('went swimming', 'go swimming'), 'a'],
  [/자전거|라이딩/, A('rode my bike', 'ride my bike'), 'a'],
  [/조깅|러닝|달리기|마라톤/, A('went jogging', 'go jogging'), 'a'],
  [/산책|걷기|걸었|걸으/, A('took a walk', 'take a walk'), 'a'],
  [/헬스|웨이트|근력/, A('worked out at the gym', 'work out at the gym'), 'a'],
  [/운동/, A('worked out', 'work out'), 'a'],
  [/등산|하이킹/, A('went hiking', 'go hiking'), 'a'],
  [/캠핑/, A('went camping', 'go camping'), 'a'],
  [/피크닉|소풍|돗자리/, A('had a picnic', 'have a picnic'), 'a'],
  [/해외\s?여행/, A('traveled abroad', 'travel abroad'), 'a'],
  [/국내\s?여행/, A('took a trip in Korea', 'travel around Korea'), 'a'],
  [/여행/, A('took a trip', 'travel'), 'a'],
  [/집콕|집에서\s?쉬|휴식|쉬었|쉬기|푹\s?쉬/, A('just relaxed at home', 'just relax at home'), 'a'],
  [/낮잠/, A('took a nap', 'take a nap'), 'a'],
  [/요리/, A('cooked dinner', 'cook'), 'a'],
  [/게임/, A('played games', 'play games'), 'a'],
  [/독서|책을|책\s?읽/, A('read a book', 'read books'), 'a'],
  [/쇼핑/, A('went shopping', 'go shopping'), 'a'],
  [/사진/, A('took pictures', 'take pictures'), 'a'],
  [/바베큐|바비큐|고기\s?구워/, A('had a barbecue', 'have a barbecue'), 'a'],
  [/치킨|치맥/, A('had chicken and beer', 'have chicken and beer'), 'a'],
  [/맛집/, A('tried a famous restaurant', 'try famous restaurants'), 'a'],
  [/카페|커피/, A('hung out at a cafe', 'hang out at cafes'), 'a'],
  // 그때 일어난 일(과거 이야기의 사건)
  [/밖으로|나갔|나감|대피/, { act: 'went outside' }, 'e'],
  [/기다렸|기다림|기다리/, { act: 'waited for a long time' }, 'e'],
  [/길을?\s?잃/, { act: 'got lost' }, 'e'],
  [/넘어졌|넘어짐|미끄러/, { act: 'slipped and fell' }, 'e'],
  [/다쳤|다침|부상/, { act: 'got hurt' }, 'e'],
  [/돌아갔|돌아왔|돌아감|돌아옴|되돌아/, { act: 'went back' }, 'e'],
  [/다시\s?(봄|봤|갔|감)/, { act: 'went back another day' }, 'e'],
  [/고쳤|고침|수리/, { act: 'got it fixed', alt: 'get it repaired' }, 'e'],
  [/취소/, { act: 'canceled the plan', alt: 'cancel it without a fee' }, 'e'],
  [/환불/, { act: 'asked for a refund', alt: 'get a refund' }, 'e'],
  // 왜(일이 생긴 이유)
  [/화재\s?경보|불이\s?났|불나/, { why: 'the fire alarm went off' }, 'y'],
  [/정전/, { why: 'the power went out' }, 'y'],
  [/비가|비\s?와|비\s?오|소나기|장마|폭우/, { why: 'it suddenly started to rain', whyP: 'it rains a lot these days' }, 'y'],
  [/눈이|폭설/, { why: 'it was snowing really hard' }, 'y'],
  [/펑크|타이어/, { why: 'I got a flat tire' }, 'y'],
  [/지갑/, { why: 'I lost my wallet', act: 'lost my wallet' }, 'y'],
  [/휴대폰|핸드폰|폰을|폰이/, { why: 'my phone died', act: 'lost my phone' }, 'y'],
  [/늦잠/, { why: 'I overslept' }, 'y'],
  [/차가\s?막|교통\s?체증|길이\s?막|막혀/, { why: 'there was a lot of traffic' }, 'y'],
  [/연착|지연|딜레이/, { why: 'my flight was delayed' }, 'y'],
  [/수하물|짐을?\s?잃|짐이\s?안/, { why: 'my luggage got lost' }, 'y'],
  [/아팠|아파서|아픔|감기|몸살|배탈/, { why: 'I suddenly got sick' }, 'y'],
  [/고장/, { why: 'it broke down', act2: 'use it' }, 'y'],
  [/매진/, { why: 'the tickets were sold out' }, 'y'],
  [/야근|출장|일이\s?생/, { why: 'I have to work late that day' }, 'y'],
  [/착각|헷갈/, { why: 'I got the dates mixed up' }, 'y'],
  // 왜(좋아하는 이유, 바뀐 이유)
  [/스트레스/, { why: 'I really needed to relieve some stress', whyP: 'it helps me relieve stress' }, 'y2'],
  [/건강|체력|살\s?빼|다이어트/, { why: 'I wanted to get in shape', whyP: "it's good for my health" }, 'y2'],
  [/가까|근처/, { why: 'it was close to my place', whyP: "it's close to my place" }, 'y2'],
  [/싸서|저렴|싸고|가성비/, { why: 'it was pretty cheap', whyP: "it's pretty cheap" }, 'y2'],
  [/조용/, { why: 'it was really quiet', whyP: "it's really quiet" }, 'y2'],
  [/경치|풍경|뷰가|노을|야경/, { why: 'the view was amazing', whyP: 'the view is amazing' }, 'y2'],
  [/추천/, { why: 'my friend recommended it', whyP: 'a lot of people recommend it' }, 'y2'],
  [/기분\s?전환|머리\s?식히|리프레시/, { why: 'I needed a change of pace', whyP: 'it helps me clear my head' }, 'y2'],
  [/시간이?\s?(남|있|났)/, { why: 'I had some free time' }, 'y2'],
  [/편해|편하|편리/, { why: 'it was really convenient', whyP: "it's really convenient" }, 'y2'],
  [/스마트폰|앱으로/, { whyP: 'smartphones made everything so easy' }, 'y2'],
  [/인터넷|온라인/, { whyP: 'everything is online now' }, 'y2'],
  [/비싸|가격/, { why: 'it was too expensive', whyP: 'prices keep going up' }, 'y2'],
  [/좋아해|좋아하|좋아서|팬이/, { why: 'I really love it', whyP: 'I really love it' }, 'y2'],
  // 느낌
  [/기대\s?이상|생각보다\s?(좋|재밌|괜찮)/, { feelWas: 'way better than I expected', feelP: 'really satisfied' }],
  [/생각보다\s?별로|기대\s?이하/, { feelWas: 'not as good as I expected', feelP: 'a bit let down' }],
  [/잊을\s?수\s?없|잊지\s?못|기억에\s?남|추억/, { feelWas: 'an unforgettable experience', feelP: 'really happy' }],
  [/최고/, { feelWas: 'the best day ever', feelP: 'amazing' }],
  [/재미\s?없|노잼/, { feelWas: 'pretty boring', feelP: 'bored' }, 'fun'],
  [/재밌|재미있|재미|즐거|즐겁/, { feelWas: 'so much fun', feelP: 'really happy' }, 'fun'],
  [/신나|신났|흥미진진|짜릿/, { feelWas: 'really exciting', feelP: 'excited' }],
  [/설레|두근/, { feelWas: 'so exciting', feelP: 'excited' }],
  [/무서|무섭|겁/, { feelWas: 'a little scary', feelP: 'a little nervous' }],
  [/감동|뭉클/, { feelWas: 'really touching', feelP: 'moved' }],
  [/지루|심심/, { feelWas: 'kind of boring', feelP: 'bored' }],
  [/실망/, { feelWas: 'pretty disappointing', feelP: 'disappointed' }],
  [/당황|민망/, { feelWas: 'really embarrassing', feelP: 'embarrassed' }],
  [/창피|부끄/, { feelWas: 'so embarrassing', feelP: 'embarrassed' }],
  [/행복/, { feelWas: 'such a happy day', feelP: 'happy' }],
  [/힘들|피곤|지쳤|녹초/, { feelWas: 'really exhausting', feelP: 'tired but satisfied' }],
  [/편안|편했|여유|힐링|느긋/, { feelWas: 'really relaxing', feelP: 'so relaxed' }],
  [/상쾌|개운|시원/, { feelWas: 'so refreshing', feelP: 'refreshed' }],
  [/뿌듯|보람/, { feelWas: 'really rewarding', feelP: 'proud of myself' }],
  [/아쉬|아쉽/, { feelWas: 'a little disappointing', feelP: 'a bit sad' }],
  [/놀라|놀랐|깜짝/, { feelWas: 'so surprising', feelP: 'surprised' }],
  [/웃기|웃겼|웃음|빵\s?터/, { feelWas: 'hilarious', feelP: 'cheerful' }],
  [/맛있/, { feelWas: 'delicious', feelP: 'happy' }],
  [/짜증/, { feelWas: 'so annoying', feelP: 'annoyed' }],
  [/화나|화났|열받/, { feelWas: 'really frustrating', feelP: 'upset' }],
  [/슬프|슬펐|우울/, { feelWas: 'kind of sad', feelP: 'a little down' }],
  [/평화|평온|고요/, { feelWas: 'so peaceful', feelP: 'calm' }],
  [/만족/, { feelWas: 'really satisfying', feelP: 'satisfied' }],
  [/활력|에너지|힘이\s?나/, { feelWas: 'energizing', feelP: 'full of energy' }],
  [/외로/, { feelWas: 'a little lonely', feelP: 'lonely' }],
  [/불안|걱정/, { feelWas: 'a little stressful', feelP: 'nervous', opinion: "it's a little worrying" }],
  // 이슈
  [/층간\s?소음|소음/, { issue: 'noise between floors' }, 'i'],
  [/미세\s?먼지/, { issue: 'fine dust' }, 'i'],
  [/플라스틱|쓰레기|일회용/, { issue: 'plastic waste' }, 'i'],
  [/환경|기후|온난화/, { issue: 'climate change' }, 'i'],
  [/집값|부동산|월세|전세/, { issue: 'housing prices' }, 'i'],
  [/물가|인플레/, { issue: 'rising prices' }, 'i'],
  [/저출산|출산율/, { issue: 'the low birth rate' }, 'i'],
  [/중독/, { issue: 'smartphone addiction' }, 'i'],
  [/개인\s?정보|사생활/, { issue: 'privacy' }, 'i'],
  [/불법\s?다운|저작권/, { issue: 'illegal downloading' }, 'i'],
  [/표\s?값|티켓\s?가격|영화\s?값|입장료/, { issue: 'ticket prices' }, 'i'],
  [/운동\s?부족/, { issue: 'a lack of exercise' }, 'i'],
  [/교통\s?체증|주차/, { issue: 'traffic and parking' }, 'i'],
  [/관광객|오버\s?투어리즘/, { issue: 'overtourism' }, 'i'],
  [/인공\s?지능|AI/, { issue: 'AI' }, 'i'],
  [/일자리|취업|실업/, { issue: 'jobs' }, 'i'],
  [/안전|사고/, { issue: 'safety' }, 'i'],
  // 내 생각
  [/규칙|규제|제도|법을|법이/, { opinion: 'we need clearer rules' }, 'o'],
  [/조심|주의|배려/, { opinion: 'people should be more considerate' }, 'o'],
  [/나아질|좋아질|해결될/, { opinion: 'things will get better soon' }, 'o'],
  [/심각|문제/, { opinion: "it's a pretty serious problem" }, 'o'],
  [/편리|편해/, { opinion: "it's much more convenient now" }, 'o'],
  [/비싸|부담/, { opinion: "it's getting too expensive" }, 'o'],
  [/좋은\s?변화|긍정/, { opinion: "it's a good change overall" }, 'o'],
  [/그립|옛날이?\s?좋/, { opinion: 'I kind of miss the old days' }, 'o'],
  // 롤플레이: 무엇 때문에 전화했는지
  [/콘서트/, { what: 'the concert tickets' }, 'wh'],
  [/영화표|영화\s?예매/, { what: 'the movie tickets' }, 'wh'],
  [/티켓|예매|표를|표가|입장권/, { what: 'the tickets' }, 'wh'],
  [/호텔|숙소/, { what: 'my hotel reservation' }, 'wh'],
  [/식당|레스토랑/, { what: 'my dinner reservation' }, 'wh'],
  [/비행기|항공권|항공편/, { what: 'my flight' }, 'wh'],
  [/회원권|헬스장|멤버십/, { what: 'my gym membership' }, 'wh'],
  [/수업|강습|레슨|클래스/, { what: 'the class' }, 'wh'],
  [/렌트|렌터카|렌트카/, { what: 'the rental car' }, 'wh'],
  [/자전거/, { what: 'the bike I rented' }, 'wh'],
  [/주문/, { what: 'my order' }, 'wh'],
  [/택배|배송/, { what: 'my package' }, 'wh'],
  [/예약/, { what: 'my reservation' }, 'wh'],
  // 롤플레이: 무엇을 못 하는지, 원하는 해결책
  [/못\s?가|갈\s?수\s?없|참석\s?못|못\s?감/, { act2: 'make it' }, 'c'],
  [/못\s?써|못\s?쓰|사용\s?못|이용\s?못/, { act2: 'use it' }, 'c'],
  [/못\s?타/, { act2: 'ride it' }, 'c'],
  [/못\s?받/, { act2: 'pick it up' }, 'c'],
  [/교환/, { alt: 'exchange it' }, 'al'],
  [/날짜|변경|바꾸|미루/, { alt: 'change the date' }, 'al'],
  [/다른\s?날/, { alt: 'move it to another day' }, 'al'],
  [/양도/, { alt: 'give it to a friend' }, 'al'],
  // 자기소개
  [/연구원|연구/, { nowDoing: 'working as a researcher' }, 'n'],
  [/개발자|개발|엔지니어/, { nowDoing: 'working as an engineer' }, 'n'],
  [/회사원|직장인|회사/, { nowDoing: 'working at a company' }, 'n'],
  [/대학원|학생/, { nowDoing: 'studying at a university' }, 'n'],
  [/취준|취업\s?준비/, { nowDoing: 'looking for a job' }, 'n'],
  [/활발|외향|사교/, { person: 'a pretty outgoing person' }, 'pe'],
  [/조용|내향|차분/, { person: 'a pretty calm person' }, 'pe'],
  [/긍정|밝/, { person: 'a positive person' }, 'pe'],
  [/꼼꼼|계획/, { person: 'a pretty organized person' }, 'pe'],
  [/느긋|여유/, { person: 'an easygoing person' }, 'pe'],
  [/호기심/, { person: 'a really curious person' }, 'pe'],
];

export interface Hint { from: string; en: string }
/** 키워드에서 이 빈칸(종류)에 쓸 만한 영어를 최대 두 개 찾습니다. */
/**
 * 영어 칸에 섞어 적은 한글에서 사전에 있는 말을 찾아 영어 표현을 셋까지 돌려줍니다(Claude 밖에서 보여 주는 힌트).
 * 칸의 종류를 모를 때 쓰므로, 말마다 가장 두루 쓰는 꼴(무엇·하는 일·어디·누구·언제 순)을 고릅니다.
 */
const WORD_KINDS = ['what', 'act', 'where', 'who', 'person', 'when', 'pastWhen', 'freq', 'feelP', 'feelWas', 'people', 'issue', 'why', 'whyP', 'opinion'];
/** 영어 문장 속에 섞인 낱말이면 전치사 없는 꼴(person, what)을 먼저 고릅니다. */
const INLINE_KINDS = ['person', 'what', 'people', 'act', 'where', 'who', 'when', 'feelP', 'issue', 'why', 'whyP'];
export function koWords(text: string, inline = false): Hint[] {
  const t = String(text || '').slice(0, 400);
  if (!HANGUL.test(t)) return [];
  const out: Hint[] = [], seenG = new Set<string>(), seenEn = new Set<string>();
  const pick = (f: Record<string, string>) => { for (const k of inline ? INLINE_KINDS : WORD_KINDS) if (f[k]) return f[k]; const v = Object.keys(f).map(k => f[k]).filter(Boolean); return v[0] || ''; };
  const add = (from: string, en: string) => { const e = String(en || '').split(' / ')[0]; if (out.length < 3 && e && !seenEn.has(e)) { seenEn.add(e); out.push({ from: from.replace(/\s+/g, ' ').trim().slice(0, 14), en: e }); } };
  dynamic(t).forEach(d => { if (!seenG.has(d.g)) { seenG.add(d.g); add(d.from, pick(d.f)); } });
  for (const [re, f, g] of GL) {
    if (out.length >= 3) break;
    if (g && seenG.has(g)) continue;
    const m = re.exec(t);
    if (!m) continue;
    if (g) seenG.add(g);
    add(m[0], pick(f));
  }
  return out;
}
export function hintsFor(kw: string, kind: string): Hint[] {
  const t = String(kw || '').slice(0, 200);
  if (!t.trim()) return [];
  const out: Hint[] = [], seenG = new Set<string>(), seenEn = new Set<string>();
  const add = (from: string, en: string) => en.split(' / ').forEach(e => { if (out.length < 2 && !seenEn.has(e)) { seenEn.add(e); out.push({ from: from.replace(/\s+/g, ' ').trim().slice(0, 14), en: e }); } });
  dynamic(t).forEach(d => { if (d.f[kind] && !seenG.has(d.g)) { seenG.add(d.g); add(d.from, d.f[kind]); } });
  for (const [re, f, g] of GL) {
    if (out.length >= 2) break;
    if (!f[kind] || (g && seenG.has(g))) continue;
    const m = re.exec(t);
    if (!m) continue;
    if (g) seenG.add(g);
    add(m[0], f[kind]);
  }
  return out;
}

/* ---------- 2번: 이어 주는 말 10개 ---------- */
export interface Linker { en: string; ko: string; use: string; ex: string; re: RegExp }
export const LINKERS: Linker[] = [
  { en: 'and then', ko: '그러고 나서', use: '일이 일어난 순서를 이을 때', ex: 'We bought some popcorn, and then we found our seats.', re: /\band then\b/i },
  { en: 'so', ko: '그래서', use: '앞의 일 때문에 생긴 결과를 말할 때', ex: 'It started to rain, so we went back home.', re: /(^|[.!?]\s+)so\b|,\s*so\s+(?!much\b|many\b)/i },
  { en: 'but', ko: '그런데, 하지만', use: '예상과 다른 일을 말할 때', ex: 'The movie was long, but it was really fun.', re: /\bbut\b/i },
  { en: 'because', ko: '왜냐하면', use: '이유를 붙일 때', ex: "I go there a lot because it's close to my place.", re: /\bbecause\b/i },
  { en: 'actually', ko: '사실은', use: '의외의 사실을 덧붙일 때', ex: "Actually, I'm not a big fan of horror movies.", re: /\bactually\b/i },
  { en: 'I mean', ko: '제 말은', use: '방금 한 말을 풀어서 다시 말할 때', ex: 'It was so crowded. I mean, there were people everywhere.', re: /\bI mean\b/i },
  { en: 'for example', ko: '예를 들면', use: '예를 들어 설명할 때', ex: 'I like quiet places, for example, small neighborhood parks.', re: /\bfor (example|instance)\b/i },
  { en: 'the thing is', ko: '중요한 건, 문제는', use: '핵심이나 문제를 꺼낼 때', ex: 'The thing is, movie tickets are getting really expensive.', re: /\bthe thing is\b/i },
  { en: 'anyway', ko: '아무튼', use: '곁가지 이야기에서 본론으로 돌아올 때', ex: 'Anyway, we finally got to the beach.', re: /\banyways?\b/i },
  { en: "that's why", ko: '그래서 ~한 거예요', use: '앞에서 말한 것을 이유로 정리할 때', ex: "I love the ocean. That's why I go to Busan every summer.", re: /\b(that'?s|that is|this is) why\b/i },
];
/** 하루 두 개씩, 닷새에 열 개를 한 바퀴 돕니다. days: 정규 과정 시작일부터 센 날 수 */
export function pairIdx(days: number): number[] { const p = ((days % 5) + 5) % 5; return [p * 2, p * 2 + 1]; }
export function linksUsed(text: string, idx: number[]): boolean[] {
  const t = String(text || '').replace(/[’`]/g, "'");
  return idx.map(i => !!LINKERS[i] && LINKERS[i].re.test(t));
}

/* ---------- 4번: 막힐 때 시간 버는 말 ---------- */
export const FILLERS = [
  { en: 'Let me think.', ko: '잠깐 생각해 볼게요.' },
  { en: 'How can I put it?', ko: '뭐라고 해야 할까요?' },
  { en: "What I'm trying to say is...", ko: '제가 말하려는 건...' },
];
