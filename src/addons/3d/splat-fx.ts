/**
 * Effets procéduraux sur les Gaussian splats (clé DP / attribut `splatFx`) : chaque splat est modifié sur le GPU par un
 * modificateur Spark (graphe `dyno`), en repère monde, avant le tri. Rien n'est recalculé sur le CPU : une image coûte
 * le même prix avec ou sans effet. Aucun code fourni par l'artefact : seuls un nom d'effet et des nombres passent.
 */
import * as THREE from "three";

export const SPLAT_FX_EFFETS = [
  "dissolution",
  "desintegration",
  "vent",
  "onde",
  "assemblage",
  "pointillisme",
  "pinceau",
  "scan",
] as const;
export type SplatFxEffet = (typeof SPLAT_FX_EFFETS)[number];
export type SplatFxLecture = "fixe" | "aller-retour" | "boucle";

export type SplatFx = {
  effet: SplatFxEffet;
  /** Avancement 0..1 (point de départ si la lecture est animée). */
  t: number;
  /** 0..2, défaut 1. */
  intensite: number;
  /** Point de départ de l'onde ou de l'explosion, en repère monde (ex. hitX/Y/Z de la sortie) ; défaut : bas ou centre. */
  origine: [number, number, number] | null;
  lecture: SplatFxLecture;
  /** Durée d'un passage 0 → 1 en secondes (lecture animée). */
  duree: number;
};

/** Numéro de l'effet dans le shader (0 : aucun). */
const FX_ID: Record<SplatFxEffet, number> = {
  dissolution: 1,
  desintegration: 2,
  vent: 3,
  onde: 4,
  assemblage: 5,
  pointillisme: 6,
  pinceau: 7,
  scan: 8,
};

const ALIASES: Record<string, SplatFxEffet> = {
  "désintégration": "desintegration",
  explosion: "desintegration",
  "onde de choc": "onde",
  points: "pointillisme",
  "scan laser": "scan",
};

const clamp = (v: unknown, lo: number, hi: number, d: number): number => {
  const n = typeof v === "string" && v.trim() !== "" ? Number(v) : v;
  return typeof n === "number" && Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d;
};

/** Lit `splatFx` (objet, JSON ou simple nom d'effet) ; `null` = pas d'effet (`"aucun"`, vide, inconnu). */
function parse(raw: unknown): SplatFx | null {
  let v = raw;
  if (typeof v === "string") {
    const s = v.trim();
    if (!s) return null;
    if (s.startsWith("{")) {
      try {
        v = JSON.parse(s);
      } catch {
        return null;
      }
    } else v = { effet: s };
  }
  if (!v || typeof v !== "object" || Array.isArray(v)) return null;
  const o = v as Record<string, unknown>;
  const name = typeof o.effet === "string" ? o.effet.trim().toLowerCase() : "";
  const effet = (SPLAT_FX_EFFETS as readonly string[]).includes(name) ? (name as SplatFxEffet) : ALIASES[name];
  if (!effet) return null;
  const org = o.origine;
  const origine =
    Array.isArray(org) && org.length >= 3 && org.slice(0, 3).every((n) => typeof n === "number" && Number.isFinite(n))
      ? ([org[0], org[1], org[2]] as [number, number, number])
      : null;
  const lecture: SplatFxLecture =
    o.lecture === "aller-retour" || o.lecture === "boucle" || o.lecture === "fixe"
      ? o.lecture
      : effet === "vent"
        ? "fixe"
        : "aller-retour";
  return {
    effet,
    t: clamp(o.t, 0, 1, 0),
    intensite: clamp(o.intensite, 0, 2, 1),
    origine,
    lecture,
    duree: clamp(o.duree, 0.2, 60, 3),
  };
}

