import type { SwipeSkin } from '../core/types';
import { matchSkin } from './match';
import { boltSkin } from './bolt';
import { scratchSkin } from './scratch';
import { shutterSkin } from './shutter';
import { peelSkin } from './peel';
import { tearSkin } from './tear';
import { breakerSkin } from './breaker';
import { faderSkin } from './fader';
import { highlighterSkin } from './highlighter';
import { waxSkin } from './wax';
import { tapeSkin } from './tape';
import { velcroSkin } from './velcro';
import { curtainSkin } from './curtain';
import { wiperSkin } from './wiper';
import { pulltabSkin } from './pulltab';
import { zippoSkin } from './zippo';
import { stampSkin } from './stamp';
import { magnetSkin } from './magnet';
import { butterSkin } from './butter';
import { frostSkin } from './frost';
import { ribbonSkin } from './ribbon';
import { combSkin } from './comb';
import { sawSkin } from './saw';
import { rollerSkin } from './roller';
import { measureSkin } from './measure';
import { chalkSkin } from './chalk';
import { tunerSkin } from './tuner';
import { floppySkin } from './floppy';
import { typewriterSkin } from './typewriter';
import { abacusSkin } from './abacus';
import { blindsSkin } from './blinds';
import { eclipseSkin } from './eclipse';
import { zipTieSkin } from './zip_tie';
import { syringeSkin } from './syringe';
import { telegraphSkin } from './telegraph';
import { dominoSkin } from './domino';
import { espressoSkin } from './espresso';
import { champagneSkin } from './champagne';
import { teaSkin } from './tea';
import { chocolateSkin } from './chocolate';
import { chronographSkin } from './chronograph';
import { microscopeSkin } from './microscope';
import { compassSkin } from './compass';
import { caliperSkin } from './caliper';
import { prismSkin } from './prism';
import { scrollSkin } from './scroll';
import { origamiSkin } from './origami';
import { vinylSkin } from './vinyl';
import { pinballSkin } from './pinball';
import { cardsSkin } from './cards';
import { shojiSkin } from './shoji';
import { subwaySkin } from './subway';
import { vaultSkin } from './vault';
import { fuseSkin } from './fuse';
import { loomSkin } from './loom';
import { shoePolishSkin } from './shoe_polish';
import { pocketWatchSkin } from './pocket_watch';
import { ceramicSkin } from './ceramic';
import { auroraSkin } from './aurora';
import { radarSkin } from './radar';
import { seismographSkin } from './seismograph';
import { hourglassSkin } from './hourglass';
import { tideSkin } from './tide';
import { bowSkin } from './bow';
import { bowlingSkin } from './bowling';
import { skateboardSkin } from './skateboard';
import { curlingSkin } from './curling';
import { chalkCueSkin } from './chalk_cue';
import { throttleSkin } from './throttle';
import { nixieSkin } from './nixie';
import { morseSkin } from './morse';
import { carabinerSkin } from './carabiner';
import { liquidGlassSkin } from './liquid_glass';
import { iosShimmerSkin } from './ios_shimmer';
import { linearDarkSkin } from './linear_dark';
import { fintechPaySkin } from './fintech_pay';
import { dangerZoneSkin } from './danger_zone';
import { braunRamsSkin } from './braun_rams';
import { op1StudioSkin } from './op1_studio';
import { softClaySkin } from './soft_clay';
import { spotlightBorderSkin } from './spotlight_border';
import { editorialInkSkin } from './editorial_ink';

