/**
 * Rate Limiter Utility
 * Handles rate limiting and retry logic for API calls
 */

export class RateLimiter {
  private lastRequestTime = 0;
  private requestCount = 0;
  private readonly minInterval: number;
  private readonly maxRequestsPerMinute: number;
  private rateLimitHitCount = 0;
  private lastRateLimitTime = 0;

  constructor(minInterval: number = 1000, maxRequestsPerMinute: number = 30) {
    this.minInterval = minInterval;
    this.maxRequestsPerMinute = maxRequestsPerMinute;
  }

  async checkRateLimit(): Promise<void> {
    const now = Date.now();
    const timeSinceLastRequest = now - this.lastRequestTime;
    
    // Reset request count every minute
    if (timeSinceLastRequest > 60000) {
      this.requestCount = 0;
    }
    
    // Check if we're exceeding rate limits
    if (this.requestCount >= this.maxRequestsPerMinute) {
      const waitTime = 60000 - timeSinceLastRequest;
      if (waitTime > 0) {
        console.log(`⏳ Rate limit reached, waiting ${waitTime}ms`);
        await new Promise(resolve => setTimeout(resolve, waitTime));
        this.requestCount = 0;
      }
    }
    
    // Ensure minimum interval between requests
    if (timeSinceLastRequest < this.minInterval) {
      const waitTime = this.minInterval - timeSinceLastRequest;
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }
    
    this.lastRequestTime = Date.now();
    this.requestCount++;
  }

  async retryWithBackoff<T>(
    operation: () => Promise<T>,
    maxRetries: number = 3,
    baseDelay: number = 1000
  ): Promise<T> {
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        await this.checkRateLimit();
        return await operation();
      } catch (error: any) {
        const is429 = error.message?.includes('429') || error.status === 429;
        const isLastAttempt = attempt === maxRetries;
        
        if (is429) {
          this.rateLimitHitCount++;
          this.lastRateLimitTime = Date.now();
          
          // For demo purposes, be more aggressive in recovery but respectful of limits
          const retryAfterMatch = error.message?.match(/retryAfter.*?(\d+)/);
          const retryAfterSeconds = retryAfterMatch ? parseInt(retryAfterMatch[1]) : 
                                   Math.min(10 + (attempt * 5), 60); // 10-60 seconds for demo
          const delayMs = retryAfterSeconds * 1000;
          
          console.log(`⏳ Demo rate limit (attempt ${attempt + 1}/${maxRetries + 1}), waiting ${delayMs}ms`);
          
          if (isLastAttempt) {
            throw new Error(`Rate limit exceeded after ${maxRetries + 1} attempts. The demo is being throttled to prevent API abuse. Try again in a few minutes.`);
          }
          
          await new Promise(resolve => setTimeout(resolve, delayMs));
        } else {
          if (isLastAttempt) {
            throw error;
          }
          // For non-rate-limit errors, use exponential backoff
          const delayMs = Math.min(Math.pow(2, attempt) * baseDelay, 30000);
          console.log(`🔄 Retrying after error (attempt ${attempt + 1}/${maxRetries + 1}), waiting ${delayMs}ms`);
          await new Promise(resolve => setTimeout(resolve, delayMs));
        }
      }
    }
    throw new Error('Max retries exceeded');
  }

  // Get current rate limit status for monitoring
  getRateLimitStatus() {
    const now = Date.now();
    const timeSinceLastRateLimit = now - this.lastRateLimitTime;
    return {
      rateLimitHitCount: this.rateLimitHitCount,
      lastRateLimitTime: this.lastRateLimitTime,
      timeSinceLastRateLimit,
      isRecovering: timeSinceLastRateLimit < 60000 // Consider recovering for 1 minute
    };
  }
}

// Create singleton instances for different services - adjusted for demo streaming
export const fabricRateLimiter = new RateLimiter(500, 40); // 500ms interval, max 40 requests per minute for demo streaming
export const aiRateLimiter = new RateLimiter(3000, 8); // 3 second interval, max 8 requests per minute (conservative for AI)