/** Code GLSL des effets (repère monde ; `mn`/`mx` : boîte du contenu, `o` : origine). */
export const SPLAT_FX_GLSL = `
float sfxH11(float n){ return fract(sin(n*12.9898)*43758.5453); }
vec3 sfxH31(float n){ return fract(sin(vec3(n,n+1.7,n+3.1)*vec3(12.9898,78.233,37.719))*43758.5453); }
float sfxNoise(vec3 p){
  vec3 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  float n=i.x+i.y*57.0+i.z*113.0;
  return mix(mix(mix(sfxH11(n),sfxH11(n+1.0),f.x),mix(sfxH11(n+57.0),sfxH11(n+58.0),f.x),f.y),
             mix(mix(sfxH11(n+113.0),sfxH11(n+114.0),f.x),mix(sfxH11(n+170.0),sfxH11(n+171.0),f.x),f.y),f.z);
}
vec3 sfxNoise3(vec3 p){ return vec3(sfxNoise(p),sfxNoise(p+vec3(31.4,7.1,-5.3)),sfxNoise(p+vec3(-9.2,17.7,23.9)))*2.0-1.0; }
vec4 sfxQuatFromTo(vec3 a, vec3 b){
  vec3 c=cross(a,b); float d=dot(a,b);
  if(d < -0.9999) return vec4(0.0,0.0,1.0,0.0);
  return normalize(vec4(c, 1.0+d));
}
void sfxApply(inout vec3 p, inout vec3 sc, inout vec4 q, inout vec4 c, int idx,
              float t, float k, float time, int fx, vec3 o, vec3 mn, vec3 mx){
  if(fx==0) return;
  vec3 C=(mn+mx)*0.5; float S=max(length(mx-mn),1e-3);
  float H=clamp((p.y-mn.y)/max(mx.y-mn.y,1e-4),0.0,1.0);
  float r=sfxH11(float(idx)*0.618+0.37);
  vec3 P=(p-C)/S;
  if(fx==1){
    float n=sfxNoise(P*7.0)*0.6+sfxNoise(P*19.0)*0.4;
    float d=((1.0-H)*0.72+n*0.28)-(t*1.25-0.12);
    if(d<0.0){
      float e=clamp(1.0+d/0.18,0.0,1.0);
      if(e<=0.0){ c.a=0.0; sc*=0.0; return; }
      p+=vec3(0.0,-d*S*0.9*k,0.0)+sfxNoise3(P*5.0+time*0.6)*S*0.05*(1.0-e)*k;
      sc=vec3(S*0.0022);
      c.rgb=mix(vec3(1.0,0.35,0.08),vec3(1.0,0.85,0.4),e)*1.6;
      c.a=e*e;
    } else {
      float g=1.0-smoothstep(0.0,0.05,d);
      c.rgb+=vec3(1.0,0.45,0.12)*g*1.8*k;
      sc*=mix(1.0,0.55,g);
    }
  } else if(fx==2){
    float l=clamp((t-(clamp(length(p-o)/S,0.0,1.0)*0.55+r*0.12))/0.38,0.0,1.0);
    vec3 dir=normalize(p-o+vec3(1e-4));
    p+=(dir*S*0.7*k+sfxNoise3(P*4.0+r)*S*0.35*k)*l+vec3(0.0,-1.0,0.0)*S*0.9*l*l*k;
    sc*=1.0-l*0.8;
    c.rgb=mix(c.rgb,vec3(1.0,0.55,0.25),sin(l*3.14159)*0.7);
    c.a*=1.0-smoothstep(0.65,1.0,l);
  } else if(fx==3){
    float amp=k*S*0.07*H*H;
    float w=sfxNoise(P*2.2+vec3(time*0.9,0.0,time*0.3));
    float fl=sfxNoise(P*9.0+vec3(0.0,time*2.6,0.0))-0.5;
    p+=vec3(1.0,0.0,0.35)*amp*(w*1.6-0.3)+vec3(-0.35,0.25,1.0)*amp*fl*0.8;
  } else if(fx==4){
    float d=length(p-o);
    float b=exp(-pow((d-t*1.3*S)/(S*0.045),2.0))*(1.0-t);
    vec3 dir=normalize(p-o+vec3(1e-4));
    p+=dir*b*S*0.035*k+vec3(0.0,1.0,0.0)*b*S*0.05*k;
    c.rgb+=vec3(0.45,0.85,1.0)*b*1.6*k;
    sc*=1.0+b*0.6*k;
  } else if(fx==5){
    float l=clamp((t-(H*0.5+r*0.2))/0.3,0.0,1.0); l=l*l*(3.0-2.0*l);
    vec3 s=C+normalize(sfxH31(float(idx)*1.31)-0.5)*S*(0.9+r*0.6);
    p=mix(s,p,l)+vec3(0.0,sin(l*3.14159)*S*0.18*k,0.0);
    sc*=mix(0.35,1.0,l);
    c.rgb=mix(vec3(0.55,0.75,1.0),c.rgb,smoothstep(0.6,1.0,l));
    c.a*=mix(0.6,1.0,l);
  } else if(fx==6){
    if(r>mix(1.0,0.22,t)){ c.a=0.0; sc*=0.0; return; }
    sc=mix(sc,vec3(S*0.0018*(0.6+k)),t);
    vec3 post=floor(c.rgb*4.0+0.5)/4.0;
    float l=dot(post,vec3(0.299,0.587,0.114));
    c.rgb=mix(c.rgb,clamp(mix(vec3(l),post,1.6),0.0,1.0),t);
    c.a=mix(c.a,1.0,t);
  } else if(fx==7){
    if(r>mix(1.0,0.4,t)){ c.a=0.0; sc*=0.0; return; }
    vec3 flow=normalize(sfxNoise3(P*2.5)+vec3(0.0,0.6,0.0));
    float m=(sc.x+sc.y+sc.z)/3.0;
    vec3 brush=vec3(max(m*5.0,S*0.012)*(0.6+k),max(m*1.2,S*0.003),max(m*0.6,S*0.0015));
    sc=mix(sc,brush,t);
    q=normalize(mix(q,sfxQuatFromTo(vec3(1.0,0.0,0.0),flow),t));
    c.rgb=mix(c.rgb,pow(c.rgb,vec3(0.8))*1.08,t);
    c.a=mix(c.a,1.0,t);
  } else if(fx==8){
    float d=(p.y-mix(mn.y-0.04*S,mx.y+0.04*S,t))/S;
    float b=exp(-pow(d/0.012,2.0));
    if(d>0.0){ c.rgb=vec3(0.25,0.9,1.0)*0.55; c.a*=0.22*k; sc*=0.35; }
    p.x+=b*(r-0.5)*S*0.01*k;
    c.rgb+=vec3(0.4,1.0,1.0)*b*2.5;
    sc*=1.0+b*0.5;
  }
}`;

