/** Addon solid : objets 3D décrits en JSON, calculés en solides étanches (manifold-3d), exports STL / 3MF / GLB / coupe SVG. */
export { SonicSolid, MAX_3MF_TRIANGLES, type SolidState, type SolidFile, type SolidPartInfo } from "./solid";
export { evaluate, readModel, cleanColor, evenOdd, LIMITS, type ManifoldModule, type SolidInputs, type SolidPart, type EvalResult } from "./model";
export { meshOf, toStl, toGlb, to3mf, zipStore, crc32, polygonsToSvg, type MeshData, type ExportPart } from "./export";
export { loadManifold, setManifoldLoader, MANIFOLD_VERSION } from "./engine";
export { svgLayers } from "./svg";
