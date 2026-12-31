import {esc,date} from '../../utils/ui.js'
export function profile(user){
 const fields={'Staff ID':user.id,Username:user.username,Department:user.department,Designation:user.designation,Email:user.email,Phone:user.phone,'Joined':date(user.joining_date)}
 return `<section><h1>${esc(user.full_name)}</h1><dl>${Object.entries(fields).map(([k,v])=>`<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl><button data-action="auth.logout">Sign out</button></section>`
}
