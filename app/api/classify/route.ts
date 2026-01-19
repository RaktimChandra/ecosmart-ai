import { NextRequest, NextResponse } from 'next/server';
import { WasteClassifier } from '@/lib/waste-classifier';

const classifier = new WasteClassifier();

export async function POST(req: NextRequest) {
  try {
    const { query } = await req.json();

    if (!query || typeof query !== 'string') {
      return NextResponse.json(
        { error: 'Invalid query provided' },
        { status: 400 }
      );
    }

    const result = classifier.classify(query);

    if (!result.item) {
      return NextResponse.json({
        success: false,
        message: "I couldn't find a specific match for that item. Could you try rephrasing or being more specific?",
        suggestions: result.suggestions.slice(0, 3)
      });
    }

    return NextResponse.json({
      success: true,
      item: result.item,
      confidence: result.confidence,
      suggestions: result.suggestions.filter(s => s.item !== result.item?.item).slice(0, 3)
    });
  } catch (error) {
    console.error('Classification error:', error);
    return NextResponse.json(
      { error: 'Failed to classify waste item' },
      { status: 500 }
    );
  }
}
