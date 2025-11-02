import { createInferenceService, ModelConfig, InferenceRequest } from '../services/inferenceService';
import Redis from 'redis';
import express from 'express';
import cors from 'cors';
import compression from 'compression';

// Testing Interface for Real-Time Inference API
export class InferenceTestInterface {
  private app: express.Application;
  private inferenceService: any;
  private testResults: any[] = [];
  
  constructor(redis?: Redis.RedisClientType) {
    this.app = express();
    this.setupMiddleware();
    this.setupRoutes();
    this.initializeService(redis);
  }

  private setupMiddleware(): void {
    this.app.use(cors());
    this.app.use(compression());
    this.app.use(express.json({ limit: '50mb' }));
    this.app.use(express.urlencoded({ extended: true }));
  }

  private async initializeService(redis?: Redis.RedisClientType): Promise<void> {
    try {
      // Initialize Redis if not provided
      if (!redis) {
        redis = Redis.createClient({
          host: process.env.REDIS_HOST || 'localhost',
          port: parseInt(process.env.REDIS_PORT || '6379'),
          password: process.env.REDIS_PASSWORD
        });
        await redis.connect();
      }

      // Create inference service
      this.inferenceService = createInferenceService({
        redis,
        cacheSize: 100 * 1024 * 1024, // 100MB
        cacheEntries: 1000
      });

      // Register test models
      await this.registerTestModels();

      console.log('✅ Inference Test Interface initialized successfully');
    } catch (error) {
      console.error('❌ Failed to initialize inference service:', error);
    }
  }

