import React from 'react';
import Card from '../../../components/common/Card.jsx';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

const colorMap = {
  blue: {
    bg: 'bg-blue-50 dark:bg-blue-900/20',
    text: 'text-blue-600 dark:text-blue-400',
    iconBg: 'bg-blue-100 dark:bg-blue-900/50',
    border: 'border-blue-100 dark:border-blue-900/30'
  },
  green: {
    bg: 'bg-green-50 dark:bg-green-900/20',
    text: 'text-green-600 dark:text-green-400',
    iconBg: 'bg-green-100 dark:bg-green-900/50',
    border: 'border-green-100 dark:border-green-900/30'
  },
  purple: {
    bg: 'bg-purple-50 dark:bg-purple-900/20',
    text: 'text-purple-600 dark:text-purple-400',
    iconBg: 'bg-purple-100 dark:bg-purple-900/50',
    border: 'border-purple-100 dark:border-purple-900/30'
  },
  red: {
    bg: 'bg-red-50 dark:bg-red-900/20',
    text: 'text-red-600 dark:text-red-400',
    iconBg: 'bg-red-100 dark:bg-red-900/50',
    border: 'border-red-100 dark:border-red-900/30'
  },
  orange: {
    bg: 'bg-orange-50 dark:bg-orange-900/20',
    text: 'text-orange-600 dark:text-orange-400',
    iconBg: 'bg-orange-100 dark:bg-orange-900/50',
    border: 'border-orange-100 dark:border-orange-900/30'
  }
};

export default function SummaryCard({ title, value, icon: Icon, color = 'blue', trend }) {
  const styles = colorMap[color] || colorMap.blue;

  return (
    <Card className={`relative overflow-hidden border ${styles.border}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            {title}
          </p>
          <h3 className="mt-2 text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            {value}
          </h3>
        </div>
        <div className={`p-3 rounded-xl ${styles.iconBg} ${styles.text}`}>
          <Icon className="h-6 w-6" />
        </div>
      </div>

      {trend && (
        <div className="mt-4 flex items-center gap-1.5">
          <span className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-medium ${
            trend.isPositive 
              ? 'bg-green-50 text-green-700 dark:bg-green-950/30 dark:text-green-400' 
              : 'bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400'
          }`}>
            {trend.isPositive ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
            {trend.value}%
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            vs last month
          </span>
        </div>
      )}
    </Card>
  );
}
