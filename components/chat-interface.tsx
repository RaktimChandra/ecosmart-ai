'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, Mic, MicOff, Camera, Barcode, Loader2, Sparkles, Share2, Brain, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast, { Toaster } from 'react-hot-toast';
import { cn } from '@/lib/utils';
import { LanguageSwitcher } from './language-switcher';
import { VoiceInput } from './voice-input';
import { useLanguage } from '@/hooks/useLanguage';
import { AnalyticsStore } from '@/lib/analytics-store';
import { ChatHistoryStore } from '@/lib/chat-history';
import Link from 'next/link';
import { ImageClassifier } from './image-classifier';
import { BarcodeScanner } from './barcode-scanner';
import { ChatMessage } from './chat-message';
import { generateFollowUpQuestions, getPersonalizedRecommendations, type FollowUpQuestion } from '@/lib/follow-up-questions';

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
}

const QUICK_QUESTIONS = [
  "Can I recycle plastic bottles?",
  "Where do batteries go?",
  "How to dispose of food waste?",
  "What about broken glass?",
];

export function ChatInterface() {
  const { t } = useLanguage();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: t("Hello! 👋 I'm EcoSmart AI, your waste segregation assistant. I'm here to help you dispose of waste responsibly and learn about sustainable practices. What would you like to know about waste disposal today?"),
      isUser: false,
      timestamp: new Date(),
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [showImageClassifier, setShowImageClassifier] = useState(false);
  const [followUpQuestions, setFollowUpQuestions] = useState<FollowUpQuestion[]>([]);
  const [queryHistory, setQueryHistory] = useState<string[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = false;
        recognitionRef.current.interimResults = false;
        recognitionRef.current.lang = 'en-US';

        recognitionRef.current.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setInput(transcript);
          setIsListening(false);
          toast.success('Voice captured!', { icon: '🎤' });
        };

        recognitionRef.current.onerror = () => {
          setIsListening(false);
          toast.error('Voice input failed. Please try again.');
        };

        recognitionRef.current.onend = () => {
          setIsListening(false);
        };
      }
    }
  }, []);

  const toggleVoiceInput = () => {
    if (!recognitionRef.current) {
      toast.error('Voice input not supported in your browser');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      recognitionRef.current.start();
      setIsListening(true);
      toast('Listening... Speak now', { icon: '🎤' });
    }
  };

  const handleShare = async () => {
    if (!navigator.share) {
      toast.error('Share not supported in your browser');
      return;
    }

    try {
      await navigator.share({
        title: 'EcoSmart AI - Waste Segregation Assistant',
        text: 'Check out EcoSmart AI - AI-powered waste segregation assistant for sustainable living!',
        url: window.location.origin,
      });
      toast.success('Shared successfully!');
    } catch (error) {
      if ((error as Error).name !== 'AbortError') {
        toast.error('Failed to share');
      }
    }
  };

  const handleSend = async (text?: string) => {
    const messageText = text || input.trim();
    if (!messageText || isLoading) return;

    AnalyticsStore.trackQuery();

    const userMessage: Message = {
      id: Date.now().toString(),
      text: messageText,
      isUser: true,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    setIsTyping(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: messageText,
          conversationHistory: messages.slice(-5)
        }),
      });

      const data = await response.json();

      setTimeout(() => {
        const aiMessage: Message = {
          id: (Date.now() + 1).toString(),
          text: data.response || "I'm sorry, I couldn't process that request. Please try again.",
          isUser: false,
          timestamp: new Date(),
        };

        setMessages(prev => {
          const newMessages = [...prev, aiMessage];
          ChatHistoryStore.saveSession(newMessages);
          return newMessages;
        });
        setIsTyping(false);
        
        // Generate follow-up questions
        const newQueryHistory = [...queryHistory, messageText];
        setQueryHistory(newQueryHistory);
        const followUps = generateFollowUpQuestions(messageText, data.response || '');
        const personalized = getPersonalizedRecommendations(newQueryHistory);
        setFollowUpQuestions([...followUps, ...personalized].slice(0, 4));
        
        if (data.type === 'classification' && data.category) {
          AnalyticsStore.trackClassification(data.category);
          toast.success('Waste classified successfully!', {
            icon: '♻️',
            duration: 3000,
          });
        }
      }, 500);
    } catch (error) {
      console.error('Chat error:', error);
      setIsTyping(false);
      toast.error('Failed to process message. Please try again.');
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: "Sorry, I encountered an error. Please try again.",
        isUser: false,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-white via-gray-50/30 to-white dark:from-gray-950 dark:via-gray-900/30 dark:to-gray-950 relative overflow-hidden">
      <Toaster position="top-right" />
      
      {/* Tech grid background */}
      <div className="absolute inset-0 tech-grid opacity-20 pointer-events-none"></div>
      
      {/* Animated gradient overlays */}
      <motion.div 
        className="absolute top-20 right-10 w-96 h-96 bg-gradient-to-br from-green-400/10 to-emerald-600/10 rounded-full blur-3xl"
        animate={{ 
          scale: [1, 1.3, 1], 
          opacity: [0.3, 0.6, 0.3],
          x: [0, 30, 0],
          y: [0, -20, 0]
        }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div 
        className="absolute bottom-20 left-10 w-96 h-96 bg-gradient-to-br from-blue-400/10 to-cyan-600/10 rounded-full blur-3xl"
        animate={{ 
          scale: [1, 1.4, 1], 
          opacity: [0.2, 0.5, 0.2],
          x: [0, -30, 0],
          y: [0, 20, 0]
        }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 1 }}
      />
      
      {/* Floating particles */}
      {[...Array(6)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-2 h-2 bg-green-400/30 rounded-full blur-sm"
          style={{
            left: `${15 + i * 15}%`,
            top: `${30 + (i % 2) * 40}%`,
          }}
          animate={{
            y: [0, -40, 0],
            x: [0, 20, 0],
            opacity: [0.2, 0.6, 0.2]
          }}
          transition={{
            duration: 6 + i * 0.5,
            repeat: Infinity,
            ease: "easeInOut",
            delay: i * 0.5
          }}
        />
      ))}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 relative z-10">
        <AnimatePresence mode="popLayout">
          {messages.map((message, index) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
            >
              <ChatMessage
                message={message.text}
                isUser={message.isUser}
                timestamp={message.timestamp}
              />
            </motion.div>
          ))}
        </AnimatePresence>
        
        {isTyping && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex gap-3 mb-4"
          >
            <motion.div 
              className="w-8 h-8 rounded-full bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center shadow-lg"
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
            >
              <Brain className="w-5 h-5 text-white" />
            </motion.div>
            <div className="bg-gradient-to-r from-gray-100 to-gray-50 dark:from-gray-800 dark:to-gray-900 px-4 py-3 rounded-2xl rounded-tl-sm border border-gray-200 dark:border-gray-700 shadow-sm">
              <div className="flex gap-1">
                <motion.div 
                  className="w-2 h-2 bg-green-500 rounded-full"
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 0.6, repeat: Infinity, delay: 0 }}
                />
                <motion.div 
                  className="w-2 h-2 bg-green-500 rounded-full"
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }}
                />
                <motion.div 
                  className="w-2 h-2 bg-green-500 rounded-full"
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }}
                />
              </div>
            </div>
          </motion.div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      <AnimatePresence>
        {messages.length === 1 && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="px-4 pb-4 relative z-10"
          >
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 font-medium flex items-center gap-2">
              <Zap className="w-4 h-4 text-green-500" />
              Quick questions:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {QUICK_QUESTIONS.map((question, index) => (
                <motion.button
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.02, x: 4 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleSend(question)}
                  className="text-left px-4 py-3 text-sm bg-gradient-to-r from-gray-100 to-gray-50 dark:from-gray-800 dark:to-gray-900 hover:from-green-50 hover:to-green-100 dark:hover:from-green-900/20 dark:hover:to-green-800/20 rounded-xl transition-all border border-gray-200 dark:border-gray-700 hover:border-green-500 dark:hover:border-green-500 shadow-sm hover:shadow-md group"
                >
                  <span className="group-hover:text-green-600 dark:group-hover:text-green-400 transition-colors">{question}</span>
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Follow-up Questions */}
      <AnimatePresence>
        {followUpQuestions.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="px-4 pb-2 relative z-10"
          >
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-2 font-medium flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-blue-500" />
              You might also want to know:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {followUpQuestions.map((fq, index) => (
                <motion.button
                  key={index}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ scale: 1.02, x: 2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    handleSend(fq.question);
                    setFollowUpQuestions([]);
                  }}
                  className="text-left px-3 py-2 text-xs bg-gradient-to-r from-blue-50/80 to-purple-50/80 dark:from-blue-900/20 dark:to-purple-900/20 hover:from-blue-100 hover:to-purple-100 dark:hover:from-blue-900/30 dark:hover:to-purple-900/30 rounded-lg transition-all border border-blue-200/50 dark:border-blue-800/50 hover:border-blue-400 dark:hover:border-blue-600 shadow-sm hover:shadow group"
                >
                  <div className="flex items-start gap-2">
                    <span className="text-sm">{fq.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="text-[10px] uppercase tracking-wider text-blue-600 dark:text-blue-400 font-semibold mb-0.5 opacity-75">
                        {fq.category}
                      </div>
                      <div className="text-gray-700 dark:text-gray-300 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2">
                        {fq.question}
                      </div>
                    </div>
                  </div>
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div 
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        className="border-t border-gray-200/50 dark:border-gray-800/50 p-4 glass-effect relative z-10"
      >
        <div className="flex gap-2 max-w-4xl mx-auto mb-2">
          <motion.button
            onClick={toggleVoiceInput}
            whileHover={{ scale: 1.1, y: -2 }}
            whileTap={{ scale: 0.95 }}
            className={cn(
              "px-3 py-2 rounded-xl font-medium transition-all shadow-md hover:shadow-lg relative overflow-hidden group",
              isListening
                ? "bg-gradient-to-r from-red-500 to-red-600 text-white animate-pulse-grow"
                : "glass-effect border border-gray-300/50 dark:border-gray-700/50 text-gray-700 dark:text-gray-300 hover:border-green-500/50"
            )}
            title="Voice input"
          >
            {!isListening && (
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-green-500/0 via-green-500/10 to-green-500/0 opacity-0 group-hover:opacity-100"
                animate={{ x: ["-100%", "100%"] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              />
            )}
            <span className="relative z-10">
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </span>
          </motion.button>
          <motion.button
            onClick={() => setShowImageClassifier(true)}
            whileHover={{ scale: 1.1, y: -2 }}
            whileTap={{ scale: 0.95 }}
            className="px-3 py-2 rounded-xl font-medium transition-all shadow-md hover:shadow-lg glass-effect border border-gray-300/50 dark:border-gray-700/50 text-gray-700 dark:text-gray-300 hover:border-blue-500/50 relative overflow-hidden group"
            title="Upload image"
          >
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-blue-500/0 via-blue-500/10 to-blue-500/0 opacity-0 group-hover:opacity-100"
              animate={{ x: ["-100%", "100%"] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
            <span className="relative z-10"><Camera className="w-4 h-4" /></span>
          </motion.button>
          <motion.button
            onClick={() => setShowScanner(true)}
            whileHover={{ scale: 1.1, y: -2 }}
            whileTap={{ scale: 0.95 }}
            className="px-3 py-2 rounded-xl font-medium transition-all shadow-md hover:shadow-lg glass-effect border border-gray-300/50 dark:border-gray-700/50 text-gray-700 dark:text-gray-300 hover:border-purple-500/50 relative overflow-hidden group"
            title="Scan barcode"
          >
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-purple-500/0 via-purple-500/10 to-purple-500/0 opacity-0 group-hover:opacity-100"
              animate={{ x: ["-100%", "100%"] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
            <span className="relative z-10"><Barcode className="w-4 h-4" /></span>
          </motion.button>
          <motion.button
            onClick={handleShare}
            whileHover={{ scale: 1.1, y: -2 }}
            whileTap={{ scale: 0.95 }}
            className="px-3 py-2 rounded-xl font-medium transition-all shadow-md hover:shadow-lg glass-effect border border-gray-300/50 dark:border-gray-700/50 text-gray-700 dark:text-gray-300 hover:border-orange-500/50 relative overflow-hidden group"
            title="Share"
          >
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-orange-500/0 via-orange-500/10 to-orange-500/0 opacity-0 group-hover:opacity-100"
              animate={{ x: ["-100%", "100%"] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
            <span className="relative z-10"><Share2 className="w-4 h-4" /></span>
          </motion.button>
          <LanguageSwitcher />
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Link href="/analytics" className="px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-lg transition-all shadow-lg text-sm font-medium">
              Analytics
            </Link>
          </motion.div>
        </div>
        <div className="flex gap-2 max-w-4xl mx-auto">
          <motion.div 
            className="flex-1 relative group" 
            whileFocus={{ scale: 1.01 }}
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={t('chat.placeholder')}
              className="w-full px-4 py-3 glass-effect border-2 border-gray-300/50 dark:border-gray-700/50 rounded-xl focus:outline-none focus:border-green-500 dark:focus:border-green-500 dark:text-white transition-all shadow-md focus:shadow-lg hover:shadow-lg"
              disabled={isLoading}
            />
            <motion.div 
              className="absolute right-3 top-1/2 -translate-y-1/2"
              animate={{ 
                opacity: input.trim() ? 1 : 0,
                scale: input.trim() ? [1, 1.2, 1] : 1,
                rotate: input.trim() ? [0, 10, -10, 0] : 0
              }}
              transition={{ duration: 0.5 }}
            >
              <Sparkles className="w-4 h-4 text-green-500" />
            </motion.div>
            {/* Focus glow effect */}
            <motion.div
              className="absolute -inset-0.5 bg-gradient-to-r from-green-400 to-blue-500 rounded-xl blur opacity-0 group-focus-within:opacity-20 transition-opacity -z-10"
            />
          </motion.div>
          <motion.button
            onClick={() => handleSend()}
            disabled={!input.trim() || isLoading}
            whileHover={{ scale: input.trim() && !isLoading ? 1.05 : 1, y: input.trim() && !isLoading ? -2 : 0 }}
            whileTap={{ scale: input.trim() && !isLoading ? 0.95 : 1 }}
            className={cn(
              "px-6 py-3 rounded-xl font-medium transition-all shadow-lg relative overflow-hidden group",
              input.trim() && !isLoading
                ? "bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white hover:shadow-2xl"
                : "bg-gray-200 dark:bg-gray-800 text-gray-400 cursor-not-allowed"
            )}
          >
            {input.trim() && !isLoading && (
              <>
                <motion.div 
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                  animate={{ x: ["-200%", "200%"] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                />
                <motion.div
                  className="absolute -inset-1 bg-gradient-to-r from-green-400 to-blue-500 rounded-xl blur opacity-40 group-hover:opacity-60 -z-10"
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
              </>
            )}
            <span className="relative z-10">
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Send className="w-5 h-5" />
              )}
            </span>
          </motion.button>
        </div>
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-xs text-gray-500 text-center mt-2 flex items-center justify-center gap-1"
        >
          <motion.span 
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          >
            🌍
          </motion.span>
          Aligned with UN SDG 12: Responsible Consumption & Production
        </motion.p>
      </motion.div>
      
      <ImageClassifier
        isOpen={showImageClassifier}
        onClose={() => setShowImageClassifier(false)}
        onClassify={(result) => {
          setInput(result);
          setShowImageClassifier(false);
        }}
      />
      
      <BarcodeScanner
        isOpen={showScanner}
        onClose={() => setShowScanner(false)}
        onScan={(code) => {
          setInput(`What packaging is used for barcode ${code}?`);
          setShowScanner(false);
        }}
      />
    </div>
  );
}
