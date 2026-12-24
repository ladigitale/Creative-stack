/**
 * Addon audio : moteur partagé, synthèse modulaire (`sonic-patch` + modules),
 * bibliothèque de patches. Tout se pilote par DataProvider.
 */
export { SonicAudioUnlock } from "./unlock";
export { SonicAudioMaster } from "./master";
export { SonicAudioLoad, type AudioLoadState } from "./load";
export { SonicPatch, type PatchState } from "./patch";
export { SonicModular, type ModularState } from "./modular/modular";
export { SonicModularScreen } from "./modular/screen";
export { SonicModularRack } from "./modular/rack";
export { SonicModularMacros } from "./modular/macros";
export { SonicModularPorts } from "./modular/ports";
export { DEFS as MODULAR_DEFS, FAMILIES as MODULAR_FAMILIES, type ModuleDef } from "./modular/defs";
export { readRack, toGraph, arrange } from "./modular/core";
export { SonicSequencer, type SequencerState } from "./sequencer";
export { SonicSampler, safeSampleUrl, type SamplerState, type SampleSpec } from "./sampler";
export { SonicAudioAnalyser, estimatePitch, parseFeatures, type AnalyserState, type AnalyserFeature } from "./analyser";
export { SonicAudioDescribe, DESCRIBE_PARAMS, readSources, type SoundRow, type DescribeState } from "./describe";
export { describeSound, sliceSound, type SoundTraits, type Slice } from "./analysis/describe";
export { yinPitch, hzToNote, type PitchInfo } from "./analysis/pitch";
export { OnsetDetector, spectralFlux } from "./analysis/onset";
export { estimateTempo, OnsetEnvelope, BeatClock, type TempoEstimate } from "./analysis/tempo";
export { sampleOscRate } from "./patch/nodes";
export { SonicMic, type MicState } from "./mic";
export { SonicAudioPlayer } from "./player";
export { SonicAudioRecorder, type AudioRecorderState } from "./recorder";
export { SonicMidi, type MidiState, type MidiClockEvent } from "./midi";
export { parseMidi, encode as encodeMidi, ClockFollower, NoteTracker, matchPorts } from "./midi/core";
export { compilePattern, SequencerCore } from "./seq/core";
export { parseLine, eventsForCycle, euclid, SCALES } from "./seq/mini";
export { MODULE_TAGS } from "./modules-elements";
export { compilePatch, domToPatchNodes, type CompiledPatch, type PatchNode } from "./patch/compile";
export { PatchRuntime, seededRandom } from "./patch/runtime";
export { PATCH_LIBRARY, PATCH_PRESETS } from "./patch/library";
export { MODULES } from "./patch/modules";
export { AudioEngine, AUDIO_DP } from "../../shared/audio/engine";
export { toMidi, noteToMidi, midiToFreq } from "../../shared/audio/notes";
export type * from "../../shared/audio/contracts";
