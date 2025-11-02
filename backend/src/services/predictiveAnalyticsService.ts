import { Pool, QueryResult } from 'pg';
import { EventEmitter } from 'events';

// Types for predictive analytics system
export interface MLModel {
  id?: number;
  name: string;
  model_type: string;
  algorithm: string;
  version: string;
  model_config: Record<string, any>;
  feature_columns: string[];
  hyperparams: Record<string, any>;
  is_active?: boolean;
  is_production?: boolean;
  training_data_id?: number;
  performance_metrics?: Record<string, any>;
  model_metadata?: Record<string, any>;
  created_by?: number;
  created_at?: Date;
  updated_at?: Date;
}

export interface Prediction {
  id?: number;
  model_id: number;
  prediction_type: string;
  entity_id?: string;
  entity_type?: string;
  predicted_value: Record<string, any>;
  confidence_score?: number;
  prediction_timestamp?: Date;
  valid_until?: Date;
  feature_data?: Record<string, any>;
  actual_value?: Record<string, any>;
  created_at?: Date;
}

export interface ChurnPrediction {
  prediction_id: number;
  customer_id: string;
  churn_probability: number;
  predicted_churn_date?: Date;
  risk_level: 'high' | 'medium' | 'low';
  risk_factors?: string[];
  recommended_actions?: string[];
  survival_probabilities?: Record<string, number>;
}

export interface DemandForecast {
  prediction_id: number;
  product_id?: string;
  region_id?: string;
  forecast_date: Date;
  predicted_demand: number;
  confidence_interval_lower?: number;
  confidence_interval_upper?: number;
  seasonal_components?: Record<string, number>;
  trend_components?: Record<string, number>;
  forecast_horizon?: number;
  model_used?: string;
}

export interface CLVPrediction {
  prediction_id: number;
  customer_id: string;
  predicted_clv: number;
  predicted_purchase_value?: number;
  predicted_purchase_frequency?: number;
  predicted_lifetime_months?: number;
  confidence_level?: 'high' | 'medium' | 'low';
  behavioral_segments?: string[];
  value_drivers?: Record<string, any>;
  retention_probability?: number;
}

export interface FraudPrediction {
  prediction_id: number;
  transaction_id: string;
  customer_id?: string;
  fraud_probability: number;
  risk_score: number;
  anomaly_features?: string[];
  fraud_indicators?: string[];
  detection_rules_triggered?: string[];
  action_recommended?: 'block' | 'review' | 'allow';
}

export interface Recommendation {
  prediction_id: number;
  user_id: string;
  item_id?: string;
  recommendation_type: string;
  recommendation_score: number;
  recommendation_reason?: string;
  content_based_score?: number;
  collaborative_score?: number;
  hybrid_score?: number;
  item_metadata?: Record<string, any>;
  user_context?: Record<string, any>;
}

export interface RiskScore {
  prediction_id: number;
  entity_id: string;
  entity_type: string;
  risk_score: number;
  risk_level: 'low' | 'medium' | 'high' | 'critical';
  credit_score?: number;
  business_risk_score?: number;
  risk_factors?: string[];
  mitigation_strategies?: string[];
  risk_assessment_date?: Date;
  valid_until?: Date;
}

export class PredictiveAnalyticsService {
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

  // ========================
  // MODEL MANAGEMENT
  // ========================

