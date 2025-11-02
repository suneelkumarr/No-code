import { Pool, QueryResult } from 'pg';
import { EventEmitter } from 'events';
import { v4 as uuidv4 } from 'uuid';

// TypeScript interfaces for User Behavior Analytics
export interface UserSession {
  session_id: string;
  user_id?: string;
  tenant_id?: number;
  device_id?: string;
  browser_info?: any;
  device_info?: any;
  location_info?: any;
  ip_address?: string;
  user_agent?: string;
  referrer?: string;
  landing_page?: string;
  start_time?: Date;
  end_time?: Date;
  duration_seconds?: number;
  page_views_count?: number;
  events_count?: number;
  is_bounce?: boolean;
  is_qualified?: boolean;
  conversion_value?: number;
  tags?: string[];
  metadata?: any;
}

export interface UserEvent {
  session_id: string;
  event_id: string;
  event_type: string;
  event_name: string;
  element_selector?: string;
  element_text?: string;
  element_attributes?: any;
  page_url: string;
  page_title?: string;
  position_x?: number;
  position_y?: number;
  screen_width?: number;
  screen_height?: number;
  window_width?: number;
  window_height?: number;
  scroll_depth?: number;
  time_on_page_seconds?: number;
  timestamp?: Date;
  properties?: any;
  value?: number;
  currency?: string;
  metadata?: any;
}

export interface HeatmapData {
  page_url: string;
  element_selector?: string;
  element_id?: string;
  element_class?: string;
  click_count?: number;
  hover_count?: number;
  total_interactions?: number;
  heat_score?: number;
  x_position?: number;
  y_position?: number;
  width?: number;
  height?: number;
  device_type?: string;
  browser_type?: string;
  date_bucket?: Date;
  metadata?: any;
}

export interface ConversionFunnel {
  id?: number;
  funnel_name: string;
  description?: string;
  funnel_steps: any[]; // Array of step configurations
  is_active?: boolean;
  conversion_goal?: string;
  conversion_value?: number;
  time_window_hours?: number;
  created_by?: number;
  tenant_id?: number;
}

export interface FunnelStepTracking {
  funnel_id: number;
  session_id: string;
  step_number: number;
  step_name: string;
  step_completed?: boolean;
  step_timestamp?: Date;
  time_to_complete_seconds?: number;
  drop_off_point?: boolean;
  metadata?: any;
}

export interface UserJourneyPath {
  path_sequence: string[];
  path_names?: string[];
  path_events?: string[];
  session_count?: number;
  unique_users?: number;
  total_duration_seconds?: number;
  average_duration_seconds?: number;
  completion_rate?: number;
  bounce_rate?: number;
  conversion_count?: number;
  device_type?: string;
  source_channel?: string;
  date_bucket?: Date;
  path_fingerprint?: string;
}

export interface ABTest {
  id?: number;
  test_name: string;
  test_description?: string;
  test_type: string;
  target_audience?: any;
  variants: any[];
  traffic_split: any;
  start_date?: Date;
  end_date?: Date;
  is_active?: boolean;
  status?: string;
  success_metric?: string;
  success_criteria?: any;
  winner_variant?: string;
  confidence_level?: number;
  created_by?: number;
  tenant_id?: number;
}

export interface TestAssignment {
  test_id: number;
  session_id: string;
  user_id?: string;
  variant_assigned: string;
  assignment_timestamp?: Date;
  conversion_achieved?: boolean;
  conversion_value?: number;
  metrics?: any;
}

export interface UserSegment {
  id?: number;
  segment_name: string;
  segment_description?: string;
  segment_type: string;
  criteria: any;
  dynamic_query?: string;
  is_dynamic?: boolean;
  is_active?: boolean;
  user_count?: number;
  created_by?: number;
  tenant_id?: number;
}

export interface UserFeedback {
  session_id: string;
  user_id?: string;
  feedback_type: string;
  nps_score?: number;
  rating_value?: number;
  feedback_text?: string;
  sentiment_score?: number;
  categories?: string[];
  is_actionable?: boolean;
  response_time_seconds?: number;
  page_url?: string;
  feature_context?: any;
  metadata?: any;
}

export interface BehaviorAlert {
  id?: number;
  alert_name: string;
  alert_description?: string;
  alert_type: string;
  metric_name?: string;
  threshold_value?: number;
  comparison_operator?: string;
  time_window_minutes?: number;
  severity?: string;
  is_active?: boolean;
  notification_channels?: any;
  alert_frequency_minutes?: number;
  last_triggered?: Date;
  trigger_count?: number;
  created_by?: number;
  tenant_id?: number;
}

export interface PagePerformance {
  page_url: string;
  session_id: string;
  load_time_ms?: number;
  dom_content_loaded_ms?: number;
  first_contentful_paint_ms?: number;
  largest_contentful_paint_ms?: number;
  cumulative_layout_shift?: number;
  first_input_delay_ms?: number;
  speed_index?: number;
  time_to_interactive_ms?: number;
  device_type?: string;
  browser_type?: string;
  connection_type?: string;
  viewport_width?: number;
  viewport_height?: number;
  timestamp?: Date;
  metadata?: any;
}

export class BehaviorAnalyticsService {
  private pool: Pool;
  private eventEmitter: EventEmitter;

  constructor() {
    this.pool = new Pool({
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      database: process.env.DB_NAME || 'analytics_db',
      user: process.env.DB_USERNAME || 'postgres',
      password: process.env.DB_PASSWORD,
      ssl: process.env.NODE_ENV === 'production'
    });
    this.eventEmitter = new EventEmitter();
  }

