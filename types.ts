export interface RecommendationItem {
  id: string;
  name: string;
  description: string;
  pros: string[];
  rating: number; // 0 to 5
  reviewCount?: number;
  url?: string;
  imageUrl?: string; // We might try to infer this or use a placeholder
}

export interface RecommendationResult {
  items: RecommendationItem[];
  topPick: RecommendationItem;
  summaryReason: string;
  sources: { title: string; url: string }[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  isThinking?: boolean;
}

export type AppState = 'INTRO' | 'CHATTING' | 'GENERATING' | 'RESULTS';

export interface FilterOptions {
  category: string;
  minRating: number;
}