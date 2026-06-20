export interface CriteriaScores {
  newness: number; // 0-100
  practical: number; // 0-100
  winnerConfidence: number; // 0-100
  average: number;
}

export interface ChapterOutline {
  id: string;
  chapterNumber: string;
  title: string;
  subSections: string[];
  suggestedWordCount: number;
  content: string; // Edited markdown content
  status: 'draft' | 'writing' | 'completed';
  suggestions?: string;
  wordCount?: number;
}

export interface PlagiarismResult {
  similarityScore: number; // e.g., 8 (meaning 8% match, 92% unique)
  flaggedPassages: Array<{
    text: string;
    source: string;
    matchPercent: number;
    suggestion: string;
  }>;
  overallReview: string;
}

export interface DefenseQuestion {
  id: string;
  question: string;
  intent: string;
  suggestedAnswer: string;
  scoreImpact: string;
}

export interface SurveyDataPair {
  criterion: string;
  prePercent: number;  // % trước tác động
  postPercent: number; // % sau tác động
}

export interface ReferenceDoc {
  id: string;
  name: string;
  type: "pdf" | "docx";
  content: string; // Plain text extracted from file
  wordCount: number;
  uploadedAt: string;
}

export interface Project {
  id: string;
  title: string;
  subject: string;
  grade: string;
  schoolYear: string;
  educationStandard: string; // e.g., "Công văn 5512/BGDĐT", "Chương trình GDPT 2018"
  refinedTitle?: string;
  criteriaScores?: CriteriaScores;
  evaluationComment?: string;
  outline?: ChapterOutline[];
  surveyData?: SurveyDataPair[];
  surveySampleCount?: number;
  defenseQuestions?: DefenseQuestion[];
  plagiarismReport?: PlagiarismResult;
  currentChapterId?: string;
  referenceDocs?: ReferenceDoc[];
  updatedAt: string;
}
