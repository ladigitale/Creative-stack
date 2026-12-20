/** Addon capture : fabriquer un jeu de photos (dataset) dans le navigateur, avec orientation, netteté et export ZIP. */
export { SonicCaptureSet, type CaptureState } from "./capture-set";
export { SonicVideoFrames, type VideoFramesState, type VideoFrame } from "./video-frames";
export { zipStore, crc32, safeZipPath, type ZipEntry } from "./zip";
export { laplacianVariance, toGray, meanLevel } from "./quality";
export { candidateTimes, pickKeyframes, meanAbsDiff, shrinkGray, type Candidate, type KeyframeChoice, type KeyframeOptions } from "./keyframes";
export { coverage, sectorOf, ringOf, headingDelta, RINGS, type Coverage } from "./coverage";
export { datasetEntries, metadataRow, fileNames, cleanMeta, slug, type FrameInfo, type DatasetOptions } from "./dataset";
