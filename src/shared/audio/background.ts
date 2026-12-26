/**
 * Son qui continue écran éteint ou page cachée.
 * Le système ne garde en vie que les pages qui jouent un média : une boucle muette accompagne le contexte audio,
 * et l'écran verrouillé reçoit un titre avec lecture, pause et suivant.
 */
import { AudioEngine } from "./engine";

export type BackgroundActions = { toggle?: () => void; next?: () => void };

/** Dix secondes de silence (WAV mono 8 kHz) : en dessous de cinq, pas de commandes sur l'écran verrouillé. */
export function silence(seconds = 10, rate = 8000): Uint8Array {
  const n = seconds * rate;
  const bytes = new Uint8Array(44 + n).fill(128, 44);
  const v = new DataView(bytes.buffer);
  const text = (at: number, s: string) => [...s].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0)));
  text(0, "RIFF");
  v.setUint32(4, 36 + n, true);
  text(8, "WAVEfmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, rate, true);
  v.setUint32(28, rate, true);
  v.setUint16(32, 1, true);
  v.setUint16(34, 8, true);
  text(36, "data");
  v.setUint32(40, n, true);
  return bytes;
}

export class BackgroundAudio {
  private loop: HTMLAudioElement;
  private url: string;
  private playing = false;

  constructor(private title: string, private actions: BackgroundActions) {
    this.url = URL.createObjectURL(new Blob([silence() as BlobPart], { type: "audio/wav" }));
    this.loop = new Audio(this.url);
    this.loop.loop = true;
    for (const ev of ["touchend", "click"]) window.addEventListener(ev, this.prime, { capture: true, passive: true });
    document.addEventListener("visibilitychange", this.sync);
  }

  /** Premier geste : le navigateur autorise la boucle, qui pourra ensuite repartir seule. */
  private prime = (): void => {
    void this.loop.play().then(
      () => {
        this.unprime();
        if (!this.playing) this.loop.pause();
      },
      () => undefined,
    );
  };

  private unprime(): void {
    for (const ev of ["touchend", "click"]) window.removeEventListener(ev, this.prime, { capture: true });
  }

  play(on: boolean): void {
    if (on === this.playing) return;
    this.playing = on;
    AudioEngine.get().background = on;
    this.sync();
  }

  private sync = (): void => {
    if (!this.playing) this.loop.pause();
    else if (this.loop.paused) void this.loop.play().catch(() => undefined);
    const session = navigator.mediaSession;
    if (!session) return;
    if (this.playing && typeof MediaMetadata !== "undefined") session.metadata = new MediaMetadata({ title: this.title });
    session.playbackState = this.playing ? "playing" : "paused";
    const { toggle, next } = this.actions;
    session.setActionHandler("play", toggle ? () => !this.playing && toggle() : null);
    session.setActionHandler("pause", toggle ? () => this.playing && toggle() : null);
    session.setActionHandler("nexttrack", next ?? null);
  };

  dispose(): void {
    this.play(false);
    this.unprime();
    document.removeEventListener("visibilitychange", this.sync);
    const session = navigator.mediaSession;
    if (session) {
      session.metadata = null;
      for (const a of ["play", "pause", "nexttrack"] as const) session.setActionHandler(a, null);
    }
    URL.revokeObjectURL(this.url);
  }
}
