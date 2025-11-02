import { Pool, QueryResult } from 'pg';
import { v4 as uuidv4 } from 'uuid';
import * as crypto from 'crypto';
import axios from 'axios';

export interface ErrorReport {
    id?: string;
    teamId: string;
    userId?: string;
    projectId?: string;
    componentId?: string;
    
    // Error details
    errorType: string;
    errorMessage: string;
    errorCode?: string;
    errorCategory: 'frontend' | 'backend' | 'database' | 'api' | 'performance' | 'security' | 'network' | 'auth';
    errorPriority: 'low' | 'medium' | 'high' | 'critical';
    errorSeverity: 'low' | 'medium' | 'high' | 'critical' | 'fatal';
    
    // Error context
    url?: string;
    userAgent?: string;
    browserInfo?: any;
    deviceInfo?: any;
    userSessionId?: string;
    requestId?: string;
    correlationId?: string;
    
    // Environment
    environment: 'development' | 'staging' | 'production' | 'test';
    version?: string;
    buildInfo?: any;
    
    // Debugging
    stackTrace?: string;
    sourceMapData?: any;
    tags?: string[];
    customMetadata?: any;
    
    // Timestamps
    occurredAt?: Date;
}

export interface StackTraceEntry {
    functionName?: string;
    fileName?: string;
    lineNumber?: number;
    columnNumber?: number;
    sourceFile?: string;
    originalFile?: string;
    originalLine?: number;
    originalColumn?: number;
}

export interface DebuggingSession {
    id?: string;
    teamId: string;
    errorId: string;
    sessionName: string;
    description?: string;
    debuggerUserId?: string;
    status: 'active' | 'paused' | 'completed' | 'cancelled';
    sessionType: 'manual' | 'automated' | 'guided';
    collaborators?: string[];
    breakpoints?: any[];
    watches?: any[];
    consoleLogs?: any[];
    sessionToken?: string;
    targetUrl?: string;
    targetSessionId?: string;
    profilingData?: any;
    cpuProfiling?: any;
    memoryProfiling?: any;
    timelineProfiling?: any;
}

export interface PerformanceProfile {
    sessionId: string;
    profileType: 'cpu' | 'memory' | 'timeline' | 'network' | 'dom';
    profileData: any;
    profileDurationMs?: number;
    startTime?: Date;
    endTime?: Date;
    totalSamples?: number;
    summary?: any;
    hotspots?: any[];
    recommendations?: any[];
}

export interface ErrorPattern {
    id?: string;
    teamId: string;
    patternHash?: string;
    patternSignature: string;
    errorCategory?: string;
    typicalMessage?: string;
    rootCauseHypothesis?: string;
    occurrenceCount?: number;
    firstOccurrence?: Date;
    lastOccurrence?: Date;
    frequencyScore?: number;
    impactScore?: number;
    resolvedPercentage?: number;
    hourlyDistribution?: any;
    dailyTrend?: any[];
    seasonalPattern?: boolean;
    predictedResolutionTimeMinutes?: number;
    autoResolutionFeasible?: boolean;
    suggestedSolutions?: any[];
}

export interface ErrorIncident {
    id?: string;
    incidentId?: string;
    teamId: string;
    title: string;
    description?: string;
    incidentType: 'error' | 'performance' | 'security' | 'availability' | 'data';
    severity: 'low' | 'medium' | 'high' | 'critical' | 'p1' | 'p2' | 'p3';
    priority: 'low' | 'medium' | 'high' | 'urgent';
    assignee?: string;
    escalationLevel?: number;
    onCallEngineer?: string;
    affectedServices?: string[];
    affectedFeatures?: string[];
    errorIds?: string[];
    userImpactCount?: number;
    revenueImpact?: number;
    statusUpdates?: any[];
    notificationSent?: boolean;
    customerNotificationRequired?: boolean;
    resolutionNotes?: string;
    rootCause?: string;
    preventionMeasures?: string;
    autoResolved?: boolean;
    detectedAt?: Date;
    acknowledgedAt?: Date;
    resolvedAt?: Date;
    closedAt?: Date;
}

export interface RemoteDebuggingConnection {
    sessionId: string;
    connectionToken: string;
    targetUrl?: string;
    origin?: string;
    userAgent?: string;
    status: 'active' | 'inactive' | 'expired' | 'terminated';
    readOnly?: boolean;
    allowedCommands?: string[];
    ipAddress?: string;
    networkInfo?: any;
}

export interface SourceMapEntry {
    generatedLine: number;
    generatedColumn: number;
    originalLine: number;
    originalColumn: number;
    originalSource: string;
    name?: string;
}

export class ErrorTrackingService {
    private db: Pool;
    private isInitialized = false;
    private sourceMaps: Map<string, any> = new Map();
    private activeSessions: Map<string, DebuggingSession> = new Map();
    private performanceBuffers: Map<string, any[]> = new Map();
    private patternCache: Map<string, ErrorPattern> = new Map();

    constructor(db: Pool) {
        this.db = db;
    }

    async initialize(): Promise<void> {
        if (this.isInitialized) return;

        try {
            // Load source maps from storage
            await this.loadSourceMaps();
            
            // Initialize pattern cache
            await this.loadErrorPatterns();
            
            // Start background tasks
            this.startPatternAnalysis();
            this.startPerformanceAnalysis();
            this.startTrendAnalysis();
            
            this.isInitialized = true;
            console.log('✅ Error Tracking Service initialized successfully');
        } catch (error) {
            console.error('❌ Failed to initialize Error Tracking Service:', error);
            throw error;
        }
    }

    // ===== ERROR TRACKING =====

    async trackError(errorReport: ErrorReport): Promise<string> {
        try {
            const errorId = errorReport.id || uuidv4();
            
            // Normalize error message for pattern matching
            const normalizedMessage = this.normalizeErrorMessage(errorReport.errorMessage);
            const patternHash = this.calculatePatternHash(errorReport.errorCategory, normalizedMessage);
            
            // Determine error priority and severity based on analysis
            const { priority, severity } = await this.analyzeErrorImpact(errorReport);
            
            // Insert error record
            const query = `
                INSERT INTO errors (
                    id, team_id, user_id, project_id, component_id,
                    error_type, error_message, error_code, error_category, 
                    error_priority, error_severity, url, user_agent, 
                    browser_info, device_info, user_session_id, request_id,
                    correlation_id, environment, version, build_info,
                    status, tags, custom_metadata, occurred_at, first_seen_at,
                    last_seen_at
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27)
                ON CONFLICT (id) DO UPDATE SET
                    last_seen_at = NOW(),
                    updated_at = NOW()
                RETURNING id
            `;
            
            const result = await this.db.query(query, [
                errorId,
                errorReport.teamId,
                errorReport.userId || null,
                errorReport.projectId || null,
                errorReport.componentId || null,
                errorReport.errorType,
                errorReport.errorMessage,
                errorReport.errorCode || null,
                errorReport.errorCategory,
                priority,
                severity,
                errorReport.url || null,
                errorReport.userAgent || null,
                JSON.stringify(errorReport.browserInfo || {}),
                JSON.stringify(errorReport.deviceInfo || {}),
                errorReport.userSessionId || null,
                errorReport.requestId || null,
                errorReport.correlationId || null,
                errorReport.environment,
                errorReport.version || null,
                JSON.stringify(errorReport.buildInfo || {}),
                'open',
                errorReport.tags || [],
                JSON.stringify(errorReport.customMetadata || {}),
                errorReport.occurredAt || new Date(),
                new Date(),
                new Date()
            ]);
            
            // Process stack trace if provided
            if (errorReport.stackTrace) {
                await this.processStackTrace(errorId, errorReport.stackTrace, errorReport.sourceMapData);
            }
            
            // Update pattern statistics
            await this.updatePatternStatistics(errorReport.errorCategory, normalizedMessage, errorId);
            
            // Check if this error should trigger an incident
            const shouldCreateIncident = await this.shouldCreateIncident(errorReport, priority, severity);
            if (shouldCreateIncident) {
                await this.createIncidentFromError(errorId, errorReport);
            }
            
            // Trigger real-time notifications for critical errors
            if (priority === 'critical' || severity === 'critical') {
                await this.sendCriticalErrorNotifications(errorId, errorReport);
            }
            
            return result.rows[0].id;
        } catch (error) {
            console.error('Error tracking error:', error);
            throw error;
        }
    }