  // Session Recording and Tracking
  async createUserSession(sessionData: Partial<UserSession>): Promise<UserSession> {
    const sessionId = sessionData.session_id || `session_${uuidv4()}`;
    
    const query = `
      INSERT INTO user_sessions (
        session_id, user_id, tenant_id, device_id, browser_info, device_info,
        location_info, ip_address, user_agent, referrer, landing_page,
        start_time, metadata
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, CURRENT_TIMESTAMP, $12)
      RETURNING *
    `;

    const values = [
      sessionId,
      sessionData.user_id || null,
      sessionData.tenant_id || null,
      sessionData.device_id || null,
      sessionData.browser_info || {},
      sessionData.device_info || {},
      sessionData.location_info || {},
      sessionData.ip_address || null,
      sessionData.user_agent || null,
      sessionData.referrer || null,
      sessionData.landing_page || null,
      sessionData.metadata || {}
    ];

    try {
      const result = await this.pool.query(query, values);
      const session = result.rows[0];
      
      // Emit event for real-time processing
      this.eventEmitter.emit('sessionCreated', session);
      
      return session;
    } catch (error) {
      throw new Error(`Failed to create user session: ${error.message}`);
    }
  }

  async updateSession(sessionId: string, updates: Partial<UserSession>): Promise<UserSession> {
    const fields = [];
    const values = [];
    let paramCount = 1;

    Object.entries(updates).forEach(([key, value]) => {
      if (value !== undefined) {
        fields.push(`${key} = $${paramCount}`);
        values.push(value);
        paramCount++;
      }
    });

    if (fields.length === 0) {
      throw new Error('No fields to update');
    }

    fields.push('updated_at = CURRENT_TIMESTAMP');
    values.push(sessionId);

    const query = `
      UPDATE user_sessions 
      SET ${fields.join(', ')}
      WHERE session_id = $${paramCount}
      RETURNING *
    `;

    try {
      const result = await this.pool.query(query, values);
      if (result.rows.length === 0) {
        throw new Error('Session not found');
      }
      return result.rows[0];
    } catch (error) {
      throw new Error(`Failed to update session: ${error.message}`);
    }
  }

  async endSession(sessionId: string, endData?: Partial<UserSession>): Promise<UserSession> {
    const endTime = new Date();
    
    // First get session start time to calculate duration
    const sessionQuery = 'SELECT start_time FROM user_sessions WHERE session_id = $1';
    const sessionResult = await this.pool.query(sessionQuery, [sessionId]);
    
    if (sessionResult.rows.length === 0) {
      throw new Error('Session not found');
    }

    const startTime = new Date(sessionResult.rows[0].start_time);
    const durationSeconds = Math.floor((endTime.getTime() - startTime.getTime()) / 1000);
    
    const updates: Partial<UserSession> = {
      end_time: endTime,
      duration_seconds: durationSeconds,
      is_bounce: durationSeconds < 30, // Bounce if session < 30 seconds
      ...endData
    };

    return await this.updateSession(sessionId, updates);
  }

  async getSession(sessionId: string): Promise<UserSession> {
    const query = 'SELECT * FROM user_sessions WHERE session_id = $1';
    
    try {
      const result = await this.pool.query(query, [sessionId]);
      if (result.rows.length === 0) {
        throw new Error('Session not found');
      }
      return result.rows[0];
    } catch (error) {
      throw new Error(`Failed to fetch session: ${error.message}`);
    }
  }

  // Event Capture and Analysis
  async trackEvent(eventData: Partial<UserEvent>): Promise<UserEvent> {
    const eventId = eventData.event_id || `event_${uuidv4()}`;
    
    const query = `
      INSERT INTO user_events (
        session_id, event_id, event_type, event_name, element_selector,
        element_text, element_attributes, page_url, page_title,
        position_x, position_y, screen_width, screen_height,
        window_width, window_height, scroll_depth, time_on_page_seconds,
        properties, value, currency, metadata, timestamp
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, CURRENT_TIMESTAMP)
      RETURNING *
    `;

    const values = [
      eventData.session_id,
      eventId,
      eventData.event_type,
      eventData.event_name,
      eventData.element_selector || null,
      eventData.element_text || null,
      eventData.element_attributes || {},
      eventData.page_url,
      eventData.page_title || null,
      eventData.position_x || null,
      eventData.position_y || null,
      eventData.screen_width || null,
      eventData.screen_height || null,
      eventData.window_width || null,
      eventData.window_height || null,
      eventData.scroll_depth || null,
      eventData.time_on_page_seconds || null,
      eventData.properties || {},
      eventData.value || null,
      eventData.currency || null,
      eventData.metadata || {}
    ];

    try {
      const result = await this.pool.query(query, values);
      const event = result.rows[0];
      
      // Update session event count
      await this.pool.query(
        'UPDATE user_sessions SET events_count = events_count + 1, updated_at = CURRENT_TIMESTAMP WHERE session_id = $1',
        [eventData.session_id]
      );
      
      // Emit event for real-time processing
      this.eventEmitter.emit('eventTracked', event);
      
      return event;
    } catch (error) {
      throw new Error(`Failed to track event: ${error.message}`);
    }
  }

  async getSessionEvents(sessionId: string, eventType?: string): Promise<UserEvent[]> {
    let query = 'SELECT * FROM user_events WHERE session_id = $1';
    const values = [sessionId];

    if (eventType) {
      query += ' AND event_type = $2';
      values.push(eventType);
    }

    query += ' ORDER BY timestamp ASC';

    try {
      const result = await this.pool.query(query, values);
      return result.rows;
    } catch (error) {
      throw new Error(`Failed to fetch session events: ${error.message}`);
    }
  }

