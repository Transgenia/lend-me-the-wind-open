// Pigments for the walls and glazed floors. Carry one accent from the
// outdoor square into its room. Keep the exits, railings and lanterns warm.
const glaze=[
 ['#b97552','#bc7f56','#975645','#c58b67','#237a80','#1e5e6a','#eac181','#df905e'],
 ['#af674e','#c77c51','#aa6047','#b97454','#99362c','#b84c33','#f2bd5d','#d28c65'],
 ['#588f91','#497f8b','#6ba4a1','#749a94','#235f72','#307883','#c4f6e7','#78a7a8'],
 ['#99664f','#ad785b','#8c5343','#af7655','#60374b','#7c414b','#ffc772','#b98678'],
 ['#af785c','#bc8061','#9d624f','#b88773','#745078','#945c85','#ffdf99','#df9973'],
 ['#82525d','#955c59','#805563','#915661','#383462','#50416c','#ffc75a','#976071'],
 null,
 ['#577789','#436477','#547b86','#5e8992','#205f68','#297c7a','#ffd989','#678c97'],
 ['#b56d4e','#be8056','#965444','#c28056','#99413c','#be5941','#f9cf86','#d99761']
]
export const roomPaint=glaze.map(tones=>tones&&({
  css:tones,values:tones.map(str=>Number.parseInt(str.slice(1),16))
}))
