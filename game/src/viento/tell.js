// Narration uses a single voice channel. A pause preserves the exact playback position.
export function narration(report,finished=()=>{},base=location.href){
 if(import.meta.env.MODE!=='site')return {active:false,current:'',duration:0,stop(){},tell(){},pause(){},resume(){}}
 const player=new Audio()
 player.preload='none';player.volume=.94
 let playlist=[],state='idle',suspended=false,seq=0,delay=0,current=''
 function notify(s){state=s;report(s,current)}
 function stop(){
   seq++;clearTimeout(delay);player.onended=player.onerror=null
   playlist=[];suspended=false;current=''
   player.pause();player.removeAttribute('src')
   notify('idle')
 }
 function step(){
   if(suspended)return
   current=playlist.shift()||''
   if(!current){notify('idle');finished();return}
   const n=++seq
   const key=current.slice(1)
   const url=current.startsWith('@')
      ?(import.meta.env.DEV?'/narration/'+key+'.mp3':__COURT_AUDIO__[key])
      :(import.meta.env.DEV?'/voces/':'./voces/')+'en-'+current+'.mp3?v=20261227'
   player.src=new URL(url,base).href
   notify('loading')
   player.onended=()=>{if(n===seq){current='';delay=setTimeout(step,135)}}
   player.onerror=()=>{if(n===seq)notify('error')}
   player.play().then(()=>{if(n===seq)notify('playing')},()=>{if(n===seq&&!suspended)notify('error')})
 }
 return {stop,tell(ids){stop();playlist=[...ids];if(playlist.length)step()},
   get active(){return state==='playing'||state==='loading'},
   get current(){return current},
   get duration(){return player.duration||0},
   pause(){if(current||playlist.length){suspended=true;clearTimeout(delay);player.pause()}},
   resume(){if(!suspended)return;suspended=false
     if(current){
        const n=seq
        player.play().then(()=>{if(n===seq)notify('playing')},()=>{if(n===seq&&!suspended)notify('error')})
     }else step()
   }}
}
export function cues(mode,i,choices,secret){
  if(mode==='resolve'&&i<4)return [i+'d0']
  if(mode==='after')return [i+(choices[i]?'f0':'e0')]
  if(mode==='bridge')return ['p0','p1','p2']
  if(mode==='promise')return ['canal','remindN']
  if(mode==='bench')return ['p3','p4',secret?'p6':'p5']
  if(mode==='end')return ['p7','p8','p9']
  return []
}
