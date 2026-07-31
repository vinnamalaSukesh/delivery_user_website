export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  image?: string;
}

export interface ChatApiRequest {
  prompt: string;
  image?: string;
  language?: string;
  lat?: number;
  long?: number;
  thread_id?: string;
}

export interface ChatApiResponse {
  intent: string;
  reply: string;
  thread_id: string;
}
