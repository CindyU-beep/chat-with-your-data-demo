import https from 'https';

/**
 * Custom fetch implementation for Fabric API calls
 * Handles Windows-specific networking issues and corporate proxies
 */
export async function fabricFetch(url, options = {}) {
  // Create HTTPS agent with Windows-friendly configuration
  const agent = new https.Agent({
    keepAlive: true,
    keepAliveMsecs: 30000,
    maxSockets: 50,
    timeout: 30000,
    // Don't reject unauthorized in dev (can be overridden for prod)
    rejectUnauthorized: process.env.NODE_ENV === 'production'
  });

  console.log('🌐 Fabric fetch:', url);

  try {
    const response = await fetch(url, {
      ...options,
      // @ts-ignore - agent is not in the fetch types but works with Node.js fetch
      agent
    });
    
    console.log('✅ Fabric fetch response:', response.status, response.statusText);
    return response;
  } catch (error) {
    console.error('❌ Fabric fetch error:', error.message);
    console.error('   URL:', url);
    console.error('   Error details:', error);
    throw error;
  }
}
