
export type QuadrantType = 'Q1' | 'Q2' | 'Q3' | 'Q4';

export interface Task {
  id: string;
  title: string;
  quadrant: QuadrantType;
  completed: boolean;
  createdAt: number;
}

export interface QuadrantConfig {
  id: QuadrantType;
  title: string;
  subtitle: string;
  color: string;
  bgLight: string;
  textColor: string;
}
