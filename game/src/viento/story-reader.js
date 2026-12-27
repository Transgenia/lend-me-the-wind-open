import {bookLine} from './chapters-wind.js'
import {paintPage} from './ink.js'
import {narration} from './tell.js'

// On the back of the journal. No scene change and no simulation ticks.
// Read a page, or play the unlocked pages in the order in which they happened.
export function storyReader(parent,pages,first,still,listen,back,options={}){
 const put=(p,tag,text='',cls='')=>{
   const e=document.createElement(tag);e.textContent=text
   if(cls)e.className=cls
   if(tag==='button')e.type='button'
   p.append(e);return e
 }
 const root=put(parent,'section','','story-book')
 const nav=put(root,'div','','turn-page')
 const prev=put(nav,'button','←');prev.id='prevPage';prev.ariaLabel='Previous page'
 const index=put(nav,'select');index.id='storyIndex';index.ariaLabel='Chapters in my story'
 for(const [n,page] of pages.entries())put(index,'option',(n+1)+' / '+pages.length+' · '+page.place).value=String(n)
 const next=put(nav,'button','→');next.id='nextPage';next.ariaLabel='Next page'
 const illustration=put(root,'canvas')
 illustration.width=1200;illustration.height=456
 illustration.setAttribute('aria-hidden','true')
 const brush=illustration.getContext('2d')
 const heading=put(root,'h2');heading.id='pageTitle'
 const prose=put(root,'div','','prose');prose.tabIndex=0;prose.setAttribute('role','region');prose.setAttribute('aria-labelledby','pageTitle')
 const bar=put(root,'div','','read-bar')
 const play=put(bar,'button','Listen from here','primary')
 play.id='readStory'
 if(import.meta.env.MODE!=='site')play.hidden=true
 const journal=put(bar,'button',options.close||'Back to the map','secondary')
 journal.id='closeBook';journal.onclick=back
 const status=put(root,'small');status.setAttribute('role','status')
 let n=0,lines=[],reading=false,alive=true,animation=0,flip=0,progress=-1
 function clear(){
    clearTimeout(flip);progress=-1
    for(const el of lines)el.classList.remove('spoken')
 }
 const voice=narration((state,id)=>{
   if(!alive)return
   if(state==='playing'){
     const active=pages[n].keys.indexOf(id)
     lines.forEach((el,j)=>el.classList.toggle('spoken',j===active))
     progress=active
     if(active>=0){
        const line=lines[active],bounds=line.getBoundingClientRect()
        const panel=prose.scrollHeight>prose.clientHeight?prose:parent.closest('dialog')
        const view=panel.getBoundingClientRect()
        if(bounds.top<view.top||bounds.bottom>view.bottom-5)panel.scrollTop+=bounds.top-view.top-(view.height-bounds.height)*.5
     }
   }
   if(state==='error'){
     reading=false;clear();play.textContent='Try again'
     status.textContent='The recording stopped. You can keep reading.'
   }
 },()=>{
    if(!alive||!reading)return
    if(n===pages.length-1){pause();status.textContent='The last page.';return}
    flip=setTimeout(()=>{if(alive&&reading)open(n+1)},530)
 },options.base)
 const draw=t=>paintPage(brush,pages[n],first,t)
 function open(page){
   if(!alive||page<0||page>=pages.length)return
   clear();voice.stop();n=page
   const part=pages[n]
   root.dataset.page=String(part.id);index.selectedIndex=n
   prev.disabled=n===0;next.disabled=n===pages.length-1
   heading.textContent=part.title
   prose.replaceChildren()
   lines=part.keys.map(k=>put(prose,'p',bookLine(k)))
   draw(0);parent.closest('dialog').scrollTop=0;prose.scrollTop=0
   status.textContent=''
   if(reading)voice.tell(part.keys)
 }
 function pause(){
   reading=false;clearTimeout(flip);voice.pause();play.textContent='Listen from here'
   if(voice.active)play.textContent='Resume'
   else clear()
 }
 play.onclick=()=>{
    if(reading){pause();return}
    listen();reading=true
    play.textContent='Pause reading';status.textContent=''
    if(voice.active)voice.resume()
    else voice.tell(pages[n].keys)
 }
 prev.onclick=()=>open(n-1)
 next.onclick=()=>open(n+1)
 index.onchange=()=>open(index.selectedIndex)
 const turn=e=>{
    if(e.target===index||e.altKey||e.metaKey||e.ctrlKey)return
    if(e.code==='ArrowLeft'||e.code==='ArrowRight'){
       e.preventDefault();open(n+(e.code==='ArrowLeft'?-1:1))
    }
 }
 const hidden=()=>{if(document.hidden&&reading)pause()}
 const origin=performance.now()
 let last=0
 const animate=time=>{
   if(!alive||!root.isConnected)return
   if(time-last>=65){draw((time-origin)*.001);last=time}
   animation=requestAnimationFrame(animate)
 }
 window.addEventListener('keydown',turn)
 document.addEventListener('visibilitychange',hidden)
 open(0)
 if(!still)animation=requestAnimationFrame(animate)
 return {destroy(){
    alive=false;clearTimeout(flip);cancelAnimationFrame(animation);voice.stop()
    document.removeEventListener('visibilitychange',hidden);window.removeEventListener('keydown',turn)
 }}
}
