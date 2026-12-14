import { splatFx, type SplatFx } from "./splat-fx";
import type { SceneRuntime } from "./runtime";

/** Hôte : attribut `splat-fx` et dernière configuration lue (attribut ou clé DP `splatFx`). */
export type SplatFxHost = {
  splatFx: string;
  splatFxCfg: SplatFx | null;
  splatFxSig: string;
  runtime: SceneRuntime | null;
};

/** Retient une configuration et la passe au runtime ; une valeur republiée à l'identique ne relance rien. */
function apply(host: SplatFxHost, raw: unknown) {
  const cfg = splatFx.parse(raw);
  const sig = cfg ? JSON.stringify(cfg) : "";
  if (sig === host.splatFxSig) return;
  host.splatFxSig = sig;
  host.splatFxCfg = cfg;
  host.runtime?.setSplatFx(cfg);
}

/** Clé DP `splatFx` (objet, JSON ou nom d'effet ; `null` / `"aucun"` l'arrête). */
function fromData(host: SplatFxHost, data: Record<string, unknown>) {
  if ("splatFx" in data) apply(host, data.splatFx);
}

/** Nouveau runtime (retour à l'écran, contexte perdu) : il reprend l'effet en cours. */
function restore(host: SplatFxHost) {
  // attribut posé avant que la scène existe : lu maintenant
  if (!host.splatFxCfg && !host.splatFxSig && host.splatFx) apply(host, host.splatFx);
  else if (host.splatFxCfg) host.runtime?.setSplatFx(host.splatFxCfg);
}

export const splatFxBind = { apply, fromData, restore } as const;
