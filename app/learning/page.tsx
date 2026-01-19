'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Clock, Award, CheckCircle, Lock, TrendingUp, Star } from 'lucide-react';
import { LearningPathSystem, type LearningModule, type UserLearningProfile } from '@/lib/learning-path';
import Link from 'next/link';

export default function LearningPath() {
  const [modules, setModules] = useState<LearningModule[]>([]);
  const [profile, setProfile] = useState<UserLearningProfile | null>(null);
  const [selectedModule, setSelectedModule] = useState<LearningModule | null>(null);

  useEffect(() => {
    setModules(LearningPathSystem.getModules());
    setProfile(LearningPathSystem.getUserProfile());
  }, []);

  const startModule = (module: LearningModule) => {
    setSelectedModule(module);
  };

  const completeLesson = (lessonId: string) => {
    if (!selectedModule) return;
    LearningPathSystem.completeLesson(selectedModule.id, lessonId);
    setModules(LearningPathSystem.getModules());
    setProfile(LearningPathSystem.getUserProfile());
    const updated = LearningPathSystem.getModules().find(m => m.id === selectedModule.id);
    if (updated) setSelectedModule(updated);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30';
      case 'intermediate': return 'text-yellow-600 dark:text-yellow-400 bg-yellow-100 dark:bg-yellow-900/30';
      case 'advanced': return 'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/30';
      default: return 'text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-900/30';
    }
  };

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
      </div>
    );
  }

  if (selectedModule) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 p-6">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={() => setSelectedModule(null)}
            className="mb-6 px-4 py-2 bg-gray-200 dark:bg-gray-800 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-700 transition-all"
          >
            ← Back to Modules
          </button>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-gray-900 rounded-2xl p-8 shadow-xl"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{selectedModule.title}</h1>
                <p className="text-gray-600 dark:text-gray-400 mt-2">{selectedModule.description}</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600">{Math.round(selectedModule.progress)}%</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Complete</div>
              </div>
            </div>

            <div className="relative w-full h-3 bg-gray-200 dark:bg-gray-700 rounded-full mb-8 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${selectedModule.progress}%` }}
                transition={{ duration: 0.5 }}
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-blue-500 to-purple-500"
              />
            </div>

            <div className="space-y-4">
              {selectedModule.lessons.map((lesson, index) => (
                <motion.div
                  key={lesson.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`p-6 rounded-xl border-2 transition-all ${
                    lesson.completed
                      ? 'bg-green-50 dark:bg-green-900/20 border-green-500'
                      : 'bg-gray-50 dark:bg-gray-800 border-gray-300 dark:border-gray-700'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          lesson.completed ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-700'
                        }`}>
                          {lesson.completed ? (
                            <CheckCircle className="w-5 h-5 text-white" />
                          ) : (
                            <span className="text-white font-semibold">{index + 1}</span>
                          )}
                        </div>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">{lesson.title}</h3>
                      </div>
                      <p className="text-gray-600 dark:text-gray-400 ml-11">{lesson.content}</p>
                    </div>
                    {!lesson.completed && (
                      <button
                        onClick={() => completeLesson(lesson.id)}
                        className="ml-4 px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all shadow-lg"
                      >
                        Complete
                      </button>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>

            {selectedModule.completed && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mt-8 p-6 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl text-center"
              >
                <Award className="w-12 h-12 mx-auto mb-2" />
                <h3 className="text-2xl font-bold mb-2">Module Complete!</h3>
                <p>You've earned {selectedModule.estimatedMinutes * 10} XP</p>
              </motion.div>
            )}
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Personalized Learning Path
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Master waste management through interactive modules
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-xl"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900 dark:text-white">Level {profile.level}</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">{profile.totalXP} XP</div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-xl"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="p-3 bg-gradient-to-br from-green-500 to-green-600 rounded-xl">
                <CheckCircle className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900 dark:text-white">{profile.completedModules.length}</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Completed</div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-xl"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="p-3 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl">
                <BookOpen className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900 dark:text-white">{modules.length - profile.completedModules.length}</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Available</div>
              </div>
            </div>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {modules.map((module, index) => {
            const isCompleted = profile.completedModules.includes(module.id);
            const isLocked = module.difficulty === 'advanced' && profile.completedModules.length < 2;

            return (
              <motion.div
                key={module.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-xl border-2 transition-all ${
                  isCompleted ? 'border-green-500' : isLocked ? 'border-gray-300 dark:border-gray-700 opacity-60' : 'border-gray-200 dark:border-gray-800 hover:border-blue-500'
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getDifficultyColor(module.difficulty)}`}>
                    {module.difficulty}
                  </span>
                  {isCompleted && <CheckCircle className="w-6 h-6 text-green-500" />}
                  {isLocked && <Lock className="w-6 h-6 text-gray-400" />}
                </div>

                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{module.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">{module.description}</p>

                <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400 mb-4">
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {module.estimatedMinutes} min
                  </div>
                  <div className="flex items-center gap-1">
                    <BookOpen className="w-4 h-4" />
                    {module.lessons.length} lessons
                  </div>
                </div>

                {module.progress > 0 && !isCompleted && (
                  <div className="mb-4">
                    <div className="relative w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div
                        className="absolute inset-y-0 left-0 bg-gradient-to-r from-blue-500 to-purple-500"
                        style={{ width: `${module.progress}%` }}
                      />
                    </div>
                    <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">{Math.round(module.progress)}% complete</div>
                  </div>
                )}

                <button
                  onClick={() => !isLocked && startModule(module)}
                  disabled={isLocked}
                  className={`w-full py-2 rounded-lg font-semibold transition-all ${
                    isLocked
                      ? 'bg-gray-300 dark:bg-gray-700 text-gray-500 cursor-not-allowed'
                      : isCompleted
                      ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                      : 'bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:shadow-lg'
                  }`}
                >
                  {isLocked ? 'Locked' : isCompleted ? 'Review' : module.progress > 0 ? 'Continue' : 'Start'}
                </button>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-8 text-center">
          <Link href="/chat" className="inline-block px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all">
            Back to Chat →
          </Link>
        </div>
      </div>
    </div>
  );
}
