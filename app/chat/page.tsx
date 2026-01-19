import { ChatInterface } from '@/components/chat-interface';
import Link from 'next/link';
import { ArrowLeft, Leaf } from 'lucide-react';

export default function ChatPage() {
  return (
    <div className="h-screen flex flex-col bg-gray-50 dark:bg-gray-950">
      <header className="border-b dark:border-gray-800 bg-white dark:bg-gray-900 px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link 
              href="/"
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </Link>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
                <Leaf className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="font-bold text-gray-900 dark:text-white">EcoSmart AI Assistant</h1>
                <p className="text-xs text-gray-500">Your waste segregation guide</p>
              </div>
            </div>
          </div>
          <Link 
            href="/explore"
            className="px-4 py-2 text-sm border dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-gray-700 dark:text-gray-300"
          >
            Browse Categories
          </Link>
        </div>
      </header>
      
      <div className="flex-1 max-w-5xl w-full mx-auto">
        <ChatInterface />
      </div>
    </div>
  );
}