/** Ce que l'effet lit du module Spark (`dyno`). */
type DynoValue<T> = { value: T };
export type DynoModule = {
  Dyno: new (opts: {
    inTypes: Record<string, unknown>;
    outTypes: Record<string, unknown>;
    globals: () => string[];
    statements: (io: { inputs: Record<string, string>; outputs: Record<string, string> }) => string[];
  }) => { apply: (inputs: Record<string, unknown>) => Record<string, unknown> };
  Gsplat: unknown;
  dynoBlock: (inT: Record<string, unknown>, outT: Record<string, unknown>, fn: (i: Record<string, unknown>) => Record<string, unknown>) => unknown;
  dynoFloat: (v: number) => DynoValue<number>;
  dynoInt: (v: number) => DynoValue<number>;
  dynoVec3: (v: THREE.Vector3) => DynoValue<THREE.Vector3>;
  unindentLines: (s: string) => string[];
};

type Uniforms = {
  t: DynoValue<number>;
  k: DynoValue<number>;
  time: DynoValue<number>;
  fx: DynoValue<number>;
  o: DynoValue<THREE.Vector3>;
  mn: DynoValue<THREE.Vector3>;
  mx: DynoValue<THREE.Vector3>;
};

type FxMesh = THREE.Object3D & {
  worldModifier?: unknown;
  updateGenerator?: () => void;
  updateVersion?: () => void;
};

/** Pose le modificateur sur un `SplatMesh` (une fois) et rend ses uniformes ; `null` sans `dyno` (moteur de test). */
function attach(mesh: FxMesh, d: DynoModule | null | undefined, store: WeakMap<object, Uniforms>): Uniforms | null {
  const had = store.get(mesh);
  if (had) return had;
  if (!d?.Dyno || !d.dynoBlock || typeof mesh.updateGenerator !== "function") return null;
  const u: Uniforms = {
    t: d.dynoFloat(0),
    k: d.dynoFloat(1),
    time: d.dynoFloat(0),
    fx: d.dynoInt(0),
    o: d.dynoVec3(new THREE.Vector3()),
    mn: d.dynoVec3(new THREE.Vector3()),
    mx: d.dynoVec3(new THREE.Vector3(1, 1, 1)),
  };
  const node = new d.Dyno({
    inTypes: { gsplat: d.Gsplat, t: "float", k: "float", time: "float", fx: "int", o: "vec3", mn: "vec3", mx: "vec3" },
    outTypes: { gsplat: d.Gsplat },
    globals: () => [SPLAT_FX_GLSL],
    statements: ({ inputs: i, outputs: o }) =>
      d.unindentLines(`
        ${o.gsplat} = ${i.gsplat};
        sfxApply(${o.gsplat}.center, ${o.gsplat}.scales, ${o.gsplat}.quaternion, ${o.gsplat}.rgba, ${o.gsplat}.index,
                 ${i.t}, ${i.k}, ${i.time}, ${i.fx}, ${i.o}, ${i.mn}, ${i.mx});
      `),
  });
  mesh.worldModifier = d.dynoBlock({ gsplat: d.Gsplat }, { gsplat: d.Gsplat }, ({ gsplat }) => ({
    gsplat: node.apply({ gsplat, t: u.t, k: u.k, time: u.time, fx: u.fx, o: u.o, mn: u.mn, mx: u.mx }).gsplat,
  }));
  mesh.updateGenerator();
  store.set(mesh, u);
  return u;
}

