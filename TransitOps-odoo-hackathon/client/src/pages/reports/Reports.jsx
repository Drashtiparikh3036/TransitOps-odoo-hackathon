import { useState, useEffect, useCallback } from 'react';
import { FileText, Calendar, Filter, Download } from 'lucide-react';
import { reportApi } from '../../api/report.api.js';
import { useNotification } from '../../hooks/useNotification.js';

import Button from '../../components/common/Button.jsx';
import Card, { CardHeader } from '../../components/common/Card.jsx';
import Select from '../../components/common/Select.jsx';
import Input from '../../components/common/Input.jsx';
import Table from '../../components/common/Table.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import PageLoader from '../../components/common/PageLoader.jsx';
import { formatCurrency, formatDate } from '../../utils/formatters.js';

const REPORT_TYPES = [
  { value: 'vehicle-utilization', label: 'Vehicle Utilization' },
  { value: 'fuel-consumption', label: 'Fuel Consumption' },
  { value: 'driver-performance', label: 'Driver Performance' },
  { value: 'trip-summary', label: 'Trip Summary' },
  { value: 'maintenance-summary', label: 'Maintenance Summary' },
  { value: 'expense-summary', label: 'Expense Summary' },
];

export default function Reports() {
  const { notifyError } = useNotification();
  
  const [reportType, setReportType] = useState('vehicle-utilization');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const generateReport = useCallback(async () => {
    try {
      setIsLoading(true);
      const params = {
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      };

      let res;
      switch (reportType) {
        case 'vehicle-utilization':
          res = await reportApi.getVehicleUtilization(params);
          break;
        case 'fuel-consumption':
          res = await reportApi.getFuelConsumption(params);
          break;
        case 'driver-performance':
          res = await reportApi.getDriverPerformance(params);
          break;
        case 'trip-summary':
          res = await reportApi.getTripSummary(params);
          break;
        case 'maintenance-summary':
          res = await reportApi.getMaintenanceSummary(params);
          break;
        case 'expense-summary':
          res = await reportApi.getExpenseSummary(params);
          break;
        default:
          return;
      }
      setData(res.data?.data || []);
    } catch (err) {
      notifyError('Failed to generate report records');
    } finally {
      setIsLoading(false);
    }
  }, [reportType, startDate, endDate, notifyError]);

  useEffect(() => {
    generateReport();
  }, [reportType, generateReport]);

  // Dynamic columns generator depending on active report tab
  const getColumns = () => {
    switch (reportType) {
      case 'vehicle-utilization':
        return [
          { key: 'registration_number', label: 'Vehicle Registration' },
          { key: 'make', label: 'Make' },
          { key: 'model', label: 'Model' },
          { key: 'trip_count', label: 'Total Trips Logged' },
          { key: 'distance_covered', label: 'Odometer (km)' },
        ];
      case 'fuel-consumption':
        return [
          { key: 'registration_number', label: 'Vehicle' },
          { key: 'total_liters', label: 'Liters Consumed', render: (val) => `${val || 0} L` },
          { key: 'total_cost', label: 'Total Expenditure', render: (val) => formatCurrency(val || 0) },
          { key: 'refuel_count', label: 'Refuel Logs Count' },
        ];
      case 'driver-performance':
        return [
          { key: 'driver_name', label: 'Driver Name' },
          { key: 'license_number', label: 'License' },
          { key: 'trip_count', label: 'Trips Dispatched' },
        ];
      case 'trip-summary':
        return [
          { key: 'trip_number', label: 'Trip #' },
          { key: 'driver_name', label: 'Driver' },
          { key: 'origin', label: 'Origin' },
          { key: 'destination', label: 'Destination' },
          { key: 'status', label: 'Status', render: (v) => (v || 'Scheduled').toUpperCase() },
        ];
      case 'maintenance-summary':
        return [
          { key: 'registration_number', label: 'Vehicle' },
          { key: 'type', label: 'Type', render: (v) => <span className="capitalize">{v}</span> },
          { key: 'cost', label: 'Cost Charged', render: (v) => formatCurrency(v || 0) },
          { key: 'scheduled_date', label: 'Completed Date', render: (v) => formatDate(v) },
        ];
      case 'expense-summary':
        return [
          { key: 'category', label: 'Category', render: (v) => <span className="capitalize">{v}</span> },
          { key: 'total_amount', label: 'Total Spent', render: (v) => formatCurrency(v || 0) },
          { key: 'expense_count', label: 'Receipt count' },
        ];
      default:
        return [];
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Operational Reports</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Query business intelligence matrices on vehicle wear, fuel economy, driver status and costs
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        {/* Controls Column */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader title="Report Parameters" />
            <div className="space-y-4">
              <Select
                label="Select Report"
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
                options={REPORT_TYPES}
              />
              <Input
                label="Start Date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
              <Input
                label="End Date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
              <Button variant="primary" fullWidth onClick={generateReport} leftIcon={<Filter size={16} />}>
                Filter / Run
              </Button>
            </div>
          </Card>
        </div>

        {/* Results Panel */}
        <div className="lg:col-span-3">
          <Card noPadding>
            <div className="flex items-center justify-between border-b border-slate-200 p-4 dark:border-slate-700">
              <h3 className="font-bold text-slate-900 dark:text-white">Report Output</h3>
            </div>
            
            {isLoading ? (
              <div className="py-20">
                <PageLoader />
              </div>
            ) : data.length > 0 ? (
              <Table 
                columns={getColumns()}
                data={data}
                isLoading={isLoading}
              />
            ) : (
              <div className="py-20">
                <EmptyState
                  icon={FileText}
                  title="No Data Returned"
                  description="Adjust your date parameters or register entries to query data stats."
                />
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
