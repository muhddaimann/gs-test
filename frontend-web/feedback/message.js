let timer
export function message(text){
 const box=document.querySelector('#notice')
 box.textContent=text
 clearTimeout(timer)
 timer=setTimeout(()=>box.textContent='',4500)
}
