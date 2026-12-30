// 실행 환경 연결.
// 어디서나: 브라우저 기본 기능(음성 합성, 음성 인식, localStorage)으로 동작합니다.
// Claude 안에서 열렸을 때만: Claude의 저장소, 음성, AI 피드백을 추가로 씁니다.
// Claude 밖에서 AI: 내 Claude API 키를 넣으면 Anthropic을 직접 불러 같은 AI 기능을 씁니다.
declare global { interface Window { claude?: any; webkitSpeechRecognition?: any; SpeechRecognition?: any; } }

import { REC, REC_GAP, clipsOf, recReady } from './voice';
export const inClaude = !!(window.claude && window.claude.use);

export const caps: { sample: any; tts: any; dict: any; db: any } = { sample: undefined, tts: undefined, dict: undefined, db: undefined };
/** 지금 읽는 중인지. phase: 'starting'은 누른 뒤 첫 소리를 기다리는 동안, 'speaking'은 소리가 나는 동안 */
export const speech: { speaking: boolean; text: string; phase: '' | 'starting' | 'speaking' } = { speaking: false, text: '', phase: '' };
let speechListener: () => void = () => {};
/** 읽기 상태가 바뀔 때마다 부를 곳(재생 버튼에 '재생 중' 표시를 하는 데 씁니다). */
export const onSpeech = (f: () => void) => { speechListener = f; };
function setSpeech(on: boolean, phase: '' | 'starting' | 'speaking' = 'starting') {
  speech.speaking = on; speech.phase = on ? (phase || 'starting') : '';
  try { speechListener(); } catch (e) { /* 무시 */ }
}
/** 보는 사람이 이 아티팩트의 소리 내어 읽기를 껐을 때: 브라우저 목소리로 돌려 읽지 않고 듣기 버튼을 숨깁니다. */
let ttsDenied = false;
let capsChanged: (what: string) => void = () => {};
let sayToken = 0;

/* ---------- 읽어 주기 ---------- */
/* 목소리 고르기
 * 브라우저 음성은 기기에 들어 있는 목소리를 빌려 씁니다. 같은 기기에도 사람 같은 목소리와 기계음이 섞여 있어서,
 * 이름으로 자연스러움을 어림해 가장 나은 것을 고르고(자동), 사용자가 직접 들어 보고 바꿀 수 있게 합니다.
 * Claude 안에서는 Claude 목소리 네 가지 가운데 고를 수 있습니다. 고른 값은 이 기기에만 저장합니다.
 */
