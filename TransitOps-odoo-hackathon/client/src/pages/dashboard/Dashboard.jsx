import { useState, useEffect } from 'react';
import { Truck, Users, MapPin, Receipt, Wrench, AlertCircle, Calendar } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, BarChart, Bar, Cell, PieChart, Pie } from 'recharts';
import SummaryCard from './components/SummaryCard.jsx';
import Card, { CardHeader } from '../../components/common/Card.jsx';
import ChartWrapper from '../../components/common/ChartWrapper.jsx';
import Badge from '../../components/common/Badge.jsx';
import PageLoader from '../../components/common/PageLoader.jsx';
import { formatCurrency, formatDistance, formatDate } from '../../utils/formatters.js';
import dashboardApi from '../../api/dashboard.api.js';
import { useApi } from '../../hooks/useApi.js';

export default function Dashboard() {
  const { data: stats, loading, request: fetchStats } = useApi(dashboardApi.getStats);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  if (loading || !stats) {
    return <PageLoader />;
  }

  // 1. Prepare Area Chart Data (Fuel vs Maintenance monthly costs)
  const mergedCharts = {};
  
  // Base months from fuel
  (stats.charts?.monthlyFuelCost || []).forEach(item => {
    const m = item.month;
    if (!mergedCharts[m]) mergedCharts[m] = { name: m, fuel: 0, maintenance: 0 };
    mergedCharts[m].fuel = Number(item.total_cost) || 0;
  });

  // Supplement maintenance expenses
  (stats.charts?.monthlyExpense || []).forEach(item => {
    const m = item.month;
    if (!mergedCharts[m]) mergedCharts[m] = { name: m, fuel: 0, maintenance: 0 };
    if (item.category === 'maintenance') {
      mergedCharts[m].maintenance += Number(item.total_amount) || 0;
    }
  });

  const costData = Object.values(mergedCharts).sort((a, b) => a.name.localeCompare(b.name));

  // 2. Prepare Vehicle Status Pie Chart
  const vehicleBreakdown = stats.vehicles?.breakdown || {};
  const vehicleStatusData = [
    { name: 'Active', value: Number(vehicleBreakdown.active) || 0, color: '#10b981' },
    { name: 'In Trip', value: Number(vehicleBreakdown.in_trip) || 0, color: '#3b82f6' },
    { name: 'Maintenance', value: Number(vehicleBreakdown.maintenance) || 0, color: '#f59e0b' },
    { name: 'Idle', value: Number(vehicleBreakdown.idle) || 0, color: '#64748b' },
    { name: 'Inactive', value: Number(vehicleBreakdown.inactive) || 0, color: '#ef4444' },
  ].filter(item => item.value > 0);

  const totalStatusVehicles = vehicleStatusData.reduce((sum, item) => sum + item.value, 0);

  // 3. Prepare Top Vehicles Bar Chart
  const topVehiclesData = (stats.topVehicles || []).map(v => ({
    name: v.registration_number,
    distance: Number(v.total_distance) || 0,
    trips: Number(v.trip_count) || 0,
  }));

  // 4. Map audit logs to activity icons
  const getActivityMeta = (action, entity) => {
    const act = (action || '').toLowerCase();
    const ent = (entity || '').toLowerCase();

    if (ent === 'trip') return { icon: MapPin, color: 'blue' };
    if (ent === 'maintenance') return { icon: Wrench, color: 'orange' };
    if (ent === 'fuel') return { icon: Truck, color: 'green' };
    if (act.includes('delete')) return { icon: AlertCircle, color: 'red' };
    return { icon: Receipt, color: 'purple' };
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Dashboard Overview</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Real-time analytics and operations command center.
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
          value={stats.vehicles?.total || 0}
          icon={Truck}
          color="blue"
        />
        <SummaryCard
          title="Active Drivers"
          value={stats.drivers?.breakdown?.active || 0}
          icon={Users}
          color="green"
        />
        <SummaryCard
          title="Ongoing Trips"
          value={stats.trips?.active_trips || 0}
          icon={MapPin}
          color="purple"
        />
        <SummaryCard
          title="Total Distance"
          value={formatDistance(stats.trips?.total_distance_km || 0)}
          icon={MapPin}
          color="red"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main Chart: Operating Costs */}
        <Card className="lg:col-span-2">
          <CardHeader title="Operating Costs" subtitle="Monthly Fuel vs Maintenance Expenses" />
          <ChartWrapper isLoading={loading} height={350}>
            {costData.length > 0 ? (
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
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} tickFormatter={(val) => `$${val}`} />
                <RechartsTooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value) => formatCurrency(value)}
                />
                <Legend verticalAlign="top" height={36} iconType="circle" />
                <Area type="monotone" dataKey="fuel" name="Fuel Costs" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorFuel)" />
                <Area type="monotone" dataKey="maintenance" name="Maintenance" stroke="#f59e0b" strokeWidth={2} fillOpacity={1} fill="url(#colorMaint)" />
              </AreaChart>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                No monthly cost log statistics recorded yet.
              </div>
            )}
          </ChartWrapper>
        </Card>

        {/* Vehicle Status Pie */}
        <Card>
          <CardHeader title="Fleet Status Breakdown" subtitle="Current status of all registered vehicles" />
          <ChartWrapper isLoading={loading} height={350}>
            {vehicleStatusData.length > 0 ? (
              <>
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
                    formatter={(value) => <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{value}</span>}
                  />
                </PieChart>
                <div className="absolute inset-0 top-[-30px] flex items-center justify-center pointer-events-none">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-slate-900 dark:text-white">{totalStatusVehicles}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Total</p>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                No active fleet vehicles status information.
              </div>
            )}
          </ChartWrapper>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Top Vehicles Chart */}
        <Card className="lg:col-span-2">
          <CardHeader title="Top Vehicles by Distance" subtitle="Total completed trip distance in kilometers" />
          <ChartWrapper isLoading={loading} height={300}>
            {topVehiclesData.length > 0 ? (
              <BarChart data={topVehiclesData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.2} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <RechartsTooltip 
                  cursor={{ fill: '#334155', opacity: 0.1 }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value) => [`${value} km`, 'Distance']}
                />
                <Legend verticalAlign="top" height={36} iconType="circle" />
                <Bar dataKey="distance" name="Distance (km)" fill="#10b981" radius={[4, 4, 0, 0]} barSize={25} />
              </BarChart>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                No vehicle trip history data found.
              </div>
            )}
          </ChartWrapper>
        </Card>

        {/* Recent Activities Feed */}
        <Card>
          <CardHeader title="Recent Activities" subtitle="System audit and state changes" />
          <div className="mt-4 flow-root max-h-[300px] overflow-y-auto pr-1">
            {stats.recentActivities && stats.recentActivities.length > 0 ? (
              <ul className="-mb-8">
                {stats.recentActivities.map((activity, activityIdx) => {
                  const meta = getActivityMeta(activity.action, activity.entity);
                  const Icon = meta.icon;
                  return (
                    <li key={activity.id}>
                      <div className="relative pb-8">
                        {activityIdx !== stats.recentActivities.length - 1 ? (
                          <span className="absolute left-5 top-5 -ml-px h-full w-0.5 bg-slate-200 dark:bg-slate-700" aria-hidden="true" />
                        ) : null}
                        <div className="relative flex space-x-3">
                          <div>
                            <span className={`
                              flex h-10 w-10 items-center justify-center rounded-full ring-8 ring-white dark:ring-slate-900
                              ${meta.color === 'blue' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/50 dark:text-blue-400' : ''}
                              ${meta.color === 'orange' ? 'bg-orange-100 text-orange-600 dark:bg-orange-900/50 dark:text-orange-400' : ''}
                              ${meta.color === 'green' ? 'bg-green-100 text-green-600 dark:bg-green-900/50 dark:text-green-400' : ''}
                              ${meta.color === 'red' ? 'bg-red-100 text-red-600 dark:bg-red-900/50 dark:text-red-400' : ''}
                              ${meta.color === 'purple' ? 'bg-purple-100 text-purple-600 dark:bg-purple-900/50 dark:text-purple-400' : ''}
                            `}>
                              <Icon size={20} />
                            </span>
                          </div>
                          <div className="flex min-w-0 flex-1 justify-between space-x-4 pt-1.5">
                            <div>
                              <p className="text-sm text-slate-700 dark:text-slate-300">
                                {activity.description}
                              </p>
                              <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                                By {activity.user_name || 'System'}
                              </p>
                            </div>
                            <div className="whitespace-nowrap text-right text-xs text-slate-500 dark:text-slate-400">
                              {formatDate(activity.created_at, true)}
                            </div>
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="text-center py-6 text-sm text-slate-500 dark:text-slate-400">
                No recent activity logged.
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Warnings & Alerts Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Maintenance Alerts */}
        <Card>
          <CardHeader title="Maintenance Reminders" subtitle="Vehicles with pending or overdue servicing" />
          <div className="mt-4 space-y-3">
            {stats.alerts?.maintenance && stats.alerts.maintenance.length > 0 ? (
              stats.alerts.maintenance.map((alert, idx) => (
                <div key={idx} className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 last:border-b-0 last:pb-0">
                  <div className="flex items-center gap-3">
                    <div className="bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400 p-2 rounded-lg">
                      <Wrench size={18} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">{alert.registration_number}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{alert.title}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge color={alert.days_remaining <= 0 ? 'red' : 'warning'}>
                      {alert.days_remaining <= 0 ? 'Overdue' : `${alert.days_remaining} days left`}
                    </Badge>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">{formatDate(alert.scheduled_date)}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-6 text-sm text-slate-500 dark:text-slate-400">
                All maintenance schedules up to date.
              </div>
            )}
          </div>
        </Card>

        {/* Document Expiry Alerts */}
        <Card>
          <CardHeader title="Document Expiry Alerts" subtitle="Vehicles with document renewals due soon" />
          <div className="mt-4 space-y-3">
            {stats.alerts?.documents && stats.alerts.documents.length > 0 ? (
              stats.alerts.documents.map((alert, idx) => (
                <div key={idx} className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 last:border-b-0 last:pb-0">
                  <div className="flex items-center gap-3">
                    <div className="bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400 p-2 rounded-lg">
                      <AlertCircle size={18} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">{alert.registration_number}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">{alert.document_type.replace('_', ' ')}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge color="red">
                      {alert.days_remaining <= 0 ? 'Expired' : `${alert.days_remaining} days`}
                    </Badge>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">{formatDate(alert.expiry_date)}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-6 text-sm text-slate-500 dark:text-slate-400">
                No document renewals required in next 30 days.
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
