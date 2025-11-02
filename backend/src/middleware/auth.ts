/**
 * Authentication Middleware for API Keys and Developer Accounts
 */

import { Request, Response, NextFunction } from 'express';
import ApiService from '../services/apiService';

const apiService = new ApiService();

/**
 * Authenticate API key from request
 */
export const authenticateApiKey = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    // Skip authentication for certain routes
    const publicRoutes = [
      '/health',
      '/docs',
      '/webhooks/test'
    ];
    
    if (publicRoutes.some(route => req.path.startsWith(route))) {
      next();
      return;
    }

    const apiKey = req.get('Authorization')?.replace('Bearer ', '') ||
                  req.get('X-API-Key') ||
                  req.query.api_key as string;

    if (!apiKey) {
      res.status(401).json({
        success: false,
        error: 'API key is required',
        message: 'Please provide a valid API key in the Authorization header or X-API-Key header'
      });
      return;
    }

    // Validate API key
    const validatedApiKey = await apiService.authenticateApiKey(apiKey);
    
    if (!validatedApiKey) {
      res.status(401).json({
        success: false,
        error: 'Invalid API key',
        message: 'The provided API key is invalid or has been revoked'
      });
      return;
    }

    // Check rate limits
    const rateLimitInfo = await apiService.checkRateLimit(validatedApiKey, req.path);
    
    if (!rateLimitInfo.allowed) {
      res.status(429).json({
        success: false,
        error: 'Rate limit exceeded',
        message: `Rate limit exceeded. Try again at ${rateLimitInfo.resetAt.toISOString()}`,
        retryAfter: Math.ceil((rateLimitInfo.resetAt.getTime() - Date.now()) / 1000)
      });
      return;
    }

    // Attach API key to request for later use
    (req as any).apiKey = validatedApiKey;
    (req as any).startTime = Date.now();

    next();
  } catch (error) {
    console.error('Authentication error:', error);
    res.status(500).json({
      success: false,
      error: 'Authentication failed',
      message: 'An error occurred while validating the API key'
    });
  }
};

/**
 * Require valid developer account
 */
export const requireDeveloperAccount = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const apiKey = (req as any).apiKey;
    
    if (!apiKey) {
      res.status(401).json({
        success: false,
        error: 'Developer account required',
        message: 'Valid developer account is required to access this resource'
      });
      return;
    }

    // In a real implementation, you would check if the developer account is active
    // For now, we'll assume all authenticated requests have valid accounts
    next();
  } catch (error) {
    console.error('Developer account validation error:', error);
    res.status(500).json({
      success: false,
      error: 'Developer account validation failed'
    });
  }
};

/**
 * Require specific permissions
 */
export const requirePermissions = (requiredPermissions: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const apiKey = (req as any).apiKey;
    
    if (!apiKey) {
      res.status(401).json({
        success: false,
        error: 'Authentication required'
      });
      return;
    }

    const hasPermissions = requiredPermissions.every(permission => 
      apiKey.permissions.includes(permission)
    );

    if (!hasPermissions) {
      res.status(403).json({
        success: false,
        error: 'Insufficient permissions',
        message: `Required permissions: ${requiredPermissions.join(', ')}`
      });
      return;
    }

    next();
  };
};

/**
 * Validate request ownership (user can only access their own resources)
 */
export const validateOwnership = (resourceIdParam: string = 'developerAccountId') => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const apiKey = (req as any).apiKey;
    const resourceId = req.params[resourceIdParam];

    if (!apiKey) {
      res.status(401).json({
        success: false,
        error: 'Authentication required'
      });
      return;
    }

    // In a real implementation, you would check if the resource belongs to the authenticated developer
    // For now, we'll allow access for demonstration purposes
    next();
  };
};

/**
 * Optional API key authentication (for public endpoints that benefit from auth)
 */
export const optionalApiKey = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const apiKey = req.get('Authorization')?.replace('Bearer ', '') ||
                  req.get('X-API-Key') ||
                  req.query.api_key as string;

    if (apiKey) {
      const validatedApiKey = await apiService.authenticateApiKey(apiKey);
      if (validatedApiKey) {
        (req as any).apiKey = validatedApiKey;
      }
    }

    next();
  } catch (error) {
    // Continue without authentication if optional auth fails
    next();
  }
};

/**
 * API key management helpers
 */
export const apiKeyHelpers = {
  /**
   * Extract API key from various header formats
   */
  extractApiKey: (req: Request): string | null => {
    return req.get('Authorization')?.replace('Bearer ', '') ||
           req.get('X-API-Key') ||
           req.query.api_key as string ||
           null;
  },

  /**
   * Check if request has valid API key
   */
  hasValidApiKey: (req: Request): boolean => {
    return !!(req as any).apiKey;
  },

  /**
   * Get current API key from request
   */
  getCurrentApiKey: (req: Request): any => {
    return (req as any).apiKey;
  }
};

export default {
  authenticateApiKey,
  requireDeveloperAccount,
  requirePermissions,
  validateOwnership,
  optionalApiKey,
  apiKeyHelpers
};
