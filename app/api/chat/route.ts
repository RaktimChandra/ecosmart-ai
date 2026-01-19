import { NextRequest, NextResponse } from 'next/server';
import { AdvancedWasteAI } from '@/lib/advanced-waste-ai';
import { WasteClassifier } from '@/lib/waste-classifier';

const advancedAI = new AdvancedWasteAI();
const classifier = new WasteClassifier();

export async function POST(req: NextRequest) {
  try {
    const { message, conversationHistory, language = 'en' } = await req.json();

    if (!message || typeof message !== 'string') {
      return NextResponse.json(
        { error: 'Invalid message provided' },
        { status: 400 }
      );
    }

    // First, try the advanced AI for intelligent responses
    const aiResult = advancedAI.processQuery(message);
    
    if (aiResult.confidence >= 70 || aiResult.type === 'greeting' || aiResult.type === 'help') {
      return NextResponse.json({
        response: aiResult.response,
        type: aiResult.type,
        category: aiResult.category,
        confidence: aiResult.confidence,
        language
      });
    }

    // Fallback to knowledge base for specific items
    const classifierResult = classifier.classify(message);

    if (classifierResult.item && classifierResult.confidence > 40) {
      const item = classifierResult.item;
      const response = `**${item.item.charAt(0).toUpperCase() + item.item.slice(1)}** is classified as **${item.category}** waste.\n\n## 📋 How to Dispose:\n${item.disposal}\n\n## ♻️ Eco-Tip:\n${item.ecoTip}\n\n${classifierResult.suggestions.length > 0 ? `\n**Related items**: ${classifierResult.suggestions.slice(0, 3).map(s => s.item).join(', ')}` : ''}`;

      return NextResponse.json({
        response,
        type: 'classification',
        item: item,
        category: item.category,
        confidence: classifierResult.confidence,
        relatedItems: classifierResult.suggestions.slice(0, 3),
        language
      });
    }

    // If both fail, use advanced AI's intelligent fallback
    return NextResponse.json({
      response: aiResult.response,
      type: aiResult.type,
      confidence: aiResult.confidence,
      language
    });

  } catch (error) {
    console.error('Chat error:', error);
    return NextResponse.json(
      { error: 'Failed to process message' },
      { status: 500 }
    );
  }
}
