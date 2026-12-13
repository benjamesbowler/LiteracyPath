// Existing project-owned Blender assets. The source and byte manifest live
// in tools/blender/build_arcade_assets.py and public/game-assets/arcade-blender.
const path = id => '/game-assets/arcade-blender/'+id+'.glb';
export const CAMPAIGN_VISTAS = Object.freeze({
  meadow: [path('meadow-windmill'),path('meadow-copse')],
  dino: [path('dino-fossil-arch'),path('dino-cycads')],
  moonwood: [path('moonwood-observatory'),path('moonwood-mushrooms')],
});
