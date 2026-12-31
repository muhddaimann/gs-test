import {esc,icon} from '../utils/ui.js'
import {DEMO} from '../services/api.js'
export function header(page,user){
 const brand = `<a class="brand" href="#/home"><svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true"><path fill="#11705c" d="M3 32V15Q3 3 15 3h18Q33 15 21 15h-6v6Q3 21 3 32"/><path fill="#76b788" d="M7 33q0-15 15-15h7q0 11-10 11h-4v4Z"/></svg>Faith</a>`
 const links=['Home','Newsflash','Leave','Pending','Profile'].map(name=>`<a href="#/${name.toLowerCase()}" ${name.toLowerCase()===page?'aria-current="page"':''}>${icon(name)}${name}</a>`).join('')
 return `<div class="wrap bar">${brand}${user?`<nav>${links}</nav>`:''}<div class="account">${DEMO?'<small title="Local sample data only">Demo</small>':''}${user?`<a class="avatar" aria-label="My profile" href="#/profile">${esc(user.full_name.split(' ').map(w=>w[0]).join('').slice(0,2))}</a>`:''}</div></div>`
}
