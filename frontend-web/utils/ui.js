export const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`)
export const date = value => new Date(value.slice(0,10)+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})
const paths = {
 Home:'M3 10 12 3l9 7v11h-6v-7H9v7H3Z',
 Newsflash:'M4 16h2l3 5h3l-2-5 10 3V4L7 8H3v8h1M7 8v8h3',
 Leave:'M3 5h18v16H3zM3 10h18M8 3v4m8-4v4M8 15l3 3 5-5',
 Pending:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
 Profile:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2',
 annual:'M2 12a10 9 0 0 1 20 0H2M12 3V1m0 11v7a2 2 0 0 1-4 0M7 12q5-18 10 0',
 sick:'M9 4V2h6v2M3 6h18v15H3zM12 10v7m-3.5-3.5h7',
 plus:'M5 12h14M12 5v14',next:'M9 6l6 6-6 6',arrow:'M4 12h16m-6-6 6 6-6 6',
 doc:'M5 3h10l4 4v14H5zM9 12h6m-6 4h4M14 3v5h5',
 bell:'M4 18h16l-2-4V9a6 6 0 0 0-12 0v5zM10 21h4'
}
export const icon = key => `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[key]}"/></svg>`
export const link = (route,text='View all')=>`<a class="more" href="#/${route}">${text} ${icon('arrow')}</a>`
export const apply = `<a class="primary" href="#/leave/apply">${icon('plus')} Apply for leave</a>`
