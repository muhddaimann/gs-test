// Demo only. A new login replaces this staff member's previous session.
function login_(ctx, data) {
  const username = required_(data, 'username');
  const password = required_(data, 'password');
  const user = ctx.table('staff').rows.find(s => s.username === username);
  check_(user && user.password === password, 'INVALID_CREDENTIALS', 'Invalid username or password.');
  ctx.user = user;
  const staff = profile_(ctx);
  const token = user.id + '.' + Utilities.getUuid() + Utilities.getUuid();
  const expires_at = Date.now() + SESSION_MS;
  ctx.properties.setProperty('session:' + user.id, JSON.stringify({token, expires_at}));
  return {token, expires_at, staff};
}

function authenticate_(ctx, token) {
  const id = typeof token === 'string' && token.split('.')[0];
  const session = id && JSON.parse(ctx.properties.getProperty('session:' + id) || 'null');
  check_(session && session.token === token && session.expires_at > Date.now(), 'UNAUTHORIZED', 'Please sign in again.');
  ctx.user = ctx.table('staff').rows.find(s => s.id === id);
  check_(ctx.user && ctx.user.password, 'UNAUTHORIZED', 'Please sign in again.');
  ctx.expires_at = session.expires_at;
}

function logout_(ctx) {
  ctx.properties.deleteProperty('session:' + ctx.user.id);
  return null;
}