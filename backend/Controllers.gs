function department_(ctx) {
  const dept = ctx.table('department').rows.find(d => d.id === ctx.user.department_id);
  check_(dept, 'INVALID_DEPARTMENT', 'Staff department not found.');
  return dept;
}

function profile_(ctx) {
  const {id, username, full_name, email, phone, department_id, designation, joining_date} = ctx.user;
  return {id, username, full_name, email, phone, department_id, designation, joining_date,
    department:department_(ctx).name};
}

function news_(ctx) {
  const receipts = new Map();
  ctx.table('newsflash_read').rows.forEach(r => {
    if (r.staff_id === ctx.user.id) receipts.set(r.newsflash_id, r);
  });
  return ctx.table('newsflash').rows
    .filter(n => /^\d{4}-\d{2}-\d{2}/.test(n.published_date) && n.published_date <= ctx.now)
    .sort((a,b) => b.published_date.localeCompare(a.published_date))
    .map(n => {
      const r = receipts.get(n.id) || {};
      return Object.assign({}, n, {
        acknowledgement_required:String(n.acknowledgement_required).toUpperCase() === 'TRUE',
        read_date:r.read_date || null, acknowledged_date:r.acknowledged_date || null,
        status:r.acknowledged_date ? 'acknowledged' : r.read_date ? 'read' : 'unread'
      });
    });
}

function detail_(ctx, data) {
  const id = required_(data, 'id');
  const item = news_(ctx).find(n => n.id === id);
  check_(item, 'NOT_FOUND', 'Announcement not found.');
  return item;
}

function mark_(ctx, data, acknowledge) {
  const item = detail_(ctx, data);
  check_(!acknowledge || item.acknowledgement_required, 'NOT_REQUIRED', 'Acknowledgement not required.');
  const table = ctx.table('newsflash_read');
  const receipt = table.rows.find(r => r.staff_id === ctx.user.id && r.newsflash_id === item.id);
  if (!receipt) {
    table.create({id:'NFR-' + Utilities.getUuid(), staff_id:ctx.user.id, newsflash_id:item.id,
      read_date:ctx.now, acknowledged_date:acknowledge ? ctx.now : ''});
  } else if (acknowledge && !receipt.acknowledged_date) {
    table.update(receipt, 'acknowledged_date', ctx.now);
  }
  return detail_(ctx, data);
}

function history_(ctx) {
  return ctx.table('leave_application').rows.filter(r => r.staff_id === ctx.user.id)
    .sort((a,b) => b.start_date.localeCompare(a.start_date));
}

function balance_(ctx, data) {
  const year = data.year === undefined ? ctx.now.slice(0,4) : String(data.year);
  check_(/^\d{4}$/.test(year), 'INVALID_YEAR', 'Expected a four-digit year.');
  const dept = department_(ctx);
  const result = {year};
  const applications = history_(ctx).filter(r => r.start_date.slice(0,4) === year);
  LEAVE_TYPES.forEach(type => {
    const raw = dept[type + '_leave'];
    const entitlement = Number(raw);
    check_(raw !== '' && Number.isFinite(entitlement) && entitlement >= 0, 'INVALID_ALLOWANCE', 'Check department allowance.');
    let used = 0, pending = 0;
    applications.forEach(r => {
      if (r.leave_type !== type || !RESERVED_STATUSES.includes(r.status)) return;
      const days = Number(r.total_days);
      check_(Number.isInteger(days) && days > 0, 'INVALID_DAYS', 'Check leave records.');
      if (r.status === 'pending') pending += days;
      else used += days;
    });
    result[type] = {entitlement, used, pending, available:entitlement - used - pending};
  });
  return result;
}

function applyLeave_(ctx, data) {
  const type = required_(data, 'leave_type');
  check_(LEAVE_TYPES.includes(type), 'INVALID_TYPE', 'Choose annual or sick leave.');
  const start = required_(data, 'start_date'), end = required_(data, 'end_date');
  const reason = required_(data, 'reason');
  check_(!/^[=+@-]/.test(reason), 'INVALID_INPUT', 'Enter a plain text reason.');
  const days = leaveDays_(start, end);
  const overlap = history_(ctx).some(r => RESERVED_STATUSES.includes(r.status) && r.start_date <= end && r.end_date >= start);
  check_(!overlap, 'LEAVE_OVERLAP', 'Dates overlap existing leave.');
  const balance = balance_(ctx, {year:start.slice(0,4)});
  check_(days <= balance[type].available, 'INSUFFICIENT_LEAVE', 'Insufficient leave balance.');
  return ctx.table('leave_application').create({id:'LVE-' + Utilities.getUuid(), staff_id:ctx.user.id,
    leave_type:type, start_date:start, end_date:end, total_days:days, reason, status:'pending'});
}

function cancelLeave_(ctx, data) {
  const id = required_(data, 'id');
  const row = history_(ctx).find(r => r.id === id);
  check_(row, 'NOT_FOUND', 'Leave application not found.');
  check_(row.status === 'pending', 'NOT_PENDING', 'Only pending leave can be cancelled.');
  return ctx.table('leave_application').update(row, 'status', 'cancelled');
}

function pending_(ctx) {
  const newsflash = news_(ctx).filter(n => n.acknowledgement_required && !n.acknowledged_date);
  const leave = history_(ctx).filter(r => r.status === 'pending');
  return {newsflash, leave, count:newsflash.length + leave.length};
}

function home_(ctx) {
  const news = news_(ctx);
  return {staff:profile_(ctx), balance:balance_(ctx, {}), newsflash:news.slice(0,3),
    unread_count:news.filter(n => n.status === 'unread').length, pending_count:pending_(ctx).count};
}