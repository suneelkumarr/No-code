import { OpenAI } from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import { HfInference } from '@huggingface/inference';
import { logger } from '../utils/logger';

interface AIModelConfig {
  provider: string;
  model: string;
  apiKey: string;
  maxTokens?: number;
  temperature?: number;
  baseURL?: string;
}

interface AIResponse {
  success: boolean;
  data?: any;
  error?: string;
  usage?: {
    inputTokens: number;
    outputTokens: number;
    cost: number;
    duration: number;
  };
}

export class AIService {
  private openai: OpenAI;
  private anthropic: Anthropic;
  private huggingface: HfInference;
  private providers: Map<string, any>;

  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    this.anthropic = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });

    this.huggingface = new HfInference(process.env.HUGGINGFACE_API_KEY);

    this.providers = new Map();
    this.initializeProviders();
  }

  private initializeProviders() {
    this.providers.set('openai', this.openai);
    this.providers.set('anthropic', this.anthropic);
    this.providers.set('huggingface', this.huggingface);
  }

  async initialize() {
    logger.info('Initializing AI service');
    
    // Test provider connections
    const tests = await Promise.allSettled([
      this.testOpenAI(),
      this.testAnthropic(),
      this.testHuggingFace()
    ]);

    tests.forEach((test, index) => {
      const provider = ['openai', 'anthropic', 'huggingface'][index];
      if (test.status === 'fulfilled') {
        logger.info(`AI provider ${provider} initialized successfully`);
      } else {
        logger.warn(`AI provider ${provider} initialization failed: ${test.reason}`);
      }
    });
  }

  private async testOpenAI(): Promise<void> {
    if (!process.env.OPENAI_API_KEY) return;
    
    try {
      await this.openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: 'test' }],
        max_tokens: 5,
      });
    } catch (error) {
      throw new Error(`OpenAI test failed: ${error.message}`);
    }
  }

  private async testAnthropic(): Promise<void> {
    if (!process.env.ANTHROPIC_API_KEY) return;
    
    try {
      await this.anthropic.messages.create({
        model: 'claude-3-haiku-20240307',
        max_tokens: 5,
        messages: [{ role: 'user', content: 'test' }],
      });
    } catch (error) {
      throw new Error(`Anthropic test failed: ${error.message}`);
    }
  }

  private async testHuggingFace(): Promise<void> {
    if (!process.env.HUGGINGFACE_API_KEY) return;
    
    try {
      await this.huggingface.textClassification({
        model: 'distilbert-base-uncased-finetuned-sst-2-english',
        inputs: 'test',
      });
    } catch (error) {
      throw new Error(`HuggingFace test failed: ${error.message}`);
    }
  }

  async generateText(config: AIModelConfig, prompt: string): Promise<AIResponse> {
    const startTime = Date.now();
    
    try {
      let result: any;
      
      switch (config.provider) {
        case 'openai':
          result = await this.openai.chat.completions.create({
            model: config.model,
            messages: [{ role: 'user', content: prompt }],
            max_tokens: config.maxTokens || 1000,
            temperature: config.temperature || 0.7,
            stream: false,
          });
          break;

        case 'anthropic':
          result = await this.anthropic.messages.create({
            model: config.model,
            max_tokens: config.maxTokens || 1000,
            messages: [{ role: 'user', content: prompt }],
            temperature: config.temperature || 0.7,
          });
          break;

        case 'huggingface':
          result = await this.huggingface.textGeneration({
            model: config.model,
            inputs: prompt,
            parameters: {
              max_new_tokens: config.maxTokens || 1000,
              temperature: config.temperature || 0.7,
            },
          });
          break;

        default:
          throw new Error(`Unsupported provider: ${config.provider}`);
      }

      const duration = Date.now() - startTime;
      
      // Calculate usage (simplified pricing)
      const usage = this.calculateUsage(config.provider, config.model, result);
      
      return {
        success: true,
        data: this.extractText(result),
        usage: {
          ...usage,
          duration,
        },
      };

    } catch (error) {
      logger.error('Text generation failed:', error);
      return {
        success: false,
        error: error.message,
        usage: {
          inputTokens: 0,
          outputTokens: 0,
          cost: 0,
          duration: Date.now() - startTime,
        },
      };
    }
  }

  async generateImage(config: AIModelConfig, prompt: string): Promise<AIResponse> {
    const startTime = Date.now();
    
    try {
      let result: any;
      
      switch (config.provider) {
        case 'openai':
          result = await this.openai.images.generate({
            model: config.model,
            prompt,
            size: '1024x1024',
            quality: 'standard',
            n: 1,
          });
          break;

        case 'huggingface':
          result = await this.huggingface.textToImage({
            model: config.model,
            inputs: prompt,
            parameters: {
              num_inference_steps: 20,
              guidance_scale: 7.5,
            },
          });
          break;

        default:
          throw new Error(`Image generation not supported for provider: ${config.provider}`);
      }

      const duration = Date.now() - startTime;
      const imageUrl = this.extractImageUrl(result);
      
      return {
        success: true,
        data: { imageUrl },
        usage: {
          inputTokens: prompt.length / 4, // Rough estimation
          outputTokens: 0,
          cost: this.calculateImageCost(config.provider, config.model),
          duration,
        },
      };

    } catch (error) {
      logger.error('Image generation failed:', error);
      return {
        success: false,
        error: error.message,
        usage: {
          inputTokens: 0,
          outputTokens: 0,
          cost: 0,
          duration: Date.now() - startTime,
        },
      };
    }
  }

  async analyzeImage(config: AIModelConfig, imageBase64: string): Promise<AIResponse> {
    const startTime = Date.now();
    
    try {
      let result: any;
      
      switch (config.provider) {
        case 'openai':
          result = await this.openai.chat.completions.create({
            model: config.model,
            messages: [
              {
                role: 'user',
                content: [
                  { type: 'text', text: 'Analyze this image' },
                  {
                    type: 'image_url',
                    image_url: {
                      url: `data:image/jpeg;base64,${imageBase64}`,
                    },
                  },
                ],
              },
            ],
            max_tokens: 1000,
          });
          break;

        default:
          throw new Error(`Image analysis not supported for provider: ${config.provider}`);
      }

      const duration = Date.now() - startTime;
      
      return {
        success: true,
        data: this.extractText(result),
        usage: {
          inputTokens: 0, // Would need proper calculation
          outputTokens: 0,
          cost: 0,
          duration,
        },
      };

    } catch (error) {
      logger.error('Image analysis failed:', error);
      return {
        success: false,
        error: error.message,
        usage: {
          inputTokens: 0,
          outputTokens: 0,
          cost: 0,
          duration: Date.now() - startTime,
        },
      };
    }
  }

  async embedText(config: AIModelConfig, text: string): Promise<AIResponse> {
    const startTime = Date.now();
    
    try {
      let result: any;
      
      switch (config.provider) {
        case 'openai':
          result = await this.openai.embeddings.create({
            model: config.model,
            input: text,
          });
          break;

        case 'huggingface':
          result = await this.huggingface.featureExtraction({
            model: config.model,
            inputs: text,
          });
          break;

        default:
          throw new Error(`Text embedding not supported for provider: ${config.provider}`);
      }

      const duration = Date.now() - startTime;
      const embedding = this.extractEmbedding(result);
      
      return {
        success: true,
        data: { embedding },
        usage: {
          inputTokens: text.length / 4,
          outputTokens: 0,
          cost: this.calculateEmbeddingCost(config.provider, config.model),
          duration,
        },
      };

    } catch (error) {
      logger.error('Text embedding failed:', error);
      return {
        success: false,
        error: error.message,
        usage: {
          inputTokens: 0,
          outputTokens: 0,
          cost: 0,
          duration: Date.now() - startTime,
        },
      };
    }
  }

  // Helper methods
  private extractText(result: any): string {
    if (result.choices && result.choices[0]) {
      return result.choices[0].message?.content || result.choices[0].text || '';
    }
    if (result.content) {
      return result.content;
    }
    if (result.generated_text) {
      return result.generated_text;
    }
    return '';
  }

  private extractImageUrl(result: any): string {
    if (result.data && result.data[0]) {
      return result.data[0].url;
    }
    if (typeof result === 'string') {
      return result; // Base64 or URL directly
    }
    return '';
  }

  private extractEmbedding(result: any): number[] {
    if (result.data && result.data[0]) {
      return result.data[0].embedding;
    }
    if (result.data) {
      return result.data;
    }
    return [];
  }

  private calculateUsage(provider: string, model: string, result: any) {
    // Simplified pricing - in production, use actual API usage data
    const inputTokens = result.usage?.prompt_tokens || 0;
    const outputTokens = result.usage?.completion_tokens || 0;
    
    const pricing = this.getPricing(provider, model);
    const cost = (inputTokens * pricing.input + outputTokens * pricing.output) / 1000;
    
    return {
      inputTokens,
      outputTokens,
      cost,
    };
  }

  private calculateImageCost(provider: string, model: string): number {
    const pricing = this.getPricing(provider, model);
    return pricing.base || 0;
  }

  private calculateEmbeddingCost(provider: string, model: string): number {
    const pricing = this.getPricing(provider, model);
    return pricing.input || 0;
  }

  private getPricing(provider: string, model: string) {
    const pricing = {
      openai: {
        'gpt-4': { input: 0.03, output: 0.06 },
        'gpt-3.5-turbo': { input: 0.0015, output: 0.002 },
        'dall-e-3': { base: 0.040 },
        'text-embedding-ada-002': { input: 0.0001 },
      },
      anthropic: {
        'claude-3-opus-20240229': { input: 0.015, output: 0.075 },
        'claude-3-sonnet-20240229': { input: 0.003, output: 0.015 },
        'claude-3-haiku-20240307': { input: 0.00025, output: 0.00125 },
      },
      huggingface: {
        'stabilityai/stable-diffusion-xl-base-1.0': { base: 0.0001 },
        'microsoft/DialoGPT-large': { input: 0.0001 },
      },
    };

    return pricing[provider]?.[model] || { input: 0, output: 0, base: 0 };
  }

  // Get available models by provider
  getAvailableModels() {
    return {
      openai: [
        { id: 'gpt-4', name: 'GPT-4', type: 'text-generation' },
        { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo', type: 'text-generation' },
        { id: 'dall-e-3', name: 'DALL-E 3', type: 'image-generation' },
        { id: 'text-embedding-ada-002', name: 'Text Embedding', type: 'embedding' },
        { id: 'gpt-4-vision-preview', name: 'GPT-4 Vision', type: 'image-analysis' },
      ],
      anthropic: [
        { id: 'claude-3-opus-20240229', name: 'Claude 3 Opus', type: 'text-generation' },
        { id: 'claude-3-sonnet-20240229', name: 'Claude 3 Sonnet', type: 'text-generation' },
        { id: 'claude-3-haiku-20240307', name: 'Claude 3 Haiku', type: 'text-generation' },
      ],
      huggingface: [
        { id: 'microsoft/DialoGPT-large', name: 'DialoGPT', type: 'text-generation' },
        { id: 'stabilityai/stable-diffusion-xl-base-1.0', name: 'Stable Diffusion XL', type: 'image-generation' },
        { id: 'sentence-transformers/all-MiniLM-L6-v2', name: 'Sentence Transformer', type: 'embedding' },
      ],
    };
  }
}