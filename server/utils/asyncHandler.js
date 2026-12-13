/**
 * Wraps Express 4 async route handlers and middleware so rejected promises
 * are forwarded to Express's central error handler.
 */
export function asyncHandler(fn) {
  return function asyncRouteWrapper(req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
