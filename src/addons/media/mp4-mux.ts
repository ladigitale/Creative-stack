/**
 * Conteneur MP4 de `sonic-video-export` : Mediabunny (MPL-2.0), version exacte servie par jsDelivr, chargé au
 * premier export MP4 et partagé par la page. Les images et le son restent encodés par WebCodecs : Mediabunny ne fait
 * que ranger les paquets (H.264 ou VP9, AAC ou Opus) dans un fichier MP4 lisible partout (« fast start »).
 */
import type * as MediabunnyModule from "mediabunny";

export const MEDIABUNNY_VERSION = "1.66.7";
export const MEDIABUNNY_MODULE = `https://cdn.jsdelivr.net/npm/mediabunny@${MEDIABUNNY_VERSION}/dist/bundles/mediabunny.min.mjs`;

type Mediabunny = Pick<typeof MediabunnyModule, "Output" | "Mp4OutputFormat" | "BufferTarget" | "EncodedPacket" | "EncodedVideoPacketSource" | "EncodedAudioPacketSource">;
export type MediabunnyLoader = () => Promise<Mediabunny>;

const cdnLoader: MediabunnyLoader = async () => (await import(/* @vite-ignore */ MEDIABUNNY_MODULE)) as Mediabunny;

let loader: MediabunnyLoader = cdnLoader;
let shared: Promise<Mediabunny> | null = null;

/** Module Mediabunny de la page (chargé une fois). */
export function loadMediabunny(): Promise<Mediabunny> {
  shared ??= loader().catch((e) => {
    shared = null;
    throw new Error(`chargement du module MP4 impossible (réseau ou CSP) : ${String((e as Error)?.message ?? e)}`);
  });
  return shared;
}

/** Remplace le chargeur (tests : module local). */
export function setMediabunnyLoader(l: MediabunnyLoader | null): void {
  loader = l ?? cdnLoader;
  shared = null;
}

export type Mp4VideoCodec = "avc" | "vp9";
export type Mp4AudioCodec = "aac" | "opus";

/** Métadonnées WebCodecs d'un paquet (decoderConfig sur le premier). */
type ChunkMeta = { decoderConfig?: Record<string, unknown> } | undefined;

export type Mp4Options = {
  video: Mp4VideoCodec;
  audio?: Mp4AudioCodec | null;
  /** Cadence fixe (modes frames et offline) ; absente en direct (horodatage réel). */
  frameRate?: number;
  /** Durée d'une image en ms (durée des paquets vidéo). */
  frameMs: number;
  maxBytes?: number;
};

/**
 * Muxer MP4 au même usage que `WebmMuxer` : `add` / `addAudio` sont synchrones (les paquets sont mis en file et
 * écrits dans l'ordre), `finish` attend la file puis finalise.
 */
export class Mp4Muxer {
  frames = 0;
  audioPackets = 0;
  private bytes = 0;
  private chain: Promise<void> = Promise.resolve();
  private failed: string | null = null;
  private readonly output: InstanceType<Mediabunny["Output"]>;
  private readonly target: InstanceType<Mediabunny["BufferTarget"]>;
  private readonly videoSource: InstanceType<Mediabunny["EncodedVideoPacketSource"]>;
  private readonly audioSource: InstanceType<Mediabunny["EncodedAudioPacketSource"]> | null;
  private started: Promise<void>;
  private audioMetaSent = false;
  private videoMetaSent = false;

  constructor(private readonly mb: Mediabunny, readonly opts: Mp4Options) {
    this.target = new mb.BufferTarget();
    this.output = new mb.Output({ format: new mb.Mp4OutputFormat({ fastStart: "in-memory" }), target: this.target });
    this.videoSource = new mb.EncodedVideoPacketSource(opts.video);
    this.output.addVideoTrack(this.videoSource, opts.frameRate ? { frameRate: opts.frameRate } : {});
    this.audioSource = opts.audio ? new mb.EncodedAudioPacketSource(opts.audio) : null;
    if (this.audioSource) this.output.addAudioTrack(this.audioSource);
    this.started = this.output.start();
    this.chain = this.started.catch((e) => this.fail(e));
  }

  /** Octets des paquets déjà reçus (approximation de la taille du fichier). */
  get size(): number {
    return this.bytes;
  }

  /** Ajoute une image vidéo encodée (temps en ms depuis le début) ; `meta` = métadonnées WebCodecs du paquet. */
  add(data: Uint8Array, timeMs: number, keyframe: boolean, meta?: ChunkMeta): void {
    if (this.failed) throw new Error(this.failed);
    if (!this.frames && !keyframe) throw new Error("la première image doit être une image clé");
    if (!this.frames && !meta?.decoderConfig) throw new Error("configuration du décodeur absente de la première image");
    this.count(data);
    const packet = new this.mb.EncodedPacket(data, keyframe ? "key" : "delta", Math.max(0, timeMs) / 1000, this.opts.frameMs / 1000);
    const m = this.videoMetaSent ? undefined : (meta as never);
    this.videoMetaSent = true;
    this.frames++;
    this.enqueue(() => this.videoSource.add(packet, m));
  }

  /** Ajoute un paquet audio encodé (temps en ms depuis le début). */
  addAudio(data: Uint8Array, timeMs: number, durationMs: number, meta?: ChunkMeta): void {
    if (this.failed) throw new Error(this.failed);
    if (!this.audioSource) throw new Error("aucune piste audio déclarée");
    if (!this.audioMetaSent && !meta?.decoderConfig) return; // attend le paquet qui porte la configuration
    this.count(data);
    const packet = new this.mb.EncodedPacket(data, "key", Math.max(0, timeMs) / 1000, durationMs / 1000);
    const m = this.audioMetaSent ? undefined : (meta as never);
    this.audioMetaSent = true;
    this.audioPackets++;
    const src = this.audioSource;
    this.enqueue(() => src.add(packet, m));
  }

  /** Attend les paquets en file et finalise le fichier. */
  async finish(): Promise<BlobPart[]> {
    await this.chain;
    if (this.failed) throw new Error(this.failed);
    await this.output.finalize();
    const buf = this.target.buffer;
    if (!buf) throw new Error("fichier MP4 vide");
    return [buf];
  }

  /** Abandonne (libère ce qui est en cours). */
  cancel(): void {
    this.failed ??= "annulé";
    void this.output.cancel().catch(() => undefined);
  }

  private count(data: Uint8Array): void {
    const max = this.opts.maxBytes ?? Infinity;
    if (this.bytes + data.byteLength > max) throw new Error(`taille maximale atteinte (${Math.round(max / 1e6)} Mo)`);
    this.bytes += data.byteLength;
  }

  private enqueue(write: () => Promise<void>): void {
    this.chain = this.chain.then(() => (this.failed ? undefined : write())).catch((e) => this.fail(e));
  }

  private fail(e: unknown): void {
    this.failed ??= `MP4 : ${e instanceof Error ? e.message : String(e)}`;
  }
}