const VOICE_KEY = 'opic-al-note-voice';
/** rec: 앱에 담아 둔 목소리. '' = 자동(첫 번째), 'off' = 기기 목소리를 직접 고름 */
const voicePref: { web: string; claude: string; rec: string } = { web: '', claude: '', rec: '' };
try {
  const r = JSON.parse(localStorage.getItem(VOICE_KEY) || 'null');
  if (r && typeof r === 'object') { if (typeof r.web === 'string') voicePref.web = r.web.slice(0, 200); if (typeof r.claude === 'string') voicePref.claude = r.claude.slice(0, 40); if (typeof r.rec === 'string') voicePref.rec = r.rec.slice(0, 40); }
} catch (e) { /* 저장된 값이 없으면 자동 */ }
const saveVoicePref = () => { try { localStorage.setItem(VOICE_KEY, JSON.stringify(voicePref)); } catch (e) { /* 무시 */ } };
let claudeVoices = ['buttery', 'airy', 'glassy', 'rounded'];
const voiceId = (v: any): string => String(v.voiceURI || v.name || '');
function enVoices(): any[] { try { return window.speechSynthesis.getVoices().filter(v => /^en([-_]|$)/i.test(v.lang)); } catch (e) { return []; } }
// 장난감 같은 효과음 목소리와 옛 합성기 목소리(애플 기기에 기본으로 들어 있음)
const NOVELTY = /^(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Deranged|Good News|Hysterical|Jester|Organ|Pipe Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Fred|Junior|Kathy|Ralph|Princess|Bruce|Agnes|Vicki|Victoria)\b/i;
const ELOQUENCE = /^(Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley)\b/i;
// 여성 목소리로 알려진 이름. 브라우저는 목소리의 성별을 알려 주지 않아 이름으로만 알 수 있습니다.
// OPIc의 진행자 Ava가 미국 여성 목소리라서, 자동 선택은 품질이 비슷하면 미국 여성 목소리를 먼저 고릅니다(실제 Ava의 음성은 쓸 수 없습니다).
const FEMALE = /^(Microsoft\s+)?(Samantha|Ava|Allison|Susan|Zoe|Joelle|Noelle|Nicky|Aria|Jenny|Michelle|Ana|Emma|Zira|Karen|Moira|Tessa|Kate|Serena|Martha|Fiona|Veena|Catherine|Isha|Sonia|Libby|Natasha|Clara|Neerja)\b|Female|^Google US English$/i;
const isFemale = (v: any) => FEMALE.test(String(v.name || ''));
/** 이름과 식별자로 어림한 자연스러움 점수. 높을수록 사람 목소리에 가깝다고 봅니다(직접 재 본 값이 아니라 어림입니다). */
function voiceQuality(v: any): number {
  const n = String(v.name || ''), u = String(v.voiceURI || ''), both = n + ' ' + u;
  let s = /en[-_]US/i.test(v.lang) ? 30 : /en[-_](GB|AU|CA)/i.test(v.lang) ? 12 : 5;   // 시험은 미국 영어
  if (/premium/i.test(both)) s += 60; else if (/enhanced/i.test(both)) s += 45;
  if (/natural|neural/i.test(n)) s += 55; else if (/online/i.test(n)) s += 30;
  if (/siri/i.test(both)) s += 40;
  if (/^Google (US|UK) English/i.test(n)) s += 35;
  if (/^(Samantha|Ava|Zoe|Evan|Nathan|Joelle|Noelle|Allison|Susan|Tom|Aaron|Nicky|Alex)\b/i.test(n)) s += 20;
  if (/eloquence/i.test(u) || ELOQUENCE.test(n)) s -= 70;
  if (NOVELTY.test(n)) s -= 90;
  if (/espeak/i.test(both)) s -= 80;
  if (/^Microsoft (David|Zira|Mark)\b/i.test(n) && !/online/i.test(n)) s -= 10;
  if (v.default) s += 3;
  return s;
}
/** 순서를 정하는 점수: 자연스러움에, 시험 진행자와 같은 여성 목소리면 조금 더합니다. */
const voiceScore = (v: any) => voiceQuality(v) + (isFemale(v) ? 12 : 0);
const rankedVoices = () => enVoices().map((v, i) => ({ v, i, s: voiceScore(v), q: voiceQuality(v) })).sort((a, b) => b.s - a.s || a.i - b.i);
function webVoice() {
  const vs = rankedVoices(); if (!vs.length) return null;
  const mine = voicePref.web ? vs.find(x => voiceId(x.v) === voicePref.web) : null;
  return (mine || vs[0]).v;
}
// 음성 파일은 호스팅된 사이트에만 있습니다(Claude 안과 파일로 연 화면에서는 쓰지 않음).
const recOn = recReady && !inClaude && location.protocol === 'https:';
const recVoice = () => recOn && voicePref.rec !== 'off' ? REC.find(r => r.id === voicePref.rec) || REC[0] : null;
const REGION: Record<string, string> = { US: '미국', GB: '영국', AU: '호주', CA: '캐나다', IN: '인도', IE: '아일랜드', ZA: '남아공', NZ: '뉴질랜드', SG: '싱가포르', PH: '필리핀', NG: '나이지리아', HK: '홍콩' };
const regionKo = (lang: string) => { const m = /^en[-_]([A-Za-z]{2})/.exec(lang || ''); const c = m ? m[1].toUpperCase() : ''; return c ? (REGION[c] || c) : ''; };
const cleanVoiceName = (n: string) => String(n || '').replace(/^Microsoft\s+/i, '').replace(/\s+-\s+English.*$/i, '').slice(0, 44) || '이름 없는 목소리';
export interface VoiceItem { id: string; name: string; region: string; tag: '' | 'good' | 'robot'; female?: boolean; }
/** 목소리 고르기 창에 보여 줄 정보. engine: 'claude'는 Claude 목소리, 'rec'은 앱에 담아 둔 목소리(기기 목소리도 고를 수 있음), 'web'은 기기 목소리만 */
export function voiceInfo(): { engine: 'claude' | 'rec' | 'web' | 'none'; chosen: string; auto: string; list: VoiceItem[] } {
  if (ttsDenied) return { engine: 'none', chosen: '', auto: '', list: [] };
  if (caps.tts) return { engine: 'claude', chosen: claudeVoices.indexOf(voicePref.claude) >= 0 ? voicePref.claude : '', auto: '', list: claudeVoices.map(n => ({ id: n, name: n.charAt(0).toUpperCase() + n.slice(1), region: '', tag: '' as const })) };
  if (!('speechSynthesis' in window)) return { engine: 'none', chosen: '', auto: '', list: [] };
  const vs = rankedVoices();
  const webId = voicePref.web && vs.some(x => voiceId(x.v) === voicePref.web) ? voicePref.web : '';
  return {
    engine: recOn ? 'rec' : 'web',
    chosen: !recOn || voicePref.rec === 'off' ? webId : voicePref.rec && 'rec:' + voicePref.rec,
    auto: recOn ? REC[0].name : vs.length ? cleanVoiceName(vs[0].v.name) : '',
    list: (recOn ? REC : []).map(r => ({ id: 'rec:' + r.id, name: r.name, region: '미국', tag: '', female: r.female }) as VoiceItem).concat(vs.map(x => ({ id: voiceId(x.v), name: cleanVoiceName(x.v.name), region: regionKo(x.v.lang), tag: x.q >= 70 ? 'good' as const : x.q < 0 ? 'robot' as const : '' as const, female: isFemale(x.v) }))),
  };
}
/** 목소리를 고릅니다. 빈 문자열은 자동(담아 둔 첫 목소리나 가장 나은 것으로 어림한 기기 목소리, Claude에서는 내 Claude 설정) */
export function setVoice(id: string) {
  if (caps.tts) voicePref.claude = id;
  else if (recOn && (!id || id.startsWith('rec:'))) voicePref.rec = id.slice(4);
  else { voicePref.web = id; if (recOn) voicePref.rec = 'off'; }
  saveVoicePref();
}
/** 소리를 낼 수 있는지. Claude 음성을 연결하는 동안(아직 답이 없을 때)에도 기기 목소리가 있으면 그것으로 읽습니다. */
export const canSpeak = () => !ttsDenied && (!!caps.tts || 'speechSynthesis' in window);

