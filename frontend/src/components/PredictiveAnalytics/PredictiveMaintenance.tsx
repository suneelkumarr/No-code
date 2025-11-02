import React, { useState, useEffect, useCallback } from 'react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import {
  Settings,
  AlertTriangle,
  Calendar,
  Clock,
  DollarSign,
  TrendingUp,
  Activity,
  Wrench,
  CheckCircle,
  XCircle,
  Filter,
  Download,
  RefreshCw
} from 'lucide-react';

interface Equipment {
  id: string;
  name: string;
  type: string;
  location: string;
  status: 'operational' | 'maintenance' | 'failed' | 'offline';
  failureProbability: number;
  lastMaintenance: Date;
  nextMaintenance: Date;
  operatingHours: number;
  efficiency: number;
  maintenanceCost: number;
}

interface MaintenancePrediction {
  equipmentId: string;
  equipmentName: string;
  failureProbability: number;
  predictedFailureDate: Date;
  maintenanceType: 'preventive' | 'predictive' | 'emergency';
  estimatedCost: number;
  downtime: number;
  severity: 'low' | 'medium' | 'high' | 'critical';
  recommendedActions: string[];
}

interface MaintenanceSchedule {
  id: string;
  equipmentId: string;
  equipmentName: string;
  date: Date;
  type: string;
  status: 'scheduled' | 'in-progress' | 'completed' | 'cancelled';
  technician: string;
  estimatedDuration: number;
  estimatedCost: number;
  description: string;
}

interface DowntimeForecast {
  date: Date;
  plannedDowntime: number;
  unplannedDowntime: number;
  totalDowntime: number;
  cost: number;
}

interface MaintenanceMetric {
  category: string;
  value: number;
  target: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
}

