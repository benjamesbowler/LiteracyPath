// Original editable sources in tools/blender/build_arcade_assets.py and
// demos/sound-seekers/source/build_campaign_landscapes.py. The offline worker
// reads this same list. No remote lookup is needed to construct the world.
const path = id => '/game-assets/arcade-blender/'+id+'.glb';
const kit = world => '/game-assets/sound-seekers/landscapes/'+world+'.glb';
export const CAMPAIGN_VISTAS = Object.freeze({
  meadow: [path('meadow-windmill'),path('meadow-copse'),kit('meadow')],
  dino: [path('dino-fossil-arch'),path('dino-cycads'),kit('dino')],
  moonwood: [path('moonwood-observatory'),path('moonwood-mushrooms'),kit('moonwood')],
});
