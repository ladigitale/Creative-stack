/**
 * Addon tape : lecture « bande / platine » d'un son à vitesse signée pilotée en temps réel
 * (rotation ou secousse de l'appareil, curseur, DataProvider), avant et arrière, scrub ;
 * lecture à vitesse et hauteur indépendantes (sonic-stretch, Signalsmith Stretch).
 */
export { SonicTape, type TapeState, type TapeStatus } from "./tape";
export { SonicStretch, readStretchSettings, stretchParams, type StretchState, type StretchStatus, type StretchSettings } from "./stretch";
export { loadStretch, setStretchLoader, type StretchNode, type StretchFactory } from "./stretch-engine";
export { TapeVoice, reverseBuffer } from "./voice";
export {
  RateMapper,
  HighPass,
  LeakyIntegrator,
  deadzone,
  ema,
  omegaToRate,
  scrubRate,
  TURNTABLE_33_DEG_PER_SEC,
  type RateMode,
  type RateMapperOptions,
} from "./mapping";
