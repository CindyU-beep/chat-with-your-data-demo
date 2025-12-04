/**
 * Rate Limiting Configuration
 * 
 * Adjust these settings if you're experiencing rate limit issues
 */

export const RATE_LIMIT_CONFIG = {
  // Fabric/KQL API Limits
  FABRIC_MIN_INTERVAL: 1000,        // Minimum 1 second between Fabric requests
  FABRIC_MAX_PER_MINUTE: 20,        // Maximum 20 Fabric requests per minute
  
  // Azure AI API Limits  
  AI_MIN_INTERVAL: 2000,            // Minimum 2 seconds between AI requests
  AI_MAX_PER_MINUTE: 10,            // Maximum 10 AI requests per minute
  
  // Retry Configuration
  MAX_RETRIES: 3,                   // Maximum retry attempts
  BASE_RETRY_DELAY: 1000,           // Base delay between retries (ms)
  MAX_RETRY_DELAY: 120000,          // Maximum retry delay (2 minutes)
  
  // Streaming Configuration
  STREAM_POLL_INTERVAL: 2500,       // Normal polling interval (ms)
  RATE_LIMIT_BACKOFF: 30000,        // Backoff when rate limited (30 seconds)
  EMPTY_RESPONSE_BACKOFF: 10000,    // Backoff when no new data (10 seconds)
} as const;

/**
 * Tips to reduce rate limiting:
 * 
 * 1. Increase MIN_INTERVAL values to make requests less frequent
 * 2. Decrease MAX_PER_MINUTE values to reduce request density
 * 3. Increase STREAM_POLL_INTERVAL for slower but more reliable streaming
 * 4. Use quick insight buttons instead of AI chat when possible
 * 5. Avoid rapid-fire questions to the AI agent
 */