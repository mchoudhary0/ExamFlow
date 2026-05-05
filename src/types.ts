export enum ExamLevel {
  GCSE = "GCSE",
  IGCSE = "IGCSE",
  A_LEVEL = "A Level",
  IB = "IB"
}

export enum ExamBoard {
  AQA = "AQA",
  EDEXCEL = "Edexcel",
  OCR = "OCR",
  EDUQAS = "Eduqas",
  WJEC = "WJEC",
  CIE = "CIE (Cambridge)",
  IB_ORG = "IBO"
}

export interface DifficultyDist {
  easy: number;
  medium: number;
  hard: number;
}

export interface UISettings {
  fontFamily: "Outfit" | "Roboto" | "Inter" | "JetBrains Mono";
  primaryColor: string;
}

export type PaperType = "Theory" | "Practical" | "Multiple Choice";

export interface Subject {
  id: string;
  name: string;
  category: string;
  topics?: string[];
  papers?: string[];
}

export interface Question {
  id: string;
  text: string;
  marks: number;
  type: "short" | "extended" | "multiple-choice" | "calculation" | "coding";
  options?: string[]; // For multiple choice
  modelAnswer?: string;
  markScheme?: string;
  starterCode?: string; // For coding questions
  dataFiles?: { name: string; content: string }[];
}

export interface Paper {
  id: string;
  title: string;
  level: ExamLevel;
  board: ExamBoard;
  subject: string;
  paperName?: string; // e.g. "Paper 1"
  durationMinutes: number;
  totalMarks: number;
  questions: Question[];
  difficulty: "Easy" | "Medium" | "Hard" | "Mixed";
  difficultyDist?: DifficultyDist;
  paperType: PaperType;
}

export interface UserResponse {
  questionId: string;
  answer: string;
  score?: number;
  feedback?: string;
}
