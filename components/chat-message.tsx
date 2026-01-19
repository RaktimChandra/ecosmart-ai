'use client';

import { cn } from '@/lib/utils';
import { Leaf, User } from 'lucide-react';

interface ChatMessageProps {
  message: string;
  isUser: boolean;
  timestamp?: Date;
}

export function ChatMessage({ message, isUser, timestamp }: ChatMessageProps) {
  return (
    <div className={cn(
      "flex gap-3 mb-4 animate-in fade-in slide-in-from-bottom-2",
      isUser ? "flex-row-reverse" : "flex-row"
    )}>
      <div className={cn(
        "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0",
        isUser ? "bg-blue-500" : "bg-green-500"
      )}>
        {isUser ? (
          <User className="w-5 h-5 text-white" />
        ) : (
          <Leaf className="w-5 h-5 text-white" />
        )}
      </div>
      
      <div className={cn(
        "flex flex-col max-w-[80%]",
        isUser ? "items-end" : "items-start"
      )}>
        <div className={cn(
          "px-4 py-3 rounded-2xl",
          isUser 
            ? "bg-blue-500 text-white rounded-tr-sm" 
            : "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-tl-sm"
        )}>
          <div className="prose prose-sm max-w-none dark:prose-invert">
            {message.split('\n').map((line, i) => {
              if (line.startsWith('**') && line.endsWith('**')) {
                return <strong key={i} className="block mb-1">{line.replace(/\*\*/g, '')}</strong>;
              }
              if (line.startsWith('• ')) {
                return <li key={i} className="ml-4">{line.substring(2)}</li>;
              }
              return line ? <p key={i} className="mb-1 last:mb-0">{line}</p> : <br key={i} />;
            })}
          </div>
        </div>
        {timestamp && (
          <span className="text-xs text-gray-500 mt-1 px-1">
            {timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        )}
      </div>
    </div>
  );
}
