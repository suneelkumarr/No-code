import React, { useState, useEffect } from 'react';
import './DistributedTracing.css';

interface TraceSpan {
  id: string;
  traceId: string;
  spanId: string;
  parentSpanId?: string;
  serviceName: string;
  operationName: string;
  startTime: string;
  endTime: string;
  durationMs: number;
  status: 'ok' | 'error' | 'timeout';
  errorMessage?: string;
  tags: Record<string, any>;
  logs: any[];
}

interface Trace {
  traceId: string;
  spans: TraceSpan[];
  durationMs: number;
  startTime: string;
  endTime: string;
  status: 'ok' | 'error' | 'timeout';
  serviceCount: number;
}

interface DistributedTracingProps {
  userId?: string;
}

const DistributedTracing: React.FC<DistributedTracingProps> = ({
  userId = 'default',
}) => {
  const [traces, setTraces] = useState<Trace[]>([]);
  const [selectedTrace, setSelectedTrace] = useState<Trace | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({
    serviceName: '',
    status: '',
    timeRange: '1h',
    minDuration: 0,
    searchQuery: '',
  });
  const [traceStats, setTraceStats] = useState({
    totalTraces: 0,
    errorTraces: 0,
    avgDuration: 0,
    serviceCount: 0,
  });

  useEffect(() => {
    fetchTraces();
    
    // Set up periodic refresh
    const interval = setInterval(fetchTraces, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, [filter]);

  const fetchTraces = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      
      if (filter.serviceName) queryParams.append('service', filter.serviceName);
      if (filter.status) queryParams.append('status', filter.status);
      if (filter.timeRange) queryParams.append('timeRange', filter.timeRange);
      if (filter.minDuration > 0) queryParams.append('minDuration', filter.minDuration.toString());
      if (filter.searchQuery) queryParams.append('search', filter.searchQuery);
      
      queryParams.append('userId', userId);

      const response = await fetch(`/api/monitoring/tracing/traces?${queryParams.toString()}`);
      const data = await response.json();
      setTraces(data.traces || []);
      
      // Calculate stats
      const stats = calculateTraceStats(data.traces || []);
      setTraceStats(stats);
    } catch (error) {
      console.error('Error fetching traces:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateTraceStats = (traces: Trace[]) => {
    const totalTraces = traces.length;
    const errorTraces = traces.filter(t => t.status === 'error').length;
    const avgDuration = totalTraces > 0 
      ? Math.round(traces.reduce((sum, t) => sum + t.durationMs, 0) / totalTraces)
      : 0;
    const serviceCount = new Set(traces.flatMap(t => t.spans.map(s => s.serviceName))).size;
    
    return { totalTraces, errorTraces, avgDuration, serviceCount };
  };

  const getStatusColor = (status: string): string => {
    switch (status.toLowerCase()) {
      case 'ok': return '#27ae60';
      case 'error': return '#e74c3c';
      case 'timeout': return '#f39c12';
      default: return '#95a5a6';
    }
  };

  const getStatusIcon = (status: string): string => {
    switch (status.toLowerCase()) {
      case 'ok': return '✅';
      case 'error': return '❌';
      case 'timeout': return '⏰';
      default: return '❓';
    }
  };

  const getServiceColor = (serviceName: string): string => {
    const colors = [
      '#3498db', '#e74c3c', '#f39c12', '#27ae60', '#9b59b6',
      '#1abc9c', '#e67e22', '#34495e', '#16a085', '#c0392b',
      '#d35400', '#8e44ad', '#2980b9', '#27ae60', '#f1c40f'
    ];
    const hash = serviceName.split('').reduce((a, b) => {
      a = ((a << 5) - a) + b.charCodeAt(0);
      return a & a;
    }, 0);
    return colors[Math.abs(hash) % colors.length];
  };

  const renderTraceTimeline = (trace: Trace) => {
    const maxDuration = Math.max(...trace.spans.map(s => s.durationMs));
    const minTime = new Date(trace.startTime).getTime();
    
    return (
      <div className="trace-timeline">
        {trace.spans.map((span, index) => {
          const startOffset = ((new Date(span.startTime).getTime() - minTime) / (trace.durationMs || 1)) * 100;
          const width = (span.durationMs / (trace.durationMs || 1)) * 100;
          
          return (
            <div 
              key={span.spanId}
              className={`trace-span ${span.status}`}
              style={{
                left: `${startOffset}%`,
                width: `${Math.max(width, 2)}%`,
                backgroundColor: getServiceColor(span.serviceName),
                top: `${index * 30}px`,
              }}
              title={`${span.serviceName}.${span.operationName} - ${span.durationMs}ms`}
            >
              <div className="span-content">
                <span className="span-service">{span.serviceName}</span>
                <span className="span-operation">{span.operationName}</span>
                <span className="span-duration">{span.durationMs}ms</span>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  if (loading && traces.length === 0) {
    return (
      <div className="distributed-tracing loading">
        <div className="loading-spinner">Loading distributed traces...</div>
      </div>
    );
  }

  return (
    <div className="distributed-tracing">
      <div className="tracing-header">
        <h1>Distributed Tracing</h1>
        <div className="header-controls">
          <button className="refresh-btn" onClick={fetchTraces}>
            🔄 Refresh
          </button>
        </div>
      </div>

      {/* Trace Statistics */}
      <div className="trace-stats">
        <div className="stat-card">
          <div className="stat-icon">🔍</div>
          <div className="stat-content">
            <div className="stat-number">{traceStats.totalTraces}</div>
            <div className="stat-label">Total Traces</div>
          </div>
        </div>
        
        <div className="stat-card error">
          <div className="stat-icon">❌</div>
          <div className="stat-content">
            <div className="stat-number">{traceStats.errorTraces}</div>
            <div className="stat-label">Error Traces</div>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">⏱️</div>
          <div className="stat-content">
            <div className="stat-number">{traceStats.avgDuration}ms</div>
            <div className="stat-label">Avg Duration</div>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">🏗️</div>
          <div className="stat-content">
            <div className="stat-number">{traceStats.serviceCount}</div>
            <div className="stat-label">Services</div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="trace-filters">
        <input
          type="text"
          placeholder="Search traces..."
          value={filter.searchQuery}
          onChange={(e) => setFilter(prev => ({ ...prev, searchQuery: e.target.value }))}
          className="search-input"
        />
        
        <select 
          value={filter.serviceName} 
          onChange={(e) => setFilter(prev => ({ ...prev, serviceName: e.target.value }))}
        >
          <option value="">All Services</option>
          <option value="api-gateway">API Gateway</option>
          <option value="user-service">User Service</option>
          <option value="payment-service">Payment Service</option>
          <option value="notification-service">Notification Service</option>
          <option value="database">Database</option>
        </select>
        
        <select 
          value={filter.status} 
          onChange={(e) => setFilter(prev => ({ ...prev, status: e.target.value }))}
        >
          <option value="">All Status</option>
          <option value="ok">OK</option>
          <option value="error">Error</option>
          <option value="timeout">Timeout</option>
        </select>
        
        <select 
          value={filter.timeRange} 
          onChange={(e) => setFilter(prev => ({ ...prev, timeRange: e.target.value }))}
        >
          <option value="15m">Last 15 minutes</option>
          <option value="1h">Last hour</option>
          <option value="6h">Last 6 hours</option>
          <option value="24h">Last 24 hours</option>
        </select>
        
        <div className="duration-filter">
          <label>Min Duration (ms):</label>
          <input
            type="number"
            value={filter.minDuration}
            onChange={(e) => setFilter(prev => ({ ...prev, minDuration: parseInt(e.target.value) || 0 }))}
            placeholder="0"
            min="0"
          />
        </div>
      </div>

      {/* Traces List */}
      <div className="traces-section">
        <h2>Recent Traces</h2>
        {traces.length === 0 ? (
          <div className="no-data">
            <div className="no-data-icon">🔍</div>
            <div className="no-data-text">
              No traces found. Adjust your filters or wait for new requests to generate traces.
            </div>
          </div>
        ) : (
          <div className="traces-list">
            {traces.map((trace) => (
              <div key={trace.traceId} className={`trace-item ${trace.status}`}>
                <div className="trace-header" onClick={() => setSelectedTrace(trace)}>
                  <div className="trace-id">
                    <span className="trace-icon">🆔</span>
                    {trace.traceId}
                  </div>
                  <div className="trace-status" style={{ backgroundColor: getStatusColor(trace.status) }}>
                    <span className="status-icon">{getStatusIcon(trace.status)}</span>
                    {trace.status.toUpperCase()}
                  </div>
                  <div className="trace-duration">{trace.durationMs}ms</div>
                  <div className="trace-services">{trace.serviceCount} services</div>
                </div>
                
                <div className="trace-meta">
                  <div className="meta-item">
                    <span className="meta-label">Start Time:</span>
                    <span className="meta-value">{new Date(trace.startTime).toLocaleString()}</span>
                  </div>
                  
                  <div className="meta-item">
                    <span className="meta-label">Duration:</span>
                    <span className="meta-value">{trace.durationMs}ms</span>
                  </div>
                  
                  <div className="meta-item">
                    <span className="meta-label">Services:</span>
                    <span className="meta-value">
                      {[...new Set(trace.spans.map(s => s.serviceName))].join(', ')}
                    </span>
                  </div>
                </div>
                
                <div className="trace-preview">
                  {trace.spans.slice(0, 3).map((span) => (
                    <div key={span.spanId} className="span-preview" style={{ borderLeftColor: getServiceColor(span.serviceName) }}>
                      <span className="span-service-name">{span.serviceName}</span>
                      <span className="span-operation-name">{span.operationName}</span>
                      <span className="span-duration">{span.durationMs}ms</span>
                    </div>
                  ))}
                  {trace.spans.length > 3 && (
                    <div className="more-spans">
                      +{trace.spans.length - 3} more spans
                    </div>
                  )}
                </div>
                
                <button 
                  className="view-details-btn" 
                  onClick={() => setSelectedTrace(trace)}
                >
                  View Details
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Trace Detail Modal */}
      {selectedTrace && (
        <TraceDetailModal
          trace={selectedTrace}
          onClose={() => setSelectedTrace(null)}
        />
      )}
    </div>
  );
};

// Trace Detail Modal Component
interface TraceDetailModalProps {
  trace: Trace;
  onClose: () => void;
}

const TraceDetailModal: React.FC<TraceDetailModalProps> = ({ trace, onClose }) => {
  const maxDuration = Math.max(...trace.spans.map(s => s.durationMs));
  const minTime = new Date(trace.startTime).getTime();

  const getServiceColor = (serviceName: string): string => {
    const colors = [
      '#3498db', '#e74c3c', '#f39c12', '#27ae60', '#9b59b6',
      '#1abc9c', '#e67e22', '#34495e', '#16a085', '#c0392b'
    ];
    const hash = serviceName.split('').reduce((a, b) => {
      a = ((a << 5) - a) + b.charCodeAt(0);
      return a & a;
    }, 0);
    return colors[Math.abs(hash) % colors.length];
  };

  const renderDetailedTimeline = () => {
    return (
      <div className="detailed-timeline">
        <div className="timeline-header">
          <h4>Execution Timeline</h4>
          <div className="timeline-legend">
            {trace.spans.map((span) => (
              <div key={span.serviceName} className="legend-item">
                <div 
                  className="legend-color" 
                  style={{ backgroundColor: getServiceColor(span.serviceName) }}
                ></div>
                <span>{span.serviceName}</span>
              </div>
            ))}
          </div>
        </div>
        
        <div className="timeline-container">
          <div className="timeline-scale">
            {Array.from({ length: 11 }, (_, i) => (
              <div key={i} className="scale-mark">
                {Math.round((trace.durationMs / 10) * i)}ms
              </div>
            ))}
          </div>
          
          <div className="timeline-spans">
            {trace.spans.map((span, index) => {
              const startOffset = ((new Date(span.startTime).getTime() - minTime) / (trace.durationMs || 1)) * 100;
              const width = (span.durationMs / (trace.durationMs || 1)) * 100;
              
              return (
                <div 
                  key={span.spanId}
                  className={`detailed-span ${span.status}`}
                  style={{
                    left: `${startOffset}%`,
                    width: `${Math.max(width, 2)}%`,
                    backgroundColor: getServiceColor(span.serviceName),
                    top: `${index * 40}px`,
                  }}
                  title={`${span.serviceName}.${span.operationName} - ${span.durationMs}ms`}
                >
                  <div className="detailed-span-content">
                    <div className="span-title">{span.serviceName}.{span.operationName}</div>
                    <div className="span-details">
                      <span>{span.durationMs}ms</span>
                      {span.errorMessage && <span className="error-text">ERROR</span>}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content trace-detail" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Trace Details</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        
        <div className="modal-body">
          {/* Trace Overview */}
          <div className="trace-overview">
            <h3>Trace Overview</h3>
            <div className="overview-grid">
              <div className="overview-item">
                <span className="overview-label">Trace ID:</span>
                <span className="overview-value trace-id">{trace.traceId}</span>
              </div>
              
              <div className="overview-item">
                <span className="overview-label">Status:</span>
                <span 
                  className="overview-value status-badge" 
                  style={{ backgroundColor: trace.status === 'ok' ? '#27ae60' : trace.status === 'error' ? '#e74c3c' : '#f39c12' }}
                >
                  {trace.status.toUpperCase()}
                </span>
              </div>
              
              <div className="overview-item">
                <span className="overview-label">Total Duration:</span>
                <span className="overview-value">{trace.durationMs}ms</span>
              </div>
              
              <div className="overview-item">
                <span className="overview-label">Start Time:</span>
                <span className="overview-value">{new Date(trace.startTime).toLocaleString()}</span>
              </div>
              
              <div className="overview-item">
                <span className="overview-label">End Time:</span>
                <span className="overview-value">{new Date(trace.endTime).toLocaleString()}</span>
              </div>
              
              <div className="overview-item">
                <span className="overview-label">Services Involved:</span>
                <span className="overview-value">{trace.serviceCount}</span>
              </div>
            </div>
          </div>
          
          {/* Detailed Timeline */}
          {renderDetailedTimeline()}
          
          {/* Spans Details */}
          <div className="spans-details">
            <h3>Spans Details</h3>
            <div className="spans-table-container">
              <table className="spans-table">
                <thead>
                  <tr>
                    <th>Service</th>
                    <th>Operation</th>
                    <th>Duration</th>
                    <th>Status</th>
                    <th>Start Time</th>
                    <th>Parent</th>
                    <th>Error</th>
                  </tr>
                </thead>
                <tbody>
                  {trace.spans.map((span) => (
                    <tr key={span.spanId} className={`span-row ${span.status}`}>
                      <td className="service-cell">
                        <div className="service-indicator" style={{ backgroundColor: getServiceColor(span.serviceName) }}></div>
                        {span.serviceName}
                      </td>
                      <td className="operation-cell">{span.operationName}</td>
                      <td className="duration-cell">{span.durationMs}ms</td>
                      <td className="status-cell">
                        <span className={`status-indicator ${span.status}`}>
                          {span.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="time-cell">
                        {new Date(span.startTime).toLocaleTimeString()}
                      </td>
                      <td className="parent-cell">
                        {span.parentSpanId ? (
                          <code className="parent-id">{span.parentSpanId.substring(0, 8)}...</code>
                        ) : (
                          <span className="no-parent">Root</span>
                        )}
                      </td>
                      <td className="error-cell">
                        {span.errorMessage ? (
                          <span className="error-message" title={span.errorMessage}>
                            {span.errorMessage.length > 30 
                              ? span.errorMessage.substring(0, 30) + '...'
                              : span.errorMessage
                            }
                          </span>
                        ) : (
                          <span className="no-error">-</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          
          {/* Tags and Logs */}
          {trace.spans.some(span => Object.keys(span.tags).length > 0 || span.logs.length > 0) && (
            <div className="span-metadata">
              <h3>Span Metadata</h3>
              {trace.spans.map((span) => (
                (Object.keys(span.tags).length > 0 || span.logs.length > 0) && (
                  <div key={span.spanId} className="span-metadata-item">
                    <h4>{span.serviceName}.{span.operationName}</h4>
                    
                    {Object.keys(span.tags).length > 0 && (
                      <div className="span-tags">
                        <h5>Tags</h5>
                        <div className="tags-grid">
                          {Object.entries(span.tags).map(([key, value]) => (
                            <div key={key} className="tag-item">
                              <span className="tag-key">{key}:</span>
                              <span className="tag-value">{String(value)}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {span.logs.length > 0 && (
                      <div className="span-logs">
                        <h5>Logs</h5>
                        <div className="logs-list">
                          {span.logs.map((log, index) => (
                            <div key={index} className="log-item">
                              <span className="log-time">
                                {new Date(log.timestamp).toLocaleTimeString()}
                              </span>
                              <span className="log-level">{log.level}</span>
                              <span className="log-message">{log.message}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )
              ))}
            </div>
          )}
        </div>
        
        <div className="modal-footer">
          <button className="modal-btn primary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default DistributedTracing;