import { afterEach, expect, it, vi } from "vitest";
import { FakeAudioContext } from "../../addons/sound/fake-audio";
import { silence } from "./background";
import { AudioEngine } from "./engine";

afterEach(() => {
  AudioEngine.reset();
  AudioEngine.setContextFactory(null);
  vi.restoreAllMocks();
});

it("page cachée : le son s'arrête, sauf si `background` est demandé", async () => {
  const ac = Object.assign(new FakeAudioContext(), { suspend: vi.fn(async () => undefined), resume: vi.fn(async () => undefined) });
  AudioEngine.setContextFactory(() => ac as unknown as BaseAudioContext);
  const engine = AudioEngine.get();
  await engine.unlock();
  engine.background = true;
  const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(true);
  document.dispatchEvent(new Event("visibilitychange"));
  expect(ac.suspend).not.toHaveBeenCalled();
  engine.background = false;
  expect(ac.suspend).toHaveBeenCalledTimes(1);
  hidden.mockReturnValue(false);
});

it("la boucle muette dure dix secondes", () => {
  const b = silence();
  expect(b.length).toBe(44 + 80000);
  expect(new Set(b.subarray(44))).toEqual(new Set([128]));
});
