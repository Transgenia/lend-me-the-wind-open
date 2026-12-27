// Presentation only. The real gift and the order in the journal remain
// owned by the rooftop simulation. A ticket or feather is not a delivery.
const contact=.42
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
export function firstBreeze(q,still=q?.still){
  const mask=q?.d?.windMask||0
  const last=(q?.lastRecipient||0)&mask
  const age=still?3:Math.max(0,3-(q?.glow||0))
  const moving=!!last&&age<contact
  const mill=!!(mask&1)&&(!moving||last!==1)
  const baker=!!(mask&2)&&(!moving||last!==2)
  const progress=smooth(age/contact)
  const path=.5+(last===1?-.5:.5)*progress
  const signal=last&&!still?1-smooth((age-contact)/.32):0
  const after=Math.max(0,(q?.millTime??2.1)-contact)
  // Integrate a soft start from zero angular velocity. No jump to a global
  // time angle when the sheet is released after a long walk.
  const spin=mill?(still?.57:after-.52*(1-Math.exp(-after/.52))):0
  const heat=baker?(last===2?.16+.84*smooth((age-contact)/.52):1):0
  return {mill,baker,heat,spin,signal,path,progress}
}
