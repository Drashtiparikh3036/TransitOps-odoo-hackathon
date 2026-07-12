import { useState, useEffect } from 'react';
import { Truck, Users, MapPin, Receipt, Wrench, AlertCircle } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar, Legend, PieChart, Pie, Cell } from 'recharts';
import SummaryCard from './components/SummaryCard.jsx';
import Card, { CardHeader } from '../../components/common/Card.jsx';
import ChartWrapper from '../../components/common/ChartWrapper.jsx';
import Badge from '../../components/common/Badge.jsx';
import { formatCurrency, formatDistance } from '../../utils/formatters.js';

// MOCK DATA
const costData = [
  { name: 'Jan', fuel: 4000, maintenance: 2400 },
  { name: 'Feb', fuel: 3000, maintenance: 1398 },
  { name: 'Mar', fuel: 2000, maintenance: 9800 },
  { name: 'Apr', fuel: 2780, maintenance: 3908 },
  { name: 'May', fuel: 1890, maintenance: 4800 },
  { name: 'Jun', fuel: 2390, maintenance: 3800 },
  { name: 'Jul', fuel: 3490, maintenance: 4300 },
];

const vehicleStatusData = [
  { name: 'Active', value: 45, color: '#10b981' }, // green-500
  { name: 'In Trip', value: 30, color: '#3b82f6' }, // blue-500
  { name: 'Maintenance', value: 15, color: '#f59e0b' }, // amber-500
  { name: 'Idle', value: 10, color: '#94a3b8' }, // slate-400
];

const tripsData = [
  { name: 'Mon', completed: 12, delayed: 2 },
  { name: 'Tue', completed: 15, delayed: 1 },
  { name: 'Wed', completed: 18, delayed: 3 },
  { name: 'Thu', completed: 14, delayed: 0 },
  { name: 'Fri', completed: 20, delayed: 4 },
  { name: 'Sat', completed: 25, delayed: 5 },
  { name: 'Sun', completed: 10, delayed: 1 },
];

const recentActivities = [
  { id: 1, type: 'trip', title: 'Trip TRP-2023-089 completed', time: '2 hours ago', icon: MapPin, color: 'blue' },
  { id: 2, type: 'maintenance', title: 'Vehicle VH-1025 scheduled for maintenance', time: '4 hours ago', icon: Wrench, color: 'orange' },
  { id: 3, type: 'expense', title: 'New fuel expense logged: $450.00', time: '5 hours ago', icon: Receipt, color: 'green' },
  { id: 4, type: 'alert', title: 'Speeding alert: Driver DR-042', time: '1 day ago', icon: AlertCircle, color: 'red' },
];

