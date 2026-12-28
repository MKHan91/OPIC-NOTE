/** 소리로 읽을 영어 문장을 배우는 날짜 순서로 뽑습니다 → scripts/voices.py가 읽음
 *  npx esbuild scripts/voice-texts.ts --bundle --platform=node --format=esm --outfile=/tmp/vt.mjs && node /tmp/vt.mjs 2026-12-28 > voice-texts.json */
import { plan, START } from '../src/curriculum';
import { sentencesOf, expressionsOf, exampleFor } from '../src/answers/index';
import { itemsOf, units, prepEx } from '../src/quiz';
import { partsOf, keyOf } from '../src/voice';
const add = (k: string, n: number) => { const d = new Date(k + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const from = process.argv[2] || START, seen: Record<string, string> = {}, out: { key: string; text: string; week: number }[] = [];
const put = (t: string, week: number) => partsOf(t).forEach(s => { const k = keyOf(s); if (seen[k] && seen[k] !== s) throw new Error('열쇠가 겹침: ' + s + ' / ' + seen[k]); if (!seen[k]) { seen[k] = s; out.push({ key: k, text: s, week }); } });
const cut = Math.floor((Date.parse(from) - Date.parse(START)) / 6048e5);
put('You indicated in the survey that you enjoy listening to music. What kinds of music do you listen to? Tell me about your favorite singer in as much detail as possible.', cut); // 목소리 들어 보기 문장
const all = (q: { qk: string; text: string }, w: number) => {
  put(q.text, w); sentencesOf(q.qk, 0).forEach(s => put(s, w));
  expressionsOf(q.qk, 0).forEach(e => { put(e[0], w); put(exampleFor(e[0], 0) || '', w); });
  const it = itemsOf(q.qk); [...it.s, ...it.j, ...it.f.reduce((a, b) => a.concat(b), [] as any[])].forEach((x: any) => put(x.en, w));
  put(prepEx({ type: 'whole', qk: q.qk }, Math.random).full || '', w);
};
for (const w of [cut, ...Array.from({ length: 8 }, (_, i) => i).filter(i => i !== cut)]) {
  for (let d = 0; d < 7; d++) (plan(add(START, w * 7 + d)).qs || []).forEach((q: any) => all(q, w));
  if (!w) units().filter(u => !u.sec).forEach(u => all(u, w)); // 날짜에 매이지 않은 기초 질문(진단, 모의고사)
}
console.log(JSON.stringify(out, null, 0));
