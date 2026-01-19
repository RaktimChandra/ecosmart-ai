export interface ChatMessage {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
  category?: string;
}

export interface ChatSession {
  id: string;
  messages: ChatMessage[];
  startedAt: string;
  lastMessageAt: string;
}

const STORAGE_KEY = 'ecosmart-chat-history';
const MAX_SESSIONS = 50;

export class ChatHistoryStore {
  static getSessions(): ChatSession[] {
    if (typeof window === 'undefined') return [];
    
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const sessions = JSON.parse(stored);
        return sessions.map((s: any) => ({
          ...s,
          messages: s.messages.map((m: any) => ({
            ...m,
            timestamp: new Date(m.timestamp),
          })),
        }));
      }
    } catch (error) {
      console.error('Failed to load chat history:', error);
    }
    
    return [];
  }

  static saveSession(messages: ChatMessage[]): void {
    if (typeof window === 'undefined' || messages.length <= 1) return;
    
    try {
      const sessions = this.getSessions();
      const newSession: ChatSession = {
        id: Date.now().toString(),
        messages,
        startedAt: messages[0].timestamp.toISOString(),
        lastMessageAt: messages[messages.length - 1].timestamp.toISOString(),
      };
      
      sessions.unshift(newSession);
      
      if (sessions.length > MAX_SESSIONS) {
        sessions.splice(MAX_SESSIONS);
      }
      
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
    } catch (error) {
      console.error('Failed to save chat history:', error);
    }
  }

  static getSession(id: string): ChatSession | null {
    const sessions = this.getSessions();
    return sessions.find(s => s.id === id) || null;
  }

  static deleteSession(id: string): void {
    if (typeof window === 'undefined') return;
    
    try {
      const sessions = this.getSessions().filter(s => s.id !== id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
    } catch (error) {
      console.error('Failed to delete session:', error);
    }
  }

  static clearHistory(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(STORAGE_KEY);
  }

  static searchHistory(query: string): ChatMessage[] {
    const sessions = this.getSessions();
    const results: ChatMessage[] = [];
    
    sessions.forEach(session => {
      session.messages.forEach(message => {
        if (message.text.toLowerCase().includes(query.toLowerCase())) {
          results.push(message);
        }
      });
    });
    
    return results;
  }
}
