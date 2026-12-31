import {api,signedIn} from '../services/api.js'
import {header} from '../components/header.js'
import {login} from '../features/auth/login.js'
import {message} from '../feedback/message.js'
import {esc} from '../utils/ui.js'
import {view} from './router.js'
const main=document.querySelector('main'), topbar=document.querySelector('header')
let revision=0, user
function go(path){
 if(location.hash==='#/'+path)render()
 else location.hash='/'+path
}
async function render(){
 const current=++revision
 const [page,id]=location.hash.slice(2).split('/')
 if(!signedIn() && page!=='login')return go('login')
 if(signedIn() && (!page||page==='login'))return go('home')
 main.innerHTML='<p role="status">Loading…</p>'
 try{
  if(!signedIn())user=null
  else if(!user){
   const result=await api('auth.session')
   if(current!==revision)return
   user=result.staff
  }
  topbar.innerHTML=header(page,user)
  const html=user?await view(page,decodeURIComponent(id||''),user):login
  if(current!==revision)return
  main.innerHTML=html
  document.title=`Faith · ${page[0].toUpperCase()+page.slice(1)}`
  main.focus({preventScroll:true});scrollTo(0,0)
 }catch(error){
  if(current!==revision)return
  if(!signedIn())return go('login')
  main.innerHTML=`<section role="alert"><p>${esc(error.message)}</p><button id="retry">Retry</button></section>`
  main.querySelector('#retry').onclick=render
 }
}
main.onsubmit=async e=>{
 e.preventDefault()
 const form=e.target, button=form.querySelector('button'), output=form.querySelector('output')
 if(button.disabled)return
 const signing=form.id==='login'
 button.disabled=true;output.textContent='Please wait…'
 try{
  const data=Object.fromEntries(new FormData(form))
  if(signing){user=(await api('auth.login',data)).staff;go('home')}
  else{await api('leave.apply',data);message('Request submitted');go('leave/history')}
 }catch(error){
  if(!signing&&!signedIn())go('login')
  output.textContent=error.message;button.disabled=false
 }
}
main.onclick=async e=>{
 const button=e.target.closest('[data-action]')
 if(!button||button.disabled)return
 const {action,id}=button.dataset
 if(action==='leave.cancel'&&!confirm('Cancel this leave request?'))return
 button.disabled=true
 try{
  await api(action,{id})
  if(action==='auth.logout'){user=null;go('login');return}
  message(action==='leave.cancel'?'Request cancelled':'Announcement acknowledged')
  if(button.isConnected)render()
 }catch(error){
  if(!signedIn())go('login')
  button.disabled=false;message(error.message)
 }
}
window.onhashchange=render
render()
