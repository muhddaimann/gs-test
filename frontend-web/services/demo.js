const day = 86400000;
const stamp = date => date.toISOString().slice(0, 19).replace('T', ' ');
const dateOnly = ms => stamp(new Date(ms)).slice(0, 10);

function check(ok, code, message) {
  if (!ok) throw Object.assign(new Error(message), { code });
}

function weekdays(start, end) {
  for (const value of [start, end]) {
    const ms = Date.parse(value);
    check(Number.isFinite(ms) && dateOnly(ms) === value, 'INVALID_DATE', 'Expected a valid YYYY-MM-DD date.');
  }
  check(start <= end && start.slice(0, 4) === end.slice(0, 4), 'INVALID_DATE', 'Choose an ordered range within one year.');
  let count = 0;
  for (let ms = Date.parse(start); ms <= Date.parse(end); ms += day) {
    if (new Date(ms).getUTCDay() % 6) count++;
  }
  check(count, 'INVALID_DATE', 'Select at least one weekday.');
  return count;
}

function seed(now, year) {
  const newsflash = [
    ['Updated leave policy', 'Please submit annual leave requests at least five working days in advance. Review and acknowledge this change.'],
    ['Saturday network maintenance', 'IT will update office routers on Saturday from 8 to 10 am. Use the guest network during this window.'],
    ['First aid workshop', 'Join the safety team on Thursday at 2 pm in Conference Room B for hands-on CPR training. Email HR to reserve a seat.']
  ].map(([title, content], i) => ({
    id: `N-${i + 1}`, title, content, published_date: stamp(new Date(now - i * 2 * day)),
    acknowledgement_required: !i, read_date: null, acknowledged_date: null, status: 'unread'
  }));
  const monday = ms => ms + (8 - new Date(ms).getUTCDay()) % 7 * day;
  const first = monday(Date.parse(`${year}-01-01`));
  const pending = Math.min(monday(Math.max(+now + 7 * day, first + 14 * day)), monday(Date.parse(`${year}-12-23`)));
  const leave = [
    [pending, 2, 'annual', 'Family visit', 'pending'],
    [first + 7 * day, 2, 'sick', 'Flu recovery', 'approved'],
    [first, 5, 'annual', 'Winter break', 'approved']
  ].map(([ms, total_days, leave_type, reason, status], i) => ({
    id: `L-${i + 1}`, staff_id: 'STF001', leave_type, reason, status, total_days,
    start_date: dateOnly(ms), end_date: dateOnly(ms + (total_days - 1) * day)
  }));
  return { newsflash, leave };
}

export function demo(action, data, current) {
  const now = new Date();
  const year = stamp(now).slice(0, 4);
  const staff = {
    id: 'STF001', username: 'john.doe', full_name: 'John Doe', email: 'john@example.com',
    phone: '202-555-0101', department_id: 'DEP001', department: 'Information Technology',
    designation: 'Software Engineer', joining_date: '2025-01-15'
  };
  check(data && typeof data === 'object' && !Array.isArray(data), 'INVALID_INPUT', 'Expected a data object.');
  const expires_at = +now + 7 * day;
  if (action === 'auth.login') return { staff, token: 'demo', expires_at };
  check(current?.token, 'UNAUTHORIZED', 'Please sign in again.');
  if (action === 'auth.logout') return null;
  if (action === 'auth.session') return { staff, expires_at: current.expires_at ?? expires_at };
  if (action === 'profile.get') return staff;

  const key = 'faith.demo';
  const stored = sessionStorage.getItem(key);
  const { newsflash, leave } = stored ? JSON.parse(stored) : seed(now, year);
  function save(row) {
    sessionStorage.setItem(key, JSON.stringify({ newsflash, leave }));
    return row;
  }
  if (!stored) save();
  function required(field) {
    const v = data[field];
    check(typeof v === 'string' && v.trim() && v.length <= 1000, 'INVALID_INPUT', `Invalid or missing ${field}.`);
    return v.trim();
  }
  function balance(y = year) {
    y = String(y);
    check(/^\d{4}$/.test(y), 'INVALID_YEAR', 'Expected a four-digit year.');
    const result = { year: y };
    for (const type of ['annual', 'sick']) {
      let used = 0, pending = 0;
      for (const row of leave) {
        if (row.leave_type !== type || !row.start_date.startsWith(y)) continue;
        if (row.status === 'approved') used += row.total_days;
        if (row.status === 'pending') pending += row.total_days;
      }
      result[type] = { entitlement: 14, used, pending, available: 14 - used - pending };
    }
    return result;
  }
  function pending() {
    const news = newsflash.filter(n => n.acknowledgement_required && !n.acknowledged_date);
    const requests = leave.filter(r => r.status === 'pending');
    return { newsflash: news, leave: requests, count: news.length + requests.length };
  }
  switch (action) {
    case 'home.get': return { staff, balance: balance(), newsflash, pending_count: pending().count,
      unread_count: newsflash.filter(n => !n.read_date).length };
    case 'pending.get': return pending();
    case 'newsflash.list': return newsflash;
    case 'newsflash.detail':
    case 'newsflash.read':
    case 'newsflash.acknowledge': {
      const id = required('id');
      const item = newsflash.find(n => n.id === id);
      check(item, 'NOT_FOUND', 'Announcement not found.');
      if (action === 'newsflash.detail') return item;
      if (action === 'newsflash.acknowledge') {
        check(item.acknowledgement_required, 'NOT_REQUIRED', 'Acknowledgement not required.');
        item.acknowledged_date ??= stamp(now);
      }
      item.read_date ??= stamp(now);
      item.status = item.acknowledged_date ? 'acknowledged' : 'read';
      return save(item);
    }
    case 'leave.balance': return balance(data.year);
    case 'leave.history': return leave;
    case 'leave.cancel': {
      const id = required('id');
      const row = leave.find(r => r.id === id);
      check(row, 'NOT_FOUND', 'Leave application not found.');
      check(row.status === 'pending', 'NOT_PENDING', 'Only pending leave can be cancelled.');
      row.status = 'cancelled';
      return save(row);
    }
    case 'leave.apply': {
      const leave_type = required('leave_type');
      check(['annual', 'sick'].includes(leave_type), 'INVALID_TYPE', 'Choose annual or sick leave.');
      const start_date = required('start_date'), end_date = required('end_date'), reason = required('reason');
      check(!/^[=+@-]/.test(reason), 'INVALID_INPUT', 'Enter a plain text reason.');
      const total_days = weekdays(start_date, end_date);
      const overlap = leave.some(r => r.status !== 'cancelled' && r.start_date <= end_date && r.end_date >= start_date);
      check(!overlap, 'LEAVE_OVERLAP', 'Dates overlap existing leave.');
      check(total_days <= balance(start_date.slice(0, 4))[leave_type].available, 'INSUFFICIENT_LEAVE', 'Insufficient leave balance.');
      const row = { id: `LVE-${leave.length + 1}`, staff_id: staff.id, leave_type, start_date, end_date, total_days, reason, status: 'pending' };
      leave.push(row);
      leave.sort((a, b) => b.start_date.localeCompare(a.start_date));
      return save(row);
    }
    default: throw Object.assign(new Error('Unknown action.'), { code: 'UNKNOWN_ACTION' });
  }
}
