export type Photo = {
  order: number;
  date: string;
  chapter: string;
  orientation: 'portrait' | 'landscape' | 'square';
  hero: boolean;
  src: string;
  w: number;
  h: number;
};

export type Chapter = {
  id: string;
  number: string;
  title: string;
  period: string;
  intro: string;
  /** Tailwind classes for section background */
  bg: string;
  dark?: boolean;
};

export type Letter = {
  greeting: string;
  lines: string[];
  signature: string;
};
