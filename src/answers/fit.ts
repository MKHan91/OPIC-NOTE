// ④ 살 붙이기: 질문·칸마다 ③ 짧은 문장에 이어지는 문장 틀을 꺼내 씁니다.
import { parseTpl, cleanBlank, HANGUL, type ExLine } from './expand';
import { F1, type Fit } from './fit1';
import { F2 } from './fit2';

export const FIT: Record<string, Fit[][]> = { ...F1, ...F2 };
/** 살 붙이기 틀 한 줄. ko: 예를 넣은 한국어 뜻({…}가 빈칸 자리) */
export interface FitLine extends ExLine { ko: string }
const cache: Record<string, FitLine[]> = {};
const toLine = (c: string, e: string, k: string): FitLine => ({ ...parseTpl(c, e), ko: k });
/** 질문의 칸 하나에 붙일 문장 틀 */
export function fitLines(qk: string, slot: number): FitLine[] {
  const key = qk + ':' + slot;
  return cache[key] || (cache[key] = ((FIT[qk] || [])[slot] || []).map(([c, e, k]) => toLine(c, e, k)));
}
/** AI가 내 문장에 맞춰 만든 틀을 저장하는 꼴: 이름, 영어 틀, 한국어 뜻(FIT의 한 줄과 같은 글) */
export interface FitTpl { c: string; e: string; k: string }
/** 질문의 칸 하나에 쓰는 처음 틀(저장하는 꼴) */
export const fitTpls = (qk: string, slot: number): FitTpl[] => ((FIT[qk] || [])[slot] || []).map(([c, e, k]) => ({ c, e, k }));
const tplCache = new Map<string, FitLine>();
export function tplLine(t: FitTpl): FitLine {
  const key = `${t.c}\n${t.e}\n${t.k}`;
  let L = tplCache.get(key);
  if (!L) { L = toLine(t.c, t.e, t.k); tplCache.set(key, L); }
  return L;
}
/** 한국어 뜻을 글과 빈칸으로 나눕니다. */
export function koParts(k: string): (string | { t: string })[] {
  return String(k || '').split(/(\{[^}]*\})/).filter(Boolean).map(p => p.charAt(0) === '{' ? { t: p.slice(1, -1) } : p);
}
const one = (v: any, n: number) => String(v == null ? '' : v).replace(/[{}|]/g, ' ').replace(/\s+/g, ' ').slice(0, n).trim();
/**
 * AI가 돌려준 틀을 다듬습니다. 영어 틀은 빈칸([ ])이 꼭 하나이고 빈칸 앞에 고정된 말이 있어야 합니다.
 * 꼴이 맞지 않거나 한글이 섞인 틀은 버립니다.
 */
export function normFit(r: any): FitTpl[] {
  const out: FitTpl[] = [], list = r && Array.isArray(r.frames) ? r.frames : [];
  for (const f of list) {
    if (!f || typeof f !== 'object') continue;
    const p = one(f.en, 200).split(/\s*(?:\[[^\]]*\]|_{2,})\s*/), ex = cleanBlank(one(f.ex, 100));
    if (p.length !== 2 || !p[0].trim() || !ex || HANGUL.test(p[0] + p[1] + ex)) continue;
    const post = /[.?!]$/.test(p[1]) ? p[1] : p[1] + '.';
    const ko = String(f.ko == null ? '' : f.ko).replace(/[{}|]/g, ' ').replace(/\[([^\]]*)\]/, '\u0001$1\u0002').replace(/[[\]]/g, '').replace('\u0001', '{').replace('\u0002', '}').replace(/\s+/g, ' ').slice(0, 160).trim();
    out.push({ c: one(f.label, 12) || '더하기', e: `${p[0]} {x|${one(f.cue, 30) || '채울 말'}|${ex}}${/^[.,?!;:']/.test(post) ? '' : ' '}${post}`, k: /\{[^}]*\}/.test(ko) || !/[{}]/.test(ko) ? ko : '' });
  }
  return out;
}
/* ---------- 한글로 쓴 말과 비슷한 예 찾기(기다리지 않고 바로) ---------- */
/** 틀의 예 [한국어, 영어]. 처음 쓸 때 한 번만 모읍니다. */
let PHR: { ko: string; en: string }[] | null = null;
function phrases() {
  if (PHR) return PHR;
  const seen = new Set<string>(); PHR = [];
  Object.keys(FIT).forEach(qk => FIT[qk].forEach(sl => sl.forEach(([, e, k]) => {
    const ko = koParts(k).find(p => typeof p !== 'string') as { t: string } | undefined, m = /\{\w+\|[^|}]+\|([^}]+)\}/.exec(e);
    if (ko && m && ko.t.length <= 24 && !seen.has(ko.t)) { seen.add(ko.t); PHR!.push({ ko: ko.t, en: m[1] }); }
  })));
  return PHR;
}
/** 적은 한글의 낱말이 모두 들어 있는 예를 찾습니다. 낱말이 둘 이상일 때만, 길이가 비슷한 것부터 둘까지 */
export function phraseHints(text: string): { from: string; en: string }[] {
  const t = String(text || '').trim();
  if (/[A-Za-z]/.test(t) || t.length > 40) return [];
  const w = t.split(/\s+/).map(x => x.replace(/[^가-힣0-9]/g, '')).filter(Boolean).map(x => x.length > 2 ? x.slice(0, x.length - 1) : x);
  if (w.length < 2) return [];
  return phrases().filter(p => w.every(x => p.ko.indexOf(x) >= 0) && p.ko.length <= t.length + 6).sort((a, b) => Math.abs(a.ko.length - t.length) - Math.abs(b.ko.length - t.length)).slice(0, 2).map(p => ({ from: p.ko, en: p.en }));
}
/** 글 속의 한글 낱말 하나를 영어로 바꿔 넣습니다. 낱말에 붙은 조사도 함께 바꿉니다. 글에 없으면 글 전체를 바꿉니다. */
export function putWord(text: string, ko: string, en: string): string {
  // 영어 문장 속이면 앞의 전치사를 떼고, 바로 앞에 my·the·a가 있으면 겹치는 말도 뗍니다.
  const t = String(text || ''), rx = new RegExp(ko.trim().split(/\s+/).map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s*') + '[가-힣]*');
  return (rx.test(t) ? t.replace(rx, (_m: string, at: number) => {
    const before = t.slice(0, at); let e = en;
    if (/[A-Za-z][^가-힣]*$/.test(before)) e = e.replace(/^(?:with|at|in|on|by|to|for|from) (?=\S+ |\S+$)/, '');
    if (/\b(?:my|the|a|an|our|his|her|this|that)\s*$/i.test(before)) e = e.replace(/^(?:my|the|an?|our) /, '');
    return ` ${e} `;
  }) : en).replace(/\s+/g, ' ').replace(/ ([.,!?])/g, '$1').trim();
}
