import wasteData from '@/data/waste-knowledge-base.json';

interface WasteItem {
  item: string;
  category: string;
  disposal: string;
  ecoTip: string;
  keywords: string[];
}

export class AdvancedWasteAI {
  private knowledgeBase: WasteItem[];
  private categoryRules: Map<string, string[]>;

  constructor() {
    this.knowledgeBase = wasteData as WasteItem[];
    this.categoryRules = new Map();
    this.initializeKnowledge();
  }

  private initializeKnowledge() {
    // Category-based rules for intelligent classification
    this.categoryRules.set('plastic', [
      'bottle', 'container', 'bag', 'wrapper', 'packaging', 'cup', 'lid',
      'straw', 'cutlery', 'toys', 'cd', 'dvd', 'hanger', 'pen'
    ]);
    this.categoryRules.set('paper', [
      'newspaper', 'magazine', 'cardboard', 'box', 'envelope', 'notebook',
      'book', 'receipt', 'tissue', 'napkin', 'paper towel'
    ]);
    this.categoryRules.set('metal', [
      'can', 'aluminum', 'tin', 'foil', 'wire', 'nail', 'screw', 'tool'
    ]);
    this.categoryRules.set('glass', [
      'bottle', 'jar', 'window', 'mirror', 'bulb', 'cup', 'vase'
    ]);
    this.categoryRules.set('organic', [
      'food', 'peel', 'fruit', 'vegetable', 'meat', 'bones', 'eggshell',
      'coffee', 'tea', 'plant', 'leaves', 'grass', 'flowers'
    ]);
    this.categoryRules.set('electronic', [
      'phone', 'computer', 'laptop', 'tablet', 'tv', 'monitor', 'keyboard',
      'mouse', 'cable', 'charger', 'battery', 'remote', 'camera'
    ]);
    this.categoryRules.set('hazardous', [
      'battery', 'paint', 'chemical', 'pesticide', 'cleaner', 'oil',
      'gasoline', 'medicine', 'thermometer', 'fluorescent'
    ]);
    this.categoryRules.set('textile', [
      'clothes', 'fabric', 'shirt', 'pants', 'shoes', 'bag', 'towel',
      'blanket', 'curtain', 'carpet'
    ]);
  }

  public processQuery(query: string): {
    response: string;
    type: string;
    category?: string;
    confidence: number;
  } {
    const lowerQuery = query.toLowerCase().trim();

    // Greeting detection
    if (this.isGreeting(lowerQuery)) {
      return {
        response: "Hello! 👋 I'm EcoSmart AI, your intelligent waste management assistant. I can help you with:\n\n🗑️ Proper disposal methods for any item\n♻️ Recycling guidelines and tips\n🌱 Composting advice\n📍 Environmental impact information\n🔍 Waste sorting queries\n\nJust ask me about any item, like 'How do I dispose of old clothes?' or 'Is this recyclable?'",
        type: 'greeting',
        confidence: 100
      };
    }

    // Specific category queries detection
    if (lowerQuery.includes('most hazardous') || lowerQuery.includes('most dangerous') || 
        lowerQuery.includes('dangerous waste') || lowerQuery === 'hazardous waste') {
      return {
        response: this.generateCategorySpecificResponse('hazardous'),
        type: 'category_specific',
        category: 'hazardous',
        confidence: 100
      };
    }

    if (lowerQuery.includes('most common') || lowerQuery.includes('common waste')) {
      return {
        response: this.generateCategorySpecificResponse('organic'),
        type: 'category_specific',
        category: 'organic',
        confidence: 100
      };
    }

    // Categories/types listing detection
    if (lowerQuery.includes('types of waste') || 
        lowerQuery.includes('categories of waste') ||
        lowerQuery.includes('what categories') ||
        lowerQuery.includes('waste categories') ||
        lowerQuery.includes('kinds of waste') ||
        lowerQuery === 'categories') {
      return {
        response: "There are several main categories of waste:\n\n♻️ **Recyclable Waste**\n• Plastics (#1-7), paper, cardboard, glass, metal cans\n• Must be clean and dry\n\n🌱 **Organic/Biodegradable**\n• Food scraps, fruit/vegetable peels, yard waste\n• Can be composted or placed in organic bins\n\n🔌 **E-Waste (Electronic)**\n• Phones, computers, batteries, cables, appliances\n• Requires special recycling facilities\n\n☢️ **Hazardous Waste**\n• Chemicals, paint, batteries, medications, pesticides\n• Must go to designated collection centers\n\n👕 **Textiles**\n• Clothing, shoes, fabric, towels\n• Can be donated, repurposed, or textile-recycled\n\n🗑️ **General/Non-Recyclable Waste**\n• Mixed materials, contaminated items\n• Last resort - goes to landfill\n\n💬 **Ask me about any specific item** and I'll tell you exactly how to dispose of it!",
        type: 'categories',
        confidence: 100
      };
    }

    // Help/capabilities detection
    if (lowerQuery.includes('help') || lowerQuery.includes('what can you do') || lowerQuery.includes('how do you work')) {
      return {
        response: `I'm an advanced AI trained on waste management and environmental sustainability. I can help you with:

✅ **Disposal Guidance**: Tell me any item, and I'll explain how to dispose of it properly
✅ **Recycling Info**: Learn what's recyclable and what isn't
✅ **Composting Tips**: Understand what can be composted
✅ **E-Waste Management**: Handle electronic waste safely
✅ **Hazardous Materials**: Dispose of dangerous items correctly
✅ **Environmental Impact**: Learn how your choices affect the planet
✅ **Alternative Solutions**: Discover reuse and upcycling options

💬 **Try asking more specifically, like:**
• "How do I dispose of plastic bottles?"
• "Can I recycle cardboard boxes?"
• "Where do I throw away old batteries?"
• "What are the types of waste?"

I'm here to help with any waste management questions!`,
        type: 'help',
        confidence: 100
      };
    }

    // Analyze the query and determine category
    const analysis = this.analyzeQuery(lowerQuery);

    if (analysis.category) {
      return {
        response: this.generateDetailedResponse(analysis.item, analysis.category, lowerQuery),
        type: 'classification',
        category: analysis.category,
        confidence: analysis.confidence
      };
    }

    // Fallback for unrecognized queries
    return {
      response: this.generateIntelligentFallback(lowerQuery),
      type: 'general',
      confidence: 50
    };
  }

