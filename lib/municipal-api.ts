export interface MunicipalSchedule {
  municipality: string;
  zipCode: string;
  recyclingDays: string[];
  garbageDays: string[];
  organicDays?: string[];
  bulkyItemsDay?: string;
  hazardousWasteEvents: {
    date: string;
    location: string;
    time: string;
  }[];
  specialInstructions: string[];
}

export interface WasteGuideline {
  category: string;
  accepted: string[];
  notAccepted: string[];
  preparation: string[];
  dropOffLocations?: string[];
}

export class MunicipalAPI {
  private static readonly MOCK_DATA: Record<string, MunicipalSchedule> = {
    '10001': {
      municipality: 'New York City',
      zipCode: '10001',
      recyclingDays: ['Tuesday', 'Friday'],
      garbageDays: ['Monday', 'Wednesday', 'Friday'],
      organicDays: ['Tuesday', 'Friday'],
      bulkyItemsDay: 'First Saturday of month',
      hazardousWasteEvents: [
        { date: '2026-02-15', location: 'City Hall', time: '9:00 AM - 3:00 PM' },
        { date: '2026-05-15', location: 'Community Center', time: '9:00 AM - 3:00 PM' }
      ],
      specialInstructions: [
        'Flatten cardboard boxes',
        'Rinse containers before recycling',
        'Place bins curbside by 6 AM'
      ]
    },
    '90210': {
      municipality: 'Beverly Hills',
      zipCode: '90210',
      recyclingDays: ['Wednesday'],
      garbageDays: ['Monday', 'Thursday'],
      bulkyItemsDay: 'Call for appointment',
      hazardousWasteEvents: [
        { date: '2026-03-20', location: 'Municipal Yard', time: '8:00 AM - 2:00 PM' }
      ],
      specialInstructions: [
        'Use city-provided bins only',
        'No plastic bags in recycling',
        'Organic waste in green bins'
      ]
    }
  };

  static async getScheduleByZipCode(zipCode: string): Promise<MunicipalSchedule | null> {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    return this.MOCK_DATA[zipCode] || null;
  }

  static async getScheduleByLocation(lat: number, lng: number): Promise<MunicipalSchedule | null> {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const zipCode = this.latLngToZipCode(lat, lng);
    return this.MOCK_DATA[zipCode] || null;
  }

  static async getWasteGuidelines(municipality: string, category: string): Promise<WasteGuideline | null> {
    await new Promise(resolve => setTimeout(resolve, 500));

    const guidelines: Record<string, WasteGuideline> = {
      'plastic': {
        category: 'Plastic',
        accepted: ['#1 PET bottles', '#2 HDPE containers', '#5 PP containers', 'Rigid plastics'],
        notAccepted: ['Plastic bags', 'Styrofoam', 'Plastic wrap', 'Straws'],
        preparation: ['Rinse containers', 'Remove caps and lids', 'Flatten bottles'],
        dropOffLocations: ['Municipal Recycling Center', 'Supermarket collection bins']
      },
      'electronics': {
        category: 'Electronics',
        accepted: ['Computers', 'Phones', 'Tablets', 'Small appliances', 'Cables'],
        notAccepted: ['CRT monitors', 'Large appliances'],
        preparation: ['Delete personal data', 'Remove batteries if possible', 'Bundle cables'],
        dropOffLocations: ['E-Waste Collection Center', 'Retail store take-back programs']
      },
      'hazardous': {
        category: 'Hazardous',
        accepted: ['Paint', 'Batteries', 'Motor oil', 'Pesticides', 'Cleaning chemicals'],
        notAccepted: ['Medical waste', 'Explosives', 'Radioactive materials'],
        preparation: ['Keep in original containers', 'Do not mix chemicals', 'Transport upright'],
        dropOffLocations: ['Hazardous Waste Facility (by appointment only)']
      }
    };

    return guidelines[category.toLowerCase()] || null;
  }

  private static latLngToZipCode(lat: number, lng: number): string {
    if (lat > 40 && lat < 41 && lng > -74 && lng < -73) return '10001';
    if (lat > 34 && lat < 35 && lng > -119 && lng < -118) return '90210';
    return '00000';
  }

