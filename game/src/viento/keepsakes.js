export const keepsakes = [
  [
    {icon:'kite',label:'Blue Tarp Kite',story:'At the corner shop, a blue tarp rose and dipped above the guava crates.',clue:'Steer beneath the bright hoop, then release inside the orange band.'},
    {icon:'fan',label:'Grandma’s Fan',story:'Grandma’s blue fan was folded on the counter. When Nico opened it, every kite in the shop took a breath.',clue:'Match the white marker to the orange band before letting go.'},
    {icon:'feather',label:'Roof Feather',story:'A pigeon feather rested on the high terrace. The whole neighborhood fit in its shadow.',clue:'Watch the ribbon above you and correct your course while airborne.'}
  ],
  [
    {icon:'bell',label:'Copper Bell',story:'A bell above the plaza rang just as a corn seller called out his last corn on the cob.',clue:'Choose the shown bell, then wait for the far echo before moving on.'},
    {icon:'key',label:'Quiet Key',story:'Inside the tower, a little key tapped the wall whenever the bells answered.',clue:'Follow each note in the pattern, including any note that repeats.'},
    {icon:'bird',label:'Dove Listener',story:'On the back terrace, a dove tilted its head toward the soft third call.',clue:'After the pattern, stay still and listen for the answering bell.'}
  ],
  [
    {icon:'jar',label:'Blue Water Jar',story:'A clay jar held the last cool water while dust danced over the plaza stones.',clue:'Each pour ends when one cistern empties or the next fills.'},
    {icon:'cup',label:'Tin Cup',story:'Inside, a tin cup made a bright ring when a drop fell from the roof.',clue:'The small cistern measures exactly three litres. C pours it back into the first.'},
    {icon:'sun',label:'Sun on Water',story:'From the high terrace, sunlight made three little suns in the cisterns.',clue:'When all three levels match, select the wheel and release it.'}
  ],
  [
    {icon:'clock',label:'Kitchen Clock',story:'The kitchen clock said six. A spoon clinked below, though nobody was hungry yet.',clue:'Turn the shadow until it covers the gold outline, then trace it.'},
    {icon:'photo',label:'Blurred Sunday',story:'Inside a box, a blurry photo caught Mom laughing just beyond the frame.',clue:'Match each shadow separately before tracing its shape.'},
    {icon:'reel',label:'Window Film',story:'On the back terrace, a strip of film held the sunlit window where Nico grew taller.',clue:'Use the arrow keys in small turns until the angle reaches zero.'}
  ],
  [
    {icon:'seed',label:'Purple Sidewalk',story:'A jacaranda seed spun past the bakery and landed in a crack by the curb.',clue:'Tilt the fan toward the lit planter and charge the gust before release.'},
    {icon:'loaf',label:'Warm Crust',story:'Inside the bakery, a warm loaf crackled softly beneath a clean cloth.',clue:'Hold the gust longer to carry the seed farther across the courtyard.'},
    {icon:'feather',label:'Terrace Seed',story:'A seed with paper wings drifted onto the high terrace, just above the rooftops.',clue:'Watch the wind curve and release when the seed can reach the glowing pot.'}
  ],
  [
    {icon:'stool',label:'Stool for Two',story:'A boy had left two orange peels on one stool. One was curled like a tiny sun.',clue:'Move the stool to the sunlit reflection to find each sunset.'},
    {icon:'boat',label:'Map Fold Boat',story:'Inside the lantern house, a smaller paper boat rocked in a cup of rainwater.',clue:'Try a different place around the lamp when the sunset stays hidden.'},
    {icon:'sun',label:'Six O’Clock Sun',story:'From the high terrace, the late sun warmed one square of the old map.',clue:'Set the stool by the widest reflection, then sit and wait.'}
  ]
]

export const rooms = [
  {inside:'Guava Shop',terrace:'Blue Tarp Roof',plaza:'Guava Square',street:'Paper Kite Lane'},
  {inside:'Bell Tower',terrace:'Dove Roof',plaza:'Echo Plaza',street:'Corn Seller Street'},
  {inside:'Clay Jar Room',terrace:'Three Sun Roof',plaza:'Dry Fountain Square',street:'Cool Water Lane'},
  {inside:'Sunday Kitchen',terrace:'Window Roof',plaza:'Shadow Courtyard',street:'Old Box Street'},
  {inside:'Warm Bakery',terrace:'Seedwing Roof',plaza:'Purple Sidewalk',street:'Jacaranda Lane'},
  {inside:'Lantern House',terrace:'Map Back Roof',plaza:'Long Evening Square',street:'Twin Shadows Lane'}
]

// Index 6 belongs to the last pencil mark at the house. The two original
// destinations now have their own streets, rooms and high routes.
keepsakes[6]=[]
keepsakes[7]=[
 {icon:'sun',label:'Piece of Dawn',story:'A little sunrise was caught in a piece of glass on the quay.',clue:'Carry both reflections to the middle of the map.'},
 {icon:'clock',label:'Keeper’s Watch',story:'In the lantern room, the keeper’s watch kept going long after the lighthouse went dark.',clue:'On the street, hold each mirror steady within the bright patch.'},
 {icon:'photo',label:'Kitchen Window',story:'In the glass at the very top, I could see our kitchen. Someone had left a cup in the sink.',clue:'After both mirrors align, hold the map and move right to let in the light.'}
]
keepsakes[8]=[
 {icon:'feather',label:'Loose Feather',story:'A feather caught on the washing line. Even the smallest breeze could lift it.',clue:'Give the rope some slack before pulling it taut.'},
 {icon:'fan',label:'Canvas Patch',story:'A scrap of canvas fluttered in the loft. Just the right size for the tear in my sail.',clue:'Stitch the patch onto the sail. The repaired sail catches a wider current on every crossing.'},
 {icon:'loaf',label:'Bread Ticket',story:'From the highest roof, I could smell the bread rising before I could see the oven.',clue:'A second gust can help the neighbor you missed.'}
]
rooms[7]={inside:'Lantern Room',terrace:'Keeper’s Gallery',plaza:'Mirror Quay',street:'Blue Glass Promenade'}
rooms[8]={inside:'Sail Loft',terrace:'Windmill Crown',plaza:'Washing Line Square',street:'Terracotta Lane'}
