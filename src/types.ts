export type ActiveTab =
  | 'core'
  | 'learn'
  | 'analyze'
  | 'simulate'
  | 'debate'
  | 'create'
  | 'test'
  | 'memory'
  | 'vision'
  | 'voice'
  | 'exam'
  | 'graph'
  | 'profile';

export interface MemoryEvent {
  id: string;
  dayLabel: string;
  date: string;
  event: string;
  category: 'struggle' | 'mastery' | 'achievement' | 'insight';
  detail: string;
}

export interface UserLearningProfile {
  studentName: string;
  cognitiveStyle: string;
  visualAffinity: number;
  formulaAffinity: number;
  retentionScore: number;
  insights: string;
  timeline: MemoryEvent[];
}

export interface BootSystem {
  id: string;
  name: string;
  subsystem: string;
  status: 'pending' | 'booting' | 'ready';
  duration: number;
}

export interface ConceptNode {
  id: string;
  label: string;
  category: string;
  description: string;
  importance: number; // 1-10
  mastery?: number; // 0-100%
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
  connections?: string[];
}

export interface ConceptEdge {
  source: string;
  target: string;
  relationship: string;
  strength?: number;
}

export interface DocumentAnalysisResult {
  title: string;
  pageCount: number;
  conceptCount: number;
  relationshipCount: number;
  keyTopicCount: number;
  gapCount: number;
  summary: string;
  keyTopics: string[];
  knowledgeGaps: string[];
  nodes: ConceptNode[];
  edges: ConceptEdge[];
  rawStats: {
    entropy: number;
    densityScore: number;
    lexicalDiversity: number;
  };
}

export interface VisionComponent {
  id: string;
  name: string;
  type: string;
  confidence: number;
  description: string;
  specs: string[];
  bbox: [number, number, number, number]; // [ymin, xmin, ymax, xmax] in percentages (0-100)
  subcomponents?: { name: string; detail: string }[];
}

export interface VisionScanResult {
  detectedObject: string;
  category: string;
  hierarchy: VisionComponent[];
  summary: string;
  sensorReadings: {
    resolution: string;
    lightLevel: string;
    materialEstimate: string;
    temperatureRisk: string;
  };
}

export interface ExamQuestion {
  id: string;
  topic: string;
  difficulty: number; // 1-10
  difficultyLabel: 'FUNDAMENTAL' | 'INTERMEDIATE' | 'ADVANCED' | 'RESEARCH LEVEL';
  question: string;
  options?: string[];
  correctOptionIndex?: number;
  hint: string;
  conceptTested: string;
}

export interface ExamFeedback {
  isCorrect: boolean;
  scoreDelta: number;
  newDifficulty: number;
  explanation: string;
  detectedMistakePattern?: {
    weakConcept: string;
    subConcept: string;
    confidence: number;
    interventionRecommended: boolean;
  };
}

export interface ExamSession {
  active: boolean;
  score: number;
  streak: number;
  difficulty: number;
  history: {
    question: string;
    userAnswer: string;
    isCorrect: boolean;
    difficulty: number;
  }[];
  detectedWeaknesses: {
    concept: string;
    confidence: number;
    occurrences: number;
  }[];
  activeIntervention?: {
    concept: string;
    title: string;
    miniLesson: string;
    practiceProblem: string;
    solution: string;
  };
}

export interface SimulationState {
  type: 'physics' | 'chemistry' | 'economics' | 'orbital';
  gravity: number; // 9.8 default
  friction: number; // 0.1
  elasticity: number; // 0.8
  particleCount: number;
  speed: number;
  isPaused: boolean;
  activeCommandLog: string[];
  aiAnalysis: string;
}

export interface CognitiveProfile {
  subjects: {
    name: string;
    mastery: number; // percentage
    status: 'EXCELLENT' | 'STABLE' | 'NEEDS_FOCUS';
    subskills: { name: string; level: number }[];
  }[];
  detectedWeaknesses: string[];
  recentInterventions: {
    id: string;
    topic: string;
    date: string;
    completed: boolean;
  }[];
}
