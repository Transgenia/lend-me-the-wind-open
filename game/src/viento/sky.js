import {T,V,group,shape,star,halo,stone,blob,lit,seeded,flat,stroke,link,disc,box,fix,PI,tau,sin,cos,sun,gold,ice} from './craft.js'
const skyColors=[
 ['#08173e','#49478e','#fa8b66','#ffce7d'],
 ['#0a163e','#215399','#cd669d','#ffc897'],
 ['#051e40','#067189','#74dfc7','#ffdc92'],
 ['#170f3a','#793964','#e76a64','#ffcd7d'],
 ['#24124f','#8356aa','#ff9699','#fff2ac'],
 ['#2e1646','#a54161','#ff8b4c','#ffdf8a'],
 ['#153b6a','#5e92ab','#ffbf82','#fff5ce']
]
export function sky(scene,id,crossing=false){
  const colors=skyColors[id===7?1:id===8?0:id].map(c=>new T.Color(c))
  const universe=group(scene)
  const m=new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    uniforms:{shade:{value:colors},time:{value:0}},
    vertexShader:`varying vec3 ray;
    void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 ray; uniform vec3 shade[4];uniform float time;
    float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
    float n(vec2 p){vec2 f=fract(p);p=floor(p);f=f*f*(3.-2.*f);
      return mix(mix(hash(p),hash(p+vec2(1,0)),f.x),mix(hash(p+vec2(0,1)),hash(p+vec2(1)),f.x),f.y);}
    void main(){
      vec3 v=normalize(ray);
      vec2 u=vec2(atan(v.x,-v.z),asin(v.y));
      float h=v.y+.04*sin(u.x*4.);
      vec2 c=u*vec2(4.,12.)+vec2(time*.011,0.);
      float a=n(c)*.51+n(2.8*c)*.25+n(7.8*c)*.145+n(20.*c)*.065+n(42.*c)*.03;
      float k=smoothstep(-.52,.28,h+.19*(a-.5));
      vec3 col=mix(shade[2],shade[1],smoothstep(.025,.71,k));
      col=mix(col,shade[0],smoothstep(.52,.96,k));
      float cloud=smoothstep(.49,.75,a)*.27;
      col+=mix(shade[1],shade[3],1.-k)*cloud;
      float haze=length((u-vec2(.45,-.28))*vec2(.68,1.));
      col+=shade[3]*.28*exp(-haze*6.);
      col+=.0025*(hash(gl_FragCoord.xy)-.5);
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`
  })
  const dome=shape(universe,new T.SphereGeometry(78,48,32),m,0,0,0);dome.renderOrder=-10
  const rnd=seeded(166),stars=group(universe),sparkles=[]
  const pts=[]
  for(let i=0;i<2400;i++){
    const a=rnd()*tau,b=(rnd()-.48)*1.2,r=35+rnd()*8
    pts.push(r*sin(a),r*sin(b),-r*cos(a))
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  stars.add(new T.Points(geo,new T.PointsMaterial({size:.055,color:0xffefcd,opacity:.84,transparent:true,depthWrite:false})))
  for(let j=0;j<47;j++){
    const a=rnd()*2.35-1.18
    const g=star(stars,j%3?sun:ice,29*sin(a),rnd()*17-10,-29*cos(a),.065+.162*rnd())
    if(j%3===0)halo(g,0xffcd74,1.13,0,0,0,.55)
    sparkles.push(g)
  }
  const crescent=group(universe,11.39,4.84,-22)
  const shapeMoon=new T.Shape()
  shapeMoon.absarc(0,0,1.42,.9,5.39,false)
  shapeMoon.quadraticCurveTo(-1.04,.04,1.42*cos(.9),1.42*sin(.9))
  shape(crescent,new T.ShapeGeometry(shapeMoon),sun,0,0,0);crescent.rotation.z=.52
  halo(crescent,0xffb773,8,0,0,-.1,.32)
  // Planets on different orbital planes. Tiny lit windows keep the route in sight.
  crescent.visible=!crossing
  const islands=[]
  for(let j=0;j<(crossing?0:2);j++){
    const a=j*1.53-.76,r=21+(j%4)*4,b=group(universe,sin(a)*r,-2.36+(j%3)*2.28,-cos(a)*r)
    const land=group(b)
    const tone=0x443864
    blob(land,tone,0,0,0,1,.89,1)
    for(let k=0;k<11;k++){
      const g=group(land);g.rotation.z=k*tau/11
      const h=.21+rnd()*.44
      box(g,0x7b4a73,0,.769+h/2,0,.36,h,.33)
      disc(g,0xca525d,0,.898+h,0,.013,.26,.36,5)
      box(g,0xffc968,0,.79+h*.5,.19,.091,.128,.01)
    }
    fix(land)
    flat(b,gold,0,0,0,1.477,.009).rotation.y=.23
    b.rotation.z=.24+.21*j;b.scale.setScalar(.47+(j%4)*.23)
    halo(b,0xffb66c,4.25,0,0,-.94,.33);islands.push([b,b.position.y])
  }
  const clouds=group(universe)
  for(let j=0;j<(crossing?0:21);j++){
    const a=j*2.4,r=14+rnd()*16
    const x=sin(a)*r,z=-cos(a)*r,y=-3.5-rnd()*4
    for(let k=0;k<8;k++)stone(clouds,[0xf6ba9f,0xd38c99,0xffcfab,0xb87ca0][j%4],x+k*.57,y+sin(k*.42)*.5,z+rnd(),.86+rnd(),.19+rnd()*.535,.614)
  }
  fix(clouds)
  if(!crossing){
    clouds.visible=false
    islands.forEach(([orb])=>orb.visible=false)
    if(id===5||id===1||id===8)crescent.visible=false
  }
  const lights=crossing?{
    air:['#0d2055','#61488c','#ed9275','#ffcc85'],
    stars:['#050d2e','#212156','#4d377e','#88d4ed'],
    water:skyColors[0]
  }:null
  let painted
  return (t,cam,medium)=>{
    if(lights&&medium!==painted&&lights[medium]){
      painted=medium
      colors.forEach((color,k)=>color.set(lights[medium][k]))
    }
    dome.position.copy(cam.position);m.uniforms.time.value=t
    stars.rotation.y=.014*sin(.09*t)
    sparkles.forEach((g,i)=>g.scale.setScalar(.82+.28*sin(t*1.86+i)))
    islands.forEach(([g,h],i)=>g.position.y=h+.16*sin(t*.52+i))
    clouds.rotation.y=t*.0022
  }
}
export function stream(scene,id){
  const g=group(scene)
  const f=t=>V(6.3*sin(t),-1.27+.41*sin(t*2.2)-.72*t,5.24*cos(t))
  for(let j=0;j<(id===5?1:3);j++){
    const pts=Array.from({length:125},(_,k)=>{
      const t=-3.5+k*.061,v=f(t)
      return v.multiplyScalar(1+.017*j).add(V(0,.079*sin(3*t+j),0)).toArray()
    })
    stroke(g,j===4?sun:lit(j%3===0?0xfead51:0xf9c265),pts,j===4?.027:.009)
  }
  const dust=new T.InstancedMesh(new T.OctahedronGeometry(.031),new T.MeshBasicMaterial({color:id===4?0xffb3ff:0xffde86}),id===5?45:115)
  dust.frustumCulled=false;g.add(dust)
  const obj=new T.Object3D()
  return t=>{
    for(let n=0;n<270;n++){
      const a=((n*2.398+t*.39)%7.5)-3.52
      const p=f(a).multiplyScalar(1.064+.092*sin(3*n+.78*t))
      obj.position.set(p.x,p.y+.186*sin(t*.55+n)+.112*cos(n*.174),p.z)
      obj.scale.set(.47+1.71*Math.abs(sin(n)),.44+.56*sin(t+n),.52)
      obj.rotation.y=-a
      obj.updateMatrix();dust.setMatrixAt(n,obj.matrix)
    }
    dust.instanceMatrix.needsUpdate=true
  }
}
export function confetti(scene,id){
  const count=id===4?146:id===6?77:id===5?28:49
  const p=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial(),count)
  const rnd=seeded(6),obj=new T.Object3D()
  p.frustumCulled=false;scene.add(p)
  const seeds=Array.from({length:count},(_,k)=>{
    p.setColorAt(k,new T.Color((id===4||id===6?[0xffaffb,0xcc82ff,0xffd6ff]:[0xffd776,0xfff9c9,0xffa553])[k%3]))
    return [rnd()*13-6.5,rnd()*7,rnd()*8-4,rnd()*tau]
  })
  return (t,hit)=>{
    seeds.forEach(([x,y,z,a],j)=>{
      const petals=id===4||id===6
      const radius=(petals?.047:.021)*(.75+.45*sin(a+.8*t))
      obj.position.set(x+sin(t*.49+a)*1.25,(y+(petals?-.43:.26)*t%7+7)%7-2.9+hit*1.65,z+sin(t*.55+a))
      obj.scale.set(radius*(petals?1.65:.84),radius*.51,radius)
      obj.rotation.set(a+t,t*.65+a,a+t*.82)
      obj.updateMatrix();p.setMatrixAt(j,obj.matrix)
    })
    p.instanceMatrix.needsUpdate=true
  }
}
