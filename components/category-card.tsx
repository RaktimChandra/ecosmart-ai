'use client';

import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CategoryCardProps {
  name: string;
  description: string;
  icon: LucideIcon;
  color: string;
  count?: number;
  onClick?: () => void;
}

export function CategoryCard({ name, description, icon: Icon, color, count, onClick }: CategoryCardProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "group relative p-6 rounded-2xl border-2 transition-all duration-300 text-left w-full",
        "hover:shadow-lg hover:-translate-y-1",
        "bg-white dark:bg-gray-900",
        color
      )}
    >
      <div className="flex items-start gap-4">
        <div className={cn(
          "p-3 rounded-xl transition-transform group-hover:scale-110",
          color.replace('border', 'bg').replace('hover:', '')
        )}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        <div className="flex-1">
          <h3 className="font-bold text-lg mb-1 text-gray-900 dark:text-white">{name}</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">{description}</p>
          {count !== undefined && (
            <p className="text-xs text-gray-500 mt-2">{count} items in database</p>
          )}
        </div>
      </div>
    </button>
  );
}
