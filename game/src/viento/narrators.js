// Captions and chapter labels share one cast list.
export const lampLines=Object.freeze(['r5','5a0','5b0','5c0','5c1'])
export const nicoLines=Object.freeze([
  '0b0','2b0','4b1','6b1','6c0','p1','p3','join','glassN','pathsN',
  'homeN','promiseN','remindN','moonsN',...lampLines
])
export const speaker=id=>nicoLines.includes(id)?'Nico':'Lía'