  private isGreeting(query: string): boolean {
    const greetings = ['hi', 'hello', 'hey', 'greetings', 'good morning', 'good afternoon', 'good evening'];
    return greetings.some(g => query === g || query.startsWith(g + ' ') || query.startsWith(g + ','));
  }

  private analyzeQuery(query: string): {
    item: string;
    category: string | null;
    confidence: number;
  } {
    let bestCategory: string | null = null;
    let bestConfidence = 0;
    let itemName = query;

    // Extract the actual item from question patterns
    const patterns = [
      /(?:how (?:do|can) i (?:dispose|throw away|get rid of|recycle)?)\s+(?:of\s+)?(?:a\s+|an\s+|my\s+|the\s+)?(.+)/i,
      /(?:where (?:do|can) i (?:dispose|throw|put|recycle)?)\s+(?:of\s+)?(?:a\s+|an\s+|my\s+|the\s+)?(.+)/i,
      /(?:what (?:do|should) i do with)\s+(?:a\s+|an\s+|my\s+|the\s+)?(.+)/i,
      /(?:can i recycle)\s+(?:a\s+|an\s+|my\s+|the\s+)?(.+)/i,
      /(?:is|are)\s+(?:a\s+|an\s+|the\s+)?(.+?)\s+recyclable/i,
      /(?:dispose(?:d)?|trash|throw away|recycle)\s+(?:of\s+)?(?:a\s+|an\s+|my\s+|the\s+)?(.+)/i
    ];

    for (const pattern of patterns) {
      const match = query.match(pattern);
      if (match && match[1]) {
        itemName = match[1].trim();
        break;
      }
    }

    // Remove question marks and clean up
    itemName = itemName.replace(/\?/g, '').trim();

    // Check each category for matches
    for (const [category, keywords] of this.categoryRules.entries()) {
      for (const keyword of keywords) {
        if (itemName.includes(keyword) || keyword.includes(itemName)) {
          const confidence = itemName === keyword ? 100 : 80;
          if (confidence > bestConfidence) {
            bestConfidence = confidence;
            bestCategory = category;
          }
        }
      }
    }

    // Check for compound materials
    if (itemName.includes('plastic') || itemName.includes('polymer')) {
      bestCategory = 'plastic';
      bestConfidence = Math.max(bestConfidence, 85);
    } else if (itemName.includes('paper') || itemName.includes('cardboard')) {
      bestCategory = 'paper';
      bestConfidence = Math.max(bestConfidence, 85);
    } else if (itemName.includes('metal') || itemName.includes('aluminum') || itemName.includes('steel')) {
      bestCategory = 'metal';
      bestConfidence = Math.max(bestConfidence, 85);
    } else if (itemName.includes('glass')) {
      bestCategory = 'glass';
      bestConfidence = Math.max(bestConfidence, 85);
    } else if (itemName.includes('electronic') || itemName.includes('digital') || itemName.includes('device')) {
      bestCategory = 'electronic';
      bestConfidence = Math.max(bestConfidence, 85);
    }

    return { item: itemName, category: bestCategory, confidence: bestConfidence };
  }

