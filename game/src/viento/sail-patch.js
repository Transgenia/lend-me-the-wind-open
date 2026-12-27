// A short repair in the loft. Thread runs through alternating holes, and the
// embroidered patch stays on the sail for all remaining crossings.
export function stitchSail(parent,{back,done,play,still}){
 const add=(tag,label,root=parent)=>{
   const el=document.createElement(tag);el.textContent=label;root.append(el);return el
 }
 add('p','The wind slips out through a tear in our sail. Line up the needle with the glowing stitch.')
 const canvas=add('canvas','')
 canvas.width=840;canvas.height=374
 canvas.tabIndex=0;canvas.className='needlework'
 const c=canvas.getContext('2d')
 const message=add('p','');message.setAttribute('role','status')
 const row=add('div','');row.className='row stitch-keys'
 const actions=[['left','←'],['sew','Stitch · Space'],['right','→']]
 const holes=[0,2,1],active=['left','middle','right']
 let cursor=1,n=0,closed=false
 const point=k=>[205+213*k,k===1?126:222]
 function stitch(x,y,size,col){
   c.strokeStyle=col;c.lineWidth=7;c.beginPath();c.moveTo(x-size,y-size);c.lineTo(x+size,y+size);c.moveTo(x-size,y+size);c.lineTo(x+size,y-size);c.stroke()
 }
 function draw(){
   const g=c.createLinearGradient(0,0,640,330);g.addColorStop(0,'#392442');g.addColorStop(1,'#12485b')
   c.fillStyle=g;c.fillRect(0,0,840,374)
   c.lineJoin=c.lineCap='round'
   c.fillStyle='#ffe5a2';c.beginPath();c.moveTo(77,326);c.lineTo(167,43);c.lineTo(693,23);c.lineTo(765,309);c.closePath();c.fill()
   c.save();c.translate(421,180);c.rotate(-.038)
   c.fillStyle='#28797b';c.fillRect(-258,-87,516,186)
   c.strokeStyle='#fceac7';c.setLineDash([10,9]);c.lineWidth=3;c.strokeRect(-244,-73,488,157);c.restore()
   for(let j=0;j<3;j++){
      const [x,y]=point(j),sewn=holes.slice(0,n).includes(j)
      c.beginPath();c.arc(x,y,19,0,Math.PI*2);c.fillStyle=sewn?'#294759':j===holes[n]?'#ffb755':'#15374d';c.fill()
      if(sewn)stitch(x,y,16,'#ffeaad')
      if(j===holes[n]){
        c.beginPath();c.arc(x,y,34,0,Math.PI*2);c.strokeStyle='#ffe676';c.lineWidth=5;c.stroke()
      }
   }
   const [x,y]=point(cursor)
   c.beginPath();c.moveTo(x+19,y-34);c.quadraticCurveTo(x+178,y-65,686,48);c.strokeStyle='#b54338';c.lineWidth=4;c.stroke()
   c.beginPath();c.moveTo(x,y);c.lineTo(x+34,y-62);c.strokeStyle='#fbfbef';c.lineWidth=8;c.stroke()
   c.fillStyle='#ffbd58';c.beginPath();c.arc(x+35,y-62,8,0,Math.PI*2);c.fill()
   canvas.ariaLabel='Choose the '+active[holes[n]]+' stitch. Needle at '+active[cursor]+'.'
 }
 function act(key){
   if(closed)return
   if(key==='back'){back();return}
   if(key==='sew'){
      if(cursor!==holes[n]){message.textContent='Move the needle to the '+active[holes[n]]+' hole.';play('tick');return}
      n++;play('pencil')
      if(n===3){done();return}
   }else cursor=Math.max(0,Math.min(2,cursor+(key==='left'?-1:1)))
   draw();message.textContent=n+' / 3 stitched · Needle at '+active[cursor]+' · Aim for '+active[holes[n]]
 }
 for(const [key,text] of actions){
   const b=add('button',text,row);b.type='button';b.dataset.stitch=key;b.className=key==='sew'?'primary':'secondary'
   b.onclick=()=>act(key)
 }
 function key(e){
   const a=({ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',KeyE:'sew',Space:'sew',Enter:'sew',Escape:'back',KeyB:'back'})[e.code]
   if(!a||e.altKey||e.ctrlKey||e.metaKey)return
   if(a==='sew'&&e.target.tagName==='BUTTON'&&e.target!==document.getElementById('close'))return
   e.preventDefault();e.stopPropagation();if(!e.repeat)act(a)
 }
 canvas.onpointerdown=e=>{
    const rect=canvas.getBoundingClientRect();cursor=Math.max(0,Math.min(2,Math.round(((e.clientX-rect.left)/rect.width*840-205)/213)))
    act('sew')
 }
 parent.closest('dialog').addEventListener('keydown',key,true)
 message.textContent='0 / 3 stitched · Use ← → and Space. Start at the left hole.'
 draw()
 return {destroy(){closed=true;parent.closest('dialog')?.removeEventListener('keydown',key,true)}}
}
