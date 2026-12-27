import roof from '../clips.json' with {type:'json'}
import lines from './lines.json' with {type:'json'}
import {gifts} from '../first-gust.js'
import {closing} from './reel.js'

// The notebook follows completed events. Walking into a world, trying a
// different wind in the journal or coming back for a ribbon cannot add a page.
export const bookLine=key=>key.startsWith('@')?roof[key.slice(1)].text:lines[key]
export const lastChapter=({done,mode})=>mode==='end'&&[0,1,2,3,4].every(i=>done.includes(i))
const titles=['A scrap of blue','Two little dots','Six o’clock','On tiptoe','Where we meet','A seat for two','One last mark','Somebody was awake','One gust, two neighbors']
const places=['Kites','Bells','Cisterns','Memories','Jacarandas','The Six O’Clock Lamp','The old house','Ventanas','Tejados']
export function pages({done,choices,first,wind,mode}){
 const order=[...new Set(done)].filter(i=>i!==6)
 const journal=[],hidden=order.includes(5)
 const add=(id,place,title,keys)=>journal.push({id,place,title,keys})
 if(order.includes(8)){
   add('origin','Prologue · Tepic','How do you pack the sky?',['@p1','@p2','@p3','@p4','@p5'])
 }
 let pencil=true
 for(const i of order){
    const keys=[]
    if(i===8){
      const hand=gifts(first,wind)
      keys.push('@t1','@roofIntro','rafters')
      if(hand.length)keys.push(hand[0]===1?'@mill':'@baker')
      if(hand.length===2)keys.push('@both')
      keys.push('footsteps','join','s0','promiseN','promiseL')
    }else if(i===7){
      keys.push('s7','passage','@w1','@glass','glassN','@joined','@w2','s8','pathsN','beyond')
    }else{
      if(pencil){keys.push('page');pencil=false}
      if(i===5)keys.push('5gate','5evening','r5','5a0','5b0')
      else keys.push(i+'a0',i+'b0')
      if(i===0||i===2||i===4)keys.push(i+'b1')
      if(i===4)keys.push('4b2')
      keys.push(...closing(i,hidden))
      if(i<4&&choices[i]!==undefined){
         // Fold the actual action into the account. A question expecting
         // player input has no place in a story that has already happened.
         if(i===1||i===2||i===3)keys.push(i+'d0')
         keys.push(i+(choices[i]?'f0':'e0'))
      }
    }
    add(i,places[i],titles[i],keys)
    if(i===8)add('moons','The canal','Five little moons',['canalRun','moonsN','worldFold','skyPieces'])
 }
 if(lastChapter({done,mode})){
    add(6,'The old house','One last mark',['lastPort','homeN','6a0','6b0','6b1','6b2',...closing(6,hidden)])
    add('bridge','A corner of Tepic','The little arrow',['p0','p1','p2','p3','p4',hidden?'p6':'p5'])
    add('fan','The canal','His turn',['canal','remindN','@h1','@e1','@e2','reunion'])
    add('end','Epilogue · Home','Two little taps',['lastBox','morning','p7','p8','p9'])
 }
 return journal
}