const PredictiveMaintenance: React.FC = () => {
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [predictions, setPredictions] = useState<MaintenancePrediction[]>([]);
  const [schedule, setSchedule] = useState<MaintenanceSchedule[]>([]);
  const [downtimeForecast, setDowntimeForecast] = useState<DowntimeForecast[]>([]);
  const [metrics, setMetrics] = useState<MaintenanceMetric[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'equipment' | 'predictions' | 'schedule' | 'analytics'>('overview');
  const [loading, setLoading] = useState(false);
  const [filterType, setFilterType] = useState<string>('all');
  const [selectedEquipment, setSelectedEquipment] = useState<string>('all');

  // Sample data
  useEffect(() => {
    const generateSampleData = () => {
      // Equipment data
      const equipmentData: Equipment[] = [
        {
          id: 'EQ001',
          name: 'Main Conveyor Belt A1',
          type: 'Conveyor',
          location: 'Production Line 1',
          status: 'operational',
          failureProbability: 0.15,
          lastMaintenance: new Date('2024-09-15'),
          nextMaintenance: new Date('2024-12-15'),
          operatingHours: 8760,
          efficiency: 94.5,
          maintenanceCost: 2500
        },
        {
          id: 'EQ002',
          name: 'Hydraulic Press HP-200',
          type: 'Press',
          location: 'Production Line 2',
          status: 'operational',
          failureProbability: 0.32,
          lastMaintenance: new Date('2024-10-01'),
          nextMaintenance: new Date('2024-11-15'),
          operatingHours: 12450,
          efficiency: 87.2,
          maintenanceCost: 4200
        },
        {
          id: 'EQ003',
          name: 'Cooling System CS-500',
          type: 'Cooling',
          location: 'Facility Main',
          status: 'maintenance',
          failureProbability: 0.68,
          lastMaintenance: new Date('2024-10-20'),
          nextMaintenance: new Date('2024-11-05'),
          operatingHours: 15200,
          efficiency: 78.9,
          maintenanceCost: 6800
        },
        {
          id: 'EQ004',
          name: 'Packaging Robot PR-300',
          type: 'Robot',
          location: 'Packaging Station',
          status: 'operational',
          failureProbability: 0.08,
          lastMaintenance: new Date('2024-10-10'),
          nextMaintenance: new Date('2025-01-10'),
          operatingHours: 6320,
          efficiency: 96.8,
          maintenanceCost: 1800
        },
        {
          id: 'EQ005',
          name: 'Generator GEN-750',
          type: 'Power',
          location: 'Utility Room',
          status: 'operational',
          failureProbability: 0.23,
          lastMaintenance: new Date('2024-09-01'),
          nextMaintenance: new Date('2024-12-01'),
          operatingHours: 21000,
          efficiency: 91.3,
          maintenanceCost: 5500
        }
      ];

      // Maintenance predictions
      const predictionsData: MaintenancePrediction[] = [
        {
          equipmentId: 'EQ003',
          equipmentName: 'Cooling System CS-500',
          failureProbability: 0.68,
          predictedFailureDate: new Date('2024-11-10'),
          maintenanceType: 'predictive',
          estimatedCost: 6800,
          downtime: 8,
          severity: 'high',
          recommendedActions: [
            'Replace cooling fan bearings',
            'Clean condenser coils',
            'Check refrigerant levels',
            'Inspect electrical connections'
          ]
        },
        {
          equipmentId: 'EQ002',
          equipmentName: 'Hydraulic Press HP-200',
          failureProbability: 0.32,
          predictedFailureDate: new Date('2024-11-20'),
          maintenanceType: 'preventive',
          estimatedCost: 3200,
          downtime: 4,
          severity: 'medium',
          recommendedActions: [
            'Change hydraulic fluid',
            'Inspect seals and hoses',
            'Calibrate pressure settings',
            'Test safety systems'
          ]
        },
        {
          equipmentId: 'EQ005',
          equipmentName: 'Generator GEN-750',
          failureProbability: 0.23,
          predictedFailureDate: new Date('2024-12-05'),
          maintenanceType: 'preventive',
          estimatedCost: 4100,
          downtime: 6,
          severity: 'medium',
          recommendedActions: [
            'Change engine oil and filters',
            'Test battery systems',
            'Inspect fuel lines',
            'Check voltage regulators'
          ]
        }
      ];

      // Maintenance schedule
      const scheduleData: MaintenanceSchedule[] = [
        {
          id: 'MS001',
          equipmentId: 'EQ003',
          equipmentName: 'Cooling System CS-500',
          date: new Date('2024-11-05'),
          type: 'Cooling System Overhaul',
          status: 'in-progress',
          technician: 'John Smith',
          estimatedDuration: 8,
          estimatedCost: 6800,
          description: 'Complete cooling system maintenance including fan replacement and coil cleaning'
        },
        {
          id: 'MS002',
          equipmentId: 'EQ002',
          equipmentName: 'Hydraulic Press HP-200',
          date: new Date('2024-11-15'),
          type: 'Hydraulic Service',
          status: 'scheduled',
          technician: 'Sarah Johnson',
          estimatedDuration: 4,
          estimatedCost: 3200,
          description: 'Hydraulic system maintenance including fluid change and seal inspection'
        },
        {
          id: 'MS003',
          equipmentId: 'EQ005',
          equipmentName: 'Generator GEN-750',
          date: new Date('2024-12-01'),
          type: 'Generator Service',
          status: 'scheduled',
          technician: 'Mike Wilson',
          estimatedDuration: 6,
          estimatedCost: 4100,
          description: 'Routine generator maintenance including oil change and system testing'
        },
        {
          id: 'MS004',
          equipmentId: 'EQ001',
          equipmentName: 'Main Conveyor Belt A1',
          date: new Date('2024-12-15'),
          type: 'Conveyor Belt Replacement',
          status: 'scheduled',
          technician: 'David Brown',
          estimatedDuration: 12,
          estimatedCost: 8500,
          description: 'Replace worn conveyor belt and tension system'
        }
      ];

      // Downtime forecast
      const downtimeData: DowntimeForecast[] = [];
      for (let i = 0; i < 30; i++) {
        const date = new Date();
        date.setDate(date.getDate() + i);
        downtimeData.push({
          date,
          plannedDowntime: Math.random() * 4 + 2,
          unplannedDowntime: Math.random() * 2,
          totalDowntime: 0,
          cost: 0
        });
      }
      downtimeData.forEach(day => {
        day.totalDowntime = day.plannedDowntime + day.unplannedDowntime;
        day.cost = day.totalDowntime * 1250; // $1250 per hour of downtime
      });

      // Maintenance metrics
      const metricsData: MaintenanceMetric[] = [
        { category: 'Equipment Uptime', value: 94.2, target: 95.0, unit: '%', trend: 'up' },
        { category: 'Mean Time Between Failures', value: 720, target: 750, unit: 'hours', trend: 'stable' },
        { category: 'Mean Time to Repair', value: 4.5, target: 4.0, unit: 'hours', trend: 'down' },
        { category: 'Maintenance Cost per Unit', value: 125, target: 120, unit: '$/unit', trend: 'up' },
        { category: 'Predictive Accuracy', value: 87.5, target: 90.0, unit: '%', trend: 'up' },
        { category: 'Emergency Repairs', value: 12, target: 8, unit: 'count', trend: 'down' }
      ];

      setEquipment(equipmentData);
      setPredictions(predictionsData);
      setSchedule(scheduleData);
      setDowntimeForecast(downtimeData);
      setMetrics(metricsData);
    };

    generateSampleData();
  }, []);

  const filteredEquipment = equipment.filter(eq => {
    if (filterType === 'all') return true;
    if (filterType === 'high-risk') return eq.failureProbability > 0.3;
    if (filterType === 'maintenance') return eq.status === 'maintenance';
    if (filterType === 'operational') return eq.status === 'operational';
    return eq.type === filterType;
  });

  const filteredSchedule = schedule.filter(item => {
    if (selectedEquipment === 'all') return true;
    return item.equipmentId === selectedEquipment;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'operational': return 'text-green-600';
      case 'maintenance': return 'text-yellow-600';
      case 'failed': return 'text-red-600';
      case 'offline': return 'text-gray-600';
      default: return 'text-gray-600';
    }
  };

  const getStatusBg = (status: string) => {
    switch (status) {
      case 'operational': return 'bg-green-100';
      case 'maintenance': return 'bg-yellow-100';
      case 'failed': return 'bg-red-100';
      case 'offline': return 'bg-gray-100';
      default: return 'bg-gray-100';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'low': return 'text-green-600';
      case 'medium': return 'text-yellow-600';
      case 'high': return 'text-orange-600';
      case 'critical': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getSeverityBg = (severity: string) => {
    switch (severity) {
      case 'low': return 'bg-green-100';
      case 'medium': return 'bg-yellow-100';
      case 'high': return 'bg-orange-100';
      case 'critical': return 'bg-red-100';
      default: return 'bg-gray-100';
    }
  };

  const handleRefresh = useCallback(() => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
    }, 1000);
  }, []);

  const handleExport = useCallback(() => {
    const csvData = filteredEquipment.map(eq => ({
      Equipment: eq.name,
      Type: eq.type,
      Location: eq.location,
      Status: eq.status,
      'Failure Probability': (eq.failureProbability * 100).toFixed(1) + '%',
      'Operating Hours': eq.operatingHours,
      Efficiency: eq.efficiency + '%',
      'Maintenance Cost': '$' + eq.maintenanceCost
    }));
    
    const csvContent = [
      Object.keys(csvData[0]).join(','),
      ...csvData.map(row => Object.values(row).join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'equipment-maintenance-data.csv';
    a.click();
    URL.revokeObjectURL(url);
  }, [filteredEquipment]);

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <Settings className="h-8 w-8 text-blue-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Equipment</p>
              <p className="text-2xl font-semibold text-gray-900">{equipment.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <AlertTriangle className="h-8 w-8 text-red-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">High Risk Equipment</p>
              <p className="text-2xl font-semibold text-gray-900">
                {equipment.filter(eq => eq.failureProbability > 0.3).length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <Calendar className="h-8 w-8 text-green-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Scheduled Maintenance</p>
              <p className="text-2xl font-semibold text-gray-900">
                {schedule.filter(s => s.status === 'scheduled').length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <DollarSign className="h-8 w-8 text-yellow-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Monthly Cost</p>
              <p className="text-2xl font-semibold text-gray-900">
                ${(equipment.reduce((sum, eq) => sum + eq.maintenanceCost, 0) / 12).toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Failure Probability Chart */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Equipment Failure Probability</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={equipment}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
            <YAxis />
            <Tooltip formatter={(value) => [(Number(value) * 100).toFixed(1) + '%', 'Failure Probability']} />
            <Bar dataKey="failureProbability" fill="#8884d8" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Equipment Status Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Equipment Status</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={[
                  { name: 'Operational', value: equipment.filter(eq => eq.status === 'operational').length, fill: '#10B981' },
                  { name: 'Maintenance', value: equipment.filter(eq => eq.status === 'maintenance').length, fill: '#F59E0B' },
                  { name: 'Failed', value: equipment.filter(eq => eq.status === 'failed').length, fill: '#EF4444' },
                  { name: 'Offline', value: equipment.filter(eq => eq.status === 'offline').length, fill: '#6B7280' }
                ]}
                cx="50%"
                cy="50%"
                outerRadius={80}
                dataKey="value"
                label
              >
                {[
                  { name: 'Operational', value: equipment.filter(eq => eq.status === 'operational').length, fill: '#10B981' },
                  { name: 'Maintenance', value: equipment.filter(eq => eq.status === 'maintenance').length, fill: '#F59E0B' },
                  { name: 'Failed', value: equipment.filter(eq => eq.status === 'failed').length, fill: '#EF4444' },
                  { name: 'Offline', value: equipment.filter(eq => eq.status === 'offline').length, fill: '#6B7280' }
                ].map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Maintenance Metrics</h3>
          <div className="space-y-4">
            {metrics.slice(0, 3).map((metric, index) => (
              <div key={index} className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-600">{metric.category}</span>
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-semibold text-gray-900">
                    {metric.value} {metric.unit}
                  </span>
                  <span className={`text-xs px-2 py-1 rounded ${
                    metric.trend === 'up' ? 'bg-green-100 text-green-700' :
                    metric.trend === 'down' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'
                  }`}>
                    {metric.trend === 'up' ? '↗' : metric.trend === 'down' ? '↘' : '→'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Predictions */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Maintenance Predictions</h3>
        <div className="space-y-4">
          {predictions.slice(0, 3).map((prediction, index) => (
            <div key={index} className="border rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-gray-900">{prediction.equipmentName}</h4>
                  <p className="text-sm text-gray-600">
                    {prediction.maintenanceType} • {prediction.predictedFailureDate.toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${getSeverityBg(prediction.severity)} ${getSeverityColor(prediction.severity)}`}>
                    {prediction.severity}
                  </span>
                  <p className="text-sm text-gray-600 mt-1">
                    {(prediction.failureProbability * 100).toFixed(0)}% risk
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderEquipment = () => (
    <div className="space-y-6">
      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="flex flex-wrap gap-4 items-center">
          <div className="flex items-center space-x-2">
            <Filter className="h-4 w-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-700">Filter:</span>
          </div>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-1 text-sm"
          >
            <option value="all">All Equipment</option>
            <option value="high-risk">High Risk (>30%)</option>
            <option value="operational">Operational</option>
            <option value="maintenance">In Maintenance</option>
            <option value="Conveyor">Conveyors</option>
            <option value="Press">Presses</option>
            <option value="Cooling">Cooling Systems</option>
            <option value="Robot">Robots</option>
            <option value="Power">Power Equipment</option>
          </select>

          <button
            onClick={handleRefresh}
            disabled={loading}
            className="flex items-center space-x-2 px-3 py-1 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          <button
            onClick={handleExport}
            className="flex items-center space-x-2 px-3 py-1 bg-green-600 text-white rounded-md hover:bg-green-700"
          >
            <Download className="h-4 w-4" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* Equipment Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredEquipment.map((eq) => (
          <div key={eq.id} className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-medium text-gray-900">{eq.name}</h3>
              <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusBg(eq.status)} ${getStatusColor(eq.status)}`}>
                {eq.status}
              </span>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Type:</span>
                <span className="text-sm font-medium">{eq.type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Location:</span>
                <span className="text-sm font-medium">{eq.location}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Operating Hours:</span>
                <span className="text-sm font-medium">{eq.operatingHours.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Efficiency:</span>
                <span className="text-sm font-medium">{eq.efficiency}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Failure Risk:</span>
                <span className={`text-sm font-medium ${
                  eq.failureProbability > 0.5 ? 'text-red-600' :
                  eq.failureProbability > 0.3 ? 'text-yellow-600' : 'text-green-600'
                }`}>
                  {(eq.failureProbability * 100).toFixed(1)}%
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Next Maintenance:</span>
                <span className="text-sm font-medium">{eq.nextMaintenance.toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Monthly Cost:</span>
                <span className="text-sm font-medium">${eq.maintenanceCost.toLocaleString()}</span>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${
                    eq.failureProbability > 0.5 ? 'bg-red-500' :
                    eq.failureProbability > 0.3 ? 'bg-yellow-500' : 'bg-green-500'
                  }`}
                  style={{ width: `${eq.failureProbability * 100}%` }}
                ></div>
              </div>
              <p className="text-xs text-gray-500 mt-1">Failure Probability</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderPredictions = () => (
    <div className="space-y-6">
      {/* Prediction Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <AlertTriangle className="h-8 w-8 text-red-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Critical Predictions</p>
              <p className="text-2xl font-semibold text-gray-900">
                {predictions.filter(p => p.severity === 'critical').length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <Clock className="h-8 w-8 text-yellow-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">High Priority</p>
              <p className="text-2xl font-semibold text-gray-900">
                {predictions.filter(p => p.severity === 'high').length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <DollarSign className="h-8 w-8 text-green-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Predicted Cost</p>
              <p className="text-2xl font-semibold text-gray-900">
                ${predictions.reduce((sum, p) => sum + p.estimatedCost, 0).toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <Activity className="h-8 w-8 text-blue-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Downtime</p>
              <p className="text-2xl font-semibold text-gray-900">
                {predictions.reduce((sum, p) => sum + p.downtime, 0)}h
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Predictions */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-medium text-gray-900 mb-6">Maintenance Predictions</h3>
        <div className="space-y-6">
          {predictions.map((prediction, index) => (
            <div key={index} className="border rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h4 className="text-lg font-medium text-gray-900">{prediction.equipmentName}</h4>
                  <p className="text-sm text-gray-600">
                    {prediction.maintenanceType} • Predicted failure: {prediction.predictedFailureDate.toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right">
                  <span className={`px-3 py-1 rounded text-sm font-medium ${getSeverityBg(prediction.severity)} ${getSeverityColor(prediction.severity)}`}>
                    {prediction.severity.toUpperCase()}
                  </span>
                  <p className="text-sm text-gray-600 mt-1">
                    {(prediction.failureProbability * 100).toFixed(0)}% failure probability
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div className="bg-gray-50 p-3 rounded">
                  <p className="text-xs text-gray-600">Estimated Cost</p>
                  <p className="text-lg font-semibold text-gray-900">${prediction.estimatedCost.toLocaleString()}</p>
                </div>
                <div className="bg-gray-50 p-3 rounded">
                  <p className="text-xs text-gray-600">Downtime</p>
                  <p className="text-lg font-semibold text-gray-900">{prediction.downtime} hours</p>
                </div>
                <div className="bg-gray-50 p-3 rounded">
                  <p className="text-xs text-gray-600">Maintenance Type</p>
                  <p className="text-lg font-semibold text-gray-900 capitalize">{prediction.maintenanceType}</p>
                </div>
              </div>

              <div>
                <h5 className="font-medium text-gray-900 mb-2">Recommended Actions:</h5>
                <ul className="list-disc list-inside space-y-1">
                  {prediction.recommendedActions.map((action, actionIndex) => (
                    <li key={actionIndex} className="text-sm text-gray-600">{action}</li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Prediction Timeline */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Prediction Timeline</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={predictions.map((p, i) => ({
            ...p,
            index: i + 1,
            probability: p.failureProbability * 100
          }))}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="equipmentName" angle={-45} textAnchor="end" height={100} />
            <YAxis />
            <Tooltip 
              formatter={(value, name) => [
                name === 'probability' ? value + '%' : value,
                name === 'probability' ? 'Failure Probability' : name
              ]}
            />
            <Line type="monotone" dataKey="probability" stroke="#8884d8" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );

  const renderSchedule = () => (
    <div className="space-y-6">
      {/* Schedule Controls */}
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="flex flex-wrap gap-4 items-center">
          <div className="flex items-center space-x-2">
            <Calendar className="h-4 w-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-700">Filter by Equipment:</span>
          </div>
          <select
            value={selectedEquipment}
            onChange={(e) => setSelectedEquipment(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-1 text-sm"
          >
            <option value="all">All Equipment</option>
            {equipment.map(eq => (
              <option key={eq.id} value={eq.id}>{eq.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Schedule Calendar View */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-medium text-gray-900 mb-6">Maintenance Schedule</h3>
        <div className="space-y-4">
          {filteredSchedule.map((item) => (
            <div key={item.id} className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h4 className="font-medium text-gray-900">{item.equipmentName}</h4>
                  <p className="text-sm text-gray-600">{item.type}</p>
                </div>
                <div className="text-right">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    item.status === 'completed' ? 'bg-green-100 text-green-700' :
                    item.status === 'in-progress' ? 'bg-blue-100 text-blue-700' :
                    item.status === 'scheduled' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-700'
                  }`}>
                    {item.status}
                  </span>
                  <p className="text-sm text-gray-600 mt-1">{item.date.toLocaleDateString()}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-3">
                <div>
                  <p className="text-xs text-gray-600">Technician</p>
                  <p className="text-sm font-medium">{item.technician}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600">Duration</p>
                  <p className="text-sm font-medium">{item.estimatedDuration} hours</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600">Estimated Cost</p>
                  <p className="text-sm font-medium">${item.estimatedCost.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600">Progress</p>
                  <div className="flex items-center space-x-2">
                    <div className="w-16 bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          item.status === 'completed' ? 'bg-green-500' :
                          item.status === 'in-progress' ? 'bg-blue-500' : 'bg-gray-400'
                        }`}
                        style={{ 
                          width: item.status === 'completed' ? '100%' : 
                                 item.status === 'in-progress' ? '60%' : '0%' 
                        }}
                      ></div>
                    </div>
                    <span className="text-xs text-gray-600">
                      {item.status === 'completed' ? '100%' : 
                       item.status === 'in-progress' ? '60%' : '0%'}
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-sm text-gray-600">{item.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Schedule Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Schedule Status</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={[
                  { name: 'Scheduled', value: schedule.filter(s => s.status === 'scheduled').length, fill: '#F59E0B' },
                  { name: 'In Progress', value: schedule.filter(s => s.status === 'in-progress').length, fill: '#3B82F6' },
                  { name: 'Completed', value: schedule.filter(s => s.status === 'completed').length, fill: '#10B981' },
                  { name: 'Cancelled', value: schedule.filter(s => s.status === 'cancelled').length, fill: '#EF4444' }
                ]}
                cx="50%"
                cy="50%"
                outerRadius={80}
                dataKey="value"
                label
              >
                {[
                  { name: 'Scheduled', value: schedule.filter(s => s.status === 'scheduled').length, fill: '#F59E0B' },
                  { name: 'In Progress', value: schedule.filter(s => s.status === 'in-progress').length, fill: '#3B82F6' },
                  { name: 'Completed', value: schedule.filter(s => s.status === 'completed').length, fill: '#10B981' },
                  { name: 'Cancelled', value: schedule.filter(s => s.status === 'cancelled').length, fill: '#EF4444' }
                ].map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Upcoming Maintenance</h3>
          <div className="space-y-3">
            {schedule
              .filter(s => s.status === 'scheduled' || s.status === 'in-progress')
              .sort((a, b) => a.date.getTime() - b.date.getTime())
              .slice(0, 5)
              .map((item, index) => (
                <div key={index} className="flex items-center justify-between py-2">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{item.equipmentName}</p>
                    <p className="text-xs text-gray-600">{item.type}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">{item.date.toLocaleDateString()}</p>
                    <p className="text-xs text-gray-600">{item.technician}</p>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderAnalytics = () => (
    <div className="space-y-6">
      {/* Maintenance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {metrics.map((metric, index) => (
          <div key={index} className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{metric.category}</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {metric.value} {metric.unit}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-600">Target: {metric.target} {metric.unit}</p>
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                  metric.trend === 'up' && metric.category.includes('Uptime') ? 'bg-green-100 text-green-700' :
                  metric.trend === 'up' && metric.category.includes('Cost') ? 'bg-red-100 text-red-700' :
                  metric.trend === 'down' && metric.category.includes('Cost') ? 'bg-green-100 text-green-700' :
                  metric.trend === 'down' && metric.category.includes('Uptime') ? 'bg-red-100 text-red-700' :
                  'bg-gray-100 text-gray-700'
                }`}>
                  {metric.trend === 'up' ? '↗' : metric.trend === 'down' ? '↘' : '→'}
                </span>
              </div>
            </div>
            <div className="mt-4">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${
                    metric.value >= metric.target ? 'bg-green-500' : 
                    metric.value >= metric.target * 0.9 ? 'bg-yellow-500' : 'bg-red-500'
                  }`}
                  style={{ width: `${Math.min((metric.value / metric.target) * 100, 100)}%` }}
                ></div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Downtime Forecast */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-medium text-gray-900 mb-4">30-Day Downtime Forecast</h3>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={downtimeForecast.slice(0, 30)}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="date" 
              tickFormatter={(date) => new Date(date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
            />
            <YAxis />
            <Tooltip 
              labelFormatter={(date) => new Date(date).toLocaleDateString()}
              formatter={(value, name) => [
                name === 'cost' ? `$${value.toLocaleString()}` : `${value.toFixed(1)}h`,
                name === 'plannedDowntime' ? 'Planned Downtime' :
                name === 'unplannedDowntime' ? 'Unplanned Downtime' : 'Total Downtime'
              ]}
            />
            <Legend />
            <Area 
              type="monotone" 
              dataKey="plannedDowntime" 
              stackId="1" 
              stroke="#3B82F6" 
              fill="#3B82F6" 
              fillOpacity={0.6}
            />
            <Area 
              type="monotone" 
              dataKey="unplannedDowntime" 
              stackId="1" 
              stroke="#EF4444" 
              fill="#EF4444" 
              fillOpacity={0.6}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Cost Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Maintenance Cost by Equipment Type</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={equipment.reduce((acc, eq) => {
              const existing = acc.find(item => item.type === eq.type);
              if (existing) {
                existing.cost += eq.maintenanceCost;
                existing.count += 1;
              } else {
                acc.push({ type: eq.type, cost: eq.maintenanceCost, count: 1 });
              }
              return acc;
            }, [] as Array<{type: string, cost: number, count: number}>)}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="type" />
              <YAxis />
              <Tooltip formatter={(value) => [`$${value.toLocaleString()}`, 'Total Cost']} />
              <Bar dataKey="cost" fill="#8884d8" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Efficiency vs Failure Risk</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={equipment}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
              <YAxis yAxisId="left" />
              <YAxis yAxisId="right" orientation="right" />
              <Tooltip />
              <Bar yAxisId="left" dataKey="efficiency" fill="#10B981" name="Efficiency %" />
              <Bar yAxisId="right" dataKey="failureProbability" fill="#EF4444" name="Failure Risk" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Performance Trends */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Key Performance Indicators</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-green-50 p-4 rounded-lg">
            <div className="flex items-center">
              <TrendingUp className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-green-700">MTBF</p>
                <p className="text-2xl font-bold text-green-900">720h</p>
                <p className="text-xs text-green-600">Target: 750h</p>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="flex items-center">
              <Clock className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-blue-700">MTTR</p>
                <p className="text-2xl font-bold text-blue-900">4.5h</p>
                <p className="text-xs text-blue-600">Target: 4.0h</p>
              </div>
            </div>
          </div>

          <div className="bg-yellow-50 p-4 rounded-lg">
            <div className="flex items-center">
              <Settings className="h-8 w-8 text-yellow-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-yellow-700">Uptime</p>
                <p className="text-2xl font-bold text-yellow-900">94.2%</p>
                <p className="text-xs text-yellow-600">Target: 95.0%</p>
              </div>
            </div>
          </div>

          <div className="bg-purple-50 p-4 rounded-lg">
            <div className="flex items-center">
              <CheckCircle className="h-8 w-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-purple-700">Accuracy</p>
                <p className="text-2xl font-bold text-purple-900">87.5%</p>
                <p className="text-xs text-purple-600">Target: 90.0%</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Activity },
    { id: 'equipment', label: 'Equipment', icon: Settings },
    { id: 'predictions', label: 'Predictions', icon: AlertTriangle },
    { id: 'schedule', label: 'Schedule', icon: Calendar },
    { id: 'analytics', label: 'Analytics', icon: TrendingUp }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-lg shadow">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Predictive Maintenance</h1>
            <p className="text-gray-600">Monitor equipment health and predict maintenance needs</p>
          </div>
          <div className="flex items-center space-x-2">
            <Wrench className="h-8 w-8 text-blue-600" />
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-6">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm ${
                      activeTab === tab.id
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && renderOverview()}
      {activeTab === 'equipment' && renderEquipment()}
      {activeTab === 'predictions' && renderPredictions()}
      {activeTab === 'schedule' && renderSchedule()}
      {activeTab === 'analytics' && renderAnalytics()}
    </div>
  );
};

export default PredictiveMaintenance;