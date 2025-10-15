export type UserRole = 'student' | 'teacher' | 'parent';

export type EducationLevel = 'JHS' | 'SHS' | 'Tertiary';

export type KolbStyle = 'Diverging' | 'Assimilating' | 'Converging' | 'Accommodating';
export type SternbergStyle = 'Analytical' | 'Creative' | 'Practical';
export type DualProcessStyle = 'Intuitive' | 'Reflective' | 'Balanced';

export interface User {
  id: string;
  email: string;
  name: string;
  phone: string;
  school: string;
  role: UserRole;
  educationLevel?: EducationLevel;
  age?: number;
  parentId?: string;
  teacherId?: string;
  students?: string[]; // For teachers and parents
  createdAt: string;
}

export interface Assessment {
  id: string;
  userId: string;
  type: 'kolb' | 'sternberg' | 'dual-process';
  responses: number[];
  score: AssessmentScore;
  completedAt: string;
}

export interface AssessmentScore {
  kolb?: {
    style: KolbStyle;
    scores: {
      CE: number; // Concrete Experience
      RO: number; // Reflective Observation
      AC: number; // Abstract Conceptualization
      AE: number; // Active Experimentation
    };
  };
  sternberg?: {
    style: SternbergStyle;
    scores: {
      analytical: number;
      creative: number;
      practical: number;
    };
  };
  dualProcess?: {
    style: DualProcessStyle;
    scores: {
      system1: number; // Intuitive/Fast
      system2: number; // Reflective/Slow
    };
  };
}

export interface GhanaMapping {
  shsTrack: string[];
  tertiaryFocus: string[];
  decisionTip: string;
  careerSuggestions: string[];
}

export interface Reflection {
  id: string;
  userId: string;
  assessmentId: string;
  content: string;
  createdAt: string;
}

export interface Question {
  id: number;
  text: string;
  dimension: string;
}
