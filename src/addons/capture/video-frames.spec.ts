import { afterEach, describe, expect, it } from "vitest";
import { dp, set } from "@supersoniks/concorde/core/utils/PublisherProxy";
import { candidateTimes, meanAbsDiff, pickKeyframes, shrinkGray, type Candidate } from "./keyframes";
import { SonicVideoFrames, type VideoFramesState } from "./video-frames";

void SonicVideoFrames;

const thumb = (v: number) => new Uint8Array(16).fill(v);
const cand = (t: number, sharpness: number | null, th: Uint8Array | null = thumb(t * 10)): Candidate => ({ t, sharpness, thumb: th });

describe("instants candidats", () => {
  it("répartit les instants au milieu de tranches égales, sans toucher la fin", () => {
    const t = candidateTimes(10, 4);
    expect(t).toHaveLength(4);
    expect(t[0]).toBeGreaterThan(0);
    expect(t[3]).toBeLessThan(10);
    expect(t[1] - t[0]).toBeCloseTo(t[2] - t[1], 2);
  });

  it("ne propose rien pour une durée nulle ou infinie", () => {
    expect(candidateTimes(0, 10)).toEqual([]);
    expect(candidateTimes(Infinity, 10)).toEqual([]);
    expect(candidateTimes(5, 0)).toEqual([]);
  });
});

describe("vignettes", () => {
  it("réduit par moyenne de blocs et mesure l'écart moyen", () => {
    const w = 4, h = 2;
    const g = new Uint8Array([0, 0, 255, 255, 0, 0, 255, 255]);
    const s = shrinkGray(g, w, h, 2);
    expect([s.width, s.height]).toEqual([2, 1]);
    expect(Array.from(s.data)).toEqual([0, 255]);
    expect(meanAbsDiff(thumb(10), thumb(14))).toBe(4);
    expect(meanAbsDiff(thumb(1), new Uint8Array(3))).toBe(Infinity);
    expect(meanAbsDiff(null, thumb(1))).toBe(Infinity);
  });
});

describe("choix des images", () => {
  it("garde la plus nette de chaque tranche, dans l'ordre du temps", () => {
    const c = [cand(0, 50), cand(1, 200), cand(2, 90), cand(3, 60), cand(4, 300), cand(5, 10)];
    const r = pickKeyframes(c, { count: 2, minSharpness: 0, minChange: 0 });
    expect(r.picked).toEqual([1, 4]);
    expect(r.blurry).toBe(0);
  });

  it("saute les tranches toutes floues", () => {
    const c = [cand(0, 10), cand(1, 20), cand(2, 100), cand(3, 80)];
    const r = pickKeyframes(c, { count: 2, minSharpness: 40, minChange: 0 });
    expect(r.picked).toEqual([2]);
    expect(r.blurry).toBe(1);
  });

  it("écarte les images sans mouvement depuis la dernière gardée", () => {
    const same = thumb(100);
    const c = [cand(0, 100, same), cand(1, 100, same), cand(2, 100, thumb(101)), cand(3, 100, thumb(140))];
    const r = pickKeyframes(c, { count: 4, minSharpness: 0, minChange: 3 });
    expect(r.picked).toEqual([0, 3]);
    expect(r.still).toBe(2);
  });

  it("ne demande pas plus d'images que de candidats, et garde les candidats non mesurés", () => {
    const c = [cand(0, null, null), cand(1, null, null)];
    const r = pickKeyframes(c, { count: 10, minSharpness: 40, minChange: 3 });
    expect(r.picked).toEqual([0, 1]);
  });
});

describe("sonic-video-frames", () => {
  const els: HTMLElement[] = [];
  afterEach(() => { for (const e of els.splice(0)) e.remove(); });

  const mount = async (attrs: Record<string, string>) => {
    const el = document.createElement("sonic-video-frames") as SonicVideoFrames;
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    document.body.append(el);
    els.push(el);
    await el.updateComplete;
    return el;
  };
  const state = (key: string) => (dp(key) as unknown as { get: () => VideoFramesState }).get();

  it("publie un état vide sous <id>State", async () => {
    await mount({ id: "vfA", source: "vfA_src" });
    expect(state("vfAState").status).toBe("idle");
    expect(state("vfAState").frames).toEqual([]);
  });

  it("refuse une vidéo qui ne vient pas de la page", async () => {
    await mount({ id: "vfB", source: "vfB_src" });
    set("vfB_src", { url: "https://exemple.org/film.mp4" });
    expect(state("vfBState").status).toBe("error");
    expect(state("vfBState").error).toMatch(/blob:/);
  });

  it("signale l'absence de vidéo à l'extraction", async () => {
    const el = await mount({ id: "vfC", control: "vfC_ctl" });
    set("vfC_ctl", { extract: 0 });
    set("vfC_ctl", { extract: 1 });
    await Promise.resolve();
    expect(state("vfCState").status).toBe("error");
    expect(state("vfCState").error).toMatch(/aucune vidéo/);
    el.remove();
  });

  it("accepte une vidéo blob: sans l'extraire tant qu'on ne le demande pas", async () => {
    await mount({ id: "vfD", source: "vfD_src", "out-data-provider": "vfD_etat" });
    set("vfD_src", { url: "blob:x/film", name: "salon.mp4" });
    expect(state("vfD_etat").status).toBe("idle");
    expect(state("vfD_etat").error).toBeNull();
  });
});
