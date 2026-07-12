import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import Card from '../../components/common/Card.jsx';

export default function SummaryCard({
  title,
  value,
  icon: Icon,
  trend, // { value: number, isPositive: boolean }
  color = 'blue', // blue, green, orange, red, purple
}) {
  const colors = {
    blue: 'bg-blue-100 text-blue-600 dark:bg-blue-900/50 dark:text-blue-400',
    green: 'bg-green-100 text-green-600 dark:bg-green-900/50 dark:text-green-400',
    orange: 'bg-orange-100 text-orange-600 dark:bg-orange-900/50 dark:text-orange-400',
    red: 'bg-red-100 text-red-600 dark:bg-red-900/50 dark:text-red-400',
    purple: 'bg-purple-100 text-purple-600 dark:bg-purple-900/50 dark:text-purple-400',
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
          <h4 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{value}</h4>
        </div>
        <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${colors[color]}`}>
          <Icon size={24} />
        </div>
      </div>
      
      {trend && (
        <div className="mt-4 flex items-center text-sm">
          <span
            className={`flex items-center font-medium ${
              trend.isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
            }`}
          >
            {trend.isPositive ? <ArrowUpRight size={16} className="mr-1" /> : <ArrowDownRight size={16} className="mr-1" />}
            {Math.abs(trend.value)}%
          </span>
          <span className="ml-2 text-slate-500 dark:text-slate-400">vs last month</span>
        </div>
      )}
    </Card>
  );
}
