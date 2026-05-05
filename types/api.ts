export interface RateLimitEntry {
  count: number;
  date: string;
}

export interface ClarifyRequest {
  raw_input: string;
  output_type: string;
  target_model: string;
}

export interface ClarifyQuestion {
  id: number;
  question: string;
  type: 'critical' | 'high' | 'medium';
  suggestions: string[];
}

export interface ClarifyResponse {
  need_more_info?: boolean;
  question_count?: number;
  questions?: ClarifyQuestion[];
}
