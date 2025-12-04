/**
 * Demo Configuration and Monitoring
 * Provides visibility into rate limiting and streaming performance for demo purposes
 */

import { fabricRateLimiter, aiRateLimiter } from './rateLimiter';

export interface DemoStatus {
  fabricRateLimit: {
    status: 'healthy' | 'throttled' | 'rate-limited';
    requestCount: number;
    rateLimitHits: number;
    timeSinceLastRateLimit: number;
  };
  aiRateLimit: {
    status: 'healthy' | 'throttled' | 'rate-limited';
    requestCount: number;
    rateLimitHits: number;
    timeSinceLastRateLimit: number;
  };
  recommendations: string[];
}

export function getDemoStatus(): DemoStatus {
  const fabricStatus = fabricRateLimiter.getRateLimitStatus();
  const aiStatus = aiRateLimiter.getRateLimitStatus();
  
  const recommendations: string[] = [];
  
  // Fabric recommendations
  if (fabricStatus.rateLimitHitCount > 5) {
    recommendations.push('Consider pausing the sales stream for 30 seconds to allow rate limits to reset');
  } else if (fabricStatus.rateLimitHitCount > 2) {
    recommendations.push('Fabric API is being throttled - demo will automatically slow down requests');
  }
  
  // AI recommendations
  if (aiStatus.rateLimitHitCount > 3) {
    recommendations.push('Use quick insight buttons instead of AI chat for the next few minutes');
  } else if (aiStatus.rateLimitHitCount > 1) {
    recommendations.push('AI requests are being throttled - try simpler questions or wait between requests');
  }
  
  // General recommendations
  if (fabricStatus.rateLimitHitCount === 0 && aiStatus.rateLimitHitCount === 0) {
    recommendations.push('All systems healthy - full demo functionality available');
  }
  
  return {
    fabricRateLimit: {
      status: fabricStatus.rateLimitHitCount > 3 ? 'rate-limited' : 
              fabricStatus.rateLimitHitCount > 0 ? 'throttled' : 'healthy',
      requestCount: 0, // Could track this if needed
      rateLimitHits: fabricStatus.rateLimitHitCount,
      timeSinceLastRateLimit: fabricStatus.timeSinceLastRateLimit
    },
    aiRateLimit: {
      status: aiStatus.rateLimitHitCount > 2 ? 'rate-limited' : 
              aiStatus.rateLimitHitCount > 0 ? 'throttled' : 'healthy',
      requestCount: 0, // Could track this if needed
      rateLimitHits: aiStatus.rateLimitHitCount,
      timeSinceLastRateLimit: aiStatus.timeSinceLastRateLimit
    },
    recommendations
  };
}

export const DEMO_CONFIG = {
  // Demo-friendly timings
  SALES_STREAM_DEMO_INTERVAL: 2500, // 2.5 seconds between sales for smooth demo
  AI_REQUEST_DEMO_INTERVAL: 4000,   // 4 seconds between AI requests for demo safety
  FABRIC_REQUEST_DEMO_INTERVAL: 750, // 750ms between Fabric requests for demo performance
  
  // Rate limit recovery
  DEMO_RATE_LIMIT_RECOVERY_TIME: 90000, // 90 seconds to fully recover from rate limits
  DEMO_THROTTLE_RECOVERY_TIME: 30000,   // 30 seconds to recover from throttling
  
  // Demo messages
  MESSAGES: {
    RATE_LIMITED: 'Demo is temporarily throttled due to API rate limits. This is normal - the system will automatically recover.',
    THROTTLED: 'Requests are being slowed down to prevent rate limiting. Demo continues with reduced frequency.',
    HEALTHY: 'All systems operational - full demo experience available.',
    FABRIC_SLOW: 'Sales data streaming is temporarily slower due to API limits.',
    AI_SLOW: 'AI chat responses may take longer. Try the quick insight buttons for faster results.'
  }
};