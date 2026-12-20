import { expect, it, vi } from 'vite-plus/test'

import { createFixedWindowRateLimiter } from '@/lib/rateLimit'

it('limits each client independently and resets its count when its window ends', () => {
  vi.useFakeTimers()
  try {
    const limiter = createFixedWindowRateLimiter({ limit: 2, windowMs: 1_000 })

    expect(limiter.consume('first')).toBe(true)
    expect(limiter.consume('first')).toBe(true)
    expect(limiter.consume('first')).toBe(false)
    expect(limiter.consume('second')).toBe(true)

    vi.advanceTimersByTime(999)
    expect(limiter.consume('first')).toBe(false)
    vi.advanceTimersByTime(1)
    expect(limiter.consume('first')).toBe(true)
  } finally {
    vi.useRealTimers()
  }
})
