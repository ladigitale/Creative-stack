import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { get, set } from "@supersoniks/concorde/core/utils/PublisherProxy";
import "./reconstruct";
import { labelOf, overallProgress, type ReconstructOutState, type SonicReconstruct } from "./reconstruct";
import { ReconstructApiError, ReconstructClient } from "./client";

type Call = { url: string; method: string; type?: string; size?: number; body?: unknown };

/** API de reconstruction factice : répond selon la méthode et la fin du chemin. */
function fakeApi(handler: (method: string, path: string, body: unknown) => { status?: number; json: unknown }) {
  const calls: Call[] = [];
  const f = (async (url: string, init: RequestInit = {}) => {
    if (url.startsWith("blob:")) return { ok: true, status: 200, blob: async () => new Blob(["PK\x03\x04photos"], { type: "application/zip" }) } as Response;
    const method = init.method ?? "GET";
    const path = new URL(url, "http://x").pathname.split("/reconstructions")[1] ?? "";
    const type = (init.headers as Record<string, string> | undefined)?.["Content-Type"];
    let body: unknown = init.body;
    if (type === "application/json") body = JSON.parse(String(init.body));
    calls.push({ url, method, type, size: init.body instanceof Blob ? init.body.size : undefined, body });
    const r = handler(method, path, body);
    const status = r.status ?? 200;
    return { ok: status < 400, status, json: async () => r.json } as Response;
  }) as unknown as typeof fetch;
  return { f, calls };
}

const ID = "0123456789abcdef0123456789abcdef";

describe("ReconstructClient", () => {
  it("envoie le ZIP en morceaux ordonnés puis lit l'état", async () => {
    const { f, calls } = fakeApi((m, p) => {
      if (m === "POST" && p === "") return { status: 201, json: { id: ID, state: "uploading", partBytes: 4, parts: 3 } };
      if (m === "POST" && p.startsWith(`/${ID}/parts/`)) {
        const n = Number(p.split("/").pop());
        return { json: n < 2 ? { id: ID, state: "uploading", received: n + 1, parts: 3 } : { id: ID, state: "queued", position: 1, images: 9 } };
      }
      return { json: { id: ID, state: "running", step: "points", progress: 0.2 } };
    });
    const c = new ReconstructClient({ api: "https://api.test/", artifact: "atelier", linkToken: "s3cr3t", fetch: f });
    const ratios: number[] = [];
    const st = await c.upload(new Blob(["0123456789"]), (r) => ratios.push(r));
    expect(st.state).toBe("queued");
    expect(calls[0]).toMatchObject({ method: "POST", type: "application/json", body: { size: 10 } });
    expect(calls[0].url).toBe("https://api.test/api/public/artifacts/atelier/reconstructions?k=s3cr3t");
    expect(calls.slice(1).map((c) => [c.url.split("/reconstructions")[1], c.size, c.type])).toEqual([
      [`/${ID}/parts/0?k=s3cr3t`, 4, "application/octet-stream"],
      [`/${ID}/parts/1?k=s3cr3t`, 4, "application/octet-stream"],
      [`/${ID}/parts/2?k=s3cr3t`, 2, "application/octet-stream"],
    ]);
    expect(ratios).toEqual([1 / 3, 2 / 3, 1]);
    expect((await c.status(ID)).step).toBe("points");
    expect(c.fileUrl(ID, "points.ply")).toBe(`https://api.test/api/public/artifacts/atelier/reconstructions/${ID}/files/points.ply?k=s3cr3t`);
  });

  it("remonte le détail des erreurs de l'API", async () => {
    const { f } = fakeApi(() => ({ status: 503, json: { detail: "File d’attente pleine" } }));
    const c = new ReconstructClient({ api: "", artifact: "atelier", fetch: f });
    await expect(c.upload(new Blob(["x"]))).rejects.toMatchObject({ status: 503, message: "File d’attente pleine" });
    await expect(c.status(ID)).rejects.toBeInstanceOf(ReconstructApiError);
  });
});

describe("libellés et avancement", () => {
  it("donne l'étape en français et un avancement monotone", () => {
    expect(labelOf("running", "appariement")).toBe("Appariement des photos");
    expect(labelOf("queued", null)).toBe("En file d’attente");
    expect(overallProgress("uploading", 0.5, 0)).toBeCloseTo(0.075);
    expect(overallProgress("queued", 1, 0)).toBeCloseTo(0.15);
    expect(overallProgress("running", 1, 0.5)).toBeCloseTo(0.575);
    expect(overallProgress("done", 1, 0)).toBe(1);
  });
});