  // Heatmap Analysis
  async updateHeatmapData(heatData: Partial<HeatmapData>): Promise<HeatmapData> {
    const dateBucket = new Date().toISOString().split('T')[0];
    
    const query = `
      INSERT INTO user_heatmaps (
        page_url, element_selector, element_id, element_class,
        click_count, hover_count, total_interactions, heat_score,
        x_position, y_position, width, height,
        device_type, browser_type, date_bucket, metadata
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
      ON CONFLICT (page_url, element_selector, date_bucket)
      DO UPDATE SET
        click_count = user_heatmaps.click_count + EXCLUDED.click_count,
        hover_count = user_heatmaps.hover_count + EXCLUDED.hover_count,
        total_interactions = user_heatmaps.total_interactions + EXCLUDED.total_interactions,
        heat_score = LEAST(1000, user_heatmaps.heat_score + EXCLUDED.heat_score),
        updated_at = CURRENT_TIMESTAMP
      RETURNING *
    `;

    const values = [
      heatData.page_url,
      heatData.element_selector || null,
      heatData.element_id || null,
      heatData.element_class || null,
      heatData.click_count || 0,
      heatData.hover_count || 0,
      heatData.total_interactions || 1,
      heatData.heat_score || 1,
      heatData.x_position || null,
      heatData.y_position || null,
      heatData.width || null,
      heatData.height || null,
      heatData.device_type || null,
      heatData.browser_type || null,
      dateBucket,
      heatData.metadata || {}
    ];

    try {
      const result = await this.pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Failed to update heatmap data: ${error.message}`);
    }
  }

  async getHeatmapData(pageUrl: string, dateRange?: { start: Date; end: Date }): Promise<HeatmapData[]> {
    let query = `
      SELECT * FROM user_heatmaps 
      WHERE page_url = $1
    `;
    const values = [pageUrl];

    if (dateRange) {
      query += ' AND date_bucket BETWEEN $2 AND $3';
      values.push(dateRange.start.toISOString().split('T')[0], dateRange.end.toISOString().split('T')[0]);
    }

    query += ' ORDER BY heat_score DESC, click_count DESC';

    try {
      const result = await this.pool.query(query, values);
      return result.rows;
    } catch (error) {
      throw new Error(`Failed to fetch heatmap data: ${error.message}`);
    }
  }

  // Conversion Funnel Analysis
  async createConversionFunnel(funnelData: Partial<ConversionFunnel>): Promise<ConversionFunnel> {
    const query = `
      INSERT INTO conversion_funnels (
        funnel_name, description, funnel_steps, is_active,
        conversion_goal, conversion_value, time_window_hours,
        created_by, tenant_id
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;

    const values = [
      funnelData.funnel_name,
      funnelData.description || null,
      funnelData.funnel_steps,
      funnelData.is_active !== false,
      funnelData.conversion_goal || null,
      funnelData.conversion_value || null,
      funnelData.time_window_hours || 24,
      funnelData.created_by || null,
      funnelData.tenant_id || null
    ];

    try {
      const result = await this.pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Failed to create conversion funnel: ${error.message}`);
    }
  }

  async trackFunnelStep(sessionId: string, funnelId: number, stepNumber: number, stepName: string, stepData?: Partial<FunnelStepTracking>): Promise<FunnelStepTracking> {
    // Check if step already exists for this session
    const existingStepQuery = `
      SELECT * FROM user_funnel_steps 
      WHERE session_id = $1 AND funnel_id = $2 AND step_number = $3
    `;
    const existingResult = await this.pool.query(existingStepQuery, [sessionId, funnelId, stepNumber]);

    let query: string;
    let values: any[];

    if (existingResult.rows.length > 0) {
      // Update existing step
      query = `
        UPDATE user_funnel_steps 
        SET step_completed = $4, step_timestamp = CURRENT_TIMESTAMP, metadata = $5
        WHERE id = $6
        RETURNING *
      `;
      values = [
        true,
        stepData?.metadata || {},
        existingResult.rows[0].id
      ];
    } else {
      // Create new step
      query = `
        INSERT INTO user_funnel_steps (
          funnel_id, session_id, step_number, step_name,
          step_completed, step_timestamp, metadata
        )
        VALUES ($1, $2, $3, $4, true, CURRENT_TIMESTAMP, $5)
        RETURNING *
      `;
      values = [
        funnelId,
        sessionId,
        stepNumber,
        stepName,
        stepData?.metadata || {}
      ];
    }

    try {
      const result = await this.pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Failed to track funnel step: ${error.message}`);
    }
  }

  async getFunnelAnalysis(funnelId: number, dateRange?: { start: Date; end: Date }): Promise<any> {
    const funnelQuery = 'SELECT * FROM conversion_funnels WHERE id = $1';
    const funnelResult = await this.pool.query(funnelQuery, [funnelId]);
    
    if (funnelResult.rows.length === 0) {
      throw new Error('Funnel not found');
    }

    const funnel = funnelResult.rows[0];
    let dateFilter = '';
    const values = [funnelId];

    if (dateRange) {
      dateFilter = ' AND step_timestamp BETWEEN $2 AND $3';
      values.push(dateRange.start, dateRange.end);
    }

    // Get funnel steps analysis
    const stepsQuery = `
      SELECT 
        step_number,
        step_name,
        COUNT(*) as total_sessions,
        SUM(CASE WHEN step_completed THEN 1 ELSE 0 END) as completed_sessions,
        SUM(CASE WHEN step_completed THEN 1 ELSE 0 END) * 100.0 / COUNT(*) as completion_rate,
        AVG(CASE WHEN step_completed THEN EXTRACT(EPOCH FROM (step_timestamp - step_timestamp)) ELSE NULL END) as avg_time_to_complete
      FROM user_funnel_steps
      WHERE funnel_id = $1 ${dateFilter}
      GROUP BY step_number, step_name
      ORDER BY step_number
    `;

    const stepsResult = await this.pool.query(stepsQuery, values);

    // Get drop-off analysis
    const dropOffQuery = `
      SELECT 
        step_number,
        step_name,
        COUNT(*) as sessions_that_reached_step,
        SUM(CASE WHEN drop_off_point THEN 1 ELSE 0 END) as drop_off_sessions,
        SUM(CASE WHEN drop_off_point THEN 1 ELSE 0 END) * 100.0 / COUNT(*) as drop_off_rate
      FROM user_funnel_steps
      WHERE funnel_id = $1 ${dateFilter}
      GROUP BY step_number, step_name
      ORDER BY step_number
    `;

    const dropOffResult = await this.pool.query(dropOffQuery, values);

    return {
      funnel,
      stepsAnalysis: stepsResult.rows,
      dropOffAnalysis: dropOffResult.rows,
      totalSteps: funnel.funnel_steps.length
    };
  }

  // User Journey Path Analysis
  async analyzeUserPaths(dateRange?: { start: Date; end: Date }, deviceType?: string): Promise<UserJourneyPath[]> {
    let query = `
      SELECT 
        path_sequence,
        path_names,
        path_events,
        COUNT(*) as session_count,
        COUNT(DISTINCT session_id) as unique_users,
        AVG(duration_seconds) as average_duration_seconds,
        SUM(CASE WHEN is_conversion THEN 1 ELSE 0 END) as conversion_count
      FROM (
        SELECT 
          session_id,
          array_agg(page_url ORDER BY timestamp) as path_sequence,
          array_agg(page_title ORDER BY timestamp) as path_names,
          array_agg(event_type ORDER BY timestamp) as path_events,
          duration_seconds,
          CASE WHEN conversion_value > 0 THEN true ELSE false END as is_conversion
        FROM (
          SELECT 
            s.session_id,
            COALESCE(e.page_url, s.landing_page) as page_url,
            COALESCE(e.page_title, 'Unknown') as page_title,
            e.event_type,
            s.duration_seconds,
            s.conversion_value,
            COALESCE(e.timestamp, s.start_time) as timestamp
          FROM user_sessions s
          LEFT JOIN user_events e ON s.session_id = e.session_id
          WHERE 1=1
    `;
    
    const values: any[] = [];
    
    if (dateRange) {
      query += ' AND s.start_time BETWEEN $1 AND $2';
      values.push(dateRange.start, dateRange.end);
    }

    if (deviceType) {
      query += ` AND s.device_info->>'type' = $${values.length + 1}`;
      values.push(deviceType);
    }

    query += `
        ) path_events
        GROUP BY session_id, duration_seconds, conversion_value
      ) path_analysis
      GROUP BY path_sequence, path_names, path_events
      ORDER BY session_count DESC, unique_users DESC
      LIMIT 100
    `;

    try {
      const result = await this.pool.query(query, values);
      return result.rows;
    } catch (error) {
      throw new Error(`Failed to analyze user paths: ${error.message}`);
    }
  }

  // A/B Testing Integration
  async createABTest(testData: Partial<ABTest>): Promise<ABTest> {
    const query = `
      INSERT INTO behavior_ab_tests (
        test_name, test_description, test_type, target_audience,
        variants, traffic_split, start_date, end_date,
        is_active, status, success_metric, success_criteria,
        created_by, tenant_id
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
      RETURNING *
    `;

    const values = [
      testData.test_name,
      testData.test_description || null,
      testData.test_type,
      testData.target_audience || {},
      testData.variants,
      testData.traffic_split,
      testData.start_date || new Date(),
      testData.end_date || null,
      testData.is_active !== false,
      testData.status || 'draft',
      testData.success_metric || null,
      testData.success_criteria || {},
      testData.created_by || null,
      testData.tenant_id || null
    ];

    try {
      const result = await this.pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Failed to create A/B test: ${error.message}`);
    }
  }

  async assignUserToTest(sessionId: string, testId: number): Promise<TestAssignment> {
    // Get test configuration
    const testQuery = 'SELECT * FROM behavior_ab_tests WHERE id = $1 AND is_active = true';
    const testResult = await this.pool.query(testQuery, [testId]);
    
    if (testResult.rows.length === 0) {
      throw new Error('Active test not found');
    }

    const test = testResult.rows[0];
    
    // Check if user already assigned
    const existingQuery = 'SELECT * FROM behavior_test_assignments WHERE test_id = $1 AND session_id = $2';
    const existingResult = await this.pool.query(existingQuery, [testId, sessionId]);
    
    if (existingResult.rows.length > 0) {
      return existingResult.rows[0];
    }

    // Simple hash-based assignment (in production, use more sophisticated randomization)
    const sessionHash = this.hashCode(sessionId);
    const totalWeight = Object.values(test.traffic_split).reduce((sum: number, weight: any) => sum + weight, 0);
    const normalizedHash = (sessionHash % totalWeight) + 1;
    
    let cumulativeWeight = 0;
    let assignedVariant = '';
    
    for (const [variant, weight] of Object.entries(test.traffic_split)) {
      cumulativeWeight += weight;
      if (normalizedHash <= cumulativeWeight) {
        assignedVariant = variant;
        break;
      }
    }

    const query = `
      INSERT INTO behavior_test_assignments (
        test_id, session_id, variant_assigned
      )
      VALUES ($1, $2, $3)
      RETURNING *
    `;

    try {
      const result = await this.pool.query(query, [testId, sessionId, assignedVariant]);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Failed to assign user to test: ${error.message}`);
    }
  }

