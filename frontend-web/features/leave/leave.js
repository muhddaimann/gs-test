import {esc,icon,date,apply} from '../../utils/ui.js'
export function balances(b){
 return ['annual','sick'].map(type=>{
 const {used,pending,available,entitlement}=b[type]
 const percent=entitlement?Math.min(100,Math.max(0,100*available/entitlement)):0
 return `<a href="#/leave/history" class="stat ${type}"><div class="line"><span class="tile">${icon(type)}</span><strong>${type==='annual'?'Annual':'Sick'} leave</strong>${icon('next')}</div>
 <div class="value"><b>${Number(available)}</b> / ${Number(entitlement)} days available</div><div class="track"><div style="width:${percent}%"></div></div><small>${Number(used)} used · ${Number(pending)} pending</small></a>`
 }).join('')
}
export function history(rows){
 return rows.map(r=>`<article class="row"><div><strong>${r.leave_type==='annual'?'Annual':'Sick'} leave · ${Number(r.total_days)} ${Number(r.total_days)===1?'day':'days'}</strong><small>${date(r.start_date)}${r.start_date!==r.end_date?' – '+date(r.end_date):''}</small><p>${esc(r.reason)}</p></div><div><small class="badge">${esc(r.status)}</small>${r.status==='pending'?`<button data-action="leave.cancel" data-id="${esc(r.id)}">Cancel</button>`:''}</div></article>`).join('')||'<p>No leave requests here.</p>'
}
export function leave(b,rows){
 return `<div class="line"><h1>Leave</h1>${apply}</div><h2>${esc(b.year)} balances</h2><div class="stats two">${balances(b)}</div><section><h2>Request history</h2>${history(rows)}</section>`
}
export const application = `<a class="more" href="#/leave">← Leave</a><section><h1>Apply for leave</h1><form id="leave">
<label>Leave type<select name="leave_type"><option value="annual">Annual leave</option><option value="sick">Sick leave</option></select></label>
<label>From<input type="date" required name="start_date"></label><label>To<input type="date" required name="end_date"></label>
<small>Weekdays only. Keep both dates in the same calendar year.</small>
<label>Reason<textarea required maxlength="1000" name="reason"></textarea></label><button class="primary">Submit request</button><output role="alert"></output></form></section>`
