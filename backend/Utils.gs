function json_(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
}

function errorResponse_(code, message) {
  return json_({success:false, code, message, data:null});
}

function check_(condition, code, message) {
  if (!condition) {
    const error = new Error(message);
    error.apiCode = code;
    throw error;
  }
}

function required_(data, key) {
  const value = data[key];
  check_(typeof value === 'string' && value.trim() && value.length <= 1000,
    'INVALID_INPUT', 'Invalid or missing ' + key + '.');
  return key === 'password' ? value : value.trim();
}

function timestamp_(date, zone, dateOnly) {
  return Utilities.formatDate(date, zone, dateOnly ? 'yyyy-MM-dd' : 'yyyy-MM-dd HH:mm:ss');
}

// Calendar dates use UTC arithmetic so daylight saving cannot shift weekdays.
function leaveDays_(start, end) {
  function parse(value) {
    const date = new Date(value + 'T00:00:00Z');
    check_(/^\d{4}-\d{2}-\d{2}$/.test(value) && !isNaN(date) && date.toISOString().slice(0,10) === value,
      'INVALID_DATE', 'Expected a valid YYYY-MM-DD date.');
    return date;
  }
  const day = parse(start), last = parse(end);
  check_(day <= last && start.slice(0,4) === end.slice(0,4), 'INVALID_DATE', 'Choose an ordered range within one year.');
  let count = 0;
  for (; day <= last; day.setUTCDate(day.getUTCDate()+1)) {
    if (day.getUTCDay() % 6 !== 0) count++;
  }
  check_(count, 'INVALID_DATE', 'Select at least one weekday.');
  return count;
}