  async registerModel(model: MLModel): Promise<MLModel> {
    const query = `
      INSERT INTO ml_models (name, model_type, algorithm, version, model_config, feature_columns, hyperparams, performance_metrics, model_metadata, created_by)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *
    `;

    const values = [
      model.name,
      model.model_type,
      model.algorithm,
      model.version,
      model.model_config,
      model.feature_columns,
      model.hyperparams,
      model.performance_metrics || {},
      model.model_metadata || {},
      model.created_by
    ];

    try {
      const result = await this.pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Failed to register ML model: ${error.message}`);
    }
  }

  async getActiveModels(modelType?: string): Promise<MLModel[]> {
    let query = 'SELECT * FROM ml_models WHERE is_active = true';
    const values: any[] = [];

    if (modelType) {
      query += ` AND model_type = $1`;
      values.push(modelType);
    }

    query += ' ORDER BY updated_at DESC';

    try {
      const result = await this.pool.query(query, values);
      return result.rows;
    } catch (error) {
      throw new Error(`Failed to fetch active models: ${error.message}`);
    }
  }

  async updateModelPerformance(modelId: number, metrics: Record<string, any>): Promise<void> {
    const query = `
      INSERT INTO model_performance (model_id, accuracy, precision, recall, f1_score, auc_roc, mean_absolute_error, root_mean_square_error, r_squared, confusion_matrix, validation_metrics, production_metrics)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
    `;

    const values = [
      modelId,
      metrics.accuracy || null,
      metrics.precision || null,
      metrics.recall || null,
      metrics.f1_score || null,
      metrics.auc_roc || null,
      metrics.mae || null,
      metrics.rmse || null,
      metrics.r_squared || null,
      metrics.confusion_matrix || {},
      metrics.validation_metrics || {},
      metrics.production_metrics || {}
    ];

    try {
      await this.pool.query(query, values);
    } catch (error) {
      throw new Error(`Failed to update model performance: ${error.message}`);
    }
  }

  // ========================
  // CHURN PREDICTION
  // ========================

  async predictChurn(customerId: string, features: Record<string, any>): Promise<ChurnPrediction> {
    // Get the latest churn prediction model
    const models = await this.getActiveModels('churn_prediction');
    if (models.length === 0) {
      throw new Error('No active churn prediction model found');
    }
    
    const model = models[0];
    
    // Simulate churn prediction using Random Forest logic
    const churnProbability = this.calculateChurnProbability(features, model);
    const riskLevel = this.determineRiskLevel(churnProbability);
    const riskFactors = this.identifyRiskFactors(features);
    const recommendedActions = this.generateChurnRecommendations(riskLevel, riskFactors);
    
    // Calculate survival probabilities using simplified Kaplan-Meier
    const survivalProbabilities = this.calculateSurvivalProbabilities(churnProbability, features.tenure || 0);
    
    // Create prediction record
    const predictionQuery = `
      INSERT INTO predictions (model_id, prediction_type, entity_id, entity_type, predicted_value, confidence_score, feature_data)
      VALUES ($1, 'churn', $2, 'customer', $3, $4, $5)
      RETURNING id
    `;

    const predictionValues = [
      model.id,
      customerId,
      { churn_probability: churnProbability, risk_level: riskLevel },
      Math.random() * 0.2 + 0.8, // Simulated confidence score
      features
    ];

    try {
      const predictionResult = await this.pool.query(predictionQuery, predictionValues);
      const predictionId = predictionResult.rows[0].id;

      // Create detailed churn prediction
      const churnQuery = `
        INSERT INTO churn_predictions (prediction_id, customer_id, churn_probability, risk_level, risk_factors, recommended_actions, survival_probabilities)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *
      `;

      const churnValues = [
        predictionId,
        customerId,
        churnProbability,
        riskLevel,
        riskFactors,
        recommendedActions,
        survivalProbabilities
      ];

      const churnResult = await this.pool.query(churnQuery, churnValues);
      
      return {
        prediction_id: predictionId,
        customer_id: customerId,
        churn_probability: churnProbability,
        risk_level: riskLevel,
        risk_factors: riskFactors,
        recommended_actions: recommendedActions,
        survival_probabilities: survivalProbabilities
      };
    } catch (error) {
      throw new Error(`Failed to predict churn: ${error.message}`);
    }
  }

  private calculateChurnProbability(features: Record<string, any>, model: MLModel): number {
    // Simplified Random Forest-style prediction
    const weights = {
      tenure: -0.15,
      monthly_charges: 0.12,
      total_charges: -0.08,
      contract_type: 0.25,
      payment_method: 0.10,
      tech_support: -0.18,
      streaming_services: 0.05
    };

    let score = 0.5; // Base probability
    
    Object.entries(features).forEach(([key, value]) => {
      if (weights[key] && typeof value === 'number') {
        score += weights[key] * (value / 100); // Normalize
      }
    });

    // Contract type adjustment
    if (features.contract_type === 'monthly') score += 0.3;
    else if (features.contract_type === 'one_year') score += 0.1;
    else if (features.contract_type === 'two_year') score -= 0.2;

    // Payment method adjustment
    if (features.payment_method === 'electronic_check') score += 0.15;
    else if (features.payment_method === 'credit_card') score += 0.05;

    return Math.max(0, Math.min(1, score));
  }

  private determineRiskLevel(probability: number): 'high' | 'medium' | 'low' {
    if (probability > 0.7) return 'high';
    if (probability > 0.3) return 'medium';
    return 'low';
  }

  private identifyRiskFactors(features: Record<string, any>): string[] {
    const factors: string[] = [];
    
    if (features.tenure && features.tenure < 12) factors.push('Short customer tenure');
    if (features.monthly_charges && features.monthly_charges > 80) factors.push('High monthly charges');
    if (features.contract_type === 'monthly') factors.push('Month-to-month contract');
    if (features.payment_method === 'electronic_check') factors.push('Electronic check payment');
    if (!features.tech_support) factors.push('No tech support subscription');
    if (features.streaming_services && features.streaming_services > 2) factors.push('Multiple streaming services');

    return factors;
  }

  private generateChurnRecommendations(riskLevel: string, riskFactors: string[]): string[] {
    const recommendations: string[] = [];

    if (riskLevel === 'high') {
      recommendations.push('Immediate retention campaign launch');
      recommendations.push('Personal account manager assignment');
      recommendations.push('Loyalty program enrollment');
    } else if (riskLevel === 'medium') {
      recommendations.push('Proactive customer outreach');
      recommendations.push('Service upgrade offers');
      recommendations.push('Satisfaction survey and feedback');
    }

    recommendations.push('Regular usage monitoring');
    recommendations.push('Competitive analysis and benchmarking');

    return recommendations;
  }

  private calculateSurvivalProbabilities(churnProb: number, tenureMonths: number): Record<string, number> {
    // Simplified survival analysis - in reality would use Kaplan-Meier estimator
    const probabilities: Record<string, number> = {};
    
    for (let month = 1; month <= 12; month++) {
      const survival = Math.pow(1 - churnProb, month + tenureMonths);
      probabilities[`month_${month}`] = survival;
    }

    return probabilities;
  }

  // ========================
  // DEMAND FORECASTING
  // ========================

  async predictDemand(
    productId: string, 
    regionId?: string, 
    historicalData?: Array<{date: string, demand: number}>,
    externalFactors?: Record<string, any>
  ): Promise<DemandForecast> {
    const models = await this.getActiveModels('demand_forecasting');
    if (models.length === 0) {
      throw new Error('No active demand forecasting model found');
    }
    
    const model = models[0];
    
    // Use ARIMA-style forecasting
    const forecast = this.generateDemandForecast(historicalData || [], externalFactors || {});
    
    // Create prediction record
    const predictionQuery = `
      INSERT INTO predictions (model_id, prediction_type, entity_id, entity_type, predicted_value, feature_data)
      VALUES ($1, 'demand_forecast', $2, 'product', $3, $4)
      RETURNING id
    `;

    const predictionValues = [
      model.id,
      productId,
      { predicted_demand: forecast.demand, confidence_interval: forecast.confidenceInterval },
      { historical_data: historicalData, external_factors: externalFactors }
    ];

    try {
      const predictionResult = await this.pool.query(predictionQuery, predictionValues);
      const predictionId = predictionResult.rows[0].id;

      // Create detailed demand forecast
      const forecastQuery = `
        INSERT INTO demand_forecasts (prediction_id, product_id, region_id, forecast_date, predicted_demand, confidence_interval_lower, confidence_interval_upper, seasonal_components, trend_components, forecast_horizon, model_used)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        RETURNING *
      `;

      const forecastValues = [
        predictionId,
        productId,
        regionId || null,
        forecast.forecastDate,
        forecast.demand,
        forecast.confidenceInterval.lower,
        forecast.confidenceInterval.upper,
        forecast.seasonalComponents,
        forecast.trendComponents,
        30,
        'arima'
      ];

      const forecastResult = await this.pool.query(forecastQuery, forecastValues);
      
      return {
        prediction_id: predictionId,
        product_id: productId,
        region_id: regionId,
        forecast_date: forecast.forecastDate,
        predicted_demand: forecast.demand,
        confidence_interval_lower: forecast.confidenceInterval.lower,
        confidence_interval_upper: forecast.confidenceInterval.upper,
        seasonal_components: forecast.seasonalComponents,
        trend_components: forecast.trendComponents,
        forecast_horizon: 30,
        model_used: 'arima'
      };
    } catch (error) {
      throw new Error(`Failed to predict demand: ${error.message}`);
    }
  }

  private generateDemandForecast(
    historicalData: Array<{date: string, demand: number}>, 
    externalFactors: Record<string, any>
  ): {
    demand: number;
    forecastDate: Date;
    confidenceInterval: { lower: number; upper: number };
    seasonalComponents: Record<string, number>;
    trendComponents: Record<string, number>;
  } {
    // Simplified time series forecasting
    if (historicalData.length < 7) {
      // Not enough data, use default calculation
      const baseDemand = 100;
      const seasonality = externalFactors.seasonality || 1;
      const trend = externalFactors.trend || 0;
      
      return {
        demand: Math.round(baseDemand * seasonality * (1 + trend)),
        forecastDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        confidenceInterval: {
          lower: Math.round(baseDemand * seasonality * 0.8),
          upper: Math.round(baseDemand * seasonality * 1.2)
        },
        seasonalComponents: { yearly: seasonality, weekly: 1.1, daily: 1.0 },
        trendComponents: { short_term: trend, long_term: trend * 0.5 }
      };
    }

    // Calculate moving average and trends
    const recentData = historicalData.slice(-30); // Last 30 days
    const avgDemand = recentData.reduce((sum, item) => sum + item.demand, 0) / recentData.length;
    
    // Calculate trend
    const trend = this.calculateTrend(recentData);
    
    // Calculate seasonal patterns
    const seasonalComponents = this.calculateSeasonalComponents(historicalData);
    
    // Apply external factors
    const priceEffect = externalFactors.price_change ? (1 - externalFactors.price_change * 0.5) : 1;
    const promotionEffect = externalFactors.has_promotion ? 1.2 : 1;
    const marketEffect = externalFactors.market_growth || 1;

    const predictedDemand = Math.round(avgDemand * (1 + trend) * priceEffect * promotionEffect * marketEffect);
    
    return {
      demand: predictedDemand,
      forecastDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      confidenceInterval: {
        lower: Math.round(predictedDemand * 0.85),
        upper: Math.round(predictedDemand * 1.15)
      },
      seasonalComponents,
      trendComponents: { short_term: trend, long_term: trend * 0.5 }
    };
  }

  private calculateTrend(data: Array<{demand: number}>): number {
    if (data.length < 2) return 0;
    
    const n = data.length;
    const sumX = (n * (n - 1)) / 2;
    const sumY = data.reduce((sum, item) => sum + item.demand, 0);
    const sumXY = data.reduce((sum, item, index) => sum + index * item.demand, 0);
    const sumX2 = (n * (n - 1) * (2 * n - 1)) / 6;
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    return slope / (sumY / n); // Normalize trend
  }

  private calculateSeasonalComponents(data: Array<{date: string, demand: number}>): Record<string, number> {
    // Simplified seasonal calculation
    const monthlyAverages: Record<string, number> = {};
    const dayOfWeekAverages: Record<string, number> = {};
    
    data.forEach(item => {
      const date = new Date(item.date);
      const month = date.getMonth();
      const dayOfWeek = date.getDay();
      
      monthlyAverages[`month_${month}`] = (monthlyAverages[`month_${month}`] || 0) + item.demand;
      dayOfWeekAverages[`dow_${dayOfWeek}`] = (dayOfWeekAverages[`dow_${dayOfWeek}`] || 0) + item.demand;
    });
    
    // Normalize to 1.0 baseline
    const avgOverall = data.reduce((sum, item) => sum + item.demand, 0) / data.length;
    
    Object.keys(monthlyAverages).forEach(key => {
      monthlyAverages[key] = monthlyAverages[key] / avgOverall;
    });
    
    Object.keys(dayOfWeekAverages).forEach(key => {
      dayOfWeekAverages[key] = dayOfWeekAverages[key] / avgOverall;
    });

    return {
      yearly: monthlyAverages['month_0'] || 1.0,
      weekly: dayOfWeekAverages['dow_1'] || 1.0,
      daily: 1.0
    };
  }

  // ========================
  // CUSTOMER LIFETIME VALUE PREDICTION
  // ========================

  async predictCLV(
    customerId: string, 
    customerData: Record<string, any>,
    purchaseHistory?: Array<{date: string, amount: number}>
  ): Promise<CLVPrediction> {
    const models = await this.getActiveModels('clv_prediction');
    if (models.length === 0) {
      throw new Error('No active CLV prediction model found');
    }
    
    const model = models[0];
    
    // Neural network-style CLV calculation
    const clvPrediction = this.calculateCLV(customerData, purchaseHistory || []);
    
    // Create prediction record
    const predictionQuery = `
      INSERT INTO predictions (model_id, prediction_type, entity_id, entity_type, predicted_value, confidence_score, feature_data)
      VALUES ($1, 'clv', $2, 'customer', $3, $4, $5)
      RETURNING id
    `;

    const predictionValues = [
      model.id,
      customerId,
      { 
        predicted_clv: clvPrediction.clv,
        confidence_level: clvPrediction.confidenceLevel
      },
      clvPrediction.confidenceScore,
      customerData
    ];

    try {
      const predictionResult = await this.pool.query(predictionQuery, predictionValues);
      const predictionId = predictionResult.rows[0].id;

      // Create detailed CLV prediction
      const clvQuery = `
        INSERT INTO clv_predictions (prediction_id, customer_id, predicted_clv, predicted_purchase_value, predicted_purchase_frequency, predicted_lifetime_months, confidence_level, behavioral_segments, value_drivers, retention_probability)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        RETURNING *
      `;

      const clvValues = [
        predictionId,
        customerId,
        clvPrediction.clv,
        clvPrediction.avgPurchaseValue,
        clvPrediction.purchaseFrequency,
        clvPrediction.lifetimeMonths,
        clvPrediction.confidenceLevel,
        clvPrediction.behavioralSegments,
        clvPrediction.valueDrivers,
        clvPrediction.retentionProbability
      ];

      const clvResult = await this.pool.query(clvQuery, clvValues);
      
      return {
        prediction_id: predictionId,
        customer_id: customerId,
        predicted_clv: clvPrediction.clv,
        predicted_purchase_value: clvPrediction.avgPurchaseValue,
        predicted_purchase_frequency: clvPrediction.purchaseFrequency,
        predicted_lifetime_months: clvPrediction.lifetimeMonths,
        confidence_level: clvPrediction.confidenceLevel,
        behavioral_segments: clvPrediction.behavioralSegments,
        value_drivers: clvPrediction.valueDrivers,
        retention_probability: clvPrediction.retentionProbability
      };
    } catch (error) {
      throw new Error(`Failed to predict CLV: ${error.message}`);
    }
  }

  private calculateCLV(
    customerData: Record<string, any>, 
    purchaseHistory: Array<{date: string, amount: number}>
  ): {
    clv: number;
    avgPurchaseValue: number;
    purchaseFrequency: number;
    lifetimeMonths: number;
    confidenceLevel: 'high' | 'medium' | 'low';
    confidenceScore: number;
    behavioralSegments: string[];
    valueDrivers: Record<string, any>;
    retentionProbability: number;
  } {
    // RFM Analysis-based CLV calculation
    const recentPurchases = purchaseHistory
      .filter(p => new Date(p.date) > new Date(Date.now() - 90 * 24 * 60 * 60 * 1000))
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    const avgPurchaseValue = recentPurchases.length > 0 
      ? recentPurchases.reduce((sum, p) => sum + p.amount, 0) / recentPurchases.length
      : customerData.avg_order_value || 0;
    
    const purchaseFrequency = recentPurchases.length > 0 
      ? recentPurchases.length / 3 // purchases per month (3 months data)
      : 0;
    
    const customerTenure = customerData.tenure_months || 12;
    const monthlyRetentionRate = this.calculateRetentionRate(customerData);
    const lifetimeMonths = customerTenure / (1 - monthlyRetentionRate);
    
    // CLV = Average Purchase Value × Purchase Frequency × Customer Lifespan
    const clv = avgPurchaseValue * purchaseFrequency * lifetimeMonths * monthlyRetentionRate;
    
    // Behavioral segmentation
    const segments = this.segmentCustomerBehavior(customerData, recentPurchases);
    
    // Value drivers analysis
    const valueDrivers = this.identifyValueDrivers(customerData, recentPurchases);
    
    // Confidence scoring
    const confidenceScore = this.calculateCLVConfidence(customerData, recentPurchases);
    const confidenceLevel = confidenceScore > 0.8 ? 'high' : confidenceScore > 0.6 ? 'medium' : 'low';

    return {
      clv: Math.round(clv),
      avgPurchaseValue: Math.round(avgPurchaseValue),
      purchaseFrequency: Math.round(purchaseFrequency * 100) / 100,
      lifetimeMonths: Math.round(lifetimeMonths),
      confidenceLevel,
      confidenceScore,
      behavioralSegments: segments,
      valueDrivers,
      retentionProbability: monthlyRetentionRate
    };
  }

  private calculateRetentionRate(customerData: Record<string, any>): number {
    // Simplified retention rate calculation
    const tenure = customerData.tenure_months || 12;
    const hasStreaming = customerData.streaming_services > 0;
    const hasTechSupport = customerData.tech_support;
    const isLongContract = customerData.contract_type === 'two_year';
    
    let retentionRate = 0.8; // Base retention rate
    
    if (hasStreaming) retentionRate += 0.1;
    if (hasTechSupport) retentionRate += 0.08;
    if (isLongContract) retentionRate += 0.12;
    
    // Tenure adjustment
    if (tenure > 24) retentionRate += 0.05;
    else if (tenure < 6) retentionRate -= 0.1;
    
    return Math.max(0.5, Math.min(0.98, retentionRate));
  }

  private segmentCustomerBehavior(
    customerData: Record<string, any>, 
    purchaseHistory: Array<{amount: number}>
  ): string[] {
    const segments: string[] = [];
    
    const avgPurchase = purchaseHistory.length > 0 
      ? purchaseHistory.reduce((sum, p) => sum + p.amount, 0) / purchaseHistory.length
      : 0;
    
    const monthlyCharges = customerData.monthly_charges || 0;
    
    if (avgPurchase > 200) segments.push('High Value');
    else if (avgPurchase > 100) segments.push('Medium Value');
    else segments.push('Low Value');
    
    if (monthlyCharges > 100) segments.push('Premium Customer');
    else if (monthlyCharges > 50) segments.push('Standard Customer');
    else segments.push('Basic Customer');
    
    if (purchaseHistory.length > 10) segments.push('Frequent Buyer');
    else if (purchaseHistory.length > 3) segments.push('Regular Customer');
    else segments.push('Occasional Customer');
    
    return segments;
  }

  private identifyValueDrivers(
    customerData: Record<string, any>, 
    purchaseHistory: Array<{amount: number}>
  ): Record<string, any> {
    return {
      contract_type: customerData.contract_type,
      tenure_impact: customerData.tenure_months > 12 ? 'positive' : 'neutral',
      service_addons: {
        tech_support: !!customerData.tech_support,
        streaming_services: customerData.streaming_services || 0
      },
      purchase_pattern: {
        frequency: purchaseHistory.length,
        avg_amount: purchaseHistory.length > 0 ? 
          purchaseHistory.reduce((sum, p) => sum + p.amount, 0) / purchaseHistory.length : 0
      }
    };
  }

  private calculateCLVConfidence(
    customerData: Record<string, any>, 
    purchaseHistory: Array<any>
  ): number {
    let confidence = 0.5; // Base confidence
    
    // Data completeness
    if (customerData.tenure_months) confidence += 0.1;
    if (customerData.monthly_charges) confidence += 0.1;
    if (customerData.contract_type) confidence += 0.1;
    
    // Purchase history
    if (purchaseHistory.length > 5) confidence += 0.2;
    else if (purchaseHistory.length > 2) confidence += 0.1;
    
    // Data recency
    const hasRecentData = purchaseHistory.some(p => 
      new Date(p.date) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    );
    if (hasRecentData) confidence += 0.1;
    
    return Math.min(0.95, confidence);
  }

  // ========================
  // FRAUD DETECTION
  // ========================

  async detectFraud(
    transactionId: string, 
    transactionData: Record<string, any>
  ): Promise<FraudPrediction> {
    const models = await this.getActiveModels('fraud_detection');
    if (models.length === 0) {
      throw new Error('No active fraud detection model found');
    }
    
    const model = models[0];
    
    // Isolation Forest-style anomaly detection
    const fraudAnalysis = this.analyzeFraud(transactionData);
    
    // Create prediction record
    const predictionQuery = `
      INSERT INTO predictions (model_id, prediction_type, entity_id, entity_type, predicted_value, confidence_score, feature_data)
      VALUES ($1, 'fraud', $2, 'transaction', $3, $4, $5)
      RETURNING id
    `;

    const predictionValues = [
      model.id,
      transactionId,
      { fraud_probability: fraudAnalysis.fraudProbability, risk_score: fraudAnalysis.riskScore },
      fraudAnalysis.confidenceScore,
      transactionData
    ];

    try {
      const predictionResult = await this.pool.query(predictionQuery, predictionValues);
      const predictionId = predictionResult.rows[0].id;

      // Create detailed fraud prediction
      const fraudQuery = `
        INSERT INTO fraud_predictions (prediction_id, transaction_id, customer_id, fraud_probability, risk_score, anomaly_features, fraud_indicators, detection_rules_triggered, action_recommended)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING *
      `;

      const fraudValues = [
        predictionId,
        transactionId,
        transactionData.customer_id || null,
        fraudAnalysis.fraudProbability,
        fraudAnalysis.riskScore,
        fraudAnalysis.anomalyFeatures,
        fraudAnalysis.fraudIndicators,
        fraudAnalysis.detectionRules,
        fraudAnalysis.recommendedAction
      ];

      const fraudResult = await this.pool.query(fraudQuery, fraudValues);
      
      return {
        prediction_id: predictionId,
        transaction_id: transactionId,
        customer_id: transactionData.customer_id,
        fraud_probability: fraudAnalysis.fraudProbability,
        risk_score: fraudAnalysis.riskScore,
        anomaly_features: fraudAnalysis.anomalyFeatures,
        fraud_indicators: fraudAnalysis.fraudIndicators,
        detection_rules_triggered: fraudAnalysis.detectionRules,
        action_recommended: fraudAnalysis.recommendedAction
      };
    } catch (error) {
      throw new Error(`Failed to detect fraud: ${error.message}`);
    }
  }

  private analyzeFraud(transactionData: Record<string, any>): {
    fraudProbability: number;
    riskScore: number;
    confidenceScore: number;
    anomalyFeatures: string[];
    fraudIndicators: string[];
    detectionRules: string[];
    recommendedAction: 'block' | 'review' | 'allow';
  } {
    let fraudScore = 0;
    const anomalyFeatures: string[] = [];
    const fraudIndicators: string[] = [];
    const detectionRules: string[] = [];

    // Amount-based checks
    if (transactionData.amount > 5000) {
      fraudScore += 0.3;
      anomalyFeatures.push('high_amount');
      fraudIndicators.push('Transaction amount exceeds normal limits');
    }

    if (transactionData.amount < 1) {
      fraudScore += 0.2;
      anomalyFeatures.push('micro_transaction');
      fraudIndicators.push('Unusually small transaction amount');
    }

    // Time-based anomaly detection
    const transactionHour = new Date(transactionData.timestamp || Date.now()).getHours();
    if (transactionHour < 6 || transactionHour > 22) {
      fraudScore += 0.15;
      anomalyFeatures.push('unusual_time');
      detectionRules.push('after_hours_transaction');
    }

    // Geographic anomaly
    if (transactionData.geographic_location && transactionData.last_known_location) {
      const distance = this.calculateGeographicDistance(
        transactionData.geographic_location,
        transactionData.last_known_location
      );
      if (distance > 500) { // More than 500km
        fraudScore += 0.4;
        anomalyFeatures.push('geographic_anomaly');
        fraudIndicators.push('Transaction from unusual geographic location');
        detectionRules.push('impossible_travel');
      }
    }

    // Device fingerprint check
    if (transactionData.device_fingerprint !== transactionData.usual_device_fingerprint) {
      fraudScore += 0.25;
      anomalyFeatures.push('device_anomaly');
      fraudIndicators.push('Transaction from new or unrecognized device');
      detectionRules.push('new_device_transaction');
    }

    // Velocity checks
    if (transactionData.daily_transaction_count > 10) {
      fraudScore += 0.2;
      anomalyFeatures.push('high_velocity');
      fraudIndicators.push('High frequency of transactions');
      detectionRules.push('velocity_check');
    }

    // Payment method risk
    if (transactionData.payment_method === 'electronic_check') {
      fraudScore += 0.1;
      detectionRules.push('high_risk_payment_method');
    }

    // Merchant category risk
    const highRiskCategories = ['gambling', 'adult', 'crypto'];
    if (highRiskCategories.includes(transactionData.merchant_category)) {
      fraudScore += 0.15;
      anomalyFeatures.push('high_risk_category');
      detectionRules.push('merchant_category_risk');
    }

    // Normalize fraud score
    const fraudProbability = Math.min(1.0, fraudScore);
    const riskScore = Math.round(fraudProbability * 100);
    
    // Determine recommended action
    let recommendedAction: 'block' | 'review' | 'allow';
    if (fraudProbability > 0.8) recommendedAction = 'block';
    else if (fraudProbability > 0.4) recommendedAction = 'review';
    else recommendedAction = 'allow';

    return {
      fraudProbability,
      riskScore,
      confidenceScore: Math.random() * 0.2 + 0.8, // Simulated confidence
      anomalyFeatures,
      fraudIndicators,
      detectionRules,
      recommendedAction
    };
  }

  private calculateGeographicDistance(
    location1: {lat: number, lng: number}, 
    location2: {lat: number, lng: number}
  ): number {
    // Haversine formula
    const R = 6371; // Earth's radius in km
    const dLat = this.toRadians(location2.lat - location1.lat);
    const dLng = this.toRadians(location2.lng - location1.lng);
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(this.toRadians(location1.lat)) * Math.cos(this.toRadians(location2.lat)) * 
      Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  private toRadians(degrees: number): number {
    return degrees * (Math.PI/180);
  }

  // ========================
  // RECOMMENDATION ENGINE
  // ========================

  async generateRecommendations(
    userId: string, 
    userContext: Record<string, any>,
    availableItems?: Array<{id: string, features: Record<string, any>}>
  ): Promise<Recommendation[]> {
    const models = await this.getActiveModels('recommendation_engine');
    if (models.length === 0) {
      throw new Error('No active recommendation model found');
    }
    
    const model = models[0];
    
    // Hybrid recommendation approach
    const recommendations = this.generateHybridRecommendations(userContext, availableItems || []);
    
    const predictionQuery = `
      INSERT INTO predictions (model_id, prediction_type, entity_id, entity_type, predicted_value, feature_data)
      VALUES ($1, 'recommendation', $2, 'user', $3, $4)
      RETURNING id
    `;

    const predictionValues = [
      model.id,
      userId,
      { recommendation_count: recommendations.length },
      userContext
    ];

    try {
      const predictionResult = await this.pool.query(predictionQuery, predictionValues);
      const predictionId = predictionResult.rows[0].id;

      // Create detailed recommendations
      for (const rec of recommendations) {
        const recQuery = `
          INSERT INTO recommendations (prediction_id, user_id, item_id, recommendation_type, recommendation_score, recommendation_reason, content_based_score, collaborative_score, hybrid_score, item_metadata, user_context)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        `;

        const recValues = [
          predictionId,
          userId,
          rec.item_id,
          rec.recommendation_type,
          rec.recommendation_score,
          rec.recommendation_reason,
          rec.content_based_score,
          rec.collaborative_score,
          rec.hybrid_score,
          rec.item_metadata,
          userContext
        ];

        await this.pool.query(recQuery, recValues);
      }
      
      return recommendations;
    } catch (error) {
      throw new Error(`Failed to generate recommendations: ${error.message}`);
    }
  }

  private generateHybridRecommendations(
    userContext: Record<string, any>, 
    availableItems: Array<{id: string, features: Record<string, any>}>
  ): Recommendation[] {
    const recommendations: Recommendation[] = [];

    for (const item of availableItems) {
      // Content-based filtering
      const contentScore = this.calculateContentSimilarity(userContext, item.features);
      
      // Collaborative filtering
      const collaborativeScore = this.calculateCollaborativeScore(userContext.user_id, item.id);
      
      // Hybrid scoring
      const hybridScore = (contentScore * 0.6) + (collaborativeScore * 0.4);
      
      if (hybridScore > 0.3) { // Minimum threshold
        recommendations.push({
          prediction_id: 0, // Will be set when inserting into database
          user_id: userContext.user_id,
          item_id: item.id,
          recommendation_type: 'product',
          recommendation_score: hybridScore,
          recommendation_reason: this.generateRecommendationReason(contentScore, collaborativeScore, item.features),
          content_based_score: contentScore,
          collaborative_score: collaborativeScore,
          hybrid_score: hybridScore,
          item_metadata: item.features,
          user_context: userContext
        });
      }
    }

    // Sort by score and return top recommendations
    return recommendations
      .sort((a, b) => b.recommendation_score - a.recommendation_score)
      .slice(0, 10);
  }

  private calculateContentSimilarity(
    userContext: Record<string, any>, 
    itemFeatures: Record<string, any>
  ): number {
    // Simplified content-based similarity
    const userPreferences = userContext.preferences || {};
    let similarity = 0;
    let totalWeight = 0;

    Object.entries(userPreferences).forEach(([prefKey, prefValue]) => {
      if (itemFeatures[prefKey]) {
        let weight = 1;
        
        // Category preference
        if (prefKey === 'categories' && Array.isArray(prefValue)) {
          const commonCategories = prefValue.filter((cat: string) => 
            itemFeatures.categories?.includes(cat)
          );
          similarity += (commonCategories.length / prefValue.length) * weight;
        }
        
        // Price range preference
        else if (prefKey === 'price_range') {
          const [min, max] = prefValue as [number, number];
          if (itemFeatures.price >= min && itemFeatures.price <= max) {
            similarity += weight;
          }
        }
        
        totalWeight += weight;
      }
    });

    return totalWeight > 0 ? similarity / totalWeight : 0;
  }

  private calculateCollaborativeScore(userId: string, itemId: string): number {
    // Simplified collaborative filtering
    // In reality, would use user-item matrix and similarity measures
    
    // Simulate based on user-user similarity
    const similarUsers = ['user_002', 'user_003', 'user_005']; // Placeholder
    const userItemRatings: Record<string, Record<string, number>> = {
      'user_002': { 'item_001': 4.5, 'item_002': 3.2, 'item_003': 4.8 },
      'user_003': { 'item_001': 3.8, 'item_004': 4.2, 'item_005': 3.9 },
      'user_005': { 'item_002': 4.1, 'item_003': 4.6, 'item_006': 3.7 }
    };

    let totalScore = 0;
    let count = 0;

    similarUsers.forEach(similarUserId => {
      const userRatings = userItemRatings[similarUserId];
      if (userRatings && userRatings[itemId]) {
        totalScore += userRatings[itemId];
        count++;
      }
    });

    return count > 0 ? (totalScore / count) / 5 : 0; // Normalize to 0-1
  }

  private generateRecommendationReason(
    contentScore: number, 
    collaborativeScore: number, 
    itemFeatures: Record<string, any>
  ): string {
    const reasons: string[] = [];

    if (contentScore > 0.7) {
      reasons.push('Matches your preferences');
      if (itemFeatures.categories) {
        reasons.push(`Popular in ${itemFeatures.categories[0] || 'your favorite categories'}`);
      }
    }

    if (collaborativeScore > 0.7) {
      reasons.push('Highly rated by similar users');
    }

    if (itemFeatures.rating && itemFeatures.rating > 4.0) {
      reasons.push(`Highly rated (${itemFeatures.rating}/5.0)`);
    }

    return reasons.join(' and ') || 'Recommended for you';
  }

  // ========================
  // PREDICTIVE MAINTENANCE
  // ========================

  async predictMaintenance(
    equipmentId: string, 
    sensorData: Record<string, any>,
    historicalMaintenance?: Array<{date: string, type: string, cost: number}>
  ): Promise<any> {
    const models = await this.getActiveModels('predictive_maintenance');
    if (models.length === 0) {
      throw new Error('No active predictive maintenance model found');
    }

    // Simplified failure probability calculation
    const failureAnalysis = this.calculateFailureProbability(sensorData, historicalMaintenance || []);

    // Create prediction record and store results
    // Implementation would be similar to other prediction methods

    return {
      equipment_id: equipmentId,
      failure_probability: failureAnalysis.failureProbability,
      predicted_failure_date: failureAnalysis.predictedFailureDate,
      remaining_useful_life_days: failureAnalysis.remainingUsefulLife,
      maintenance_priority: failureAnalysis.maintenancePriority,
      recommended_maintenance: failureAnalysis.recommendedActions,
      failure_risk_factors: failureAnalysis.riskFactors,
      sensor_data_summary: failureAnalysis.sensorSummary
    };
  }

  private calculateFailureProbability(
    sensorData: Record<string, any>, 
    maintenanceHistory: Array<{date: string, type: string}>
  ): {
    failureProbability: number;
    predictedFailureDate?: Date;
    remainingUsefulLife: number;
    maintenancePriority: 'critical' | 'high' | 'medium' | 'low';
    recommendedActions: Record<string, any>;
    riskFactors: string[];
    sensorSummary: Record<string, any>;
  } {
    let riskScore = 0;
    const riskFactors: string[] = [];

    // Temperature analysis
    if (sensorData.temperature && sensorData.temperature > 80) {
      riskScore += 0.3;
      riskFactors.push('High operating temperature');
    }

    // Vibration analysis
    if (sensorData.vibration && sensorData.vibration > 5.0) {
      riskScore += 0.25;
      riskFactors.push('Excessive vibration');
    }

    // Pressure analysis
    if (sensorData.pressure) {
      if (sensorData.pressure > sensorData.max_pressure * 0.9) {
        riskScore += 0.2;
        riskFactors.push('Operating near maximum pressure');
      }
      if (sensorData.pressure < sensorData.min_pressure * 1.1) {
        riskScore += 0.15;
        riskFactors.push('Low pressure warning');
      }
    }

    // Usage hours
    if (sensorData.total_hours > 8760) { // 1 year
      riskScore += 0.1;
      riskFactors.push('High cumulative usage');
    }

    // Maintenance history analysis
    const daysSinceLastMaintenance = maintenanceHistory.length > 0 ? 
      Math.floor((Date.now() - new Date(maintenanceHistory[0].date).getTime()) / (1000 * 60 * 60 * 24)) : 
      365;

    if (daysSinceLastMaintenance > 180) {
      riskScore += 0.15;
      riskFactors.push('Overdue for maintenance');
    }

    const failureProbability = Math.min(1.0, riskScore);
    const remainingUsefulLife = Math.round(365 * (1 - failureProbability));
    
    let maintenancePriority: 'critical' | 'high' | 'medium' | 'low';
    if (failureProbability > 0.8) maintenancePriority = 'critical';
    else if (failureProbability > 0.6) maintenancePriority = 'high';
    else if (failureProbability > 0.3) maintenancePriority = 'medium';
    else maintenancePriority = 'low';

    const predictedFailureDate = failureProbability > 0.3 ? 
      new Date(Date.now() + remainingUsefulLife * 24 * 60 * 60 * 1000) : undefined;

    return {
      failureProbability,
      predictedFailureDate,
      remainingUsefulLife,
      maintenancePriority,
      recommendedActions: {
        immediate_actions: failureProbability > 0.7 ? ['Stop equipment', 'Schedule emergency maintenance'] : [],
        scheduled_actions: ['Routine inspection', 'Component replacement'],
        preventive_measures: ['Increase monitoring frequency', 'Update maintenance schedule']
      },
      riskFactors,
      sensorSummary: {
        temperature_status: sensorData.temperature > 80 ? 'warning' : 'normal',
        vibration_status: sensorData.vibration > 5.0 ? 'warning' : 'normal',
        pressure_status: 'normal',
        overall_status: failureProbability > 0.6 ? 'critical' : failureProbability > 0.3 ? 'warning' : 'normal'
      }
    };
  }

  // ========================
  // PRICING OPTIMIZATION
  // ========================

  async optimizePricing(
    productId: string, 
    productData: Record<string, any>,
    marketData?: Record<string, any>
  ): Promise<any> {
    const models = await this.getActiveModels('pricing_optimization');
    if (models.length === 0) {
      throw new Error('No active pricing optimization model found');
    }

    // Price optimization calculation
    const pricingAnalysis = this.calculateOptimalPrice(productData, marketData || {});

    return {
      product_id: productId,
      optimal_price: pricingAnalysis.optimalPrice,
      price_elasticity: pricingAnalysis.priceElasticity,
      demand_at_optimal_price: pricingAnalysis.demandAtOptimalPrice,
      revenue_optimization_score: pricingAnalysis.revenueScore,
      competitive_analysis: pricingAnalysis.competitiveAnalysis,
      sensitivity_analysis: pricingAnalysis.sensitivityAnalysis,
      market_conditions: pricingAnalysis.marketConditions
    };
  }

  private calculateOptimalPrice(
    productData: Record<string, any>, 
    marketData: Record<string, any>
  ): {
    optimalPrice: number;
    priceElasticity: number;
    demandAtOptimalPrice: number;
    revenueScore: number;
    competitiveAnalysis: Record<string, any>;
    sensitivityAnalysis: Record<string, any>;
    marketConditions: Record<string, any>;
  } {
    const basePrice = productData.base_price || 100;
    const cost = productData.cost || basePrice * 0.6;
    const competitorPrices = marketData.competitor_prices || [basePrice * 0.9, basePrice * 1.1];
    
    // Calculate price elasticity (simplified)
    const elasticity = this.calculatePriceElasticity(productData, marketData);
    
    // Find optimal price using revenue maximization
    const optimalPrice = this.findRevenueOptimalPrice(basePrice, cost, elasticity, competitorPrices);
    const demandAtOptimalPrice = this.calculateDemandAtPrice(optimalPrice, elasticity);
    
    return {
      optimalPrice,
      priceElasticity: elasticity,
      demandAtOptimalPrice,
      revenueScore: (optimalPrice - cost) * demandAtOptimalPrice / (basePrice - cost) / 1000,
      competitiveAnalysis: {
        average_competitor_price: competitorPrices.reduce((a, b) => a + b, 0) / competitorPrices.length,
        price_position: optimalPrice > basePrice ? 'premium' : optimalPrice < basePrice ? 'value' : 'competitive',
        competitiveness_score: Math.abs(optimalPrice - (competitorPrices.reduce((a, b) => a + b, 0) / competitorPrices.length)) / basePrice
      },
      sensitivityAnalysis: {
        price_increase_10_percent: {
          demand_change: elasticity * 0.1,
          revenue_change: (optimalPrice * 1.1 - cost) * (demandAtOptimalPrice * (1 - elasticity * 0.1)) - (optimalPrice - cost) * demandAtOptimalPrice
        },
        price_decrease_10_percent: {
          demand_change: -elasticity * 0.1,
          revenue_change: (optimalPrice * 0.9 - cost) * (demandAtOptimalPrice * (1 + elasticity * 0.1)) - (optimalPrice - cost) * demandAtOptimalPrice
        }
      },
      marketConditions: {
        demand_trend: marketData.demand_trend || 'stable',
        competition_intensity: competitorPrices.length > 3 ? 'high' : 'moderate',
        market_growth: marketData.market_growth || 0.05
      }
    };
  }

  private calculatePriceElasticity(productData: Record<string, any>, marketData: Record<string, any>): number {
    // Simplified elasticity calculation
    const baseElasticity = -1.2; // Typical for consumer goods
    
    // Adjust based on product characteristics
    let elasticity = baseElasticity;
    
    if (productData.luxury_item) elasticity *= 1.5;
    if (productData.essential_item) elasticity *= 0.7;
    if (productData.differentiation_score > 0.8) elasticity *= 0.8;
    
    return elasticity;
  }

  private findRevenueOptimalPrice(basePrice: number, cost: number, elasticity: number, competitorPrices: number[]): number {
    const competitorAvg = competitorPrices.reduce((a, b) => a + b, 0) / competitorPrices.length;
    
    // Revenue = Price * Demand = Price * (Base_Demand * Price^elasticity)
    // For elasticity of -1.2, optimal price is approximately cost * (elasticity / (elasticity + 1))
    const theoreticalOptimal = cost * (Math.abs(elasticity) / (Math.abs(elasticity) - 1));
    
    // Adjust for competitive positioning
    const marketAdjustedPrice = Math.max(
      cost * 1.1, // Minimum 10% margin
      Math.min(competitorAvg * 1.1, theoreticalOptimal * 1.05) // Maximum 10% above market average
    );
    
    return Math.round(marketAdjustedPrice * 100) / 100;
  }

  private calculateDemandAtPrice(price: number, elasticity: number): number {
    const basePrice = 100; // Reference price
    const baseDemand = 1000; // Reference demand
    
    // Demand = Base_Demand * (Price / Base_Price)^elasticity
    const demand = baseDemand * Math.pow(price / basePrice, elasticity);
    
    return Math.max(0, Math.round(demand));
  }

  // ========================
  // RISK SCORING
  // ========================

  async calculateRiskScore(
    entityId: string, 
    entityType: string, 
    riskFactors: Record<string, any>
  ): Promise<RiskScore> {
    const models = await this.getActiveModels('risk_scoring');
    if (models.length === 0) {
      throw new Error('No active risk scoring model found');
    }

    const riskAnalysis = this.calculateOverallRisk(riskFactors);
    
    // Create prediction record
    // Implementation similar to other prediction methods
    
    return {
      prediction_id: 0, // Will be set when inserting
      entity_id: entityId,
      entity_type: entityType,
      risk_score: riskAnalysis.overallScore,
      risk_level: riskAnalysis.riskLevel,
      credit_score: riskAnalysis.creditScore,
      business_risk_score: riskAnalysis.businessScore,
      risk_factors: riskAnalysis.riskFactors,
      mitigation_strategies: riskAnalysis.mitigationStrategies,
      risk_assessment_date: new Date(),
      valid_until: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
    };
  }

  private calculateOverallRisk(riskFactors: Record<string, any>): {
    overallScore: number;
    riskLevel: 'low' | 'medium' | 'high' | 'critical';
    creditScore: number;
    businessScore: number;
    riskFactors: string[];
    mitigationStrategies: string[];
  } {
    let overallScore = 0;
    const riskFactorsList: string[] = [];
    const mitigationStrategies: string[] = [];

    // Credit risk factors
    if (riskFactors.credit_score) {
      const creditScore = riskFactors.credit_score;
      if (creditScore < 600) {
        overallScore += 30;
        riskFactorsList.push('Poor credit score');
        mitigationStrategies.push('Require collateral or guarantee');
      } else if (creditScore < 700) {
        overallScore += 15;
        riskFactorsList.push('Fair credit score');
        mitigationStrategies.push('Enhanced due diligence');
      }
    }

    // Financial risk factors
    if (riskFactors.debt_to_income_ratio) {
      const dti = riskFactors.debt_to_income_ratio;
      if (dti > 0.5) {
        overallScore += 25;
        riskFactorsList.push('High debt-to-income ratio');
        mitigationStrategies.push('Limit credit exposure');
      } else if (dti > 0.3) {
        overallScore += 10;
        riskFactorsList.push('Moderate debt-to-income ratio');
      }
    }

    // Business risk factors
    if (riskFactors.business_age_months) {
      const businessAge = riskFactors.business_age_months;
      if (businessAge < 12) {
        overallScore += 20;
        riskFactorsList.push('New business');
        mitigationStrategies.push('Personal guarantee required');
      } else if (businessAge < 24) {
        overallScore += 10;
        riskFactorsList.push('Young business');
      }
    }

    // Market risk factors
    if (riskFactors.industry_volatility) {
      if (riskFactors.industry_volatility === 'high') {
        overallScore += 15;
        riskFactorsList.push('High industry volatility');
        mitigationStrategies.push('Industry-specific monitoring');
      }
    }

    // Operational risk factors
    if (riskFactors.geographic_concentration) {
      overallScore += 10;
      riskFactorsList.push('Geographic concentration risk');
      mitigationStrategies.push('Diversification requirements');
    }

    const normalizedScore = Math.min(100, overallScore);
    const riskLevel: 'low' | 'medium' | 'high' | 'critical' = 
      normalizedScore > 80 ? 'critical' :
      normalizedScore > 60 ? 'high' :
      normalizedScore > 30 ? 'medium' : 'low';

    // Calculate component scores
    const creditScore = riskFactors.credit_score || Math.max(300, 850 - normalizedScore);
    const businessScore = Math.max(0, 100 - overallScore * 0.7);

    return {
      overallScore: normalizedScore,
      riskLevel,
      creditScore,
      businessScore,
      riskFactors: riskFactorsList,
      mitigationStrategies
    };
  }

  // ========================
  // MODEL MONITORING
  // ========================

  async monitorModelPerformance(modelId: number): Promise<Record<string, any>> {
    try {
      // Get latest performance metrics
      const performanceQuery = `
        SELECT * FROM model_performance 
        WHERE model_id = $1 
        ORDER BY evaluation_date DESC 
        LIMIT 1
      `;
      
      const performanceResult = await this.pool.query(performanceQuery, [modelId]);
      const latestPerformance = performanceResult.rows[0];

      if (!latestPerformance) {
        throw new Error('No performance data found for model');
      }

      // Calculate drift metrics
      const driftQuery = `
        SELECT performance_metrics FROM model_performance 
        WHERE model_id = $1 
        ORDER BY evaluation_date ASC 
        LIMIT 1
      `;
      
      const driftResult = await this.pool.query(driftQuery, [modelId]);
      const baselineMetrics = driftResult.rows[0]?.performance_metrics || {};

      const drift = {
        accuracy_drift: (latestPerformance.accuracy || 0) - (baselineMetrics.accuracy || 0),
        precision_drift: (latestPerformance.precision || 0) - (baselineMetrics.precision || 0),
        recall_drift: (latestPerformance.recall || 0) - (baselineMetrics.recall || 0)
      };

      // Check if model needs retraining
      const needsRetraining = this.checkRetrainingConditions(latestPerformance, drift);

      return {
        model_id: modelId,
        latest_performance: latestPerformance,
        drift_metrics: drift,
        performance_trend: this.calculatePerformanceTrend(modelId),
        needs_retraining: needsRetraining,
        health_score: this.calculateModelHealth(latestPerformance, drift),
        recommendations: this.generateModelRecommendations(latestPerformance, drift, needsRetraining)
      };
    } catch (error) {
      throw new Error(`Failed to monitor model performance: ${error.message}`);
    }
  }

  private checkRetrainingConditions(performance: any, drift: any): boolean {
    // Retrain if accuracy drops by more than 5% or any key metric drops significantly
    return (
      Math.abs(drift.accuracy_drift) > 0.05 ||
      Math.abs(drift.precision_drift) > 0.05 ||
      Math.abs(drift.recall_drift) > 0.05 ||
      (performance.accuracy && performance.accuracy < 0.7)
    );
  }

  private calculatePerformanceTrend(modelId: number): Array<{date: string, accuracy: number}> {
    // This would typically fetch historical performance data
    // For now, return a placeholder
    return [
      { date: '2024-01-01', accuracy: 0.85 },
      { date: '2024-02-01', accuracy: 0.84 },
      { date: '2024-03-01', accuracy: 0.83 },
      { date: '2024-04-01', accuracy: 0.82 }
    ];
  }

  private calculateModelHealth(performance: any, drift: any): number {
    let healthScore = 100;

    // Deduct for poor performance
    if (performance.accuracy && performance.accuracy < 0.8) {
      healthScore -= (0.8 - performance.accuracy) * 100;
    }

    // Deduct for significant drift
    healthScore -= Math.abs(drift.accuracy_drift) * 50;

    return Math.max(0, Math.min(100, Math.round(healthScore)));
  }

  private generateModelRecommendations(performance: any, drift: any, needsRetraining: boolean): string[] {
    const recommendations: string[] = [];

    if (needsRetraining) {
      recommendations.push('Model performance has degraded - schedule retraining');
    }

    if (performance.accuracy && performance.accuracy < 0.7) {
      recommendations.push('Consider feature engineering to improve model accuracy');
    }

    if (Math.abs(drift.precision_drift) > 0.03) {
      recommendations.push('Monitor data quality - significant precision drift detected');
    }

    if (performance.f1_score && performance.f1_score < 0.75) {
      recommendations.push('Consider ensemble methods to improve F1 score');
    }

    if (recommendations.length === 0) {
      recommendations.push('Model performance is within acceptable range');
    }

    return recommendations;
  }

  // ========================
  // UTILITY METHODS
  // ========================

  async getPredictionHistory(entityId: string, entityType: string, limit: number = 50): Promise<Prediction[]> {
    const query = `
      SELECT p.*, mp.name as model_name, mp.model_type
      FROM predictions p
      JOIN ml_models mp ON p.model_id = mp.id
      WHERE p.entity_id = $1 AND p.entity_type = $2
      ORDER BY p.prediction_timestamp DESC
      LIMIT $3
    `;

    try {
      const result = await this.pool.query(query, [entityId, entityType, limit]);
      return result.rows;
    } catch (error) {
      throw new Error(`Failed to fetch prediction history: ${error.message}`);
    }
  }

  async validatePrediction(predictionId: number, actualValue: Record<string, any>): Promise<void> {
    const query = `
      UPDATE predictions 
      SET actual_value = $2 
      WHERE id = $1
    `;

    try {
      await this.pool.query(query, [predictionId, actualValue]);
      
      // Create feedback record
      const feedbackQuery = `
        INSERT INTO prediction_feedback (prediction_id, actual_outcome, feedback_score, reviewed_at)
        VALUES ($1, $2, $3, CURRENT_TIMESTAMP)
      `;
      
      // Calculate feedback score based on accuracy
      const accuracy = await this.calculatePredictionAccuracy(predictionId);
      const feedbackScore = Math.round(accuracy * 5); // Convert to 1-5 scale
      
      await this.pool.query(feedbackQuery, [predictionId, actualValue, feedbackScore]);
    } catch (error) {
      throw new Error(`Failed to validate prediction: ${error.message}`);
    }
  }

  private async calculatePredictionAccuracy(predictionId: number): Promise<number> {
    const query = `SELECT calculate_prediction_accuracy($1) as accuracy`;
    
    try {
      const result = await this.pool.query(query, [predictionId]);
      return result.rows[0].accuracy || 0;
    } catch (error) {
      console.error('Error calculating prediction accuracy:', error);
      return 0;
    }
  }

  // Health check
  async healthCheck(): Promise<{ status: string; timestamp: Date; active_models: number }> {
    try {
      const modelCountQuery = 'SELECT COUNT(*) as count FROM ml_models WHERE is_active = true';
      const modelCountResult = await this.pool.query(modelCountQuery);
      
      return {
        status: 'healthy',
        timestamp: new Date(),
        active_models: parseInt(modelCountResult.rows[0].count)
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        timestamp: new Date(),
        active_models: 0
      };
    }
  }

  // Cleanup
  async close(): Promise<void> {
    await this.pool.end();
  }
}