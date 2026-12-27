// The courtyard drawing always uses six vertices. A full journey adds
// lights along the existing folds, so its outline never changes.
export const BOAT=[[-1,.025],[-.54,-.45],[.54,-.45],[1,.025],[0,-.19],[0,.58]]
export const LINKS=[[0,1],[1,2],[2,3],[3,4],[4,0],[1,5],[5,2],[5,4]]
export const DEPTH=[-.06,-.57,.39,.13,-.43,.58]
export const plainBoat={points:BOAT,links:LINKS,depth:DEPTH}
export const starNotes=[
 ['Kites','The blue kite listens to the string. Too loose, it drops. Too tight, it breaks.'],
 ['Bells','The first call was two low notes. The far bell always waited for us to finish.'],
 ['Cisterns','The smallest cistern measures exactly what each one needs. Three litres.'],
 ['Memories','The clock in our kitchen stayed at six, even when its shadow moved.'],
 ['Jacarandas','A petal feels the breeze twice. Once on the branch, once on the river.'],
 ['The Six O’Clock Lamp','A turn of the little stool was enough to find another sunset.'],
 ['Home','We took a piece of the wall with us. Two pencil marks on a folded map.'],
 ['Ventanas','One mirror lit half the harbour. The other caught the rest of the dawn.'],
 ['Tejados','One gust was enough for the bakery and the mill. The order was ours to choose.']
]
export function foldSky(route){
 if(!Array.isArray(route))return null
 const worlds=[...new Set(route)].filter(i=>Number.isInteger(i)&&i>=0&&i<=8&&i!==6)
 if(worlds.length<5)return null
 const points=BOAT.map(p=>p.slice()),links=LINKS.map(p=>p.slice()),depth=DEPTH.slice()
 function split(a,b,at,z){
   const edge=links.findIndex(([x,y])=>x===a&&y===b)
   const n=points.length
   points.push(points[a].map((v,i)=>v+at*(points[b][i]-v)))
   depth.push(z)
   links.splice(edge,1,[a,n],[n,b])
 }
 // Six: the old picture. Seven: one light on the mast. Eight: a pair
 // on the sail. The optional ninth rests in the centre of the keel.
 if(worlds.length===6)split(5,4,.5,.12)
 if(worlds.length>=7){split(1,5,.624,.241);split(5,2,.376,-.291)}
 if(worlds.length===8)split(1,2,.5,.066)
 const order=worlds.length===8?[0,1,8,2,3,7,5,6,4]:worlds.length===7?[0,1,2,3,7,5,6,4]:
   worlds.length===6?[0,1,2,3,5,6,4]:[0,1,2,3,5,4]
 const stops=[...worlds,6].map((id,i)=>({id,index:order[i],label:starNotes[id][0],fact:starNotes[id][1]}))
 return {points,links,depth,stops,current:-1}
}
export function selectStar(s,index){
 if(!s.constellation||!s.logSky)return false
 const n=s.logSky.stops.length
 s.logSky.current=(index%n+n)%n
 return true
}
export function browseStars(s,dir){
 if(!s.constellation||!s.logSky||s.phase!=='sky')return false
 const log=s.logSky
 return selectStar(s,log.current<0?(dir<0?log.stops.length-1:0):log.current+dir)
}
export function skyMemory(s){
 if(s.phase!=='sky'||!s.constellation||!s.logSky)return null
 return s.logSky.stops[s.logSky.current]||null
}
