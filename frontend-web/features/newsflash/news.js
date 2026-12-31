import {esc,icon,date} from '../../utils/ui.js'
export function newsList(items){
 return items.map(n=>`<a class="row" href="#/newsflash/${encodeURIComponent(n.id)}">
 <span class="tile ${n.acknowledgement_required?'sand':''}">${icon(n.acknowledgement_required?'doc':'Newsflash')}</span>
 <div><strong>${esc(n.title)}${n.status==='unread'?'<i aria-label="Unread"></i>':''}</strong><small>${date(n.published_date)}${n.acknowledgement_required&&!n.acknowledged_date?' · Please acknowledge':''}</small></div>${icon('next')}</a>`).join('')||'<p>No announcements here.</p>'
}
export function detail(n){
 return `<a class="more" href="#/newsflash">← Newsflash</a><section><small>${date(n.published_date)}</small><h1>${esc(n.title)}</h1><p class="copy">${esc(n.content)}</p>${n.acknowledgement_required?(n.acknowledged_date?'<strong>Acknowledged</strong>':`<button class="primary" data-action="newsflash.acknowledge" data-id="${esc(n.id)}">Acknowledge</button>`):''}</section>`
}
