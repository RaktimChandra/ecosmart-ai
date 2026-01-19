export interface FollowUpQuestion {
  question: string;
  category: string;
  icon: string;
}

const wasteKeywords: Record<string, string[]> = {
  plastic: ['bottle', 'plastic', 'bag', 'container', 'wrapper', 'packaging'],
  electronic: ['phone', 'computer', 'laptop', 'battery', 'cable', 'charger', 'electronic'],
  organic: ['food', 'fruit', 'vegetable', 'peel', 'compost', 'organic', 'garden'],
  paper: ['paper', 'cardboard', 'box', 'newspaper', 'magazine', 'book'],
  glass: ['glass', 'bottle', 'jar', 'window'],
  metal: ['can', 'aluminum', 'steel', 'metal', 'tin'],
  hazardous: ['paint', 'chemical', 'oil', 'medicine', 'fluorescent'],
  textile: ['clothes', 'fabric', 'shoe', 'clothing', 'textile'],
};

export function generateFollowUpQuestions(
  userQuery: string,
  aiResponse: string
): FollowUpQuestion[] {
  const questions: FollowUpQuestion[] = [];
  const queryLower = (userQuery + ' ' + aiResponse).toLowerCase();

  if (matchesKeywords(queryLower, wasteKeywords.plastic)) {
    questions.push(
      { question: 'What about plastic bottle caps?', category: 'Related Item', icon: '🔄' },
      { question: 'Can I recycle dirty plastic containers?', category: 'Best Practice', icon: '💡' },
      { question: 'Where can I recycle plastic near me?', category: 'Location', icon: '📍' }
    );
  }

  if (matchesKeywords(queryLower, wasteKeywords.electronic)) {
    questions.push(
      { question: 'How do I dispose of old phone batteries?', category: 'Related Item', icon: '🔋' },
      { question: 'What should I do before recycling electronics?', category: 'Best Practice', icon: '💡' },
      { question: 'Where are e-waste collection centers?', category: 'Location', icon: '📍' }
    );
  }

  if (matchesKeywords(queryLower, wasteKeywords.organic)) {
    questions.push(
      { question: 'Can I compost cooked food waste?', category: 'Composting', icon: '🌱' },
      { question: 'What items should NOT go in compost?', category: 'Best Practice', icon: '💡' },
      { question: 'How do I start home composting?', category: 'Getting Started', icon: '🏠' }
    );
  }

  if (matchesKeywords(queryLower, wasteKeywords.paper)) {
    questions.push(
      { question: 'Can I recycle wet or greasy paper?', category: 'Best Practice', icon: '💡' },
      { question: 'How should I prepare cardboard for recycling?', category: 'Preparation', icon: '📦' },
      { question: 'What types of paper cannot be recycled?', category: 'Restrictions', icon: '❌' }
    );
  }

  if (matchesKeywords(queryLower, wasteKeywords.glass)) {
    questions.push(
      { question: 'Can broken glass be recycled?', category: 'Damaged Items', icon: '💔' },
      { question: 'Do I need to remove labels from glass jars?', category: 'Preparation', icon: '🏷️' },
      { question: 'Where can I recycle glass bottles?', category: 'Location', icon: '📍' }
    );
  }

  if (matchesKeywords(queryLower, wasteKeywords.metal)) {
    questions.push(
      { question: 'Can I recycle aluminum foil?', category: 'Related Item', icon: '🔄' },
      { question: 'Should I crush cans before recycling?', category: 'Best Practice', icon: '💡' },
      { question: 'What about metal bottle caps?', category: 'Small Items', icon: '🔍' }
    );
  }

  if (matchesKeywords(queryLower, wasteKeywords.hazardous)) {
    questions.push(
      { question: 'How do I dispose of expired medicines?', category: 'Pharmacy', icon: '💊' },
      { question: 'Where can I take household chemicals?', category: 'Location', icon: '📍' },
      { question: 'What are the dangers of improper disposal?', category: 'Safety', icon: '⚠️' }
    );
  }

  if (matchesKeywords(queryLower, wasteKeywords.textile)) {
    questions.push(
      { question: 'Can damaged clothes be donated?', category: 'Donation', icon: '👕' },
      { question: 'Where are textile recycling bins near me?', category: 'Location', icon: '📍' },
      { question: 'What items can be donated besides clothes?', category: 'Donation Options', icon: '🎁' }
    );
  }

  if (questions.length === 0) {
    questions.push(
      { question: 'What items are commonly mis-sorted?', category: 'Common Mistakes', icon: '⚠️' },
      { question: 'How can I reduce my waste overall?', category: 'Waste Reduction', icon: '♻️' },
      { question: 'What are the benefits of proper recycling?', category: 'Impact', icon: '🌍' }
    );
  }

  return questions.slice(0, 3);
}

function matchesKeywords(text: string, keywords: string[]): boolean {
  return keywords.some(keyword => text.includes(keyword));
}

export function getPersonalizedRecommendations(queryHistory: string[]): FollowUpQuestion[] {
  const allQueries = queryHistory.join(' ').toLowerCase();
  const recommendations: FollowUpQuestion[] = [];

  const categoryCount: Record<string, number> = {};
  for (const [category, keywords] of Object.entries(wasteKeywords)) {
    categoryCount[category] = keywords.reduce(
      (count, keyword) => count + (allQueries.match(new RegExp(keyword, 'g'))?.length || 0),
      0
    );
  }

  const topCategory = Object.entries(categoryCount).sort((a, b) => b[1] - a[1])[0]?.[0];

  if (topCategory === 'plastic' && categoryCount.plastic > 2) {
    recommendations.push({
      question: 'Want to learn about reducing single-use plastics?',
      category: 'Personalized Tip',
      icon: '🎯'
    });
  }

  if (topCategory === 'electronic' && categoryCount.electronic > 2) {
    recommendations.push({
      question: 'Interested in certified e-waste recycling programs?',
      category: 'Personalized Tip',
      icon: '🎯'
    });
  }

  if (queryHistory.length > 5) {
    recommendations.push({
      question: 'Track your environmental impact over time?',
      category: 'Impact Tracking',
      icon: '📊'
    });
  }

  return recommendations;
}
