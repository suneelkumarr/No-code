import React, { useState, useEffect } from 'react';
import './AlertManager.css';

interface Alert {
  id: string;
  alertType: string;
  severity: 'info' | 'warning' | 'critical' | 'emergency';
  title: string;
  message: string;
  metricName?: string;
  thresholdValue?: number;
  currentValue?: number;
  condition: string;
  serviceAffected?: string;
  hostAffected?: string;
  alertData?: any;
  resolutionSuggestion?: string;
  isAcknowledged: boolean;
  acknowledgedBy?: string;
  acknowledgedAt?: string;
  isResolved: boolean;
  resolvedBy?: string;
  resolvedAt?: string;
  resolutionNotes?: string;
  createdAt: string;
}

interface AlertFilter {
  severity?: string;
  status?: 'active' | 'acknowledged' | 'resolved';
  alertType?: string;
  serviceAffected?: string;
  timeRange?: string;
}

interface AlertManagerProps {
  userId?: string;
  onAlertUpdate?: (alert: Alert) => void;
}

const AlertManager: React.FC<AlertManagerProps> = ({
  userId = 'default',
  onAlertUpdate,
}) => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState<AlertFilter>({ status: 'active' });
  const [alertRules, setAlertRules] = useState<any[]>([]);
  const [showRuleEditor, setShowRuleEditor] = useState(false);

  useEffect(() => {
    fetchAlerts();
    fetchAlertRules();
    
    // Set up periodic refresh
    const interval = setInterval(fetchAlerts, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, [filter]);

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams();
      
      if (filter.severity) queryParams.append('severity', filter.severity);
      if (filter.alertType) queryParams.append('alertType', filter.alertType);
      if (filter.serviceAffected) queryParams.append('serviceAffected', filter.serviceAffected);
      if (filter.timeRange) queryParams.append('timeRange', filter.timeRange);
      
      // Add status filter (default to active)
      const status = filter.status || 'active';
      queryParams.append('resolved', status === 'resolved' ? 'true' : 'false');

      const response = await fetch(`/api/monitoring/alerts?${queryParams.toString()}`);
      const data = await response.json();
      setAlerts(data.alerts || []);
    } catch (error) {
      console.error('Error fetching alerts:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAlertRules = async () => {
    try {
      const response = await fetch('/api/monitoring/alert-rules');
      const data = await response.json();
      setAlertRules(data.rules || []);
    } catch (error) {
      console.error('Error fetching alert rules:', error);
    }
  };

  const acknowledgeAlert = async (alertId: string) => {
    try {
      await fetch(`/api/monitoring/alerts/${alertId}/acknowledge`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      });
      
      // Update local state
      setAlerts(prev => prev.map(alert => 
        alert.id === alertId 
          ? { ...alert, isAcknowledged: true, acknowledgedBy: userId, acknowledgedAt: new Date().toISOString() }
          : alert
      ));

      if (onAlertUpdate) {
        const updatedAlert = alerts.find(a => a.id === alertId);
        if (updatedAlert) {
          onAlertUpdate({ ...updatedAlert, isAcknowledged: true, acknowledgedBy: userId, acknowledgedAt: new Date().toISOString() });
        }
      }
    } catch (error) {
      console.error('Error acknowledging alert:', error);
    }
  };

  const resolveAlert = async (alertId: string, notes?: string) => {
    try {
      await fetch(`/api/monitoring/alerts/${alertId}/resolve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, notes }),
      });
      
      // Update local state
      setAlerts(prev => prev.map(alert => 
        alert.id === alertId 
          ? { ...alert, isResolved: true, resolvedBy: userId, resolvedAt: new Date().toISOString(), resolutionNotes: notes }
          : alert
      ));

      if (onAlertUpdate) {
        const updatedAlert = alerts.find(a => a.id === alertId);
        if (updatedAlert) {
          onAlertUpdate({ 
            ...updatedAlert, 
            isResolved: true, 
            resolvedBy: userId, 
            resolvedAt: new Date().toISOString(), 
            resolutionNotes: notes 
          });
        }
      }
    } catch (error) {
      console.error('Error resolving alert:', error);
    }
  };

  const createAlertRule = async (rule: any) => {
    try {
      const response = await fetch('/api/monitoring/alert-rules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(rule),
      });
      
      if (response.ok) {
        fetchAlertRules();
        setShowRuleEditor(false);
      }
    } catch (error) {
      console.error('Error creating alert rule:', error);
    }
  };

  const getSeverityColor = (severity: string): string => {
    switch (severity.toLowerCase()) {
      case 'critical': return '#e74c3c';
      case 'emergency': return '#c0392b';
      case 'warning': return '#f39c12';
      case 'info': return '#3498db';
      default: return '#95a5a6';
    }
  };

  const getSeverityIcon = (severity: string): string => {
    switch (severity.toLowerCase()) {
      case 'critical': return '🚨';
      case 'emergency': return '🆘';
      case 'warning': return '⚠️';
      case 'info': return 'ℹ️';
      default: return '📋';
    }
  };

  const getStatusBadge = (alert: Alert) => {
    if (alert.isResolved) {
      return <span className="status-badge resolved">Resolved</span>;
    }
    if (alert.isAcknowledged) {
      return <span className="status-badge acknowledged">Acknowledged</span>;
    }
    return <span className="status-badge active">Active</span>;
  };

  const alertStats = {
    total: alerts.length,
    critical: alerts.filter(a => a.severity === 'critical').length,
    warning: alerts.filter(a => a.severity === 'warning').length,
    acknowledged: alerts.filter(a => a.isAcknowledged).length,
    resolved: alerts.filter(a => a.isResolved).length,
  };

  if (loading) {
    return (
      <div className="alert-manager loading">
        <div className="loading-spinner">Loading alerts...</div>
      </div>
    );
  }

  return (
    <div className="alert-manager">
      <div className="alert-header">
        <h1>Alert Manager</h1>
        <div className="header-actions">
          <button 
            className="create-rule-btn" 
            onClick={() => setShowRuleEditor(true)}
          >
            + New Alert Rule
          </button>
          <button className="refresh-btn" onClick={fetchAlerts}>
            🔄 Refresh
          </button>
        </div>
      </div>

      {/* Alert Statistics */}
      <div className="alert-stats">
        <div className="stat-card">
          <div className="stat-number">{alertStats.total}</div>
          <div className="stat-label">Total Alerts</div>
        </div>
        <div className="stat-card critical">
          <div className="stat-number">{alertStats.critical}</div>
          <div className="stat-label">Critical</div>
        </div>
        <div className="stat-card warning">
          <div className="stat-number">{alertStats.warning}</div>
          <div className="stat-label">Warning</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{alertStats.acknowledged}</div>
          <div className="stat-label">Acknowledged</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{alertStats.resolved}</div>
          <div className="stat-label">Resolved</div>
        </div>
      </div>

      {/* Filters */}
      <div className="alert-filters">
        <select 
          value={filter.severity || ''} 
          onChange={(e) => setFilter(prev => ({ ...prev, severity: e.target.value || undefined }))}
        >
          <option value="">All Severities</option>
          <option value="critical">Critical</option>
          <option value="warning">Warning</option>
          <option value="info">Info</option>
        </select>
        
        <select 
          value={filter.status || 'active'} 
          onChange={(e) => setFilter(prev => ({ ...prev, status: e.target.value as any }))}
        >
          <option value="active">Active</option>
          <option value="acknowledged">Acknowledged</option>
          <option value="resolved">Resolved</option>
          <option value="">All Status</option>
        </select>

        <select 
          value={filter.timeRange || '24h'} 
          onChange={(e) => setFilter(prev => ({ ...prev, timeRange: e.target.value }))}
        >
          <option value="1h">Last Hour</option>
          <option value="24h">Last 24 Hours</option>
          <option value="7d">Last 7 Days</option>
          <option value="30d">Last 30 Days</option>
        </select>
      </div>

      {/* Alert List */}
      <div className="alert-list">
        {alerts.length === 0 ? (
          <div className="no-alerts">
            <div className="no-alerts-icon">🎉</div>
            <div className="no-alerts-text">
              {filter.status === 'active' ? 'No active alerts' : 'No alerts found'}
            </div>
          </div>
        ) : (
          alerts.map((alert) => (
            <div key={alert.id} className="alert-item" onClick={() => {
              setSelectedAlert(alert);
              setShowModal(true);
            }}>
              <div className="alert-item-header">
                <div className="alert-severity" style={{ backgroundColor: getSeverityColor(alert.severity) }}>
                  <span className="severity-icon">{getSeverityIcon(alert.severity)}</span>
                  {alert.severity.toUpperCase()}
                </div>
                <div className="alert-title">{alert.title}</div>
                {getStatusBadge(alert)}
              </div>
              
              <div className="alert-item-body">
                <p className="alert-message">{alert.message}</p>
                
                <div className="alert-meta">
                  <div className="meta-item">
                    <span className="meta-label">Created:</span>
                    <span className="meta-value">{new Date(alert.createdAt).toLocaleString()}</span>
                  </div>
                  
                  {alert.serviceAffected && (
                    <div className="meta-item">
                      <span className="meta-label">Service:</span>
                      <span className="meta-value">{alert.serviceAffected}</span>
                    </div>
                  )}
                  
                  {alert.hostAffected && (
                    <div className="meta-item">
                      <span className="meta-label">Host:</span>
                      <span className="meta-value">{alert.hostAffected}</span>
                    </div>
                  )}
                  
                  {alert.currentValue !== undefined && (
                    <div className="meta-item">
                      <span className="meta-label">Current Value:</span>
                      <span className="meta-value">{alert.currentValue}</span>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="alert-actions">
                {!alert.isAcknowledged && (
                  <button 
                    className="action-btn acknowledge" 
                    onClick={(e) => {
                      e.stopPropagation();
                      acknowledgeAlert(alert.id);
                    }}
                  >
                    Acknowledge
                  </button>
                )}
                
                {!alert.isResolved && (
                  <button 
                    className="action-btn resolve" 
                    onClick={(e) => {
                      e.stopPropagation();
                      const notes = prompt('Resolution notes (optional):');
                      resolveAlert(alert.id, notes || undefined);
                    }}
                  >
                    Resolve
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Alert Detail Modal */}
      {showModal && selectedAlert && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{selectedAlert.title}</h2>
              <button className="close-btn" onClick={() => setShowModal(false)}>×</button>
            </div>
            
            <div className="modal-body">
              <div className="alert-detail-section">
                <h3>Alert Details</h3>
                <div className="detail-grid">
                  <div className="detail-item">
                    <span className="detail-label">Severity:</span>
                    <span className="detail-value severity-badge" style={{ backgroundColor: getSeverityColor(selectedAlert.severity) }}>
                      {selectedAlert.severity.toUpperCase()}
                    </span>
                  </div>
                  
                  <div className="detail-item">
                    <span className="detail-label">Type:</span>
                    <span className="detail-value">{selectedAlert.alertType}</span>
                  </div>
                  
                  <div className="detail-item">
                    <span className="detail-label">Status:</span>
                    <span className="detail-value">{getStatusBadge(selectedAlert)}</span>
                  </div>
                  
                  <div className="detail-item">
                    <span className="detail-label">Created:</span>
                    <span className="detail-value">{new Date(selectedAlert.createdAt).toLocaleString()}</span>
                  </div>
                </div>
              </div>
              
              <div className="alert-detail-section">
                <h3>Message</h3>
                <p className="alert-detail-message">{selectedAlert.message}</p>
              </div>
              
              {selectedAlert.alertData && Object.keys(selectedAlert.alertData).length > 0 && (
                <div className="alert-detail-section">
                  <h3>Additional Data</h3>
                  <pre className="alert-data">{JSON.stringify(selectedAlert.alertData, null, 2)}</pre>
                </div>
              )}
              
              {selectedAlert.resolutionSuggestion && (
                <div className="alert-detail-section">
                  <h3>Resolution Suggestion</h3>
                  <p className="resolution-suggestion">{selectedAlert.resolutionSuggestion}</p>
                </div>
              )}
              
              {selectedAlert.resolutionNotes && (
                <div className="alert-detail-section">
                  <h3>Resolution Notes</h3>
                  <p className="resolution-notes">{selectedAlert.resolutionNotes}</p>
                </div>
              )}
            </div>
            
            <div className="modal-footer">
              {!selectedAlert.isAcknowledged && (
                <button 
                  className="modal-btn acknowledge" 
                  onClick={() => {
                    acknowledgeAlert(selectedAlert.id);
                    setShowModal(false);
                  }}
                >
                  Acknowledge
                </button>
              )}
              
              {!selectedAlert.isResolved && (
                <button 
                  className="modal-btn resolve" 
                  onClick={() => {
                    const notes = prompt('Resolution notes (optional):');
                    resolveAlert(selectedAlert.id, notes || undefined);
                    setShowModal(false);
                  }}
                >
                  Resolve
                </button>
              )}
              
              <button className="modal-btn cancel" onClick={() => setShowModal(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Alert Rule Editor Modal */}
      {showRuleEditor && (
        <AlertRuleEditor 
          onSave={createAlertRule}
          onCancel={() => setShowRuleEditor(false)}
        />
      )}
    </div>
  );
};

// Alert Rule Editor Component
interface AlertRuleEditorProps {
  onSave: (rule: any) => void;
  onCancel: () => void;
}

const AlertRuleEditor: React.FC<AlertRuleEditorProps> = ({ onSave, onCancel }) => {
  const [rule, setRule] = useState({
    alertType: '',
    severity: 'warning',
    metricName: '',
    thresholdValue: 0,
    condition: 'above',
    enabled: true,
  });

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Create Alert Rule</h2>
          <button className="close-btn" onClick={onCancel}>×</button>
        </div>
        
        <div className="modal-body">
          <div className="form-group">
            <label>Alert Type:</label>
            <input 
              type="text" 
              value={rule.alertType}
              onChange={(e) => setRule(prev => ({ ...prev, alertType: e.target.value }))}
              placeholder="e.g., high_cpu_usage"
            />
          </div>
          
          <div className="form-group">
            <label>Severity:</label>
            <select 
              value={rule.severity}
              onChange={(e) => setRule(prev => ({ ...prev, severity: e.target.value }))}
            >
              <option value="info">Info</option>
              <option value="warning">Warning</option>
              <option value="critical">Critical</option>
              <option value="emergency">Emergency</option>
            </select>
          </div>
          
          <div className="form-group">
            <label>Metric Name:</label>
            <input 
              type="text" 
              value={rule.metricName}
              onChange={(e) => setRule(prev => ({ ...prev, metricName: e.target.value }))}
              placeholder="e.g., cpu_usage"
            />
          </div>
          
          <div className="form-group">
            <label>Threshold Value:</label>
            <input 
              type="number" 
              value={rule.thresholdValue}
              onChange={(e) => setRule(prev => ({ ...prev, thresholdValue: parseFloat(e.target.value) }))}
            />
          </div>
          
          <div className="form-group">
            <label>Condition:</label>
            <select 
              value={rule.condition}
              onChange={(e) => setRule(prev => ({ ...prev, condition: e.target.value }))}
            >
              <option value="above">Above</option>
              <option value="below">Below</option>
              <option value="equals">Equals</option>
            </select>
          </div>
        </div>
        
        <div className="modal-footer">
          <button className="modal-btn save" onClick={() => onSave(rule)}>
            Save Rule
          </button>
          <button className="modal-btn cancel" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default AlertManager;