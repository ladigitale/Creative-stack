import { afterEach, describe, expect, it } from "vitest";
import { get, set } from "@supersoniks/concorde/core/utils/PublisherProxy";
import { isSafeVar } from "../interactive";
import { MAX_DESIGN_LENGTH, parseDesignMd } from "./design-md";
import { contrastRatio, deriveTheme, themeFromDesign } from "./theme";
import "./theme-colors";

const SALLE = `---
version: alpha
name: Salle-design-analysis
description: "Une salle : rouge, crème, encre"
colors:
  primary: "#c8102e"
  on-primary: "#ffffff"
  canvas: '#fbf6ec'   # crème
  ink: #1a1410
  surface-dark: "#15100c"
  on-dark: "#fbf6ec"
  error: "{colors.primary}"
typography:
  display-xl:
    fontFamily: "Anton, sans-serif"
    fontSize: 80px
  body:
    fontFamily: Work Sans
rounded:
  md: 8px
  lg: 1.5rem
  pill: 9999px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    rounded: "{rounded.pill}"
---

## Overview
colors: ceci n'est pas un jeton
`;
const tokens = (t: string) => {
  const r = parseDesignMd(t);
  if (!r.tokens) throw new Error(r.error);
  return r.tokens;
};

describe("parseDesignMd", () => {
  it("lit couleurs, renvois, arrondis et polices", () => {
    expect(tokens(SALLE)).toMatchObject({
      name: "Salle", canvas: "#fbf6ec", ink: "#1a1410", primary: "#c8102e", onPrimary: "#ffffff", danger: "#c8102e",
      altCanvas: "#15100c", altInk: "#fbf6ec", rounded: "8px", roundedLg: "1.5rem", roundedButton: "999px",
      fonts: { headings: "Anton", body: "Work Sans", mono: undefined },
    });
  });

  it("accepte les fins de ligne Windows, le YAML seul, le camelCase et un groupe par thème", () => {
    expect(tokens(SALLE.replace(/\n/g, "\r\n"))).toEqual(tokens(SALLE));
    const t = tokens('colors:\n  nord:\n    base: "#101820"\n    baseContent: "#eef3f8"\n    primary: "#2af5d0"\n  clair:\n    base: "#ffffff"\n');
    expect(t).toMatchObject({ canvas: "#101820", ink: "#eef3f8", primary: "#2af5d0" });
  });

  it("dit ce qui manque au lieu d'inventer", () => {
    expect(parseDesignMd("").error).toMatch(/vide/);
    expect(parseDesignMd(undefined).error).toMatch(/vide/);
    expect(parseDesignMd("# Design System\n\n**Rouge** (`#ff0000`)").error).toMatch(/colors/);
    expect(parseDesignMd('---\ncolors:\n  primary: "#ff0000"\n---').error).toMatch(/fond/);
    expect(parseDesignMd("a".repeat(MAX_DESIGN_LENGTH + 1)).error).toMatch(/long/);
  });

  it("ne laisse passer ni CSS libre, ni renvoi en boucle, ni clé spéciale", () => {
    const t = tokens(`---
colors:
  canvas: "#ffffff"
  ink: "#000000"
  primary: "red;background:url(https://x.test)"
  secondary: "{colors.secondary}"
  __proto__: "#123456"
typography:
  display:
    fontFamily: "x;}body{display:none"
rounded:
  md: "calc(1px + 2px)"
---`);
    expect(t.primary).toBeUndefined();
    expect(t.secondary).toBeUndefined();
    expect(t.rounded).toBeUndefined();
    expect(t.fonts.headings).toBeUndefined();
  });
});

