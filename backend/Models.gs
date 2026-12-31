// Request-local snapshots: read each required tab once; expose only known columns.
function database_(properties) {
  const id = properties.getProperty('SPREADSHEET_ID');
  check_(id, 'CONFIG_ERROR', 'Set SPREADSHEET_ID in Script Properties.');
  const book = SpreadsheetApp.openById(id);
  const zone = book.getSpreadsheetTimeZone();
  const cache = {};
  function table(name) {
    if (cache[name]) return cache[name];
    const sheet = book.getSheetByName(name);
    check_(sheet, 'SCHEMA_ERROR', 'Missing tab: ' + name);
    const [headers, ...values] = sheet.getDataRange().getValues();
    const fields = SHEETS[name].split(' ');
    check_(fields.every(k => headers.includes(k) && headers.indexOf(k) === headers.lastIndexOf(k)),
      'SCHEMA_ERROR', 'Check headers in ' + name);
    const rows = [];
    values.forEach((cells, index) => {
      if (!cells[headers.indexOf('id')]) return;
      const row = {};
      Object.defineProperty(row, '_line', {value:index + 2});
      fields.forEach(k => {
        const v = cells[headers.indexOf(k)];
        row[k] = v instanceof Date ? timestamp_(v, zone, ['joining_date','start_date','end_date'].includes(k)) : v;
      });
      rows.push(row);
    });
    function create(record) {
      sheet.appendRow(headers.map(k => fields.includes(k) ? record[k] : ''));
      rows.push(record);
      return record;
    }
    function update(row, key, value) {
      sheet.getRange(row._line, headers.indexOf(key)+1).setValue(value);
      row[key] = value;
      return row;
    }
    return cache[name] = {rows, create, update};
  }
  return {table, now:timestamp_(new Date(), zone), properties};
}