/* ---------- 소리 버튼(Claude가 직접 그리는 버튼) ----------
 * 휴대폰 앱이나 사파리처럼 Claude가 소리 켜기 버튼을 직접 그리는 곳에서는, 그 버튼을 켜야 읽을 수 있습니다.
 * 불러올 때마다 꺼진 채 시작하고, 꺼져 있으면 읽기 요청이 소리 없이 거절됩니다.
 * 버튼 자리는 화면 오른쪽 위(#soundslot)로 정해 두고, 꺼져 있을 때 듣기를 누르면 어디를 눌러야 하는지 알려 줍니다.
 * 버튼을 켜면 방금 누른 질문을 이어서 읽습니다.
 */
export const sound = { owned: false, on: true, known: false };
let soundListener: (why: string) => void = () => {};
/** why: 'state' 버튼 상태가 바뀜, 'off' 꺼진 채 듣기를 누름, 'gesture' 한 번 더 눌러야 함, 'denied' 소리 내어 읽기가 꺼져 있음, 'busy' 마이크를 쓰는 중 */
export const onSoundEvent = (f: (why: string) => void) => { soundListener = f; };
const soundEvent = (why: string) => { try { soundListener(why); } catch (e) { /* 무시 */ } };
let pending: { run: () => void; at: number } | null = null;
/** 소리 버튼이 꺼진 채 눌렀던 것: 1분 안에 켜면 이어서 합니다. */
export function whenSoundOn(run: () => void) { pending = { run, at: Date.now() }; }
export type SoundIssue = '' | 'off' | 'denied' | 'none' | 'wait';
/** 지금 소리를 못 내는 이유(화면 안내용). '': 문제없음 */
export function soundIssue(): SoundIssue {
  if (ttsDenied) return 'denied';
  if (caps.tts) return sound.owned && !sound.on ? 'off' : '';
  if ('speechSynthesis' in window) return '';
  return caps.tts === undefined && inClaude ? 'wait' : 'none';
}
const darkNow = () => { try { return document.documentElement.dataset.theme === 'dark' || (document.documentElement.dataset.theme !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches); } catch (e) { return false; } };
function placeSoundButton() {
  const slot = document.getElementById('soundslot');
  if (!caps.tts || !caps.tts.soundButton || !slot) return;
  Promise.resolve(caps.tts.soundButton(slot, { tone: darkNow() ? 'dark' : 'light' })).then((owned: any) => {
    if (owned) { sound.owned = true; if (!sound.known) sound.on = false; }
    else if (!sound.known) { sound.owned = false; sound.on = true; }
    document.documentElement.classList.toggle('ps', sound.owned);
    soundEvent('state');
  }).catch(() => { /* 버튼 자리를 못 받으면 Claude가 듣기를 누를 때 구석에 버튼을 띄웁니다 */ });
}

/* ---------- 읽는 속도 맞추기 ----------
 * 음성 엔진과 목소리마다 "1배속"의 빠르기가 다릅니다. 그래서 배속을 고정하지 않고
 * 목표 속도(분당 단어 수)를 정해 둔 뒤, 읽을 때마다 실제로 걸린 시간을 재서
 * 그 목소리가 1배속에서 분당 몇 단어를 읽는지 추정하고 배속을 거기에 맞춥니다.
 */
