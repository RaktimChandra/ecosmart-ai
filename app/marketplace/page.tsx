'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Package, Plus, Search, Filter, Heart, MessageCircle, MapPin, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';

interface MarketplaceItem {
  id: string;
  title: string;
  description: string;
  category: string;
  condition: 'like-new' | 'good' | 'fair';
  images: string[];
  location: string;
  postedBy: string;
  postedAt: Date;
  isFree: boolean;
  saved: boolean;
}

const CATEGORIES = ['All', 'Electronics', 'Furniture', 'Clothing', 'Books', 'Toys', 'Appliances', 'Other'];
const CONDITIONS = ['like-new', 'good', 'fair'];

export default function WasteSwapMarketplace() {
  const [items, setItems] = useState<MarketplaceItem[]>([
    {
      id: '1',
      title: 'Working Laptop - Dell Inspiron',
      description: 'Laptop in good condition, upgraded to new one. Perfect for students or light work.',
      category: 'Electronics',
      condition: 'good',
      images: ['https://via.placeholder.com/300x200?text=Dell+Laptop'],
      location: 'Downtown',
      postedBy: 'John D.',
      postedAt: new Date(Date.now() - 86400000 * 2),
      isFree: true,
      saved: false
    },
    {
      id: '2',
      title: 'Wooden Bookshelf',
      description: 'Solid wood bookshelf, moving out soon. Great for home library.',
      category: 'Furniture',
      condition: 'like-new',
      images: ['https://via.placeholder.com/300x200?text=Bookshelf'],
      location: 'Suburbs',
      postedBy: 'Sarah M.',
      postedAt: new Date(Date.now() - 86400000),
      isFree: true,
      saved: false
    }
  ]);
  
  const [showAddForm, setShowAddForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [newItem, setNewItem] = useState({
    title: '',
    description: '',
    category: 'Electronics',
    condition: 'good' as const,
    location: ''
  });

  const filteredItems = items.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const toggleSave = (id: string) => {
    setItems(prev => prev.map(item => 
      item.id === id ? { ...item, saved: !item.saved } : item
    ));
    const item = items.find(i => i.id === id);
    toast.success(item?.saved ? 'Removed from saved' : 'Saved item!');
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newItem.title || !newItem.description || !newItem.location) {
      toast.error('Please fill all fields');
      return;
    }

    const item: MarketplaceItem = {
      id: Date.now().toString(),
      ...newItem,
      images: ['https://via.placeholder.com/300x200?text=New+Item'],
      postedBy: 'You',
      postedAt: new Date(),
      isFree: true,
      saved: false
    };

    setItems(prev => [item, ...prev]);
    setShowAddForm(false);
    setNewItem({ title: '', description: '', category: 'Electronics', condition: 'good', location: '' });
    toast.success('Item listed successfully!');
  };

  const getConditionColor = (condition: string) => {
    switch (condition) {
      case 'like-new': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
      case 'good': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
      case 'fair': return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400';
      default: return 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400';
    }
  };

  const getTimeAgo = (date: Date) => {
    const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
              Waste Swap Marketplace
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Give items a second life - one person's waste is another's treasure! 
            </p>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowAddForm(!showAddForm)}
            className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            List Item
          </motion.button>
        </div>

        {showAddForm && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-xl mb-6"
          >
            <h2 className="text-2xl font-bold mb-4">List a Free Item</h2>
            <form onSubmit={handleAddItem} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-2">Title *</label>
                  <input
                    type="text"
                    value={newItem.title}
                    onChange={(e) => setNewItem({...newItem, title: e.target.value})}
                    placeholder="e.g., Working Laptop"
                    className="w-full px-4 py-3 bg-gray-100 dark:bg-gray-800 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">Location *</label>
                  <input
                    type="text"
                    value={newItem.location}
                    onChange={(e) => setNewItem({...newItem, location: e.target.value})}
                    placeholder="e.g., Downtown"
                    className="w-full px-4 py-3 bg-gray-100 dark:bg-gray-800 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-2">Category *</label>
                  <select
                    value={newItem.category}
                    onChange={(e) => setNewItem({...newItem, category: e.target.value})}
                    className="w-full px-4 py-3 bg-gray-100 dark:bg-gray-800 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none"
                  >
                    {CATEGORIES.filter(c => c !== 'All').map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">Condition *</label>
                  <select
                    value={newItem.condition}
                    onChange={(e) => setNewItem({...newItem, condition: e.target.value as any})}
                    className="w-full px-4 py-3 bg-gray-100 dark:bg-gray-800 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none"
                  >
                    {CONDITIONS.map(cond => (
                      <option key={cond} value={cond}>{cond}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">Description *</label>
                <textarea
                  value={newItem.description}
                  onChange={(e) => setNewItem({...newItem, description: e.target.value})}
                  placeholder="Describe the item's condition and any details..."
                  rows={3}
                  className="w-full px-4 py-3 bg-gray-100 dark:bg-gray-800 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none resize-none"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
                >
                  List Item
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-6 py-3 bg-gray-200 dark:bg-gray-800 rounded-xl font-semibold hover:bg-gray-300 dark:hover:bg-gray-700 transition-all"
                >
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        )}

        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search items..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-900 rounded-xl shadow-md focus:ring-2 focus:ring-purple-500 outline-none"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto">
            {CATEGORIES.map(category => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-xl font-medium whitespace-nowrap transition-all ${
                  selectedCategory === category
                    ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg'
                    : 'bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl transition-all group"
            >
              <div className="relative h-48 bg-gray-200 dark:bg-gray-800">
                <img src={item.images[0]} alt={item.title} className="w-full h-full object-cover" />
                <div className="absolute top-3 right-3 flex gap-2">
                  <span className="px-3 py-1 bg-green-500 text-white text-xs font-bold rounded-full shadow-lg">
                    FREE
                  </span>
                  <button
                    onClick={() => toggleSave(item.id)}
                    className={`p-2 rounded-full shadow-lg transition-all ${
                      item.saved ? 'bg-red-500 text-white' : 'bg-white text-gray-700'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${item.saved ? 'fill-current' : ''}`} />
                  </button>
                </div>
                <span className={`absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-semibold ${getConditionColor(item.condition)}`}>
                  {item.condition}
                </span>
              </div>
              
              <div className="p-4">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                  {item.title}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
                  {item.description}
                </p>
                
                <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {item.location}
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {getTimeAgo(item.postedAt)}
                  </div>
                </div>

                <div className="flex gap-2">
                  <button className="flex-1 px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl text-sm font-semibold hover:shadow-lg transition-all flex items-center justify-center gap-1">
                    <MessageCircle className="w-4 h-4" />
                    Contact
                  </button>
                </div>
                
                <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-800 text-xs text-gray-500">
                  Posted by <span className="font-semibold">{item.postedBy}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {filteredItems.length === 0 && (
          <div className="text-center py-12">
            <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400 text-lg">No items found</p>
            <p className="text-sm text-gray-500 mt-1">Try adjusting your search or filters</p>
          </div>
        )}
      </div>
    </div>
  );
}
