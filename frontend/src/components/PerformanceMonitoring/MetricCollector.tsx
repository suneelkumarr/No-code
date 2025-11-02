import React, { useState, useEffect } from 'react';
import './MetricCollector.css';

interface CustomMetric {
  id?: string;
  metricName: string;
  metricType: 'counter' | 'gauge' | 'histogram' | 'timer' | 'percentage';
  metricCategory: string;
  description?: string;
  calculationMethod?: string;
  targetValue?: number;
  unitOfMeasurement?: string;
  aggregationInterval: string;
  tags: Record<string, string>;
  isActive: boolean;
}

interface MetricValue {
  id?: string;
  metricName: string;
  value: number;
  tags: Record<string, string>;
  timestamp?: string;
}

interface MetricCollectorProps {
  userId?: string;
}

const MetricCollector: React.FC<MetricCollectorProps> = ({
  userId = 'default',
}) => {
  const [customMetrics, setCustomMetrics] = useState<CustomMetric[]>([]);
  const [metricValues, setMetricValues] = useState<MetricValue[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateMetric, setShowCreateMetric] = useState(false);
  const [showRecordValue, setShowRecordValue] = useState(false);
  const [selectedMetric, setSelectedMetric] = useState<string>('');
  const [newMetric, setNewMetric] = useState<Partial<CustomMetric>>({
    metricType: 'gauge',
    metricCategory: 'custom',
    aggregationInterval: '1 minute',
    tags: {},
    isActive: true,
  });
  const [newMetricValue, setNewMetricValue] = useState<Partial<MetricValue>>({
    metricName: '',
    value: 0,
    tags: {},
  });
  const [collectionStats, setCollectionStats] = useState({
    totalMetrics: 0,
    activeMetrics: 0,
    valuesToday: 0,
    avgCollectionRate: 0,
  });

  useEffect(() => {
    fetchCustomMetrics();
    fetchMetricValues();
    fetchCollectionStats();
  }, []);

  const fetchCustomMetrics = async () => {
    try {
      const response = await fetch(`/api/monitoring/custom-metrics?userId=${userId}`);
      const data = await response.json();
      setCustomMetrics(data.metrics || []);
    } catch (error) {
      console.error('Error fetching custom metrics:', error);
    }
  };

  const fetchMetricValues = async () => {
    try {
      const response = await fetch(`/api/monitoring/custom-metric-values?timeRange=24h&userId=${userId}`);
      const data = await response.json();
      setMetricValues(data.values || []);
    } catch (error) {
      console.error('Error fetching metric values:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCollectionStats = async () => {
    try {
      const response = await fetch(`/api/monitoring/custom-metrics/stats?userId=${userId}`);
      const data = await response.json();
      setCollectionStats(data.stats || collectionStats);
    } catch (error) {
      console.error('Error fetching collection stats:', error);
    }
  };

  const createCustomMetric = async (metric: Partial<CustomMetric>) => {
    try {
      const response = await fetch('/api/monitoring/custom-metrics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...metric, userId }),
      });
      
      if (response.ok) {
        const createdMetric = await response.json();
        setCustomMetrics(prev => [...prev, createdMetric]);
        setShowCreateMetric(false);
        setNewMetric({
          metricType: 'gauge',
          metricCategory: 'custom',
          aggregationInterval: '1 minute',
          tags: {},
          isActive: true,
        });
        fetchCollectionStats();
      }
    } catch (error) {
      console.error('Error creating custom metric:', error);
    }
  };

  const recordMetricValue = async (value: Partial<MetricValue>) => {
    try {
      await fetch(`/api/monitoring/custom-metrics/${value.metricName}/values`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          value: value.value,
          tags: value.tags,
          userId,
        }),
      });
      
      // Add to local state for immediate feedback
      setMetricValues(prev => [
        {
          ...value,
          timestamp: new Date().toISOString(),
        } as MetricValue,
        ...prev.slice(0, 99), // Keep last 100 values
      ]);
      
      setShowRecordValue(false);
      setNewMetricValue({
        metricName: '',
        value: 0,
        tags: {},
      });
      fetchCollectionStats();
    } catch (error) {
      console.error('Error recording metric value:', error);
    }
  };

  const toggleMetricStatus = async (metricId: string, isActive: boolean) => {
    try {
      await fetch(`/api/monitoring/custom-metrics/${metricId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive }),
      });
      
      setCustomMetrics(prev => prev.map(metric => 
        metric.id === metricId ? { ...metric, isActive } : metric
      ));
      fetchCollectionStats();
    } catch (error) {
      console.error('Error updating metric status:', error);
    }
  };

  const deleteMetric = async (metricId: string) => {
    if (!confirm('Are you sure you want to delete this metric? This action cannot be undone.')) {
      return;
    }

    try {
      await fetch(`/api/monitoring/custom-metrics/${metricId}`, {
        method: 'DELETE',
      });
      
      setCustomMetrics(prev => prev.filter(metric => metric.id !== metricId));
      fetchCollectionStats();
    } catch (error) {
      console.error('Error deleting metric:', error);
    }
  };

  const exportMetricData = async (metricName: string, format: 'json' | 'csv' = 'json') => {
    try {
      const response = await fetch(`/api/monitoring/custom-metrics/${metricName}/export?format=${format}&userId=${userId}`);
      const blob = await response.blob();
      
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${metricName}_${new Date().toISOString().split('T')[0]}.${format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Error exporting metric data:', error);
    }
  };

  const getMetricTypeColor = (type: string): string => {
    switch (type.toLowerCase()) {
      case 'counter': return '#e74c3c';
      case 'gauge': return '#3498db';
      case 'histogram': return '#f39c12';
      case 'timer': return '#9b59b6';
      case 'percentage': return '#27ae60';
      default: return '#95a5a6';
    }
  };

  const getMetricTypeIcon = (type: string): string => {
    switch (type.toLowerCase()) {
      case 'counter': return '🔢';
      case 'gauge': return '📊';
      case 'histogram': return '📈';
      case 'timer': return '⏱️';
      case 'percentage': return '📊';
      default: return '📋';
    }
  };

  if (loading) {
    return (
      <div className="metric-collector loading">
        <div className="loading-spinner">Loading metric collector...</div>
      </div>
    );
  }

  return (
    <div className="metric-collector">
      <div className="collector-header">
        <h1>Metric Collector</h1>
        <div className="header-actions">
          <button 
            className="create-metric-btn" 
            onClick={() => setShowCreateMetric(true)}
          >
            + Create Metric
          </button>
          <button 
            className="record-value-btn" 
            onClick={() => setShowRecordValue(true)}
          >
            📊 Record Value
          </button>
          <button className="refresh-btn" onClick={() => {
            fetchCustomMetrics();
            fetchMetricValues();
            fetchCollectionStats();
          }}>
            🔄 Refresh
          </button>
        </div>
      </div>

      {/* Collection Statistics */}
      <div className="collection-stats">
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-content">
            <div className="stat-number">{collectionStats.totalMetrics}</div>
            <div className="stat-label">Total Metrics</div>
          </div>
        </div>
        
        <div className="stat-card active">
          <div className="stat-icon">✅</div>
          <div className="stat-content">
            <div className="stat-number">{collectionStats.activeMetrics}</div>
            <div className="stat-label">Active Metrics</div>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">📈</div>
          <div className="stat-content">
            <div className="stat-number">{collectionStats.valuesToday}</div>
            <div className="stat-label">Values Today</div>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">⚡</div>
          <div className="stat-content">
            <div className="stat-number">{collectionStats.avgCollectionRate}</div>
            <div className="stat-label">Avg Rate/min</div>
          </div>
        </div>
      </div>

      {/* Custom Metrics List */}
      <div className="metrics-section">
        <h2>Custom Metrics</h2>
        {customMetrics.length === 0 ? (
          <div className="no-data">
            <div className="no-data-icon">📊</div>
            <div className="no-data-text">
              No custom metrics defined. Create your first metric to start collecting custom data.
            </div>
          </div>
        ) : (
          <div className="metrics-grid">
            {customMetrics.map((metric) => (
              <div key={metric.id} className={`metric-card ${!metric.isActive ? 'inactive' : ''}`}>
                <div className="metric-header">
                  <div className="metric-type-badge" style={{ backgroundColor: getMetricTypeColor(metric.metricType) }}>
                    <span className="type-icon">{getMetricTypeIcon(metric.metricType)}</span>
                    {metric.metricType.toUpperCase()}
                  </div>
                  <h3>{metric.metricName}</h3>
                  <div className="metric-actions">
                    <button 
                      className={`toggle-btn ${metric.isActive ? 'active' : 'inactive'}`}
                      onClick={() => toggleMetricStatus(metric.id!, !metric.isActive)}
                      title={metric.isActive ? 'Deactivate' : 'Activate'}
                    >
                      {metric.isActive ? '⏸️' : '▶️'}
                    </button>
                    <button 
                      className="export-btn"
                      onClick={() => exportMetricData(metric.metricName)}
                      title="Export Data"
                    >
                      📥
                    </button>
                    <button 
                      className="delete-btn"
                      onClick={() => deleteMetric(metric.id!)}
                      title="Delete Metric"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
                
                <div className="metric-content">
                  <div className="metric-info">
                    <div className="info-item">
                      <span className="info-label">Category:</span>
                      <span className="info-value">{metric.metricCategory}</span>
                    </div>
                    
                    <div className="info-item">
                      <span className="info-label">Unit:</span>
                      <span className="info-value">{metric.unitOfMeasurement || 'N/A'}</span>
                    </div>
                    
                    <div className="info-item">
                      <span className="info-label">Target:</span>
                      <span className="info-value">
                        {metric.targetValue ? `${metric.targetValue} ${metric.unitOfMeasurement || ''}` : 'No target'}
                      </span>
                    </div>
                    
                    <div className="info-item">
                      <span className="info-label">Interval:</span>
                      <span className="info-value">{metric.aggregationInterval}</span>
                    </div>
                  </div>
                  
                  {metric.description && (
                    <div className="metric-description">
                      <h4>Description</h4>
                      <p>{metric.description}</p>
                    </div>
                  )}
                  
                  {metric.calculationMethod && (
                    <div className="calculation-method">
                      <h4>Calculation Method</h4>
                      <code>{metric.calculationMethod}</code>
                    </div>
                  )}
                  
                  {Object.keys(metric.tags).length > 0 && (
                    <div className="metric-tags">
                      <h4>Tags</h4>
                      <div className="tags-list">
                        {Object.entries(metric.tags).map(([key, value]) => (
                          <span key={key} className="tag">
                            {key}: {value}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="metric-stats">
                  <div className="stat-row">
                    <span>Recent Values:</span>
                    <span>{metricValues.filter(v => v.metricName === metric.metricName).length}</span>
                  </div>
                  <div className="stat-row">
                    <span>Status:</span>
                    <span className={metric.isActive ? 'status-active' : 'status-inactive'}>
                      {metric.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Values */}
      <div className="values-section">
        <h2>Recent Values</h2>
        {metricValues.length === 0 ? (
          <div className="no-data">
            <div className="no-data-icon">📊</div>
            <div className="no-data-text">
              No metric values recorded yet. Record values to see them here.
            </div>
          </div>
        ) : (
          <div className="values-table-container">
            <table className="values-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Metric Name</th>
                  <th>Value</th>
                  <th>Tags</th>
                </tr>
              </thead>
              <tbody>
                {metricValues.slice(0, 50).map((value, index) => (
                  <tr key={index}>
                    <td className="timestamp">
                      {value.timestamp ? new Date(value.timestamp).toLocaleString() : 'N/A'}
                    </td>
                    <td className="metric-name">{value.metricName}</td>
                    <td className="metric-value">{value.value}</td>
                    <td className="metric-tags-cell">
                      {Object.keys(value.tags).length > 0 ? (
                        <div className="compact-tags">
                          {Object.entries(value.tags).map(([key, val]) => (
                            <span key={key} className="compact-tag">
                              {key}:{val}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="no-tags">No tags</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Metric Modal */}
      {showCreateMetric && (
        <CreateMetricModal
          metric={newMetric}
          onSave={createCustomMetric}
          onCancel={() => {
            setShowCreateMetric(false);
            setNewMetric({
              metricType: 'gauge',
              metricCategory: 'custom',
              aggregationInterval: '1 minute',
              tags: {},
              isActive: true,
            });
          }}
        />
      )}

      {/* Record Value Modal */}
      {showRecordValue && (
        <RecordValueModal
          metricValue={newMetricValue}
          metrics={customMetrics.filter(m => m.isActive)}
          onSave={recordMetricValue}
          onCancel={() => {
            setShowRecordValue(false);
            setNewMetricValue({
              metricName: '',
              value: 0,
              tags: {},
            });
          }}
        />
      )}
    </div>
  );
};

// Create Metric Modal Component
interface CreateMetricModalProps {
  metric: Partial<CustomMetric>;
  onSave: (metric: Partial<CustomMetric>) => void;
  onCancel: () => void;
}

const CreateMetricModal: React.FC<CreateMetricModalProps> = ({ metric, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    metricName: metric.metricName || '',
    metricType: metric.metricType || 'gauge',
    metricCategory: metric.metricCategory || 'custom',
    description: metric.description || '',
    calculationMethod: metric.calculationMethod || '',
    targetValue: metric.targetValue || '',
    unitOfMeasurement: metric.unitOfMeasurement || '',
    aggregationInterval: metric.aggregationInterval || '1 minute',
    isActive: metric.isActive ?? true,
  });

  const [tags, setTags] = useState<Record<string, string>>(metric.tags || {});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...formData,
      targetValue: formData.targetValue ? parseFloat(formData.targetValue) : undefined,
      tags,
    });
  };

  const addTag = () => {
    const newKey = prompt('Enter tag key:');
    const newValue = prompt('Enter tag value:');
    if (newKey && newValue) {
      setTags(prev => ({ ...prev, [newKey]: newValue }));
    }
  };

  const removeTag = (key: string) => {
    setTags(prev => {
      const newTags = { ...prev };
      delete newTags[key];
      return newTags;
    });
  };

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Create Custom Metric</h2>
          <button className="close-btn" onClick={onCancel}>×</button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label>Metric Name *</label>
              <input
                type="text"
                value={formData.metricName}
                onChange={(e) => setFormData(prev => ({ ...prev, metricName: e.target.value }))}
                placeholder="e.g., api_response_time"
                required
              />
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Metric Type *</label>
                <select
                  value={formData.metricType}
                  onChange={(e) => setFormData(prev => ({ ...prev, metricType: e.target.value as any }))}
                  required
                >
                  <option value="gauge">Gauge</option>
                  <option value="counter">Counter</option>
                  <option value="histogram">Histogram</option>
                  <option value="timer">Timer</option>
                  <option value="percentage">Percentage</option>
                </select>
              </div>
              
              <div className="form-group">
                <label>Category *</label>
                <input
                  type="text"
                  value={formData.metricCategory}
                  onChange={(e) => setFormData(prev => ({ ...prev, metricCategory: e.target.value }))}
                  placeholder="e.g., performance, business"
                  required
                />
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Unit of Measurement</label>
                <input
                  type="text"
                  value={formData.unitOfMeasurement}
                  onChange={(e) => setFormData(prev => ({ ...prev, unitOfMeasurement: e.target.value }))}
                  placeholder="e.g., milliseconds, percentage, count"
                />
              </div>
              
              <div className="form-group">
                <label>Target Value</label>
                <input
                  type="number"
                  value={formData.targetValue}
                  onChange={(e) => setFormData(prev => ({ ...prev, targetValue: e.target.value }))}
                  placeholder="0"
                  step="0.01"
                />
              </div>
            </div>
            
            <div className="form-group">
              <label>Aggregation Interval</label>
              <select
                value={formData.aggregationInterval}
                onChange={(e) => setFormData(prev => ({ ...prev, aggregationInterval: e.target.value }))}
              >
                <option value="1 second">1 second</option>
                <option value="1 minute">1 minute</option>
                <option value="5 minutes">5 minutes</option>
                <option value="15 minutes">15 minutes</option>
                <option value="1 hour">1 hour</option>
                <option value="1 day">1 day</option>
              </select>
            </div>
            
            <div className="form-group">
              <label>Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Describe what this metric measures"
                rows={3}
              />
            </div>
            
            <div className="form-group">
              <label>Calculation Method</label>
              <textarea
                value={formData.calculationMethod}
                onChange={(e) => setFormData(prev => ({ ...prev, calculationMethod: e.target.value }))}
                placeholder="How is this metric calculated?"
                rows={2}
              />
            </div>
            
            <div className="form-group">
              <label>Tags</label>
              <div className="tags-editor">
                {Object.entries(tags).map(([key, value]) => (
                  <div key={key} className="tag-editor-item">
                    <input type="text" value={key} readOnly className="tag-key" />
                    <span className="tag-separator">:</span>
                    <input 
                      type="text" 
                      value={value} 
                      onChange={(e) => setTags(prev => ({ ...prev, [key]: e.target.value }))}
                      className="tag-value"
                    />
                    <button type="button" onClick={() => removeTag(key)} className="remove-tag-btn">
                      ×
                    </button>
                  </div>
                ))}
                <button type="button" onClick={addTag} className="add-tag-btn">
                  + Add Tag
                </button>
              </div>
            </div>
            
            <div className="form-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
                />
                <span className="checkbox-text">Active (start collecting data immediately)</span>
              </label>
            </div>
          </div>
          
          <div className="modal-footer">
            <button type="submit" className="modal-btn save">
              Create Metric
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

// Record Value Modal Component
interface RecordValueModalProps {
  metricValue: Partial<MetricValue>;
  metrics: CustomMetric[];
  onSave: (value: Partial<MetricValue>) => void;
  onCancel: () => void;
}

const RecordValueModal: React.FC<RecordValueModalProps> = ({ 
  metricValue, 
  metrics, 
  onSave, 
  onCancel 
}) => {
  const [formData, setFormData] = useState({
    metricName: metricValue.metricName || '',
    value: metricValue.value || 0,
    tags: metricValue.tags || {},
  });

  const [newTagKey, setNewTagKey] = useState('');
  const [newTagValue, setNewTagValue] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const addTag = () => {
    if (newTagKey && newTagValue) {
      setFormData(prev => ({
        ...prev,
        tags: { ...prev.tags, [newTagKey]: newTagValue }
      }));
      setNewTagKey('');
      setNewTagValue('');
    }
  };

  const removeTag = (key: string) => {
    setFormData(prev => {
      const newTags = { ...prev.tags };
      delete newTags[key];
      return { ...prev, tags: newTags };
    });
  };

  const selectedMetric = metrics.find(m => m.metricName === formData.metricName);

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Record Metric Value</h2>
          <button className="close-btn" onClick={onCancel}>×</button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label>Metric *</label>
              <select
                value={formData.metricName}
                onChange={(e) => setFormData(prev => ({ ...prev, metricName: e.target.value }))}
                required
              >
                <option value="">Select a metric</option>
                {metrics.map((metric) => (
                  <option key={metric.id} value={metric.metricName}>
                    {metric.metricName} ({metric.metricType})
                  </option>
                ))}
              </select>
            </div>
            
            {selectedMetric && (
              <div className="metric-info-box">
                <div className="info-row">
                  <span className="info-label">Type:</span>
                  <span className="info-value">{selectedMetric.metricType}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Unit:</span>
                  <span className="info-value">{selectedMetric.unitOfMeasurement || 'N/A'}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Target:</span>
                  <span className="info-value">{selectedMetric.targetValue || 'No target'}</span>
                </div>
              </div>
            )}
            
            <div className="form-group">
              <label>Value *</label>
              <input
                type="number"
                value={formData.value}
                onChange={(e) => setFormData(prev => ({ ...prev, value: parseFloat(e.target.value) || 0 }))}
                placeholder="0"
                step="0.01"
                required
              />
            </div>
            
            <div className="form-group">
              <label>Tags</label>
              <div className="tags-editor">
                {Object.entries(formData.tags).map(([key, value]) => (
                  <div key={key} className="tag-editor-item">
                    <input type="text" value={key} readOnly className="tag-key" />
                    <span className="tag-separator">:</span>
                    <input 
                      type="text" 
                      value={value} 
                      onChange={(e) => setFormData(prev => ({ 
                        ...prev, 
                        tags: { ...prev.tags, [key]: e.target.value }
                      }))}
                      className="tag-value"
                    />
                    <button type="button" onClick={() => removeTag(key)} className="remove-tag-btn">
                      ×
                    </button>
                  </div>
                ))}
                <div className="add-tag-row">
                  <input
                    type="text"
                    value={newTagKey}
                    onChange={(e) => setNewTagKey(e.target.value)}
                    placeholder="tag key"
                    className="new-tag-key"
                  />
                  <span className="tag-separator">:</span>
                  <input
                    type="text"
                    value={newTagValue}
                    onChange={(e) => setNewTagValue(e.target.value)}
                    placeholder="tag value"
                    className="new-tag-value"
                  />
                  <button type="button" onClick={addTag} className="add-tag-btn">
                    Add
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          <div className="modal-footer">
            <button type="submit" className="modal-btn save" disabled={!formData.metricName}>
              Record Value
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

export default MetricCollector;