export {
  matchSkin,
  boltSkin,
  scratchSkin,
  shutterSkin,
  peelSkin,
  tearSkin,
  breakerSkin,
  faderSkin,
  highlighterSkin,
  waxSkin,
  tapeSkin,
  velcroSkin,
  curtainSkin,
  wiperSkin,
  pulltabSkin,
  zippoSkin,
  stampSkin,
  magnetSkin,
  butterSkin,
  frostSkin,
  ribbonSkin,
  combSkin,
  sawSkin,
  rollerSkin,
  measureSkin,
  chalkSkin,
  tunerSkin,
  floppySkin,
  typewriterSkin,
  abacusSkin,
  blindsSkin,
  eclipseSkin,
  zipTieSkin,
  syringeSkin,
  telegraphSkin,
  dominoSkin,
  espressoSkin,
  champagneSkin,
  teaSkin,
  chocolateSkin,
  chronographSkin,
  microscopeSkin,
  compassSkin,
  caliperSkin,
  prismSkin,
  scrollSkin,
  origamiSkin,
  vinylSkin,
  pinballSkin,
  cardsSkin,
  shojiSkin,
  subwaySkin,
  vaultSkin,
  fuseSkin,
  loomSkin,
  shoePolishSkin,
  pocketWatchSkin,
  ceramicSkin,
  auroraSkin,
  radarSkin,
  seismographSkin,
  hourglassSkin,
  tideSkin,
  bowSkin,
  bowlingSkin,
  skateboardSkin,
  curlingSkin,
  chalkCueSkin,
  throttleSkin,
  nixieSkin,
  morseSkin,
  carabinerSkin,
  liquidGlassSkin,
  iosShimmerSkin,
  linearDarkSkin,
  fintechPaySkin,
  dangerZoneSkin,
  braunRamsSkin,
  op1StudioSkin,
  softClaySkin,
  spotlightBorderSkin,
  editorialInkSkin,
};

export const builtInSkins: Record<string, SwipeSkin> = {
  match: matchSkin,
  bolt: boltSkin,
  scratch: scratchSkin,
  shutter: shutterSkin,
  peel: peelSkin,
  tear: tearSkin,
  breaker: breakerSkin,
  fader: faderSkin,
  highlighter: highlighterSkin,
  wax: waxSkin,
  tape: tapeSkin,
  velcro: velcroSkin,
  curtain: curtainSkin,
  wiper: wiperSkin,
  pulltab: pulltabSkin,
  zippo: zippoSkin,
  stamp: stampSkin,
  magnet: magnetSkin,
  butter: butterSkin,
  frost: frostSkin,
  ribbon: ribbonSkin,
  comb: combSkin,
  saw: sawSkin,
  roller: rollerSkin,
  measure: measureSkin,
  chalk: chalkSkin,
  tuner: tunerSkin,
  floppy: floppySkin,
  typewriter: typewriterSkin,
  abacus: abacusSkin,
  blinds: blindsSkin,
  eclipse: eclipseSkin,
  zip_tie: zipTieSkin,
  syringe: syringeSkin,
  telegraph: telegraphSkin,
  domino: dominoSkin,
  espresso: espressoSkin,
  champagne: champagneSkin,
  tea: teaSkin,
  chocolate: chocolateSkin,
  chronograph: chronographSkin,
  microscope: microscopeSkin,
  compass: compassSkin,
  caliper: caliperSkin,
  prism: prismSkin,
  scroll: scrollSkin,
  origami: origamiSkin,
  vinyl: vinylSkin,
  pinball: pinballSkin,
  cards: cardsSkin,
  shoji: shojiSkin,
  subway: subwaySkin,
  vault: vaultSkin,
  fuse: fuseSkin,
  loom: loomSkin,
  shoe_polish: shoePolishSkin,
  pocket_watch: pocketWatchSkin,
  ceramic: ceramicSkin,
  aurora: auroraSkin,
  radar: radarSkin,
  seismograph: seismographSkin,
  hourglass: hourglassSkin,
  tide: tideSkin,
  bow: bowSkin,
  bowling: bowlingSkin,
  skateboard: skateboardSkin,
  curling: curlingSkin,
  chalk_cue: chalkCueSkin,
  throttle: throttleSkin,
  nixie: nixieSkin,
  morse: morseSkin,
  carabiner: carabinerSkin,
  liquid_glass: liquidGlassSkin,
  ios_shimmer: iosShimmerSkin,
  linear_dark: linearDarkSkin,
  fintech_pay: fintechPaySkin,
  danger_zone: dangerZoneSkin,
  braun_rams: braunRamsSkin,
  op1_studio: op1StudioSkin,
  soft_clay: softClaySkin,
  spotlight_border: spotlightBorderSkin,
  editorial_ink: editorialInkSkin,
};

export const skinList: SwipeSkin[] = Object.values(builtInSkins);

export function resolveSkin(skin: string | SwipeSkin): SwipeSkin {
  if (typeof skin !== 'string') return skin;
  const found = builtInSkins[skin];
  if (!found) {
    throw new Error(
      `Unknown tactile-swipe skin "${skin}". Available built-ins: ${Object.keys(builtInSkins).join(', ')}`
    );
  }
  return found;
}
