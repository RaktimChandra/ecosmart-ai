'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, TrendingUp, Leaf, BarChart3, Award, Calendar, Droplet, Wind } from 'lucide-react';
import { motion } from 'framer-motion';
import { LanguageSwitcher } from '@/components/language-switcher';
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { AnalyticsStore } from '@/lib/analytics-store';

const COLORS = ['#22c55e', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444', '#06b6d4', '#ec4899'];

export default function AnalyticsPage() {
  const [stats, setStats] = useState(AnalyticsStore.getAnalytics());
  const [dailyTrend, setDailyTrend] = useState(AnalyticsStore.getDailyTrend(7));
  const [categoryDist, setCategoryDist] = useState(AnalyticsStore.getCategoryDistribution());

  useEffect(() => {
    const interval = setInterval(() => {
      setStats(AnalyticsStore.getAnalytics());
      setDailyTrend(AnalyticsStore.getDailyTrend(7));
      setCategoryDist(AnalyticsStore.getCategoryDistribution());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const daysSinceStart = Math.max(1, Math.floor((new Date().getTime() - new Date(stats.firstUsed).getTime()) / (1000 * 60 * 60 * 24)));

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 relative overflow-hidden">
      <div className="absolute inset-0 bg-grid-pattern opacity-[0.02] dark:opacity-[0.05]"></div>
      <motion.div 
        className="absolute top-0 right-1/3 w-96 h-96 bg-green-500/5 rounded-full blur-3xl"
        animate={{ scale: [1, 1.2, 1], x: [0, 50, 0] }}
        transition={{ duration: 10, repeat: Infinity }}
      />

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
                className="w-8 h-8 bg-gradient-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center shadow-lg"
                animate={{ rotate: [0, 5, -5, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                <BarChart3 className="w-5 h-5 text-white" />
              </motion.div>
              <div>
                <h1 className="font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">Your Impact Analytics</h1>
                <p className="text-xs text-gray-500">Real-time usage and environmental impact</p>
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

      <main className="max-w-7xl mx-auto px-4 py-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[
              { icon: TrendingUp, label: 'Total Queries', value: stats.totalQueries, color: 'from-blue-500 to-blue-600', iconColor: 'text-blue-600' },
              { icon: Leaf, label: 'Items Classified', value: stats.itemsClassified, color: 'from-green-500 to-green-600', iconColor: 'text-green-600' },
              { icon: Wind, label: 'CO₂ Saved (kg)', value: stats.impactMetrics.co2Saved.toFixed(1), color: 'from-purple-500 to-purple-600', iconColor: 'text-purple-600' },
              { icon: Droplet, label: 'Water Saved (L)', value: Math.floor(stats.impactMetrics.waterSaved), color: 'from-cyan-500 to-cyan-600', iconColor: 'text-cyan-600' },
            ].map((stat, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
                whileHover={{ scale: 1.05, y: -5 }}
                className="p-6 bg-white dark:bg-gray-900 rounded-2xl border-2 border-gray-100 dark:border-gray-800 shadow-lg hover:shadow-2xl transition-all"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 bg-gradient-to-br ${stat.color} rounded-xl shadow-md`}>
                    <stat.icon className="w-6 h-6 text-white" />
                  </div>
                </div>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mb-1">{stat.value}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">{stat.label}</p>
              </motion.div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="p-6 bg-white dark:bg-gray-900 rounded-2xl border-2 border-gray-100 dark:border-gray-800 shadow-lg"
            >
              <h3 className="text-xl font-bold mb-4 text-gray-900 dark:text-white flex items-center gap-2">
                <Calendar className="w-5 h-5 text-green-500" />
                7-Day Activity Trend
              </h3>
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={dailyTrend}>
                  <defs>
                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22c55e" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                  <XAxis dataKey="date" stroke="#6b7280" fontSize={12} tickFormatter={(val) => new Date(val).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} />
                  <YAxis stroke="#6b7280" fontSize={12} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px', color: '#fff' }}
                    labelFormatter={(val) => new Date(val).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
                  />
                  <Area type="monotone" dataKey="count" stroke="#22c55e" fillOpacity={1} fill="url(#colorCount)" />
                </AreaChart>
              </ResponsiveContainer>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="p-6 bg-white dark:bg-gray-900 rounded-2xl border-2 border-gray-100 dark:border-gray-800 shadow-lg"
            >
              <h3 className="text-xl font-bold mb-4 text-gray-900 dark:text-white flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-blue-500" />
                Category Distribution
              </h3>
              {categoryDist.length > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={categoryDist}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name}: ${((percent || 0) * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {categoryDist.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px', color: '#fff' }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[250px] flex items-center justify-center">
                  <p className="text-gray-400">Start classifying items to see distribution</p>
                </div>
              )}
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
          >
            {[
              { icon: Leaf, label: 'Items Recycled', value: stats.impactMetrics.itemsRecycled, desc: 'Properly recycled items', color: 'from-green-500 to-green-600' },
              { icon: Leaf, label: 'Items Composted', value: stats.impactMetrics.itemsComposted, desc: 'Organic waste composted', color: 'from-yellow-500 to-yellow-600' },
              { icon: Award, label: 'Items Reused', value: stats.impactMetrics.itemsReused, desc: 'Items saved from waste', color: 'from-purple-500 to-purple-600' },
            ].map((metric, idx) => (
              <motion.div
                key={idx}
                whileHover={{ scale: 1.05 }}
                className="p-6 bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-800 rounded-2xl border-2 border-gray-100 dark:border-gray-800 shadow-lg"
              >
                <div className={`inline-flex p-3 bg-gradient-to-br ${metric.color} rounded-xl mb-3 shadow-md`}>
                  <metric.icon className="w-6 h-6 text-white" />
                </div>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mb-1">{metric.value}</p>
                <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">{metric.label}</p>
                <p className="text-xs text-gray-500">{metric.desc}</p>
              </motion.div>
            ))}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.7 }}
            className="p-8 bg-gradient-to-r from-green-500 via-green-600 to-blue-600 rounded-3xl text-white relative overflow-hidden shadow-2xl"
          >
            <div className="absolute inset-0 bg-grid-white/10"></div>
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
            
            <div className="relative">
              <h3 className="text-2xl font-bold mb-4 flex items-center gap-2">
                <Award className="w-6 h-6" />
                Your Environmental Impact
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                  <p className="text-4xl font-bold">{daysSinceStart}</p>
                  <p className="text-sm opacity-90">Days using EcoSmart</p>
                </div>
                <div>
                  <p className="text-4xl font-bold">{stats.impactMetrics.co2Saved.toFixed(1)}kg</p>
                  <p className="text-sm opacity-90">CO₂ emissions prevented</p>
                </div>
                <div>
                  <p className="text-4xl font-bold">{Math.floor(stats.impactMetrics.waterSaved)}L</p>
                  <p className="text-sm opacity-90">Water conserved</p>
                </div>
              </div>
              <p className="text-sm opacity-90">
                By properly segregating waste, you're contributing to UN SDG 12: Responsible Consumption & Production. Keep up the great work!
              </p>
            </div>
          </motion.div>
        </motion.div>
      </main>
    </div>
  );
}