    async getErrors(filters: {
        teamId?: string;
        timeRange?: string;
        status?: string;
        category?: string;
        priority?: string;
        severity?: string;
        userId?: string;
        projectId?: string;
        limit?: number;
        offset?: number;
    }): Promise<any[]> {
        try {
            let query = `
                SELECT 
                    e.*,
                    st.function_name,
                    st.line_number,
                    st.file_name,
                    ep.pattern_signature,
                    ep.occurrence_count,
                    ei.incident_id,
                    ei.severity as incident_severity
                FROM errors e
                LEFT JOIN stack_traces st ON e.id = st.error_id
                LEFT JOIN error_patterns ep ON ep.pattern_hash = calculate_pattern_hash(e.error_category, normalize_error_message(e.error_message))
                LEFT JOIN error_incidents ei ON e.id = ANY(ei.error_ids)
                WHERE 1=1
            `;
            
            const params: any[] = [];
            let paramCount = 0;
            
            if (filters.teamId) {
                params.push(filters.teamId);
                query += ` AND e.team_id = $${++paramCount}`;
            }
            
            if (filters.timeRange) {
                params.push(filters.timeRange);
                query += ` AND e.occurred_at >= NOW() - INTERVAL '$${++paramCount}'`;
            }
            
            if (filters.status) {
                params.push(filters.status);
                query += ` AND e.status = $${++paramCount}`;
            }
            
            if (filters.category) {
                params.push(filters.category);
                query += ` AND e.error_category = $${++paramCount}`;
            }
            
            if (filters.priority) {
                params.push(filters.priority);
                query += ` AND e.error_priority = $${++paramCount}`;
            }
            
            if (filters.severity) {
                params.push(filters.severity);
                query += ` AND e.error_severity = $${++paramCount}`;
            }
            
            if (filters.userId) {
                params.push(filters.userId);
                query += ` AND e.user_id = $${++paramCount}`;
            }
            
            if (filters.projectId) {
                params.push(filters.projectId);
                query += ` AND e.project_id = $${++paramCount}`;
            }
            
            query += ` ORDER BY e.occurred_at DESC`;
            
            if (filters.limit) {
                params.push(filters.limit);
                query += ` LIMIT $${++paramCount}`;
            }
            
            if (filters.offset) {
                params.push(filters.offset);
                query += ` OFFSET $${++paramCount}`;
            }
            
            const result = await this.db.query(query, params);
            return result.rows;
        } catch (error) {
            console.error('Error getting errors:', error);
            throw error;
        }
    }

    async updateErrorStatus(errorId: string, status: string, resolutionNotes?: string): Promise<void> {
        try {
            const query = `
                UPDATE errors 
                SET status = $1, 
                    resolution_notes = $2,
                    ${status === 'resolved' ? 'resolved_at = NOW(),' : ''}
                    updated_at = NOW()
                WHERE id = $3
            `;
            
            await this.db.query(query, [status, resolutionNotes || null, errorId]);
            
            // If resolved, update related incidents and patterns
            if (status === 'resolved') {
                await this.updatePatternResolution(errorId);
                await this.updateIncidentStatus(errorId, 'resolved');
            }
        } catch (error) {
            console.error('Error updating error status:', error);
            throw error;
        }
    }

    // ===== STACK TRACE ANALYSIS =====

    async processStackTrace(errorId: string, stackTrace: string, sourceMapData?: any): Promise<void> {
        try {
            // Parse stack trace
            const stackEntries = this.parseStackTrace(stackTrace);
            
            // Apply source mapping if available
            const mappedEntries = sourceMapData ? 
                this.applySourceMapping(stackEntries, sourceMapData) : 
                stackEntries;
            
            // Store stack trace data
            for (const entry of mappedEntries) {
                const query = `
                    INSERT INTO stack_traces (
                        error_id, stack_trace, function_name, file_name, line_number, column_number,
                        source_file, original_file, original_line, original_column, source_map_data
                    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
                `;
                
                await this.db.query(query, [
                    errorId,
                    stackTrace,
                    entry.functionName || null,
                    entry.fileName || null,
                    entry.lineNumber || null,
                    entry.columnNumber || null,
                    entry.sourceFile || null,
                    entry.originalFile || null,
                    entry.originalLine || null,
                    entry.originalColumn || null,
                    sourceMapData ? JSON.stringify(sourceMapData) : null
                ]);
            }
            
            // Store source map for future use
            if (sourceMapData) {
                this.sourceMaps.set(errorId, sourceMapData);
            }
        } catch (error) {
            console.error('Error processing stack trace:', error);
            throw error;
        }
    }

    private parseStackTrace(stackTrace: string): StackTraceEntry[] {
        const entries: StackTraceEntry[] = [];
        const lines = stackTrace.split('\n');
        
        for (const line of lines) {
            const match = line.match(/at\s+(?:([^\s(]+)\s+)?(?:\(([^)]+)\)|([^)]+))/);
            if (match) {
                const functionName = match[1];
                const location = match[2] || match[3];
                
                if (location) {
                    const locationMatch = location.match(/(.+?):(\d+):(\d+)/);
                    if (locationMatch) {
                        entries.push({
                            functionName,
                            fileName: locationMatch[1],
                            lineNumber: parseInt(locationMatch[2], 10),
                            columnNumber: parseInt(locationMatch[3], 10)
                        });
                    }
                } else {
                    entries.push({ functionName });
                }
            }
        }
        
