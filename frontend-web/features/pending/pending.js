import {newsList} from '../newsflash/news.js'
import {history} from '../leave/leave.js'
export const pending = items=>`<h1>Pending</h1><section><h2>To acknowledge</h2>${newsList(items.newsflash)}</section><section><h2>Awaiting approval</h2>${history(items.leave)}</section>`
