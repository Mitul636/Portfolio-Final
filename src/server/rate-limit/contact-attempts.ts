type ContactAttempt = {
  count: number;
  resetAt: number;
};

const attempts = new Map<string, ContactAttempt>();
const windowMs = 10 * 60 * 1000;
const maximumAttempts = 3;

export function consumeContactAttempt(key: string) {
  const now = Date.now();
  const current = attempts.get(key);

  if (!current || current.resetAt <= now) {
    attempts.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (current.count >= maximumAttempts) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil((current.resetAt - now) / 1000),
    };
  }

  current.count += 1;
  attempts.set(key, current);
  return { allowed: true, retryAfterSeconds: 0 };
}
