export interface UsageStats {
  totalQueries: number;
  itemsClassified: number;
  categoryCounts: Record<string, number>;
  lastUsed: string;
  firstUsed: string;
  dailyStats: Record<string, number>;
  impactMetrics: {
    itemsRecycled: number;
    itemsComposted: number;
    itemsReused: number;
    co2Saved: number;
    waterSaved: number;
  };
}

const STORAGE_KEY = 'ecosmart-analytics';

export class AnalyticsStore {
  private static getStats(): UsageStats {
    if (typeof window === 'undefined') {
      return this.getDefaultStats();
    }

    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (error) {
      console.error('Failed to load analytics:', error);
    }
    
    return this.getDefaultStats();
  }

  private static getDefaultStats(): UsageStats {
    return {
      totalQueries: 0,
      itemsClassified: 0,
      categoryCounts: {},
      lastUsed: new Date().toISOString(),
      firstUsed: new Date().toISOString(),
      dailyStats: {},
      impactMetrics: {
        itemsRecycled: 0,
        itemsComposted: 0,
        itemsReused: 0,
        co2Saved: 0,
        waterSaved: 0,
      },
    };
  }

  private static saveStats(stats: UsageStats): void {
    if (typeof window === 'undefined') return;
    
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
    } catch (error) {
      console.error('Failed to save analytics:', error);
    }
  }

  static trackQuery(): void {
    const stats = this.getStats();
    stats.totalQueries++;
    stats.lastUsed = new Date().toISOString();
    
    const today = new Date().toISOString().split('T')[0];
    stats.dailyStats[today] = (stats.dailyStats[today] || 0) + 1;
    
    this.saveStats(stats);
  }

  static trackClassification(category: string): void {
    const stats = this.getStats();
    stats.itemsClassified++;
    stats.categoryCounts[category] = (stats.categoryCounts[category] || 0) + 1;
    
    if (category === 'Recyclable') {
      stats.impactMetrics.itemsRecycled++;
      stats.impactMetrics.co2Saved += 0.5;
      stats.impactMetrics.waterSaved += 10;
    } else if (category === 'Biodegradable') {
      stats.impactMetrics.itemsComposted++;
      stats.impactMetrics.co2Saved += 0.3;
    } else if (category === 'Reusable') {
      stats.impactMetrics.itemsReused++;
      stats.impactMetrics.co2Saved += 1.2;
    }
    
    this.saveStats(stats);
  }

  static getAnalytics(): UsageStats {
    return this.getStats();
  }

  static getDailyTrend(days: number = 7): Array<{ date: string; count: number }> {
    const stats = this.getStats();
    const result: Array<{ date: string; count: number }> = [];
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      result.push({
        date: dateStr,
        count: stats.dailyStats[dateStr] || 0,
      });
    }
    
    return result;
  }

  static getCategoryDistribution(): Array<{ name: string; value: number }> {
    const stats = this.getStats();
    return Object.entries(stats.categoryCounts).map(([name, value]) => ({
      name,
      value,
    }));
  }

  static resetStats(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(STORAGE_KEY);
  }
}
