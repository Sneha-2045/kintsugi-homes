export const BLOG_RETRY_POLICY_VERSION = 1;
const RETRY_WINDOW_MS = 24 * 60 * 60_000;

export function isLeaseAvailable(lockedUntil: Date | null | undefined, now = new Date()) {
  return !lockedUntil || lockedUntil <= now;
}

export function blogRetryDeadline(scheduledAt: Date) {
  return new Date(scheduledAt.getTime() + RETRY_WINDOW_MS);
}

export function nextBlogRetryAt(attempts: number, deadline: Date, now = new Date()) {
  const delay = Math.min(10 * 2 ** Math.min(Math.max(attempts - 1, 0), 6), 60) * 60_000;
  const next = new Date(now.getTime() + delay);
  return next < deadline ? next : null;
}

export function isBlogRetryDue(
  run: {
    retryPolicyVersion?: number | null;
    nextRetryAt?: Date | null;
    retryUntil?: Date | null;
    status?: string;
    startedAt?: Date | null;
  },
  now = new Date(),
) {
  if (
    run.retryPolicyVersion !== BLOG_RETRY_POLICY_VERSION ||
    !run.retryUntil ||
    now >= run.retryUntil
  )
    return false;
  if (run.status === "running")
    return !!run.startedAt && now.getTime() - run.startedAt.getTime() >= 20 * 60_000;
  return !!run.nextRetryAt && run.nextRetryAt <= now;
}

export function createBlogScheduleJobs<T>(
  times: string[],
  timeZone: string,
  schedule: (
    expression: string,
    callback: () => void,
    options: { timezone: string; noOverlap: boolean },
  ) => T,
  runSlot: () => void,
  recover: () => void,
  sync: () => void,
) {
  const options = { timezone: timeZone, noOverlap: true };
  return [
    ...times.map((time) => {
      const [hour, minute] = time.split(":");
      return schedule(`${minute} ${hour} * * *`, runSlot, options);
    }),
    schedule("*/10 * * * *", recover, options),
    schedule("*/10 * * * *", sync, options),
  ];
}
