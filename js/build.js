/* the world is put together in steps, so the waiting screen can show real progress */
let houseSolids=[];
const BUILD=[['කඳු සහ පාරවල් හදනවා',buildLand],
['වලව්ව ගොඩනගනවා',()=>{bake(buildWalawwa);houseSolids=solids.filter(b=>b.y0<1&&b.y1>1.4)}],
['ගම් හදනවා',buildVillages],
['ඇත්ගාල හදනවා',()=>{buildDen();buildKraal();buildBungalow()}],
['ගස් වවනවා',buildForest],
['ගම්වැසියන් එනවා',makeFolk],
['සිතියම අඳිනවා',()=>{indexSolids();buildGraph();makeLeaves()}]];
