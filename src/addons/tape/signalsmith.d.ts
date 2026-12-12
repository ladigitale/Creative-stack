declare module "signalsmith-stretch" {
  const create: (ac: BaseAudioContext, options?: AudioWorkletNodeOptions) => Promise<AudioNode>;
  export default create;
}
declare module "signalsmith-stretch?url" {
  const url: string;
  export default url;
}
