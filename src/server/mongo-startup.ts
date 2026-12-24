/** Retry only transient failures, with a bounded delay and attempt count. */
export async function retryStartup<T>(
  operation: () => Promise<T>,
  isTransient: (error: unknown) => boolean,
  options: {
    attempts?: number;
    initialDelayMs?: number;
    sleep?: (ms: number) => Promise<void>;
    onRetry?: (error: unknown, attempt: number, delayMs: number) => void;
  } = {},
): Promise<T> {
  const attempts = options.attempts ?? 5;
  const sleep = options.sleep ?? ((ms) => new Promise<void>((resolve) => setTimeout(resolve, ms)));
  for (let attempt = 1; ; attempt++) {
    try {
      return await operation();
    } catch (error) {
      if (attempt >= attempts || !isTransient(error)) throw error;
      const delay = Math.min((options.initialDelayMs ?? 1000) * 2 ** (attempt - 1), 10000);
      options.onRetry?.(error, attempt, delay);
      await sleep(delay);
    }
  }
}
