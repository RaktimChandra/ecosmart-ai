'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, Leaf, Search, Trash2, Recycle, Zap, AlertTriangle, Package, RotateCcw, HelpCircle, Sparkles, Filter } from 'lucide-react';
import { CategoryCard } from '@/components/category-card';
import { WasteItem } from '@/lib/waste-classifier';
import { motion, AnimatePresence } from 'framer-motion';
import toast, { Toaster } from 'react-hot-toast';
import { LanguageSwitcher } from '@/components/language-switcher';

const categoryIcons: Record<string, any> = {
  'Biodegradable': Leaf,
  'Recyclable': Recycle,
  'E-Waste': Zap,
  'Hazardous': AlertTriangle,
  'Non-Recyclable': Trash2,
  'Reusable': RotateCcw,
  'Depends': HelpCircle,
};

const categoryColors: Record<string, string> = {
  'Biodegradable': 'border-green-500 hover:border-green-600',
  'Recyclable': 'border-blue-500 hover:border-blue-600',
  'E-Waste': 'border-purple-500 hover:border-purple-600',
  'Hazardous': 'border-red-500 hover:border-red-600',
  'Non-Recyclable': 'border-gray-500 hover:border-gray-600',
  'Reusable': 'border-yellow-500 hover:border-yellow-600',
  'Depends': 'border-orange-500 hover:border-orange-600',
};

export default function ExplorePage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [items, setItems] = useState<WasteItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    if (selectedCategory) {
      fetchItems(selectedCategory);
    }
  }, [selectedCategory]);

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/categories');
      const data = await response.json();
      setCategories(data.categories);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchItems = async (category: string) => {
    try {
      const response = await fetch(`/api/search?category=${encodeURIComponent(category)}`);
      const data = await response.json();
      setItems(data.items);
    } catch (error) {
      console.error('Failed to fetch items:', error);
    }
  };

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (query.trim()) {
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        const data = await response.json();
        setItems(data.items);
        setSelectedCategory(null);
      } catch (error) {
        console.error('Search failed:', error);
      }
    } else {
      setItems([]);
      setSelectedCategory(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 relative overflow-hidden">
      <Toaster position="top-right" />
      <div className="absolute inset-0 bg-grid-pattern opacity-[0.02] dark:opacity-[0.05]"></div>
      <motion.div 
        className="absolute top-0 right-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl"
        animate={{ scale: [1, 1.2, 1], x: [0, 30, 0] }}
        transition={{ duration: 10, repeat: Infinity }}
      />
      <motion.header 
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="border-b dark:border-gray-800 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md px-4 py-3 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
              <Link 
                href="/"
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              </Link>
            </motion.div>
            <div className="flex items-center gap-2">
              <motion.div 
                className="w-8 h-8 bg-gradient-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center shadow-lg"
                animate={{ rotate: [0, 5, -5, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                <Package className="w-5 h-5 text-white" />
              </motion.div>
              <div>
                <h1 className="font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">Explore Waste Categories</h1>
                <p className="text-xs text-gray-500 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  Browse our comprehensive database
                </p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link 
                href="/chat"
                className="px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white rounded-lg transition-all shadow-lg text-sm font-medium"
              >
                Ask Assistant
              </Link>
            </motion.div>
          </div>
        </div>
      </motion.header>

      <main className="max-w-7xl mx-auto px-4 py-8 relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <div className="relative max-w-2xl mx-auto">
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-green-500" />
            </motion.div>
            <input
              type="text"
              placeholder="Search for any waste item..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-4 border-2 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 dark:bg-gray-900 dark:text-white text-lg transition-all shadow-lg focus:shadow-xl"
            />
            <AnimatePresence>
              {searchQuery && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="absolute right-4 top-1/2 -translate-y-1/2"
                >
                  <Filter className="w-5 h-5 text-green-500" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {!selectedCategory && !searchQuery && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <motion.h2 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-3xl font-bold mb-6 bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent"
            >
              Waste Categories
            </motion.h2>
            {loading ? (
              <div className="text-center py-12">
                <motion.div 
                  className="inline-block w-12 h-12 border-4 border-green-500 border-t-transparent rounded-full"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                />
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {categories.map((category, index) => (
                  <motion.div
                    key={category.name}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: index * 0.1 }}
                  >
                    <CategoryCard
                      name={category.name}
                      description={category.description}
                      icon={categoryIcons[category.name] || Package}
                      color={categoryColors[category.name] || 'border-gray-500'}
                      count={category.count}
                      onClick={() => {
                        setSelectedCategory(category.name);
                        toast.success(`Viewing ${category.name} items`, { icon: '📦' });
                      }}
                    />
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        <AnimatePresence mode="wait">
          {(selectedCategory || searchQuery) && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
            >
              <div className="flex items-center justify-between mb-6">
                <motion.h2 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent"
                >
                  {selectedCategory ? `${selectedCategory} Items` : `Search Results`}
                </motion.h2>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    setSelectedCategory(null);
                    setSearchQuery('');
                    setItems([]);
                  }}
                  className="px-4 py-2 text-green-600 hover:text-white hover:bg-green-600 border-2 border-green-600 rounded-lg font-medium transition-all"
                >
                  Clear
                </motion.button>
              </div>

              {items.length === 0 ? (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-12"
                >
                  <Package className="w-16 h-16 mx-auto mb-4 text-gray-300 dark:text-gray-700" />
                  <p className="text-gray-500 text-lg">No items found.</p>
                </motion.div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {items.map((item, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      whileHover={{ scale: 1.02, y: -5 }}
                      className="p-6 bg-white dark:bg-gray-900 rounded-2xl border-2 dark:border-gray-800 hover:border-green-500 dark:hover:border-green-500 transition-all shadow-lg hover:shadow-2xl cursor-pointer group"
                    >
                      <div className="flex items-start gap-3">
                        <motion.div 
                          className={`p-3 rounded-xl shadow-md ${categoryColors[item.category]?.replace('border', 'bg').replace('hover:', '') || 'bg-gray-500'}`}
                          whileHover={{ rotate: 360, scale: 1.1 }}
                          transition={{ duration: 0.5 }}
                        >
                          {(() => {
                            const Icon = categoryIcons[item.category] || Package;
                            return <Icon className="w-6 h-6 text-white" />;
                          })()}
                        </motion.div>
                        <div className="flex-1">
                          <h3 className="font-bold text-xl mb-1 text-gray-900 dark:text-white capitalize group-hover:text-green-600 dark:group-hover:text-green-400 transition-colors">{item.item}</h3>
                          <p className="text-sm text-green-600 dark:text-green-400 font-semibold mb-3 flex items-center gap-1">
                            <span className="inline-block w-2 h-2 bg-green-500 rounded-full"></span>
                            {item.category}
                          </p>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 leading-relaxed">{item.disposal}</p>
                          <motion.div 
                            className="p-3 bg-gradient-to-r from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 rounded-xl border-2 border-green-200 dark:border-green-800 shadow-sm"
                            whileHover={{ scale: 1.02 }}
                          >
                            <p className="text-xs text-green-700 dark:text-green-300 leading-relaxed">
                              <strong className="flex items-center gap-1">
                                <motion.span 
                                  animate={{ rotate: [0, 360] }}
                                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                                >
                                  ♻️
                                </motion.span>
                                Eco-Tip:
                              </strong> {item.ecoTip}
                            </p>
                          </motion.div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
