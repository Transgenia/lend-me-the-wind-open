import test from 'node:test'
import assert from 'node:assert/strict'
import {skyBook,signatures} from '../src/viento/pencilled-sky.js'

// Record the actual strokes submitted by skyBook. A new night gradient
// starts a frame. No browser, renderer, game save or real timer is involved.
function canvas(){
  const stack=[]
  let path=[]
  return {
    globalAlpha:1,frames:0,
    createLinearGradient(){
      assert.equal(stack.length,0)
      this.frames++;this.labels=[];this.lines=[];this.rotations=[]
      return {addColorStop(){}}
    },
    save(){stack.push([this.globalAlpha,this.strokeStyle])},
    restore(){[this.globalAlpha,this.strokeStyle]=stack.pop()},
    beginPath(){path=[]},closePath(){},moveTo(x,y){path.push([x,y])},
    lineTo(x,y){path.push([x,y])},translate(){},scale(){},fill(){},fillRect(){},
    arc(x,y,r){assert.ok(Number.isFinite(x+y+r)&&r>=0)},
    stroke(){
      if(signatures.some(s=>s.color===this.strokeStyle))this.lines.push(path)
    },
    fillText(label){this.labels.push(label)},
    rotate(value){this.rotations.push(value)}
  }
}

function notebook(t,options={}){
  const frames=new Map(),ctx=canvas(),awards=[]
  let seq=0,returned=0
  const replace=(key,value)=>{
    const descriptor=Object.getOwnPropertyDescriptor(globalThis,key)
    globalThis[key]=value
    t.after(()=>{
      if(descriptor)Object.defineProperty(globalThis,key,descriptor)
      else delete globalThis[key]
    })
  }
  class Element{
    constructor(tag){
      this.tag=tag;this.children=[];this.dataset={};this.attributes={};this.textContent=''
    }
    append(x){this.children.push(x)}
    prepend(x){this.children=[x,...this.children.filter(child=>child!==x)]}
    getContext(){return ctx}
    setAttribute(key,value){this.attributes[key]=value}
    click(){if(!this.disabled)this.onclick()}
    all(){return [this,...this.children.flatMap(child=>child.all())]}
  }
  replace('document',{createElement:tag=>new Element(tag)})
  replace('requestAnimationFrame',fn=>{frames.set(++seq,fn);return seq})
  replace('cancelAnimationFrame',key=>frames.delete(key))
  const root=new Element('root')
  const page=skyBook(root,{
    worlds:Object.freeze([8,7,2,3]),traced:0,still:false,first:0,wind:0,aboard:false,
    complete:(mask,fresh)=>awards.push([mask,fresh]),back:()=>returned++,...options
  })
  const byId=id=>root.all().find(x=>x.id===id)
  return {
    page,ctx,frames,awards,root,byId,panel:root.children[0],
    signs:root.all().filter(x=>x.dataset.skySign!==undefined),
    word:root.all().find(x=>x.attributes['aria-live']==='polite'),
    reset:()=>byId('resetSky'),returns:()=>returned,
    text:()=>root.all().map(x=>x.textContent).join(' '),
    tick(ms){
      const pending=[...frames.values()]
      frames.clear()
      pending.forEach(draw=>draw(ms))
    }
  }
}

test('The pencil has a clue but cannot unlock unvisited skies or replay an incomplete page',t=>{
  const book=notebook(t,{worlds:Object.freeze([8,8,0])})
  assert.ok(book.text().includes('Tibo'))
  assert.equal(book.reset(),undefined)
  assert.deepEqual(book.signs.map(b=>b.disabled),[false,true,true,true])
  for(const b of book.signs){b.click();b.onclick()}
  assert.deepEqual(book.awards,[[1,true]])
  assert.equal(book.word.textContent,'A circle of sunlight rested on the roof tiles.')
  assert.equal(book.reset(),undefined)
  assert.ok(!book.text().includes('Codex was here'))
  book.page.destroy()
  assert.equal(book.frames.size,0)
})

