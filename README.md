# EcoSmart AI - Waste Segregation & Recycling Assistant

<div align="center">

![EcoSmart AI](https://img.shields.io/badge/EcoSmart-AI-green?style=for-the-badge)
![UN SDG 12](https://img.shields.io/badge/UN%20SDG-12-blue?style=for-the-badge)
![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge)

**AI-Powered Waste Segregation & Recycling Assistant for Urban Communities**

Built for 1M1B - IBM SkillsBuild AI & Sustainability Virtual Internship

Developer: **Raktim Chandra**

</div>

---

## 🌍 Project Overview

EcoSmart AI is an intelligent waste segregation assistant that helps urban residents correctly identify, segregate, and recycle waste items. Using advanced AI technology and a comprehensive knowledge base, it provides instant guidance on proper waste disposal aligned with **UN SDG 12: Responsible Consumption and Production**.

### 🎯 Key Objectives

- Help users make informed waste disposal decisions
- Promote environmental awareness through eco-tips
- Reduce improper waste segregation in urban communities
- Support sustainable consumption patterns
- Contribute to cleaner, more sustainable cities

---

## ✨ Features

### 🤖 AI-Powered Classification
- Instant waste item recognition from text queries
- Natural language understanding for conversational queries
- 50+ pre-categorized waste items in knowledge base
- Context-aware disposal recommendations

### 💬 Interactive Chat Assistant
- Real-time conversational interface
- Quick question suggestions for new users
- Educational eco-tips with every response
- Friendly, encouraging tone to promote sustainable behavior

### 📚 Comprehensive Categories
- **Biodegradable** - Organic waste and compostable items
- **Recyclable** - Plastic, paper, glass, metal, aluminum
- **E-Waste** - Electronics, batteries, devices
- **Hazardous** - Chemicals, paint, dangerous materials
- **Non-Recyclable** - General waste items
- **Reusable** - Items for donation or repurposing
- **Depends** - Context-dependent disposal

### 🔍 Browse & Explore
- Category-based navigation
- Advanced search functionality
- Detailed item information cards
- Visual category indicators with icons

### 🌱 Sustainability Education
- Environmental impact facts
- Recycling statistics
- Energy-saving tips
- Resource conservation guidance

---

## 🛠️ Tech Stack

### Frontend
- **Next.js 16** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Modern, responsive styling
- **Lucide React** - Beautiful icon library

### AI & Data
- **Custom Classification Engine** - Keyword-based entity extraction
- **JSON Knowledge Base** - 50+ waste items with detailed info
- **RAG Architecture** - Retrieval-Augmented Generation pattern
- **Natural Language Processing** - Query understanding and matching

### Architecture
- **API Routes** - RESTful endpoints for chat, search, classification
- **Server Components** - Optimized performance
- **Client Components** - Interactive UI elements
- **Modular Design** - Reusable components and utilities

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ installed
- npm, yarn, or pnpm package manager

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/RaktimChaandra/ecosmart-ai.git
cd ecosmart-ai
```

2. **Install dependencies**
```bash
npm install
```

3. **Run development server**
```bash
npm run dev
```

4. **Open in browser**
Navigate to [http://localhost:3000](http://localhost:3000)

### Build for Production

```bash
npm run build
npm start
```

---

## 📁 Project Structure

```
ecosmart-ai/
├── app/
│   ├── api/
│   │   ├── chat/          # Conversational AI endpoint
│   │   ├── classify/      # Item classification endpoint
│   │   ├── search/        # Search functionality
│   │   └── categories/    # Category listing
│   ├── chat/              # Chat interface page
│   ├── explore/           # Browse categories page
│   ├── page.tsx           # Landing page
│   ├── layout.tsx         # Root layout
│   └── globals.css        # Global styles
├── components/
│   ├── chat-interface.tsx # Main chat component
│   ├── chat-message.tsx   # Message bubble component
│   ├── category-card.tsx  # Category display card
│   └── stats-card.tsx     # Statistics card
├── lib/
│   ├── waste-classifier.ts # Classification engine
│   ├── ai-prompts.ts       # AI prompt templates
│   └── utils.ts            # Utility functions
├── data/
│   └── waste-knowledge-base.json # 50+ waste items database
└── public/                # Static assets
```

---

## 🎨 User Journey

1. **Landing Page** - Learn about EcoSmart AI and its mission
2. **Chat Assistant** - Ask questions about waste disposal
3. **Get Guidance** - Receive categorization, disposal instructions, and eco-tips
4. **Explore Categories** - Browse waste types and learn more
5. **Take Action** - Apply knowledge to real-world waste disposal

---

## 📊 Sample Interactions

### Example 1: Simple Query
```
User: "Can I recycle plastic bottles?"
Assistant: 
Plastic water bottle is classified as Recyclable waste.

How to dispose:
Remove cap, rinse thoroughly, and place in recycling bin. 
Caps can be recycled separately.

♻️ Eco-Tip:
Recycling one plastic bottle saves enough energy to power 
a laptop for 3 hours. Consider using reusable bottles.
```

### Example 2: Complex Query
```
User: "What do I do with old batteries?"
Assistant:
Battery is classified as Hazardous waste.

How to dispose:
Take to designated e-waste or hazardous waste collection 
center. Never throw in regular trash.

♻️ Eco-Tip:
Batteries contain toxic heavy metals. One battery can 
contaminate 600,000 liters of water if improperly disposed.
```

---

## 🌟 Responsible AI Implementation

### Fairness
- Non-biased recommendations based on verified data
- Inclusive design accessible to all users
- Equal treatment across all waste categories

### Transparency
- Clear data sources (waste management guidelines)
- Honest about AI capabilities and limitations
- User-friendly explanations of disposal methods

### Ethics
- Environmentally responsible recommendations
- No promotion of wasteful consumption
- Educational focus on sustainability

### Privacy
- No user data collection or storage
- Anonymous interactions
- No tracking or analytics on personal waste habits

---

## 🎯 Alignment with UN SDG 12

**SDG 12: Responsible Consumption and Production**

EcoSmart AI directly contributes to:
- **Target 12.5**: Substantially reduce waste generation through prevention, reduction, recycling, and reuse
- **Target 12.8**: Ensure people have relevant information and awareness for sustainable development
- **Target 12.a**: Support developing countries in sustainable consumption and production

### Impact Metrics
- Improved waste segregation accuracy
- Increased recycling rates in urban areas
- Enhanced public awareness of sustainable practices
- Reduced contamination in recycling streams

---

## 🚀 Deployment

### Vercel (Recommended)

1. Push code to GitHub repository
2. Import project in [Vercel](https://vercel.com)
3. Deploy with one click
4. Access your live URL

### Other Platforms
- **Netlify** - Connect GitHub repo and deploy
- **Railway** - Full-stack deployment
- **AWS Amplify** - AWS hosting solution

---

## 📈 Future Enhancements

- [ ] Image recognition for waste items (computer vision)
- [ ] Multi-language support for global accessibility
- [ ] Location-based recycling center finder
- [ ] Gamification with eco-points and achievements
- [ ] Integration with municipal waste management systems
- [ ] Mobile app (React Native/Flutter)
- [ ] Offline mode with PWA support
- [ ] Community sharing and tips
- [ ] Analytics dashboard for impact tracking

---

## 🤝 Contributing

This project was built for the 1M1B - IBM SkillsBuild AI & Sustainability Virtual Internship. Contributions and feedback are welcome!

---

## 📝 License

This project is created for educational purposes as part of the IBM SkillsBuild internship program.

---

## 👨‍💻 Developer

**Raktim Chandra**
- Internship: 1M1B – IBM SkillsBuild AI & Sustainability Virtual Internship
- Project: AI-Powered Waste Segregation & Recycling Assistant
- Focus: Sustainable AI Solutions for Urban Communities

---

## 🙏 Acknowledgments

- **1M1B Foundation** - For the opportunity and guidance
- **IBM SkillsBuild** - For the AI & Sustainability program
- **United Nations** - For SDG framework and sustainability goals
- **Open Source Community** - For amazing tools and libraries

---

<div align="center">

**Built with responsibility for a sustainable future 🌍**

Aligned with UN SDG 12: Responsible Consumption & Production

</div>