const PACE_KEY = 'opic-al-note-pace';
/** 시험 속도로 잡은 값. OPIc 진행자의 말 속도는 공개된 수치가 없어 추정한 값입니다. */
export const PACE_DEFAULT = 150;
export const PACE_OPTIONS = [130, 140, 150, 160, 170];
/** 한 번도 재지 않은 목소리에 쓰는 가정값(1배속에서 분당 단어 수) */
const ASSUME = { claude: 160, web: 175 };
const pace: { target: number; base: Record<string, { wpm: number; n: number }> } = { target: PACE_DEFAULT, base: {} };
let paceListener: () => void = () => {};
try {
  const p = JSON.parse(localStorage.getItem(PACE_KEY) || 'null');
  if (p && typeof p === 'object') {
    if (PACE_OPTIONS.indexOf(p.target) >= 0) pace.target = p.target;
    if (p.base && typeof p.base === 'object') Object.keys(p.base).slice(0, 12).forEach(k => { const b = p.base[k]; if (b && b.wpm > 80 && b.wpm < 320) pace.base[k] = { wpm: +b.wpm, n: Math.min(99, +b.n || 1) }; });
  }
} catch (e) { /* 저장된 값이 없거나 읽을 수 없으면 기본값 */ }
const savePace = () => { try { localStorage.setItem(PACE_KEY, JSON.stringify(pace)); } catch (e) { /* 무시 */ } };
const claudeVoice = () => (claudeVoices.indexOf(voicePref.claude) >= 0 ? voicePref.claude : '');
const webKey = () => { const v = webVoice(); return 'web:' + (v ? v.name : 'default'); };
const voiceKey = () => { if (caps.tts) return claudeVoice() ? 'claude:' + claudeVoice() : 'claude'; const r = recVoice(); return r ? 'rec:' + r.id : webKey(); };
const recWpm = (key: string) => { const r = REC.find(x => 'rec:' + x.id === key); return r ? r.wpm : 0; };
const baseOfVoice = (key: string) => recWpm(key) || (pace.base[key] ? pace.base[key].wpm : (key.indexOf('claude') === 0 ? ASSUME.claude : ASSUME.web));
/** 목표 속도의 mult배로 읽으려면 엔진에 줄 배속 */
function engineRate(key: string, mult: number) {
  const r = mult * pace.target / baseOfVoice(key);
  return key === 'claude' ? Math.min(1.5, Math.max(0.7, r)) : Math.min(1.6, Math.max(0.6, r));
}
/** 한 번만 튄 값은 버리고, 같은 쪽으로 두 번 연속 튀면 목소리가 바뀐 것으로 보고 받아들입니다. */
let odd: { key: string; b: number } | null = null;
/** 방금 읽은 결과로 이 목소리의 1배속 빠르기를 고칩니다. */
function learnPace(key: string, text: string, rate: number, ms: number) {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  if (words < 6 || !(ms > 1500)) return;
  const b = words / (ms / 60000) / rate;
  if (!(b > 80 && b < 320)) return;
  const cur = pace.base[key];
  if (cur && cur.n >= 2 && Math.abs(b - cur.wpm) / cur.wpm > 0.35) {
    if (odd && odd.key === key && Math.abs(b - odd.b) / odd.b < 0.2) { pace.base[key] = { wpm: (b + odd.b) / 2, n: cur.n + 1 }; odd = null; }
    else { odd = { key, b }; return; }
  } else {
    odd = null;
    pace.base[key] = { wpm: cur ? (cur.wpm + b) / 2 : b, n: (cur ? cur.n : 0) + 1 };   // 지금까지의 값과 새로 잰 값의 평균
  }
  savePace();
  try { paceListener(); } catch (e) { /* 무시 */ }
}
export const paceTarget = () => pace.target;
export function setPaceTarget(wpm: number) { if (PACE_OPTIONS.indexOf(wpm) >= 0) { pace.target = wpm; savePace(); } }
export const onPace = (f: () => void) => { paceListener = f; };
/** 지금 목소리의 상태: 잰 적이 있는지, 1배속 빠르기, 지금 쓰는 배속 */
export function paceInfo() {
  const key = voiceKey(), b = pace.base[key];
  return { measured: !!b || recWpm(key) > 0, samples: b ? b.n : 0, base: Math.round(baseOfVoice(key)), rate: engineRate(key, 1), target: pace.target };
}

/**
 * 영어 문장을 읽고, 다 읽으면 끝나는 Promise. 새 호출은 이전 읽기를 끊습니다.
 * mult는 목표 속도에 대한 배수입니다(1이면 목표 속도 그대로, 0.8이면 그보다 느리게).
 */
/** 소리를 내지 못했을 때(중간에 멈춘 것은 제외) 알릴 곳. 질문을 소리로만 내는 화면이 글로 바꿔 보여 주는 데 씁니다.
 *  why: 'fail' 소리를 내지 못함, 'limited' 읽기 요청이 잠시 너무 많음 */
let sayFailListener: (text: string, why: string) => void = () => {};
export const onSayFail = (f: (text: string, why: string) => void) => { sayFailListener = f; };
const sayFailed = (text: string, why = 'fail') => { try { sayFailListener(text, why); } catch (e) { /* 무시 */ } };
/**
 * 마지막 읽기가 소리를 내지 못한 이유(화면 안내용).
 * off 소리 버튼이 꺼짐 · gesture 한 번 더 눌러야 함 · limited 요청이 잠시 많음 · busy 마이크 사용 중
 * denied 이 앱의 소리 내어 읽기가 꺼짐 · fail 기기나 서비스가 소리를 내지 못함 · stopped 멈춤(고장이 아님)
 */
export type SayIssue = '' | 'off' | 'gesture' | 'limited' | 'busy' | 'denied' | 'fail' | 'stopped';
const issue: { why: SayIssue; retryMs: number } = { why: '', retryMs: 0 };
export const lastSayIssue = () => ({ why: issue.why, retryMs: issue.retryMs });
const setIssue = (why: SayIssue, retryMs = 0): SayIssue => { issue.why = why; issue.retryMs = retryMs > 0 ? Math.min(3600000, Math.round(retryMs)) : 0; return why; };
/** Claude 목소리가 거절한 이유를 정리합니다. quiet이면 알림(토스트)을 띄우지 않고 이유만 돌려줍니다. */
function claudeIssue(e: any, text: string, quiet: boolean): SayIssue {
  const code = e && e.code, retry = e && typeof e.retryAfterMs === 'number' ? e.retryAfterMs : 0;
  if (code === 'stopped' && sound.owned && !sound.on) { if (!quiet) soundEvent('off'); return setIssue('off'); }
  if (code === 'no_gesture') { if (!quiet) soundEvent('gesture'); return setIssue('gesture', retry); }
  // 멈춤(내가 멈춤, 보는 사람이 멈춤, 화면이 가려짐)은 고장이 아닙니다.
  if (code === 'stopped') return setIssue('stopped');
  if (code === 'busy') { if (!quiet) soundEvent('busy'); return setIssue('busy'); }
  if (code === 'not_granted') { ttsDenied = true; capsChanged('tts'); soundEvent('denied'); return setIssue('denied'); }
  if (code === 'rate_limited') { setIssue('limited', retry); if (!quiet) sayFailed(text, 'limited'); return 'limited'; }
  setIssue('fail');
  if (!quiet) sayFailed(text, 'fail');
  return 'fail';
}
export function say(text: string, mult = 1): Promise<boolean> {
  if (ttsDenied) { setIssue('denied'); return Promise.resolve(false); }
  const mine = ++sayToken;
  stopClips();
  speech.text = text;
  setIssue('');
  const key = voiceKey(), rate = engineRate(key, mult);
  if (caps.tts) {
    // Claude가 그리는 소리 버튼이 꺼져 있으면 요청해도 거절되므로, 먼저 켜 달라고 알리고 켜지면 이어서 읽습니다.
    if (sound.owned && !sound.on) { pending = { run: () => { say(text, mult); }, at: Date.now() }; setIssue('off'); soundEvent('off'); return Promise.resolve(false); }
    setSpeech(true, 'starting');
    return Promise.resolve()
      .then(() => caps.tts.speak(text, claudeVoice() ? { language: 'en', rate, voice: claudeVoice() } : { language: 'en', rate }))
      .then((res: any) => {
        if (mine !== sayToken) { setIssue('stopped'); return false; }
        if (res && res.playedMs > 0) learnPace(key, text, rate, res.playedMs);
        return true;
      }, (e: any) => {
        if (mine !== sayToken) { setIssue('stopped'); return false; }
        if (e && e.code === 'stopped' && sound.owned && !sound.on) pending = { run: () => { say(text, mult); }, at: Date.now() };
        claudeIssue(e, text, false);
        return false;
      })
      .finally(() => { if (mine === sayToken) setSpeech(false); });
  }
  const rec = recVoice(), clips = rec && clipsOf(text);
  return rec && clips ? sayClips(rec.id, clips, rate, mine).then(ok => ok === null ? sayWeb(text, mult, mine) : ok) : sayWeb(text, mult, mine);
}