test('All four earned signatures reveal a single deliberate, accessible reset and the dedication',t=>{
  const book=notebook(t)
  for(const i of [3,0,2,0]){
    book.signs[i].click()
    assert.equal(book.reset(),undefined)
  }
  book.signs[1].click()
  const button=book.reset(),help=book.byId(button.attributes['aria-describedby'])
  assert.deepEqual(book.awards,[[8,true],[9,true],[13,true],[15,true]])
  assert.equal(button.tag,'button')
  assert.equal(button.type,'button')
  assert.equal(button.textContent,'Reset the sky with Tibo')
  assert.ok(help.textContent.includes('route, journal and progress stay the same'))
  assert.ok(book.text().includes('Sol, Luna, Terra, Astra and Tibo'))
  assert.ok(book.text().includes('together in ChatGPT'))
  assert.ok(book.text().includes('Made by Transgenia with OpenAI models. A little starlight for Astra in ChatGPT.'))
  assert.ok(!book.text().includes('Codex was here'))
  assert.equal(book.panel.dataset.skyReplay,undefined)
  for(const b of book.signs)b.click()
  assert.equal(book.root.all().filter(x=>x.id==='resetSky').length,1)
  assert.equal(book.awards.length,4)
  assert.equal(book.returns(),0)
  book.page.destroy()
})

test('A reopened page rests until asked, then Tibo redraws exactly the four original paths in order',t=>{
  const book=notebook(t,{traced:15})
  const paths=signatures.map(s=>s.path)
  assert.deepEqual(book.ctx.lines,paths)
  assert.equal(book.frames.size,0)
  assert.deepEqual(book.ctx.labels,['Sol','Luna','Terra','Astra'])
  book.reset().click()
  assert.equal(book.panel.dataset.skyReplay,'playing')
  assert.ok(book.word.textContent.includes('Tibo winked'))
  assert.ok(book.word.textContent.includes('Codex was here. I got the stars to line up. Lía knew where the bread was.'))
  for(let k=0;k<=4;k++){
    book.tick(9100+k*800)
    assert.equal(book.ctx.lines.length,4)
    for(const [i,path] of paths.entries()){
      const line=book.ctx.lines[i]
      if(i<k)assert.deepEqual(line,path)
      else assert.ok(line.every(([x,y])=>x===path[0][0]&&y===path[0][1]))
    }
    assert.equal(book.ctx.labels.includes('Tibo'),k===4)
  }
  assert.equal(book.frames.size,0)
  assert.equal(book.panel.dataset.skyReplay,'complete')
  assert.deepEqual(book.awards,[])
  assert.equal(book.returns(),0)
  book.root.all().find(b=>b.textContent==='Back to the map').click()
  assert.equal(book.returns(),1)
})

test('Reduced motion shows Tibo immediately and retains the baker’s first breeze when Sol is reopened',t=>{
  const book=notebook(t,{traced:15,still:true,first:2,wind:3,aboard:true})
  book.reset().click()
  assert.equal(book.frames.size,0)
  assert.equal(book.panel.dataset.skyReplay,'complete')
  assert.deepEqual(book.ctx.labels,['Sol','Luna','Terra','Astra','Tibo'])
  assert.deepEqual(book.ctx.lines,signatures.map(s=>s.path))
  book.signs[0].click()
  assert.equal(book.word.textContent,'The bread cooled first. Then the mill began to turn.')
  assert.equal(book.signs[0].attributes['aria-pressed'],'true')
  assert.equal(book.panel.dataset.skyReplay,undefined)
  assert.ok(!book.ctx.labels.includes('Tibo'))
  assert.equal(book.frames.size,0)
  assert.deepEqual(book.awards,[])
})

test('A second tap restarts one replay, selecting a signature interrupts it and closing stops it',t=>{
  const book=notebook(t,{traced:15})
  book.reset().click();book.tick(1);book.tick(1201)
  const firstStroke=book.ctx.lines[0]
  assert.deepEqual(firstStroke,signatures[0].path)
  for(let k=0;k<4;k++)book.reset().click()
  assert.equal(book.frames.size,1)
  assert.notDeepEqual(book.ctx.lines[0],firstStroke)
  book.tick(1401);book.tick(1660)
  book.signs[2].click()
  assert.equal(book.frames.size,1)
  assert.equal(book.word.textContent,signatures[2].memory)
  assert.equal(book.ctx.rotations.length,0)
  book.tick(1990);book.tick(4000)
  assert.equal(book.frames.size,0)
  assert.deepEqual(book.ctx.lines,signatures.map(s=>s.path))
  book.reset().click()
  const stale=[...book.frames.values()][0],last=book.ctx.frames
  book.page.destroy()
  stale(7000);book.reset().click();book.signs[3].click()
  assert.equal(book.ctx.frames,last)
  assert.equal(book.frames.size,0)
  assert.deepEqual(book.awards,[])
})
