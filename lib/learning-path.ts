export interface LearningModule {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedMinutes: number;
  lessons: Lesson[];
  completed: boolean;
  progress: number;
}

export interface Lesson {
  id: string;
  title: string;
  content: string;
  type: 'text' | 'video' | 'quiz' | 'interactive';
  completed: boolean;
}

export interface UserLearningProfile {
  userId: string;
  totalXP: number;
  level: number;
  completedModules: string[];
  currentModule: string | null;
  interests: string[];
  strengths: string[];
  weaknesses: string[];
  recommendedNext: string[];
}

const LEARNING_MODULES: LearningModule[] = [
  {
    id: 'plastic-basics',
    title: 'Plastic Waste 101',
    description: 'Learn the fundamentals of plastic waste segregation and recycling',
    category: 'Plastic',
    difficulty: 'beginner',
    estimatedMinutes: 15,
    completed: false,
    progress: 0,
    lessons: [
      {
        id: 'pl-1',
        title: 'Types of Plastic',
        content: 'Understanding the 7 types of plastic and their recycling codes',
        type: 'text',
        completed: false
      },
      {
        id: 'pl-2',
        title: 'Which Plastics Can Be Recycled?',
        content: 'Not all plastics are recyclable. Learn which ones are accepted in your area.',
        type: 'text',
        completed: false
      },
      {
        id: 'pl-3',
        title: 'Quiz: Plastic Identification',
        content: 'Test your knowledge of plastic types',
        type: 'quiz',
        completed: false
      }
    ]
  },
  {
    id: 'organic-composting',
    title: 'Home Composting Mastery',
    description: 'Turn your food waste into nutrient-rich compost',
    category: 'Organic',
    difficulty: 'intermediate',
    estimatedMinutes: 25,
    completed: false,
    progress: 0,
    lessons: [
      {
        id: 'oc-1',
        title: 'What Can Be Composted?',
        content: 'Green vs brown materials, do\'s and don\'ts',
        type: 'text',
        completed: false
      },
      {
        id: 'oc-2',
        title: 'Setting Up Your Compost Bin',
        content: 'Step-by-step guide to starting your compost',
        type: 'interactive',
        completed: false
      },
      {
        id: 'oc-3',
        title: 'Troubleshooting Common Issues',
        content: 'Dealing with odors, pests, and slow decomposition',
        type: 'text',
        completed: false
      }
    ]
  },
  {
    id: 'ewaste-expert',
    title: 'E-Waste Management',
    description: 'Properly dispose of electronics and prevent environmental harm',
    category: 'Electronic',
    difficulty: 'advanced',
    estimatedMinutes: 30,
    completed: false,
    progress: 0,
    lessons: [
      {
        id: 'ew-1',
        title: 'Why E-Waste is Dangerous',
        content: 'Heavy metals, toxins, and environmental impact',
        type: 'text',
        completed: false
      },
      {
        id: 'ew-2',
        title: 'Data Security Before Disposal',
        content: 'How to wipe devices and protect your privacy',
        type: 'text',
        completed: false
      },
      {
        id: 'ew-3',
        title: 'Certified E-Waste Recyclers',
        content: 'Finding responsible recycling programs',
        type: 'text',
        completed: false
      },
      {
        id: 'ew-4',
        title: 'E-Waste Quiz',
        content: 'Test your e-waste knowledge',
        type: 'quiz',
        completed: false
      }
    ]
  },
  {
    id: 'hazardous-safety',
    title: 'Hazardous Waste Safety',
    description: 'Handle and dispose of dangerous materials safely',
    category: 'Hazardous',
    difficulty: 'advanced',
    estimatedMinutes: 20,
    completed: false,
    progress: 0,
    lessons: [
      {
        id: 'hw-1',
        title: 'Identifying Hazardous Waste',
        content: 'Common household hazardous materials',
        type: 'text',
        completed: false
      },
      {
        id: 'hw-2',
        title: 'Safe Storage Until Disposal',
        content: 'Preventing accidents and chemical reactions',
        type: 'text',
        completed: false
      },
      {
        id: 'hw-3',
        title: 'Finding Collection Events',
        content: 'Locate hazardous waste drop-off centers',
        type: 'interactive',
        completed: false
      }
    ]
  },
  {
    id: 'zero-waste-lifestyle',
    title: 'Zero Waste Living',
    description: 'Strategies to minimize waste in daily life',
    category: 'Lifestyle',
    difficulty: 'intermediate',
    estimatedMinutes: 35,
    completed: false,
    progress: 0,
    lessons: [
      {
        id: 'zw-1',
        title: 'The 5 R\'s: Refuse, Reduce, Reuse, Recycle, Rot',
        content: 'Core principles of zero waste',
        type: 'text',
        completed: false
      },
      {
        id: 'zw-2',
        title: 'Zero Waste Shopping',
        content: 'Bulk buying, reusable containers, and sustainable choices',
        type: 'text',
        completed: false
      },
      {
        id: 'zw-3',
        title: 'DIY Alternatives',
        content: 'Make your own cleaners, beauty products, and more',
        type: 'interactive',
        completed: false
      }
    ]
  }
];

