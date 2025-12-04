import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { config } from '../config/index.js';
import { createCorrelationId, structuredLog } from '../utils/helpers.js';

/**
 * CORS configuration middleware
 */
export function configureCors() {
  return cors({
    origin: function(origin, callback) {
      // In development, allow localhost variations but still validate
      if (!origin) {
        if (config.server.environment === 'development') {
          structuredLog('warn', 'CORS request with no origin in development mode');
          return callback(null, true);
        }
        structuredLog('warn', 'CORS blocked request with no origin');
        return callback(new Error('Origin header required'));
      }
      
      if (config.cors.allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      
      structuredLog('warn', 'CORS blocked origin', { origin, allowedOrigins: config.cors.allowedOrigins });
      return callback(new Error(`CORS blocked origin: ${origin}`));
    },
    credentials: true,
    optionsSuccessStatus: 200,
    maxAge: 600 // Cache preflight for 10 minutes
  });
}

/**
 * Security headers middleware
 */
export function configureHelmet() {
  const isDevelopment = config.server.environment === 'development';
  
  return helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        // In production, use nonces. In dev, allow unsafe-inline for HMR
        styleSrc: isDevelopment 
          ? ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"]
          : ["'self'", "https://fonts.googleapis.com"],
        scriptSrc: isDevelopment 
          ? ["'self'", "'unsafe-inline'"]
          : ["'self'"],
        imgSrc: ["'self'", "data:", "https:"],
        connectSrc: ["'self'", "https://kusto.kusto.windows.net", "*.kusto.windows.net", config.openai.endpoint].filter(Boolean),
        fontSrc: ["'self'", "https://fonts.gstatic.com"],
        objectSrc: ["'none'"],
        mediaSrc: ["'self'"],
        frameSrc: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
        upgradeInsecureRequests: isDevelopment ? [] : null,
      },
    },
    crossOriginEmbedderPolicy: isDevelopment ? false : true,
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    hsts: {
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true
    }
  });
}

/**
 * Rate limiting middleware
 */
export function configureRateLimit() {
  return rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: config.server.environment === 'production' ? 100 : 1000, // Stricter in production
    message: {
      error: 'Too many requests from this IP, please try again later.',
      retryAfter: '15 minutes'
    },
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
      structuredLog('warn', 'Rate limit exceeded', { 
        ip: req.ip, 
        userAgent: req.get('User-Agent'),
        correlationId: req.correlationId 
      });
      res.status(429).json({
        error: 'Too many requests from this IP, please try again later.',
        retryAfter: '15 minutes'
      });
    }
  });
}

/**
 * Request correlation middleware
 */
export function addCorrelationId(req, res, next) {
  req.correlationId = req.headers['x-correlation-id'] || createCorrelationId();
  res.setHeader('x-correlation-id', req.correlationId);
  next();
}

/**
 * Request logging middleware
 */
export function logRequests(req, res, next) {
  const startTime = Date.now();
  
  structuredLog('info', 'Request started', {
    method: req.method,
    url: req.url,
    userAgent: req.get('User-Agent'),
    ip: req.ip
  }, req.correlationId);
  
  // Log response when finished
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    structuredLog('info', 'Request completed', {
      method: req.method,
      url: req.url,
      statusCode: res.statusCode,
      duration: `${duration}ms`
    }, req.correlationId);
  });
  
  next();
}
