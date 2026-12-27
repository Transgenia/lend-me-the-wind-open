import {group,PI} from '../craft.js'
import {invitation} from './timing.js'
const builders=import.meta.glob('./[0-8].js',{eager:true,import:'build'})

// Create only the destination's two banks. Visibility, distance and the
// mirror plane are shared. Each world authors its own tiny homecoming.
export function landfallSpace(scene,compact){
 const arrivals=new Map()
 let last=null
 return (j,cam,t,c)=>{
   const state=invitation(j,t)
   const build=builders['./'+j.to+'.js']
   if(last)last.visible=false
   if(!state||!build)return
   let pair=arrivals.get(j.to)
   if(!pair){
     const groupAt=group(scene);groupAt.name='Landfall-'+j.to
     const banks=[-1,1].map(side=>{
       const frame=group(groupAt)
       return {side,frame,tick:build(frame,side,!!compact)}
     })
     pair={groupAt,banks};arrivals.set(j.to,pair)
   }
   last=pair.groupAt;last.visible=true
   const {k,q}=state,water=j.medium==='water',sky=j.medium==='stars'
   const halfAngle=Math.tan(cam.fov*PI/360)
   for(const {side,frame,tick} of pair.banks){
     const z=c*(-1.62+.984*k-.063*side+.076*q)
     const h=(c-z)*halfAngle,w=h*cam.aspect
     const scale=Math.min(1.29,h*.203,w*.198)*(.8+.192*k+.04*q)
     // Match the hull's parallax without occluding it at the outer lights.
     const offset=w*(.808+.38*(1-k)+.025*q)
     frame.scale.setScalar(scale)
     frame.position.set(cam.position.x*.93+side*offset,
       water?0:-.047*c+(sky?.087:.115)*Math.sin(.87*state.t+1.3*side),z)
     frame.rotation.y=-side*.152
     tick(state)
   }
 }
}
