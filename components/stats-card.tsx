'use client';

import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatsCardProps {
  title: string;
  value: string | number;
  description: string;
  icon: LucideIcon;
  color: string;
  trend?: {
    value: number;
    label: string;
  };
}

export function StatsCard({ title, value, description, icon: Icon, color, trend }: StatsCardProps) {
  return (
    <div className={cn(
      "relative p-6 rounded-2xl border-2 bg-white dark:bg-gray-900 overflow-hidden",
      color
    )}>
      <div className="relative z-10">
        <div className="flex items-start justify-between mb-4">
          <div className={cn(
            "p-3 rounded-xl",
            color.replace('border', 'bg').replace('hover:', '')
          )}>
            <Icon className="w-6 h-6 text-white" />
          </div>
          {trend && (
            <div className="text-right">
              <p className={cn(
                "text-sm font-semibold",
                trend.value >= 0 ? "text-green-600" : "text-red-600"
              )}>
                {trend.value >= 0 ? '+' : ''}{trend.value}%
              </p>
              <p className="text-xs text-gray-500">{trend.label}</p>
            </div>
          )}
        </div>
        <h3 className="text-3xl font-bold mb-1 text-gray-900 dark:text-white">{value}</h3>
        <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{title}</p>
        <p className="text-xs text-gray-500">{description}</p>
      </div>
    </div>
  );
}
