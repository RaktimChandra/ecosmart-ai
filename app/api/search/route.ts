import { NextRequest, NextResponse } from 'next/server';
import { WasteClassifier } from '@/lib/waste-classifier';

const classifier = new WasteClassifier();

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const query = searchParams.get('q');
    const category = searchParams.get('category');

    if (category) {
      const items = classifier.getItemsByCategory(category);
      return NextResponse.json({ items });
    }

    if (query) {
      const items = classifier.searchItems(query);
      return NextResponse.json({ items });
    }

    return NextResponse.json(
      { error: 'Please provide a search query or category' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Search error:', error);
    return NextResponse.json(
      { error: 'Failed to search items' },
      { status: 500 }
    );
  }
}
