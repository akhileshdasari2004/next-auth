import Redis from 'ioredis';

const getRedisUrl = () => {
  if (process.env.REDIS_URL) {
    return process.env.REDIS_URL;
  }
  
  // For local development without Redis
  console.warn('REDIS_URL not found, using memory store (not persistent)');
  return 'redis://localhost:6379';
};

let redis: Redis;

if (process.env.NODE_ENV === 'production') {
  redis = new Redis(getRedisUrl());
} else {
  if (!global._redis) {
    global._redis = new Redis(getRedisUrl());
  }
  redis = global._redis;
}

declare global {
  var _redis: Redis | undefined;
}

export default redis;