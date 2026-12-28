/** 앱에 담아 둔 목소리(화면 없이 도는 부분).
 *  앱의 영어 문장을 미리 음성 파일로 만들어 dist/site/audio/<목소리>/<열쇠>.mp3에 둡니다(scripts/voices.py).
 *  열쇠는 문장 글자로 셈하므로, 문장이 바뀌면 옛 파일은 저절로 쓰이지 않습니다. */
/** 다섯 목소리에 모두 있는 문장의 열쇠들. build.mjs가 dist/site/audio를 보고 채웁니다. */
declare const REC_KEYS: string;

/** wpm: 문장 사이 쉬는 시간까지 넣어 잰, 1배속에서 분당 읽는 단어 수 */
export interface Rec { id: string; name: string; female: boolean; wpm: number }
export const REC: Rec[] = [
  { id: 'heart', name: '1번 Heart', female: true, wpm: 153 },
  { id: 'bella', name: '2번 Bella', female: true, wpm: 160 },
  { id: 'f3', name: '3번', female: true, wpm: 162 },
  { id: 'f1', name: '4번', female: true, wpm: 160 },
  { id: 'michael', name: '5번 Michael', female: false, wpm: 158 },
];
/** 문장 사이 쉬는 시간(1배속) */
export const REC_GAP = 350;
export const partsOf = (t: string): string[] => (String(t).replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').match(/[^.!?]+(?:[.!?]+["')]*|$)/g) || []).map(s => s.trim()).filter(s => /[a-z]/i.test(s));
export const keyOf = (s: string): string => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
const have = new Set(typeof REC_KEYS === 'string' ? REC_KEYS.split(' ').filter(Boolean) : []);
export const recReady = have.size > 0;
/** 글 전체가 녹음돼 있을 때만 파일 열쇠들을 돌려줍니다. 한 문장이라도 없으면 null(한 글 안에서 목소리가 섞이지 않게). */
export function clipsOf(text: string): string[] | null { const ks = partsOf(text).map(keyOf); return ks.length && ks.every(k => have.has(k)) ? ks : null; }
