// Set SPREADSHEET_ID in Project Settings > Script Properties. Fictional data only.
const SESSION_MS = 7 * 86400000;
const LEAVE_TYPES = ['annual', 'sick'];
const RESERVED_STATUSES = ['pending', 'approved'];
const SHEETS = {
  staff: 'id username password full_name email phone department_id designation joining_date',
  department: 'id name annual_leave sick_leave',
  newsflash: 'id title content published_date acknowledgement_required',
  newsflash_read: 'id staff_id newsflash_id read_date acknowledged_date',
  leave_application: 'id staff_id leave_type start_date end_date total_days reason status'
};