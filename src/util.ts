// 작은 도우미 모음
export const $ = (s: string, r: any = document): any => r.querySelector(s);
export const esc = (s: any) => String(s ?? '').replace(/[&<>"']/g, c => (({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' } as any)[c]));
export const DOW = ['일', '월', '화', '수', '목', '금', '토'];
export const toUTC = (k: string) => Date.UTC(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8, 10));
export const addDays = (k: string, n: number) => new Date(toUTC(k) + n * 864e5).toISOString().slice(0, 10);
export const dowOf = (k: string) => new Date(toUTC(k)).getUTCDay();
/** 기기 시간대 기준 오늘 날짜(YYYY-MM-DD) */
export const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export const dateLabel = (k: string) => `${+k.slice(5, 7)}월 ${+k.slice(8, 10)}일 ${DOW[dowOf(k)]}요일`;
export const md = (k: string) => `${k.slice(5, 7)}.${k.slice(8, 10)}`;
export const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export const wc = (t: any) => (String(t || '').trim().match(/\S+/g) || []).length;
export const sentenceCount = (t: any) => (String(t || '').match(/[^.!?]+[.!?]+|[^.!?]+$/g) || []).filter(s => s.trim().split(/\s+/).length >= 3).length;
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
export const arr = (x: any): any[] => Array.isArray(x) ? x : [];
export const str = (x: any, n = 2000) => typeof x === 'string' ? x.slice(0, n) : '';
export const join = (a: string, b: string) => (a && !/\s$/.test(a) ? a + ' ' : a) + b;