  private generateDetailedResponse(item: string, category: string, originalQuery: string): string {
    const responses: Record<string, {
      categoryName: string;
      disposal: string;
      tips: string[];
      impact: string;
    }> = {
      plastic: {
        categoryName: 'Recyclable Plastic',
        disposal: '1. **Rinse** the item to remove any food residue\n2. **Check** the recycling symbol (look for #1-7)\n3. **Remove** caps and labels if possible\n4. **Place** in the recycling bin\n\n⚠️ **Note**: Plastic bags should go to store drop-off locations, not curbside recycling.',
        tips: [
          'Reduce plastic use by choosing reusable alternatives',
          'Recycling one plastic bottle saves enough energy to power a laptop for 3 hours',
          'Only 9% of all plastic ever made has been recycled'
        ],
        impact: 'Properly recycling plastic prevents ocean pollution and reduces the need for new plastic production, saving petroleum and energy.'
      },
      paper: {
        categoryName: 'Recyclable Paper',
        disposal: '1. **Ensure** the paper is clean and dry\n2. **Remove** any plastic windows or metal fasteners\n3. **Flatten** boxes to save space\n4. **Place** in the paper recycling bin\n\n⚠️ **Note**: Greasy or wet paper should go to compost or trash.',
        tips: [
          'Recycling one ton of paper saves 17 trees',
          'Paper can be recycled 5-7 times before fibers become too short',
          'Cardboard boxes can be broken down and reused before recycling'
        ],
        impact: 'Recycling paper reduces deforestation, saves water (7,000 gallons per ton), and conserves energy.'
      },
      metal: {
        categoryName: 'Recyclable Metal',
        disposal: '1. **Rinse** to remove any contents\n2. **Check** if it\'s aluminum or steel (magnet test: magnets stick to steel)\n3. **Crush** cans to save space (check local guidelines)\n4. **Place** in the metal recycling bin\n\n✨ Aluminum and steel are infinitely recyclable!',
        tips: [
          'Recycling aluminum saves 95% of the energy needed to make new aluminum',
          'Recycling one can saves enough energy to run a TV for 3 hours',
          'Steel is the most recycled material in the world'
        ],
        impact: 'Metal recycling prevents mining operations, conserves natural resources, and significantly reduces energy consumption.'
      },
      glass: {
        categoryName: 'Recyclable Glass',
        disposal: '1. **Rinse** the glass container\n2. **Remove** metal lids and caps\n3. **Separate** by color if required locally (clear, green, amber)\n4. **Place** in glass recycling bin\n\n⚠️ **Broken glass**: Wrap securely and dispose in general waste, not recycling.',
        tips: [
          'Glass can be recycled endlessly without loss of quality',
          'Recycling glass saves 30% of energy vs. making new glass',
          'Glass takes over 1 million years to decompose in landfills'
        ],
        impact: 'Recycling glass reduces CO2 emissions, conserves raw materials like sand, and saves significant energy.'
      },
      organic: {
        categoryName: 'Biodegradable/Compostable',
        disposal: '1. **Separate** organic waste from other materials\n2. **Compost** at home if possible (highly recommended)\n3. **Or place** in organic/green waste bin\n4. **Never mix** with recyclables\n\n🌱 Composting is the best option for organic waste!',
        tips: [
          'Composting reduces methane emissions from landfills by 25x',
          'Compost enriches soil and reduces need for chemical fertilizers',
          'Food waste makes up 30-40% of household waste'
        ],
        impact: 'Composting organic waste prevents methane emissions (a greenhouse gas 25x more potent than CO2) and creates valuable soil amendments.'
      },
      electronic: {
        categoryName: 'Electronic Waste (E-Waste)',
        disposal: '1. **Remove** all personal data (factory reset devices)\n2. **Locate** a certified e-waste recycling center\n3. **Check** for manufacturer take-back programs\n4. **Never** throw in regular trash\n\n📱 Many retailers offer free e-waste recycling!',
        tips: [
          'E-waste contains valuable materials: 1 million phones = 35,000 lbs of copper + 75 lbs of gold',
          'Only 17% of e-waste is properly recycled globally',
          'Consider donating working electronics to extend their life'
        ],
        impact: 'Proper e-waste disposal prevents toxic materials (lead, mercury) from contaminating soil and water, and recovers valuable materials.'
      },
      hazardous: {
        categoryName: 'Hazardous Waste',
        disposal: '1. **Keep** in original containers with labels\n2. **Never** mix different chemicals\n3. **Take** to designated hazardous waste collection facility\n4. **Never** pour down drains or throw in regular trash\n\n☢️ This is dangerous waste - handle with care!',
        tips: [
          'One battery can contaminate 600,000 liters of water',
          'Many communities have hazardous waste collection days',
          'Use up products completely before disposing to minimize waste'
        ],
        impact: 'Proper hazardous waste disposal prevents groundwater contamination, protects wildlife, and ensures public health safety.'
      },
      textile: {
        categoryName: 'Textile/Fabric',
        disposal: '1. **Donate** items in good condition to charity\n2. **Repurpose** damaged items (cleaning rags, crafts)\n3. **Textile recycling** bins for unusable items\n4. **Shoes** can often be recycled at specialty locations\n\n👕 Fashion is the 2nd largest polluter - reuse when possible!',
        tips: [
          '85% of textiles end up in landfills, taking 200+ years to decompose',
          'Donating one bag of clothes saves 2,100 gallons of water',
          'Many brands now have take-back programs for old clothing'
        ],
        impact: 'Textile recycling reduces water consumption, prevents pollution from dyes, and decreases landfill waste.'
      }
    };

    const response = responses[category];
    if (!response) {
      return this.generateIntelligentFallback(originalQuery);
    }

    const randomTip = response.tips[Math.floor(Math.random() * response.tips.length)];

    return `**${item.charAt(0).toUpperCase() + item.slice(1)}** is classified as **${response.categoryName}**.\n\n## 📋 How to Dispose:\n${response.disposal}\n\n## 💡 Eco-Tip:\n${randomTip}\n\n## 🌍 Environmental Impact:\n${response.impact}`;
  }

