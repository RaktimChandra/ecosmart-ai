export interface WastePrediction {
  date: string;
  predictedVolume: number;
  category: string;
  confidence: number;
  factors: string[];
}

export interface TrendAnalysis {
  category: string;
  trend: 'increasing' | 'decreasing' | 'stable';
  changeRate: number;
  predictedNextMonth: number;
  seasonalPattern: boolean;
}

export class MLWastePredictions {
  static predictNextMonth(historicalData: { date: string; volume: number; category: string }[]): WastePrediction[] {
    const categoryData = this.groupByCategory(historicalData);
    const predictions: WastePrediction[] = [];

    Object.entries(categoryData).forEach(([category, data]) => {
      const trend = this.calculateTrend(data);
      const seasonal = this.detectSeasonality(data);
      const nextMonthVolume = this.forecast(data, trend, seasonal);

      predictions.push({
        date: this.getNextMonthDate(),
        predictedVolume: nextMonthVolume,
        category,
        confidence: this.calculateConfidence(data),
        factors: this.identifyFactors(trend, seasonal)
      });
    });

    return predictions;
  }

  static analyzeTrends(historicalData: { date: string; volume: number; category: string }[]): TrendAnalysis[] {
    const categoryData = this.groupByCategory(historicalData);
    const analyses: TrendAnalysis[] = [];

    Object.entries(categoryData).forEach(([category, data]) => {
      const trend = this.calculateTrend(data);
      const seasonal = this.detectSeasonality(data);
      const nextMonth = this.forecast(data, trend, seasonal);

      let trendType: 'increasing' | 'decreasing' | 'stable' = 'stable';
      if (trend > 0.05) trendType = 'increasing';
      if (trend < -0.05) trendType = 'decreasing';

      analyses.push({
        category,
        trend: trendType,
        changeRate: trend * 100,
        predictedNextMonth: nextMonth,
        seasonalPattern: seasonal.detected
      });
    });

    return analyses;
  }

  private static groupByCategory(data: { date: string; volume: number; category: string }[]): Record<string, number[]> {
    const grouped: Record<string, number[]> = {};
    
    data.forEach(item => {
      if (!grouped[item.category]) {
        grouped[item.category] = [];
      }
      grouped[item.category].push(item.volume);
    });

    return grouped;
  }

  private static calculateTrend(data: number[]): number {
    if (data.length < 2) return 0;

    const n = data.length;
    const xMean = (n - 1) / 2;
    const yMean = data.reduce((sum, val) => sum + val, 0) / n;

    let numerator = 0;
    let denominator = 0;

    data.forEach((y, x) => {
      numerator += (x - xMean) * (y - yMean);
      denominator += Math.pow(x - xMean, 2);
    });

    return denominator !== 0 ? numerator / denominator : 0;
  }

  private static detectSeasonality(data: number[]): { detected: boolean; period?: number } {
    if (data.length < 12) return { detected: false };

    const autocorr = this.calculateAutocorrelation(data, 12);
    const seasonal = autocorr > 0.5;

    return {
      detected: seasonal,
      period: seasonal ? 12 : undefined
    };
  }

  private static calculateAutocorrelation(data: number[], lag: number): number {
    if (data.length <= lag) return 0;

    const mean = data.reduce((sum, val) => sum + val, 0) / data.length;
    let numerator = 0;
    let denominator = 0;

    for (let i = 0; i < data.length - lag; i++) {
      numerator += (data[i] - mean) * (data[i + lag] - mean);
    }

    for (let i = 0; i < data.length; i++) {
      denominator += Math.pow(data[i] - mean, 2);
    }

    return denominator !== 0 ? numerator / denominator : 0;
  }

  private static forecast(data: number[], trend: number, seasonal: { detected: boolean; period?: number }): number {
    if (data.length === 0) return 0;

    const lastValue = data[data.length - 1];
    let prediction = lastValue + trend;

    if (seasonal.detected && seasonal.period) {
      const seasonalIndex = data.length % seasonal.period;
      const seasonalFactor = this.getSeasonalFactor(data, seasonalIndex, seasonal.period);
      prediction *= seasonalFactor;
    }

    return Math.max(0, prediction);
  }

