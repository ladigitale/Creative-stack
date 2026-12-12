/** Addon score : partitions (ABC, MusicXML, MEI, Humdrum, PAE) gravées par Verovio, lues sur un instrument. */
export { SonicScore, flag, scoreFormat, scoreTextOf, inkSvg, notesOf, type ScoreState, type ScoreNote, type ScoreSettings } from "./score";
export {
  loadVerovio, setVerovioLoader, abcKeyAccidentals, abcKeys, VerovioEngine, VerovioHandle, VEROVIO_VERSION,
  type VerovioToolkit, type VerovioRuntime, type VerovioLoader, type TimemapEntry,
} from "./engine";
