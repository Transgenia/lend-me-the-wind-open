// The courtyard owns the launch, optional side alleys and the farewell.
// The sky keeps its chart, discoveries and the player's choices while ashore.
const el=id=>document.getElementById(id)
// A standalone map has no parent to receive wind-home. Bring only the
// player's settings to the opening. The one-shot replay flags are consumed
// there before a fresh boat can be prepared, even on a pier shortcut.
export function courtyardURL(href,settings,standalone=false){
 const next=new URL(href),q=next.searchParams
 q.delete('pier')
 if(settings.paper)q.set('view','paper')
 else if(settings.sideView)q.set('camera','2.5')
 else if(q.get('camera')==='2.5')q.delete('camera')
 if(!settings.speechOn)q.set('voz','off')
 else if(q.get('voz')==='off')q.delete('voz')
 if(standalone){
    q.delete('aboard')
    q.set('replay','courtyard')
    q.set('replayCalm',Number(settings.calm))
    q.set('replayStill',Number(settings.still))
    q.set('replayMuted',Number(settings.muted))
    q.set('replayAmbience',settings.ambienceLevel)
 }else if(q.get('replay')==='courtyard'){
    for(const key of ['replay','replayCalm','replayStill','replayMuted','replayAmbience'])q.delete(key)
 }
 return next
}
export function openingReplay(q){
 if(q.get('replay')!=='courtyard')return null
 return {paper:q.get('view')==='paper',sideView:q.get('camera')==='2.5',speechOn:q.get('voz')!=='off',
   calm:q.get('replayCalm')==='1',still:q.get('replayStill')==='1',muted:q.get('replayMuted')==='1',
   ambienceLevel:Number(q.get('replayAmbience')??.13)}
}
export function continuation({read,park,resume,land}){
 const bridge=document.createElement('iframe')
 bridge.id='voyage';bridge.title='Lend Me the Wind · The open sky'
 bridge.allow='autoplay';bridge.hidden=true
 let active=false,loaded=false,boarding=false,posted=false,quick=false,moored=false
 let section='',waiting='',deadline,ticket=0,skyFinished=false,returning=false
 const message=(type,data={})=>bridge.contentWindow?.postMessage({type,...data},location.origin)
 function prepare(){
   if(bridge.isConnected)return
   const {paper}=read()
   const url=new URL(import.meta.env.DEV?'./mapa.html':'./mapa/',location.href)
   if(paper)url.searchParams.set('view','paper')
   const q=new URLSearchParams(location.search)
   if(q.get('gpu')==='off'||q.get('view')==='webgl')url.searchParams.set('gpu','off')
   if(q.get('gpu')==='on'&&q.get('view')!=='webgl')url.searchParams.set('gpu','on')
   if(['native','light'].includes(q.get('quality')))url.searchParams.set('quality',q.get('quality'))
   if(q.get('camera')==='2.5')url.searchParams.set('camera','2.5')
   if(q.get('pier')==='jacarandas')url.searchParams.set('pier','jacarandas')
   if(q.get('voz')==='off')url.searchParams.set('voz','off')
   if(q.get('controls')==='explore')url.searchParams.set('controls','explore')
   url.searchParams.set('aboard','1')
   bridge.src=url.href
   document.body.appendChild(bridge)
 }
 function board(){
   if(!loaded||!boarding||posted)return
   posted=true
   message(moored?'wind-rejoin':'wind-embark',{...read(),quick,section})
 }
 function departure(next,bookmark=false){
   if(boarding||active)return
   // A bookmark retains the chosen start, even after a detour on foot.
   const restoring=moored&&waiting==='bookmark'
   if(!restoring)quick=bookmark
   section=restoring?'resume':next
   boarding=true;ticket++;prepare()
   el('transfer').hidden=false
   deadline=setTimeout(()=>{
     if(!boarding)return
     boarding=false;posted=false;loaded=false;moored=false
     bridge.remove();el('transfer').hidden=true
     el('embark').textContent='Try again';el('pier').textContent='Try the pier again'
   },30000)
   board()
 }
 function reset(){
    clearTimeout(deadline);ticket++
    if(bridge.isConnected){bridge.hidden=true;bridge.remove()}
    active=loaded=boarding=posted=quick=moored=skyFinished=returning=false
    section=waiting=''
    document.body.classList.remove('at-sea')
    el('pier').textContent='Start at the pier'
    el('transfer').hidden=true
 }
 addEventListener('message',async event=>{
   if(event.origin!==location.origin||event.source!==bridge.contentWindow||!event.data)return
   const {type,scene}=event.data
   if(type==='wind-ready'){loaded=true;board();return}
   if(type==='wind-onboard'&&posted&&!active){
     clearTimeout(deadline)
     active=true;boarding=false;moored=false;waiting='';park()
     bridge.hidden=false;el('transfer').hidden=true
     document.body.classList.add('at-sea')
     bridge.focus();message('wind-cast-off',{section});return
   }
   if(type==='wind-scene'&&active&&!returning&&['alley','hands','sky'].includes(scene)){
     const request=ticket
     returning=true
     try{await land(scene,event.data)}
     catch{
       if(request===ticket)message('wind-retry')
       return
     }finally{returning=false}
     if(request!==ticket)return
     active=false;posted=false;moored=true;waiting=scene
     bridge.hidden=true;document.body.classList.remove('at-sea')
     resume(false,false,event.data.muted,event.data.sideView)
   }else if(type==='wind-home'&&active){
     active=false;posted=false;moored=true;waiting='bookmark'
     bridge.hidden=true;document.body.classList.remove('at-sea')
     if(event.data.restart)bridge.remove()
     else el('pier').textContent='Resume sailing'
     resume(quick,event.data.restart,event.data.muted,event.data.sideView,true,event.data.speechOn,
       event.data.restart&&event.data.replay?event.data:null)
   }
 })
 el('pier').onclick=()=>departure('first',true)
 el('embark').onclick=()=>departure('last')
 return {get active(){return active},get pending(){return boarding},
   reset,camera(){if(active)message('wind-camera')},

   advance(previous,s){
     if(active||boarding)return
     if(s.phase==='sail'&&s.travel>=.205&&!moored){
       departure('courtyard')
     }else if(waiting==='alley'&&['roofs','windows'].includes(s.phase)){
       departure('returnStreet')
     }else if(previous!=='end'&&s.phase==='end'){
       departure(skyFinished?'reprise':'last');skyFinished=true
     }
   },
   update(s){
     if(!active&&!boarding&&!bridge.isConnected&&['sail','hold'].includes(s.phase))prepare()
   }
 }
}
