function dispatch_(request) {
  // Resolve handlers at request time, independent of Apps Script file order.
  const routes = {
    'auth.login': [login_, true],
    'auth.logout': [logout_, true],
    'auth.session': [ctx => ({staff:profile_(ctx), expires_at:ctx.expires_at})],
    'home.get': [home_],
    'profile.get': [profile_],
    'newsflash.list': [news_],
    'newsflash.detail': [detail_],
    'newsflash.read': [(ctx,d) => mark_(ctx,d,false), true],
    'newsflash.acknowledge': [(ctx,d) => mark_(ctx,d,true), true],
    'leave.balance': [balance_],
    'leave.history': [history_],
    'leave.apply': [applyLeave_, true],
    'leave.cancel': [cancelLeave_, true],
    'pending.get': [pending_]
  };
  const {action, data = {}, token} = request || {};
  check_(typeof action === 'string' && Object.prototype.hasOwnProperty.call(routes, action), 'UNKNOWN_ACTION', 'Unknown action.');
  check_(data && typeof data === 'object' && !Array.isArray(data), 'INVALID_INPUT', 'Expected a data object.');
  const [handler, writes] = routes[action];
  const lock = writes && LockService.getScriptLock();
  if (lock) check_(lock.tryLock(10000), 'BUSY', 'Try again shortly.');
  try {
    const ctx = database_(PropertiesService.getScriptProperties());
    if (action !== 'auth.login') authenticate_(ctx, token);
    const result = handler(ctx, data);
    if (writes) SpreadsheetApp.flush();
    return result;
  } finally {
    if (lock) lock.releaseLock();
  }
}