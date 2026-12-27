import {coda} from './coda.js'

// This keepsake is drawn in memory and exported only on a deliberate click.
// The player's line is never used in a URL, file name, storage, HTML or telemetry.
export function postcard(panel,secret,en,first,mask,route=[]){
  const el=(tag,content='')=>{
    const n=document.createElement(tag);n.textContent=content;panel.append(n);return n
  }
  const pick=(es,english)=>en?english:es
  const label=el('label',pick('¿Dónde pondrías la flechita en tu calle?','Where would you put the little arrow on your street?'))
  label.htmlFor='detail'
  const input=el('input')
  input.id='detail';input.type='text';input.autocomplete='off';input.spellcheck=false;input.maxLength=60
  input.placeholder=pick('Aquí huele a pan.','Here you can smell bread.')
  const info=el('p',pick('Guarda un olor, un sonido o una luz. Omite nombres y direcciones. La frase se queda en tu dispositivo. Al cerrar esta postal se borra.','Remember a smell, a sound or a light. Leave out names and addresses. Your line stays on your device and clears when you close this card.'))
  info.id='local-only';input.setAttribute('aria-describedby',info.id)
  const canvas=el('canvas');canvas.width=1500;canvas.height=1260
  canvas.ariaLabel=pick('Postal ilustrada del puente a Tepic','Illustrated postcard of the bridge to Tepic')
  const context=canvas.getContext('2d')
  const map=document.createElement('canvas')
  coda(map)('end',2.3,secret,en,first,mask,route)
  const save=el('button',pick('Guardar postal · PNG','Save card · PNG'))
  save.className='primary';save.type='button'
  const paint=()=>{
    const c=context
    const line=input.value.trim()||input.placeholder
    const sky=c.createLinearGradient(0,0,1500,1260)
    sky.addColorStop(0,'#101820');sky.addColorStop(1,'#003c4d');c.fillStyle=sky;c.fillRect(0,0,1500,1260)
    c.textAlign='center'
    c.fillStyle='#fefeea'
    for(let j=0;j<203;j++){
      const x=(j*725.135)%1500,y=(j*73.81)%957
      c.globalAlpha=.46+.34*Math.sin(j)
      c.beginPath();c.arc(x,y,1+j%3,0,2*Math.PI);c.fill()
    }
    c.globalAlpha=1
    c.save();c.translate(750,509);c.rotate(-.041);c.shadowColor='#101820';c.shadowBlur=34;c.shadowOffsetY=9
    c.drawImage(map,-620,-430);c.restore()
    let size=67
    const face=()=>{c.font='italic '+size+'px Georgia,serif'}
    face()
    while(size>27&&c.measureText(line).width>1340){size--;face()}
    c.fillText(line,750,1059,1340)
    c.fillStyle='#ee7623';c.fillRect(684,1112,132,4)
    c.fillStyle='#fefeea';c.font='600 26px Inter, sans-serif'
    c.fillText('Transgenia   ·   Lend Me the Wind   ·   '+pick('El otro lado del mapa','The Other Side of the Map'),750,1188)
  }
  save.onclick=()=>canvas.toBlob(blob=>{
    if(!blob)return
    const a=document.createElement('a')
    a.href=URL.createObjectURL(blob);a.download='Transgenia-Lend-Me-the-Wind.png';a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),2000)
  },'image/png')
  input.oninput=paint;paint()
}
