// Lía owns the narration. The person who leads the action depends on the scene.
export const names={lia:'Lía',nico:'Nico'}
export function leadOf(i,phase=0){
 if(i===7)return phase===1?'lia':'nico'
 if(i===4)return phase===1?'lia':'nico'
 if(i===6)return 'lia'
 return i===1||i===3||i===8?'lia':'nico'
}
export function crewAt(r){
 if(r.i===8&&!r.cleared)return 'lia'
 if(r.i===7&&r.quay?.started&&!r.cleared){
    const mask=r.quay.d.lensMask
    return leadOf(7,mask===3?2:mask?1:0)
 }
 return r.preferred||leadOf(r.i)
}
export function helmName(leg){
 if(leg.solo)return 'Lía'
 if(leg.to===6||leg.to===7)return 'Nico'
 if(leg.to<0)return 'Lía + Nico'
 return names[leadOf(leg.to)]
}
export function pairLabel(r){
 const first=names[r.lead||crewAt(r)]
 if(r.i===8&&!r.cleared)return first
 if(r.i===7&&r.quay?.d.lensMask===3)return 'Lía + Nico'
 return first+' leads'
}