  async recordTestConversion(sessionId: string, testId: number, conversionValue?: number): Promise<void> {
    const query = `
      UPDATE behavior_test_assignments 
      SET conversion_achieved = true, conversion_value = $3
      WHERE test_id = $1 AND session_id = $2
    `;

    try {
      await this.pool.query(query, [testId, sessionId, conversionValue || null]);
    } catch (error) {
      throw new Error(`Failed to record test conversion: ${error.message}`);
    }
  }

  async getTestResults(testId: number): Promise<any> {
    const testQuery = 'SELECT * FROM behavior_ab_tests WHERE id = $1';
    const testResult = await this.pool.query(testQuery, [testId]);
    
    if (testResult.rows.length === 0) {
      throw new Error('Test not found');
    }

    const test = testResult.rows[0];

    const resultsQuery = `
      SELECT 
        variant_assigned,
        COUNT(*) as total_assignments,
        SUM(CASE WHEN conversion_achieved THEN 1 ELSE 0 END) as conversions,
        AVG(conversion_value) as avg_conversion_value,
        SUM(CASE WHEN conversion_achieved THEN 1 ELSE 0 END) * 100.0 / COUNT(*) as conversion_rate
      FROM behavior_test_assignments
      WHERE test_id = $1
      GROUP BY variant_assigned
      ORDER BY conversion_rate DESC
    `;

    const resultsResult = await this.pool.query(resultsQuery, [testId]);

    return {
      test,
      results: resultsResult.rows,
      summary: {
        totalParticipants: resultsResult.rows.reduce((sum: number, row: any) => sum + parseInt(row.total_assignments), 0),
        totalConversions: resultsResult.rows.reduce((sum: number, row: any) => sum + parseInt(row.conversions), 0)
      }
    };
  }

