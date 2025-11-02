import React, { useState, useEffect, useRef } from 'react';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import './PerformanceDashboard.css';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

interface MetricData {
  timestamp: string;
  value: number;
  [key: string]: any;
}

interface DashboardProps {
  userId?: string;
  timeRange?: string;
  realTimeEnabled?: boolean;
}

const PerformanceDashboard: React.FC<DashboardProps> = ({
  userId = 'default',
  timeRange = '1h',
  realTimeEnabled = true,
}) => {
  const [metrics, setMetrics] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [selectedDashboard, setSelectedDashboard] = useState('system');
  const [timeRangeState, setTimeRangeState] = useState(timeRange);
  const wsRef = useRef<WebSocket | null>(null);

  const dashboardTypes = [
    { id: 'system', name: 'System Overview', icon: '🖥️' },
    { id: 'application', name: 'Application Performance', icon: '⚡' },
    { id: 'user-behavior', name: 'User Behavior', icon: '👤' },
    { id: 'alerts', name: 'Alerts & Incidents', icon: '🚨' },
    { id: 'capacity', name: 'Capacity Planning', icon: '📊' },
    { id: 'tracing', name: 'Distributed Tracing', icon: '🔗' },
    { id: 'custom', name: 'Custom Metrics', icon: '📈' },
  ];

  useEffect(() => {
    fetchDashboardData();
    
    if (realTimeEnabled) {
      initializeWebSocket();
    }

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [selectedDashboard, timeRangeState, realTimeEnabled]);

  const initializeWebSocket = () => {
    try {
      const ws = new WebSocket(`ws://localhost:3001/ws/metrics?userId=${userId}`);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log('WebSocket connected for real-time metrics');
      };

      ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        setMetrics((prev: any) => ({
          ...prev,
          realTimeData: data,
        }));
      };

      ws.onclose = () => {
        console.log('WebSocket disconnected, attempting to reconnect...');
        setTimeout(initializeWebSocket, 5000);
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
      };
    } catch (error) {
      console.error('Failed to initialize WebSocket:', error);
    }
  };

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/monitoring/dashboard/${selectedDashboard}?timeRange=${timeRangeState}&userId=${userId}`);
      const data = await response.json();
      setMetrics(data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderSystemOverview = () => {
    const systemMetrics = metrics.systemMetrics || [];
    
    const cpuData = {
      labels: systemMetrics.map((m: any) => new Date(m.recorded_at).toLocaleTimeString()),
      datasets: [
        {
          label: 'CPU Usage (%)',
          data: systemMetrics.map((m: any) => m.cpu_usage),
          borderColor: 'rgb(255, 99, 132)',
          backgroundColor: 'rgba(255, 99, 132, 0.2)',
          tension: 0.1,
        },
      ],
    };

    const memoryData = {
      labels: systemMetrics.map((m: any) => new Date(m.recorded_at).toLocaleTimeString()),
      datasets: [
        {
          label: 'Memory Usage (%)',
          data: systemMetrics.map((m: any) => m.memory_usage),
          borderColor: 'rgb(54, 162, 235)',
          backgroundColor: 'rgba(54, 162, 235, 0.2)',
          tension: 0.1,
        },
      ],
    };

    return (
      <div className="dashboard-grid">
        <div className="metric-card">
          <h3>CPU Usage</h3>
          <Line data={cpuData} options={{ responsive: true, maintainAspectRatio: false }} />
        </div>
        <div className="metric-card">
          <h3>Memory Usage</h3>
          <Line data={memoryData} options={{ responsive: true, maintainAspectRatio: false }} />
        </div>
        <div className="metric-card">
          <h3>System Health Summary</h3>
          <div className="health-summary">
            {systemMetrics.length > 0 && (
              <div className="health-stats">
                <div className="stat">
                  <span className="stat-label">Avg CPU:</span>
                  <span className="stat-value">
                    {(systemMetrics.reduce((sum: number, m: any) => sum + m.cpu_usage, 0) / systemMetrics.length).toFixed(1)}%
                  </span>
                </div>
                <div className="stat">
                  <span className="stat-label">Avg Memory:</span>
                  <span className="stat-value">
                    {(systemMetrics.reduce((sum: number, m: any) => sum + m.memory_usage, 0) / systemMetrics.length).toFixed(1)}%
                  </span>
                </div>
                <div className="stat">
                  <span className="stat-label">Active Hosts:</span>
                  <span className="stat-value">
                    {[...new Set(systemMetrics.map((m: any) => m.host_name))].length}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderApplicationPerformance = () => {
    const appSummary = metrics.applicationSummary || [];
    const appMetrics = metrics.applicationMetrics || [];

    const responseTimeData = {
      labels: appSummary.map((item: any) => item.service_name),
      datasets: [
        {
          label: 'Avg Response Time (ms)',
          data: appSummary.map((item: any) => item.avg_response_time),
          backgroundColor: 'rgba(75, 192, 192, 0.6)',
          borderColor: 'rgba(75, 192, 192, 1)',
          borderWidth: 1,
        },
      ],
    };

    const errorRateData = {
      labels: appSummary.map((item: any) => item.service_name),
      datasets: [
        {
          label: 'Error Rate (%)',
          data: appSummary.map((item: any) => item.error_rate),
          backgroundColor: appSummary.map((item: any) => 
            item.error_rate > 5 ? 'rgba(255, 99, 132, 0.6)' : 'rgba(54, 162, 235, 0.6)'
          ),
        },
      ],
    };

    return (
      <div className="dashboard-grid">
        <div className="metric-card">
          <h3>Response Time by Service</h3>
          <Bar data={responseTimeData} options={{ responsive: true, maintainAspectRatio: false }} />
        </div>
        <div className="metric-card">
          <h3>Error Rate by Service</h3>
          <Bar data={errorRateData} options={{ responsive: true, maintainAspectRatio: false }} />
        </div>
        <div className="metric-card">
          <h3>Performance Metrics</h3>
          <div className="performance-metrics">
            {appSummary.map((service: any) => (
              <div key={service.service_name} className="service-metric">
                <h4>{service.service_name}</h4>
                <div className="metric-row">
                  <span>Total Requests:</span>
                  <span>{service.total_requests.toLocaleString()}</span>
                </div>
                <div className="metric-row">
                  <span>P95 Response Time:</span>
                  <span>{service.p95_response_time?.toFixed(0)}ms</span>
                </div>
                <div className="metric-row">
                  <span>Cache Hit Rate:</span>
                  <span>{service.cache_hit_rate?.toFixed(1)}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderUserBehavior = () => {
    const behaviorData = metrics.userBehavior || [];
    const sessionData = metrics.sessionRecordings || [];

    const deviceData = {
      labels: ['Desktop', 'Mobile', 'Tablet'],
      datasets: [
        {
          data: [
            behaviorData.filter((b: any) => b.device_type === 'desktop').length,
            behaviorData.filter((b: any) => b.device_type === 'mobile').length,
            behaviorData.filter((b: any) => b.device_type === 'tablet').length,
          ],
          backgroundColor: [
            'rgba(255, 99, 132, 0.8)',
            'rgba(54, 162, 235, 0.8)',
            'rgba(255, 205, 86, 0.8)',
          ],
        },
      ],
    };

    return (
      <div className="dashboard-grid">
        <div className="metric-card">
          <h3>Device Type Distribution</h3>
          <Doughnut data={deviceData} options={{ responsive: true, maintainAspectRatio: false }} />
        </div>
        <div className="metric-card">
          <h3>User Engagement Metrics</h3>
          <div className="engagement-metrics">
            <div className="engagement-stat">
              <span className="stat-label">Total Sessions:</span>
              <span className="stat-value">{sessionData.length}</span>
            </div>
            <div className="engagement-stat">
              <span className="stat-label">Avg Session Duration:</span>
              <span className="stat-value">
                {sessionData.length > 0 
                  ? Math.round(sessionData.reduce((sum: number, s: any) => sum + (s.duration_seconds || 0), 0) / sessionData.length)
                  : 0} seconds
              </span>
            </div>
            <div className="engagement-stat">
              <span className="stat-label">Avg User Satisfaction:</span>
              <span className="stat-value">
                {sessionData.length > 0 
                  ? (sessionData.reduce((sum: number, s: any) => sum + (s.user_satisfaction_score || 0), 0) / sessionData.length).toFixed(1)
                  : 0}/5
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderAlerts = () => {
    const activeAlerts = metrics.activeAlerts || [];
    const recentAlerts = metrics.recentAlerts || [];

    const getSeverityColor = (severity: string) => {
      switch (severity.toLowerCase()) {
        case 'critical': return '#ff4757';
        case 'warning': return '#ffa502';
        case 'info': return '#3742fa';
        default: return '#747d8c';
      }
    };

    return (
      <div className="dashboard-grid">
        <div className="metric-card">
          <h3>Active Alerts</h3>
          <div className="alerts-list">
            {activeAlerts.map((alert: any) => (
              <div key={alert.id} className="alert-item" style={{ borderLeftColor: getSeverityColor(alert.severity) }}>
                <div className="alert-header">
                  <span className="alert-severity" style={{ backgroundColor: getSeverityColor(alert.severity) }}>
                    {alert.severity.toUpperCase()}
                  </span>
                  <span className="alert-title">{alert.title}</span>
                </div>
                <p className="alert-message">{alert.message}</p>
                <div className="alert-meta">
                  <span>Created: {new Date(alert.created_at).toLocaleString()}</span>
                  <button className="acknowledge-btn" onClick={() => acknowledgeAlert(alert.id)}>
                    Acknowledge
                  </button>
                </div>
              </div>
            ))}
            {activeAlerts.length === 0 && (
              <p className="no-alerts">No active alerts 🎉</p>
            )}
          </div>
        </div>
        <div className="metric-card">
          <h3>Alert Statistics</h3>
          <div className="alert-stats">
            <div className="stat">
              <span className="stat-label">Critical Alerts:</span>
              <span className="stat-value critical">
                {activeAlerts.filter((a: any) => a.severity === 'critical').length}
              </span>
            </div>
            <div className="stat">
              <span className="stat-label">Warning Alerts:</span>
              <span className="stat-value warning">
                {activeAlerts.filter((a: any) => a.severity === 'warning').length}
              </span>
            </div>
            <div className="stat">
              <span className="stat-label">Resolved Today:</span>
              <span className="stat-value">
                {recentAlerts.filter((a: any) => 
                  new Date(a.resolved_at).toDateString() === new Date().toDateString()
                ).length}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderCapacityPlanning = () => {
    const capacityForecasts = metrics.capacityForecasts || [];

    return (
      <div className="dashboard-grid">
        <div className="metric-card">
          <h3>Capacity Forecasts</h3>
          <div className="forecasts-list">
            {capacityForecasts.map((forecast: any) => (
              <div key={forecast.metricName} className="forecast-item">
                <h4>{forecast.metricName}</h4>
                <div className="forecast-details">
                  <div className="forecast-stat">
                    <span>Current Value:</span>
                    <span>{forecast.currentValue?.toFixed(2)}</span>
                  </div>
                  <div className="forecast-stat">
                    <span>Predicted Value:</span>
                    <span>{forecast.predictedValue?.toFixed(2)}</span>
                  </div>
                  <div className="forecast-stat">
                    <span>Growth Rate:</span>
                    <span className={forecast.growthRate > 0 ? 'positive' : 'negative'}>
                      {forecast.growthRate?.toFixed(2)}%
                    </span>
                  </div>
                  <div className="forecast-stat">
                    <span>Confidence:</span>
                    <span>{forecast.confidenceLevel}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderDistributedTracing = () => {
    const traces = metrics.traces || [];

    return (
      <div className="dashboard-grid">
        <div className="metric-card">
          <h3>Recent Traces</h3>
          <div className="traces-list">
            {traces.map((trace: any) => (
              <div key={trace.trace_id} className="trace-item">
                <div className="trace-header">
                  <span className="trace-id">{trace.trace_id}</span>
                  <span className={`trace-status trace-${trace.status}`}>
                    {trace.status.toUpperCase()}
                  </span>
                </div>
                <div className="trace-spans">
                  {trace.spans?.map((span: any) => (
                    <div key={span.span_id} className="span-item">
                      <span className="span-service">{span.service_name}</span>
                      <span className="span-operation">{span.operation_name}</span>
                      <span className="span-duration">{span.duration_ms}ms</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderCustomMetrics = () => {
    const customMetrics = metrics.customMetrics || [];

    return (
      <div className="dashboard-grid">
        <div className="metric-card">
          <h3>Custom Metrics Overview</h3>
          <div className="custom-metrics-list">
            {customMetrics.map((metric: any) => (
              <div key={metric.metric_name} className="metric-item">
                <div className="metric-header">
                  <span className="metric-name">{metric.metric_name}</span>
                  <span className="metric-type">{metric.metric_type}</span>
                </div>
                <div className="metric-values">
                  <div className="metric-value">
                    <span>Current:</span>
                    <span>{metric.avg_value?.toFixed(2)} {metric.unit_of_measurement}</span>
                  </div>
                  <div className="metric-value">
                    <span>Target:</span>
                    <span>{metric.target_value} {metric.unit_of_measurement}</span>
                  </div>
                </div>
                <div className="metric-performance">
                  <span className="performance-indicator">
                    {metric.avg_value > metric.target_value ? '🔴' : '🟢'}
                  </span>
                  <span className="performance-text">
                    {metric.avg_value > metric.target_value ? 'Above Target' : 'Within Target'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderDashboardContent = () => {
    switch (selectedDashboard) {
      case 'system': return renderSystemOverview();
      case 'application': return renderApplicationPerformance();
      case 'user-behavior': return renderUserBehavior();
      case 'alerts': return renderAlerts();
      case 'capacity': return renderCapacityPlanning();
      case 'tracing': return renderDistributedTracing();
      case 'custom': return renderCustomMetrics();
      default: return renderSystemOverview();
    }
  };

  const acknowledgeAlert = async (alertId: string) => {
    try {
      await fetch(`/api/monitoring/alerts/${alertId}/acknowledge`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      });
      fetchDashboardData(); // Refresh data
    } catch (error) {
      console.error('Error acknowledging alert:', error);
    }
  };

  if (loading) {
    return (
      <div className="performance-dashboard loading">
        <div className="loading-spinner">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="performance-dashboard">
      <div className="dashboard-header">
        <h1>Performance Monitoring Dashboard</h1>
        <div className="dashboard-controls">
          <select 
            value={timeRangeState} 
            onChange={(e) => setTimeRangeState(e.target.value)}
            className="time-range-select"
          >
            <option value="15m">Last 15 minutes</option>
            <option value="1h">Last hour</option>
            <option value="6h">Last 6 hours</option>
            <option value="24h">Last 24 hours</option>
            <option value="7d">Last 7 days</option>
          </select>
          <button onClick={fetchDashboardData} className="refresh-btn">
            🔄 Refresh
          </button>
        </div>
      </div>

      <div className="dashboard-navigation">
        {dashboardTypes.map((type) => (
          <button
            key={type.id}
            className={`nav-button ${selectedDashboard === type.id ? 'active' : ''}`}
            onClick={() => setSelectedDashboard(type.id)}
          >
            <span className="nav-icon">{type.icon}</span>
            <span className="nav-text">{type.name}</span>
          </button>
        ))}
      </div>

      <div className="dashboard-content">
        {renderDashboardContent()}
      </div>

      {metrics.realTimeData && (
        <div className="realtime-indicator">
          <span className="realtime-dot"></span>
          Live Data
        </div>
      )}
    </div>
  );
};

export default PerformanceDashboard;