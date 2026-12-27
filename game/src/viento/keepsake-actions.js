// A find is a verb. Its bit records a change to this place. Descriptions
// can be revisited from the notebook, away from the live walking controls.
export const actions=[
  [['Pull','The awning lifts. Follow the blue kite.','wind'],['Open','The fan will rustle when your pull reaches the orange band.','silk'],['Release','The feather shows which way the air is moving.','wind']],
  [['Ring','The first call is two low bells. Replay the call at the ropes.','bell0'],['Turn','Light through the tower glass reveals a dove.','tick'],['Listen','The dove settles on the line. Listen for the echo.','bird']],
  [['Pour','The first water reaches the fountain.','stream'],['Tap','Two little fish shine in the tiles.','far1'],['Catch','Three pools catch the sun. Look for equal water levels.','flow']],
  [['Wind','Six o’clock. A shadow pours the tea.','tick'],['Develop','A face comes into focus in the kitchen.','spark'],['Unroll','The window shines through the strip of film.','silk']],
  [['Plant','A green shoot unfurls beside the path.','spark'],['Break','A little warmth escapes the bakery.','fold'],['Release','The first seed finds the river.','wind']],
  [['Slide','Two curls of orange peel catch the first light.','tick'],['Blow','A paper boat sets sail in the cup.','stream'],['Turn','The sun rests in the window of the lamp.','spark']],
  [],
  [['Catch','One pane of glass holds the dawn.','spark'],['Wind','The keeper’s watch is ticking again.','tick'],['Signal','A light in our kitchen answers from far away.','knock']],
  [['Lift','The feather turns toward the windmill.','wind'],['Mend sail','The mended sail widens every light at sea.','silk'],['Send','The baker answers from across the roofs.','far0']]
]
export const toolAt=(i,bit)=>actions[i][Math.log2(bit)]
export const heldByScene=(i,bit)=>i===0&&(bit===1||bit===2)
export function useKeepsake(r,n){
 if(!n||n.kind!=='find'||(r.found&n.bit))return false
 r.found|=n.bit
 r.clue=n
 r.effect={bit:n.bit,age:0,x:n.x,z:n.z,zone:r.zone}
 r.near=null;r.focus='';r.auto=null
 return true
}
export function stepTool(r,dt){
 const e=r.effect
 if(!e)return
 const previous=e.age;e.age+=dt
 if(e.zone!==r.zone||e.age>4){r.effect=null;return}
 if(r.i===1&&e.bit===1&&previous<.57&&e.age>=.57)return 'bell0'
}
export function openRoute(r,n){
 if(!n||r.sailing||r.trial||r.quay?.active)return
 r.focus=n.id
 r.auto=r.assisted===false?null:n
 if(r.assisted===false){
   r.note=n.label+' marked. Follow the compass on foot.'
   r.noteTime=2.9
 }else r.noteTime=0
}
export function requestStep(r,target){
 if(r.assisted!==false){r.auto=target;return}
 r.note='Walk closer to interact. Open the map with J.'
 r.noteTime=2.6
}
