import { NextRequest } from 'next/server';

interface RateLimitConfig {
  windowMs: number;
  maxRequests: number;
}

interface RateLimitStore {
  [key: string]: {
    count: number;
    resetTime: number;
  };
}

class RateLimiter {
  private store: RateLimitStore = {};
  private config: RateLimitConfig;

  constructor(config: RateLimitConfig) {
    this.config = config;
  }

  check(identifier: string): { allowed: boolean; remaining: number; resetTime: number } {
    const now = Date.now();
    const record = this.store[identifier];

    // 清理过期记录
    if (record && now > record.resetTime) {
      delete this.store[identifier];
    }

    // 获取或创建记录
    const currentRecord = this.store[identifier] || {
      count: 0,
      resetTime: now + this.config.windowMs,
    };

    // 检查是否超限
    if (currentRecord.count >= this.config.maxRequests) {
      return {
        allowed: false,
        remaining: 0,
        resetTime: currentRecord.resetTime,
      };
    }

    // 更新计数
    currentRecord.count++;
    this.store[identifier] = currentRecord;

    return {
      allowed: true,
      remaining: this.config.maxRequests - currentRecord.count,
      resetTime: currentRecord.resetTime,
    };
  }

  // 清理过期记录（定期调用）
  cleanup() {
    const now = Date.now();
    Object.keys(this.store).forEach(key => {
      if (this.store[key].resetTime < now) {
        delete this.store[key];
      }
    });
  }
}

// 创建默认实例
export const apiRateLimiter = new RateLimiter({
  windowMs: 60 * 1000, // 1分钟
  maxRequests: 100, // 每分钟100个请求
});

// 获取客户端标识符
export function getClientIdentifier(request: NextRequest): string {
  // 优先使用用户ID（如果有认证）
  // const userId = getUserId(request);
  // if (userId) return `user:${userId}`;

  // 使用IP地址作为标识符
  const forwarded = request.headers.get('x-forwarded-for');
  const ip = forwarded ? forwarded.split(',')[0] : request.ip || 'unknown';
  return `ip:${ip}`;
}

// 速率限制检查函数
export function checkRateLimit(request: NextRequest) {
  const identifier = getClientIdentifier(request);
  return apiRateLimiter.check(identifier);
}

// 定期清理过期记录
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    apiRateLimiter.cleanup();
  }, 5 * 60 * 1000); // 每5分钟清理一次
}