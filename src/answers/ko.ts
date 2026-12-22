// 추천 답변 문단(④ 다시 길게)의 한국어 뜻을 한곳에서 꺼내 씁니다.
import { K1 } from './ko1';
import { K2 } from './ko2';

/** 문항 키 → 문단마다 한 줄씩 한국어 뜻(추천 답변의 문단 순서와 같습니다) */
export const KO: Record<string, string[]> = { ...K1, ...K2 };
/** 문단 하나의 한국어 뜻. 없으면 빈 문자열 */
export const koOf = (qk: string, i: number) => (KO[qk] && KO[qk][i]) || '';