  private async registerTestModels(): Promise<void> {
    const testModels: ModelConfig[] = [
      {
        id: 'text-classifier',
        name: 'Simple Text Classifier',
        version: '1.0',
        framework: 'custom',
        modelPath: '/models/text-classifier',
        maxBatchSize: 32,
        maxConcurrency: 4,
        memoryLimit: 512,
        gpuEnabled: false,
        warmupData: { text: 'Hello world' },
        preprocessing: (input) => {
          // Simple text preprocessing
          const text = String(input.text || '').toLowerCase().trim();
          const words = text.split(/\s+/).filter(word => word.length > 0);
          return {
            text,
            wordCount: words.length,
            charCount: text.length,
            hasQuestionMark: text.includes('?'),
            hasExclamation: text.includes('!')
          };
        },
        postprocessing: (output) => {
          // Simple rule-based classification
          const predictions = [];
          
          // Positive sentiment indicators
          const positiveWords = ['good', 'great', 'excellent', 'amazing', 'love', 'happy', 'awesome', 'wonderful'];
          const negativeWords = ['bad', 'terrible', 'awful', 'hate', 'sad', 'angry', 'horrible', 'worst'];
          const questionWords = ['what', 'when', 'where', 'who', 'why', 'how', 'which', 'whose'];
          
          const text = output.text.toLowerCase();
          const words = text.split(/\s+/);
          
          let positiveScore = 0;
          let negativeScore = 0;
          let questionScore = 0;
          
          words.forEach(word => {
            if (positiveWords.includes(word)) positiveScore += 1;
            if (negativeWords.includes(word)) negativeScore += 1;
            if (questionWords.includes(word)) questionScore += 1;
          });
          
          const totalScore = positiveScore + negativeScore;
          const sentiment = totalScore > 0 
            ? (positiveScore > negativeScore ? 'positive' : 'negative')
            : 'neutral';
          
          const confidence = totalScore > 0 ? Math.min(Math.abs(positiveScore - negativeScore) / Math.max(positiveScore + negativeScore, 1), 1) : 0.5;
          
          return {
            sentiment,
            confidence: Math.round(confidence * 100) / 100,
            positiveScore,
            negativeScore,
            questionScore,
            questionType: questionScore > 0 ? 'question' : 'statement',
            metrics: {
              wordCount: output.wordCount,
              charCount: output.charCount,
              hasQuestionMark: output.hasQuestionMark,
              hasExclamation: output.hasExclamation
            }
          };
        }
      },
      {
        id: 'number-predictor',
        name: 'Simple Number Predictor',
        version: '1.0',
        framework: 'custom',
        modelPath: '/models/number-predictor',
        maxBatchSize: 64,
        maxConcurrency: 8,
        memoryLimit: 256,
        gpuEnabled: false,
        warmupData: { numbers: [1, 2, 3, 4, 5] },
        preprocessing: (input) => {
          const numbers = Array.isArray(input.numbers) ? input.numbers : [];
          const uniqueNumbers = [...new Set(numbers)];
          const sortedNumbers = [...uniqueNumbers].sort((a, b) => a - b);
          
          return {
            numbers: sortedNumbers,
            count: sortedNumbers.length,
            min: sortedNumbers[0] || 0,
            max: sortedNumbers[sortedNumbers.length - 1] || 0,
            sum: sortedNumbers.reduce((sum, num) => sum + num, 0),
            isArithmetic: this.checkArithmeticProgression(sortedNumbers),
            isGeometric: this.checkGeometricProgression(sortedNumbers)
          };
        },
        postprocessing: (output) => {
          const { numbers } = output;
          
          if (numbers.length < 2) {
            return {
              prediction: numbers[0] || 0,
              pattern: 'insufficient_data',
              confidence: 0,
              nextInSequence: null
            };
          }
          
          let prediction = numbers[numbers.length - 1];
          let pattern = 'no_pattern';
          let confidence = 0;
          
          // Check for arithmetic progression
          if (output.isArithmetic) {
            const diff = numbers[1] - numbers[0];
            prediction = numbers[numbers.length - 1] + diff;
            pattern = 'arithmetic';
            confidence = 0.8;
          }
          // Check for geometric progression
          else if (output.isGeometric && numbers[0] !== 0) {
            const ratio = numbers[1] / numbers[0];
            prediction = Math.round(numbers[numbers.length - 1] * ratio);
            pattern = 'geometric';
            confidence = 0.7;
          }
          // Check for fibonacci-like sequence
          else if (this.checkFibonacciLike(numbers)) {
            prediction = numbers[numbers.length - 1] + numbers[numbers.length - 2];
            pattern = 'fibonacci';
            confidence = 0.6;
          }
          // Simple pattern: incrementing by 1
          else if (this.checkIncrementByOne(numbers)) {
            prediction = numbers[numbers.length - 1] + 1;
            pattern = 'increment_by_one';
            confidence = 0.5;
          }
          
          return {
            prediction,
            pattern,
            confidence: Math.round(confidence * 100) / 100,
            nextInSequence: prediction,
            sequenceInfo: {
              arithmeticDifference: numbers[1] - numbers[0] || null,
              geometricRatio: numbers[0] !== 0 ? (numbers[1] / numbers[0]).toFixed(2) : null,
              isArithmetic: output.isArithmetic,
              isGeometric: output.isGeometric
            }
          };
        }
      },
      {
        id: 'data-analyzer',
        name: 'Data Pattern Analyzer',
        version: '1.0',
        framework: 'custom',
        modelPath: '/models/data-analyzer',
        maxBatchSize: 16,
        maxConcurrency: 2,
        memoryLimit: 1024,
        gpuEnabled: false,
        warmupData: { data: [1, 2, 3, 4, 5] },
        preprocessing: (input) => {
          const data = Array.isArray(input.data) ? input.data : [];
          const numericData = data.filter(val => typeof val === 'number' && !isNaN(val));
          
          const sorted = [...numericData].sort((a, b) => a - b);
          const mean = numericData.length > 0 
            ? numericData.reduce((sum, val) => sum + val, 0) / numericData.length 
            : 0;
          const variance = numericData.length > 0
            ? numericData.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / numericData.length
            : 0;
          const stdDev = Math.sqrt(variance);
          
          return {
            data: numericData,
            count: numericData.length,
            mean: Math.round(mean * 100) / 100,
            stdDev: Math.round(stdDev * 100) / 100,
            sorted,
            range: numericData.length > 0 ? sorted[sorted.length - 1] - sorted[0] : 0,
            median: this.calculateMedian(sorted),
            mode: this.calculateMode(numericData)
          };
        },
        postprocessing: (output) => {
          const patterns = [];
          const recommendations = [];
          
          // Analyze data patterns
          if (output.count > 0) {
            // Check for normal distribution
            if (Math.abs(output.stdDev) < output.mean * 0.5) {
              patterns.push('normal_distribution');
              recommendations.push('Data appears to follow normal distribution');
            }
            
            // Check for trend
            const data = output.data;
            if (data.length >= 3) {
              const slope = this.calculateTrend(data);
              if (slope > 0.1) {
                patterns.push('upward_trend');
                recommendations.push('Data shows upward trend over time');
              } else if (slope < -0.1) {
                patterns.push('downward_trend');
                recommendations.push('Data shows downward trend over time');
              }
            }
            
            // Check for outliers
            const outliers = this.detectOutliers(data, output.mean, output.stdDev);
            if (outliers.length > 0) {
              patterns.push('has_outliers');
              recommendations.push(`Detected ${outliers.length} potential outlier(s)`);
            }
            
            // Seasonal pattern detection (simplified)
            if (this.hasSeasonalPattern(data)) {
              patterns.push('seasonal_pattern');
              recommendations.push('Data may have seasonal or cyclical patterns');
            }
          }
          
          return {
            summary: {
              totalRecords: output.count,
              mean: output.mean,
              standardDeviation: output.stdDev,
              median: output.median,
              mode: output.mode,
              range: output.range
            },
            patterns,
            recommendations,
            insights: {
              dataQuality: output.count > 0 ? 'good' : 'insufficient',
              distribution: output.stdDev === 0 ? 'constant' : 'variable',
              consistency: output.stdDev < output.mean * 0.3 ? 'consistent' : 'variable'
            },
            statisticalAnalysis: {
              variance: output.stdDev * output.stdDev,
              coefficientOfVariation: output.mean !== 0 ? output.stdDev / Math.abs(output.mean) : 0,
              quartiles: this.calculateQuartiles(output.sorted)
            }
          };
        }
      }
    ];

    for (const model of testModels) {
      await this.inferenceService.registerModel(model);
      console.log(`✅ Registered test model: ${model.name} (${model.id})`);
    }
  }

