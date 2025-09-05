import * as Sentry from "@sentry/nextjs";

export function captureOAuthError(
  err: unknown,
  context: { provider?: string; action?: string; userId?: string }
): void {
  Sentry.withScope((scope) => {
    scope.setTag("oauth.provider", context.provider ?? "google");
    if (context.action) scope.setTag("oauth.action", context.action);
    if (context.userId) scope.setUser({ id: context.userId });
    Sentry.captureException(err);
  });
}
