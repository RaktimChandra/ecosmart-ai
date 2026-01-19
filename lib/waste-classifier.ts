import wasteData from '@/data/waste-knowledge-base.json';

export interface WasteItem {
  item: string;
  category: string;
  disposal: string;
  ecoTip: string;
  keywords: string[];
}

export interface ClassificationResult {
  item: WasteItem | null;
  confidence: number;
  suggestions: WasteItem[];
}

export class WasteClassifier {
  private data: WasteItem[];

  constructor() {
    this.data = wasteData as WasteItem[];
  }

  classify(query: string): ClassificationResult {
    const normalizedQuery = query.toLowerCase().trim();
    
    let bestMatch: WasteItem | null = null;
    let bestScore = 0;
    const suggestions: Array<{ item: WasteItem; score: number }> = [];

    for (const item of this.data) {
      let score = 0;

      if (item.item.toLowerCase() === normalizedQuery) {
        score = 100;
      } else if (item.item.toLowerCase().includes(normalizedQuery) || normalizedQuery.includes(item.item.toLowerCase())) {
        score = 80;
      } else {
        for (const keyword of item.keywords) {
          if (keyword.toLowerCase() === normalizedQuery) {
            score = Math.max(score, 90);
          } else if (keyword.toLowerCase().includes(normalizedQuery) || normalizedQuery.includes(keyword.toLowerCase())) {
            score = Math.max(score, 70);
          }
        }
      }

      const words = normalizedQuery.split(/\s+/);
      for (const word of words) {
        if (word.length > 2) {
          if (item.item.toLowerCase().includes(word)) {
            score = Math.max(score, 60);
          }
          for (const keyword of item.keywords) {
            if (keyword.toLowerCase().includes(word)) {
              score = Math.max(score, 50);
            }
          }
        }
      }

      if (score > 0) {
        suggestions.push({ item, score });
      }

      if (score > bestScore) {
        bestScore = score;
        bestMatch = item;
      }
    }

    suggestions.sort((a, b) => b.score - a.score);

    return {
      item: bestScore > 40 ? bestMatch : null,
      confidence: bestScore,
      suggestions: suggestions.slice(0, 5).map(s => s.item)
    };
  }

  getAllCategories(): string[] {
    return Array.from(new Set(this.data.map(item => item.category)));
  }

  getItemsByCategory(category: string): WasteItem[] {
    return this.data.filter(item => item.category === category);
  }

  searchItems(query: string): WasteItem[] {
    const normalizedQuery = query.toLowerCase();
    return this.data.filter(item => 
      item.item.toLowerCase().includes(normalizedQuery) ||
      item.keywords.some(k => k.toLowerCase().includes(normalizedQuery))
    );
  }
}