  // User Segmentation
  async createUserSegment(segmentData: Partial<UserSegment>): Promise<UserSegment> {
    const query = `
      INSERT INTO user_behavior_segments (
        segment_name, segment_description, segment_type, criteria,
        dynamic_query, is_dynamic, is_active, created_by, tenant_id
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;

    const values = [
      segmentData.segment_name,
      segmentData.segment_description || null,
      segmentData.segment_type,
      segmentData.criteria,
      segmentData.dynamic_query || null,
      segmentData.is_dynamic || false,
      segmentData.is_active !== false,
      segmentData.created_by || null,
      segmentData.tenant_id || null
    ];

    try {
      const result = await this.pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Failed to create user segment: ${error.message}`);
    }
  }

  async updateSegmentMembership(segmentId: number, sessionId: string, userId?: string): Promise<void> {
    const query = `
      INSERT INTO user_segment_membership (segment_id, session_id, user_id)
      VALUES ($1, $2, $3)
      ON CONFLICT (segment_id, session_id)
      DO UPDATE SET last_activity = CURRENT_TIMESTAMP, is_active = true
    `;

    try {
      await this.pool.query(query, [segmentId, sessionId, userId || null]);
    } catch (error) {
      throw new Error(`Failed to update segment membership: ${error.message}`);
    }
  }

  async getSegmentUsers(segmentId: number, activeOnly = true): Promise<any[]> {
    let query = `
      SELECT usm.*, us.session_data, us.user_data
      FROM user_segment_membership usm
      JOIN user_sessions us ON usm.session_id = us.session_id
      WHERE usm.segment_id = $1
    `;
    const values = [segmentId];

    if (activeOnly) {
      query += ' AND usm.is_active = true';
    }

    query += ' ORDER BY usm.last_activity DESC';

    try {
      const result = await this.pool.query(query, values);
      return result.rows;
    } catch (error) {
      throw new Error(`Failed to get segment users: ${error.message}`);
    }
  }

  // Automated Feedback Collection
  async collectUserFeedback(feedbackData: Partial<UserFeedback>): Promise<UserFeedback> {
    const query = `
      INSERT INTO user_feedback (
        session_id, user_id, feedback_type, nps_score, rating_value,
        feedback_text, sentiment_score, categories, is_actionable,
        response_time_seconds, page_url, feature_context, metadata
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      RETURNING *
    `;

    const values = [
      feedbackData.session_id,
      feedbackData.user_id || null,
      feedbackData.feedback_type,
      feedbackData.nps_score || null,
      feedbackData.rating_value || null,
      feedbackData.feedback_text || null,
      feedbackData.sentiment_score || null,
      feedbackData.categories || [],
      feedbackData.is_actionable || false,
      feedbackData.response_time_seconds || null,
      feedbackData.page_url || null,
      feedbackData.feature_context || {},
      feedbackData.metadata || {}
    ];

    try {
      const result = await this.pool.query(query, values);
      const feedback = result.rows[0];
      
      // Analyze feedback for actionability
      await this.analyzeFeedbackSentiment(feedback.id);
      
      return feedback;
    } catch (error) {
      throw new Error(`Failed to collect user feedback: ${error.message}`);
    }
  }

  async getNPSScore(dateRange?: { start: Date; end: Date }): Promise<any> {
    let query = `
      SELECT 
        COUNT(*) as total_responses,
        AVG(nps_score) as avg_nps_score,
        SUM(CASE WHEN nps_score >= 9 THEN 1 ELSE 0 END) as promoters,
        SUM(CASE WHEN nps_score >= 7 AND nps_score <= 8 THEN 1 ELSE 0 END) as passives,
        SUM(CASE WHEN nps_score <= 6 THEN 1 ELSE 0 END) as detractors,
        (
          SUM(CASE WHEN nps_score >= 9 THEN 1 ELSE 0 END) * 100.0 / COUNT(*)
        ) - (
          SUM(CASE WHEN nps_score <= 6 THEN 1 ELSE 0 END) * 100.0 / COUNT(*)
        ) as nps_score
      FROM user_feedback 
      WHERE feedback_type = 'nps' AND nps_score IS NOT NULL
    `;
    const values: any[] = [];

    if (dateRange) {
      query += ' AND created_at BETWEEN $1 AND $2';
      values.push(dateRange.start, dateRange.end);
    }

    try {
      const result = await this.pool.query(query, values);
      const nps = result.rows[0];
      
      return {
        totalResponses: parseInt(nps.total_responses),
        avgNpsScore: parseFloat(nps.avg_nps_score) || 0,
        promoters: parseInt(nps.promoters) || 0,
        passives: parseInt(nps.passives) || 0,
        detractors: parseInt(nps.detractors) || 0,
        npsScore: parseFloat(nps.nps_score) || 0
      };
    } catch (error) {
      throw new Error(`Failed to get NPS score: ${error.message}`);
    }
  }

  // Real-time Monitoring and Alerting
  async createBehaviorAlert(alertData: Partial<BehaviorAlert>): Promise<BehaviorAlert> {
    const query = `
      INSERT INTO behavior_alerts (
        alert_name, alert_description, alert_type, metric_name,
        threshold_value, comparison_operator, time_window_minutes,
        severity, is_active, notification_channels, alert_frequency_minutes,
        created_by, tenant_id
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      RETURNING *
    `;

    const values = [
      alertData.alert_name,
      alertData.alert_description || null,
      alertData.alert_type,
      alertData.metric_name || null,
      alertData.threshold_value || null,
      alertData.comparison_operator || '>',
      alertData.time_window_minutes || 60,
      alertData.severity || 'medium',
      alertData.is_active !== false,
      alertData.notification_channels || {},
      alertData.alert_frequency_minutes || 60,
      alertData.created_by || null,
      alertData.tenant_id || null
    ];

    try {
      const result = await this.pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Failed to create behavior alert: ${error.message}`);
    }
  }

  async checkBehaviorAlerts(): Promise<void> {
    try {
      // Get all active alerts
      const alertsQuery = `
        SELECT * FROM behavior_alerts 
        WHERE is_active = true 
        AND (last_triggered IS NULL OR last_triggered < NOW() - (alert_frequency_minutes || 60) * INTERVAL '1 minute')
      `;
      
      const alerts = await this.pool.query(alertsQuery);
      
      for (const alert of alerts.rows) {
        await this.evaluateAlert(alert);
      }
    } catch (error) {
      console.error('Error checking behavior alerts:', error);
    }
  }

  private async evaluateAlert(alert: any): Promise<void> {
    const timeWindowStart = new Date(Date.now() - (alert.time_window_minutes * 60 * 1000));
    
    let metricQuery = '';
    let queryParams = [];
    
    switch (alert.metric_name) {
      case 'bounce_rate':
        metricQuery = `
          SELECT 
            COUNT(*) as total_sessions,
            SUM(CASE WHEN is_bounce THEN 1 ELSE 0 END) as bounce_sessions,
            SUM(CASE WHEN is_bounce THEN 1 ELSE 0 END) * 100.0 / COUNT(*) as bounce_rate
          FROM user_sessions 
          WHERE start_time >= $1
        `;
        queryParams = [timeWindowStart];
        break;
        
      case 'avg_session_duration':
        metricQuery = `
          SELECT AVG(duration_seconds) as avg_duration
          FROM user_sessions 
          WHERE start_time >= $1 AND duration_seconds IS NOT NULL
        `;
        queryParams = [timeWindowStart];
        break;
        
      case 'page_view_rate':
        metricQuery = `
          SELECT COUNT(*) as total_page_views
          FROM user_events 
          WHERE timestamp >= $1 AND event_type = 'page_view'
        `;
        queryParams = [timeWindowStart];
        break;
        
      default:
        return; // Unknown metric
    }

    try {
      const result = await this.pool.query(metricQuery, queryParams);
      const metricValue = parseFloat(result.rows[0][Object.keys(result.rows[0])[1]]) || 0;
      
      // Check if threshold is exceeded
      let thresholdExceeded = false;
      const threshold = alert.threshold_value;
      
      switch (alert.comparison_operator) {
        case '>':
          thresholdExceeded = metricValue > threshold;
          break;
        case '<':
          thresholdExceeded = metricValue < threshold;
          break;
        case '>=':
          thresholdExceeded = metricValue >= threshold;
          break;
        case '<=':
          thresholdExceeded = metricValue <= threshold;
          break;
        case '=':
          thresholdExceeded = metricValue === threshold;
          break;
      }

      if (thresholdExceeded) {
        await this.triggerAlert(alert, metricValue, timeWindowStart);
      }
    } catch (error) {
      console.error(`Error evaluating alert ${alert.id}:`, error);
    }
  }

  private async triggerAlert(alert: any, metricValue: number, timeWindowStart: Date): Promise<void> {
    const triggerQuery = `
      INSERT INTO behavior_alert_triggers (
        alert_id, trigger_value, threshold_value, time_window_start, time_window_end, context_data
      )
      VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP, $5)
      RETURNING *
    `;

    const contextData = {
      alert_name: alert.alert_name,
      metric_name: alert.metric_name,
      threshold_value: alert.threshold_value,
      comparison_operator: alert.comparison_operator,
      time_window_minutes: alert.time_window_minutes
    };

    try {
      const result = await this.pool.query(triggerQuery, [
        alert.id,
        metricValue,
        alert.threshold_value,
        timeWindowStart,
        contextData
      ]);
      
      // Update alert last triggered time
      await this.pool.query(
        'UPDATE behavior_alerts SET last_triggered = CURRENT_TIMESTAMP, trigger_count = trigger_count + 1 WHERE id = $1',
        [alert.id]
      );
      
      // Send notifications (implement based on notification_channels)
      await this.sendAlertNotifications(alert, result.rows[0]);
      
    } catch (error) {
      console.error('Error triggering alert:', error);
    }
  }

  private async sendAlertNotifications(alert: any, trigger: any): Promise<void> {
    // Implement notification sending logic
    // This could send emails, Slack messages, webhooks, etc.
    console.log(`Alert triggered: ${alert.alert_name} - ${alert.alert_description}`);
  }

  private async analyzeFeedbackSentiment(feedbackId: number): Promise<void> {
    // Simple sentiment analysis - in production, use a proper NLP service
    // This is a placeholder implementation
    const feedbackQuery = 'SELECT feedback_text FROM user_feedback WHERE id = $1';
    const result = await this.pool.query(feedbackQuery, [feedbackId]);
    
    if (result.rows.length > 0 && result.rows[0].feedback_text) {
      const text = result.rows[0].feedback_text.toLowerCase();
      let sentimentScore = 0;
      
      // Simple keyword-based sentiment analysis
      const positiveWords = ['good', 'great', 'excellent', 'love', 'amazing', 'perfect', 'awesome'];
      const negativeWords = ['bad', 'terrible', 'hate', 'awful', 'horrible', 'worst', 'sucks'];
      
      positiveWords.forEach(word => {
        if (text.includes(word)) sentimentScore += 0.2;
      });
      
      negativeWords.forEach(word => {
        if (text.includes(word)) sentimentScore -= 0.2;
      });
      
      // Clamp between -1 and 1
      sentimentScore = Math.max(-1, Math.min(1, sentimentScore));
      
      // Update feedback with sentiment score
      await this.pool.query(
        'UPDATE user_feedback SET sentiment_score = $1 WHERE id = $2',
        [sentimentScore, feedbackId]
      );
    }
  }

  // Comprehensive Reporting
  async generateBehaviorReport(dateRange: { start: Date; end: Date }, filters?: any): Promise<any> {
    const reportData = await Promise.all([
      this.getSessionSummary(dateRange, filters),
      this.getEventSummary(dateRange, filters),
      this.getTopPages(dateRange, filters),
      this.getUserFlowAnalysis(dateRange, filters),
      this.getDeviceBreakdown(dateRange, filters),
      this.getConversionFunnelSummary(dateRange, filters),
      this.getABTestSummary(dateRange, filters),
      this.getUserFeedbackSummary(dateRange, filters)
    ]);

    return {
      dateRange,
      filters: filters || {},
      sessionSummary: reportData[0],
      eventSummary: reportData[1],
      topPages: reportData[2],
      userFlow: reportData[3],
      deviceBreakdown: reportData[4],
      funnelSummary: reportData[5],
      abTestSummary: reportData[6],
      feedbackSummary: reportData[7],
      generatedAt: new Date()
    };
  }

  private async getSessionSummary(dateRange: { start: Date; end: Date }, filters?: any): Promise<any> {
    const query = `
      SELECT 
        COUNT(*) as total_sessions,
        COUNT(DISTINCT user_id) as unique_users,
        AVG(duration_seconds) as avg_session_duration,
        SUM(CASE WHEN is_bounce THEN 1 ELSE 0 END) * 100.0 / COUNT(*) as bounce_rate,
        SUM(page_views_count) as total_page_views,
        AVG(page_views_count) as avg_page_views_per_session,
        SUM(events_count) as total_events
      FROM user_sessions
      WHERE start_time BETWEEN $1 AND $2
    `;
    
    const result = await this.pool.query(query, [dateRange.start, dateRange.end]);
    return result.rows[0];
  }

  private async getEventSummary(dateRange: { start: Date; end: Date }, filters?: any): Promise<any> {
    const query = `
      SELECT 
        event_type,
        event_name,
        COUNT(*) as event_count,
        COUNT(DISTINCT session_id) as unique_sessions,
        AVG(time_on_page_seconds) as avg_time_on_page
      FROM user_events
      WHERE timestamp BETWEEN $1 AND $2
      GROUP BY event_type, event_name
      ORDER BY event_count DESC
      LIMIT 20
    `;
    
    const result = await this.pool.query(query, [dateRange.start, dateRange.end]);
    return result.rows;
  }

  private async getTopPages(dateRange: { start: Date; end: Date }, filters?: any): Promise<any> {
    const query = `
      SELECT 
        page_url,
        page_title,
        COUNT(*) as page_views,
        COUNT(DISTINCT session_id) as unique_visitors,
        AVG(time_on_page_seconds) as avg_time_on_page
      FROM user_events
      WHERE event_type = 'page_view' AND timestamp BETWEEN $1 AND $2
      GROUP BY page_url, page_title
      ORDER BY page_views DESC
      LIMIT 20
    `;
    
    const result = await this.pool.query(query, [dateRange.start, dateRange.end]);
    return result.rows;
  }

  private async getUserFlowAnalysis(dateRange: { start: Date; end: Date }, filters?: any): Promise<any> {
    // Get most common page transitions
    const query = `
      WITH page_transitions AS (
        SELECT 
          e1.page_url as from_page,
          e2.page_url as to_page,
          COUNT(*) as transition_count
        FROM user_events e1
        JOIN user_events e2 ON e1.session_id = e2.session_id AND e2.timestamp > e1.timestamp
        WHERE e1.event_type = 'page_view' 
        AND e2.event_type = 'page_view'
        AND e1.timestamp BETWEEN $1 AND $2
        AND e2.timestamp BETWEEN $1 AND $2
        AND e1.page_url != e2.page_url
        GROUP BY e1.page_url, e2.page_url
      )
      SELECT * FROM page_transitions
      ORDER BY transition_count DESC
      LIMIT 20
    `;
    
    const result = await this.pool.query(query, [dateRange.start, dateRange.end]);
    return result.rows;
  }

  private async getDeviceBreakdown(dateRange: { start: Date; end: Date }, filters?: any): Promise<any> {
    const query = `
      SELECT 
        browser_info->>'name' as browser,
        device_info->>'type' as device_type,
        device_info->>'os' as operating_system,
        COUNT(*) as sessions,
        COUNT(DISTINCT user_id) as unique_users
      FROM user_sessions
      WHERE start_time BETWEEN $1 AND $2
      GROUP BY browser_info->>'name', device_info->>'type', device_info->>'os'
      ORDER BY sessions DESC
    `;
    
    const result = await this.pool.query(query, [dateRange.start, dateRange.end]);
    return result.rows;
  }

  private async getConversionFunnelSummary(dateRange: { start: Date; end: Date }, filters?: any): Promise<any> {
    const query = `
      SELECT 
        cf.funnel_name,
        COUNT(DISTINCT ufs.session_id) as total_sessions,
        SUM(CASE WHEN ufs.step_completed THEN 1 ELSE 0 END) as completed_steps,
        AVG(CAST(ufs.step_number as FLOAT)) as avg_steps_completed
      FROM conversion_funnels cf
      LEFT JOIN user_funnel_steps ufs ON cf.id = ufs.funnel_id
      WHERE cf.is_active = true
      GROUP BY cf.id, cf.funnel_name
      ORDER BY total_sessions DESC
    `;
    
    const result = await this.pool.query(query);
    return result.rows;
  }

  private async getABTestSummary(dateRange: { start: Date; end: Date }, filters?: any): Promise<any> {
    const query = `
      SELECT 
        test_name,
        status,
        COUNT(DISTINCT session_id) as total_participants,
        SUM(CASE WHEN conversion_achieved THEN 1 ELSE 0 END) as conversions,
        AVG(CASE WHEN conversion_achieved THEN conversion_value END) as avg_conversion_value
      FROM behavior_ab_tests bat
      LEFT JOIN behavior_test_assignments bta ON bat.id = bta.test_id
      WHERE created_at BETWEEN $1 AND $2
      GROUP BY id, test_name, status
      ORDER BY total_participants DESC
    `;
    
    const result = await this.pool.query(query, [dateRange.start, dateRange.end]);
    return result.rows;
  }

  private async getUserFeedbackSummary(dateRange: { start: Date; end: Date }, filters?: any): Promise<any> {
    const query = `
      SELECT 
        feedback_type,
        COUNT(*) as total_feedback,
        AVG(nps_score) as avg_nps_score,
        AVG(rating_value) as avg_rating,
        AVG(sentiment_score) as avg_sentiment,
        SUM(CASE WHEN is_actionable THEN 1 ELSE 0 END) as actionable_feedback
      FROM user_feedback
      WHERE created_at BETWEEN $1 AND $2
      GROUP BY feedback_type
      ORDER BY total_feedback DESC
    `;
    
    const result = await this.pool.query(query, [dateRange.start, dateRange.end]);
    return result.rows;
  }

  // Performance Tracking
  async trackPagePerformance(performanceData: Partial<PagePerformance>): Promise<PagePerformance> {
    const query = `
      INSERT INTO page_performance_metrics (
        page_url, session_id, load_time_ms, dom_content_loaded_ms,
        first_contentful_paint_ms, largest_contentful_paint_ms,
        cumulative_layout_shift, first_input_delay_ms, speed_index,
        time_to_interactive_ms, device_type, browser_type, connection_type,
        viewport_width, viewport_height, metadata
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
      RETURNING *
    `;

    const values = [
      performanceData.page_url,
      performanceData.session_id,
      performanceData.load_time_ms || null,
      performanceData.dom_content_loaded_ms || null,
      performanceData.first_contentful_paint_ms || null,
      performanceData.largest_contentful_paint_ms || null,
      performanceData.cumulative_layout_shift || null,
      performanceData.first_input_delay_ms || null,
      performanceData.speed_index || null,
      performanceData.time_to_interactive_ms || null,
      performanceData.device_type || null,
      performanceData.browser_type || null,
      performanceData.connection_type || null,
      performanceData.viewport_width || null,
      performanceData.viewport_height || null,
      performanceData.metadata || {}
    ];

    try {
      const result = await this.pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Failed to track page performance: ${error.message}`);
    }
  }

  async getPagePerformanceMetrics(pageUrl: string, dateRange?: { start: Date; end: Date }): Promise<any> {
    let query = `
      SELECT 
        AVG(load_time_ms) as avg_load_time,
        AVG(dom_content_loaded_ms) as avg_dom_content_loaded,
        AVG(first_contentful_paint_ms) as avg_first_contentful_paint,
        AVG(largest_contentful_paint_ms) as avg_largest_contentful_paint,
        AVG(cumulative_layout_shift) as avg_cumulative_layout_shift,
        AVG(first_input_delay_ms) as avg_first_input_delay,
        AVG(speed_index) as avg_speed_index,
        AVG(time_to_interactive_ms) as avg_time_to_interactive
      FROM page_performance_metrics
      WHERE page_url = $1
    `;
    
    const values = [pageUrl];

    if (dateRange) {
      query += ' AND timestamp BETWEEN $2 AND $3';
      values.push(dateRange.start, dateRange.end);
    }

    try {
      const result = await this.pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Failed to get page performance metrics: ${error.message}`);
    }
  }

  // Utility Methods
  private hashCode(str: string): number {
    let hash = 0;
    if (str.length === 0) return hash;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash);
  }

  // Real-time data streaming
  onSessionCreated(callback: (session: UserSession) => void) {
    this.eventEmitter.on('sessionCreated', callback);
  }

  onEventTracked(callback: (event: UserEvent) => void) {
    this.eventEmitter.on('eventTracked', callback);
  }

  onAlertTriggered(callback: (alert: any) => void) {
    this.eventEmitter.on('alertTriggered', callback);
  }

  // Health check
  async healthCheck(): Promise<{ status: string; timestamp: Date; uptime: number }> {
    try {
      const result = await this.pool.query('SELECT NOW() as current_time, pg_postmaster_start_time() as start_time');
      const currentTime = new Date(result.rows[0].current_time);
      const startTime = new Date(result.rows[0].start_time);
      
      return {
        status: 'healthy',
        timestamp: currentTime,
        uptime: currentTime.getTime() - startTime.getTime()
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        timestamp: new Date(),
        uptime: 0
      };
    }
  }

  // Cleanup
  async close(): Promise<void> {
    await this.pool.end();
  }
}