        return entries;
    }

    private applySourceMapping(entries: StackTraceEntry[], sourceMapData: any): StackTraceEntry[] {
        if (!sourceMapData || !sourceMapData.mappings) {
            return entries;
        }
        
        return entries.map(entry => {
            if (entry.lineNumber && entry.columnNumber) {
                const mapping = this.findSourceMapping(
                    entry.lineNumber, 
                    entry.columnNumber, 
                    sourceMapData
                );
                
                if (mapping) {
                    return {
                        ...entry,
                        originalFile: mapping.originalSource,
                        originalLine: mapping.originalLine,
                        originalColumn: mapping.originalColumn,
                        sourceFile: sourceMapData.file
                    };
                }
            }
            return entry;
        });
    }

    private findSourceMapping(line: number, column: number, sourceMapData: any): SourceMapEntry | null {
        // Simplified source mapping lookup
        // In production, use a proper base64 VLQ decoder
        const mappings = sourceMapData.mappings;
        if (!mappings) return null;
        
        // This is a simplified implementation
        // Would need proper VLQ decoding and binary search for large source maps
        return {
            generatedLine: line,
            generatedColumn: column,
            originalLine: line,
            originalColumn: column,
            originalSource: 'original.js'
        };
    }

    // ===== DEBUGGING SESSIONS =====

    async createDebuggingSession(session: DebuggingSession): Promise<string> {
        try {
            const sessionId = session.id || uuidv4();
            const sessionToken = crypto.randomBytes(32).toString('hex');
            
            const query = `
                INSERT INTO debugging_sessions (
                    id, team_id, error_id, session_name, description, debugger_user_id,
                    status, session_type, collaborators, breakpoints, watches, console_logs,
                    session_token, target_url, target_session_id, profiling_data,
                    cpu_profiling, memory_profiling, timeline_profiling
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19)
                RETURNING id
            `;
            
            const result = await this.db.query(query, [
                sessionId,
                session.teamId,
                session.errorId,
                session.sessionName,
                session.description || null,
                session.debuggerUserId || null,
                session.status,
                session.sessionType,
                session.collaborators || [],
                JSON.stringify(session.breakpoints || []),
                JSON.stringify(session.watches || []),
                JSON.stringify(session.consoleLogs || []),
                sessionToken,
                session.targetUrl || null,
                session.targetSessionId || null,
                JSON.stringify(session.profilingData || {}),
                JSON.stringify(session.cpuProfiling || {}),
                JSON.stringify(session.memoryProfiling || {}),
                JSON.stringify(session.timelineProfiling || {})
            ]);
            
            // Store in memory for active sessions
            this.activeSessions.set(sessionId, { ...session, id: sessionId, sessionToken });
            
            return result.rows[0].id;
        } catch (error) {
            console.error('Error creating debugging session:', error);
            throw error;
        }
    }

    async getDebuggingSession(sessionId: string): Promise<DebuggingSession | null> {
        try {
            // Check memory cache first
            if (this.activeSessions.has(sessionId)) {
                return this.activeSessions.get(sessionId)!;
            }
            
            const query = 'SELECT * FROM debugging_sessions WHERE id = $1';
            const result = await this.db.query(query, [sessionId]);
            
            if (result.rows.length === 0) return null;
            
            const session = result.rows[0];
            return {
                id: session.id,
                teamId: session.team_id,
                errorId: session.error_id,
                sessionName: session.session_name,
                description: session.description,
                debuggerUserId: session.debugger_user_id,
                status: session.status,
                sessionType: session.session_type,
                collaborators: session.collaborators || [],
                breakpoints: session.breakpoints || [],
                watches: session.watches || [],
                consoleLogs: session.console_logs || [],
                sessionToken: session.session_token,
                targetUrl: session.target_url,
                targetSessionId: session.target_session_id,
                profilingData: session.profiling_data || {},
                cpuProfiling: session.cpu_profiling || {},
                memoryProfiling: session.memory_profiling || {},
                timelineProfiling: session.timeline_profiling || {}
            };
        } catch (error) {
            console.error('Error getting debugging session:', error);
            throw error;
        }
    }

    async updateDebuggingSession(sessionId: string, updates: Partial<DebuggingSession>): Promise<void> {
        try {
            // Update database
            const fields = [];
            const values = [];
            let paramCount = 0;
            
            for (const [key, value] of Object.entries(updates)) {
                const dbField = key.replace(/([A-Z])/g, '_$1').toLowerCase();
                fields.push(`${dbField} = $${++paramCount}`);
                values.push(key === 'breakpoints' || key === 'watches' || key === 'consoleLogs' ? 
                    JSON.stringify(value) : value);
            }
            
            if (fields.length > 0) {
                values.push(sessionId);
                const query = `UPDATE debugging_sessions SET ${fields.join(', ')} WHERE id = $${paramCount + 1}`;
                await this.db.query(query, values);
            }
            
            // Update memory cache
            const existing = this.activeSessions.get(sessionId);
            if (existing) {
                this.activeSessions.set(sessionId, { ...existing, ...updates });
            }
        } catch (error) {
            console.error('Error updating debugging session:', error);
            throw error;
        }
    }

    async addConsoleLog(sessionId: string, logEntry: any): Promise<void> {
        try {
            const session = await this.getDebuggingSession(sessionId);
            if (!session) throw new Error('Session not found');
            
            const newLog = {
                ...logEntry,
                timestamp: new Date(),
                id: uuidv4()
            };
            
            const updatedLogs = [...(session.consoleLogs || []), newLog];
            await this.updateDebuggingSession(sessionId, { consoleLogs: updatedLogs });
        } catch (error) {
            console.error('Error adding console log:', error);
            throw error;
        }
    }

    // ===== PERFORMANCE PROFILING =====

    async recordPerformanceProfile(profile: PerformanceProfile): Promise<void> {
        try {
            const query = `
                INSERT INTO performance_profiles (
                    session_id, profile_type, profile_data, profile_duration_ms,
                    start_time, end_time, total_samples, summary, hotspots, recommendations
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
            `;
            
            await this.db.query(query, [
                profile.sessionId,
                profile.profileType,
                JSON.stringify(profile.profileData),
                profile.profileDurationMs || null,
                profile.startTime || new Date(),
                profile.endTime || null,
                profile.totalSamples || 0,
                JSON.stringify(profile.summary || {}),
                JSON.stringify(profile.hotspots || []),
                JSON.stringify(profile.recommendations || [])
            ]);
            
            // Analyze profile for insights
            await this.analyzePerformanceProfile(profile);
        } catch (error) {
            console.error('Error recording performance profile:', error);
            throw error;
        }
    }

    private async analyzePerformanceProfile(profile: PerformanceProfile): Promise<void> {
        try {
            const insights = this.generatePerformanceInsights(profile);
            
            // Store insights in debugging session
            const session = await this.getDebuggingSession(profile.sessionId);
            if (session) {
                const updatedProfilingData = {
                    ...session.profilingData,
                    [profile.profileType]: {
                        data: profile.profileData,
                        insights,
                        analyzedAt: new Date()
                    }
                };
                
                await this.updateDebuggingSession(profile.sessionId, { 
                    profilingData: updatedProfilingData 
                });
            }
            
            // Generate recommendations based on profile type
            if (profile.profileType === 'cpu' || profile.profileType === 'memory') {
                await this.generatePerformanceRecommendations(profile);
            }
        } catch (error) {
            console.error('Error analyzing performance profile:', error);
        }
    }

    private generatePerformanceInsights(profile: PerformanceProfile): any {
        const insights: any = {
            profileType: profile.profileType,
            duration: profile.profileDurationMs,
            samples: profile.totalSamples,
            issues: [],
            recommendations: []
        };
        
        switch (profile.profileType) {
            case 'cpu':
                // Analyze CPU hotspots
                if (profile.hotspots) {
                    const criticalHotspots = profile.hotspots.filter(h => h.cpu_time > 100);
                    if (criticalHotspots.length > 0) {
                        insights.issues.push('CPU intensive functions detected');
                        insights.recommendations.push('Consider optimizing or refactoring high CPU usage functions');
                    }
                }
                break;
                
            case 'memory':
                // Analyze memory usage patterns
                if (profile.summary) {
                    const peakMemory = profile.summary.peakMemoryUsage;
                    if (peakMemory > 100 * 1024 * 1024) { // 100MB threshold
                        insights.issues.push('High memory usage detected');
                        insights.recommendations.push('Implement memory cleanup and optimize data structures');
                    }
                }
                break;
                
            case 'timeline':
                // Analyze timeline for performance issues
                if (profile.profileData && profile.profileData.measurements) {
                    const longTasks = profile.profileData.measurements.filter((m: any) => m.duration > 50);
                    if (longTasks.length > 0) {
                        insights.issues.push('Long-running tasks detected');
                        insights.recommendations.push('Break down long tasks into smaller chunks');
                    }
                }
                break;
        }
        
        return insights;
    }

    private async generatePerformanceRecommendations(profile: PerformanceProfile): Promise<void> {
        // Store recommendations in performance profiles table
        const recommendations = this.generatePerformanceInsights(profile).recommendations;
        
        if (recommendations.length > 0) {
            // Update the profile with recommendations
            const updateQuery = `
                UPDATE performance_profiles 
                SET recommendations = $1 
                WHERE session_id = $2 AND profile_type = $3
            `;
            
            await this.db.query(updateQuery, [
                JSON.stringify(recommendations),
                profile.sessionId,
                profile.profileType
            ]);
        }
    }

    // ===== ERROR PATTERNS AND TRENDS =====

    async analyzeErrorPatterns(teamId: string): Promise<ErrorPattern[]> {
        try {
            // Update pattern statistics
            await this.updateAllPatternStatistics(teamId);
            
            // Get updated patterns
            const query = `
                SELECT * FROM error_patterns 
                WHERE team_id = $1 
                ORDER BY occurrence_count DESC, frequency_score DESC
                LIMIT 100
            `;
            
            const result = await this.db.query(query, [teamId]);
            return result.rows.map(row => ({
                id: row.id,
                teamId: row.team_id,
                patternHash: row.pattern_hash,
                patternSignature: row.pattern_signature,
                errorCategory: row.error_category,
                typicalMessage: row.typical_message,
                rootCauseHypothesis: row.root_cause_hypothesis,
                occurrenceCount: row.occurrence_count,
                firstOccurrence: row.first_occurrence,
                lastOccurrence: row.last_occurrence,
                frequencyScore: row.frequency_score,
                impactScore: row.impact_score,
                resolvedPercentage: row.resolved_percentage,
                hourlyDistribution: row.hourly_distribution,
                dailyTrend: row.daily_trend,
                seasonalPattern: row.seasonal_pattern,
                predictedResolutionTimeMinutes: row.predicted_resolution_time_minutes,
                autoResolutionFeasible: row.auto_resolution_feasible,
                suggestedSolutions: row.suggested_solutions
            }));
        } catch (error) {
            console.error('Error analyzing error patterns:', error);
            throw error;
        }
    }

    async detectAnomalousErrors(teamId: string): Promise<any[]> {
        try {
            // Detect unusual error patterns or spikes
            const query = `
                WITH hourly_errors AS (
                    SELECT 
                        DATE_TRUNC('hour', occurred_at) as hour,
                        error_category,
                        COUNT(*) as error_count,
                        COUNT(DISTINCT user_session_id) as affected_sessions
                    FROM errors 
                    WHERE team_id = $1 
                      AND occurred_at >= NOW() - INTERVAL '24 hours'
                    GROUP BY DATE_TRUNC('hour', occurred_at), error_category
                ),
                baseline AS (
                    SELECT 
                        error_category,
                        AVG(error_count) as avg_count,
                        STDDEV(error_count) as stddev_count
                    FROM hourly_errors 
                    GROUP BY error_category
                )
                SELECT 
                    he.hour,
                    he.error_category,
                    he.error_count,
                    he.affected_sessions,
                    he.error_count - b.avg_count as deviation,
                    (he.error_count - b.avg_count) / NULLIF(b.stddev_count, 0) as z_score
                FROM hourly_errors he
                JOIN baseline b ON he.error_category = b.error_category
                WHERE he.error_count > b.avg_count + (2 * b.stddev_count)
                ORDER BY deviation DESC
                LIMIT 50
            `;
            
            const result = await this.db.query(query, [teamId]);
            return result.rows;
        } catch (error) {
            console.error('Error detecting anomalous errors:', error);
            throw error;
        }
    }

    async predictErrorTrends(teamId: string, timeHorizon: string): Promise<any> {
        try {
            // Simple trend prediction using historical data
            const query = `
                WITH daily_errors AS (
                    SELECT 
                        DATE(occurred_at) as date,
                        error_category,
                        COUNT(*) as error_count,
                        COUNT(DISTINCT user_session_id) as affected_users
                    FROM errors 
                    WHERE team_id = $1 
                      AND occurred_at >= NOW() - INTERVAL '30 days'
                    GROUP BY DATE(occurred_at), error_category
                ),
                trend_analysis AS (
                    SELECT 
                        error_category,
                        date,
                        error_count,
                        affected_users,
                        LAG(error_count, 1) OVER (PARTITION BY error_category ORDER BY date) as prev_count,
                        LAG(affected_users, 1) OVER (PARTITION BY error_category ORDER BY date) as prev_users
                    FROM daily_errors
                )
                SELECT 
                    error_category,
                    AVG(error_count) as avg_daily_errors,
                    AVG(affected_users) as avg_daily_affected_users,
                    -- Simple linear trend
                    (COUNT(*) * SUM(date * error_count) - SUM(date) * SUM(error_count)) / 
                    (COUNT(*) * SUM(date * date) - SUM(date) * SUM(date)) as error_trend,
                    (COUNT(*) * SUM(date * affected_users) - SUM(date) * SUM(affected_users)) / 
                    (COUNT(*) * SUM(date * date) - SUM(date) * SUM(date)) as user_impact_trend,
                    MAX(date) as last_date
                FROM trend_analysis
                GROUP BY error_category
                ORDER BY avg_daily_errors DESC
            `;
            
            const result = await this.db.query(query, [teamId]);
            const trends = result.rows;
            
            // Generate predictions
            const predictions = trends.map(trend => {
                const daysAhead = this.parseTimeHorizon(timeHorizon);
                const predictedErrors = trend.avg_daily_errors + (trend.error_trend * daysAhead);
                const predictedUsers = trend.avg_daily_affected_users + (trend.user_impact_trend * daysAhead);
                
                return {
                    errorCategory: trend.error_category,
                    currentAvgDaily: parseFloat(trend.avg_daily_errors),
                    currentAvgUsers: parseFloat(trend.avg_daily_affected_users),
                    predictedDailyErrors: Math.max(0, predictedErrors),
                    predictedDailyUsers: Math.max(0, predictedUsers),
                    trend: trend.error_trend > 0 ? 'increasing' : trend.error_trend < 0 ? 'decreasing' : 'stable',
                    confidence: Math.abs(trend.error_trend) > 1 ? 'high' : 'medium'
                };
            });
            
            return {
                predictions,
                generatedAt: new Date(),
                timeHorizon,
                dataPoints: trends.length
            };
        } catch (error) {
            console.error('Error predicting error trends:', error);
            throw error;
        }
    }

    // ===== INCIDENT MANAGEMENT =====

    async createIncident(incident: ErrorIncident): Promise<string> {
        try {
            const incidentId = incident.id || uuidv4();
            const readableId = await this.generateIncidentId();
            
            const query = `
                INSERT INTO error_incidents (
                    id, incident_id, team_id, title, description, incident_type,
                    severity, priority, assignee, escalation_level, on_call_engineer,
                    affected_services, affected_features, error_ids, user_impact_count,
                    revenue_impact, status_updates, notification_sent,
                    customer_notification_required, resolution_notes, root_cause,
                    prevention_measures, auto_resolved
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23)
                RETURNING id
            `;
            
            const result = await this.db.query(query, [
                incidentId,
                readableId,
                incident.teamId,
                incident.title,
                incident.description || null,
                incident.incidentType,
                incident.severity,
                incident.priority,
                incident.assignee || null,
                incident.escalationLevel || 1,
                incident.onCallEngineer || null,
                incident.affectedServices || [],
                incident.affectedFeatures || [],
                incident.errorIds || [],
                incident.userImpactCount || 0,
                incident.revenueImpact || 0,
                JSON.stringify(incident.statusUpdates || []),
                incident.notificationSent || false,
                incident.customerNotificationRequired || false,
                incident.resolutionNotes || null,
                incident.rootCause || null,
                incident.preventionMeasures || null,
                incident.autoResolved || false
            ]);
            
            // Send incident notifications
            await this.sendIncidentNotifications(incidentId, incident);
            
            return result.rows[0].id;
        } catch (error) {
            console.error('Error creating incident:', error);
            throw error;
        }
    }

    async updateIncidentStatus(incidentId: string, status: 'open' | 'acknowledged' | 'resolved' | 'closed'): Promise<void> {
        try {
            const updateData: any = { status };
            
            switch (status) {
                case 'acknowledged':
                    updateData.acknowledgedAt = new Date();
                    break;
                case 'resolved':
                    updateData.resolvedAt = new Date();
                    break;
                case 'closed':
                    updateData.closedAt = new Date();
                    break;
            }
            
            const fields = Object.keys(updateData).map((key, index) => 
                `${this.camelToSnakeCase(key)} = $${index + 1}`
            );
            
            const query = `
                UPDATE error_incidents 
                SET ${fields.join(', ')}, updated_at = NOW()
                WHERE id = $${fields.length + 1}
            `;
            
            const values = Object.values(updateData);
            values.push(incidentId);
            
            await this.db.query(query, values);
            
            // Update related errors
            if (status === 'resolved' || status === 'closed') {
                const incident = await this.getIncident(incidentId);
                if (incident && incident.errorIds) {
                    for (const errorId of incident.errorIds) {
                        await this.updateErrorStatus(errorId, status);
                    }
                }
            }
            
            // Send status change notifications
            await this.sendStatusChangeNotifications(incidentId, status);
        } catch (error) {
            console.error('Error updating incident status:', error);
            throw error;
        }
    }

    async getIncidents(filters: {
        teamId?: string;
        status?: string;
        severity?: string;
        priority?: string;
        assignee?: string;
        timeRange?: string;
        limit?: number;
        offset?: number;
    }): Promise<any[]> {
        try {
            let query = `
                SELECT 
                    ei.*,
                    COUNT(e.id) as related_error_count,
                    AVG(CASE WHEN e.error_severity = 'critical' THEN 1 ELSE 0 END) as critical_error_ratio
                FROM error_incidents ei
                LEFT JOIN errors e ON e.id = ANY(ei.error_ids)
                WHERE 1=1
            `;
            
            const params: any[] = [];
            let paramCount = 0;
            
            if (filters.teamId) {
                params.push(filters.teamId);
                query += ` AND ei.team_id = $${++paramCount}`;
            }
            
            if (filters.status) {
                params.push(filters.status);
                query += ` AND ei.status = $${++paramCount}`;
            }
            
            if (filters.severity) {
                params.push(filters.severity);
                query += ` AND ei.severity = $${++paramCount}`;
            }
            
            if (filters.priority) {
                params.push(filters.priority);
                query += ` AND ei.priority = $${++paramCount}`;
            }
            
            if (filters.assignee) {
                params.push(filters.assignee);
                query += ` AND ei.assignee = $${++paramCount}`;
            }
            
            if (filters.timeRange) {
                params.push(filters.timeRange);
                query += ` AND ei.detected_at >= NOW() - INTERVAL '$${++paramCount}'`;
            }
            
            query += ` GROUP BY ei.id ORDER BY ei.detected_at DESC`;
            
            if (filters.limit) {
                params.push(filters.limit);
                query += ` LIMIT $${++paramCount}`;
            }
            
            if (filters.offset) {
                params.push(filters.offset);
                query += ` OFFSET $${++paramCount}`;
            }
            
            const result = await this.db.query(query, params);
            return result.rows;
        } catch (error) {
            console.error('Error getting incidents:', error);
            throw error;
        }
    }

    private async getIncident(incidentId: string): Promise<ErrorIncident | null> {
        try {
            const query = 'SELECT * FROM error_incidents WHERE id = $1';
            const result = await this.db.query(query, [incidentId]);
            
            if (result.rows.length === 0) return null;
            
            const row = result.rows[0];
            return {
                id: row.id,
                incidentId: row.incident_id,
                teamId: row.team_id,
                title: row.title,
                description: row.description,
                incidentType: row.incident_type,
                severity: row.severity,
                priority: row.priority,
                assignee: row.assignee,
                escalationLevel: row.escalation_level,
                onCallEngineer: row.on_call_engineer,
                affectedServices: row.affected_services || [],
                affectedFeatures: row.affected_features || [],
                errorIds: row.error_ids || [],
                userImpactCount: row.user_impact_count,
                revenueImpact: row.revenue_impact,
                statusUpdates: row.status_updates || [],
                notificationSent: row.notification_sent,
                customerNotificationRequired: row.customer_notification_required,
                resolutionNotes: row.resolution_notes,
                rootCause: row.root_cause,
                preventionMeasures: row.prevention_measures,
                autoResolved: row.auto_resolved,
                detectedAt: row.detected_at,
                acknowledgedAt: row.acknowledged_at,
                resolvedAt: row.resolved_at,
                closedAt: row.closed_at
            };
        } catch (error) {
            console.error('Error getting incident:', error);
            return null;
        }
    }

    // ===== REMOTE DEBUGGING =====

    async createRemoteDebuggingConnection(connection: RemoteDebuggingConnection): Promise<string> {
        try {
            const query = `
                INSERT INTO remote_debugging_connections (
                    session_id, connection_token, target_url, origin, user_agent,
                    status, read_only, allowed_commands, ip_address, network_info
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
                RETURNING id
            `;
            
            const result = await this.db.query(query, [
                connection.sessionId,
                connection.connectionToken,
                connection.targetUrl || null,
                connection.origin || null,
                connection.userAgent || null,
                connection.status,
                connection.readOnly || false,
                connection.allowedCommands || [],
                connection.ipAddress || null,
                JSON.stringify(connection.networkInfo || {})
            ]);
            
            return result.rows[0].id;
        } catch (error) {
            console.error('Error creating remote debugging connection:', error);
            throw error;
        }
    }

    async validateDebuggingToken(token: string): Promise<RemoteDebuggingConnection | null> {
        try {
            const query = `
                SELECT rdc.*, ds.status as session_status
                FROM remote_debugging_connections rdc
                JOIN debugging_sessions ds ON rdc.session_id = ds.id
                WHERE rdc.connection_token = $1 AND rdc.status = 'active'
            `;
            
            const result = await this.db.query(query, [token]);
            
            if (result.rows.length === 0) return null;
            
            const row = result.rows[0];
            return {
                sessionId: row.session_id,
                connectionToken: row.connection_token,
                targetUrl: row.target_url,
                origin: row.origin,
                userAgent: row.user_agent,
                status: row.status,
                readOnly: row.read_only,
                allowedCommands: row.allowed_commands || [],
                ipAddress: row.ip_address,
                networkInfo: row.network_info || {}
            };
        } catch (error) {
            console.error('Error validating debugging token:', error);
            return null;
        }
    }

    // ===== USER IMPACT ANALYSIS =====

    async analyzeUserImpact(errorId: string): Promise<any> {
        try {
            // Get error details
            const errorQuery = 'SELECT * FROM errors WHERE id = $1';
            const errorResult = await this.db.query(errorQuery, [errorId]);
            
            if (errorResult.rows.length === 0) return null;
            
            const error = errorResult.rows[0];
            
            // Find related errors in the same session/time window
            const relatedQuery = `
                SELECT 
                    COUNT(*) as related_error_count,
                    COUNT(DISTINCT user_session_id) as affected_sessions,
                    COUNT(DISTINCT user_id) as affected_users,
                    MAX(occurred_at) as last_occurrence,
                    MIN(occurred_at) as first_occurrence
                FROM errors 
                WHERE user_session_id = $1 
                  AND ABS(EXTRACT(EPOCH FROM (occurred_at - $2))) < 300 -- 5 minutes
            `;
            
            const relatedResult = await this.db.query(relatedQuery, [
                error.user_session_id,
                error.occurred_at
            ]);
            
            const related = relatedResult.rows[0];
            
            // Calculate impact metrics
            const impactAnalysis = {
                primaryError: error,
                scope: {
                    sessionsAffected: parseInt(related.affected_sessions) || 1,
                    usersAffected: parseInt(related.affected_users) || (error.user_id ? 1 : 0),
                    relatedErrors: parseInt(related.related_error_count) || 1
                },
                duration: {
                    firstOccurrence: related.first_occurrence,
                    lastOccurrence: related.last_occurrence,
                    totalDuration: error.last_seen_at && error.first_seen_at ? 
                        new Date(error.last_seen_at).getTime() - new Date(error.first_seen_at).getTime() : 0
                },
                impact: {
                    userJourneyBlocked: this.analyzeUserJourneyImpact(error),
                    businessImpact: this.calculateBusinessImpact(error),
                    severityScore: this.calculateSeverityScore(error)
                },
                recommendations: this.generateImpactRecommendations(error)
            };
            
            return impactAnalysis;
        } catch (error) {
            console.error('Error analyzing user impact:', error);
            throw error;
        }
    }

    private analyzeUserJourneyImpact(error: any): any {
        // Analyze if error blocks user journey
        const blockingPatterns = [
            'Cannot read property',
            'undefined is not a function',
            'Network request failed',
            'Authentication failed',
            'Permission denied'
        ];
        
        const message = error.error_message.toLowerCase();
        const isBlocking = blockingPatterns.some(pattern => message.includes(pattern.toLowerCase()));
        
        return {
            isBlocking,
            criticalSteps: this.identifyCriticalSteps(error.url),
            alternativePaths: isBlocking ? this.suggestAlternativePaths(error.url) : []
        };
    }

    private identifyCriticalSteps(url?: string): string[] {
        if (!url) return [];
        
        const steps: string[] = [];
        
        if (url.includes('/login')) steps.push('Authentication');
        if (url.includes('/checkout')) steps.push('Payment Processing');
        if (url.includes('/dashboard')) steps.push('Data Access');
        if (url.includes('/profile')) steps.push('Profile Management');
        
        return steps;
    }

    private suggestAlternativePaths(url?: string): string[] {
        // Suggest alternative user paths when errors occur
        const suggestions = [];
        
        if (url?.includes('/dashboard')) {
            suggestions.push('Try refreshing the page');
            suggestions.push('Clear browser cache');
            suggestions.push('Contact support if issue persists');
        }
        
        return suggestions;
    }

    private calculateBusinessImpact(error: any): string {
        const severity = error.error_severity;
        const category = error.error_category;
        const userCount = error.user_impact_count || 0;
        
        if (severity === 'critical' && category === 'auth') return 'High - Authentication failure affects all users';
        if (severity === 'critical' && category === 'payment') return 'High - Payment processing errors';
        if (severity === 'high' && userCount > 100) return 'Medium-High - Large user base affected';
        if (category === 'performance' && userCount > 1000) return 'Medium - Performance issues at scale';
        
        return 'Low - Limited impact on business operations';
    }

    private calculateSeverityScore(error: any): number {
        let score = 0;
        
        // Base severity scores
        const severityScores = { low: 1, medium: 3, high: 7, critical: 10, fatal: 10 };
        score += severityScores[error.error_severity] || 1;
        
        // Category impact multipliers
        const categoryMultipliers = {
            auth: 2.0,
            payment: 2.5,
            performance: 1.5,
            security: 3.0,
            database: 1.8,
            network: 1.2
        };
        
        const multiplier = categoryMultipliers[error.error_category] || 1;
        score *= multiplier;
        
        // User impact factor
        const userImpact = error.user_impact_count || 1;
        if (userImpact > 1000) score *= 2;
        else if (userImpact > 100) score *= 1.5;
        else if (userImpact > 10) score *= 1.2;
        
        return Math.round(score * 10) / 10;
    }

    private generateImpactRecommendations(error: any): string[] {
        const recommendations = [];
        
        if (error.error_severity === 'critical') {
            recommendations.push('Immediate escalation required');
            recommendations.push('Consider implementing circuit breaker pattern');
        }
        
        if (error.user_impact_count > 100) {
            recommendations.push('Implement progressive rollout for fixes');
            recommendations.push('Add monitoring alerts for user impact');
        }
        
        if (error.error_category === 'performance') {
            recommendations.push('Optimize critical code paths');
            recommendations.push('Implement performance budgets');
        }
        
        return recommendations;
    }

    // ===== AUTOMATED RESOLUTION SUGGESTIONS =====

    async generateResolutionSuggestions(errorId: string): Promise<any> {
        try {
            // Get error details and pattern
            const query = `
                SELECT 
                    e.*,
                    ep.suggested_solutions,
                    ep.root_cause_hypothesis,
                    ep.auto_resolution_feasible,
                    ep.predicted_resolution_time_minutes
                FROM errors e
                LEFT JOIN error_patterns ep ON calculate_pattern_hash(e.error_category, normalize_error_message(e.error_message)) = ep.pattern_hash
                WHERE e.id = $1
            `;
            
            const result = await this.db.query(query, [errorId]);
            
            if (result.rows.length === 0) return null;
            
            const error = result.rows[0];
            
            // Generate AI/ML-based suggestions
            const suggestions = await this.generateAISuggestions(error);
            
            // Add pattern-based suggestions
            if (error.suggested_solutions) {
                suggestions.push(...error.suggested_solutions);
            }
            
            // Add heuristic suggestions
            const heuristicSuggestions = this.generateHeuristicSuggestions(error);
            suggestions.push(...heuristicSuggestions);
            
            // Calculate confidence scores
            const suggestionsWithConfidence = suggestions.map(suggestion => ({
                ...suggestion,
                confidence: this.calculateSuggestionConfidence(error, suggestion),
                estimatedTime: this.estimateResolutionTime(error, suggestion),
                riskLevel: this.assessImplementationRisk(suggestion)
            }));
            
            return {
                errorId,
                suggestions: suggestionsWithConfidence.sort((a, b) => b.confidence - a.confidence),
                patternMatch: error.root_cause_hypothesis,
                autoResolutionPossible: error.auto_resolution_feasible,
                predictedTotalTime: error.predicted_resolution_time_minutes,
                generatedAt: new Date()
            };
        } catch (error) {
            console.error('Error generating resolution suggestions:', error);
            throw error;
        }
    }

    private async generateAISuggestions(error: any): Promise<any[]> {
        // In a real implementation, this would use machine learning models
        // For now, return intelligent suggestions based on error patterns
        
        const suggestions = [];
        const message = error.error_message.toLowerCase();
        
        // JavaScript/Frontend specific suggestions
        if (message.includes('cannot read property') || message.includes('undefined')) {
            suggestions.push({
                type: 'code_fix',
                category: 'null_check',
                title: 'Add null/undefined checks',
                description: 'Add proper null and undefined checks before accessing object properties',
                code_example: 'if (obj && obj.property) { ... }',
                confidence: 0.85,
                tags: ['javascript', 'frontend', 'null_safety']
            });
        }
        
        if (message.includes('network') || message.includes('fetch')) {
            suggestions.push({
                type: 'error_handling',
                category: 'network',
                title: 'Implement retry logic',
                description: 'Add exponential backoff retry logic for network requests',
                confidence: 0.80,
                tags: ['network', 'retry', 'resilience']
            });
        }
        
        if (message.includes('memory') || message.includes('heap')) {
            suggestions.push({
                type: 'performance',
                category: 'memory',
                title: 'Optimize memory usage',
                description: 'Review memory leaks and optimize data structures',
                confidence: 0.75,
                tags: ['memory', 'performance', 'optimization']
            });
        }
        
        return suggestions;
    }

    private generateHeuristicSuggestions(error: any): any[] {
        const suggestions = [];
        
        // Generic suggestions based on error category
        switch (error.error_category) {
            case 'frontend':
                suggestions.push({
                    type: 'debugging',
                    category: 'frontend',
                    title: 'Check browser console',
                    description: 'Examine browser developer console for additional error details',
                    confidence: 0.90,
                    tags: ['debugging', 'frontend']
                });
                break;
                
            case 'backend':
                suggestions.push({
                    type: 'debugging',
                    category: 'backend',
                    title: 'Review server logs',
                    description: 'Check server-side logs for additional context and stack traces',
                    confidence: 0.90,
                    tags: ['debugging', 'backend', 'logs']
                });
                break;
                
            case 'database':
                suggestions.push({
                    type: 'performance',
                    category: 'database',
                    title: 'Check database performance',
                    description: 'Monitor database query performance and connection pools',
                    confidence: 0.85,
                    tags: ['database', 'performance', 'monitoring']
                });
                break;
        }
        
        // Environment-specific suggestions
        if (error.environment === 'production') {
            suggestions.push({
                type: 'monitoring',
                category: 'production',
                title: 'Enable detailed monitoring',
                description: 'Consider enabling more detailed monitoring and alerting in production',
                confidence: 0.70,
                tags: ['monitoring', 'production']
            });
        }
        
        return suggestions;
    }

    private calculateSuggestionConfidence(error: any, suggestion: any): number {
        let confidence = suggestion.confidence || 0.5;
        
        // Boost confidence based on error message keywords
        const message = error.error_message.toLowerCase();
        const title = suggestion.title.toLowerCase();
        const description = suggestion.description.toLowerCase();
        
        if (message.includes(title.split(' ')[0])) {
            confidence += 0.1;
        }
        
        // Boost for specific patterns
        if (suggestion.category === 'null_check' && message.includes('cannot read property')) {
            confidence += 0.15;
        }
        
        return Math.min(confidence, 1.0);
    }

    private estimateResolutionTime(error: any, suggestion: any): string {
        const baseTime = this.getBaseResolutionTime(suggestion.type);
        
        // Adjust based on error complexity
        if (error.error_severity === 'critical') {
            return this.addTimeMultiplier(baseTime, 2);
        }
        
        return baseTime;
    }

    private getBaseResolutionTime(type: string): string {
        const times = {
            code_fix: '15-30 minutes',
            error_handling: '30-60 minutes',
            performance: '1-2 hours',
            debugging: '30 minutes - 1 hour',
            monitoring: '2-4 hours',
            infrastructure: '4-8 hours'
        };
        
        return times[type] || '1 hour';
    }

    private addTimeMultiplier(baseTime: string, multiplier: number): string {
        // Simple time estimation adjustment
        const match = baseTime.match(/(\d+)-?(\d+)?\s*(minutes?|hours?)/);
        if (!match) return baseTime;
        
        const min = parseInt(match[1]) * multiplier;
        const max = match[2] ? parseInt(match[2]) * multiplier : min;
        const unit = match[3];
        
        return `${min}-${max} ${unit}`;
    }

    private assessImplementationRisk(suggestion: any): string {
        const riskFactors = {
            code_fix: 'low',
            error_handling: 'low',
            performance: 'medium',
            debugging: 'low',
            monitoring: 'medium',
            infrastructure: 'high'
        };
        
        return riskFactors[suggestion.type] || 'medium';
    }

    // ===== PRIVATE HELPER METHODS =====

    private normalizeErrorMessage(message: string): string {
        return message.toLowerCase()
            .replace(/\[.*?\]/g, '') // Remove bracketed content
            .replace(/\d+\.\d+\.\d+/g, '{version}') // Normalize version numbers
            .replace(/\b[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}\b/g, '{uuid}') // Normalize UUIDs
            .replace(/\d+/g, '{number}') // Normalize numbers
            .trim();
    }

    private calculatePatternHash(category: string, message: string): string {
        const data = `${category}:${message}`;
        return crypto.createHash('sha256').update(data).digest('hex');
    }

    private async analyzeErrorImpact(errorReport: ErrorReport): Promise<{ priority: string; severity: string }> {
        // Advanced impact analysis logic
        let priority = errorReport.errorPriority;
        let severity = errorReport.errorSeverity;
        
        // Upgrade priority based on error type and context
        if (errorReport.errorCategory === 'auth' && severity !== 'critical') {
            priority = 'critical';
            severity = 'critical';
        }
        
        if (errorReport.errorCategory === 'payment' && priority !== 'critical') {
            priority = 'high';
            severity = 'high';
        }
        
        if (errorReport.environment === 'production' && errorReport.errorCategory === 'performance') {
            priority = 'high';
        }
        
        return { priority, severity };
    }

    private async shouldCreateIncident(errorReport: ErrorReport, priority: string, severity: string): Promise<boolean> {
        // Determine if error should trigger an incident
        return priority === 'critical' || 
               severity === 'critical' || 
               errorReport.errorCategory === 'security';
    }

    private async createIncidentFromError(errorId: string, errorReport: ErrorReport): Promise<void> {
        const incident: ErrorIncident = {
            teamId: errorReport.teamId,
            title: `Critical Error: ${errorReport.errorType}`,
            description: errorReport.errorMessage,
            incidentType: 'error',
            severity: errorReport.errorSeverity as any,
            priority: errorReport.errorPriority as any,
            errorIds: [errorId],
            userImpactCount: 1,
            detectedAt: new Date()
        };
        
        await this.createIncident(incident);
    }

    private async sendCriticalErrorNotifications(errorId: string, errorReport: ErrorReport): Promise<void> {
        // Send real-time notifications for critical errors
        console.log(`Critical error ${errorId} detected - sending notifications`);
        // Implementation would integrate with notification system
    }

    private async loadSourceMaps(): Promise<void> {
        // Load source maps from storage/database
        // This would typically load from a CDN or database
        console.log('Loading source maps...');
    }

    private async loadErrorPatterns(): Promise<void> {
        // Load error patterns into memory cache
        try {
            const query = `
                SELECT pattern_hash, pattern_signature, error_category, 
                       occurrence_count, frequency_score, suggested_solutions
                FROM error_patterns 
                WHERE occurrence_count > 1
            `;
            
            const result = await this.db.query(query);
            
            for (const row of result.rows) {
                this.patternCache.set(row.pattern_hash, {
                    id: row.id,
                    patternSignature: row.pattern_signature,
                    errorCategory: row.error_category,
                    occurrenceCount: row.occurrence_count,
                    frequencyScore: row.frequency_score,
                    suggestedSolutions: row.suggested_solutions
                });
            }
            
            console.log(`Loaded ${this.patternCache.size} error patterns into cache`);
        } catch (error) {
            console.error('Error loading error patterns:', error);
        }
    }

    private async updatePatternStatistics(category: string, normalizedMessage: string, errorId: string): Promise<void> {
        try {
            // Call the database function to update pattern statistics
            const query = 'SELECT update_error_pattern_stats($1, $2) as pattern_id';
            await this.db.query(query, [category, normalizedMessage]);
        } catch (error) {
            console.error('Error updating pattern statistics:', error);
        }
    }

    private async updatePatternResolution(errorId: string): Promise<void> {
        try {
            const query = `
                UPDATE error_patterns 
                SET resolved_percentage = resolved_percentage + (100.0 / occurrence_count),
                    updated_at = NOW()
                WHERE pattern_hash = (
                    SELECT calculate_pattern_hash(error_category, normalize_error_message(error_message))
                    FROM errors WHERE id = $1
                )
            `;
            
            await this.db.query(query, [errorId]);
        } catch (error) {
            console.error('Error updating pattern resolution:', error);
        }
    }

    private async updateIncidentStatus(errorId: string, status: string): Promise<void> {
        try {
            const query = `
                UPDATE error_incidents 
                SET status_updates = status_updates || jsonb_build_array(
                    jsonb_build_object('timestamp', NOW(), 'status', $2, 'error_id', $1)
                ),
                updated_at = NOW()
                WHERE $1 = ANY(error_ids)
            `;
            
            await this.db.query(query, [errorId, status]);
        } catch (error) {
            console.error('Error updating incident status:', error);
        }
    }

    private startPatternAnalysis(): void {
        // Analyze patterns every 5 minutes
        setInterval(async () => {
            try {
                await this.analyzePatternsForInsights();
            } catch (error) {
                console.error('Error in pattern analysis:', error);
            }
        }, 5 * 60 * 1000);
    }

    private startPerformanceAnalysis(): void {
        // Analyze performance data every minute
        setInterval(async () => {
            try {
                await this.analyzePerformanceData();
            } catch (error) {
                console.error('Error in performance analysis:', error);
            }
        }, 60 * 1000);
    }

    private startTrendAnalysis(): void {
        // Analyze trends every hour
        setInterval(async () => {
            try {
                await this.analyzeTrends();
            } catch (error) {
                console.error('Error in trend analysis:', error);
            }
        }, 60 * 60 * 1000);
    }

    private async analyzePatternsForInsights(): Promise<void> {
        // Generate insights from error patterns
        console.log('Analyzing error patterns for insights...');
    }

    private async analyzePerformanceData(): Promise<void> {
        // Analyze performance profiling data
        console.log('Analyzing performance data...');
    }

    private async analyzeTrends(): Promise<void> {
        // Analyze error trends and update predictions
        console.log('Analyzing error trends...');
    }

    private async sendIncidentNotifications(incidentId: string, incident: ErrorIncident): Promise<void> {
        console.log(`Sending incident notifications for ${incidentId}`);
        // Implementation would integrate with notification channels
    }

    private async sendStatusChangeNotifications(incidentId: string, status: string): Promise<void> {
        console.log(`Sending status change notification: ${incidentId} -> ${status}`);
        // Implementation would send status update notifications
    }

    private async generateIncidentId(): Promise<string> {
        const result = await this.db.query('SELECT generate_incident_id() as id');
        return result.rows[0].id;
    }

    private camelToSnakeCase(str: string): string {
        return str.replace(/([A-Z])/g, '_$1').toLowerCase();
    }

    private parseTimeHorizon(horizon: string): number {
        const match = horizon.match(/(\d+)\s*(day|hour|week)/);
        if (!match) return 7; // default 7 days
        
        const value = parseInt(match[1]);
        const unit = match[2];
        
        switch (unit) {
            case 'hour': return value / 24;
            case 'week': return value * 7;
            default: return value;
        }
    }

    private async updateAllPatternStatistics(teamId: string): Promise<void> {
        // Update frequency scores and other metrics for all patterns
        try {
            const query = `
                UPDATE error_patterns 
                SET 
                    frequency_score = LEAST(occurrence_count / 100.0, 1.0),
                    updated_at = NOW()
                WHERE team_id = $1
            `;
            
            await this.db.query(query, [teamId]);
        } catch (error) {
            console.error('Error updating pattern statistics:', error);
        }
    }
}

export default ErrorTrackingService;