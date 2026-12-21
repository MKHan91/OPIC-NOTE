// 기록 저장. 기본은 이 기기의 localStorage이고, Claude 안에서는 Claude 저장소와도 맞춥니다.
import { caps } from './platform';
import { arr } from './util';

const LS = 'opic-al-note-v1';
export const COLS = ['attempts', 'stories', 'mocks', 'meta'];
export const S: any = { attempts: {}, stories: {}, mocks: {}, meta: {} };
export const sync = { state: 'local' as 'local' | 'wait' | 'slow' | 'on' | 'err' };
let pending: any = {};
let drafts: any = {};
let flushing: Promise<void> | null = null;
let cacheTimer: any = null;
let notify: (msg: string) => void = () => {};
export const setNotifier = (f: (msg: string) => void) => { notify = f; };

export function loadCache(): any {
  try {
    const c = JSON.parse(localStorage.getItem(LS) || 'null');
    if (c && c.S) {
      COLS.forEach(k => { if (c.S[k] && typeof c.S[k] === 'object') S[k] = c.S[k]; });
      pending = c.pending || {};
      drafts = c.drafts || {};
    }
  } catch (e) { /* 저장소를 못 읽어도 앱은 동작 */ }
  return drafts;
}
export function saveCache(d?: any) {
  if (d) drafts = d;
  try { localStorage.setItem(LS, JSON.stringify({ S, pending, drafts })); } catch (e) { /* 용량 초과 등 */ }
}
export function queueCache(d?: any) { if (d) drafts = d; clearTimeout(cacheTimer); cacheTimer = setTimeout(() => saveCache(), 800); }

function flush(): Promise<void> {
  const db = caps.db;
  if (!db) return Promise.resolve();
  if (flushing) return flushing;
  flushing = (async () => {
    let go = true;
    while (go) {
      go = false;
      for (const path of Object.keys(pending)) {
        const i = path.indexOf('/'), col = path.slice(0, i), id = path.slice(i + 1);
        try {
          if (pending[path] === 'del') await db.doc(path).delete();
          else if (S[col] && S[col][id]) await db.doc(path).set(JSON.parse(JSON.stringify(S[col][id])));
          delete pending[path]; go = true;
        } catch (e: any) {
          const code = e && e.code;
          if (code === 'quota_exceeded' || code === 'invalid_argument') { delete pending[path]; notify('일부 기록을 저장소에 올리지 못했습니다. 이 기기에는 남아 있습니다.'); }
          else { go = false; break; }
        }
      }
    }
    saveCache();
  })();
  return flushing.finally(() => { flushing = null; });
}
/** 저장. 화면은 기다리지 않고, 원격 저장은 뒤에서 진행합니다. */
export function put(col: string, id: string, doc: any) { S[col][id] = doc; pending[col + '/' + id] = 'set'; saveCache(); flush().catch(() => {}); }
export function del(col: string, id: string) { delete S[col][id]; pending[col + '/' + id] = 'del'; saveCache(); flush().catch(() => {}); }

/** Claude 저장소가 연결되면 한 번 읽어 와 합칩니다. */
export async function connectDb(onDone: () => void) {
  const db = caps.db;
  if (!db) { sync.state = 'local'; onDone(); return; }
  sync.state = 'wait';
  const timer = setTimeout(() => { if (sync.state === 'wait') { sync.state = 'slow'; onDone(); } }, 10000);
  try {
    const snaps = await Promise.all(COLS.map(c => db.collection(c).get()));
    snaps.forEach((snap: any, i: number) => {
      const c = COLS[i], next: any = {};
      snap.docs.forEach((ds: any) => { if (ds.exists) next[ds.id] = JSON.parse(JSON.stringify(ds.data())); });
      if (snap.metadata && snap.metadata.fromCache) { for (const id in next) if (!pending[c + '/' + id]) S[c][id] = next[id]; return; }
      // 아직 올리지 못한 이 기기의 변경(pending)만 원격 내용 위에 덧씁니다.
      for (const p of Object.keys(pending)) {
        const j = p.indexOf('/'); if (p.slice(0, j) !== c) continue;
        const id = p.slice(j + 1);
        if (pending[p] === 'del') delete next[id];
        else if (S[c][id]) next[id] = S[c][id];
      }
      S[c] = next;
    });
    sync.state = 'on';
  } catch (e) { sync.state = 'err'; }
  clearTimeout(timer); saveCache();
  flush().catch(() => {});
  onDone();
}

/* ---------- 백업 ---------- */
export function exportData(): string {
  return JSON.stringify({ app: 'opic-al-note', v: 1, exportedAt: new Date().toISOString(), S }, null, 1);
}
/** 백업을 합칩니다. 같은 id는 더 최근 것을 남깁니다. 반환값은 새로 들어온 기록 수. */
export function importData(text: string): number {
  const data = JSON.parse(text);
  const src = data && data.S;
  if (!src || typeof src !== 'object') throw new Error('형식이 맞지 않습니다');
  let n = 0;
  COLS.forEach(c => {
    const docs = src[c];
    if (!docs || typeof docs !== 'object') return;
    Object.keys(docs).forEach(id => {
      const d = docs[id];
      if (!d || typeof d !== 'object' || !/^[\w.~:@+-]{1,120}$/.test(id)) return;
      const cur = S[c][id];
      if (!cur || (d.at || 0) > (cur.at || 0)) { put(c, id, d); n++; }
    });
  });
  return n;
}

/* ---------- 조회 ---------- */
export const attempts = (): any[] => Object.values(S.attempts).sort((a: any, b: any) => a.at - b.at);
export const attemptsOf = (qk: string): any[] => attempts().filter(a => a.qk === qk);
export const mocks = (): any[] => Object.values(S.mocks).sort((a: any, b: any) => a.at - b.at);
export const profile = (): any => S.meta.profile || {};
export const savedStory = (src: string) => Object.values(S.stories).some((s: any) => s.src === src);
export const selfScore = (a: any) => a && a.self && a.self.done ? arr(a.self.items).filter((k: string) => a.self.checks[k]).length : -1;