describe("themeFromDesign", () => {
  it("garde les couleurs lisibles de la marque à l'identique", () => {
    const t = themeFromDesign(tokens(SALLE));
    expect(t.mode).toBe("light");
    expect(t.adjusted).toEqual([]);
    expect(t.vars).toMatchObject({
      "--sc-base": "#fbf6ec", "--sc-base-content": "#1a1410", "--sc-primary": "#c8102e", "--sc-primary-content": "#ffffff",
      "--sc-danger": "#c8102e", "--sc-rounded": "8px", "--sc-btn-rounded": "999px",
    });
  });

  it("mode opposé : la surface alternative de la marque, sinon un fond dérivé", () => {
    const d = themeFromDesign(tokens(SALLE), { mode: "dark" });
    expect(d.vars).toMatchObject({ "color-scheme": "dark", "--sc-base": "#15100c", "--sc-base-content": "#fbf6ec" });
    const sans = { ...tokens(SALLE), altCanvas: undefined, altInk: undefined };
    expect(themeFromDesign(sans, { mode: "dark" }).base).toBe(deriveTheme({ base: "#fbf6ec", mode: "dark" }).base);
  });

  it("note chaque retouche ; contrast=3 garde un accent moins contrasté", () => {
    const d = tokens('colors:\n  canvas: "#faf9f5"\n  ink: "#141413"\n  primary: "#cc785c"\n');
    const strict = themeFromDesign(d);
    expect(strict.adjusted).toEqual([{ token: "primary", from: "#cc785c", to: strict.vars["--sc-primary"] }]);
    expect(themeFromDesign(d, { contrast: 3 }).vars["--sc-primary"]).toBe("#cc785c");
    expect(themeFromDesign(d, { contrast: "n'importe quoi" }).vars).toEqual(strict.vars);
  });

  it("un fond par mode sans canvas ; un accent confondu avec le fond devient la couleur du texte", () => {
    const d = tokens('colors:\n  canvas-light: "#ffffff"\n  canvas-dark: "#000000"\n  ink: "#000000"\n  on-dark: "#ffffff"\n  primary: "#000000"\n  on-primary: "#ffffff"\n');
    expect(themeFromDesign(d).vars).toMatchObject({ "--sc-base": "#ffffff", "--sc-primary": "#000000", "--sc-primary-content": "#ffffff" });
    const dark = themeFromDesign(d, { mode: "dark" });
    expect(dark.vars).toMatchObject({ "--sc-base": "#000000", "--sc-primary": "#ffffff" });
    expect(dark.adjusted).toContainEqual({ token: "primary", from: "#000000", to: "#ffffff" });
  });

  it("contrastes tenus et variables sûres sur des fonds difficiles, dans les deux modes", () => {
    const hard = ["#000000", "#ffffff", "#ffe600", "#ff0000", "#0047ff", "#767676", "#808080", "#00a86b", "#ff69b4"];
    for (const canvas of hard) for (const primary of hard) for (const mode of [undefined, "dark", "light"]) {
      const at = `${canvas} ${primary} ${mode}`;
      const { vars: v } = themeFromDesign({ name: "", fonts: {}, canvas, primary, ink: primary, onPrimary: canvas }, { mode });
      // Sur un fond de clarté moyenne, 7:1 est hors d'atteinte : le noir ou le blanc, au mieux.
      const best = Math.max(contrastRatio("#000000", v["--sc-base"]), contrastRatio("#ffffff", v["--sc-base"]));
      expect(contrastRatio(v["--sc-base-content"], v["--sc-base"]), at).toBeGreaterThanOrEqual(Math.min(7, best) - 0.01);
      expect(contrastRatio(v["--sc-primary"], v["--sc-base"]), at).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(v["--sc-primary-content"], v["--sc-primary"]), at).toBeGreaterThanOrEqual(4.5);
      for (const s of ["info", "success", "warning", "danger"]) expect(contrastRatio(v[`--sc-${s}`], v["--sc-base"]), `${s} ${at}`).toBeGreaterThanOrEqual(3);
      for (const [k, x] of Object.entries(v)) expect(isSafeVar(k, x), `${k}: ${x}`).toBe(true);
    }
  });
});

describe("sonic-theme-colors design", () => {
  afterEach(() => { document.body.innerHTML = ""; });

  it("params.design habille le thème ; un texte illisible revient au fond avec l'erreur", async () => {
    set("reglagesDesign", { base: "#150a2e", design: SALLE });
    const el = document.createElement("sonic-theme-colors");
    el.params = "reglagesDesign";
    el.outDataProvider = "themeDesign";
    document.body.append(el);
    await el.updateComplete;
    expect(get("themeDesign")).toMatchObject({ "--sc-primary": "#c8102e", mode: "light", design: { status: "ready", name: "Salle" } });

    set("reglagesDesign", { base: "#150a2e", design: "bonjour" });
    expect(get("themeDesign")).toMatchObject({ mode: "dark", design: { status: "error" } });

    set("reglagesDesign", { base: "#150a2e", design: "" });
    expect((get("themeDesign") as Record<string, unknown>).design ?? null).toBeNull();
  });
});
