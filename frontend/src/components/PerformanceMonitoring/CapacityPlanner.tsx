import React, { useState, useEffect } from 'react';
import { Line, Bar } from 'react-chartjs-2';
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
} from 'chart.js';
import './CapacityPlanner.css';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface ForecastData {
  metricName: string;
  period: string;
  currentValue: number;
  predictedValue: number;
  confidenceLevel: number;
  growthRate: number;
  trendAnalysis: {
    trend: 'increasing' | 'decreasing' | 'stable';
    slope: number;
    intercept: number;
    rSquared: number;
  };
}

interface CapacityRecommendation {
  id: string;
  metricName: string;
  recommendation: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  estimatedCost: number;
  timeframe: string;
  description: string;
  actions: string[];
}

interface CapacityPlannerProps {
  userId?: string;
}

const CapacityPlanner: React.FC<CapacityPlannerProps> = ({
  userId = 'default',
}) => {
  const [forecasts, setForecasts] = useState<ForecastData[]>([]);
  const [recommendations, setRecommendations] = useState<CapacityRecommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMetric, setSelectedMetric] = useState<string>('');
  const [selectedPeriod, setSelectedPeriod] = useState<string>('1 month');
  const [historicalData, setHistoricalData] = useState<any[]>([]);
  const [showRecommendationModal, setShowRecommendationModal] = useState(false);
  const [newRecommendation, setNewRecommendation] = useState<Partial<CapacityRecommendation>>({});

  useEffect(() => {
    fetchCapacityData();
  }, [selectedMetric, selectedPeriod]);

  const fetchCapacityData = async () => {
    setLoading(true);
    try {
      // Fetch forecasts
      const forecastResponse = await fetch(`/api/monitoring/capacity/forecasts?metric=${selectedMetric}&period=${selectedPeriod}&userId=${userId}`);
      const forecastData = await forecastResponse.json();
      setForecasts(forecastData.forecasts || []);

      // Fetch recommendations
      const recommendationsResponse = await fetch(`/api/monitoring/capacity/recommendations?userId=${userId}`);
      const recommendationsData = await recommendationsResponse.json();
      setRecommendations(recommendationsData.recommendations || []);

      // Fetch historical data for charts
      const historicalResponse = await fetch(`/api/monitoring/custom-metrics?timeRange=6months&userId=${userId}`);
      const historicalData = await historicalResponse.json();
      setHistoricalData(historicalData.metrics || []);
    } catch (error) {
      console.error('Error fetching capacity data:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateForecast = async (metricName: string, period: string) => {
    try {
      const response = await fetch('/api/monitoring/capacity/forecast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ metricName, period, userId }),
      });
      
      if (response.ok) {
        fetchCapacityData();
      }
    } catch (error) {
      console.error('Error generating forecast:', error);
    }
  };

  const createRecommendation = async (recommendation: Partial<CapacityRecommendation>) => {
    try {
      const response = await fetch('/api/monitoring/capacity/recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...recommendation, userId }),
      });
      
      if (response.ok) {
        fetchCapacityData();
        setShowRecommendationModal(false);
        setNewRecommendation({});
      }
    } catch (error) {
      console.error('Error creating recommendation:', error);
    }
  };

  const getPriorityColor = (priority: string): string => {
    switch (priority.toLowerCase()) {
      case 'critical': return '#e74c3c';
      case 'high': return '#f39c12';
      case 'medium': return '#f1c40f';
      case 'low': return '#3498db';
      default: return '#95a5a6';
    }
  };

  const getPriorityIcon = (priority: string): string => {
    switch (priority.toLowerCase()) {
      case 'critical': return '🚨';
      case 'high': return '⚠️';
      case 'medium': return 'ℹ️';
      case 'low': return '📋';
      default: return '📊';
    }
  };

  const getTrendIcon = (trend: string): string => {
    switch (trend.toLowerCase()) {
      case 'increasing': return '📈';
      case 'decreasing': return '📉';
      case 'stable': return '➡️';
      default: return '❓';
    }
  };

  // Chart configurations
  const createForecastChart = (forecast: ForecastData) => {
    const labels = ['Current', `+${forecast.period}`];
    
    return {
      labels,
      datasets: [
        {
          label: 'Current vs Predicted',
          data: [forecast.currentValue, forecast.predictedValue],
          backgroundColor: [
            'rgba(52, 152, 219, 0.6)',
            forecast.predictedValue > forecast.currentValue 
              ? 'rgba(231, 76, 60, 0.6)' 
              : 'rgba(39, 174, 96, 0.6)',
          ],
          borderColor: [
            'rgba(52, 152, 219, 1)',
            forecast.predictedValue > forecast.currentValue 
              ? 'rgba(231, 76, 60, 1)' 
              : 'rgba(39, 174, 96, 1)',
          ],
          borderWidth: 2,
        },
      ],
    };
  };

  const createTrendChart = (metricName: string) => {
    const metricData = historicalData.find((m: any) => m.metric_name === metricName);
    if (!metricData) return { labels: [], datasets: [] };

    // This would typically come from the historical data
    const labels = ['6 months ago', '5 months ago', '4 months ago', '3 months ago', '2 months ago', '1 month ago', 'Current'];
    const data = labels.map((_, i) => metricData.avg_value * (1 + (i - 6) * 0.1));

    return {
      labels,
      datasets: [
        {
          label: `${metricName} Trend`,
          data,
          borderColor: 'rgb(52, 152, 219)',
          backgroundColor: 'rgba(52, 152, 219, 0.1)',
          tension: 0.1,
          fill: true,
        },
      ],
    };
  };

  if (loading) {
    return (
      <div className="capacity-planner loading">
        <div className="loading-spinner">Loading capacity planning data...</div>
      </div>
    );
  }

  return (
    <div className="capacity-planner">
      <div className="planner-header">
        <h1>Capacity Planning & Forecasting</h1>
        <div className="header-controls">
          <select 
            value={selectedMetric} 
            onChange={(e) => setSelectedMetric(e.target.value)}
            className="metric-select"
          >
            <option value="">All Metrics</option>
            {historicalData.map((metric: any) => (
              <option key={metric.metric_name} value={metric.metric_name}>
                {metric.metric_name}
              </option>
            ))}
          </select>
          
          <select 
            value={selectedPeriod} 
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="period-select"
          >
            <option value="1 week">1 Week</option>
            <option value="1 month">1 Month</option>
            <option value="3 months">3 Months</option>
            <option value="6 months">6 Months</option>
            <option value="1 year">1 Year</option>
          </select>
          
          <button 
            className="generate-forecast-btn" 
            onClick={() => selectedMetric && generateForecast(selectedMetric, selectedPeriod)}
            disabled={!selectedMetric}
          >
            Generate Forecast
          </button>
          
          <button 
            className="new-recommendation-btn" 
            onClick={() => setShowRecommendationModal(true)}
          >
            + Add Recommendation
          </button>
        </div>
      </div>

      {/* Capacity Overview */}
      <div className="capacity-overview">
        <div className="overview-stats">
          <div className="stat-card">
            <div className="stat-icon">📊</div>
            <div className="stat-content">
              <div className="stat-number">{forecasts.length}</div>
              <div className="stat-label">Active Forecasts</div>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">⚠️</div>
            <div className="stat-content">
              <div className="stat-number">
                {forecasts.filter(f => f.predictedValue > f.currentValue * 1.2).length}
              </div>
              <div className="stat-label">Capacity Concerns</div>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">💰</div>
            <div className="stat-content">
              <div className="stat-number">
                ${recommendations.reduce((sum, r) => sum + (r.estimatedCost || 0), 0).toLocaleString()}
              </div>
              <div className="stat-label">Estimated Costs</div>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">🎯</div>
            <div className="stat-content">
              <div className="stat-number">
                {Math.round(forecasts.reduce((sum, f) => sum + f.confidenceLevel, 0) / forecasts.length || 0)}%
              </div>
              <div className="stat-label">Avg Confidence</div>
            </div>
          </div>
        </div>
      </div>

      {/* Forecast Charts */}
      <div className="forecasts-section">
        <h2>Capacity Forecasts</h2>
        {forecasts.length === 0 ? (
          <div className="no-data">
            <div className="no-data-icon">📈</div>
            <div className="no-data-text">
              No forecasts available. Generate forecasts for your key metrics to start capacity planning.
            </div>
          </div>
        ) : (
          <div className="forecasts-grid">
            {forecasts.map((forecast) => (
              <div key={forecast.metricName} className="forecast-card">
                <div className="forecast-header">
                  <h3>{forecast.metricName}</h3>
                  <div className="forecast-period">{forecast.period}</div>
                </div>
                
                <div className="forecast-content">
                  <div className="chart-container">
                    <Line 
                      data={createForecastChart(forecast)} 
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: { display: false },
                        },
                        scales: {
                          y: {
                            beginAtZero: true,
                          },
                        },
                      }}
                    />
                  </div>
                  
                  <div className="forecast-details">
                    <div className="detail-row">
                      <span className="detail-label">Current:</span>
                      <span className="detail-value">{forecast.currentValue.toFixed(2)}</span>
                    </div>
                    
                    <div className="detail-row">
                      <span className="detail-label">Predicted:</span>
                      <span className="detail-value predicted">
                        {forecast.predictedValue.toFixed(2)}
                      </span>
                    </div>
                    
                    <div className="detail-row">
                      <span className="detail-label">Growth Rate:</span>
                      <span className={`detail-value ${forecast.growthRate > 0 ? 'positive' : 'negative'}`}>
                        {getTrendIcon(forecast.trendAnalysis.trend)} {forecast.growthRate.toFixed(2)}%
                      </span>
                    </div>
                    
                    <div className="detail-row">
                      <span className="detail-label">Confidence:</span>
                      <span className="detail-value">{forecast.confidenceLevel}%</span>
                    </div>
                    
                    <div className="detail-row">
                      <span className="detail-label">Trend:</span>
                      <span className="detail-value trend">{forecast.trendAnalysis.trend}</span>
                    </div>
                  </div>
                </div>
                
                {selectedMetric === forecast.metricName && (
                  <div className="trend-chart">
                    <h4>Historical Trend</h4>
                    <Line 
                      data={createTrendChart(forecast.metricName)} 
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: { display: false },
                        },
                        scales: {
                          y: {
                            beginAtZero: false,
                          },
                        },
                      }}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Capacity Recommendations */}
      <div className="recommendations-section">
        <h2>Capacity Recommendations</h2>
        {recommendations.length === 0 ? (
          <div className="no-data">
            <div className="no-data-icon">💡</div>
            <div className="no-data-text">
              No recommendations available. Add recommendations to track capacity planning actions.
            </div>
          </div>
        ) : (
          <div className="recommendations-grid">
            {recommendations.map((rec) => (
              <div key={rec.id} className="recommendation-card">
                <div className="recommendation-header">
                  <div className="priority-badge" style={{ backgroundColor: getPriorityColor(rec.priority) }}>
                    <span className="priority-icon">{getPriorityIcon(rec.priority)}</span>
                    {rec.priority.toUpperCase()}
                  </div>
                  <h3>{rec.metricName}</h3>
                </div>
                
                <div className="recommendation-content">
                  <p className="recommendation-text">{rec.recommendation}</p>
                  
                  <div className="recommendation-meta">
                    <div className="meta-item">
                      <span className="meta-label">Timeframe:</span>
                      <span className="meta-value">{rec.timeframe}</span>
                    </div>
                    
                    <div className="meta-item">
                      <span className="meta-label">Estimated Cost:</span>
                      <span className="meta-value">${rec.estimatedCost?.toLocaleString()}</span>
                    </div>
                  </div>
                  
                  {rec.actions && rec.actions.length > 0 && (
                    <div className="recommendation-actions">
                      <h4>Action Items:</h4>
                      <ul>
                        {rec.actions.map((action, index) => (
                          <li key={index}>{action}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Historical Trends Section */}
      <div className="trends-section">
        <h2>Historical Trends</h2>
        {historicalData.length > 0 ? (
          <div className="trends-grid">
            {historicalData.slice(0, 6).map((metric: any) => (
              <div key={metric.metric_name} className="trend-card">
                <h3>{metric.metric_name}</h3>
                <div className="trend-chart-container">
                  <Line 
                    data={createTrendChart(metric.metric_name)} 
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: { display: false },
                      },
                      scales: {
                        y: {
                          beginAtZero: false,
                        },
                      },
                    }}
                  />
                </div>
                
                <div className="trend-stats">
                  <div className="trend-stat">
                    <span>Current Avg:</span>
                    <span>{metric.avg_value?.toFixed(2)}</span>
                  </div>
                  <div className="trend-stat">
                    <span>Measurement Count:</span>
                    <span>{metric.measurement_count}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="no-data">
            <div className="no-data-icon">📊</div>
            <div className="no-data-text">
              No historical data available for trend analysis.
            </div>
          </div>
        )}
      </div>

      {/* Recommendation Modal */}
      {showRecommendationModal && (
        <RecommendationModal
          recommendation={newRecommendation}
          onSave={createRecommendation}
          onCancel={() => {
            setShowRecommendationModal(false);
            setNewRecommendation({});
          }}
          metrics={historicalData}
        />
      )}
    </div>
  );
};

// Recommendation Modal Component
interface RecommendationModalProps {
  recommendation: Partial<CapacityRecommendation>;
  onSave: (rec: Partial<CapacityRecommendation>) => void;
  onCancel: () => void;
  metrics: any[];
}

const RecommendationModal: React.FC<RecommendationModalProps> = ({
  recommendation,
  onSave,
  onCancel,
  metrics,
}) => {
  const [formData, setFormData] = useState({
    metricName: recommendation.metricName || '',
    recommendation: recommendation.recommendation || '',
    priority: recommendation.priority || 'medium',
    estimatedCost: recommendation.estimatedCost || 0,
    timeframe: recommendation.timeframe || '',
    description: recommendation.description || '',
    actions: recommendation.actions?.join('\n') || '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...formData,
      actions: formData.actions.split('\n').filter(action => action.trim()),
    });
  };

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Add Capacity Recommendation</h2>
          <button className="close-btn" onClick={onCancel}>×</button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label>Metric Name:</label>
              <select
                value={formData.metricName}
                onChange={(e) => setFormData(prev => ({ ...prev, metricName: e.target.value }))}
                required
              >
                <option value="">Select a metric</option>
                {metrics.map((metric: any) => (
                  <option key={metric.metric_name} value={metric.metric_name}>
                    {metric.metric_name}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="form-group">
              <label>Recommendation:</label>
              <input
                type="text"
                value={formData.recommendation}
                onChange={(e) => setFormData(prev => ({ ...prev, recommendation: e.target.value }))}
                placeholder="Brief description of the recommendation"
                required
              />
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Priority:</label>
                <select
                  value={formData.priority}
                  onChange={(e) => setFormData(prev => ({ ...prev, priority: e.target.value as any }))}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>
              
              <div className="form-group">
                <label>Timeframe:</label>
                <input
                  type="text"
                  value={formData.timeframe}
                  onChange={(e) => setFormData(prev => ({ ...prev, timeframe: e.target.value }))}
                  placeholder="e.g., 3 months"
                  required
                />
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Estimated Cost ($):</label>
                <input
                  type="number"
                  value={formData.estimatedCost}
                  onChange={(e) => setFormData(prev => ({ ...prev, estimatedCost: parseFloat(e.target.value) || 0 }))}
                  placeholder="0"
                  min="0"
                  step="100"
                />
              </div>
            </div>
            
            <div className="form-group">
              <label>Description:</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Detailed description of the recommendation"
                rows={3}
              />
            </div>
            
            <div className="form-group">
              <label>Action Items (one per line):</label>
              <textarea
                value={formData.actions}
                onChange={(e) => setFormData(prev => ({ ...prev, actions: e.target.value }))}
                placeholder="Action item 1&#10;Action item 2&#10;Action item 3"
                rows={4}
              />
            </div>
          </div>
          
          <div className="modal-footer">
            <button type="submit" className="modal-btn save">
              Add Recommendation
            </button>
            <button type="button" className="modal-btn cancel" onClick={onCancel}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CapacityPlanner;