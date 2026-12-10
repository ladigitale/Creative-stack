import { afterEach, describe, expect, it, vi } from "vitest";
import { dp, set } from "@supersoniks/concorde/core/utils/PublisherProxy";
import "./index";
import { fileKind, type SonicFileOpen } from "./file-open";
import { registerStore, unregisterStore, type SonicActionMessage } from "../interactive/registry";
import { isVector, type SonicStill } from "./still";

const tick = () => new Promise((r) => setTimeout(r, 0));
const settle = async () => {
  for (let i = 0; i < 8; i++) await tick();
};

/** jsdom ne décode pas les images : Image simulée qui réussit ou échoue selon l'URL. */
function stubImage(w = 40, h = 20) {
  class FakeImage {
    naturalWidth = w;
    naturalHeight = h;
    width = w;
    height = h;
    crossOrigin = "";
    onload: (() => void) | null = null;
    onerror: (() => void) | null = null;
    set src(v: string) {
      setTimeout(() => (/broken/.test(v) ? this.onerror?.() : this.onload?.()), 0);
    }
  }
  vi.stubGlobal("Image", FakeImage);
  HTMLCanvasElement.prototype.getContext = vi.fn(() => ({ drawImage: vi.fn() })) as never;
}

afterEach(() => {
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
});

describe("sonic-still", () => {
  it("charge une URL sûre, expose canvas, frameSeq et état", async () => {
    stubImage();
    const el = document.createElement("sonic-still") as SonicStill;
    el.id = "imgA";
    document.body.append(el);
    expect(el.getFrameCanvas()).toBeNull();
    el.src = "/a.png";
    await settle();
    expect(el.getFrameCanvas()).not.toBeNull();
    expect(el.frameSeq).toBe(1);
    expect(el.getState()).toMatchObject({ status: "ready", width: 40, height: 20 });
    expect((dp("imgAState").get() as { status: string }).status).toBe("ready");
  });

  it("refuse javascript: et http:", async () => {
    stubImage();
    const el = document.createElement("sonic-still") as SonicStill;
    document.body.append(el);
    expect(await el.loadUrl("javascript:alert(1)")).toBe(false);
    expect(await el.loadUrl("http://x.test/a.png")).toBe(false);
    expect(el.getState().status).toBe("error");
  });

  it("pixellise un SVG au côté long de vector-size (plafonné par max-size), pas une image bitmap", async () => {
    stubImage(380, 285);
    const el = document.createElement("sonic-still") as SonicStill;
    el.setAttribute("vector-size", "2880");
    document.body.append(el);
    await el.loadUrl("data:image/svg+xml;base64,PHN2Zy8+");
    expect(el.getState()).toMatchObject({ width: 2880, height: 2160 });
    await el.loadRef({ url: "blob:http://x.test/1", mime: "image/svg+xml" });
    expect(el.getState().width).toBe(2880);
    await el.loadUrl("/a.png");
    expect(el.getState()).toMatchObject({ width: 380, height: 285 });
    el.maxSize = 1000;
    await el.loadUrl("/b.svg?v=2");
    expect(el.getState()).toMatchObject({ width: 1000, height: 750 });
  });

  it("isVector reconnaît data:image/svg+xml, .svg et le type déclaré", () => {
    expect(isVector("data:image/svg+xml;utf8,<svg/>")).toBe(true);
    expect(isVector("/d/a.svg#x")).toBe(true);
    expect(isVector("blob:http://x/1", "image/svg+xml")).toBe(true);
    expect(isVector("data:image/png;base64,AA")).toBe(false);
    expect(isVector("/a.svg.png")).toBe(false);
  });

  it("signale une image illisible", async () => {
    stubImage();
    const el = document.createElement("sonic-still") as SonicStill;
    document.body.append(el);
    expect(await el.loadUrl("/broken.png")).toBe(false);
    expect(el.getState().error).toMatch(/illisible/);
  });

  it("réduit une image plus grande que max-size", async () => {
    stubImage(1000, 500);
    const el = document.createElement("sonic-still") as SonicStill;
    el.maxSize = 100;
    document.body.append(el);
    await el.loadUrl("/big.png");
    expect(el.getState()).toMatchObject({ width: 100, height: 50 });
  });

  it("suit un SonicMediaRef publié dans un DataProvider (gelé par Concorde 6)", async () => {
    stubImage();
    const el = document.createElement("sonic-still") as SonicStill;
    el.inDataProvider = "imgIn";
    document.body.append(el);
    await settle();
    set("imgIn", { url: "/b.png" });
    await settle();
    expect(el.getState().status).toBe("ready");
  });

  it("une seconde image remplace la première (la plus récente gagne)", async () => {
    stubImage();
    const el = document.createElement("sonic-still") as SonicStill;
    document.body.append(el);
    const first = el.loadUrl("/broken.png");
    const second = el.loadUrl("/ok.png");
    await Promise.all([first, second]);
    expect(el.getState().status).toBe("ready");
  });

  it("garde l'URL publiée dans ref-provider après son retrait de la page", async () => {
    stubImage();
    URL.createObjectURL = vi.fn(() => "blob:test/still");
    const revoke = vi.fn();
    URL.revokeObjectURL = revoke;
    const el = document.createElement("sonic-still") as SonicStill;
    el.refProvider = "stillRefKeep";
    document.body.append(el);
    expect(await el.loadFile(new Blob(["x"], { type: "image/png" }))).toBe(true);
    el.remove();
    expect(revoke).not.toHaveBeenCalledWith("blob:test/still");
  });

  it("refuse un fichier qui n'est pas une image", async () => {
    stubImage();
    const el = document.createElement("sonic-still") as SonicStill;
    document.body.append(el);
    expect(await el.loadFile(new Blob(["a"], { type: "text/plain" }))).toBe(false);
  });
});