  // Utility methods for the test models
  private checkArithmeticProgression(numbers: number[]): boolean {
    if (numbers.length < 3) return false;
    const diff = numbers[1] - numbers[0];
    for (let i = 2; i < numbers.length; i++) {
      if (numbers[i] - numbers[i - 1] !== diff) return false;
    }
    return true;
  }

  private checkGeometricProgression(numbers: number[]): boolean {
    if (numbers.length < 3 || numbers[0] === 0) return false;
    const ratio = numbers[1] / numbers[0];
    for (let i = 2; i < numbers.length; i++) {
      if (Math.abs(numbers[i] / numbers[i - 1] - ratio) > 0.001) return false;
    }
    return true;
  }

  private checkFibonacciLike(numbers: number[]): boolean {
    if (numbers.length < 3) return false;
    for (let i = 2; i < numbers.length; i++) {
      if (numbers[i] !== numbers[i - 1] + numbers[i - 2]) return false;
    }
    return true;
  }

  private checkIncrementByOne(numbers: number[]): boolean {
    if (numbers.length < 2) return false;
    for (let i = 1; i < numbers.length; i++) {
      if (numbers[i] !== numbers[i - 1] + 1) return false;
    }
    return true;
  }

  private calculateMedian(sorted: number[]): number {
    if (sorted.length === 0) return 0;
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 === 0 
      ? (sorted[mid - 1] + sorted[mid]) / 2 
      : sorted[mid];
  }

  private calculateMode(numbers: number[]): number | null {
    if (numbers.length === 0) return null;
    
    const frequency: { [key: number]: number } = {};
    let maxFreq = 0;
    let modes: number[] = [];
    
    numbers.forEach(num => {
      frequency[num] = (frequency[num] || 0) + 1;
      if (frequency[num] > maxFreq) {
        maxFreq = frequency[num];
        modes = [num];
      } else if (frequency[num] === maxFreq && !modes.includes(num)) {
        modes.push(num);
      }
    });
    
    return modes.length === numbers.length ? null : modes[0];
  }

  private calculateTrend(numbers: number[]): number {
    if (numbers.length < 2) return 0;
    
    const n = numbers.length;
    let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;
    
    for (let i = 0; i < n; i++) {
      sumX += i;
      sumY += numbers[i];
      sumXY += i * numbers[i];
      sumXX += i * i;
    }
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    return slope;
  }

  private detectOutliers(data: number[], mean: number, stdDev: number): number[] {
    if (stdDev === 0) return [];
    
    const threshold = 2; // 2 standard deviations
    return data.filter(val => Math.abs(val - mean) > threshold * stdDev);
  }

  private hasSeasonalPattern(data: number[]): boolean {
    // Simplified seasonal pattern detection
    if (data.length < 8) return false;
    
    // Check for repeating patterns
    for (let period = 2; period <= Math.min(data.length / 2, 6); period++) {
      let matches = 0;
      let comparisons = 0;
      
      for (let i = period; i < data.length; i++) {
        if (Math.abs(data[i] - data[i - period]) < data[i] * 0.1) {
          matches++;
        }
        comparisons++;
      }
      
      if (comparisons > 0 && matches / comparisons > 0.6) {
        return true;
      }
    }
    
    return false;
  }

  private calculateQuartiles(sorted: number[]): { q1: number; q2: number; q3: number } {
    const n = sorted.length;
    if (n === 0) return { q1: 0, q2: 0, q3: 0 };
    
    const q2 = this.calculateMedian(sorted);
    const middle = Math.floor(n / 2);
    const lowerHalf = sorted.slice(0, middle);
    const upperHalf = sorted.slice(middle + (n % 2 === 0 ? 0 : 1));
    
    return {
      q1: this.calculateMedian(lowerHalf),
      q2,
      q3: this.calculateMedian(upperHalf)
    };
  }

