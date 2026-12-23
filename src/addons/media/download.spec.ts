import { afterEach, describe, expect, it, vi } from "vitest";
import { PublisherManager } from "@supersoniks/concorde/utils";
import "./index";
import { textPayload, type SonicMediaDownload } from "./download";

const flush = () => new Promise((r) => setTimeout(r, 0));

describe("sonic-media-download auto", () => {
  afterEach(() => {
    document.body.innerHTML = "";
    vi.restoreAllMocks();
  });

  it("télécharge chaque nouveau média publié, pas celui présent au branchement", async () => {
    PublisherManager.get("dlAuto").set({ last: { url: "blob:ancien", mime: "image/png" } });
    const clicks: string[] = [];
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
      clicks.push(`${this.getAttribute("href")}|${this.download}`);
    });
    const el = document.createElement("sonic-media-download") as SonicMediaDownload;
    el.setAttribute("source", "dlAuto.last");
    el.setAttribute("filename", "abysse fini");
    el.setAttribute("auto", "");
    document.body.appendChild(el);
    await el.updateComplete;
    await flush();
    expect(clicks).toEqual([]);
    expect(el.shadowRoot?.querySelector("a[part=link]")).toBeNull();

    PublisherManager.get("dlAuto").set({ last: { url: "blob:nouveau", mime: "image/png" } });
    await flush();
    expect(clicks).toEqual(["blob:nouveau|abysse-fini.png"]);

    PublisherManager.get("dlAuto").set({ last: { url: "blob:nouveau", mime: "image/png" } });
    await flush();
    expect(clicks.length).toBe(1);
  });

  it("sans auto : lien affiché, aucun téléchargement spontané", async () => {
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    const el = document.createElement("sonic-media-download") as SonicMediaDownload;
    el.setAttribute("source", "dlManuel.last");
    document.body.appendChild(el);
    await el.updateComplete;
    PublisherManager.get("dlManuel").set({ last: { url: "blob:x", mime: "image/svg+xml" } });
    await flush();
    await el.updateComplete;
    expect(click).not.toHaveBeenCalled();
    expect(el.shadowRoot?.querySelector("a[part=link]")?.getAttribute("download")).toBe("creation.svg");
    PublisherManager.get("dlManuel").set({ last: { url: "blob:y", mime: "model/stl", name: "vase torsadé.stl" } });
    await flush();
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector("a[part=link]")?.getAttribute("download")).toBe("vase-torsad-.stl");
  });

  it("wait : seul le média demandé par un clic sur le contenu est téléchargé", async () => {
    const clicks: string[] = [];
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
      clicks.push(String(this.getAttribute("href")));
    });
    PublisherManager.get("dlWait").set({ last: { url: "blob:a", mime: "image/png" } });
    const el = document.createElement("sonic-media-download") as SonicMediaDownload;
    el.setAttribute("source", "dlWait.last");
    el.setAttribute("wait", "");
    const btn = document.createElement("button");
    el.appendChild(btn);
    document.body.appendChild(el);
    await el.updateComplete;
    await flush();
    PublisherManager.get("dlWait").set({ last: { url: "blob:b", mime: "image/png" } });
    await flush();
    expect(clicks).toEqual([]);
    btn.click();
    PublisherManager.get("dlWait").set({ last: { url: "blob:c", mime: "image/png" } });
    await flush();
    expect(clicks).toEqual(["blob:c"]);
    PublisherManager.get("dlWait").set({ last: { url: "blob:d", mime: "image/png" } });
    await flush();
    expect(clicks).toEqual(["blob:c"]);
    // Média produit pendant le clic lui-même (action synchrone du contenu).
    btn.addEventListener("click", () => PublisherManager.get("dlWait").set({ last: { url: "blob:e", mime: "image/png" } }), { once: true });
    btn.click();
    await flush();
    expect(clicks).toEqual(["blob:c", "blob:e"]);
  });

  it("wait : le clic du téléchargement lui-même ne réarme pas le composant", async () => {
    const urls: string[] = [];
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
      urls.push(String(this.getAttribute("href")));
      this.dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true, cancelable: true }));
    });
    const el = document.createElement("sonic-media-download") as SonicMediaDownload;
    el.setAttribute("source", "dlRearme.last");
    el.setAttribute("wait", "");
    const btn = document.createElement("button");
    el.appendChild(btn);
    document.body.appendChild(el);
    await el.updateComplete;
    PublisherManager.get("dlRearme").set({ last: { url: "blob:a", mime: "image/png" } });
    await flush();
    btn.click();
    PublisherManager.get("dlRearme").set({ last: { url: "blob:b", mime: "image/png" } });
    await flush();
    PublisherManager.get("dlRearme").set({ last: { url: "blob:c", mime: "image/png" } });
    await flush();
    expect(urls).toEqual(["blob:b"]);
  });

  it("enregistre un texte calculé par la page : SVG, G-code, texte, jamais une URL des données", async () => {
    let n = 0;
    const revoked: string[] = [];
    const blobs: Blob[] = [];
    const saved = { createObjectURL: URL.createObjectURL, revokeObjectURL: URL.revokeObjectURL };
    Object.assign(URL, {
      createObjectURL: (b: Blob) => { blobs.push(b); return `blob:texte-${++n}`; },
      revokeObjectURL: (u: string) => { revoked.push(u); },
    });
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="10mm" height="10mm"><path d="M0 0H10" stroke="#ff0000"/></svg>';
    PublisherManager.get("plancheDl").set({ svg, lib: "Bois 1" });
    const el = document.createElement("sonic-media-download") as SonicMediaDownload;
    el.setAttribute("source", "plancheDl.svg");
    el.setAttribute("filename", "boite-bois-1");
    document.body.appendChild(el);
    await el.updateComplete;
    await flush();
    await el.updateComplete;
    const a = el.shadowRoot?.querySelector("a[part=link]");
    expect(a?.getAttribute("href")).toBe("blob:texte-1");
    expect(a?.getAttribute("download")).toBe("boite-bois-1.svg");
    expect(blobs[0].type).toBe("image/svg+xml");
    const read = await new Promise<string>((ok) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.readAsText(blobs[0]); });
    expect(read).toBe(svg);

    // Même texte republié : même fichier ; nouveau texte : nouveau fichier, l'ancien est libéré.
    PublisherManager.get("plancheDl").set({ svg, lib: "Bois 1" });
    await flush();
    expect(n).toBe(1);
    PublisherManager.get("plancheDl").set({ svg: svg.replace("H10", "H5"), lib: "Bois 1" });
    await flush();
    expect(n).toBe(2);
    expect(revoked).toEqual(["blob:texte-1"]);

    // Une adresse venue des données n'est jamais suivie.
    PublisherManager.get("plancheDl").set({ svg: { url: "https://exemple.org/x.svg" } });
    await flush();
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector("a[part=link]")).toBeNull();
    expect(revoked).toEqual(["blob:texte-1", "blob:texte-2"]);
    el.remove();
    Object.assign(URL, saved);
  });

  it("enregistre un réseau décrit en JSON comme fichier .onnx, rien si la description est fausse", async () => {
    const blobs: Blob[] = [];
    const saved = { createObjectURL: URL.createObjectURL, revokeObjectURL: URL.revokeObjectURL };
    Object.assign(URL, { createObjectURL: (b: Blob) => `blob:onnx-${blobs.push(b)}`, revokeObjectURL: () => {} });
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const onnx = { inputs: [{ name: "x", shape: [1] }], outputs: [{ name: "y", shape: [1] }], nodes: [{ op: "Relu", inputs: ["x"], outputs: ["y"] }] };
    PublisherManager.get("onnxDl").set({ onnx, name: "net" });
    const el = document.createElement("sonic-media-download") as SonicMediaDownload;
    el.setAttribute("source", "onnxDl");
    document.body.appendChild(el);
    await el.updateComplete;
    await flush();
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector("a[part=link]")?.getAttribute("download")).toBe("net.onnx");
    expect(blobs[0].size).toBeGreaterThan(20);
    PublisherManager.get("onnxDl").set({ onnx: { ...onnx, nodes: [] }, name: "net" });
    await flush();
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector("a[part=link]")).toBeNull();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("aucun nœud"));
    el.remove();
    Object.assign(URL, saved);
  });

  it("déduit le type d'un texte", () => {
    expect(textPayload("<?xml version=\"1.0\"?>\n<svg viewBox=\"0 0 1 1\"></svg>")?.mime).toBe("image/svg+xml");
    expect(textPayload({ gcode: ["G21", "G0X1Y1"], name: "job" })).toEqual({ text: "G21\nG0X1Y1\n", mime: "text/x-gcode", name: "job" });
    expect(textPayload({ text: "a;b", mime: "text/csv" })?.mime).toBe("text/csv");
    expect(textPayload("x,y", "text/csv")?.mime).toBe("text/csv");
    expect(textPayload("")).toBeNull();
    expect(textPayload({ url: "blob:x" })).toBeNull();
    expect(textPayload(42)).toBeNull();
  });
});
