import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { set } from "@supersoniks/concorde/core/utils/PublisherProxy";
import { paintImage } from "./painterly";
import { illustrateImage } from "./illustrate";
import { hatchImage } from "./hatch";
import { watercolorImage } from "./aquarelle";
import { runPainterly } from "./painterly-run";
import { PAINTERLY_WORKER_SOURCE } from "./painterly-worker-source";
import { CancelledError, PainterlyRunner } from "./painterly-worker";
import "./painterly-element";
import type { PainterlyState, SonicPainterly } from "./painterly-element";

/** Image de test : moitié gauche bleue, moitié droite orange, un disque blanc au centre. */
function image(w = 120, h = 90) {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    const disc = Math.hypot(x - w / 2, y - h / 2) < 15;
    const c = disc ? [255, 255, 255] : x < w / 2 ? [30, 60, 200] : [240, 140, 30];
    data[i] = c[0]; data[i + 1] = c[1]; data[i + 2] = c[2]; data[i + 3] = 255;
  }
  return { width: w, height: h, data };
}

/** Masque alpha du disque blanc de `image()`. */
function discMask(w = 120, h = 90) {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    data[i] = data[i + 1] = data[i + 2] = 255;
    data[i + 3] = Math.hypot(x - w / 2, y - h / 2) < 16 ? 255 : 0;
  }
  return { width: w, height: h, data };
}

const sha = (v: unknown) => createHash("sha256").update(JSON.stringify(v)).digest("hex");

/**
 * Empreintes des résultats du calcul synchrone d'origine (avant le worker), pour ces réglages : le worker, les
 * crochets d'avancement et le repli doivent donner exactement le même jeu de gestes.
 */
const CASES = [
  { opts: { maxSide: 120, seed: 3, style: "huile" as const, maxStrokes: 3000 }, sha: "3de81d762c1a4027698c30a97830cefb4065c2d131c3267cb1e8491f6259a817", run: paintImage },
  { opts: { maxSide: 120, seed: 3, style: "illustration" as const }, sha: "d48a28087866185bf18ae2bdbd55ec9f3a9e86a8d5f90b2d6d99857511bbd675", run: illustrateImage },
  { opts: { maxSide: 120, seed: 3, style: "realiste" as const, optimizeMs: 0 }, sha: "f6b0a74773c870b21a20a6ec9e1ab1192f3ead59ead0cd8c4b368a24b8456589", run: illustrateImage },
  { opts: { maxSide: 120, seed: 3, style: "hachures" as const }, sha: "68b33a15303854e82dc0e00e2d52b2eefeb872553259749d6bfffc665368e31a", run: hatchImage },
  { opts: { maxSide: 120, seed: 3, style: "aquarelle" as const }, sha: "fedae8b42bde40b722c3e2de2406961f35765d67329dccb3bf6c03e42f70c07e", run: watercolorImage },
];

/** Faux Worker : exécute le script généré dans une portée isolée, de façon asynchrone. */
class FakeWorker {
  static created = 0;
  onmessage: ((e: MessageEvent) => void) | null = null;
  onerror: ((e: ErrorEvent) => void) | null = null;
  terminated = false;
  private scope: { onmessage: ((e: { data: unknown }) => void) | null; postMessage: (m: unknown) => void };
  constructor() {
    FakeWorker.created++;
    this.scope = { onmessage: null, postMessage: (m) => setTimeout(() => !this.terminated && this.onmessage?.({ data: m } as MessageEvent)) };
    new Function("self", PAINTERLY_WORKER_SOURCE)(this.scope);
  }
  postMessage(m: unknown) { setTimeout(() => !this.terminated && this.scope.onmessage?.({ data: m })); }
  terminate() { this.terminated = true; }
}

function withFakeWorker() {
  const g = globalThis as unknown as { Worker?: unknown };
  const prev = { worker: g.Worker, create: URL.createObjectURL, revoke: URL.revokeObjectURL };
  g.Worker = FakeWorker;
  URL.createObjectURL = () => "blob:test";
  URL.revokeObjectURL = () => {};
  return () => {
    g.Worker = prev.worker;
    URL.createObjectURL = prev.create;
    URL.revokeObjectURL = prev.revoke;
  };
}