describe("sonic-reconstruct", () => {
  let worker: { state: string; step?: string; progress?: number; files?: string[] };

  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
    worker = { state: "queued" };
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    document.body.innerHTML = "";
  });

  function mount(attrs: Record<string, string>) {
    const api = fakeApi((m, p) => {
      if (m === "POST" && p === "") return { status: 201, json: { id: ID, state: "uploading", partBytes: 1 << 24, parts: 1 } };
      if (m === "POST") return { json: { id: ID, state: "queued", position: 2, images: 12 } };
      return { json: { id: ID, images: 12, ...worker } };
    });
    vi.stubGlobal("fetch", api.f);
    const el = document.createElement("sonic-reconstruct") as SonicReconstruct;
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    document.body.append(el);
    return { el, calls: api.calls };
  }

  const state = (name = "recoState") => get(name) as ReconstructOutState;

  it("envoie sur commande, suit la file puis publie le nuage de points et le jeu COLMAP", async () => {
    set("recoZip", { url: "blob:zip-1", name: "atelier.zip", mime: "application/zip" });
    set("recoCtl", { send: 0 });
    const { calls } = mount({ id: "reco", artifact: "atelier-photos", api: "https://api.test", source: "recoZip", control: "recoCtl" });
    await vi.advanceTimersByTimeAsync(0);
    expect(state().status).toBe("idle");
    expect(calls).toHaveLength(0);

    set("recoCtl", { send: 1 });
    await vi.advanceTimersByTimeAsync(0);
    expect(state().error).toBe(null);
    expect(state()).toMatchObject({ status: "queued", position: 2, images: 12, uploaded: 1, id: ID });
    expect(localStorage.getItem("sonic-reconstruct:atelier-photos:reco")).toBe(ID);

    worker = { state: "running", step: "reconstruction", progress: 0.8 };
    await vi.advanceTimersByTimeAsync(3000);
    expect(state()).toMatchObject({ status: "running", label: "Placement des photos en 3D" });
    expect(state().progress).toBeCloseTo(0.15 + 0.85 * 0.8);

    worker = { state: "done", progress: 1, files: ["dataset.zip", "points.ply"] };
    await vi.advanceTimersByTimeAsync(3000);
    const done = state();
    expect(done.status).toBe("done");
    expect(done.asset).toEqual({ kind: "splat", format: "ply", flip: true, url: `https://api.test/api/public/artifacts/atelier-photos/reconstructions/${ID}/files/points.ply`, name: "reconstruction-01234567-points.ply" });
    expect(done.dataset?.url).toContain("/files/dataset.zip");
    const n = calls.length;
    await vi.advanceTimersByTimeAsync(10000);
    expect(calls.length).toBe(n);
  });

  it("reprend la tâche mémorisée au rechargement et oublie une tâche expirée", async () => {
    localStorage.setItem("sonic-reconstruct:atelier-photos:reco", ID);
    worker = { state: "running", step: "points", progress: 0.1 };
    mount({ id: "reco", artifact: "atelier-photos", api: "https://api.test" });
    await vi.advanceTimersByTimeAsync(0);
    expect(state()).toMatchObject({ status: "running", step: "points", id: ID });

    vi.stubGlobal("fetch", fakeApi(() => ({ status: 404, json: { detail: "Reconstruction introuvable" } })).f);
    await vi.advanceTimersByTimeAsync(3000);
    expect(state().status).toBe("expired");
    expect(localStorage.getItem("sonic-reconstruct:atelier-photos:reco")).toBeNull();
  });

  it("refuse d'envoyer sans artefact (aperçu) ou sans ZIP", async () => {
    set("ctlA", { send: 0 });
    mount({ id: "a", control: "ctlA", source: "rienA" });
    set("ctlA", { send: 1 });
    await vi.advanceTimersByTimeAsync(0);
    expect(state("aState")).toMatchObject({ status: "error", error: expect.stringContaining("aperçu") });

    set("ctlB", { send: 0 });
    mount({ id: "b", artifact: "atelier-photos", control: "ctlB", source: "rienB" });
    set("ctlB", { send: 1 });
    await vi.advanceTimersByTimeAsync(0);
    expect(state("bState")).toMatchObject({ status: "error", error: expect.stringContaining("aucun ZIP") });
  });
});
