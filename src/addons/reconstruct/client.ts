/**
 * Client de l'API de reconstruction de Tadaaa (`/api/public/artifacts/{slug}/reconstructions`) :
 * envoi d'un ZIP de photos en morceaux, suivi de la tâche (worker COLMAP), URL des résultats.
 */

export type ReconstructionState = "uploading" | "queued" | "running" | "done" | "failed";

export type ReconstructionStatus = {
  id: string;
  state: ReconstructionState;
  step?: string | null;
  progress?: number;
  position?: number;
  images?: number;
  received?: number;
  parts?: number;
  placed?: number;
  stats?: Record<string, unknown>;
  error?: string;
  files?: string[];
  expiresAt?: string;
  startedAt?: string;
  finishedAt?: string;
};

export type ReconstructClientOptions = {
  /** Origine de l'API Tadaaa (vide : même origine). */
  api: string;
  artifact: string;
  linkToken?: string;
  fetch?: typeof fetch;
};

export class ReconstructApiError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

export const RESULT_FILES = ["dataset.zip", "points.ply"] as const;
export type ResultFile = (typeof RESULT_FILES)[number];

export class ReconstructClient {
  private f: typeof fetch;

  constructor(private opts: ReconstructClientOptions) {
    this.f = opts.fetch ?? ((...a) => globalThis.fetch(...a));
  }

  url(path = ""): string {
    const base = (this.opts.api ?? "").replace(/\/+$/, "");
    const q = this.opts.linkToken ? `?k=${encodeURIComponent(this.opts.linkToken)}` : "";
    return `${base}/api/public/artifacts/${encodeURIComponent(this.opts.artifact)}/reconstructions${path}${q}`;
  }

  fileUrl(id: string, name: ResultFile): string {
    return this.url(`/${id}/files/${name}`);
  }

  /** Envoie le ZIP morceau par morceau ; `onProgress` reçoit la part envoyée (0..1). */
  async upload(zip: Blob, onProgress?: (ratio: number) => void, signal?: AbortSignal): Promise<ReconstructionStatus> {
    const start = (await this.call("POST", "", JSON.stringify({ size: zip.size }), "application/json", signal)) as {
      id: string;
      partBytes: number;
      parts: number;
    };
    let last: ReconstructionStatus = { id: start.id, state: "uploading", received: 0, parts: start.parts };
    for (let i = 0; i < start.parts; i++) {
      const part = zip.slice(i * start.partBytes, Math.min(zip.size, (i + 1) * start.partBytes));
      last = (await this.call("POST", `/${start.id}/parts/${i}`, part, "application/octet-stream", signal)) as ReconstructionStatus;
      onProgress?.((i + 1) / start.parts);
    }
    return last;
  }

  async status(id: string, signal?: AbortSignal): Promise<ReconstructionStatus> {
    return (await this.call("GET", `/${id}`, undefined, undefined, signal)) as ReconstructionStatus;
  }

  private async call(method: "GET" | "POST", path: string, body?: BodyInit, type?: string, signal?: AbortSignal): Promise<unknown> {
    const res = await this.f(this.url(path), {
      method,
      headers: type ? { "Content-Type": type } : undefined,
      body,
      signal,
    });
    let json: unknown = null;
    try {
      json = await res.json();
    } catch {
      json = null;
    }
    if (!res.ok) {
      const detail = json && typeof json === "object" ? ((json as Record<string, unknown>).detail ?? (json as Record<string, unknown>).message ?? (json as Record<string, unknown>).error) : null;
      throw new ReconstructApiError(res.status, typeof detail === "string" && detail ? detail : `erreur ${res.status}`);
    }
    return json;
  }
}
