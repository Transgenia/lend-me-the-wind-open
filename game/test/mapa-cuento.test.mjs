import {test} from 'node:test'
import assert from 'node:assert/strict'
import {bookLine,pages} from '../src/viento/chapters-wind.js'
import {kindness} from '../src/viento/tide.js'
import {inFocus} from '../src/viento/memory-cutouts.js'
const origin={first:1,wind:3,choices:[0,0,0,0],mode:'sail'}
function* orders(ids){
 if(!ids.length){yield [];return}
 for(const id of ids)for(const rest of orders(ids.filter(i=>i!==id)))yield [id,...rest]
}
test('The unfinished notebook reveals only completed places and keeps a single page per stop',()=>{
 assert.deepEqual(pages({...origin,done:[]}),[])
 const early=pages({...origin,done:[8,8,4,4]})
 assert.deepEqual(early.map(p=>p.id),['origin',8,'moons',4])
 assert.equal(early.flatMap(p=>p.keys).filter(k=>k==='page').length,1)
 assert.equal(early.flatMap(p=>p.keys).some(k=>['s7','s8','p9','lamp','extra'].includes(k)),false)
 const late=pages({...origin,done:[8,4,0,7,2,3,1],mode:'bench'})
 assert.equal(late.some(p=>p.id==='end'||p.id==='bridge'),false)
})
test('One origin, a hinge at the mirrors and a single homecoming across all orders, gifts and detours',()=>{
 let runs=0
 for(const sky of orders([0,1,2,3,4]))for(let mask=0;mask<16;mask++){
    const choices=Array.from({length:4},(_,k)=>(mask>>k)&1)
    const route=[8,...sky.slice(0,2),7,...sky.slice(2)]
    for(const lamp of kindness(choices).every(Boolean)?[true,false]:[false]){
       const done=lamp?[...route,5]:route
       const script=pages({...origin,done,choices,mode:'end'})
       assert.equal(script.length,lamp?14:13)
       assert.deepEqual(script.map(p=>p.id),['origin',8,'moons',...done.slice(1),6,'bridge','fan','end'])
       const lines=script.flatMap(p=>p.keys)
       assert.deepEqual(lines.slice(0,5),['@p1','@p2','@p3','@p4','@p5'])
       assert.equal(lines.filter(k=>k==='page').length,1)
       assert.equal(lines.filter(k=>k==='@e2').length,1)
       assert.equal(lines.filter(k=>k==='extra').length,lamp?1:0)
       assert.equal(lines.includes('p6'),lamp)
       assert.equal(lines.includes('p5'),!lamp)
       assert.ok(lines.indexOf('s8')>lines.indexOf('@w2'))
       assert.ok(lines.indexOf('6c1')<lines.indexOf('p0'))
       const thread=['rafters','footsteps','join','s0','promiseN','promiseL','canalRun','moonsN','worldFold','skyPieces','page','s7','passage','glassN','@joined','s8','pathsN','beyond','lastPort','homeN','6c1','p4','canal','remindN','@h1','@e1','@e2','reunion','lastBox','morning','p7']
       assert.deepEqual(lines.filter(k=>thread.includes(k)),thread)
       assert.equal(lines.includes('@handsLook'),false)
       assert.deepEqual(lines.slice(-3),['p7','p8','p9'])
       for(const id of lines)assert.ok(bookLine(id)?.trim(),id)
       for(let j=0;j<4;j++)assert.ok(lines.includes(j+(choices[j]?'f0':'e0')))
       runs++
    }
 }
 assert.equal(runs,3000)
})
test('Skipping the courtyard never invents a gift. Visiting Kites late never erases earlier marks',()=>{
 const record=pages({...origin,first:0,wind:0,done:[4,1,7,2,3,0],mode:'end'})
 assert.equal(record.length,10)
 assert.equal(record.some(page=>page.id==='origin'||page.id===8),false)
 assert.doesNotMatch(record.flatMap(p=>p.keys).map(bookLine).join(' '),/still blank|nothing on the map/i)
 assert.match(bookLine('0c0'),/roof/)
 assert.match(bookLine('p0'),/new street/)
 assert.match(bookLine('p7'),/sky/)
})
test('A single gift and both possible orders are audible in the story',()=>{
 for(const [first,wind,keys] of [[1,1,['@mill']],[2,2,['@baker']],[1,3,['@mill','@both']],[2,3,['@baker','@both']]]){
   const p=pages({...origin,done:[8],first,wind})[1]
   assert.deepEqual(p.keys,['@t1','@roofIntro','rafters',...keys,'footsteps','join','s0','promiseN','promiseL'])
 }
})
test('The camera returns to the full stage after the brief close-up',()=>{
 assert.equal(inFocus(0),0);assert.equal(inFocus(.5),1);assert.equal(inFocus(1),0)
 for(let n=0;n<201;n++)assert.ok(inFocus(n/200)>=0&&inFocus(n/200)<=1)
})