  private setupRoutes(): void {
    // Main test interface
    this.app.get('/test', (req, res) => {
      const html = this.generateTestInterfaceHTML();
      res.send(html);
    });

    // Get available models
    this.app.get('/api/test/models', async (req, res) => {
      try {
        const models = await this.inferenceService.getAllModels();
        res.json({ models });
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    });

    // Single inference test
    this.app.post('/api/test/inference', async (req, res) => {
      try {
        const startTime = Date.now();
        
        const request: InferenceRequest = {
          id: `test-${Date.now()}`,
          modelId: req.body.modelId,
          version: req.body.version || '1.0',
          input: req.body.input,
          options: req.body.options,
          metadata: {
            userId: 'test-user',
            sessionId: 'test-session',
            timestamp: Date.now()
          }
        };

        const response = await this.inferenceService.inference(request);
        
        // Log test result
        this.testResults.push({
          timestamp: Date.now(),
          modelId: request.modelId,
          latency: Date.now() - startTime,
          success: true,
          response: response
        });

        res.json({
          success: true,
          request,
          response,
          performance: {
            totalTime: Date.now() - startTime,
            executionTime: response.executionTime,
            cached: response.cached
          }
        });

      } catch (error) {
        // Log failed test
        this.testResults.push({
          timestamp: Date.now(),
          modelId: req.body.modelId,
          latency: 0,
          success: false,
          error: error.message
        });

        res.status(500).json({
          success: false,
          error: error.message,
          timestamp: Date.now()
        });
      }
    });

    // Batch inference test
    this.app.post('/api/test/batch', async (req, res) => {
      try {
        const startTime = Date.now();
        const requests = req.body.requests || [];
        
        const results = await this.inferenceService.batchInference(requests, {
          maxWaitTime: req.body.maxWaitTime || 100,
          batchSize: req.body.batchSize || 32
        });

        res.json({
          success: true,
          results,
          batchInfo: {
            totalRequests: requests.length,
            totalResults: results.length,
            totalTime: Date.now() - startTime,
            avgLatency: results.reduce((sum: number, r: any) => sum + r.executionTime, 0) / results.length
          }
        });

      } catch (error) {
        res.status(500).json({
          success: false,
          error: error.message
        });
      }
    });

    // Cache statistics
    this.app.get('/api/test/cache/stats', async (req, res) => {
      try {
        const stats = await this.inferenceService.getCacheStats();
        res.json(stats);
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    });

    // Test results
    this.app.get('/api/test/results', (req, res) => {
      const limit = parseInt(req.query.limit as string) || 100;
      const recent = this.testResults
        .slice(-limit)
        .map(result => ({
          ...result,
          timestamp: new Date(result.timestamp).toISOString()
        }));
      
      res.json({
        results: recent,
        total: this.testResults.length,
        summary: {
          total: this.testResults.length,
          success: this.testResults.filter(r => r.success).length,
          failed: this.testResults.filter(r => !r.success).length,
          avgLatency: this.testResults.length > 0 
            ? this.testResults.reduce((sum, r) => sum + (r.latency || 0), 0) / this.testResults.length
            : 0
        }
      });
    });

    // Performance test suite
    this.app.post('/api/test/performance', async (req, res) => {
      try {
        const { modelId, iterations = 10, concurrent = false } = req.body;
        const results = await this.runPerformanceTest(modelId, iterations, concurrent);
        res.json(results);
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    });

    // Health check
    this.app.get('/api/test/health', async (req, res) => {
      try {
        const models = await this.inferenceService.getAllModels();
        const cacheStats = await this.inferenceService.getCacheStats();
        
        res.json({
          status: 'healthy',
          timestamp: Date.now(),
          services: {
            inference: 'running',
            redis: 'connected',
            models: {
              loaded: models.filter(m => m.loaded).length,
              total: models.length
            },
            cache: cacheStats
          }
        });
      } catch (error) {
        res.status(503).json({
          status: 'unhealthy',
          error: error.message,
          timestamp: Date.now()
        });
      }
    });
  }

  private async runPerformanceTest(modelId: string, iterations: number, concurrent: boolean): Promise<any> {
    const results = [];
    const startTime = Date.now();

    if (concurrent) {
      // Concurrent test
      const promises = Array.from({ length: iterations }, (_, i) => 
        this.performSingleTest(modelId, `concurrent-${i}`)
      );
      const responses = await Promise.all(promises);
      results.push(...responses);
    } else {
      // Sequential test
      for (let i = 0; i < iterations; i++) {
        const result = await this.performSingleTest(modelId, `sequential-${i}`);
        results.push(result);
      }
    }

    const totalTime = Date.now() - startTime;
    const successful = results.filter(r => r.success);
    const failed = results.filter(r => !r.success);

    return {
      testInfo: {
        modelId,
        iterations,
        concurrent,
        totalTime,
        throughput: (iterations / (totalTime / 1000)).toFixed(2)
      },
      results: {
        total: results.length,
        successful: successful.length,
        failed: failed.length,
        successRate: ((successful.length / results.length) * 100).toFixed(2) + '%'
      },
      latency: {
        min: Math.min(...results.map(r => r.latency || 0)),
        max: Math.max(...results.map(r => r.latency || 0)),
        avg: (results.reduce((sum, r) => sum + (r.latency || 0), 0) / results.length).toFixed(2),
        p50: this.calculatePercentile(results.map(r => r.latency || 0), 50),
        p95: this.calculatePercentile(results.map(r => r.latency || 0), 95),
        p99: this.calculatePercentile(results.map(r => r.latency || 0), 99)
      },
      details: results
    };
  }

  private async performSingleTest(modelId: string, testId: string): Promise<any> {
    const startTime = Date.now();
    
    try {
      const request: InferenceRequest = {
        id: testId,
        modelId,
        version: '1.0',
        input: this.generateTestInput(modelId),
        metadata: {
          userId: 'test-user',
          timestamp: Date.now()
        }
      };

      const response = await this.inferenceService.inference(request);
      
      return {
        testId,
        success: true,
        latency: Date.now() - startTime,
        responseTime: response.executionTime,
        cached: response.cached,
        modelId,
        output: response.output
      };

    } catch (error) {
      return {
        testId,
        success: false,
        latency: Date.now() - startTime,
        error: error.message,
        modelId
      };
    }
  }

  private generateTestInput(modelId: string): any {
    switch (modelId) {
      case 'text-classifier':
        return {
          text: [
            'I love this amazing product!',
            'This is terrible and I hate it',
            'What is the weather like today?',
            'How do I use this feature?',
            'The service is good but could be better'
          ][Math.floor(Math.random() * 5)]
        };
      
      case 'number-predictor':
        const patterns = [
          [1, 2, 3, 4, 5],
          [2, 4, 6, 8, 10],
          [1, 3, 5, 7, 9],
          [1, 1, 2, 3, 5],
          [1, 4, 9, 16, 25]
        ];
        return {
          numbers: patterns[Math.floor(Math.random() * patterns.length)]
        };
      
      case 'data-analyzer':
        const size = Math.floor(Math.random() * 20) + 10;
        const data = Array.from({ length: size }, () => 
          Math.round((Math.random() * 100 - 50) * 100) / 100
        );
        return { data };
      
      default:
        return { test: 'data' };
    }
  }

  private calculatePercentile(values: number[], percentile: number): number {
    if (values.length === 0) return 0;
    
    const sorted = [...values].sort((a, b) => a - b);
    const index = Math.ceil((percentile / 100) * sorted.length) - 1;
    return sorted[index] || 0;
  }

  private generateTestInterfaceHTML(): string {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Real-Time Inference API Test Interface</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #f5f5f5; }
        .container { max-width: 1200px; margin: 0 auto; padding: 20px; }
        .header { background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .header h1 { color: #333; margin-bottom: 10px; }
        .header p { color: #666; }
        .tabs { display: flex; margin-bottom: 20px; }
        .tab { padding: 10px 20px; background: #e0e0e0; border: none; cursor: pointer; border-radius: 4px 4px 0 0; }
        .tab.active { background: white; border-bottom: 2px solid #007bff; }
        .tab-content { display: none; background: white; padding: 20px; border-radius: 0 8px 8px 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .tab-content.active { display: block; }
        .form-group { margin-bottom: 15px; }
        .form-group label { display: block; margin-bottom: 5px; font-weight: bold; color: #333; }
        .form-group input, .form-group select, .form-group textarea { 
            width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px; 
        }
        .form-group textarea { height: 80px; resize: vertical; }
        .button { 
            background: #007bff; color: white; padding: 10px 20px; border: none; 
            border-radius: 4px; cursor: pointer; margin-right: 10px;
        }
        .button:hover { background: #0056b3; }
        .button.success { background: #28a745; }
        .button.danger { background: #dc3545; }
        .result { 
            margin-top: 15px; padding: 15px; border-radius: 4px; 
            background: #f8f9fa; border-left: 4px solid #007bff;
        }
        .result.success { border-left-color: #28a745; background: #d4edda; }
        .result.error { border-left-color: #dc3545; background: #f8d7da; }
        .performance-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; margin: 20px 0; }
        .stat-card { background: white; padding: 15px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .stat-card h3 { color: #333; margin-bottom: 5px; }
        .stat-card .value { font-size: 24px; font-weight: bold; color: #007bff; }
        .model-selector { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 15px; }
        .model-card { border: 1px solid #ddd; border-radius: 8px; padding: 15px; }
        .model-card h4 { color: #333; margin-bottom: 10px; }
        .loading { text-align: center; padding: 20px; color: #666; }
        .error { color: #dc3545; }
        pre { background: #f8f9fa; padding: 10px; border-radius: 4px; overflow-x: auto; }
        .inline-form { display: flex; gap: 10px; align-items: end; }
        .inline-form .form-group { margin-bottom: 0; flex: 1; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🚀 Real-Time Inference API Test Interface</h1>
            <p>Test and monitor your machine learning inference endpoints</p>
        </div>

        <div class="tabs">
            <button class="tab active" onclick="showTab('single')">Single Inference</button>
            <button class="tab" onclick="showTab('batch')">Batch Inference</button>
            <button class="tab" onclick="showTab('performance')">Performance Tests</button>
            <button class="tab" onclick="showTab('monitoring')">Monitoring</button>
        </div>

        <!-- Single Inference Tab -->
        <div id="single" class="tab-content active">
            <h2>Single Inference Test</h2>
            <div class="form-group">
                <label>Model:</label>
                <select id="modelSelect">
                    <option value="">Select a model...</option>
                </select>
            </div>
            <div class="form-group">
                <label>Input Data (JSON):</label>
                <textarea id="inputData" placeholder='{"text": "I love this!"}'></textarea>
            </div>
            <button class="button" onclick="runSingleTest()">Run Test</button>
            <button class="button" onclick="clearResults('singleResults')">Clear Results</button>
            <div id="singleResults"></div>
        </div>

        <!-- Batch Inference Tab -->
        <div id="batch" class="tab-content">
            <h2>Batch Inference Test</h2>
            <div class="form-group">
                <label>Batch Size:</label>
                <input type="number" id="batchSize" value="5" min="1" max="64">
            </div>
            <div class="form-group">
                <label>Requests (JSON array):</label>
                <textarea id="batchRequests" placeholder='[{"modelId": "text-classifier", "input": {"text": "Hello"}}]'></textarea>
            </div>
            <button class="button" onclick="runBatchTest()">Run Batch Test</button>
            <button class="button" onclick="clearResults('batchResults')">Clear Results</button>
            <div id="batchResults"></div>
        </div>

        <!-- Performance Tests Tab -->
        <div id="performance" class="tab-content">
            <h2>Performance Test Suite</h2>
            <div class="inline-form">
                <div class="form-group">
                    <label>Model:</label>
                    <select id="perfModelSelect">
                        <option value="">Select a model...</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Iterations:</label>
                    <input type="number" id="iterations" value="10" min="1" max="1000">
                </div>
                <div class="form-group">
                    <label>Concurrent:</label>
                    <input type="checkbox" id="concurrent" value="true">
                </div>
            </div>
            <button class="button" onclick="runPerformanceTest()">Run Performance Test</button>
            <button class="button" onclick="clearResults('performanceResults')">Clear Results</button>
            <div id="performanceResults"></div>
        </div>

        <!-- Monitoring Tab -->
        <div id="monitoring" class="tab-content">
            <h2>System Monitoring</h2>
            <div style="margin-bottom: 20px;">
                <button class="button" onclick="loadModels()">Refresh Models</button>
                <button class="button" onclick="loadCacheStats()">Cache Stats</button>
                <button class="button" onclick="loadTestResults()">Test Results</button>
                <button class="button" onclick="loadHealth()">Health Check</button>
            </div>
            <div class="performance-stats" id="monitoringStats">
                <div class="stat-card">
                    <h3>Models Loaded</h3>
                    <div class="value" id="modelsLoaded">-</div>
                </div>
                <div class="stat-card">
                    <h3>Cache Entries</h3>
                    <div class="value" id="cacheEntries">-</div>
                </div>
                <div class="stat-card">
                    <h3>Test Results</h3>
                    <div class="value" id="testResultsCount">-</div>
                </div>
                <div class="stat-card">
                    <h3>Avg Latency</h3>
                    <div class="value" id="avgLatency">-</div>
                </div>
            </div>
            <div id="monitoringDetails"></div>
        </div>
    </div>

    <script>
        // Tab management
        function showTab(tabName) {
            document.querySelectorAll('.tab').forEach(tab => tab.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
            
            event.target.classList.add('active');
            document.getElementById(tabName).classList.add('active');
            
            if (tabName === 'monitoring') {
                loadModels();
                loadCacheStats();
                loadTestResults();
            }
        }

        // Load models
        async function loadModels() {
            try {
                const response = await fetch('/api/test/models');
                const data = await response.json();
                const modelSelects = document.querySelectorAll('select[id$="Select"]');
                
                modelSelects.forEach(select => {
                    const currentValue = select.value;
                    select.innerHTML = '<option value="">Select a model...</option>';
                    
                    data.models.forEach(model => {
                        const option = document.createElement('option');
                        option.value = model.id;
                        option.textContent = \`\${model.name} (\${model.version})\`;
                        select.appendChild(option);
                    });
                    
                    // Restore previous selection if exists
                    if (currentValue) {
                        select.value = currentValue;
                    }
                });
                
                document.getElementById('modelsLoaded').textContent = data.models.length;
            } catch (error) {
                console.error('Failed to load models:', error);
                showResult('monitoringDetails', 'Error loading models', false);
            }
        }

        // Load cache statistics
        async function loadCacheStats() {
            try {
                const response = await fetch('/api/test/cache/stats');
                const data = await response.json();
                
                document.getElementById('cacheEntries').textContent = data.entries || 0;
                showResult('monitoringDetails', \`
                    <h3>Cache Statistics</h3>
                    <p><strong>Size:</strong> \${(data.size / 1024 / 1024).toFixed(2)} MB</p>
                    <p><strong>Entries:</strong> \${data.entries}</p>
                    <p><strong>Hit Rate:</strong> \${(data.hitRate * 100).toFixed(1)}%</p>
                \`, true);
            } catch (error) {
                console.error('Failed to load cache stats:', error);
            }
        }

        // Load test results
        async function loadTestResults() {
            try {
                const response = await fetch('/api/test/results?limit=50');
                const data = await response.json();
                
                document.getElementById('testResultsCount').textContent = data.summary.total;
                document.getElementById('avgLatency').textContent = Math.round(data.summary.avgLatency) + 'ms';
                
                let html = '<h3>Recent Test Results</h3>';
                html += '<table style="width: 100%; border-collapse: collapse;">';
                html += '<tr><th style="border: 1px solid #ddd; padding: 8px;">Time</th><th>Model</th><th>Latency</th><th>Status</th></tr>';
                
                data.results.forEach(result => {
                    const status = result.success ? '✅' : '❌';
                    const latency = result.latency ? result.latency + 'ms' : 'N/A';
                    html += \`<tr>
                        <td style="border: 1px solid #ddd; padding: 8px;">\${new Date(result.timestamp).toLocaleTimeString()}</td>
                        <td style="border: 1px solid #ddd; padding: 8px;">\${result.modelId}</td>
                        <td style="border: 1px solid #ddd; padding: 8px;">\${latency}</td>
                        <td style="border: 1px solid #ddd; padding: 8px;">\${status}</td>
                    </tr>\`;
                });
                
                html += '</table>';
                showResult('monitoringDetails', html, true);
            } catch (error) {
                console.error('Failed to load test results:', error);
            }
        }

        // Health check
        async function loadHealth() {
            try {
                const response = await fetch('/api/test/health');
                const data = await response.json();
                
                const statusColor = data.status === 'healthy' ? '#28a745' : 
                                   data.status === 'degraded' ? '#ffc107' : '#dc3545';
                
                showResult('monitoringDetails', \`
                    <h3>Health Status: <span style="color: \${statusColor}">\${data.status.toUpperCase()}</span></h3>
                    <p><strong>Timestamp:</strong> \${new Date(data.timestamp).toLocaleString()}</p>
                    <p><strong>Models:</strong> \${data.services.models.loaded} / \${data.services.models.total} loaded</p>
                \`, data.status === 'healthy');
            } catch (error) {
                console.error('Health check failed:', error);
                showResult('monitoringDetails', 'Health check failed: ' + error.message, false);
            }
        }

        // Run single inference test
        async function runSingleTest() {
            const modelId = document.getElementById('modelSelect').value;
            const inputData = document.getElementById('inputData').value;
            
            if (!modelId) {
                showResult('singleResults', 'Please select a model', false);
                return;
            }
            
            try {
                let input;
                if (inputData.trim()) {
                    input = JSON.parse(inputData);
                } else {
                    // Generate default test data
                    input = await generateDefaultInput(modelId);
                    document.getElementById('inputData').value = JSON.stringify(input, null, 2);
                }
                
                showResult('singleResults', '<div class="loading">Running test...</div>', true);
                
                const response = await fetch('/api/test/inference', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        modelId,
                        input
                    })
                });
                
                const data = await response.json();
                
                if (data.success) {
                    showResult('singleResults', \`
                        <h3>✅ Test Successful</h3>
                        <p><strong>Model:</strong> \${data.request.modelId}</p>
                        <p><strong>Latency:</strong> \${data.performance.totalTime}ms</p>
                        <p><strong>Execution Time:</strong> \${data.performance.executionTime}ms</p>
                        <p><strong>Cached:</strong> \${data.performance.cached ? 'Yes' : 'No'}</p>
                        <h4>Response:</h4>
                        <pre>\${JSON.stringify(data.response.output, null, 2)}</pre>
                    \`, true);
                } else {
                    showResult('singleResults', \`
                        <h3>❌ Test Failed</h3>
                        <p><strong>Error:</strong> \${data.error}</p>
                    \`, false);
                }
                
                loadTestResults();
            } catch (error) {
                showResult('singleResults', 'Test failed: ' + error.message, false);
            }
        }

        // Run batch inference test
        async function runBatchTest() {
            const batchSize = parseInt(document.getElementById('batchSize').value);
            const requestsText = document.getElementById('batchRequests').value;
            
            try {
                let requests;
                if (requestsText.trim()) {
                    requests = JSON.parse(requestsText);
                } else {
                    // Generate default batch requests
                    requests = await generateBatchRequests(batchSize);
                    document.getElementById('batchRequests').value = JSON.stringify(requests, null, 2);
                }
                
                showResult('batchResults', '<div class="loading">Running batch test...</div>', true);
                
                const response = await fetch('/api/test/batch', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        requests,
                        batchSize,
                        maxWaitTime: 200
                    })
                });
                
                const data = await response.json();
                
                if (data.success) {
                    showResult('batchResults', \`
                        <h3>✅ Batch Test Successful</h3>
                        <p><strong>Total Requests:</strong> \${data.batchInfo.totalRequests}</p>
                        <p><strong>Total Results:</strong> \${data.batchInfo.totalResults}</p>
                        <p><strong>Total Time:</strong> \${data.batchInfo.totalTime}ms</p>
                        <p><strong>Avg Latency:</strong> \${Math.round(data.batchInfo.avgLatency)}ms</p>
                        <h4>Sample Results:</h4>
                        <pre>\${JSON.stringify(data.results.slice(0, 3), null, 2)}</pre>
                    \`, true);
                } else {
                    showResult('batchResults', \`
                        <h3>❌ Batch Test Failed</h3>
                        <p><strong>Error:</strong> \${data.error}</p>
                    \`, false);
                }
                
                loadTestResults();
            } catch (error) {
                showResult('batchResults', 'Batch test failed: ' + error.message, false);
            }
        }

        // Run performance test
        async function runPerformanceTest() {
            const modelId = document.getElementById('perfModelSelect').value;
            const iterations = parseInt(document.getElementById('iterations').value);
            const concurrent = document.getElementById('concurrent').checked;
            
            if (!modelId) {
                showResult('performanceResults', 'Please select a model', false);
                return;
            }
            
            showResult('performanceResults', \`
                <div class="loading">
                    Running performance test: \${iterations} iterations, 
                    \${concurrent ? 'concurrent' : 'sequential'} mode...
                </div>
            \`, true);
            
            try {
                const response = await fetch('/api/test/performance', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        modelId,
                        iterations,
                        concurrent
                    })
                });
                
                const data = await response.json();
                
                showResult('performanceResults', \`
                    <h3>✅ Performance Test Completed</h3>
                    <div class="performance-stats">
                        <div class="stat-card">
                            <h3>Throughput</h3>
                            <div class="value">\${data.testInfo.throughput} req/s</div>
                        </div>
                        <div class="stat-card">
                            <h3>Success Rate</h3>
                            <div class="value">\${data.results.successRate}</div>
                        </div>
                        <div class="stat-card">
                            <h3>Avg Latency</h3>
                            <div class="value">\${data.latency.avg}ms</div>
                        </div>
                        <div class="stat-card">
                            <h3>P95 Latency</h3>
                            <div class="value">\${data.latency.p95}ms</div>
                        </div>
                    </div>
                    <h4>Latency Distribution:</h4>
                    <ul>
                        <li><strong>Min:</strong> \${data.latency.min}ms</li>
                        <li><strong>P50:</strong> \${data.latency.p50}ms</li>
                        <li><strong>P95:</strong> \${data.latency.p95}ms</li>
                        <li><strong>P99:</strong> \${data.latency.p99}ms</li>
                        <li><strong>Max:</strong> \${data.latency.max}ms</li>
                    </ul>
                \`, true);
                
                loadTestResults();
            } catch (error) {
                showResult('performanceResults', 'Performance test failed: ' + error.message, false);
            }
        }

        // Helper functions
        function showResult(elementId, html, success) {
            document.getElementById(elementId).innerHTML = \`
                <div class="result \${success ? 'success' : 'error'}">
                    \${html}
                </div>
            \`;
        }

        function clearResults(elementId) {
            document.getElementById(elementId).innerHTML = '';
        }

        async function generateDefaultInput(modelId) {
            switch (modelId) {
                case 'text-classifier':
                    return { text: 'I love this amazing product!' };
                case 'number-predictor':
                    return { numbers: [1, 2, 3, 4, 5] };
                case 'data-analyzer':
                    return { data: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] };
                default:
                    return { test: 'data' };
            }
        }

        async function generateBatchRequests(count) {
            const requests = [];
            for (let i = 0; i < count; i++) {
                const modelId = ['text-classifier', 'number-predictor', 'data-analyzer'][i % 3];
                const input = await generateDefaultInput(modelId);
                
                requests.push({
                    id: \`batch-\${i}\`,
                    modelId,
                    version: '1.0',
                    input,
                    metadata: {
                        userId: 'test-user',
                        timestamp: Date.now()
                    }
                });
            }
            return requests;
        }

        // Initialize on page load
        window.onload = function() {
            loadModels();
        };
    </script>
</body>
</html>
    `;
  }

  public getApp(): express.Application {
    return this.app;
  }

  public async start(port: number = 3001): Promise<void> {
    return new Promise((resolve) => {
      this.app.listen(port, () => {
        console.log(`🚀 Inference Test Interface running on http://localhost:${port}/test`);
        resolve();
      });
    });
  }
}

// Export for use in other modules
export { InferenceTestInterface };

// Standalone execution
if (require.main === module) {
  const testInterface = new InferenceTestInterface();
  testInterface.start().catch(console.error);
}