/* ---------- 앱에 담아 둔 목소리 ---------- */
const SILENCE = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQQAAACAgICA';
let recAudio: HTMLAudioElement | null = null;
/** 지금 트는 파일이 끝나기를 기다리는 곳에 그만 기다리라고 알립니다. */
let endClip: () => void = () => {};
function stopClips() { if (recAudio && recAudio.getAttribute('src')) { recAudio.pause(); recAudio.removeAttribute('src'); recAudio.load(); } endClip(); }
const within = <T>(p: Promise<T>, ms: number) => Promise.race([p, new Promise<never>((_, no) => setTimeout(() => no(new Error('timeout')), ms))]);
/** 문장 파일들을 이어서 틉니다. true 끝까지 읽음, false 도중에 멈춤, null 틀 수 없음(기기 목소리로 대신 읽게) */
async function sayClips(id: string, keys: string[], rate: number, mine: number): Promise<boolean | null> {
  const a = recAudio || (recAudio = new Audio()), live = () => mine === sayToken;
  let urls: string[] = [];
  // 아이폰은 누른 순간에 튼 적이 있는 소리 칸만 나중에 스스로 틀 수 있어서, 파일을 받기 전에 빈 소리를 먼저 틉니다.
  a.src = SILENCE; a.play().catch(() => { /* 곧 진짜 소리로 바꾸므로 무시 */ });
  setSpeech(true, 'starting');
  try {
    urls = (await within(Promise.all(keys.map(k => fetch(`audio/${id}/${k}.mp3`).then(r => { if (!r.ok) throw new Error(String(r.status)); return r.blob(); }))), 6000)).map(b => URL.createObjectURL(b));
    for (let i = 0; i < urls.length && live(); i++) {
      if (i) await new Promise(r => setTimeout(r, REC_GAP / rate));
      if (!live()) break;
      a.src = urls[i]; a.defaultPlaybackRate = a.playbackRate = rate;
      await within(a.play(), 4000);
      if (!live()) break;
      setSpeech(true, 'speaking');
      await new Promise<void>((ok, no) => { endClip = ok; a.onpause = a.onended = () => ok(); a.onerror = () => no(new Error('play')); });
      if (live() && !a.ended) hush(); // 전화나 잠금 화면이 멈춘 경우
    }
    if (live()) { setSpeech(false); stopClips(); return true; } // 다 읽으면 소리 칸을 비워 마이크가 바로 쓸 수 있게 합니다.
    setIssue('stopped'); return false;
  } catch (e) {
    if (live()) return null;
    setIssue('stopped'); return false;
  } finally { urls.forEach(u => URL.revokeObjectURL(u)); }
}

