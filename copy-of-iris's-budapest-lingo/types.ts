
export interface Word {
  id: string;
  word: string;
  trans: string;
  phonetic?: string;
  tags?: string[];
  progress: number; // -1 to 5 for spaced repetition
  lastReviewed?: number;
  rootAnalysis?: {
    root: string;
    prefix?: string;
    suffix?: string;
    meaning: string;
  };
  mnemonicImage?: string; // base64 string
}

export interface Message {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export enum AppTab {
  Dictionary = 'dictionary',
  AIConversation = 'ai_chat',
  Review = 'review',
  PhotoTranslate = 'photo_translate',
  DocTranslate = 'doc_translate',
  DialogueTranslate = 'dialogue_translate',
  TVLearning = 'tv_learning',
  Phonetics = 'phonetics',
  ImmersionReader = 'immersion_reader',
  Phonograph = 'phonograph',
  Settings = 'settings'
}
