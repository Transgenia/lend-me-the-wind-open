// Small paper sculptures from each neighbourhood, in the same coordinates
// as the chart. Canvas paints the facets in order; Three keeps their ridges.
const sun='#fff0ad',honey='#ffc266',coral='#f8784d',aqua='#8ff3e4',blue='#448caf'
const face=(color,a,b,c)=>({color,points:[a,b,c]})
function fold(rim,inks,x=0,y=0){
  return rim.map((point,k)=>face(inks[k%inks.length],point,rim[(k+1)%rim.length],[x,y,.32]))
}
const circle=(r,n,x=0,y=0)=>Array.from({length:n},(_,k)=>[
  x+r*Math.cos(k*2*Math.PI/n),y+r*Math.sin(k*2*Math.PI/n)
])
const vanes=[]
for(let k=0;k<4;k++){
  const a=k*Math.PI/2
  const turn=([x,y])=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)]
  vanes.push(face(sun,[0,0,.16],turn([.06,1]),turn([-.3,.89])),
    face(honey,[0,0,.16],turn([-.3,.89]),turn([-.32,.35])))
}
export const folds=[
  // The paper kite and its two little tail knots.
  [...fold([[0,1],[.72,.15],[0,-.79],[-.72,.15]],[sun,coral,honey,aqua],.08,.14),
    face(honey,[0,-.67],[.21,-1.07],[-.21,-.98]),
    face(sun,[.04,-1.03],[-.12,-1.28],[.21,-1.25])],
  // Copper dome, mouth and clapper.
  [...fold(circle(.13,6,0,.83),[honey,sun]),
    ...fold([[-.81,-.5],[-.55,-.13],[-.44,.44],[0,.8],[.44,.44],[.55,-.13],[.81,-.5]],
      [coral,honey,sun,honey,coral,honey,sun],-.11,.06),
    ...fold(circle(.17,6,0,-.72),[honey,sun])],
  // A drop that catches the colour of the cistern.
  fold([[0,1],[.53,.09],[.52,-.49],[0,-.89],[-.52,-.49],[-.53,.09]],
    [aqua,blue,aqua,'#d2fff0',sun,aqua],-.14,-.19),
  // A clock with two hands, like the one in the kitchen.
  [...fold(circle(.86,10),[sun,honey]),
    face('#9a464b',[-.12,-.08,.37],[.09,.02,.37],[0,.69,.37]),
    face('#9a464b',[.09,-.11,.37],[.08,.10,.37],[-.61,-.06,.37])],
  // A paired jacaranda blossom.
  [...fold([[-.08,-.78],[-.88,.03],[-.82,.63],[-.35,.82],[.2,.21]],
    ['#b577de','#ffcceb','#ecd0ff','#de98ed','#965ac0'],-.33,.06),
    ...fold([[-.08,-.78],[.2,.21],[.62,.56],[.97,.33],[.89,-.11]],
      ['#f4bdff','#bb8cff','#ffcceb','#de98ed','#b778eb'],.5,.02),
    face(sun,[-.18,-.5],[.21,-.36],[-.08,-.85])],
  // The lamplight is only drawn if the lamp itself is already visible.
  [...fold([[-.61,.42],[0,.91],[.61,.42],[.42,-.63],[-.42,-.63]],
    [coral,honey,sun,honey,sun]),face(coral,[-.42,-.63],[.42,-.63],[0,-.92])],
  // A tiled roof with the kitchen window still lit.
  [...fold([[-.68,-.66],[-.68,.18],[.68,.18],[.68,-.66]],[honey,sun]),
    face(coral,[-.98,.11],[.98,.11],[0,.94,.28]),
    face('#4b8f97',[-.24,-.66,.34],[.25,-.66,.34],[.24,.04,.34])],
  // Two shutters tipped towards the lighthouse.
  [...fold([[-.91,.82],[-.08,.55],[-.08,-.55],[-.91,-.82]],[aqua,blue,sun,aqua],-.52,0),
    ...fold([[.91,.82],[.08,.55],[.08,-.55],[.91,-.82]],[honey,sun,aqua,honey],.52,0)],
  [...vanes,...fold(circle(.21,6),[coral,honey])]
]
