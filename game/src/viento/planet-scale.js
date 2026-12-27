// Art direction for the chart. Kites is the reference diameter. Areas are
// relative visual weights, independent of movement speed or collision bounds.
const area=new Map([
  [0,11.0], // Kites: broad dock and the windward lanes.
  [1,17.5], // Bells: tower terraces span a large part of the globe.
  [2,7.2],  // Cisterns: compact dry square.
  [3,21.0], // Memories: widest kitchen courtyard and box streets.
  [4,19.0], // Jacarandas: long flowering walk and river banks.
  [5,4.3],  // The secret lamp: deliberately intimate.
  [6,8.0],  // Home: a small reference island.
  [7,13.5], // Ventanas: lighthouse headland and mirror balconies.
  [8,15.0]  // Tejados: connected roofs, mills and the bakery lane.
])
const reference=area.get(0)
export const planetExtent=id=>area.get(Number(id))??reference
// De-emphasize the three stops beyond the lighthouse until their routes open.
export const planetScale=(id,later=false)=>Math.sqrt(planetExtent(id)/reference)*(later?.57:1)