export class LearningPathSystem {
  static getModules(): LearningModule[] {
    if (typeof window === 'undefined') return LEARNING_MODULES;
    const saved = localStorage.getItem('learning_modules');
    return saved ? JSON.parse(saved) : LEARNING_MODULES;
  }

  static saveModules(modules: LearningModule[]): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem('learning_modules', JSON.stringify(modules));
    }
  }

  static getUserProfile(): UserLearningProfile {
    if (typeof window === 'undefined') {
      return {
        userId: 'anonymous',
        totalXP: 0,
        level: 1,
        completedModules: [],
        currentModule: null,
        interests: [],
        strengths: [],
        weaknesses: [],
        recommendedNext: []
      };
    }
    const saved = localStorage.getItem('user_learning_profile');
    return saved ? JSON.parse(saved) : {
      userId: 'anonymous',
      totalXP: 0,
      level: 1,
      completedModules: [],
      currentModule: null,
      interests: [],
      strengths: [],
      weaknesses: [],
      recommendedNext: []
    };
  }

  static saveUserProfile(profile: UserLearningProfile): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem('user_learning_profile', JSON.stringify(profile));
    }
  }

  static completeLesson(moduleId: string, lessonId: string): void {
    const modules = this.getModules();
    const module = modules.find(m => m.id === moduleId);
    if (!module) return;

    const lesson = module.lessons.find(l => l.id === lessonId);
    if (!lesson || lesson.completed) return;

    lesson.completed = true;
    const completedCount = module.lessons.filter(l => l.completed).length;
    module.progress = (completedCount / module.lessons.length) * 100;

    if (module.progress === 100) {
      module.completed = true;
      const profile = this.getUserProfile();
      if (!profile.completedModules.includes(moduleId)) {
        profile.completedModules.push(moduleId);
        profile.totalXP += module.estimatedMinutes * 10;
        profile.level = Math.floor(profile.totalXP / 500) + 1;
        this.saveUserProfile(profile);
      }
    }

    this.saveModules(modules);
  }

  static getRecommendations(queryHistory: string[]): LearningModule[] {
    const modules = this.getModules();
    const profile = this.getUserProfile();
    
    const categoryInterest: Record<string, number> = {};
    for (const query of queryHistory) {
      const lower = query.toLowerCase();
      if (lower.includes('plastic')) categoryInterest['Plastic'] = (categoryInterest['Plastic'] || 0) + 1;
      if (lower.includes('compost') || lower.includes('food') || lower.includes('organic')) categoryInterest['Organic'] = (categoryInterest['Organic'] || 0) + 1;
      if (lower.includes('electronic') || lower.includes('battery') || lower.includes('phone')) categoryInterest['Electronic'] = (categoryInterest['Electronic'] || 0) + 1;
      if (lower.includes('hazardous') || lower.includes('chemical') || lower.includes('paint')) categoryInterest['Hazardous'] = (categoryInterest['Hazardous'] || 0) + 1;
    }

    const sortedCategories = Object.entries(categoryInterest).sort((a, b) => b[1] - a[1]);
    const topCategory = sortedCategories[0]?.[0];

    const recommended = modules.filter(m => 
      !profile.completedModules.includes(m.id) &&
      (topCategory ? m.category === topCategory : true)
    );

    return recommended.slice(0, 3);
  }

  static getNextModule(profile: UserLearningProfile): LearningModule | null {
    const modules = this.getModules();
    const incomplete = modules.find(m => 
      !profile.completedModules.includes(m.id) &&
      m.difficulty === 'beginner'
    );
    return incomplete || modules.find(m => !profile.completedModules.includes(m.id)) || null;
  }
}
