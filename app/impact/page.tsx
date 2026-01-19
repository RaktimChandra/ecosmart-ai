'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Droplets, Wind, TreePine, Flame, Award, Calendar, Download, Share2, Target } from 'lucide-react';
import { ImpactTracker, type ImpactMetrics, type Achievement } from '@/lib/impact-tracker';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function ImpactDashboard() {
  const [metrics, setMetrics] = useState<ImpactMetrics | null>(null);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [showReport, setShowReport] = useState(false);
  const [monthlyReport, setMonthlyReport] = useState('');

  useEffect(() => {
    const loadedMetrics = ImpactTracker.getMetrics();
    setMetrics(loadedMetrics);
    setAchievements(ImpactTracker.getAchievements());
  }, []);

  const generateReport = () => {
    if (!metrics) return;
    const report = ImpactTracker.generateMonthlyReport(metrics);
    setMonthlyReport(report);
    setShowReport(true);
  };

  const downloadReport = () => {
    const blob = new Blob([monthlyReport], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ecosmart-report-${new Date().toISOString().slice(0, 7)}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('Report downloaded!');
  };

  const shareImpact = async () => {
    if (!metrics) return;
    const text = `I've saved ${metrics.co2Saved.toFixed(1)}kg of CO₂ and ${metrics.waterSaved.toFixed(0)}L of water using EcoSmart AI! 🌱 Join me in making a difference!`;
    
    if (navigator.share) {
      try {
        await navigator.share({ title: 'My EcoSmart Impact', text, url: window.location.origin });
        toast.success('Shared successfully!');
      } catch (error) {
        if ((error as Error).name !== 'AbortError') {
          toast.error('Failed to share');
        }
      }
    } else {
      navigator.clipboard.writeText(text);
      toast.success('Copied to clipboard!');
    }
  };

  if (!metrics) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-green-500 border-t-transparent"></div>
      </div>
    );
  }

  const unlockedAchievements = achievements.filter(a => a.unlockedAt);
  const inProgressAchievements = achievements.filter(a => !a.unlockedAt && a.progress > 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
              Your Environmental Impact
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Track your sustainability journey and celebrate your achievements
            </p>
          </div>
          <div className="flex gap-2">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={shareImpact}
              className="px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg shadow-lg hover:shadow-xl transition-all flex items-center gap-2"
            >
              <Share2 className="w-4 h-4" />
              Share
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={generateReport}
              className="px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg shadow-lg hover:shadow-xl transition-all flex items-center gap-2"
            >
              <Calendar className="w-4 h-4" />
              Monthly Report
            </motion.button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-xl border-2 border-green-200 dark:border-green-800"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-gradient-to-br from-green-500 to-green-600 rounded-xl">
                <Wind className="w-6 h-6 text-white" />
              </div>
              <span className="text-sm text-green-600 dark:text-green-400 font-semibold">CO₂ Saved</span>
            </div>
            <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
              {metrics.co2Saved.toFixed(1)} kg
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              ≈ {metrics.treesEquivalent} trees
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-xl border-2 border-blue-200 dark:border-blue-800"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl">
                <Droplets className="w-6 h-6 text-white" />
              </div>
              <span className="text-sm text-blue-600 dark:text-blue-400 font-semibold">Water Saved</span>
            </div>
            <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
              {metrics.waterSaved.toFixed(0)} L
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              liters conserved
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-xl border-2 border-orange-200 dark:border-orange-800"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl">
                <Flame className="w-6 h-6 text-white" />
              </div>
              <span className="text-sm text-orange-600 dark:text-orange-400 font-semibold">Current Streak</span>
            </div>
            <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
              {metrics.streak} days
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Keep it going! 🔥
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-xl border-2 border-purple-200 dark:border-purple-800"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <span className="text-sm text-purple-600 dark:text-purple-400 font-semibold">Total Queries</span>
            </div>
            <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
              {metrics.totalQueries}
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              questions answered
            </p>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-xl"
          >
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Award className="w-6 h-6 text-yellow-500" />
              Achievements
            </h2>
            <div className="space-y-3">
              {unlockedAchievements.length > 0 ? (
                unlockedAchievements.map(achievement => (
                  <motion.div
                    key={achievement.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex items-center gap-3 p-3 bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 rounded-xl border border-yellow-200 dark:border-yellow-800"
                  >
                    <span className="text-3xl">{achievement.icon}</span>
                    <div className="flex-1">
                      <div className="font-semibold text-gray-900 dark:text-white">{achievement.title}</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">{achievement.description}</div>
                    </div>
                    <div className="text-xs text-green-600 dark:text-green-400 font-semibold">
                      ✓ Unlocked
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Award className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>No achievements yet. Keep using EcoSmart AI to unlock them!</p>
                </div>
              )}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-xl"
          >
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Target className="w-6 h-6 text-blue-500" />
              In Progress
            </h2>
            <div className="space-y-3">
              {inProgressAchievements.slice(0, 5).map(achievement => (
                <div key={achievement.id} className="p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-2xl">{achievement.icon}</span>
                    <div className="flex-1">
                      <div className="font-semibold text-gray-900 dark:text-white text-sm">{achievement.title}</div>
                      <div className="text-xs text-gray-600 dark:text-gray-400">{achievement.description}</div>
                    </div>
                  </div>
                  <div className="relative w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(achievement.progress / achievement.target) * 100}%` }}
                      transition={{ duration: 0.5 }}
                      className="absolute inset-y-0 left-0 bg-gradient-to-r from-blue-500 to-purple-500"
                    />
                  </div>
                  <div className="text-xs text-gray-600 dark:text-gray-400 mt-1 text-right">
                    {achievement.progress} / {achievement.target}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-xl"
        >
          <h2 className="text-2xl font-bold mb-4">Waste Category Breakdown</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(metrics.byCategory).map(([category, count]) => (
              <div key={category} className="p-4 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 rounded-xl">
                <div className="text-sm text-gray-600 dark:text-gray-400 capitalize mb-1">{category}</div>
                <div className="text-2xl font-bold text-gray-900 dark:text-white">{count}</div>
              </div>
            ))}
          </div>
        </motion.div>

        <div className="mt-8 text-center">
          <Link href="/chat" className="inline-block px-6 py-3 bg-gradient-to-r from-green-500 to-blue-500 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all">
            Continue Your Journey →
          </Link>
        </div>
      </div>

      {showReport && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          onClick={() => setShowReport(false)}
        >
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            className="bg-white dark:bg-gray-900 rounded-2xl p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto"
            onClick={(e: React.MouseEvent) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-2xl font-bold">Monthly Report</h3>
              <button
                onClick={downloadReport}
                className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-all flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Download
              </button>
            </div>
            <div className="prose dark:prose-invert max-w-none">
              <pre className="whitespace-pre-wrap text-sm">{monthlyReport}</pre>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
