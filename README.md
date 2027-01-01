# OPIc AL 스피킹 노트

![OPIc AL 스피킹 노트. 답을 외우지 않고 만들어서 말하는 개인용 OPIc 말하기 연습 웹앱이에요. 휴대폰 화면 셋: 짧은 문장에 살을 붙이는 화면, 홈, 내 답을 점검하는 화면](docs/images/hero.png)

혼자 OPIc 공부하려고 만든 말하기 연습 웹앱이에요. 가입할 필요 없이 브라우저만 있으면 돼요.
Claude를 구독하지 않아도 핵심 기능은 다 쓸 수 있어요.

## 한눈에 보기

<p align="center">
  <img src="docs/images/demo.gif" width="300" alt="레슨 한 문제의 흐름. 홈에서 오늘 레슨을 열고, 질문을 소리로 듣고, 한글 키워드를 적고, 영어로 짧게 쓰고, 살을 붙여 길게 늘리고, 잇는 말로 한 문단을 만든 뒤, 보지 않고 말하고 자동 측정으로 점검하는 화면이 차례로 바뀌어요.">
</p>

답을 통째로 외우지 않고 그 자리에서 만들어 보는 연습이에요. 실전 질문은 시험처럼 소리로만 들어요. 한글 키워드 몇 개를 적고, 영어로 짧게 쓰고, 살을 붙여 길게 늘리고, 잇는 말로 한 문단을 만들어요. 그다음엔 보지 않고 말해 보고, 단어 수랑 걸린 시간, 잇는 말을 재서 점검해요.

### 학습법 세 가지

