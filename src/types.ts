export type Difficulty = 'Mudah' | 'Sedang' | 'Sulit';

export interface RawQuestion {
  id: number;
  topic: string;
  difficulty: Difficulty;
  question: string;
  options: [string, string, string, string];
  option_explanations: [string, string, string, string];
  answer_index: number;
  explanation: string;
  reference: string;
}

export interface SessionQuestion extends RawQuestion {
  /** Original question id from the bank */
  id: number;
}

export interface ModuleMaterials {
  mdFile: string;
  pdfFile: string;
  mdDownloadName: string;
  pdfDownloadName: string;
}

export interface ModuleMeta {
  slug: string;
  code: string;
  title: string;
  shortTitle: string;
  category: 'Operasional Frontline' | 'Layanan & Perlindungan Nasabah' | 'Trade, Valas & Khusus' | 'Administrasi, Akuntansi & Hukum';
  description: string;
  dataFile: string;
  storageKey: string;
  accentColor: string;
  materials: ModuleMaterials;
}

export type QuizMode = 'exam' | 'practice';
export type TimerOption = 'none' | '1m' | '1.5m';

export interface SessionConfig {
  mode: QuizMode;
  questionCount: number | 'all';
  selectedTopics: string[];
  timerOption: TimerOption;
  smartNonRepeat: boolean;
  passingGrade: number;
}

export interface TopicStat {
  topic: string;
  total: number;
  correct: number;
  accuracy: number;
}

export interface SessionSummary {
  questions: SessionQuestion[];
  answers: Record<number, number | null>;
  flagged: Record<number, boolean>;
  elapsedSeconds: number;
  config: SessionConfig;
  isRemedial: boolean;
}
