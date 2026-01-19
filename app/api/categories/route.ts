import { NextResponse } from 'next/server';
import { WasteClassifier } from '@/lib/waste-classifier';

const classifier = new WasteClassifier();

export async function GET() {
  try {
    const categories = classifier.getAllCategories();
    
    const categoriesWithCounts = categories.map(category => ({
      name: category,
      count: classifier.getItemsByCategory(category).length,
      description: getCategoryDescription(category)
    }));

    return NextResponse.json({ categories: categoriesWithCounts });
  } catch (error) {
    console.error('Categories error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch categories' },
      { status: 500 }
    );
  }
}

function getCategoryDescription(category: string): string {
  const descriptions: Record<string, string> = {
    'Biodegradable': 'Organic waste that can decompose naturally or be composted',
    'Recyclable': 'Materials that can be processed and reused to make new products',
    'E-Waste': 'Electronic devices and components requiring special recycling',
    'Hazardous': 'Dangerous materials that need special handling and disposal',
    'Non-Recyclable': 'Items that cannot be recycled and go to general waste',
    'Reusable': 'Items that can be donated, repurposed, or used again',
    'Depends': 'Items requiring assessment based on condition or composition'
  };
  
  return descriptions[category] || 'Waste category requiring proper disposal';
}
