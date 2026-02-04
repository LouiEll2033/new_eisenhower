
import { QuadrantConfig } from './types';

export const QUADRANTS: QuadrantConfig[] = [
  {
    id: 'Q1',
    title: '긴급 & 중요',
    subtitle: '즉시 실행 (Do)',
    color: 'bg-rose-500',
    bgLight: 'bg-rose-50',
    textColor: 'text-rose-700',
  },
  {
    id: 'Q2',
    title: '긴급하지 않음 & 중요',
    subtitle: '계획 수립 (Schedule)',
    color: 'bg-blue-500',
    bgLight: 'bg-blue-50',
    textColor: 'text-blue-700',
  },
  {
    id: 'Q3',
    title: '긴급 & 중요하지 않음',
    subtitle: '권한 위임 (Delegate)',
    color: 'bg-amber-500',
    bgLight: 'bg-amber-50',
    textColor: 'text-amber-700',
  },
  {
    id: 'Q4',
    title: '긴급하지 않음 & 중요하지 않음',
    subtitle: '삭제/최소화 (Eliminate)',
    color: 'bg-slate-500',
    bgLight: 'bg-slate-50',
    textColor: 'text-slate-700',
  },
];
