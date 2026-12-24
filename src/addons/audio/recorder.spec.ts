import { describe, expect, it, vi } from "vitest";
import { set } from "@supersoniks/concorde/core/utils/PublisherProxy";
import { onOff, type SonicAudioRecorder } from "./recorder";

describe("sonic-audio-recorder : control.recording", () => {
  it("accepte les booléens et les valeurs d'un bouton bascule", () => {
    expect(onOff(true)).toBe(true);
    expect(onOff(false)).toBe(false);
    expect(onOff("on")).toBe(true);
    expect(onOff("yes")).toBe(true);
    expect(onOff("")).toBe(false);
    expect(onOff(null)).toBe(false);
    expect(onOff("false")).toBe(false);
    expect(onOff("0")).toBe(false);
    expect(onOff(undefined)).toBeUndefined();
    expect(onOff({})).toBeUndefined();
  });

  it("attend la source demandée au même clic, puis démarre ; annulable", async () => {
    vi.stubGlobal("MediaRecorder", class { static isTypeSupported() { return true; } });
    const el = document.createElement("sonic-audio-recorder") as SonicAudioRecorder;
    el.setAttribute("control", "recA");
    document.body.appendChild(el);
    await el.updateComplete;
    let ready = false;
    const inner = el as unknown as { sourceReady(): boolean; tick(): void };
    inner.sourceReady = () => ready;
    const start = vi.spyOn(el, "start").mockImplementation(() => {});
    set("recA", { recording: true, target: "prise" });
    expect(el.getState()).toMatchObject({ status: "waiting-source", error: null });
    set("recA", { recording: false });
    ready = true;
    inner.tick();
    expect(start).not.toHaveBeenCalled();
    ready = false;
    set("recA", { recording: true, target: "prise" });
    ready = true;
    inner.tick();
    inner.tick();
    expect(start).toHaveBeenCalledExactlyOnceWith("prise");
    el.remove();
    vi.unstubAllGlobals();
  });
});