/**
 * Pilote des effets d'une scène : garde la configuration, fait avancer la lecture et met les uniformes à jour à chaque
 * image (`step`). Le modificateur n'est posé sur un splat que lorsqu'un effet est demandé.
 */
export class SplatFxDriver {
  cfg: SplatFx | null = null;
  /** Avancement courant 0..1. */
  t = 0;
  private dir = 1;
  private hold = 0;
  private last = -1;
  private sig = "";
  private uniforms = new WeakMap<object, Uniforms>();
  /** Splats qui portent un modificateur (pour les remettre à zéro quand l'effet s'arrête). */
  private fitted = new Set<FxMesh>();

  constructor(private dyno: () => DynoModule | null) {}

  /** Nouvelle configuration ; le même effet republié garde sa lecture en cours. */
  set(cfg: SplatFx | null): void {
    const sig = cfg ? `${cfg.effet}|${cfg.lecture}|${cfg.lecture === "fixe" ? cfg.t : ""}` : "";
    const restart = sig !== this.sig;
    this.cfg = cfg;
    this.sig = sig;
    if (!cfg) return;
    if (restart || cfg.lecture === "fixe") {
      this.t = cfg.t;
      this.dir = 1;
      this.hold = 0;
    }
  }

  /** Effet en lecture animée : la scène doit redessiner chaque image. */
  get animating(): boolean {
    return !!this.cfg && (this.cfg.lecture !== "fixe" || this.cfg.effet === "vent");
  }

  /** Avance la lecture et pousse les uniformes vers les splats du contenu. */
  step(content: THREE.Object3D | null, bbox: THREE.Box3, now: number): void {
    const dt = this.last >= 0 ? Math.min(0.1, Math.max(0, (now - this.last) / 1000)) : 0;
    this.last = now;
    const cfg = this.cfg;
    if (cfg && cfg.lecture !== "fixe") this.advance(cfg, dt);
    if (!content) return;
    content.traverse((obj) => {
      if (!obj.userData?.splat) return;
      const mesh = obj as FxMesh;
      if (!cfg && !this.fitted.has(mesh)) return;
      const u = attach(mesh, this.dyno(), this.uniforms);
      if (!u) return;
      this.fitted.add(mesh);
      this.write(u, cfg, bbox, now);
      mesh.updateVersion?.();
      if (!cfg) this.fitted.delete(mesh);
    });
  }

  private advance(cfg: SplatFx, dt: number) {
    const speed = dt / cfg.duree;
    if (cfg.lecture === "boucle") {
      this.t += speed;
      if (this.t > 1) this.t -= 1;
      return;
    }
    if (this.hold > 0) {
      this.hold -= dt;
      return;
    }
    this.t += speed * this.dir;
    // demi-tour seulement au bout atteint dans le sens courant
    if ((this.dir > 0 && this.t >= 1) || (this.dir < 0 && this.t <= 0)) {
      this.t = Math.min(1, Math.max(0, this.t));
      this.dir *= -1;
      this.hold = Math.min(1, cfg.duree * 0.25);
    }
  }

  private write(u: Uniforms, cfg: SplatFx | null, bbox: THREE.Box3, now: number) {
    u.fx.value = cfg ? FX_ID[cfg.effet] : 0;
    u.t.value = this.t;
    u.k.value = cfg?.intensite ?? 1;
    u.time.value = now / 1000;
    if (bbox.isEmpty()) return;
    u.mn.value.copy(bbox.min);
    u.mx.value.copy(bbox.max);
    if (cfg?.origine) u.o.value.set(cfg.origine[0], cfg.origine[1], cfg.origine[2]);
    else {
      bbox.getCenter(u.o.value);
      if (cfg?.effet !== "desintegration") u.o.value.y = bbox.min.y;
    }
  }

  /** Splats libérés : on oublie leurs uniformes. */
  clear(): void {
    this.fitted.clear();
    this.uniforms = new WeakMap();
  }
}

export const splatFx = { parse, FX_ID } as const;
