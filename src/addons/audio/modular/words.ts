import type { ReactiveController, ReactiveControllerHost } from "lit";
import { listenDp } from "../../../shared/audio/dp";

/**
 * Textes d'un composant du synthé dans une autre langue : `words` nomme un DataProvider `{"texte français":
 * "traduction"}`. Un texte absent reste en français ; `%` y tient la place d'une valeur.
 */
export class Words implements ReactiveController {
  private map: Record<string, unknown> = {};
  private path = "";
  private stop: (() => void) | null = null;
  private live = false;

  constructor(private readonly host: ReactiveControllerHost & { words: string }) {
    host.addController(this);
  }

  hostConnected(): void {
    this.live = true;
    this.bind();
  }

  hostUpdate(): void {
    if (this.live && this.host.words.trim() !== this.path) this.bind();
  }

  hostDisconnected(): void {
    this.live = false;
    this.stop?.();
    this.stop = null;
  }

  private bind(): void {
    this.stop?.();
    this.stop = null;
    this.map = {};
    this.path = (this.host.words ?? "").trim();
    if (!this.path) return;
    this.stop = listenDp(this.path, (v) => {
      this.map = v && typeof v === "object" ? (v as Record<string, unknown>) : {};
      this.host.requestUpdate();
    });
  }

  readonly t = (text: string, value: string | number = ""): string => {
    const found = Object.prototype.hasOwnProperty.call(this.map, text) ? this.map[text] : null;
    return (typeof found === "string" && found ? found : text).replace("%", () => String(value));
  };
}
