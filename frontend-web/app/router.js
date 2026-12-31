import {api} from '../services/api.js'
import {profile} from '../features/profile/profile.js'
import {home} from '../features/home/home.js'
import {leave,history,application} from '../features/leave/leave.js'
import {newsList,detail} from '../features/newsflash/news.js'
import {pending} from '../features/pending/pending.js'
import {apply} from '../utils/ui.js'
export async function view(page,id,user){
 switch(page){
 case 'profile':return profile(user)
 case 'home':return home(await api('home.get'))
 case 'pending':return pending(await api('pending.get'))
 case 'leave':
   if(id==='apply')return application
   if(id==='history')return `<div class="line"><h1>Leave history</h1>${apply}</div><section>${history(await api('leave.history'))}</section>`
   return leave(...await Promise.all([api('leave.balance'),api('leave.history')]))
 case 'newsflash':{
   if(!id)return `<h1>Newsflash</h1><section>${newsList(await api('newsflash.list'))}</section>`
   const entry=await api('newsflash.detail',{id})
   if(!entry.read_date)await api('newsflash.read',{id})
   return detail(entry)
 }
 default:return '<h1>Page not found</h1><a href="#/home">Go home</a>'
 }
}
