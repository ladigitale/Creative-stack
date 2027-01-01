import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PublisherManager } from "@supersoniks/concorde/core/utils/PublisherProxy";
import "./ticker";
import type { SonicTicker } from "./ticker";

const store = () => PublisherManager.get("minuteur");
describe("sonic-ticker patient", () => {
  let el: SonicTicker;
  let ticks = 0;
  const count = () => ticks++;
  beforeEach(async () => {
    vi.useFakeTimers();
    store().set({ on: true });
    ticks = 0;
    el = document.createElement("sonic-ticker") as SonicTicker;
    Object.assign(el, { target: "minuteur", runningKey: "on", interval: 120000, background: true, patient: true, since: "a", dispatchEventFlag: true });
    el.addEventListener("sonic-action", count);
    document.body.append(el);
    await el.updateComplete;
  });
  afterEach(() => {
    el.remove();
    vi.useRealTimers();
  });
  const turn = async (since: string) => {
    el.since = since;
    await el.updateComplete;
  };

  it("attend, puis repart de zéro à chaque changement", async () => {
    vi.advanceTimersByTime(119000);
    expect(ticks).toBe(0);
    vi.advanceTimersByTime(1000);
    expect(ticks).toBe(1);
    await turn("b");
    vi.advanceTimersByTime(119000);
    expect(ticks).toBe(1);
    vi.advanceTimersByTime(1000);
    expect(ticks).toBe(2);
  });
  it("une attente courte ne repart pas en rafale quand l'action tarde", async () => {
    el.interval = 200;
    await turn("fin");
    vi.advanceTimersByTime(20000);
    expect(ticks).toBe(1);
    vi.advanceTimersByTime(11000);
    expect(ticks).toBe(2);
  });
  it("retiré de la page au moment où `since` change, il se tait pour toujours", async () => {
    el.interval = 200;
    el.since = "z";
    el.remove();
    await el.updateComplete;
    vi.advanceTimersByTime(600000);
    expect(ticks).toBe(0);
  });
  it("ne compte pas la pause et ne saute pas de tour", () => {
    vi.advanceTimersByTime(100000);
    store().set({ on: false });
    vi.advanceTimersByTime(300000);
    expect(ticks).toBe(0);
    store().set({ on: true });
    vi.advanceTimersByTime(21000);
    expect(ticks).toBe(1);
  });
  it("se rattrape après un sommeil", () => {
    vi.advanceTimersByTime(5000);
    vi.setSystemTime(Date.now() + 600000);
    vi.advanceTimersByTime(1000);
    expect(ticks).toBe(1);
  });
  it("retente un tick resté sans effet", () => {
    vi.advanceTimersByTime(120000);
    expect(ticks).toBe(1);
    vi.advanceTimersByTime(30000);
    expect(ticks).toBe(2);
  });
});
