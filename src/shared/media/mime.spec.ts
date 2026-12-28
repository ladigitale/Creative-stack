import { afterEach, describe, expect, it, vi } from "vitest";
import { pickMime } from "./record";

const browser = (ok: RegExp) => vi.stubGlobal("MediaRecorder", class { static isTypeSupported = (t: string) => ok.test(t); });

describe("pickMime : MP4 demandé", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("MP4 quand le navigateur sait l'écrire, sinon webm ; webm d'abord sans demande", () => {
    browser(/avc1\.42|webm/);
    expect(pickMime("video", true, true)).toBe("video/mp4;codecs=avc1.42E01F,mp4a.40.2");
    expect(pickMime("video", false, true)).toBe("video/mp4;codecs=avc1.42E01F");
    expect(pickMime("video")).toMatch(/webm/);
    browser(/webm/);
    expect(pickMime("video", true, true)).toMatch(/webm/);
  });
});
