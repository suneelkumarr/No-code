import { ModelConfig } from '../services/inferenceService';

// Example model configurations for different ML frameworks and use cases
export const modelConfigurations = {
  // Computer Vision Models
  imageClassification: (modelPath: string, classNames: string[]): ModelConfig => ({
    id: 'image-classifier',
    name: 'ResNet50 Image Classifier',
    version: '1.0',
    framework: 'tensorflow',
    modelPath,
    maxBatchSize: 32,
    maxConcurrency: 4,
    memoryLimit: 2048,
    gpuEnabled: true,
    warmupData: {
      image: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k='
    },
    preprocessing: (input) => {
      // Image preprocessing pipeline
      return {
        normalizedImage: input.pixels / 255.0,
        targetSize: [224, 224],
        channels: 3,
        batchSize: 1
      };
    },
    postprocessing: (predictions) => {
      // Convert predictions to class names and confidence scores
      const scores = Array.from(predictions.dataSync ? predictions.dataSync() : predictions);
      const topIndices = scores.map((score, index) => ({ score, index }))
        .sort((a, b) => b.score - a.score)
        .slice(0, 5);
      
      return topIndices.map(({ score, index }) => ({
        className: classNames[index] || `Class_${index}`,
        confidence: score,
        classIndex: index
      }));
    }
  }),

  // Natural Language Processing Models
  textClassification: (modelPath: string): ModelConfig => ({
    id: 'text-classifier',
    name: 'BERT Text Classifier',
    version: '2.1',
    framework: 'pytorch',
    modelPath,
    maxBatchSize: 64,
    maxConcurrency: 8,
    memoryLimit: 4096,
    gpuEnabled: true,
    warmupData: {
      text: 'This is a sample text for model warmup',
      maxLength: 512
    },
    preprocessing: (input) => {
      // Text tokenization and encoding
      const text = String(input.text || '').trim();
      const tokens = text.split(/\s+/).filter(token => token.length > 0);
      
      return {
        tokenizedText: tokens,
        inputIds: tokens.map(token => token.charCodeAt(0) % 30000),
        attentionMask: Array(tokens.length).fill(1),
        maxLength: 512
      };
    },
    postprocessing: (logits) => {
      // Convert logits to probabilities and class labels
      const probabilities = logits.softmax ? logits.softmax(-1) : logits;
      const classes = ['negative', 'neutral', 'positive'];
      
      const scores = Array.from(probabilities.dataSync ? probabilities.dataSync() : probabilities);
      const maxIndex = scores.indexOf(Math.max(...scores));
      
      return {
        sentiment: classes[maxIndex],
        confidence: Math.max(...scores),
        scores: classes.map((cls, idx) => ({
          class: cls,
          score: scores[idx]
        }))
      };
    }
  }),

  // Recommendation Systems
  recommendationEngine: (modelPath: string, itemFeatures: any[]): ModelConfig => ({
    id: 'recommender',
    name: 'Collaborative Filtering Recommender',
    version: '1.3',
    framework: 'custom',
    modelPath,
    maxBatchSize: 128,
    maxConcurrency: 16,
    memoryLimit: 1024,
    gpuEnabled: false,
    warmupData: {
      userId: 'user123',
      itemId: 'item456',
      context: { time: 'evening', device: 'mobile' }
    },
    preprocessing: (input) => {
      // Extract user and item features
      const userFeatures = getUserFeatures(input.userId);
      const itemFeatureVectors = itemFeatures
        .filter(item => input.itemIds ? input.itemIds.includes(item.id) : true)
        .map(item => ({
          ...item,
          features: normalizeFeatures(item.features)
        }));
      
      return {
        userVector: normalizeFeatures(userFeatures),
        itemVectors: itemFeatureVectors,
        context: input.context || {}
      };
    },
    postprocessing: (similarities) => {
      // Rank and format recommendations
      return similarities
        .sort((a, b) => b.score - a.score)
        .slice(0, 20)
        .map(item => ({
          itemId: item.itemId,
          score: item.score,
          confidence: item.confidence,
          reasons: item.explanations || [],
          category: item.category,
          price: item.price
        }));
    }
  }),

  // Time Series Forecasting
  timeSeriesForecasting: (modelPath: string, lookback: number = 60): ModelConfig => ({
    id: 'forecaster',
    name: 'LSTM Time Series Forecaster',
    version: '1.2',
    framework: 'pytorch',
    modelPath,
    maxBatchSize: 16,
    maxConcurrency: 4,
    memoryLimit: 2048,
    gpuEnabled: true,
    warmupData: {
      series: Array(lookback).fill(0).map((_, i) => Math.sin(i * 0.1) + 0.1 * Math.random()),
      horizon: 12
    },
    preprocessing: (input) => {
      // Prepare time series data
      const series = Array.isArray(input.series) ? input.series : [];
      const lookback = input.lookback || 60;
      
      // Ensure we have enough data
      const trimmedSeries = series.slice(-lookback);
      const normalizedSeries = normalizeSeries(trimmedSeries);
      
      return {
        sequence: normalizedSeries,
        length: normalizedSeries.length,
        features: input.features || ['value'],
        timestamp: input.timestamp || Date.now()
      };
    },
    postprocessing: (predictions) => {
      // Format forecast output
      const forecast = Array.isArray(predictions) ? predictions : [predictions];
      const confidenceIntervals = forecast.map(value => ({
        lower: value * 0.9,
        upper: value * 1.1,
        value
      }));
      
      return {
        forecast: forecast.map(value => Math.round(value * 100) / 100),
        confidenceIntervals,
        horizon: forecast.length,
        model: 'LSTM',
        features: ['value'],
        lastKnownValue: forecast[0],
        trend: forecast[forecast.length - 1] - forecast[0]
      };
    }
  }),

  // Object Detection
  objectDetection: (modelPath: string, classNames: string[]): ModelConfig => ({
    id: 'object-detector',
    name: 'YOLO Object Detector',
    version: '3.1',
    framework: 'onnx',
    modelPath,
    maxBatchSize: 8,
    maxConcurrency: 2,
    memoryLimit: 3072,
    gpuEnabled: true,
    warmupData: {
      image: 'data:image/jpeg;base64,test',
      confidence: 0.5,
      nms: 0.4
    },
    preprocessing: (input) => {
      // Image preprocessing for object detection
      return {
        image: input.image,
        targetSize: [416, 416],
        maxDetections: input.maxDetections || 20,
        confidenceThreshold: input.confidence || 0.5,
        nmsThreshold: input.nms || 0.4
      };
    },
    postprocessing: (detections) => {
      // Format bounding boxes and detections
      return detections.map(detection => ({
        className: classNames[detection.classId] || `Unknown_${detection.classId}`,
        confidence: detection.confidence,
        bbox: {
          x: detection.x,
          y: detection.y,
          width: detection.width,
          height: detection.height
        },
        area: detection.width * detection.height
      }));
    }
  }),

  // Audio Processing
  audioClassification: (modelPath: string, classNames: string[]): ModelConfig => ({
    id: 'audio-classifier',
    name: 'Audio Event Classifier',
    version: '1.0',
    framework: 'tensorflow',
    modelPath,
    maxBatchSize: 32,
    maxConcurrency: 4,
    memoryLimit: 1536,
    gpuEnabled: true,
    warmupData: {
      audio: 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=',
      sampleRate: 16000,
      duration: 1.0
    },
    preprocessing: (input) => {
      // Audio preprocessing
      return {
        audio: input.audio,
        sampleRate: input.sampleRate || 16000,
        maxDuration: input.duration || 5.0,
        nMels: 128,
        hopLength: 512,
        winLength: 1024
      };
    },
    postprocessing: (logits) => {
      // Convert to audio event probabilities
      const probabilities = Array.isArray(logits) ? logits : logits.dataSync();
      const topEvents = probabilities.map((prob, idx) => ({
        className: classNames[idx] || `Audio_${idx}`,
        confidence: prob,
        classId: idx
      })).sort((a, b) => b.confidence - a.confidence).slice(0, 3);
      
      return {
        events: topEvents,
        primaryEvent: topEvents[0],
        audioFeatures: {
          duration: input.duration || 1.0,
          sampleRate: input.sampleRate || 16000,
          channels: 1
        }
      };
    }
  }),

  // Anomaly Detection
  anomalyDetection: (modelPath: string): ModelConfig => ({
    id: 'anomaly-detector',
    name: 'Isolation Forest Anomaly Detector',
    version: '2.0',
    framework: 'custom',
    modelPath,
    maxBatchSize: 64,
    maxConcurrency: 8,
    memoryLimit: 512,
    gpuEnabled: false,
    warmupData: {
      features: Array(10).fill(0).map(() => Math.random())
    },
    preprocessing: (input) => {
      // Feature normalization and validation
      const features = Array.isArray(input.features) ? input.features : [];
      const normalizedFeatures = features.map(f => (f - 0.5) * 2); // Normalize to [-1, 1]
      
      return {
        features: normalizedFeatures,
        featureCount: normalizedFeatures.length,
        featureNames: input.featureNames || []
      };
    },
    postprocessing: (anomalyScores) => {
      // Convert anomaly scores to human-readable format
      const threshold = 0.7;
      const isAnomaly = anomalyScores > threshold;
      const severity = isAnomaly 
        ? (anomalyScores > 0.9 ? 'critical' : 'warning')
        : 'normal';
      
      return {
        isAnomaly,
        anomalyScore: Math.round(anomalyScores * 100) / 100,
        severity,
        features: {
          count: anomalyScores.length || 1,
          threshold,
          normalized: anomalyScores
        },
        recommendation: isAnomaly 
          ? 'Investigate potential anomalous pattern'
          : 'No anomalies detected'
      };
    }
  }),

  // Machine Translation
  machineTranslation: (modelPath: string, sourceLang: string, targetLang: string): ModelConfig => ({
    id: 'translator',
    name: 'Transformer Translator',
    version: '1.0',
    framework: 'transformers',
    modelPath,
    maxBatchSize: 16,
    maxConcurrency: 4,
    memoryLimit: 3072,
    gpuEnabled: true,
    warmupData: {
      text: 'Hello, how are you?',
      sourceLang,
      targetLang
    },
    preprocessing: (input) => {
      // Text tokenization for translation
      const text = String(input.text || '').trim();
      return {
        text,
        sourceLang: input.sourceLang || sourceLang,
        targetLang: input.targetLang || targetLang,
        maxLength: 512,
        doLowerCase: true,
        addSpecialTokens: true
      };
    },
    postprocessing: (translatedTokens) => {
      // Convert tokens back to text
      const translatedText = Array.isArray(translatedTokens) 
        ? translatedTokens.join(' ')
        : translatedTokens.text || translatedTokens;
      
      return {
        translatedText: translatedText.trim(),
        sourceLanguage: sourceLang,
        targetLanguage: targetLang,
        confidence: 0.95, // Would be calculated from model
        tokens: Array.isArray(translatedTokens) ? translatedTokens : [],
        metadata: {
          model: 'Transformer',
          version: '1.0'
        }
      };
    }
  })
};

