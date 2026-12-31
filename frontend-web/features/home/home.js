import {esc,icon,link,apply} from '../../utils/ui.js'
import {balances} from '../leave/leave.js'
import {newsList} from '../newsflash/news.js'
export function home(data){
 const today=new Date(), hour=today.getHours()
 const greeting=hour<12?'morning':hour<18?'afternoon':'evening'
 const count=Number(data.pending_count)
 return `<div class="hero"><small>${today.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'})}</small>
 <h1>Good ${greeting}, ${esc(data.staff.full_name.split(' ')[0])}!</h1>${apply}</div>
 <div class="line heading"><h2>Overview</h2>${link('leave/history','Leave history')}</div>
 <div class="stats">${balances(data.balance)}<a href="#/pending" class="stat waiting"><div class="line"><span class="tile">${icon('Pending')}</span><strong>Pending items</strong>${icon('next')}</div><div class="value"><b>${count}</b> ${count===1?'item':'items'} pending</div><small>${count?'Review updates and requests':'You’re all caught up'}</small></a></div>
 <section><div class="line"><h2>Latest newsflash</h2>${link('newsflash')}</div>${newsList(data.newsflash)}</section>`
}