/** 기기에 들어 있는 목소리로 읽습니다. */
function sayWeb(text: string, mult: number, mine: number): Promise<boolean> {
  const key = webKey(), rate = engineRate(key, mult);
  if (!('speechSynthesis' in window)) { setSpeech(false); setIssue('fail'); sayFailed(text); return Promise.resolve(false); }
  return new Promise<boolean>(resolve => {
    try {
      const s = window.speechSynthesis;
      // 아무것도 읽지 않을 때 cancel()을 부르면 일부 휴대폰(안드로이드 크롬)에서 바로 다음 읽기가 소리 없이 끝납니다.
      if (s.speaking || s.pending) s.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US'; u.rate = rate;
      const v = webVoice(); if (v) u.voice = v;
      const now = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());
      const asked = now(); let started = 0, ended = false;
      const done = (ok: boolean, failed = false) => {
        if (ended) return;
        ended = true; clearTimeout(guard); clearTimeout(cap);
        if (ok && mine === sayToken) learnPace(key, text, rate, now() - (started || asked));
        if (mine !== sayToken) setIssue('stopped');
        else if (failed) { setIssue('fail'); sayFailed(text); }
        else if (!ok) setIssue('stopped');
        if (mine === sayToken) setSpeech(false);
        resolve(ok && mine === sayToken);
      };
      // 끝났다는 신호를 주지 않는 기기가 있습니다. 읽기를 시작했다면, 아주 느리게 읽어도 끝났을 시간에 끝난 것으로 봅니다.
      const cap = setTimeout(() => done(started > 0 || s.speaking), Math.max(12000, text.split(/\s+/).length * 900 + 6000));
      // 일부 기기는 음성 기능이 있다고 답하고도 아무 소리도 내지 않습니다. 4초 안에 읽기를 시작하지 않으면 실패로 봅니다.
      const guard = setTimeout(() => { if (!started && !s.speaking) done(false, true); }, 4000);
      u.onstart = () => { started = now(); if (mine === sayToken && !ended) setSpeech(true, 'speaking'); };
      u.onend = () => done(true);
      u.onerror = (ev: any) => done(false, !(ev && (ev.error === 'canceled' || ev.error === 'interrupted')));
      setSpeech(true, 'starting');
      s.speak(u);
    } catch (e) { if (mine === sayToken) { setSpeech(false); setIssue('fail'); sayFailed(text); } resolve(false); }
  });
}

/* ---------- 한 문장 여러 번 읽기(문장별 따라 말하기) ---------- */
export type RepeatResult = 'done' | Exclude<SayIssue, ''>;
export interface RepeatHooks { rep?: (i: number) => void; gap?: (i: number, ms: number) => void }
const callHook = (f: any, a: number, b?: number) => { try { if (f) f(a, b); } catch (e) { /* 무시 */ } };
/** 지금 읽는 줄이 시작될 때 알려 줄 곳(Claude 목소리의 onLine) */
let lineHook: ((id: string) => void) | null = null;
/**
 * 한 문장을 times번, 사이에 gapMs만큼 쉬며 읽습니다. 쉬는 동안 따라 말합니다.
 * Claude 목소리는 읽기를 너무 자주 새로 시작하면 거절합니다(문장마다 따로 요청하지 말라는 규칙).
 * 그래서 한 번 누를 때 읽기를 하나만 시작하고, 다음 반복은 지금 줄이 소리 나기 시작할 때 같은 읽기 끝에 붙입니다.
 * 줄 사이 쉬는 시간은 최대 2초라서, 더 쉬어야 하면 앞 줄이 끝나는 순간 읽기를 잠시 멈췄다가 이어 갑니다.
 * 기기 목소리는 한 번 읽고 쉬었다가 다시 읽습니다.
 * hooks.rep(i): i번째 읽기가 소리 나기 시작함 · hooks.gap(i, ms): i번째 읽기가 끝나 따라 말할 차례
 */
export function sayRepeat(text: string, times: number, gapMs: number, mult = 1, hooks: RepeatHooks = {}): Promise<RepeatResult> {
  const n = Math.max(1, Math.min(9, Math.round(times) || 1)), gap = Math.max(0, Math.min(15000, Math.round(gapMs) || 0));
  if (ttsDenied) return Promise.resolve(setIssue('denied') as RepeatResult);
  if (!caps.tts) return webRepeat(text, n, gap, mult, hooks);
  const t = caps.tts, mine = ++sayToken, key = voiceKey(), rate = engineRate(key, mult);
  const opts: any = claudeVoice() ? { language: 'en', rate, voice: claudeVoice() } : { language: 'en', rate };
  speech.text = text;
  if (sound.owned && !sound.on) return Promise.resolve(setIssue('off') as RepeatResult);
  setIssue('');
  const tag = 'sh' + mine + '-', g = Math.min(2000, gap), extra = gap - g;
  const canPause = typeof t.pause === 'function' && typeof t.resume === 'function', canAdd = typeof t.add === 'function';
  setSpeech(true, 'starting');
  return new Promise<RepeatResult>(resolve => {
    let ended = false, timer: any = 0, given = 0;
    const finish = (r: RepeatResult) => {
      if (ended) return;
      ended = true; clearTimeout(timer);
      if (lineHook === onLine) lineHook = null;
      if (mine === sayToken) setSpeech(false);
      resolve(r);
    };
    const fail = (e: any) => {
      if (ended) return;
      if (mine !== sayToken) { setIssue('stopped'); finish('stopped'); return; }
      finish(claudeIssue(e, text, true) as RepeatResult);
    };
    const give = (i: number, fresh: boolean) => {
      given = Math.max(given, i + 1);
      const line: any = { text, id: tag + i };
      if (i && !fresh && g > 0) line.gapBeforeMs = g;
      let call: any;
      try { call = i === 0 || !canAdd ? t.speak([line], opts) : t.add([line], opts); } catch (e) { fail(e); return; }
      Promise.resolve(call).then((res: any) => done(i, res), fail);
    };
    function onLine(id: string) {
      if (ended || id.indexOf(tag) !== 0) return;
      const i = +id.slice(tag.length);
      if (mine === sayToken) setSpeech(true, 'speaking');
      callHook(hooks.rep, i);
      // 다음 반복을 지금 읽기 끝에 붙여 둡니다(새로 시작하지 않으므로 시작 간격 제한에 걸리지 않습니다).
      if (canAdd && given === i + 1 && i + 1 < n) give(i + 1, false);
    }
    const done = (i: number, res: any) => {
      if (ended) return;
      if (mine !== sayToken) { setIssue('stopped'); finish('stopped'); return; }
      if (i === 0 && res && res.playedMs > 0) learnPace(key, text, rate, res.playedMs);
      if (i >= n - 1) { setIssue(''); finish('done'); return; }
      callHook(hooks.gap, i, gap);
      if (given > i + 1) {
        // 다음 반복은 2초 쉰 뒤 시작합니다. 더 쉬어야 하면 그동안 읽기를 붙잡아 둡니다.
        if (extra > 0 && canPause) {
          Promise.resolve().then(() => t.pause()).catch(() => { /* 무시 */ });
          timer = setTimeout(() => { if (!ended && mine === sayToken) Promise.resolve().then(() => t.resume()).catch(() => { /* 무시 */ }); }, extra);
        }
      } else {
        // 줄이 시작됐다는 알림을 받지 못했다면, 쉬는 시간을 다 채운 뒤 새로 읽습니다.
        given = i + 2;
        timer = setTimeout(() => { if (!ended && mine === sayToken) give(i + 1, true); }, gap);
      }
    };
    lineHook = onLine;
    give(0, true);
  });
}
/** 기기 목소리: 한 번 읽고, 쉬고, 다시 읽습니다. */
async function webRepeat(text: string, n: number, gap: number, mult: number, hooks: RepeatHooks): Promise<RepeatResult> {
  for (let i = 0; i < n; i++) {
    callHook(hooks.rep, i);
    const ok = await say(text, mult);
    if (!ok) return (issue.why || 'stopped') as RepeatResult;
    if (i === n - 1) return 'done';
    const tok = sayToken;
    callHook(hooks.gap, i, gap);
    await new Promise(r => setTimeout(r, gap));
    if (tok !== sayToken) return setIssue('stopped') as RepeatResult;
  }
  return 'done';
}
export function hush() {
  sayToken++;
  stopClips();
  setSpeech(false);
  try { if (caps.tts) Promise.resolve(caps.tts.stop()).catch(() => { /* 무시 */ }); } catch (e) { /* 무시 */ }
  try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) { /* 무시 */ }
}
export const sayIsCurrent = (token: number) => token === sayToken;
export const currentSayToken = () => sayToken;