describe("sonic-painterly : Web Worker", () => {
  it("le script du worker est à jour avec painterly.ts, illustrate.ts, hatch.ts et aquarelle.ts", () => {
    const script = resolve(process.cwd(), "scripts/build-painterly-worker.mjs");
    expect(() => execFileSync(process.execPath, [script, "--check"], { stdio: "pipe" })).not.toThrow();
  });

  it("déterministe : le worker donne le jeu du calcul synchrone d'origine, octet pour octet", async () => {
    const restore = withFakeWorker();
    try {
      for (const c of CASES) {
        const sync = c.run(image(), c.opts);
        expect(sha(sync)).toBe(c.sha);
        const runner = new PainterlyRunner(true);
        const progress: number[] = [];
        const out = await runner.run(image(), c.opts, (p) => progress.push(p));
        expect(runner.engine).toBe("worker");
        expect(out.doc).toBe(JSON.stringify({ width: sync.width, height: sync.height, strokes: sync.strokes }));
        expect(out).toMatchObject({ width: sync.width, height: sync.height, strokes: sync.strokes.length, layers: sync.layers, error: sync.error });
        // Deux calculs de suite : même jeu.
        expect((await runner.run(image(), c.opts)).doc).toBe(out.doc);
        runner.dispose();
      }
    } finally {
      restore();
    }
  });

  it("masque du sujet : transféré au worker (ArrayBuffer), même jeu que le calcul synchrone, dans les cinq styles", async () => {
    const restore = withFakeWorker();
    const posted: { mask?: { data: unknown }; opts: Record<string, unknown> }[] = [];
    const post = FakeWorker.prototype.postMessage;
    FakeWorker.prototype.postMessage = function (this: FakeWorker, m: unknown, transfer?: unknown[]) {
      const job = m as { mask?: { data: unknown }; opts: Record<string, unknown> };
      posted.push(job);
      if (job.mask) expect(transfer).toContain(job.mask.data);
      return post.call(this, m);
    };
    try {
      for (const c of CASES) {
        const mask = discMask();
        const opts = { ...c.opts, backgroundMode: "retirer" as const, mask };
        const sync = c.run(image(), opts);
        const runner = new PainterlyRunner(true);
        const out = await runner.run(image(), opts);
        expect(runner.engine).toBe("worker");
        expect(out.doc).toBe(JSON.stringify({ width: sync.width, height: sync.height, strokes: sync.strokes }));
        expect(out.subject).toBeCloseTo(sync.subject!, 6);
        // le masque voyage à part (pas dans les réglages), en ArrayBuffer ; celui de l'appelant reste intact
        const job = posted[posted.length - 1];
        expect(job.opts.mask).toBeUndefined();
        expect(job.mask!.data).toBeInstanceOf(ArrayBuffer);
        expect(mask.data.length).toBe(120 * 90 * 4);
        runner.dispose();
      }
    } finally {
      FakeWorker.prototype.postMessage = post;
      restore();
    }
  });

  it("l'élément lit background-mode et peint avec un masque : état subject", async () => {
    const restore = withFakeWorker();
    try {
      const el = document.createElement("sonic-painterly") as SonicPainterly;
      for (const [k, v] of Object.entries({ "paint-style": "huile", "max-side": "80", "background-mode": "retirer" })) el.setAttribute(k, v);
      document.body.appendChild(el);
      await el.updateComplete;
      expect(el.options().backgroundMode).toBe("retirer");
      const n = await el.paintPixels(image(), discMask());
      expect(n).toBeGreaterThan(0);
      expect(el.getState().subject).toBeGreaterThan(0.05);
      await el.paintPixels(image());
      expect(el.getState().subject).toBe(0);
      el.remove();
    } finally {
      restore();
    }
  });

  /** Avancement : de 0 à 1, sans recul ni saut de plus de 0,15 ; le plan d'étapes va jusqu'au bout (≥ 0,9 avant 1). */
  const expectSmooth = (seen: number[]) => {
    expect(seen[0]).toBe(0);
    expect(seen[seen.length - 1]).toBe(1);
    for (let i = 1; i < seen.length; i++) {
      expect(seen[i]).toBeGreaterThanOrEqual(seen[i - 1]);
      expect(seen[i] - seen[i - 1]).toBeLessThanOrEqual(0.15);
    }
    expect(seen[seen.length - 2]).toBeGreaterThanOrEqual(0.9);
  };

  it("huile : avancement régulier (pondéré par le coût des étapes), sans recul ni saut de plus de 0,15", () => {
    for (const opts of [{ maxSide: 120, seed: 3 }, { maxSide: 120, seed: 3, detail: 1, layers: 7 }]) {
      const seen: number[] = [];
      runPainterly(image(), { ...opts, style: "huile" }, { progress: (p) => seen.push(p) });
      expectSmooth(seen);
    }
  });

  it("réaliste et illustration : avancement régulier (réglages par défaut, préparation comprise)", () => {
    for (const opts of [
      { style: "realiste" as const }, { style: "realiste" as const, optimizeMs: 0 }, { style: "illustration" as const },
      { style: "illustration" as const, detail: 1 }, { style: "realiste" as const, prepare: "bilateral" as const, optimizeMs: 0 },
    ]) {
      const seen: number[] = [];
      runPainterly(image(), { maxSide: 120, seed: 3, ...opts }, { progress: (p) => seen.push(p) });
      expectSmooth(seen);
    }
  });

  it("publie l'avancement, croissant de 0 à 1", () => {
    const seen: number[] = [];
    runPainterly(image(), { maxSide: 120, seed: 3, style: "huile" }, { progress: (p) => seen.push(p) });
    expect(seen[0]).toBe(0);
    expect(seen[seen.length - 1]).toBe(1);
    expect(seen.length).toBeGreaterThan(10);
    for (let i = 1; i < seen.length; i++) expect(seen[i]).toBeGreaterThanOrEqual(seen[i - 1]);
    const ill: number[] = [];
    runPainterly(image(), { maxSide: 120, seed: 3, style: "illustration" }, { progress: (p) => ill.push(p) });
    expect(ill[0]).toBe(0);
    expect(ill[ill.length - 1]).toBe(1);
    for (let i = 1; i < ill.length; i++) expect(ill[i]).toBeGreaterThanOrEqual(ill[i - 1]);
  });

  it("cancel() arrête le worker et rejette le calcul ; un nouveau calcul remplace le précédent", async () => {
    const restore = withFakeWorker();
    try {
      const runner = new PainterlyRunner(true);
      const first = runner.run(image(), { maxSide: 120, style: "huile" });
      expect(runner.running).toBe(true);
      expect(runner.cancel()).toBe(true);
      await expect(first).rejects.toBeInstanceOf(CancelledError);
      expect(runner.running).toBe(false);
      expect(runner.cancel()).toBe(false);
      const a = runner.run(image(), { maxSide: 80, style: "huile" });
      const b = runner.run(image(), { maxSide: 80, style: "huile", seed: 4 });
      await expect(a).rejects.toBeInstanceOf(CancelledError);
      await expect(b).resolves.toMatchObject({ width: 1000 });
      runner.dispose();
    } finally {
      restore();
    }
  });

  it("sans Worker, repli sur le fil principal (même résultat)", async () => {
    const runner = new PainterlyRunner(true);
    const out = await runner.run(image(), CASES[0].opts);
    expect(runner.engine).toBe("main");
    const sync = paintImage(image(), CASES[0].opts);
    expect(out.doc).toBe(JSON.stringify({ width: sync.width, height: sync.height, strokes: sync.strokes }));
  });

  it("l'élément publie phase « calcul » et progress, puis ready ; control.cancel l'arrête (cancelled)", async () => {
    const restore = withFakeWorker();
    try {
      set("ptCtl", { paint: 0, cancel: 0 });
      const el = document.createElement("sonic-painterly") as SonicPainterly;
      for (const [k, v] of Object.entries({ control: "ptCtl", "out-data-provider": "ptState", "paint-style": "huile", "max-side": "80" })) el.setAttribute(k, v);
      const states: PainterlyState[] = [];
      el.addEventListener("painterly-state", (e) => states.push((e as CustomEvent<PainterlyState>).detail));
      document.body.appendChild(el);
      await el.updateComplete;
      // Pixels donnés directement (jsdom n'a pas de canvas 2D) : même calcul que `paint()`.
      const n = await el.paintPixels(image());
      expect(n).toBeGreaterThan(0);
      expect(states.some((s) => s.status === "working" && s.phase === "calcul" && s.progress === 0)).toBe(true);
      expect(el.getState()).toMatchObject({ status: "ready", phase: "", progress: 1, engine: "worker", strokes: n });
      // Arrêt pendant le calcul.
      const pending = el.paintPixels(image());
      await new Promise((r) => setTimeout(r, 1));
      expect(el.getState().status).toBe("working");
      set("ptCtl", { paint: 0, cancel: 1 });
      await expect(pending).resolves.toBe(0);
      expect(el.getState()).toMatchObject({ status: "cancelled", phase: "" });
      el.remove();
    } finally {
      restore();
    }
  });
});