  private generateCategorySpecificResponse(categoryType: string): string {
    const categoryMap: Record<string, string> = {
      'hazardous': 'Hazardous',
      'organic': 'Biodegradable',
      'electronic': 'E-Waste',
      'recyclable': 'Recyclable',
    };

    const targetCategory = categoryMap[categoryType];
    const categoryItems = this.knowledgeBase.filter(item => 
      item.category.toLowerCase().includes(categoryType) || 
      item.category === targetCategory
    );

    if (categoryItems.length === 0) {
      return this.generateIntelligentFallback('');
    }

    const response = responses[categoryType];
    if (!response) {
      return this.generateIntelligentFallback('');
    }

    // Get specific examples from knowledge base
    const examples = categoryItems.slice(0, 8).map(item => 
      `• **${item.item}**: ${item.disposal.split('.')[0]}`
    ).join('\n');

    const randomTip = response.tips[Math.floor(Math.random() * response.tips.length)];

    return `**${response.categoryName}** - The most critical waste category requiring special handling.\n\n## 📋 How to Dispose:\n${response.disposal}\n\n## 🎯 Specific Examples:\n${examples}\n\n## 💡 Eco-Tip:\n${randomTip}\n\n## 🌍 Environmental Impact:\n${response.impact}\n\n💬 **Ask me about any specific item for detailed disposal instructions!**`;
  }

