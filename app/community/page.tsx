'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, MessageSquare, ThumbsUp, Send, Loader2, Users } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast, { Toaster } from 'react-hot-toast';
import { LanguageSwitcher } from '@/components/language-switcher';

interface Tip {
  id: string;
  text: string;
  author: string;
  location: string;
  category: string;
  likes: number;
  timestamp: string;
}

export default function CommunityPage() {
  const [tips, setTips] = useState<Tip[]>([]);
  const [newTip, setNewTip] = useState('');
  const [author, setAuthor] = useState('');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState('General');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadTips();
  }, []);

  const loadTips = () => {
    try {
      const stored = localStorage.getItem('community-tips');
      if (stored) {
        const loadedTips = JSON.parse(stored);
        setTips(loadedTips.sort((a: Tip, b: Tip) => 
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        ));
      }
    } catch (error) {
      console.error('Load tips error:', error);
    }
  };

  const handleSubmitTip = async () => {
    if (!newTip.trim() || !author.trim() || !location.trim()) {
      toast.error('Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      const newTipData: Tip = {
        id: Date.now().toString(),
        text: newTip,
        author: author,
        location: location,
        category: category,
        likes: 0,
        timestamp: new Date().toISOString(),
      };

      const updatedTips = [newTipData, ...tips];
      localStorage.setItem('community-tips', JSON.stringify(updatedTips));
      setTips(updatedTips);
      setNewTip('');
      toast.success('Tip shared with the community!', { icon: '🌱' });
    } catch (error) {
      console.error('Submit error:', error);
      toast.error('Failed to share tip. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async (tipId: string) => {
    try {
      const updatedTips = tips.map(tip => 
        tip.id === tipId ? { ...tip, likes: tip.likes + 1 } : tip
      );
      localStorage.setItem('community-tips', JSON.stringify(updatedTips));
      setTips(updatedTips);
      toast.success('Liked!', { icon: '👍' });
    } catch (error) {
      console.error('Like error:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      <Toaster position="top-right" />
      
      <motion.header 
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="border-b dark:border-gray-800 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md px-4 py-3 sticky top-0 z-50"
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
              <Link href="/" className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors">
                <ArrowLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              </Link>
            </motion.div>
            <div className="flex items-center gap-2">
              <motion.div 
                className="w-8 h-8 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg flex items-center justify-center shadow-lg"
                animate={{ rotate: [0, 5, -5, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                <Users className="w-5 h-5 text-white" />
              </motion.div>
              <div>
                <h1 className="font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">Community Tips</h1>
                <p className="text-xs text-gray-500">Share local recycling wisdom</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link href="/chat" className="px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white rounded-lg transition-all shadow-lg text-sm font-medium">
                Ask Assistant
              </Link>
            </motion.div>
          </div>
        </div>
      </motion.header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 p-6 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-2xl border-2 border-purple-100 dark:border-purple-800"
        >
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <MessageSquare className="w-6 h-6 text-purple-600" />
            Share Your Local Tip
          </h2>
          
          <div className="space-y-3">
            <input
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Your name"
              className="w-full px-4 py-2 border-2 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 dark:bg-gray-900 dark:text-white"
            />
            
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Your city/area"
              className="w-full px-4 py-2 border-2 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 dark:bg-gray-900 dark:text-white"
            />

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-4 py-2 border-2 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 dark:bg-gray-900 dark:text-white"
            >
              <option value="General">General</option>
              <option value="Recyclable">Recyclable</option>
              <option value="Biodegradable">Biodegradable</option>
              <option value="E-Waste">E-Waste</option>
              <option value="Hazardous">Hazardous</option>
            </select>

            <textarea
              value={newTip}
              onChange={(e) => setNewTip(e.target.value)}
              placeholder="Share your local recycling tip, waste management advice, or sustainable practice..."
              rows={4}
              className="w-full px-4 py-2 border-2 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 dark:bg-gray-900 dark:text-white resize-none"
            />

            <motion.button
              onClick={handleSubmitTip}
              disabled={loading}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full px-6 py-3 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white rounded-lg font-semibold transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
              {loading ? 'Sharing...' : 'Share Tip'}
            </motion.button>
          </div>
        </motion.div>

        <div className="space-y-4">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">
            Recent Community Tips ({tips.length})
          </h3>

          <AnimatePresence>
            {tips.map((tip, idx) => (
              <motion.div
                key={tip.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: idx * 0.05 }}
                className="p-6 bg-white dark:bg-gray-900 rounded-2xl border-2 border-gray-100 dark:border-gray-800 hover:border-purple-500 dark:hover:border-purple-500 transition-all shadow-sm hover:shadow-md"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">{tip.author}</p>
                    <p className="text-sm text-gray-500">{tip.location} · {tip.category}</p>
                  </div>
                  <motion.button
                    onClick={() => handleLike(tip.id)}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    className="flex items-center gap-1 px-3 py-1 bg-gray-100 dark:bg-gray-800 hover:bg-purple-100 dark:hover:bg-purple-900/30 rounded-full transition-all"
                  >
                    <ThumbsUp className="w-4 h-4" />
                    <span className="text-sm font-semibold">{tip.likes}</span>
                  </motion.button>
                </div>
                
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{tip.text}</p>
                
                <p className="text-xs text-gray-400 mt-3">
                  {new Date(tip.timestamp).toLocaleDateString()}
                </p>
              </motion.div>
            ))}
          </AnimatePresence>

          {tips.length === 0 && (
            <div className="text-center py-12">
              <MessageSquare className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p className="text-gray-500">No community tips yet. Be the first to share!</p>
            </div>
          )}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl border-2 border-yellow-200 dark:border-yellow-800"
        >
          <p className="text-sm text-yellow-800 dark:text-yellow-200">
            💡 <strong>Tip:</strong> Share location-specific recycling information, local waste collection schedules, or creative reuse ideas to help your community!
          </p>
        </motion.div>
      </main>
    </div>
  );
}
