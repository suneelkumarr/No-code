/**
 * Rate Limiting Middleware
 * Implements token bucket rate limiting for API requests
 */

import { Request, Response, NextFunction } from 'express';

interface RateLimitOptions {
  windowMs: number; // Time window in milliseconds
  max: number; // Maximum number of requests per window
  message?: string; // Custom error message
  keyGenerator?: (req: Request) => string; // Custom key generator
  skipSuccessfulRequests?: boolean; // Skip counting successful requests
  skipFailedRequests?: boolean; // Skip counting failed requests
  standardHeaders?: boolean; // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders?: boolean; // Enable the legacy `RateLimit-*` headers
}

interface RateLimitInfo {
  limit: number;
  remaining: number;
  reset: number;
  totalHits: number;
}

class TokenBucket {
  private tokens: number;
  private lastRefill: number;

  constructor(
    private capacity: number,
    private refillRate: number, // tokens per millisecond
    initialTokens?: number
  ) {
    this.tokens = initialTokens ?? capacity;
    this.lastRefill = Date.now();
  }

  consume(tokens: number = 1): boolean {
    this.refill();
    
    if (this.tokens >= tokens) {
      this.tokens -= tokens;
      return true;
    }
    
    return false;
  }

  private refill(): void {
    const now = Date.now();
    const timePassed = now - this.lastRefill;
    const tokensToAdd = (timePassed * this.refillRate);
    
    this.tokens = Math.min(this.capacity, this.tokens + tokensToAdd);
    this.lastRefill = now;
  }

  getTokens(): number {
    this.refill();
    return Math.floor(this.tokens);
  }

  getResetTime(): number {
    if (this.tokens >= this.capacity) {
      return Date.now();
    }
    
    // Calculate time until bucket is full
    const tokensNeeded = this.capacity - this.tokens;
    const timeToRefill = tokensNeeded / this.refillRate;
    return Date.now() + timeToRefill;
  }
}

// Store for rate limit buckets (in production, use Redis)
const buckets = new Map<string, TokenBucket>();

/**
 * Create rate limiting middleware
 */
export const createRateLimit = (options: RateLimitOptions) => {
  const {
    windowMs,
    max,
    message = 'Too many requests',
    keyGenerator = (req: Request) => {
      // Use API key if available, otherwise use IP address
      const apiKey = req.get('Authorization')?.replace('Bearer ', '') ||
                    req.get('X-API-Key') ||
                    req.query.api_key as string;
      return apiKey || req.ip || 'anonymous';
    },
    skipSuccessfulRequests = false,
    skipFailedRequests = false,
    standardHeaders = true,
    legacyHeaders = false
  } = options;

  const refillRate = max / windowMs; // tokens per millisecond

  return (req: Request, res: Response, next: NextFunction): void => {
    const key = keyGenerator(req);
    
    if (!buckets.has(key)) {
      buckets.set(key, new TokenBucket(max, refillRate));
    }

    const bucket = buckets.get(key)!;
    
    // Skip rate limiting for certain conditions
    if (skipSuccessfulRequests && res.statusCode < 400) {
      return next();
    }
    
    if (skipFailedRequests && res.statusCode >= 400) {
      return next();
    }

    // Check if request can be processed
    if (!bucket.consume(1)) {
      const resetTime = bucket.getResetTime();
      const remaining = Math.max(0, bucket.getTokens());
      
      // Set rate limit headers
      if (standardHeaders) {
        res.set({
          'RateLimit-Limit': max.toString(),
          'RateLimit-Remaining': remaining.toString(),
          'RateLimit-Reset': Math.ceil(resetTime / 1000).toString()
        });
      }

      if (legacyHeaders) {
        res.set({
          'X-RateLimit-Limit': max.toString(),
          'X-RateLimit-Remaining': remaining.toString(),
          'X-RateLimit-Reset': Math.ceil(resetTime / 1000).toString()
        });
      }

      res.status(429).json({
        success: false,
        error: 'Rate limit exceeded',
        message,
        retryAfter: Math.ceil((resetTime - Date.now()) / 1000),
        rateLimit: {
          limit: max,
          remaining: remaining,
          reset: Math.ceil(resetTime / 1000)
        }
      });
      return;
    }

    // Add rate limit info to request for logging
    (req as any).rateLimit = {
      limit: max,
      remaining: bucket.getTokens(),
      reset: Math.ceil(bucket.getResetTime() / 1000)
    };

    // Set headers for successful requests
    res.on('finish', () => {
      const remaining = bucket.getTokens();
      
      if (standardHeaders) {
        res.set({
          'RateLimit-Limit': max.toString(),
          'RateLimit-Remaining': remaining.toString(),
          'RateLimit-Reset': Math.ceil(bucket.getResetTime() / 1000).toString()
        });
      }

      if (legacyHeaders) {
        res.set({
          'X-RateLimit-Limit': max.toString(),
          'X-RateLimit-Remaining': remaining.toString(),
          'X-RateLimit-Reset': Math.ceil(bucket.getResetTime() / 1000).toString()
        });
      }
    });

    next();
  };
};

