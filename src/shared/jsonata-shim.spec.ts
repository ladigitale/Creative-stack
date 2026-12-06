import { describe, expect, it } from "vitest";
import realJsonata from "jsonata/jsonata.js";
import jsonata, { substring } from "./jsonata-shim";

type Factory = (src: string) => { evaluate(input?: unknown, bindings?: Record<string, unknown>): Promise<unknown> };
const real = realJsonata as unknown as Factory;
const shim = jsonata as unknown as Factory;

describe("jsonata-shim : chemins rapides", () => {
  it("$substring rend la même chose que jsonata", async () => {
    const strs = ["", "abc", "hello world", "a😀b😀c", "é́x", "\uD800x"];
    const args: [number, number?][] = [[0], [1], [-2], [-20], [2, 3], [0, 0], [1, -1], [-3, 2], [-20, 3], [5, 10], [1.7, 2.2], [-1.5]];
    for (const s of strs)
      for (const [a, b] of args) {
        const src = b === undefined ? `$substring($s, ${a})` : `$substring($s, ${a}, ${b})`;
        const want = await real(src).evaluate({}, { s });
        expect(await shim(src).evaluate({}, { s }), `${JSON.stringify(s)} ${src}`).toEqual(want);
      }
    expect(substring(undefined, 0)).toBeUndefined();
  });

  it("les expressions imbriquées (fonctions, portées, regroupements) restent identiques", async () => {
    const src = `(
      $f := function($n){ $n <= 1 ? 1 : $n * $f($n - 1) };
      $g := function($a){ $map($a, function($x, $i){ ( $y := $x * 2; {"k": $string($i % 2), "v": $y + $f(3)} ) }) };
      $r := $reduce([1..30], function($acc, $v){ $substring($acc, 0, $v % 5) & $string($v) & $substring($acc, $v % 5) }, "");
      {"g": $g([1..6]){k: $sum(v)}, "r": $r, "s": $sort(items, function($l, $r){ $l.p > $r.p }).n, "e": $exists($nope)}
    )`;
    const input = { items: [{ n: "a", p: 3 }, { n: "b", p: 1 }, { n: "c", p: 2 }] };
    expect(await shim(src).evaluate(input)).toEqual(await real(src).evaluate(input));
  });

  it("les erreurs restent signalées", async () => {
    const code = await real(`$substring(1, 2)`).evaluate({}).catch((e: { code: string }) => e.code);
    expect(code).toBeTruthy();
    await expect(shim(`$substring(1, 2)`).evaluate({})).rejects.toMatchObject({ code });
  });

  it("une fonction asynchrone fait passer l'expression à la vraie lib", async () => {
    const e = jsonata(`$map([1, 2, 3], function($v){ $twice($v) }) ~> $sum()`);
    let calls = 0;
    e.registerFunction("twice", async (v: number) => (calls++, v * 2));
    expect(await e.evaluate({})).toBe(12);
    expect(calls).toBe(4); // 1 appel sur la voie synchrone abandonnée, puis 3
    expect(await e.evaluate({})).toBe(12);
    expect(calls).toBe(7);
    const f = jsonata(`$sort([3, 1, 2], $cmp)`);
    f.registerFunction("cmp", async (a: number, b: number) => a > b);
    expect(await f.evaluate({})).toEqual([1, 2, 3]);
  });

  it("une récursion trop profonde pour la pile passe à la vraie lib", async () => {
    const src = `($f := function($n){ $n = 0 ? 0 : 1 + $f($n - 1) }; $f(n))`;
    expect(await shim(src).evaluate({ n: 20000 })).toBe(await real(src).evaluate({ n: 20000 }));
  });

  it("assign, callback et erreurs de syntaxe", async () => {
    const e = jsonata(`$k * 2`);
    e.assign("k", 21);
    expect(await e.evaluate({})).toBe(42);
    let got: unknown;
    await e.evaluate({}, undefined, (_err: unknown, r: unknown) => (got = r));
    expect(got).toBe(42);
    expect(() => jsonata(`1 +`)).toThrow();
  });
});

