import {Box3,Vector3,Matrix4,Ray,FrontSide,BackSide,Mesh} from 'three'

// The folded buildings are baked in construction order. Contiguous runs of
// triangles are usually one wall, blade or branch. Index those runs without
// reordering a single vertex or changing the draw range of the real mesh.
function build(position,index,first,end,point){
  const bounds=new Box3(),node={bounds,first,end}
  if(end-first>3*32){
    const mid=first+3*Math.floor((end-first)/6)
    node.left=build(position,index,first,mid,point)
    node.right=build(position,index,mid,end,point)
    bounds.copy(node.left.bounds).union(node.right.bounds)
  }else{
    for(let j=first;j<end;j++){
      point.fromBufferAttribute(position,index?index.getX(j):j)
      bounds.expandByPoint(point)
    }
    bounds.expandByScalar(.000001)
  }
  return node
}

export function blockerTest(){
  const known=new WeakMap(),fallback=[]
  const inv=new Matrix4(),local=new Ray(),segment=new Box3()
  const a=new Vector3(),b=new Vector3(),c=new Vector3(),hit=new Vector3()
  function crosses(node,mesh,cast,pos,index){
    if(!segment.intersectsBox(node.bounds)||!local.intersectsBox(node.bounds))return false
    if(node.left)return crosses(node.left,mesh,cast,pos,index)||crosses(node.right,mesh,cast,pos,index)
    const side=mesh.material.side
    for(let j=node.first;j<node.end;j+=3){
      a.fromBufferAttribute(pos,index?index.getX(j):j)
      b.fromBufferAttribute(pos,index?index.getX(j+1):j+1)
      c.fromBufferAttribute(pos,index?index.getX(j+2):j+2)
      const p=side===BackSide?local.intersectTriangle(c,b,a,true,hit):
        local.intersectTriangle(a,b,c,side===FrontSide,hit)
      if(!p)continue
      const d=p.applyMatrix4(mesh.matrixWorld).distanceTo(cast.ray.origin)
      if(d>=cast.near&&d<=cast.far)return true
    }
    return false
  }
  return (mesh,cast)=>{
    const g=mesh.geometry,pos=g.attributes.position,idx=g.index
    const first=g.drawRange.start,end=Math.min(idx?.count??pos.count,first+g.drawRange.count)
    // Keep Three's own path for animated, custom or small geometry.
    if(end-first<3*64||mesh.raycast!==Mesh.prototype.raycast||mesh.getVertexPosition!==Mesh.prototype.getVertexPosition||
       g.morphAttributes.position||Array.isArray(mesh.material)||end%3||first%3||!Number.isFinite(cast.far)){
      fallback.length=0;mesh.raycast(cast,fallback)
      return fallback.length>0
    }
    inv.copy(mesh.matrixWorld).invert()
    local.copy(cast.ray).applyMatrix4(inv)
    if(g.boundingBox&&!local.intersectsBox(g.boundingBox))return false
    segment.makeEmpty().expandByPoint(local.origin)
    segment.expandByPoint(cast.ray.at(cast.far,hit).applyMatrix4(inv)).expandByScalar(.000001)
    if(g.boundingBox&&!segment.intersectsBox(g.boundingBox))return false
    let tree=known.get(g)
    const v=pos.version??pos.data?.version
    if(!tree||tree.pos!==pos||tree.version!==v||tree.idx!==idx||tree.indices!==idx?.version||
        tree.root.first!==first||tree.root.end!==end){
      tree={pos,version:v,idx,indices:idx?.version,root:build(pos,idx,first,end,a)}
      known.set(g,tree)
    }
    // Occlusion needs any one intersecting face, never a sorted list of all
    // faces beyond the first hit, their normals, UVs and barycentric data.
    return crosses(tree.root,mesh,cast,pos,idx)
  }
}
