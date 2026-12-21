// 사이클 1: 영화 보기 · 집·거주지 · 영화 예매 · 인터넷·동영상
// 각 줄 맨 앞 숫자는 답변 뼈대의 단계 번호, *별표* 안은 핵심 표현입니다.
export const c1: Record<string, string[]> = {
  'c1-mon1': [
    "0 Well, *when it comes to* movies, *I'd say* I'm a big fan of thrillers and crime movies.",
    "1 *First of all*, I love stories with a lot of twists, so I can't guess the ending. *On top of that*, I enjoy movies based on true events because they feel more real to me.",
    "2 *What I like most is* the tension. When I watch a good thriller, I completely forget about my work and my worries for two hours.",
    "3 *That's why* I watch at least one thriller every weekend, either at the theater or at home.",
  ],
  'c1-mon2': [
    "0 *I usually* go to the movies about twice a month, mostly on Friday nights with my best friend.",
    "1 First, we check the reviews and book our seats on a mobile app. *After that*, we have a light dinner near the theater and buy some popcorn. When the movie is over, we go to a cafe and talk about our favorite scenes.",
    "2 But *whenever* I'm really tired from work, I just watch a movie at home on my laptop.",
    "3 *To be honest*, the chat after the movie is my favorite part. *It really helps me* relax after a long week.",
  ],
  'c1-tue1': [
    "0 *I still remember* the movie I saw about a month ago. It was a Friday night, and I was feeling really tired from work.",
    "1 My friend had recommended a movie about a family that gets lost at sea, so I went to see it alone.",
    "2 At first, the story was slow, and I almost fell asleep. *But then*, the father made a difficult choice to save his children, and I couldn't take my eyes off the screen.",
    "3 *In the end*, the whole family came home safely, and many people in the theater were crying, including me.",
    "4 *Looking back*, it was memorable because it reminded me of my own parents. I called them right after the movie.",
  ],
  'c1-tue2': [
    "0 It happened about two years ago. I was watching an action movie with my friend at a theater near my home.",
    "1 We had been waiting for that movie for months, so we were really excited.",
    "2 *But then*, *something unexpected happened*. In the middle of the movie, the screen suddenly went black, and everyone was confused.",
    "3 We waited for about ten minutes, and *luckily*, the staff fixed the problem. They also apologized and gave everyone a free ticket.",
    "4 *Looking back*, it was annoying at first, but now it is a funny memory. I even used the free ticket to watch the same movie again.",
  ],
  'c1-fri1': [
    "0 When I was young, we *used to* go to a small theater in my neighborhood. We had to stand in a long line to buy paper tickets, and the seats were small and uncomfortable.",
    "1 *These days*, everything is different. I book my seat on my phone in a minute, and theaters have huge screens and comfortable chairs. Also, many people just watch movies at home on streaming services.",
    "2 I think this changed *mainly because* technology has developed so fast.",
    "3 *Personally*, I like the convenience, but I sometimes miss the excitement of the old days.",
  ],
  'c1-fri2': [
    "0 *One issue people often talk about is* that fewer people go to theaters because of streaming services.",
    "1 *I think it's because* tickets have become expensive, while streaming is cheap and convenient. You can watch anything at home whenever you want.",
    "2 *As a result*, some small theaters in my city have closed, and my friends say they only go to theaters for big action movies.",
    "3 *In my opinion*, both have a place. *For example*, I watched a space movie on a huge screen last month, and the sound was amazing. I can't get that feeling on my sofa, so I hope theaters survive.",
  ],
  'c1-a1': [
    "0 Well, I live in a small apartment on the tenth floor, about twenty minutes from my office.",
    "1 *First of all*, it has two rooms, a living room, and a small kitchen. The living room has big windows, so it gets a lot of sunlight. *On top of that*, there is a nice view of a park from the balcony.",
    "2 *What I like most is* the living room. I have a comfortable sofa and a big TV there, so I spend most of my evenings in that room.",
    "3 It's not a big place, but *I'd say* it's perfect for me.",
  ],
  'c1-a2': [
    "0 It happened last winter. I came home late at night, and it was freezing outside.",
    "1 *As soon as* I opened the door, I noticed the apartment was really cold.",
    "2 *It turned out* the heating system had broken down. *To make matters worse*, it was too late to call a repair person.",
    "3 So *I had no choice but to* wear my thick jacket and sleep under three blankets. The next morning, I called the management office, and a repair person fixed it in an hour.",
    "4 *Since then*, I check the heater before winter starts. *I learned that* small checks can save a lot of trouble.",
  ],
  'c1-rp11': [
    "0 Hi, *I'm calling to ask about* the movies showing this weekend. My friend and I are planning to come on Saturday.",
    "1 First, *could you tell me* what time the new action movie starts in the evening? Also, *I was wondering if* there are still two seats together in the middle. *I'd also like to know* how much the tickets are, and if you have any discounts. Oh, and one more thing. Is there a parking lot near the theater?",
    "2 Okay, that's all I wanted to know. *Thanks for your help*. I'll book the tickets online right away.",
  ],
  'c1-rp12': [
    "0 Excuse me, *there's a problem with* my tickets. I booked two tickets for the seven o'clock action movie, but these tickets are for a different movie.",
    "1 *I'm really sorry, but* I can't watch this one. My friend and I have been waiting for that action movie for weeks.",
    "2 So, could you change these to the right movie at seven? *If that's not possible*, *how about* giving us seats for the next showing? *Or maybe* you could just give us a refund, and we will come back another day.",
    "3 *Which option works best for you*? I'd really appreciate your help.",
  ],
  'c1-rp13': [
    "0 Yes, I have. It was last summer, and I was planning to go to a concert with my sister.",
    "1 I had booked two tickets online a month before the concert.",
    "2 *But then*, when we arrived, the staff said they couldn't find my reservation. *I was really embarrassed* because my sister was so excited.",
    "3 *Luckily*, I still had the confirmation email on my phone. I showed it to the staff, and they found the mistake in their system. They let us in just before the concert started.",
    "4 *Since then*, I always take a screenshot of my booking. *I learned that* you should always keep the proof.",
  ],
  'c1-b1': [
    "0 *I still remember* a video I watched about a year ago. *At that time*, I had just moved into a new apartment.",
    "1 I wanted to put up some shelves, but *I had never* used a drill before.",
    "2 I tried to do it myself, and I almost made a big hole in the wall. I was really frustrated.",
    "3 So I searched online and found a ten-minute video that explained every step slowly. I followed it, and *in the end*, I finished the shelves in an hour.",
    "4 *Looking back*, that video saved me time and money. *Since then*, *whenever* I need to fix something, I look for a video first.",
  ],
  'c1-b2': [
    "0 When I first started using the Internet, I *used to* sit at a desktop computer at home. I mostly sent emails and searched for information for school.",
    "1 *These days*, I'm online all day on my phone. I watch videos, order food, pay bills, and even talk to my coworkers through apps.",
    "2 *The biggest difference is* speed and convenience. I think it changed *mainly because* smartphones became so common.",
    "3 *Personally*, I love how easy everything is now. But *to be honest*, I sometimes feel I spend too much time online, so I try to put my phone away at night.",
  ],
};
