import {toUTC,dowOf} from './util';
import {varyQuestion} from './answers/variants';

/* ---------- 커리큘럼 ---------- */
export const FRAMES: any={
 desc:{ko:'묘사',steps:[['한 문장 요약',"Well, when it comes to ..., I'd say ..."],['특징 2~3개','First of all, ... On top of that, ...'],['좋아하는 이유','What I like most is ... because ...'],['마무리',"So that's why ..."]]},
 routine:{ko:'습관·루틴',steps:[['빈도와 시간','I usually ... about twice a week, mostly ...'],['순서','First, ... After that, ... Then ...'],['예외나 변화',"But when I'm busy, ..."],['느낌','It really helps me ...']]},
 exp:{ko:'과거 경험',steps:[['배경','It was about ... ago, and I was ...ing ...'],['그때 상황','At that time, I was ...'],['문제','But then, something unexpected happened.'],['해결','Luckily, ... So I ended up ...ing'],['느낀 점','Looking back, ...']]},
 compare:{ko:'비교·변화',steps:[['과거','When I was young, I used to ...'],['현재','But these days, ...'],['변화의 이유',"I think that's mainly because ..."],['내 생각','Personally, I prefer ...']]},
 issue:{ko:'이슈',steps:[['이슈 소개','One issue people often talk about is ...'],['원인','This is happening because ...'],['영향','As a result, ...'],['내 의견과 사례','In my opinion, ... For example, ...']]},
 rp11:{ko:'롤플레이 11번 · 질문하기',steps:[['인사와 상황',"Hi, I'm calling to ask about ..."],['질문 3~4개','Could you tell me ...? I was wondering if ... What about ...?'],['마무리',"That's all I wanted to know. Thanks for your help."]]},
 rp12:{ko:'롤플레이 12번 · 문제 해결',steps:[['상황 설명',"Hi, I'm calling because there's a problem with ..."],['유감 표현',"I'm really sorry, but ..."],['대안 2~3개',"First, could you ...? If that's not possible, how about ...? Or maybe ..."],['상대 의견 묻기','Which option works best for you?']]},
 versus:{ko:'두 대상 비교',steps:[['첫 번째 대상','Let me start with ...'],['두 번째 대상','On the other hand, ...'],['가장 큰 차이','The biggest difference is ...'],['내 선택','Personally, I prefer ...']]},
 intro:{ko:'자기소개',steps:[['이름과 하는 일','Hi, my name is ... and I work as ...'],['성격이나 일상',"I'd say I'm a ... person. On weekdays, ..."],['취미','In my free time, I enjoy ...'],['마무리',"That's a little bit about me."]]}
};
export const RP11="I'd like to give you a situation and ask you to act it out. ";
export const RP12="I'm sorry, but there is a problem you need to resolve. ";
export const RP13="That's the end of the situation. ";
export const TOPICS: any[]=[
 {ko:'영화 보기',
  mon:["You indicated in the survey that you enjoy watching movies. What kinds of movies do you like the most, and why? Tell me about them in detail.","Tell me about your typical routine when you go to the movies. What do you usually do before and after watching a movie, and who do you go with?"],
  tue:["Tell me about the most memorable movie you have seen recently. What was it about, and why was it so memorable?","Have you ever had an unexpected or unpleasant experience at a movie theater? Tell me what happened and how you dealt with it, from beginning to end."],
  fri:["How have movie theaters or the way people watch movies changed since you were young? Compare the past and the present in as much detail as possible.","These days, many people watch movies on streaming services instead of going to theaters. What do people around you say about this trend, and what is your opinion?"],
  a:{ko:'집·거주지',q:["Tell me about the place you live in. What does it look like, and which room do you like the most? Describe it in detail.","Tell me about a problem you once had at home, such as something breaking down. What happened, and how did you solve it?"]},
  rp:{ko:'영화 예매',q:[RP11+"You want to see a movie with your friend this weekend. Call the theater and ask three or four questions about showtimes and tickets.",RP12+"You arrived at the theater and found out that the tickets you were given are for the wrong movie. Explain the situation to the staff and suggest two or three ways to solve the problem.",RP13+"Have you ever had a problem with a ticket or a reservation in real life? Tell me what happened and how you handled it."]},
  b:{ko:'인터넷·동영상',q:["Tell me about a time when you watched a video or found something on the Internet that was especially useful or memorable. What was it, and why do you remember it?","How has the way you use the Internet changed compared to when you first started using it? Tell me about the differences in detail."]}},
 {ko:'조깅·걷기와 공원 가기',
  mon:["You indicated that you like going to parks. Describe the park you visit most often. Where is it, what does it look like, and what do people do there?","You also said you go jogging or walking. Tell me about your routine. When and where do you usually do it, and what do you do before and after?"],
  tue:["How did you first get interested in jogging or walking? Tell me about how you started and how your habit has developed since then.","Tell me about a memorable or unexpected thing that happened to you while you were at a park or out jogging. What happened, and what did you do?"],
  fri:["Compare the parks you went to as a child with the parks you go to now. What has changed, and how do you feel about those changes?","Many people today care about their health and exercise outdoors more than before. What issues or trends related to parks and outdoor exercise are people talking about these days?"],
  a:{ko:'날씨·계절',q:["Tell me about the weather and seasons in your country. What is each season like, and which one do you like best?","Tell me about a time when unusual or extreme weather affected your plans. What happened, and how did you deal with it?"]},
  rp:{ko:'공원 약속',q:[RP11+"Your friend wants to go to a park with you this weekend. Call your friend and ask three or four questions to make plans.",RP12+"On the day of the plan, something urgent comes up and you cannot go. Call your friend, explain the situation, and offer two or three alternatives.",RP13+"Have you ever had to cancel or change plans with someone at the last minute? Tell me what happened and how it turned out."]},
  b:{ko:'건강·건강 관리',q:["Tell me about a time when you tried to change something to become healthier, such as your diet or exercise habits. What did you do, and how did it go?","How have people's ideas about staying healthy changed in your country compared to the past? Give me specific examples."]}},
 {ko:'국내 여행',
  mon:["You indicated that you like traveling within your country. Tell me about one place you like to visit. What does it look like, and why do you like it?","What do you usually do to prepare for a trip? Tell me about the things you do before you leave, step by step."],
  tue:["Tell me about the most memorable domestic trip you have taken. Where did you go, who were you with, and what made it so special?","Have you ever experienced something unexpected during a trip, such as a problem with transportation or your accommodation? Tell me the whole story."],
  fri:["How has traveling in your country changed over the years? Compare trips in the past with trips these days.","What are some issues or concerns that people in your country talk about when it comes to domestic travel, such as crowded tourist spots or rising costs? What do you think about them?"],
  a:{ko:'음식·외식',q:["Tell me about a restaurant you often go to. What kind of food does it serve, and what is the place like?","Tell me about a memorable experience you had while eating out. What happened, and why was it so memorable?"]},
  rp:{ko:'호텔 예약',q:[RP11+"You are planning a trip and want to book a hotel. Call the hotel and ask three or four questions about the rooms and facilities.",RP12+"When you arrive at the hotel, they cannot find your reservation. Explain the situation to the front desk and suggest two or three ways to solve the problem.",RP13+"Have you ever had a problem with a hotel or other accommodation while traveling? Tell me what happened and how you resolved it."]},
  b:{ko:'교통수단',q:["Tell me about a time when you had trouble with public transportation, such as a delay or getting lost. What happened, and what did you do?","How has public transportation in your city changed compared to the past? Describe the changes in detail."]}},
 {ko:'음악 감상하기',
  mon:["You indicated that you enjoy listening to music. What kinds of music do you like, and who are your favorite musicians or composers?","When and where do you usually listen to music? Tell me about how you enjoy music in your daily life, including the devices you use."],
  tue:["How did you first become interested in music? Tell me how your taste in music has changed from then until now.","Tell me about a memorable experience you had related to music, such as a live concert or a song connected to a special moment. What happened?"],
  fri:["Compare two different kinds of music or two musicians you like. What are the similarities and differences between them?","How have the devices or services people use to listen to music changed in recent years? What do people say about these new technologies, and what is your view?"],
  a:{ko:'휴대폰·기술',q:["Tell me about your mobile phone. What do you mainly use it for, and which features do you use most?","Tell me about a time when a piece of technology, like your phone or computer, did not work properly. What was the problem, and how did you fix it?"]},
  rp:{ko:'이어폰 구매',q:[RP11+"You want to buy new earphones. Go to a store and ask the clerk three or four questions about the products.",RP12+"After you bought the earphones, you found out they do not work properly. Call the store, explain the problem, and suggest two or three ways to resolve it.",RP13+"Have you ever bought something that turned out to be broken or different from what you expected? Tell me what happened and how you dealt with it."]},
  b:{ko:'쇼핑·패션',q:["Tell me about a memorable shopping experience. What did you buy, where did you go, and what made it memorable?","How have fashion trends or shopping habits in your country changed compared to the past? Give me some examples."]}},
 {ko:'헬스와 수영',
  mon:["You indicated that you go to a gym. Describe the gym you go to. What does it look like, and what kinds of equipment or facilities does it have?","You also said you go swimming or work out regularly. Tell me about your typical workout routine from start to finish."],
  tue:["When and how did you first learn to swim or start working out? Tell me about how you started and who helped you.","Tell me about a time when you had a problem or got hurt while exercising. What happened, and how did you handle it?"],
  fri:["Compare the way you exercised when you first started with the way you exercise now. What has changed, and why?","Fitness has become a big part of many people's lives. What trends or issues related to gyms and fitness are people talking about these days, and what is your opinion?"],
  a:{ko:'재활용',q:["Tell me about how recycling works in your country. What kinds of things do people recycle, and how do they do it?","Tell me about a memorable experience you had related to recycling, such as a problem you ran into. What happened?"]},
  rp:{ko:'헬스장 등록',q:[RP11+"You want to join a new gym. Call the gym and ask three or four questions about memberships and facilities.",RP12+"You signed up for the gym, but you were charged for the wrong membership plan. Explain the situation to the manager and suggest two or three solutions.",RP13+"Have you ever had a problem with a service or facility you were paying for? Tell me what happened and how it was resolved."]},
  b:{ko:'집안일',q:["Tell me about a time when something went wrong while you were doing housework, or you could not finish it. What happened, and what did you do about it?","How have the household chores you do changed compared to when you were a child? Tell me about the differences."]}},
 {ko:'해외 여행',
  mon:["You indicated that you like traveling abroad. Tell me about a country or city you have visited. What was it like, and what did you like about it?","What do you usually like to do when you travel overseas? Tell me about the activities you enjoy during your trips."],
  tue:["Tell me about your first trip abroad. Where did you go, who did you go with, and what do you remember most?","Tell me about an unforgettable or unexpected experience you had while traveling overseas. What happened, and how did you deal with it?"],
  fri:["How has overseas travel changed compared to five or ten years ago? Talk about the differences in how people plan and enjoy their trips.","What are some concerns or issues people have when they travel abroad these days, such as costs or safety? How do these issues affect travelers?"],
  a:{ko:'명절·휴일',q:["Tell me about a major holiday in your country. What do people usually do, and what kinds of food do they eat?","Tell me about a particularly memorable holiday from your childhood. What happened, and why do you still remember it?"]},
  rp:{ko:'여행사와 항공편',q:[RP11+"You want to take a trip overseas. Call a travel agency and ask three or four questions about travel packages.",RP12+"On the day of your departure, you are told at the airport that your flight has been canceled. Explain your situation to the airline staff and suggest two or three alternatives.",RP13+"Have you ever had a trip that did not go as planned, such as a delay or a cancellation? Tell me the whole story."]},
  b:{ko:'은행',q:["Tell me about a time when you had a problem at a bank or with a banking service. What was the problem, and how was it resolved?","How have banks and the way people use them changed compared to the past? Tell me about the differences in detail."]}},
 {ko:'축구와 자전거',
  mon:["You indicated that you play soccer or ride a bike. Tell me about the place where you usually do it. What does it look like, and why do you go there?","You said you ride a bike. How often do you ride, where do you go, and what do you usually do before and after riding?"],
  tue:["How did you first start playing soccer or riding a bike? Who taught you, and how did you feel at the time?","Tell me about a memorable game or ride you have had. What happened, and what made it so unforgettable?"],
  fri:["Compare soccer and cycling, or two sports you enjoy. How are they similar, and how are they different?","More and more people are cycling or playing sports for their health. What issues, such as safety or a lack of facilities, do people talk about, and what do you think should be done?"],
  a:{ko:'우리나라 지형·야외 활동',q:["Tell me about the geography of your country. What are the mountains, rivers, or coasts like?","Tell me about a memorable outdoor activity you did in nature, such as hiking or going to the beach. What happened?"]},
  rp:{ko:'자전거 대여',q:[RP11+"You want to rent a bike for a day. Go to a rental shop and ask three or four questions about renting one.",RP12+"You borrowed your friend's bike, but it broke down while you were riding it. Call your friend, explain what happened, and offer two or three ways to make things right.",RP13+"Have you ever broken or lost something that belonged to someone else, or had someone do that to you? Tell me what happened."]},
  b:{ko:'가구·가전',q:["Tell me about a time when a piece of furniture or a home appliance broke or caused a problem. What happened, and how did you solve it?","Compare the furniture or appliances in your home now with those you had when you were a child. What has changed?"]}},
 {ko:'집에서 보내는 휴가',
  mon:["You indicated that you like to spend your vacations at home. What do you usually do during a vacation at home? Describe a typical day.","Who do you usually see or spend time with during your vacations at home? Tell me about the things you do together."],
  tue:["Tell me about what you did during your most recent vacation at home, from the first day to the last.","Tell me about a particularly memorable vacation you spent at home. What happened that made it so special or unusual?"],
  fri:["Compare spending a vacation at home with traveling somewhere. What are the advantages and disadvantages of each?","These days, more people choose to stay home during their vacations instead of traveling. Why do you think this is happening, and what do people say about it?"],
  a:{ko:'가족·친구',q:["Tell me about a family member or a friend you are close to. What is this person like, and what do you usually do together?","Tell me about a memorable event you experienced with your family or friends. What happened, and why is it special to you?"]},
  rp:{ko:'모임 초대',q:[RP11+"Your friend has invited you to a party at their home. Call your friend and ask three or four questions about the party.",RP12+"Something came up, and you cannot go to the party you promised to attend. Call your friend, explain the situation, and suggest two or three alternatives.",RP13+"Have you ever had to miss an important event or gathering? Tell me what happened and how you made up for it."]},
  b:{ko:'모임·기념일',q:["Tell me about a memorable gathering or celebration you attended recently. What was the occasion, and what happened?","How have the ways people celebrate special occasions in your country changed compared to the past? Give me some examples."]}}
];
export const SP: any={
 d1:"You indicated in the survey that you enjoy listening to music. What kinds of music do you listen to, and why do you like them?",
 d2:"Tell me about a memorable experience you have had recently. What happened, where were you, and why was it memorable?",
 p1:"Tell me about the last time you went to a park. Who did you go with, and what did you do there?",
 p2:"Tell me about a memorable experience you had at a park. What happened, and why do you still remember it?",
 intro:"Let's start the interview now. Tell me a little about yourself.",
 m1:"You indicated that you enjoy listening to music. What kinds of music do you like, and who is your favorite singer or composer?"
};
export const DAYS: any={
 1:{type:'서베이 주제 · 묘사와 습관',short:'묘사',skill:'핵심부터 말하고 구체적 디테일 붙이기',src:'mon',frames:['desc','routine'],group:'survey'},
 2:{type:'서베이 주제 · 과거 경험',short:'경험',skill:'과거시제 통제, 문제에서 해결까지',src:'tue',frames:['exp','exp'],group:'survey'},
 3:{type:'돌발 주제 · 묘사와 경험',short:'돌발',skill:'낯선 주제를 아는 이야기로 끌어오기',src:'a',frames:['desc','exp'],group:'surprise'},
 4:{type:'롤플레이 · 11·12·13번',short:'롤플',skill:'의문문 형태 바꾸기와 대안 제시',src:'rp',frames:['rp11','rp12','exp'],group:'roleplay'},
 5:{type:'서베이 주제 · 비교와 이슈',short:'비교',skill:'비교 표현, 의견과 근거',src:'fri',frames:['compare','issue'],group:'survey'},
 6:{type:'돌발 주제 · 경험과 변화',short:'돌발',skill:'과거 서술과 감정 표현',src:'b',frames:['exp','compare'],group:'surprise'},
 0:{type:'미니 모의고사와 주간 복습',short:'모의',skill:'끊기지 않고 끝까지 말하기',group:'mock'}
};
export const SURVEY=['영화 보기','공원 가기','음악 감상하기','축구','수영','자전거','조깅','걷기','헬스','집에서 보내는 휴가','국내 여행','해외 여행'];
export const TAGS: any={tense:'시제',connect:'연결어·문단',detail:'디테일',length:'분량',vocab:'어휘·표현',structure:'구성',grammar:'문법',feeling:'감정·평가',question:'의문문 형태',pron:'발음 점검 후보'};
export const PANE: any={q:'질문',m:'뼈대·모범',a:'내 답변',f:'점검'};
export const START='2026-12-21';
export const phaseOf=(N: number)=>N<=4?{name:'기초',sec:[45,60],sent:'6~8'}:N<=12?{name:'핵심',sec:[60,90],sent:'8~12'}:{name:'실전',sec:[80,100],sent:'10~14'};
export const QFRAME: any={'c4-fri1':'versus','c7-fri1':'versus','c8-fri1':'versus'};
export const frameOf=(qk: string,f: string)=>QFRAME[qk]||f;
/** 질문 하나. round가 1 이상이면 질문 문형을 그 회차에 맞게 바꿉니다. */
export const mkQ=(qk: string,label: string,role: string,text: string,frame: string,round=0)=>({qk,label,role,text:varyQuestion(text,round),frame:frameOf(qk,frame),round});
export function plan(k: string): any {
  const days=Math.round((toUTC(k)-toUTC(START))/864e5);
  if(days<0){
    const base={key:k,K:-1,C:0,N:0,round:0,phase:phaseOf(1),group:'basic',special:true};
    if(k==='2026-12-19') return {...base,kind:'lesson',type:'기초 ① 과거 경험 뼈대',short:'기초',topic:'공원 가기',skill:'과거시제로 한 문단 말하기',qs:[mkQ('s-p1','Q1','예시',SP.p1,'exp'),mkQ('s-p2','Q2','미션',SP.p2,'exp')],model:0,mission:1};
    if(k==='2026-12-20') return {...base,kind:'lesson',type:'기초 ② 자기소개와 묘사',short:'기초',topic:'음악 감상하기',skill:'핵심부터 말하는 묘사',qs:[mkQ('s-i1','Q1','예시',SP.intro,'intro'),mkQ('s-m1','Q2','미션',SP.m1,'desc')],model:0,mission:1};
    return {...base,kind:'diag',type:'진단 레슨',short:'진단',topic:'지금 실력 그대로',skill:'현재 수준과 약점 찾기',qs:[mkQ('s-d1','Q1','진단',SP.d1,'desc'),mkQ('s-d2','Q2','진단',SP.d2,'exp')],model:-1,mission:0};
  }
  const K=Math.floor(days/7),ci=K%8,N=K+1,T=TOPICS[ci],d=dowOf(k),D=DAYS[d],c='c'+(ci+1);
  const round=Math.floor(K/8); // 8주 사이클을 몇 바퀴 돌았는지: 0이면 기본, 1부터 변형
  const base={key:k,K,C:ci+1,N,round,phase:phaseOf(N),type:D.type,short:D.short,skill:D.skill,group:D.group};
  if(d===0) return {...base,kind:'mock',topic:T.ko,qs:[mkQ(c+'-tue2','1','',T.tue[1],'exp',round),mkQ(c+'-a2','2','',T.a.q[1],'exp',round),mkQ(c+'-rp12','3','',T.rp.q[1],'rp12',round),mkQ(c+'-fri1','4','',T.fri[0],'compare',round)]};
  const src=D.src,sub=src==='a'||src==='b';
  const texts=sub?T[src].q:src==='rp'?T.rp.q:T[src];
  const topic=sub?T[src].ko:src==='rp'?T.rp.ko:T.ko;
  const qs=texts.map((t,i)=>mkQ(`${c}-${src}${src==='rp'?11+i:i+1}`,src==='rp'?(11+i)+'번':'Q'+(i+1),i===0?'예시':i===1?'미션':'',t,D.frames[i],round));
  return {...base,kind:'lesson',topic,qs,model:0,mission:1};
}