export default function Dashboard() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Dashboard Overview</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Welcome back! Here's what's happening with your fleet today.
          </p>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <span className="text-slate-500 dark:text-slate-400">Last updated: Just now</span>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard
          title="Total Vehicles"
          value="124"
          icon={Truck}
          color="blue"
          trend={{ value: 4.5, isPositive: true }}
        />
        <SummaryCard
          title="Active Drivers"
          value="98"
          icon={Users}
          color="green"
          trend={{ value: 2.1, isPositive: true }}
        />
        <SummaryCard
          title="Ongoing Trips"
          value="34"
          icon={MapPin}
          color="purple"
          trend={{ value: 12.5, isPositive: true }}
        />
        <SummaryCard
          title="Total Expenses (MTD)"
          value={formatCurrency(45280)}
          icon={Receipt}
          color="red"
          trend={{ value: 8.4, isPositive: false }}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main Chart */}
        <Card className="lg:col-span-2">
          <CardHeader title="Operating Costs" subtitle="Fuel vs Maintenance (Last 7 Months)" />
          <ChartWrapper isLoading={isLoading} height={350}>
            <AreaChart data={costData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorFuel" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorMaint" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.2} />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} tickFormatter={(val) => `$${val/1000}k`} />
              <RechartsTooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                formatter={(value) => formatCurrency(value)}
              />
              <Legend verticalAlign="top" height={36} iconType="circle" />
              <Area type="monotone" dataKey="fuel" name="Fuel Costs" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorFuel)" />
              <Area type="monotone" dataKey="maintenance" name="Maintenance" stroke="#f59e0b" strokeWidth={2} fillOpacity={1} fill="url(#colorMaint)" />
            </AreaChart>
          </ChartWrapper>
        </Card>

        {/* Vehicle Status Pie */}
        <Card>
          <CardHeader title="Fleet Status" subtitle="Current state of all vehicles" />
          <ChartWrapper isLoading={isLoading} height={350}>
            <PieChart>
              <Pie
                data={vehicleStatusData}
                cx="50%"
                cy="45%"
                innerRadius={80}
                outerRadius={110}
                paddingAngle={5}
                dataKey="value"
                stroke="none"
              >
                {vehicleStatusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <RechartsTooltip 
                formatter={(value, name) => [`${value} Vehicles`, name]}
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              />
              <Legend 
                verticalAlign="bottom" 
                height={36} 
                iconType="circle"
                formatter={(value, entry) => <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{value}</span>}
              />
            </PieChart>
            <div className="absolute inset-0 top-[-30px] flex items-center justify-center pointer-events-none">
              <div className="text-center">
                <p className="text-3xl font-bold text-slate-900 dark:text-white">100</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Total</p>
              </div>
            </div>
          </ChartWrapper>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Trips Chart */}
        <Card className="lg:col-span-2">
          <CardHeader title="Weekly Trips" subtitle="Completed vs Delayed trips this week" />
          <ChartWrapper isLoading={isLoading} height={300}>
            <BarChart data={tripsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.2} />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
              <RechartsTooltip 
                cursor={{ fill: '#334155', opacity: 0.1 }}
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              />
              <Legend verticalAlign="top" height={36} iconType="circle" />
              <Bar dataKey="completed" name="Completed" fill="#10b981" radius={[4, 4, 0, 0]} barSize={20} />
              <Bar dataKey="delayed" name="Delayed" fill="#ef4444" radius={[4, 4, 0, 0]} barSize={20} />
            </BarChart>
          </ChartWrapper>
        </Card>

        {/* Activity Feed */}
        <Card>
          <CardHeader title="Recent Activity" subtitle="Latest events across the fleet" />
          <div className="mt-4 flow-root">
            <ul className="-mb-8">
              {recentActivities.map((activity, activityIdx) => (
                <li key={activity.id}>
                  <div className="relative pb-8">
                    {activityIdx !== recentActivities.length - 1 ? (
                      <span className="absolute left-5 top-5 -ml-px h-full w-0.5 bg-slate-200 dark:bg-slate-700" aria-hidden="true" />
                    ) : null}
                    <div className="relative flex space-x-3">
                      <div>
                        <span className={`
                          flex h-10 w-10 items-center justify-center rounded-full ring-8 ring-white dark:ring-slate-900
                          ${activity.color === 'blue' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/50 dark:text-blue-400' : ''}
                          ${activity.color === 'orange' ? 'bg-orange-100 text-orange-600 dark:bg-orange-900/50 dark:text-orange-400' : ''}
                          ${activity.color === 'green' ? 'bg-green-100 text-green-600 dark:bg-green-900/50 dark:text-green-400' : ''}
                          ${activity.color === 'red' ? 'bg-red-100 text-red-600 dark:bg-red-900/50 dark:text-red-400' : ''}
                        `}>
                          <activity.icon size={20} />
                        </span>
                      </div>
                      <div className="flex min-w-0 flex-1 justify-between space-x-4 pt-1.5">
                        <div>
                          <p className="text-sm text-slate-700 dark:text-slate-300">{activity.title}</p>
                        </div>
                        <div className="whitespace-nowrap text-right text-xs text-slate-500 dark:text-slate-400">
                          {activity.time}
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </Card>
      </div>
    </div>
  );
}