describe("sonic-file-open", () => {
  it("classe les fichiers par type", () => {
    expect(fileKind("image/png")).toBe("image");
    expect(fileKind("audio/wav")).toBe("audio");
    expect(fileKind("", "data.csv")).toBe("text");
    expect(fileKind("application/zip")).toBe("other");
  });

  it("publie un SonicMediaRef et le texte d'un CSV", async () => {
    URL.createObjectURL = vi.fn(() => "blob:test/1");
    URL.revokeObjectURL = vi.fn();
    const el = document.createElement("sonic-file-open") as SonicFileOpen;
    el.refProvider = "fileRef";
    el.id = "fo";
    document.body.append(el);
    const ok = await el.openFile(new File(["a,b\n1,2"], "d.csv", { type: "text/csv" }));
    await settle();
    expect(ok).toBe(true);
    expect(el.getState()).toMatchObject({ name: "d.csv", kind: "text", text: "a,b\n1,2" });
    expect((dp("fileRef").get() as { url: string }).url).toBe("blob:test/1");
  });

  it("target : envoie une action au store quand le fichier est ouvert (payload complétée par file)", async () => {
    URL.createObjectURL = vi.fn(() => "blob:test/2");
    URL.revokeObjectURL = vi.fn();
    const got: SonicActionMessage[] = [];
    registerStore({ id: "foStore", dispatch: (a: SonicActionMessage) => got.push(a) } as never);
    const el = document.createElement("sonic-file-open") as SonicFileOpen;
    el.target = "foStore";
    el.actionType = "go";
    el.payload = '{"e": "type"}';
    document.body.append(el);
    expect(await el.openFile(new File(["x"], "n.txt", { type: "text/plain" }))).toBe(true);
    expect(got).toHaveLength(1);
    expect(got[0]).toMatchObject({ type: "go", payload: { e: "type", file: { name: "n.txt", kind: "text" } } });
    // Refusé : aucune action.
    el.maxBytes = 0;
    expect(await el.openFile(new File(["xy"], "m.txt", { type: "text/plain" }))).toBe(false);
    expect(got).toHaveLength(1);
    unregisterStore("foStore");
  });

  it("garde l'URL publiée dans ref-provider quand le bouton quitte la page (écran suivant)", async () => {
    stubImage();
    URL.createObjectURL = vi.fn(() => "blob:test/3");
    const revoke = vi.fn();
    URL.revokeObjectURL = revoke;
    const el = document.createElement("sonic-file-open") as SonicFileOpen;
    el.refProvider = "fileRefKeep";
    document.body.append(el);
    expect(await el.openFile(new File(["x"], "p.png", { type: "image/png" }))).toBe(true);
    el.remove();
    expect(revoke).not.toHaveBeenCalledWith("blob:test/3");
    expect((dp("fileRefKeep").get() as { url: string }).url).toBe("blob:test/3");
  });

  it("sans ref-provider, révoque son URL en quittant la page", async () => {
    stubImage();
    URL.createObjectURL = vi.fn(() => "blob:test/4");
    const revoke = vi.fn();
    URL.revokeObjectURL = revoke;
    const el = document.createElement("sonic-file-open") as SonicFileOpen;
    document.body.append(el);
    expect(await el.openFile(new File(["x"], "p.png", { type: "image/png" }))).toBe(true);
    el.remove();
    expect(revoke).toHaveBeenCalledWith("blob:test/4");
  });

  it("refuse un fichier trop gros", async () => {
    const el = document.createElement("sonic-file-open") as SonicFileOpen;
    el.maxBytes = 2;
    document.body.append(el);
    expect(await el.openFile(new File(["abc"], "x.txt", { type: "text/plain" }))).toBe(false);
    expect(el.getState().error).toMatch(/volumineux/);
  });
});