  static getNextCollectionDay(schedule: MunicipalSchedule, type: 'recycling' | 'garbage' | 'organic'): string {
    const days = type === 'recycling' ? schedule.recyclingDays :
                 type === 'garbage' ? schedule.garbageDays :
                 schedule.organicDays || [];

    if (days.length === 0) return 'Not available';

    const today = new Date().getDay();
    const dayMap: Record<string, number> = {
      'Sunday': 0, 'Monday': 1, 'Tuesday': 2, 'Wednesday': 3,
      'Thursday': 4, 'Friday': 5, 'Saturday': 6
    };

    const dayNumbers = days.map(d => dayMap[d]).filter(n => n !== undefined);
    const nextDay = dayNumbers.find(d => d > today) || dayNumbers[0];
    
    const daysUntil = nextDay >= today ? nextDay - today : 7 - today + nextDay;
    
    if (daysUntil === 0) return 'Today';
    if (daysUntil === 1) return 'Tomorrow';
    return `In ${daysUntil} days`;
  }
}

export interface AuditReport {
  date: Date;
  totalWaste: number; // kg
  breakdown: {
    category: string;
    weight: number;
    percentage: number;
    diversionRate: number;
  }[];
  recyclablesMissed: number;
  contaminationRate: number;
  recommendations: string[];
  complianceScore: number;
}

export class WasteAuditTool {
  static generateAuditReport(data: {
    categories: Record<string, number>;
    totalWeight: number;
  }): AuditReport {
    const breakdown = Object.entries(data.categories).map(([category, weight]) => ({
      category,
      weight,
      percentage: (weight / data.totalWeight) * 100,
      diversionRate: this.getDiversionRate(category)
    }));

    const recyclableWeight = breakdown
      .filter(b => ['plastic', 'paper', 'glass', 'metal'].includes(b.category.toLowerCase()))
      .reduce((sum, b) => sum + b.weight, 0);

    const recyclablesMissed = recyclableWeight * 0.15;
    const contaminationRate = Math.random() * 10;
    
    const recommendations = this.generateRecommendations(breakdown, contaminationRate);
    const complianceScore = this.calculateComplianceScore(breakdown, contaminationRate);

    return {
      date: new Date(),
      totalWaste: data.totalWeight,
      breakdown,
      recyclablesMissed,
      contaminationRate,
      recommendations,
      complianceScore
    };
  }

  private static getDiversionRate(category: string): number {
    const rates: Record<string, number> = {
      'plastic': 70,
      'paper': 85,
      'glass': 90,
      'metal': 95,
      'organic': 60,
      'electronic': 80,
      'hazardous': 100,
      'textile': 50
    };
    return rates[category.toLowerCase()] || 0;
  }

  private static generateRecommendations(breakdown: any[], contaminationRate: number): string[] {
    const recommendations: string[] = [];

    if (contaminationRate > 5) {
      recommendations.push('🔴 High contamination rate detected. Improve sorting training for staff.');
    }

    const organicPercentage = breakdown.find(b => b.category.toLowerCase() === 'organic')?.percentage || 0;
    if (organicPercentage > 30) {
      recommendations.push('🌱 Consider implementing an organic waste composting program.');
    }

    const plasticPercentage = breakdown.find(b => b.category.toLowerCase() === 'plastic')?.percentage || 0;
    if (plasticPercentage > 25) {
      recommendations.push('♻️ High plastic usage. Explore alternatives to single-use plastics.');
    }

    const recyclablesMissedPercentage = breakdown
      .filter(b => ['plastic', 'paper', 'glass', 'metal'].includes(b.category.toLowerCase()))
      .reduce((sum, b) => sum + b.percentage, 0);

    if (recyclablesMissedPercentage > 40) {
      recommendations.push('📊 Significant recyclable materials in waste. Improve recycling infrastructure.');
    }

    if (recommendations.length === 0) {
      recommendations.push('✅ Excellent waste management! Continue current practices.');
    }

    return recommendations;
  }

  private static calculateComplianceScore(breakdown: any[], contaminationRate: number): number {
    const diversionScore = breakdown.reduce((sum, b) => 
      sum + (b.percentage * b.diversionRate / 100), 0
    );

    const contaminationPenalty = contaminationRate * 2;
    
    const finalScore = Math.max(0, Math.min(100, diversionScore - contaminationPenalty));
    
    return Math.round(finalScore);
  }
}