/**
 * Global rate limiter (per IP address)
 */
export const globalRateLimit = createRateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // limit each IP to 1000 requests per windowMs
  message: 'Too many requests from this IP',
  standardHeaders: true,
  legacyHeaders: false
});

/**
 * API key rate limiter (per API key)
 */
export const apiKeyRateLimit = createRateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100, // limit each API key to 100 requests per minute
  keyGenerator: (req: Request) => {
    const apiKey = req.get('Authorization')?.replace('Bearer ', '') ||
                  req.get('X-API-Key') ||
                  req.query.api_key as string;
    return apiKey || 'anonymous';
  },
  message: 'API key rate limit exceeded',
  standardHeaders: true,
  legacyHeaders: false
});

/**
 * Strict rate limiter for sensitive endpoints
 */
export const strictRateLimit = createRateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // limit to 10 requests per minute
  message: 'Strict rate limit exceeded',
  standardHeaders: true
});

/**
 * Webhook rate limiter
 */
export const webhookRateLimit = createRateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30, // limit to 30 webhook deliveries per minute
  keyGenerator: (req: Request) => {
    return req.get('X-Webhook-ID') || req.ip || 'anonymous';
  },
  message: 'Webhook rate limit exceeded',
  standardHeaders: false
});

/**
 * SDK generation rate limiter
 */
export const sdkGenerationRateLimit = createRateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // limit to 5 SDK generations per hour
  message: 'SDK generation rate limit exceeded',
  standardHeaders: true
});

/**
 * Test execution rate limiter
 */
export const testExecutionRateLimit = createRateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 20, // limit to 20 test executions per minute
  message: 'Test execution rate limit exceeded',
  standardHeaders: true
});

/**
 * Get rate limit info for a key
 */
export const getRateLimitInfo = (key: string): RateLimitInfo | null => {
  const bucket = buckets.get(key);
  if (!bucket) return null;

  const tokens = bucket.getTokens();
  const resetTime = bucket.getResetTime();
  const limit = 1000; // This should match the max used when creating the bucket

  return {
    limit,
    remaining: Math.max(0, tokens),
    reset: Math.ceil(resetTime / 1000),
    totalHits: limit - Math.max(0, tokens)
  };
};

/**
 * Reset rate limit for a specific key
 */
export const resetRateLimit = (key: string): boolean => {
  return buckets.delete(key);
};

/**
 * Clean up expired buckets
 */
export const cleanupExpiredBuckets = (): void => {
  const now = Date.now();
  const maxAge = 60 * 60 * 1000; // 1 hour

  for (const [key, bucket] of buckets.entries()) {
    if (now - bucket['lastRefill'] > maxAge) {
      buckets.delete(key);
    }
  }
};

// Periodic cleanup
setInterval(cleanupExpiredBuckets, 5 * 60 * 1000); // Clean up every 5 minutes

/**
 * Rate limit configuration presets
 */
export const rateLimitPresets = {
  // Public endpoints (no rate limiting)
  public: createRateLimit({
    windowMs: 60 * 1000,
    max: 1000,
    skipSuccessfulRequests: true,
    skipFailedRequests: false
  }),

  // Authenticated endpoints
  authenticated: createRateLimit({
    windowMs: 60 * 1000,
    max: 500,
    standardHeaders: true
  }),

  // Premium endpoints
  premium: createRateLimit({
    windowMs: 60 * 1000,
    max: 2000,
    standardHeaders: true
  }),

  // Enterprise endpoints
  enterprise: createRateLimit({
    windowMs: 60 * 1000,
    max: 10000,
    standardHeaders: true
  })
};

export default {
  createRateLimit,
  globalRateLimit,
  apiKeyRateLimit,
  strictRateLimit,
  webhookRateLimit,
  sdkGenerationRateLimit,
  testExecutionRateLimit,
  getRateLimitInfo,
  resetRateLimit,
  cleanupExpiredBuckets,
  rateLimitPresets
};