홈 맨 위 스위치로 언제든 바꿀 수 있어요. 세 길 모두 같은 질문 110개를 써서, 중간에 바꿔도 진도와 기록이 그대로 이어져요. 뭐가 다른지 궁금하면 [학습법 고르기](docs/DETAILS.md#학습법-고르기-만드는-길--퀴즈-길--훈련-길)를 보세요.

**만드는 길 · 하루 35분 레슨.** 답이 몇 문장에서 자꾸 멈춘다면 이 길이 맞아요. 답 만드는 순서를 다섯 단계(① 뼈대 → ② 한글 키워드 → ③ 영어로 짧게 → ④ 살 붙여 길게 → ⑤ 하나로 잇기)로 익히고, 실전 2문제에 내 이야기로 답해요.

![만드는 길의 다섯 단계 화면: 뼈대, 한글 키워드, 영어로 짧게, 살 붙여 길게, 하나로 잇기](docs/images/make.png)

**퀴즈 길 · 한 번에 5분.** 설명 없이 바로 풀어요. 추천 답변에 나오는 문장으로 뜻 익히기, 낱말 놓기, 잇는 말 고르기, 말하기를 차례로 해요. 틀린 문장은 1·3·7·14일 뒤에 다시 나와요.

![퀴즈 길 화면: 뜻이 같은 것끼리 짝짓기, 낱말 놓기, 잇는 말 고르기, 영어로 말하기, 학습 길](docs/images/quiz.png)

**훈련 길 · 하루 25분 훈련.** 답은 나오는데 등급이 안 오른다면 이 길이 맞아요. 채점 기준에 비춰 내 답이 어디서 무너지는지(시간 틀, 문단, 어휘) 찾아보고 딱 하나만 고쳐요. 그리고 같은 답을 고쳐서 한 번, 줄여서 한 번 더 말해요.

![훈련 길 화면: 오늘의 훈련 순서, 내 답에서 무너진 곳 찾기, 세 번 말한 결과, 시간 틀 바꿔 말하기, 훈련 완료](docs/images/train.png)

### 추천 답변, 기록, 모의고사

질문 110개마다 AL 추천 답변이 있고, 한 문장씩 듣고 따라 말할 수 있어요. 내 답변은 날짜별로 쌓이고, 자가 점검에서 자주 놓친 건 분석 탭에 모여요. 모의고사는 15문항짜리 실전과 4문항짜리 미니가 있어요.

![그 밖의 화면: AL 추천 답변(만드는 법 적용), 문장별 따라 말하기, 날짜별 기록, 분석, 모의고사](docs/images/more.png)

기기를 어두운 화면으로 쓰면 앱도 같이 어두워져요.

![어두운 화면: 홈, 살 붙여 길게, 퀴즈, 내 답 점검, 분석](docs/images/dark.png)

<sub>화면 속 답변과 기록은 예시로 넣은 거예요.</sub>

## 바로 쓰기

| 방법 | 파일 | 특징 |
|---|---|---|
| 파일 하나로 열기 | `dist/opic-al-note.html` | 이 파일만 복사해서 브라우저로 열면 돼요. 컴퓨터에서는 이게 제일 간단해요. |
| 호스팅해서 쓰기 | `dist/site/` 폴더 전체 | 정적 호스팅(GitHub Pages, Netlify, Cloudflare Pages 등)에 올리면 주소 하나로 모든 기기에서 열려요. 휴대폰 홈 화면에 추가할 수 있고, 한 번 열고 나면 인터넷이 없어도 열려요. |

휴대폰에서는 호스팅해서 쓰는 걸 추천해요(아래 [폰에 앱으로 저장하기](#폰에-앱으로-저장하기)). 마이크 버튼은 https 주소로 열었을 때, 음성 인식이 되는 브라우저(Chrome 계열 등)에서만 보여요. 버튼이 안 보이면 키보드에 있는 마이크 키로 말해서 입력하면 돼요.

## 폰에 앱으로 저장하기

앱 주소: <https://mkhan91.github.io/OPIC-NOTE/>

1. **주소 켜기(처음 한 번)**: 저장소의 Settings → Pages에서 Source를 `Deploy from a branch`, Branch를 `main`과 `/ (root)`로 고르고 Save를 눌러요. 그 뒤로는 main에 push할 때마다 알아서 다시 올라가요. 무료 요금제라면 저장소가 공개일 때만 주소가 살아 있어요.
2. **홈 화면에 추가**: 폰 브라우저로 앱 주소를 열어요. 아이폰은 Safari의 공유 → `홈 화면에 추가`, 안드로이드는 Chrome의 ⋮ → `홈 화면에 추가`(또는 `앱 설치`)를 누르면 돼요.
3. **쓰던 기록 옮기기**: 쓰던 곳의 `분석` 탭에서 백업 만들기 → 복사, 홈 화면 아이콘으로 연 앱의 `분석` 탭에서 백업 불러오기 → 붙여 넣기 순서로 해요. 아이폰은 Safari와 홈 화면 앱이 기록을 따로 저장하니까, 꼭 아이콘으로 연 다음에 불러오세요.

업데이트는 폰 앱이 알아서 받아요.

- 앱을 열거나 앱으로 돌아올 때마다 새 버전이 있는지 보고, 있으면 뒤에서 통째로 받아 둬요.
- 하던 게 없는 홈 화면이면 새 버전으로 다시 열리고 알림이 떠요. 레슨, 퀴즈, 모의고사를 하는 중이거나 다른 탭을 보고 있으면 기다려 줘요.
- 기록은 그대로 남아요. 인터넷이 없으면 받아 둔 버전으로 열려요.
- 구현: `public/sw.js`(받아 두기), `build.mjs`(내용이 바뀐 빌드에만 새 버전 번호), `src/main.ts`의 `start`와 `tick`(확인하고 갈아타기).

## 폰 앱에서 AI 쓰기 (Claude API 키)

Claude 밖에서 연 앱(폰에 저장한 앱, 파일)에는 AI가 들어 있지 않아요. 내 Claude API 키를 넣으면 내 영어 점검, 영어로 바꾸기, AI 피드백, AI 채점을 앱 안에서 바로 쓸 수 있어요.

1. [Claude Console](https://platform.claude.com)에서 API 키를 만들어요.
2. 앱의 `분석` 탭 → `AI 쓰기 · Claude API 키` → `API 키 넣기`에 붙여 넣고 저장해요. ③의 `내 영어 점검`을 눌러도 같은 창이 열려요.

- **비용**: Claude 구독료와 별개로, 쓴 만큼 API 크레딧이 나가요. 점검 한 번에 30원이 안 되는 정도예요(어림). Max·Ultra·Team 플랜은 매달 받는 API 크레딧을 Console 조직에 연결해서 쓸 수 있어요.
- **키가 있는 곳**: 그 기기의 브라우저 저장소(localStorage)에만 있어요. 이 저장소, 백업, Claude 저장소 동기화에는 들어가지 않아요. 다만 같은 주소(`<계정>.github.io`)로 여는 내 다른 사이트의 스크립트는 이 키를 읽을 수 있어요. 그래서 Console에서 이 앱에만 쓸 키를 따로 만들고 한도를 걸어 두는 게 안전해요.
- **보내는 곳**: 질문, 내가 쓴 글과 메모는 `api.anthropic.com`으로만 보내요.
- **모델**: 점검과 피드백은 Sonnet 5.6, 낱말을 바로 바꿀 때는 Haiku 5.5, 한글 문장을 AL답게 옮길 때는 Opus 5.6을 불러요(`src/platform.ts`의 `apiSample`). 모델이 은퇴하면 이름을 바꿔 줘야 해요.
- Claude 안에서 열면 키가 없어도 Claude가 바로 답해 줘요.

## 기록과 백업

- 기록은 **그 기기의 그 브라우저**에만 저장돼요(localStorage). 서버로 보내지 않아요.
- 다른 기기에서 이어서 하고 싶으면 `분석` 탭 아래의 **백업 만들기**로 내용을 복사하거나 파일로 저장하고, 새 기기에서 **백업 불러오기**로 합치세요. 같은 기록이 있으면 더 최근 것이 남아요.
- 브라우저의 사이트 데이터를 지우면 기록도 같이 지워져요. 가끔 백업해 두세요.

## 구성

<p align="center">
<picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/map-ways-dark.png"><img src="docs/images/map-ways.png" width="400" alt="세 길의 순서. 만드는 길(하루 35분)은 질문 듣기, 뼈대, 한글 키워드, 영어로 짧게, 다시 길게, 하나로 잇기를 거쳐요. 퀴즈 길(한 번에 5분)은 뜻 익히기, 잇고 붙이기, 말하기 퀴즈, 질문 듣기를 거쳐요. 훈련 길(하루 25분)은 몸풀기, 따라 말하기, 질문 듣기, 1분 계획을 거쳐요. 세 길은 말하기와 점검에서 만나고, 그 뒤에는 각각 같은 답 세 번, 틀린 문장 복습, 고쳐서 다시·시간 틀 바꾸기·돌발 질문으로 이어져요."></picture>
<picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/map-build-dark.png"><img src="docs/images/map-build.png" width="400" alt="키워드 하나가 답이 되는 다섯 단계. 1 뼈대에서 가장 기억나는 순간 칸을 고르고, 2 한글 키워드로 아빠 자전거 바퀴에 펑크를 적고, 3 영어로 짧게 7단어 문장을 쓰고, 4 살을 붙여 26단어로 늘리고, 5 But then과 So로 이어 다섯 칸 121단어 답을 만들어요."></picture>
<picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/map-quiz-dark.png"><img src="docs/images/map-quiz.png" width="400" alt="퀴즈의 네 단계와 복습 간격. 뜻 익히기는 영어와 한국어를 둘 다 보고, 잇고 붙이기는 빈칸을 채우고, 말하기는 한국어만 보고, 실전 답하기는 소리만 듣고 해요. 틀린 문장은 1일, 3일, 7일, 14일 뒤에 다시 나오고, 또 틀리면 1일부터 다시 해요."></picture>
<picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/map-train-dark.png"><img src="docs/images/map-train.png" width="400" alt="훈련 길이 겨냥하는 곳. IH는 AL 기준을 넘다가 무너지고 AL은 끝까지 유지해요. 시간 틀은 현재형으로 미끄러진 곳 찾기와 시간 틀 바꿔 말하기로, 문단은 1분 계획과 다시 말하기로, 어휘는 따라 말하기와 흔한 말 바꾸기로, 돌발은 꼬리 질문으로, 즉흥은 몸풀기로 훈련해요."></picture>
<picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/map-course-dark.png"><img src="docs/images/map-course.png" width="400" alt="8주 과정. 월 묘사와 습관, 화 과거 경험, 수 돌발 주제의 묘사와 경험, 목 롤플레이 11·12·13번, 금 비교와 이슈, 토 돌발 주제의 경험과 변화, 일 미니 모의고사. 8주를 돌 때마다 같은 질문의 표현이 when it comes to, as for, speaking of, in terms of처럼 바뀌어요."></picture>
<picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/map-places-dark.png"><img src="docs/images/map-places.png" width="400" alt="화면 다섯 개와 여는 곳 세 가지. 홈, 기록, 답변, 분석, 모의고사가 있어요. 폰 앱은 담아 둔 목소리 다섯 개로 읽고, Claude 안에서는 Claude 목소리, 파일로 열면 기기 목소리로 읽어요. AI는 Claude 안에서는 바로 되고 나머지는 내 API 키를 넣으면 돼요. 기록은 폰, Claude, 브라우저에 각각 저장돼요."></picture>
</p>

<p align="center"><a href="docs/DETAILS.md">글로 된 자세한 설명</a></p>

## 내용 고치기

- 질문은 `src/curriculum.ts`, 추천 답변은 `src/answers/`에 있어요. 고친 다음 다시 빌드하면 돼요.
- 대체 표현을 더하거나 바꾸고 싶으면 `src/answers/variants.ts`의 `ALTS`(답변 표현)와 `Q_RULES`(질문 문형)를 고쳐요. 표현 하나에 대체 표현을 4개 이상 넣으면 그만큼 회차가 늘어나요.
- 서베이 선택 항목이 바뀌면 `TOPICS`의 주제와 질문, 같은 키(`c1-mon1` 등)의 답안을 함께 바꾸세요.

## 빌드

Node.js 18 이상이 필요해요.

```bash
npm install
npm run all        # 타입 검사 + 답안 검증 + 빌드
```

- `npm run check`: TypeScript 타입을 검사해요.
- `npm run validate`: 내용에 빠지거나 어긋난 게 없는지 검사해요.
  - **답안**: 모든 문항에 답안이 있는지, 뼈대 단계와 표현 표기가 맞는지, 회차별 변형 문장에 형식 오류가 없는지
  - **만드는 길**: 한글 메모와 짧게 한 문장, ④ 한국어 뜻이 답안과 짝이 맞는지, 잇는 말과 살 붙이기 틀(과 그 한국어 뜻)이 맞는지
  - **퀴즈 길**: 한국어 뜻 475개가 짧은 문장과 짝이 맞는지, 단계 110개의 퀴즈가 모두 만들어지고 정답이 하나로 정해지는지, 복습 간격, 다음 걸음(퀴즈 세 번 뒤 실전 답하기), 주간 집계, 고비 축하가 맞는지
  - **훈련 길**: 점검 규칙이 추천 답변 110개를 틀렸다고 하지 않는지, 시간 틀 바꾸기 문항과 꼬리 질문이 맞는지
- `npm run build`: `dist/site/`와 `dist/opic-al-note.html`을 만들어요.

## 폴더

```
src/
  main.ts          화면과 동작
  curriculum.ts    뼈대, 질문, 날짜별 레슨 계산
  answers/         추천 답변, 표현 사전, 표현 변형 엔진(variants.ts), 생각 과정(notes1.ts, notes2.ts, askmap.ts, think.ts),
                   만드는 길(build.ts: 다섯 단계 강의, 잇는 말, 예전 틀), 짧게 한 문장(short.ts),
                   질문마다 맞는 순서와 한글 예시(ask1.ts, ask2.ts, ask.ts),
                   질문·칸마다의 살 붙이기 틀(fit1.ts, fit2.ts, fit.ts),
                   ④ 한국어 뜻(ko1.ts, ko2.ts, ko.ts), 짧은 문장의 한국어 뜻(shortko1.ts, shortko2.ts: 퀴즈용),
                   길게 말하기 문장 틀과 키워드 힌트(expand.ts), 이어 주는 말 표시 찾기(core.ts)
  quiz.ts          5분 퀴즈의 규칙(단계, 문제 만들기, 낱말 나누기, 채점, 간격 복습)과 퀴즈 길의 규칙(다음 걸음, 하루 목표, 주간 집계, 고비 축하). 화면은 main.ts
  train.ts         훈련 길의 규칙(시간 틀·문단·어휘 점검, 시간 틀 바꾸기 문항, 꼬리 질문 고르기)과 근거 안내 문구. 화면은 main.ts
  platform.ts      음성 읽기, 음성 인식 연결
  store.ts         저장, 백업
  util.ts          도우미
  base.css, extra.css, shell.html
public/            manifest, 서비스 워커, 아이콘
index.html, .nojekyll  GitHub Pages의 짧은 주소에서 앱(dist/site/)으로 넘기는 파일
scripts/voices.py  담아 둔 목소리 만들기(문장 목록은 scripts/voice-texts.ts)
docs/DETAILS.md    자세한 설명(기능마다 어떻게 동작하는지, 근거와 출처, 기획 메모)
docs/images/       README에 넣은 그림(화면 캡처와, 구성을 그린 map-*.png)
scripts/validate.ts
build.mjs
dist/              빌드 결과물
```

## 출처

훈련 길을 만들 때 근거로 삼은 자료예요.

- 공식 기준: [ACTFL Proficiency Guidelines 2024](https://www.actfl.org/educator-resources/actfl-proficiency-guidelines), [ACTFL OPIc Familiarization Guide 2024](https://www.actfl.org/uploads/files/general/OPIc_Familiarization_Guide_2024_FINAL.pdf), [ACTFL OPIc 안내](https://www.actfl.org/assessments/postsecondary-assessments/oral-proficiency-interview-computer-opic), [ACTFL 수험자 안내](https://www.actfl.org/assessments/postsecondary-assessments/opi/tips-for-opi-and-opic-test-takers), [ACTFL의 IH 수험자 피드백 문서](https://calvin.edu/sites/default/files/migrated/dA-633ce8d5e9-Feedback-for-IH-Speaker-of-Spanish.pdf)
- 암기한 답: [Gates 외 2020, Language Testing in Asia](https://link.springer.com/article/10.1186/s40468-020-00110-5)
- 과제 반복과 4/3/2: Nation 1989, [De Jong & Perfetti 2011](https://www.lrdc.pitt.edu/perfettilab/pubpdfs/de%20Jong%20Language%20Learning.pdf), [Lambert, Kormos & Minn 2017](https://eprints.lancs.ac.uk/78248/1/Taskrepetion_SSLA_Authorversion.pdf), [Bui 외(간격의 효과)](https://eprints.whiterose.ac.uk/139941/2/System_FinalV.pdf), [Suzuki & Hanzawa 2021](https://www.cambridge.org/core/services/aop-cambridge-core/content/view/S0272263121000358), [Boers 2014와 Thai & Boers 2016의 요약](https://americanenglish.state.gov/files/ae/resource_files/63_3_p02-08.pdf)
- 말하기 전 계획: [Suzuki 2017의 연구 종합](https://scholarspace.manoa.hawaii.edu/items/4ae7dbb4-f24a-4594-9269-256ab9849c9a)
- 덩어리 표현: [Boers 외 2006](https://benjamins.com/online/ebop/publications/44877), [François & Albakry 2021](https://scholarspace.manoa.hawaii.edu/server/api/core/bitstreams/4cfac547-6780-4c56-bdaa-7776823c329b/content)
- 섀도잉: [문헌 고찰(Oxford, 2024)](https://ora.ox.ac.uk/objects/uuid:3104cae1-3a6b-400a-b173-de44384238d2), [Hamada 2018](https://journals.sagepub.com/doi/10.1177/0033688218771380)
- 자기 말 점검: Lynch 2001·2007(자기 말을 받아 적고 고치기)
- 소통 전략 훈련: Dörnyei 1995, Nakatani 2005([요약이 실린 글](https://teslcanadajournal.ca/index.php/tesl/article/download/1056/875/1137))
- 한국어 등급 설명과 시험 구조: opic.or.kr 시험소개(등급 설명은 [이 정리](https://wikidocs.net/471223)에 인용된 것을 봄)
