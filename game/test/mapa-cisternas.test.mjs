import {test} from 'node:test'
import assert from 'node:assert/strict'
import {fresh,press,release,simulate,stepDial,playCall,calls} from '../src/viento/tide.js'
import {capacity,balanced,measure,undoPour,gaugeHint} from '../src/viento/cisterns.js'
const advance=(s,n=60)=>{while(n-->0)simulate(s,0)}
const tap=(s,i)=>{s.select=i;press(s);release(s)}
test('A and B alone never release the wheel, even if the old route is repeated',()=>{
 for(const frames of [0,1,5,30,60,130]){
   const s=fresh(2)
   for(let i=0;i<126;i++){
     tap(s,i%2);advance(s,frames)
     tap(s,3);assert.equal(s.wheel,0)
     assert.equal(balanced(s),false)
   }
 }
 for(const levels of [[3.1,2.95,2.95],[2.99,3.01,3]])assert.equal(balanced({levels}),false)
})
test('Every reachable level has a way back. The shortest solution uses all gates and makes five pours',()=>{
 const todo=[{levels:[9,0,0],path:''}],seen=new Set(),solutions=[]
 while(todo.length){
   const {levels,path}=todo.shift()
   if(seen.has(String(levels)))continue
   seen.add(String(levels))
   if(balanced({levels}))solutions.push(path)
   for(let k=0;k<3;k++){
      const s=fresh(2)
      s.levels=[...levels]
      const {from,to,amount}=measure(levels,k)
      tap(s,k)
      if(!amount){
        assert.equal(s.gate,-1);assert.ok(!s.history?.length);continue
      }
      assert.equal(s.gate,k)
      const expected=[...levels];expected[from]-=amount;expected[to]+=amount
      for(let f=0;f<62;f++){
         if(s.pour){tap(s,3);assert.equal(s.wheel,0);assert.equal(undoPour(s),false)}
         advance(s,1)
         assert.ok(Math.abs(s.levels.reduce((a,b)=>a+b)-9)<1e-10)
         assert.ok(s.levels.every((n,id)=>n>=0&&n<=capacity[id]))
      }
      assert.deepEqual(s.levels,expected)
      todo.push({levels:expected,path:path+'ABC'[k]})
      assert.equal(undoPour(s),true)
      assert.ok(s.pour.reverse);advance(s)
      assert.deepEqual(s.levels,levels);assert.equal(undoPour(s),false)
   }
 }
 assert.ok(seen.size>=15)
 assert.deepEqual(solutions,['ABACB'])
})
test('The return sluice and wheel are distinct selections on the keyboard',()=>{
 const s=fresh(2)
 stepDial(s,-1);assert.equal(s.select,3)
 stepDial(s,-1);assert.equal(s.select,2)
 assert.match(gaugeHint(s),/Right → Left/)
 tap(s,2);assert.equal(s.hint,'emptyJar')
 tap(s,0);advance(s,60);tap(s,0);assert.equal(s.hint,'fullJar')
})
test('The copper bell replays every call, never credits a note or spoils a partial answer',()=>{
 const s=fresh(1)
 assert.equal(playCall(s),false);s.tools=1
 for(const [i,pattern] of calls.entries()){
    s.phase=i;s.echo=1;s.events=[]
    assert.ok(playCall(s));assert.equal(playCall(s),false)
    advance(s,170)
    assert.deepEqual(s.events,pattern.map(k=>'bell'+k))
    assert.equal(s.phase,i);assert.equal(s.echo,1);assert.equal(s.done,false)
    assert.equal(s.demo,null)
 }
 assert.ok(playCall(s));tap(s,1);assert.equal(s.demo,null)
})
test('The blue fan rustles on the orange band but never earns a release',()=>{
 const s=fresh(0);s.tools=2
 press(s);advance(s,80);assert.deepEqual(s.events,['silk']);release(s);advance(s,150)
 assert.equal(s.phase,0);assert.equal(s.tries,1)
})
