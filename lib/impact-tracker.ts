export interface ImpactMetrics {
  totalQueries: number;
  correctDisposals: number;
  co2Saved: number; // in kg
  waterSaved: number; // in liters
  wasteRecycled: number; // in kg
  treesEquivalent: number;
  streak: number; // consecutive days
  lastActivity: Date;
  byCategory: {
    plastic: number;
    paper: number;
    glass: number;
    metal: number;
    organic: number;
    electronic: number;
    hazardous: number;
    textile: number;
  };
  monthlyData: MonthlyImpact[];
}

export interface MonthlyImpact {
  month: string; // YYYY-MM
  queries: number;
  co2Saved: number;
  waterSaved: number;
  wasteRecycled: number;
  topCategory: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt?: Date;
  progress: number;
  target: number;
}

const WASTE_IMPACT_FACTORS = {
  plastic: { co2: 0.5, water: 10, weight: 0.05 },
  paper: { co2: 0.3, water: 8, weight: 0.1 },
  glass: { co2: 0.2, water: 5, weight: 0.5 },
  metal: { co2: 0.7, water: 15, weight: 0.2 },
  organic: { co2: 0.1, water: 3, weight: 0.15 },
  electronic: { co2: 2.0, water: 50, weight: 1.0 },
  hazardous: { co2: 1.5, water: 30, weight: 0.3 },
  textile: { co2: 0.4, water: 20, weight: 0.25 }
};

const ACHIEVEMENTS: Achievement[] = [
  { id: 'first_query', title: 'Getting Started', description: 'Make your first waste query', icon: '🌱', progress: 0, target: 1 },
  { id: 'streak_7', title: '7-Day Streak', description: 'Use EcoSmart AI for 7 consecutive days', icon: '🔥', progress: 0, target: 7 },
  { id: 'streak_30', title: 'Monthly Champion', description: '30-day streak achieved!', icon: '🏆', progress: 0, target: 30 },
  { id: 'queries_10', title: 'Curious Mind', description: 'Ask 10 waste disposal questions', icon: '🤔', progress: 0, target: 10 },
  { id: 'queries_50', title: 'Waste Warrior', description: '50 queries completed', icon: '⚔️', progress: 0, target: 50 },
  { id: 'queries_100', title: 'Eco Expert', description: '100 queries - you\'re an expert!', icon: '🎓', progress: 0, target: 100 },
  { id: 'co2_10kg', title: 'Carbon Saver', description: 'Save 10kg of CO₂ emissions', icon: '🌍', progress: 0, target: 10 },
  { id: 'co2_50kg', title: 'Climate Hero', description: 'Save 50kg of CO₂ emissions', icon: '🦸', progress: 0, target: 50 },
  { id: 'water_100L', title: 'Water Guardian', description: 'Save 100L of water', icon: '💧', progress: 0, target: 100 },
  { id: 'plastic_10', title: 'Plastic Fighter', description: 'Properly dispose of 10 plastic items', icon: '♻️', progress: 0, target: 10 },
  { id: 'ewaste_5', title: 'Tech Recycler', description: 'Recycle 5 electronic items', icon: '📱', progress: 0, target: 5 },
  { id: 'all_categories', title: 'Jack of All Trades', description: 'Query all 8 waste categories', icon: '🌈', progress: 0, target: 8 }
];

export class ImpactTracker {
  static getMetrics(): ImpactMetrics {
    if (typeof window === 'undefined') {
      return this.getDefaultMetrics();
    }
    const saved = localStorage.getItem('impact_metrics');
    if (saved) {
      const metrics = JSON.parse(saved);
      metrics.lastActivity = new Date(metrics.lastActivity);
      return metrics;
    }
    return this.getDefaultMetrics();
  }

  static getDefaultMetrics(): ImpactMetrics {
    return {
      totalQueries: 0,
      correctDisposals: 0,
      co2Saved: 0,
      waterSaved: 0,
      wasteRecycled: 0,
      treesEquivalent: 0,
      streak: 0,
      lastActivity: new Date(),
      byCategory: {
        plastic: 0,
        paper: 0,
        glass: 0,
        metal: 0,
        organic: 0,
        electronic: 0,
        hazardous: 0,
        textile: 0
      },
      monthlyData: []
    };
  }