/* ---------- 받아쓰기 ---------- */
/** 브라우저 음성 인식을 Claude 받아쓰기와 같은 모양으로 감쌉니다. */
function webDictation() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return null;
  const cbs: any = { partial: [], final: [], state: [] };
  const emit = (k: string, v: any) => cbs[k].forEach((f: any) => f(v));
  let rec: any = null, active = false, stopRes: any = null;
  return {
    start() {
      return new Promise<void>((resolve, reject) => {
        try {
          rec = new SR();
          rec.lang = 'en-US'; rec.continuous = true; rec.interimResults = true;
          rec.onstart = () => { active = true; emit('state', { state: 'listening' }); resolve(); };
          rec.onresult = (ev: any) => {
            let interim = '';
            for (let i = ev.resultIndex; i < ev.results.length; i++) {
              const r = ev.results[i];
              if (r.isFinal) emit('final', { text: String(r[0].transcript).trim() }); else interim += r[0].transcript;
            }
            if (interim.trim()) emit('partial', { text: interim.trim() });
          };
          rec.onerror = (ev: any) => { if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') reject({ code: 'not_granted' }); };
          rec.onend = () => { active = false; emit('state', { state: 'idle', reason: 'stopped' }); if (stopRes) { stopRes(); stopRes = null; } };
          rec.start();
        } catch (e) { reject({ code: 'failed' }); }
      });
    },
    stop() {
      return new Promise<void>(res => {
        if (!rec || !active) { res(); return; }
        stopRes = res;
        try { rec.stop(); } catch (e) { stopRes = null; res(); }
        setTimeout(() => { if (stopRes) { stopRes(); stopRes = null; } }, 2500);
      });
    },
    onPartial(f: any) { cbs.partial.push(f); },
    onFinal(f: any) { cbs.final.push(f); },
    onState(f: any) { cbs.state.push(f); },
  };
}

/* ---------- Claude 밖에서의 AI: 내 Claude API 키로 Anthropic을 직접 부릅니다 ---------- */
/** 답에서 JSON 하나를 꺼냅니다: 전체, 코드 블록, 첫 { 부터 마지막 } 까지 차례로 */
export function parseJson(t: string) {
  const f = /```(?:json)?\s*([\s\S]*?)```/.exec(t), a = t.indexOf('{'), b = t.lastIndexOf('}');
  for (const x of [t, f ? f[1] : '', a >= 0 && b > a ? t.slice(a, b + 1) : '']) { if (!x) continue; try { return JSON.parse(x); } catch (e) { /* 다음 방법 */ } }
  throw { code: 'invalid_json', message: 'no json' };
}
/** 키는 이 기기에만 둡니다. 기록(store.ts의 S)과 따로라서 백업과 Claude 저장소 동기화에 들어가지 않습니다. */
const KEY_KEY = 'opic-al-note-apikey';
export function apiKey() { try { return localStorage.getItem(KEY_KEY) || ''; } catch (e) { return ''; } }
export function setApiKey(k: string) {
  try { if (k) localStorage.setItem(KEY_KEY, k); else localStorage.removeItem(KEY_KEY); } catch (e) { /* 저장하지 못해도 이번에는 씁니다 */ }
  caps.sample = k ? apiSample(k) : null; capsChanged('sample');
}
/**
 * window.claude의 sample과 같은 모양(부르면 { text, modelApplied }, .json은 JSON)이라 AI 기능들이 그대로 씁니다.
 * shortcut: 모델 이름을 적어 둠, 이 모델들이 은퇴해 오류가 나면 이름을 바꿀 것.
 */