  private static getSeasonalFactor(data: number[], index: number, period: number): number {
    const cycleData: number[] = [];
    for (let i = index; i < data.length; i += period) {
      cycleData.push(data[i]);
    }

    if (cycleData.length === 0) return 1;

    const cycleMean = cycleData.reduce((sum, val) => sum + val, 0) / cycleData.length;
    const overallMean = data.reduce((sum, val) => sum + val, 0) / data.length;

    return overallMean !== 0 ? cycleMean / overallMean : 1;
  }

  private static calculateConfidence(data: number[]): number {
    if (data.length < 3) return 0.5;
    
    const variance = this.calculateVariance(data);
    const mean = data.reduce((sum, val) => sum + val, 0) / data.length;
    
    const cv = mean !== 0 ? Math.sqrt(variance) / mean : 1;
    
    const confidence = Math.max(0, Math.min(1, 1 - cv / 2));
    
    return confidence;
  }

  private static calculateVariance(data: number[]): number {
    const mean = data.reduce((sum, val) => sum + val, 0) / data.length;
    const squaredDiffs = data.map(val => Math.pow(val - mean, 2));
    return squaredDiffs.reduce((sum, val) => sum + val, 0) / data.length;
  }

  private static identifyFactors(trend: number, seasonal: { detected: boolean }): string[] {
    const factors: string[] = [];

    if (trend > 0.1) {
      factors.push('Increasing consumption patterns');
    } else if (trend < -0.1) {
      factors.push('Improving waste reduction efforts');
    }

    if (seasonal.detected) {
      factors.push('Seasonal variations detected');
    }

    factors.push('Historical data patterns');

    return factors;
  }

  private static getNextMonthDate(): string {
    const date = new Date();
    date.setMonth(date.getMonth() + 1);
    return date.toISOString().slice(0, 7);
  }
}

export class CarbonFootprintCalculator {
  private static readonly EMISSION_FACTORS: Record<string, number> = {
    plastic: 2.0,
    paper: 1.5,
    glass: 0.8,
    metal: 3.5,
    organic: 0.4,
    electronic: 5.0,
    hazardous: 4.0,
    textile: 1.8
  };

  private static readonly RECYCLING_BENEFIT: Record<string, number> = {
    plastic: 1.5,
    paper: 1.2,
    glass: 0.6,
    metal: 3.0,
    organic: 0.3,
    electronic: 4.5,
    hazardous: 3.5,
    textile: 1.5
  };

  static calculateFootprint(wasteData: { category: string; weight: number; recycled: boolean }[]): {
    totalEmissions: number;
    totalSaved: number;
    netImpact: number;
    breakdown: { category: string; emissions: number; saved: number }[];
  } {
    let totalEmissions = 0;
    let totalSaved = 0;
    const breakdown: { category: string; emissions: number; saved: number }[] = [];

    wasteData.forEach(item => {
      const category = item.category.toLowerCase();
      const emissionFactor = this.EMISSION_FACTORS[category] || 2.0;
      const benefitFactor = this.RECYCLING_BENEFIT[category] || 1.0;

      const emissions = item.weight * emissionFactor;
      const saved = item.recycled ? item.weight * benefitFactor : 0;

      totalEmissions += emissions;
      totalSaved += saved;

      breakdown.push({
        category: item.category,
        emissions,
        saved
      });
    });

    return {
      totalEmissions,
      totalSaved,
      netImpact: totalEmissions - totalSaved,
      breakdown
    };
  }

  static compareScenarios(currentData: any[], improvedData: any[]): {
    currentFootprint: number;
    improvedFootprint: number;
    potentialSavings: number;
    percentageReduction: number;
  } {
    const current = this.calculateFootprint(currentData);
    const improved = this.calculateFootprint(improvedData);

    const potentialSavings = current.netImpact - improved.netImpact;
    const percentageReduction = current.netImpact !== 0 
      ? (potentialSavings / current.netImpact) * 100 
      : 0;

    return {
      currentFootprint: current.netImpact,
      improvedFootprint: improved.netImpact,
      potentialSavings,
      percentageReduction
    };
  }

  static getEquivalents(co2kg: number): {
    trees: number;
    carMiles: number;
    homeEnergy: number;
    flights: number;
  } {
    return {
      trees: Math.round(co2kg / 21),
      carMiles: Math.round(co2kg * 2.5),
      homeEnergy: Math.round(co2kg / 0.92),
      flights: Math.round(co2kg / 1000)
    };
  }
}