  static saveMetrics(metrics: ImpactMetrics): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem('impact_metrics', JSON.stringify(metrics));
    }
  }

  static trackQuery(category?: string): void {
    const metrics = this.getMetrics();
    metrics.totalQueries++;
    metrics.correctDisposals++;

    this.updateStreak(metrics);

    if (category) {
      const cat = category.toLowerCase() as keyof typeof WASTE_IMPACT_FACTORS;
      if (cat in WASTE_IMPACT_FACTORS) {
        metrics.byCategory[cat]++;
        const factor = WASTE_IMPACT_FACTORS[cat];
        metrics.co2Saved += factor.co2;
        metrics.waterSaved += factor.water;
        metrics.wasteRecycled += factor.weight;
        metrics.treesEquivalent = Math.floor(metrics.co2Saved / 21);
      }
    }

    this.updateMonthlyData(metrics, category || 'general');
    this.saveMetrics(metrics);
    this.checkAchievements(metrics);
  }

  static updateStreak(metrics: ImpactMetrics): void {
    const now = new Date();
    const lastActivity = new Date(metrics.lastActivity);
    const daysDiff = Math.floor((now.getTime() - lastActivity.getTime()) / (1000 * 60 * 60 * 24));

    if (daysDiff === 0) {
      // Same day
      return;
    } else if (daysDiff === 1) {
      // Next day
      metrics.streak++;
    } else {
      // Streak broken
      metrics.streak = 1;
    }

    metrics.lastActivity = now;
  }

  static updateMonthlyData(metrics: ImpactMetrics, category: string): void {
    const monthKey = new Date().toISOString().slice(0, 7); // YYYY-MM
    let monthData = metrics.monthlyData.find(m => m.month === monthKey);

    if (!monthData) {
      monthData = {
        month: monthKey,
        queries: 0,
        co2Saved: 0,
        waterSaved: 0,
        wasteRecycled: 0,
        topCategory: category
      };
      metrics.monthlyData.push(monthData);
    }

    monthData.queries++;
    const cat = category.toLowerCase() as keyof typeof WASTE_IMPACT_FACTORS;
    if (cat in WASTE_IMPACT_FACTORS) {
      const factor = WASTE_IMPACT_FACTORS[cat];
      monthData.co2Saved += factor.co2;
      monthData.waterSaved += factor.water;
      monthData.wasteRecycled += factor.weight;
    }

    metrics.monthlyData = metrics.monthlyData.slice(-12);
  }

  static getAchievements(): Achievement[] {
    if (typeof window === 'undefined') return ACHIEVEMENTS;
    const saved = localStorage.getItem('achievements');
    return saved ? JSON.parse(saved) : ACHIEVEMENTS;
  }

  static saveAchievements(achievements: Achievement[]): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem('achievements', JSON.stringify(achievements));
    }
  }

  static checkAchievements(metrics: ImpactMetrics): Achievement[] {
    const achievements = this.getAchievements();
    const newlyUnlocked: Achievement[] = [];

    achievements.forEach(achievement => {
      if (achievement.unlockedAt) return;

      let currentProgress = 0;

      switch (achievement.id) {
        case 'first_query':
        case 'queries_10':
        case 'queries_50':
        case 'queries_100':
          currentProgress = metrics.totalQueries;
          break;
        case 'streak_7':
        case 'streak_30':
          currentProgress = metrics.streak;
          break;
        case 'co2_10kg':
        case 'co2_50kg':
          currentProgress = metrics.co2Saved;
          break;
        case 'water_100L':
          currentProgress = metrics.waterSaved;
          break;
        case 'plastic_10':
          currentProgress = metrics.byCategory.plastic;
          break;
        case 'ewaste_5':
          currentProgress = metrics.byCategory.electronic;
          break;
        case 'all_categories':
          currentProgress = Object.values(metrics.byCategory).filter(v => v > 0).length;
          break;
      }

      achievement.progress = currentProgress;

      if (currentProgress >= achievement.target && !achievement.unlockedAt) {
        achievement.unlockedAt = new Date();
        newlyUnlocked.push(achievement);
      }
    });

    this.saveAchievements(achievements);
    return newlyUnlocked;
  }

  static generateMonthlyReport(metrics: ImpactMetrics): string {
    const currentMonth = new Date().toISOString().slice(0, 7);
    const monthData = metrics.monthlyData.find(m => m.month === currentMonth);

    if (!monthData) {
      return 'No data available for this month yet. Start using EcoSmart AI to track your impact!';
    }

    const report = `
# Your Monthly Sustainability Report 🌱

## ${new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}

### 📊 This Month's Impact

- **Queries Asked:** ${monthData.queries}
- **CO₂ Saved:** ${monthData.co2Saved.toFixed(2)} kg
- **Water Conserved:** ${monthData.waterSaved.toFixed(1)} liters
- **Waste Recycled:** ${monthData.wasteRecycled.toFixed(2)} kg
- **Top Category:** ${monthData.topCategory}

### 🌍 Cumulative Impact

- **Total Queries:** ${metrics.totalQueries}
- **Total CO₂ Saved:** ${metrics.co2Saved.toFixed(2)} kg (${metrics.treesEquivalent} trees equivalent)
- **Total Water Saved:** ${metrics.waterSaved.toFixed(1)} liters
- **Total Waste Recycled:** ${metrics.wasteRecycled.toFixed(2)} kg
- **Current Streak:** ${metrics.streak} days 🔥

### 🏆 Achievements Unlocked

${this.getAchievements().filter(a => a.unlockedAt).map(a => `- ${a.icon} **${a.title}**: ${a.description}`).join('\n') || 'No achievements yet. Keep going!'}

### 💡 Insights

${this.generateInsights(metrics)}

---

*Keep up the great work! Every small action counts towards a sustainable future.* 🌏
    `.trim();

    return report;
  }

  static generateInsights(metrics: ImpactMetrics): string {
    const insights = [];
    const topCategory = Object.entries(metrics.byCategory)
      .sort((a, b) => b[1] - a[1])[0];

    if (topCategory) {
      insights.push(`Your most queried category is **${topCategory[0]}** (${topCategory[1]} queries). You're becoming an expert in this area!`);
    }

    if (metrics.streak >= 7) {
      insights.push(`Amazing ${metrics.streak}-day streak! Consistency is key to building sustainable habits.`);
    }

    if (metrics.co2Saved >= 50) {
      insights.push(`You've saved ${metrics.co2Saved.toFixed(1)}kg of CO₂ - equivalent to ${metrics.treesEquivalent} trees! That's incredible!`);
    }

    if (insights.length === 0) {
      insights.push('Keep using EcoSmart AI regularly to unlock personalized insights about your sustainability journey!');
    }

    return insights.join('\n\n');
  }
}