function apiSample(key: string) {
  const call = async (prompt: string, o: any = {}) => {
    const model = o.model || (o.modelTier === 'quick' ? 'claude-haiku-5-5' : 'claude-sonnet-5-6');
    let r: Response;
    try {
      r = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST', signal: o.signal,
        headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
        // 생각하는 토큰도 max_tokens에 들어가므로 넉넉히 둡니다(쓴 만큼만 계산됩니다).
        body: JSON.stringify({ model, max_tokens: 16000, ...(o.effort ? { output_config: { effort: o.effort } } : {}), messages: [{ role: 'user', content: prompt }] }),
      });
    } catch (e: any) { throw { code: e && e.name === 'AbortError' ? 'cancelled' : 'network' }; }
    const j: any = await r.json().catch(() => null);
    if (!r.ok) { const m = String((j && j.error && j.error.message) || ''); throw { code: r.status === 401 || r.status === 403 ? 'bad_key' : r.status === 429 ? 'rate_limited' : /credit/i.test(m) ? 'no_credit' : 'api', message: m }; }
    if (!j) throw { code: o.signal && o.signal.aborted ? 'cancelled' : 'api' };
    if (j.stop_reason === 'refusal') throw { code: 'refused' };
    return { text: (Array.isArray(j.content) ? j.content : []).filter((b: any) => b && b.type === 'text').map((b: any) => String(b.text || '')).join(''), modelApplied: model };
  };
  return Object.assign(call, { json: async (prompt: string, o?: any) => parseJson((await call(prompt, o)).text) });
}

/** 기능을 하나씩 연결하고, 연결될 때마다 onChange를 부릅니다. */
export function initPlatform(onChange: (what: string) => void) {
  capsChanged = onChange;
  try { if ('speechSynthesis' in window && window.speechSynthesis.addEventListener) window.speechSynthesis.addEventListener('voiceschanged', () => onChange('voices')); } catch (e) { /* 무시 */ }
  if (!inClaude) {
    caps.sample = apiKey() ? apiSample(apiKey()) : null; caps.db = null; caps.tts = null;
    caps.dict = location.protocol === 'file:' ? null : webDictation();
    // 일부 브라우저는 목소리 목록을 늦게 채웁니다.
    try { window.speechSynthesis && window.speechSynthesis.getVoices(); } catch (e) { /* 무시 */ }
    onChange('all');
    return;
  }
  const use = (n: string) => { try { return Promise.resolve(window.claude.use(n)).catch(() => null); } catch (e) { return Promise.resolve(null); } };
  use('sample').then(s => { caps.sample = s || null; onChange('sample'); });
  use('tts').then(t => {
    caps.tts = t || null;
    // 이 화면에서 쓸 수 있는 Claude 목소리 이름(없으면 기본 네 가지로 둡니다).
    try { if (caps.tts && caps.tts.voices) Promise.resolve(caps.tts.voices()).then((vs: any) => { if (Array.isArray(vs) && vs.length) { claudeVoices = vs.filter((x: any) => typeof x === 'string').slice(0, 12); onChange('voices'); } }).catch(() => { /* 무시 */ }); } catch (e) { /* 무시 */ }
    // 누른 뒤 첫 소리를 기다리는 동안은 "starting", 소리가 나면 "speaking"으로 옵니다. 보는 사람이 Claude 쪽 정지 버튼이나 Esc로 멈추면 "idle"이 옵니다.
    try {
      if (caps.tts && caps.tts.onState) caps.tts.onState(({ state, reason }: any) => {
        if (!speech.speaking) return;
        if (state === 'idle') { if (reason !== 'replaced' && reason !== 'stopped') setSpeech(false); }
        else if (state !== 'paused') setSpeech(true, state === 'speaking' ? 'speaking' : 'starting');
      });
      if (caps.tts && caps.tts.onLine) caps.tts.onLine(({ id }: any) => { if (lineHook) lineHook(String(id || '')); });
    } catch (e) { /* 무시 */ }
    // 소리 버튼: 상태를 먼저 듣고 나서 자리를 정합니다(상태를 아는 경우 바로 한 번 알려 줍니다).
    try {
      if (caps.tts && caps.tts.onSound) caps.tts.onSound(({ drawn, on }: any) => {
        const was = sound.owned && sound.on;
        sound.known = true; sound.owned = !!drawn; sound.on = drawn ? !!on : true;
        document.documentElement.classList.toggle('ps', sound.owned);
        soundEvent('state');
        if (sound.owned && sound.on && !was && pending && Date.now() - pending.at < 60000) { const p = pending; pending = null; try { p.run(); } catch (e) { /* 무시 */ } }
      });
      placeSoundButton();
      if (window.matchMedia) { const mq = window.matchMedia('(prefers-color-scheme: dark)'); if (mq && mq.addEventListener) mq.addEventListener('change', placeSoundButton); }
    } catch (e) { /* 무시 */ }
    onChange('tts');
  });
  use('dictation').then(d => { caps.dict = d || null; onChange('dict'); });
  use('db').then(d => { caps.db = d || null; onChange('db'); });
}