// Helper functions for preprocessing/postprocessing
function getUserFeatures(userId: string): number[] {
  // In a real implementation, this would fetch user features from a database
  const hash = userId.split('').reduce((a, b) => {
    a = ((a << 5) - a) + b.charCodeAt(0);
    return a & a;
  }, 0);
  
  return [
    Math.abs(hash % 100) / 100, // Age group
    (hash % 1000) / 1000, // Engagement score
    (hash % 10) / 10, // Activity level
    Math.random() * 0.5 // Geographic preference
  ];
}

function normalizeFeatures(features: number[]): number[] {
  const sum = features.reduce((s, f) => s + f, 0);
  return sum > 0 ? features.map(f => f / sum) : features;
}

function normalizeSeries(series: number[]): number[] {
  if (series.length === 0) return [];
  
  const mean = series.reduce((s, x) => s + x, 0) / series.length;
  const variance = series.reduce((s, x) => s + Math.pow(x - mean, 2), 0) / series.length;
  const std = Math.sqrt(variance);
  
  return std > 0 ? series.map(x => (x - mean) / std) : series;
}

// Export all configurations
export default modelConfigurations;

// Example usage:
// const imageClassifierConfig = modelConfigurations.imageClassification(
//   '/models/resnet50',
//   ['cat', 'dog', 'bird', 'car', 'plane']
// );
//
// const textClassifierConfig = modelConfigurations.textClassification(
//   '/models/bert-sentiment'
// );
//
// const recommendationConfig = modelConfigurations.recommendationEngine(
//   '/models/collaborative-filter',
//   itemFeatures
// );