  private generateIntelligentFallback(query: string): string {
    return `I understand you're asking about waste disposal. While I don't have specific information about that exact item in my current context, here's what I can help with:\n\n## General Waste Guidelines:\n\n**♻️ Recyclables**: Clean plastic (#1-7), paper, cardboard, glass, metal cans\n→ Rinse, dry, and place in recycling bin\n\n**🌱 Organics**: Food scraps, yard waste, plant matter\n→ Compost or organic waste bin\n\n**🔌 Electronics**: Phones, computers, batteries, cables\n→ E-waste recycling center or retailer take-back\n\n**☢️ Hazardous**: Chemicals, paint, batteries, medications\n→ Hazardous waste collection facility\n\n**👕 Textiles**: Clothes, shoes, fabric\n→ Donate, repurpose, or textile recycling\n\n**🗑️ General Waste**: Items that can't be recycled\n→ Regular trash bin (last resort)\n\n💬 **Try asking more specifically, like:**\n• "How do I dispose of plastic bottles?"\n• "Can I recycle cardboard boxes?"\n• "Where do I throw away old batteries?"\n\nI'm here to help with any waste management questions!`;
  }
}

const responses: Record<string, {
  categoryName: string;
  disposal: string;
  tips: string[];
  impact: string;
}> = {
  hazardous: {
    categoryName: 'Hazardous Waste',
    disposal: '1. **Keep** in original containers with labels\n2. **Never** mix different chemicals\n3. **Take** to designated hazardous waste collection facility\n4. **Never** pour down drains or throw in regular trash\n\n☢️ This is dangerous waste - handle with extreme care!',
    tips: [
      'One battery can contaminate 600,000 liters of water',
      'Many communities have hazardous waste collection days',
      'Use up products completely before disposing to minimize waste',
      'Motor oil can be recycled at auto shops - never pour down drains',
      'Old medications should go to pharmacy take-back programs'
    ],
    impact: 'Proper hazardous waste disposal prevents groundwater contamination, protects wildlife, and ensures public health safety. Improper disposal can cause soil contamination lasting decades.'
  },
  organic: {
    categoryName: 'Organic/Biodegradable Waste',
    disposal: '1. **Separate** organic waste from other materials\n2. **Compost** at home if possible (highly recommended)\n3. **Or place** in organic/green waste bin\n4. **Never mix** with recyclables\n\n🌱 Composting is the best option for organic waste!',
    tips: [
      'Food waste makes up 30-40% of household waste',
      'Composting reduces methane emissions from landfills by 25x',
      'Compost enriches soil and reduces need for chemical fertilizers',
      'Even meat and dairy can be composted in proper systems',
      'Yard waste and food scraps create valuable soil in 3-6 months'
    ],
    impact: 'Composting organic waste prevents methane emissions (a greenhouse gas 25x more potent than CO2) and creates valuable soil amendments. Food waste is the most common waste globally.'
  },
  electronic: {
    categoryName: 'Electronic Waste (E-Waste)',
    disposal: '1. **Remove** all personal data (factory reset devices)\n2. **Locate** a certified e-waste recycling center\n3. **Check** for manufacturer take-back programs\n4. **Never** throw in regular trash\n\n📱 Many retailers offer free e-waste recycling!',
    tips: [
      'E-waste contains valuable materials: 1 million phones = 35,000 lbs of copper + 75 lbs of gold',
      'Only 17% of e-waste is properly recycled globally',
      'Consider donating working electronics to extend their life',
      'Batteries in e-waste are highly toxic - always remove first',
      'E-waste is the fastest growing waste stream worldwide'
    ],
    impact: 'Proper e-waste disposal prevents toxic materials (lead, mercury, cadmium) from contaminating soil and water, and recovers valuable rare earth materials.'
  },
  recyclable: {
    categoryName: 'Recyclable Waste',
    disposal: '1. **Rinse** items to remove food residue\n2. **Check** recycling symbols (#1-7 for plastics)\n3. **Remove** caps and labels when possible\n4. **Flatten** boxes to save space\n5. **Place** in appropriate recycling bin\n\n♻️ Clean, dry materials recycle best!',
    tips: [
      'Recycling one aluminum can saves enough energy to run a TV for 3 hours',
      'Recycling one ton of paper saves 17 trees',
      'Glass can be recycled endlessly without quality loss',
      'Contaminated recyclables can ruin entire batches',
      'Recycling plastic bottles saves enough energy to power a laptop for 3 hours'
    ],
    impact: 'Recycling conserves natural resources, saves energy (95% for aluminum, 60% for steel), reduces greenhouse gases, and prevents landfill overflow.'
  }
};
