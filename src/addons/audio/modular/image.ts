/**
 * Modules d'image du rack : une texture par module, un shader d'une seule fonction chacun.
 * Les tensions (LFO, enveloppes, séquenceurs…) arrivent du moteur audio ; les boucles d'image relisent l'image précédente.
 *
 * Variables d'un shader : `u` (0..1), `p` (centré, hauteur 1), `k[]` potards, `c[]` tensions, `has(n)` tension branchée,
 * `ph` phase intégrée du potard SPEED, `A(u)` `B(u)` `C(u)` images d'entrée, `self(u)` image précédente du module,
 * `fr` temps écoulé en soixantièmes de seconde.
 */
export const IMAGE_GLSL: Record<string, string> = {
  ibars: "float s=sin(TAU*(p.x*k[0]*exp2(c[0]*2.)+ph+c[1]));o=vec3(.5+.5*clamp(s*exp2(k[2]*7.),-1.,1.));",
  ishape: "float a=atan(p.x,p.y)+TAU*c[1],n=k[0],r=TAU/n,d=n>11.5?length(p):cos(floor(.5+a/r)*r-a)*length(p),z=k[1]*.7*max(0.,1.+c[0]);o=vec3(1.-smoothstep(z,z+.004+k[2]*k[2],d));",
  icloud: "vec2 q=p*k[0]*exp2(c[0]*2.);float v=0.,g=.5;for(int j=0;j<5;j++){v+=g*noise(vec3(q,ph*.5+c[1]*2.+float(j)*7.));q=q*2.03+3.1;g*=.5;}o=vec3(smoothstep(.2,.8,v));",
  icells: "vec2 q=p*k[0]*exp2(c[0]*2.),i=floor(q);float d=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=i+vec2(x,y),h=hash2(g);d=min(d,length(g+.5+.45*sin(TAU*(h+ph*.3+c[1]))-q));}o=vec3(1.-clamp(d,0.,1.));",
  iramp: "float a=radians(k[0]);o=vec3(fract(clamp(dot(p,vec2(cos(a),sin(a)))/1.2+.5,0.,.999)+c[0]));",
  iwave: "float y=(texture(W,vec2(u.x,.5)).r*2.-1.)*k[0],e=1.5/px.y,s=abs(dFdx(y))*px.y;o=vec3(smoothstep(k[1]*.2+e*(1.+s*.7),k[1]*.2,abs(p.y-y*.45)));",
  icolor: "o=hsv(fract(k[0]+c[0]),k[1],clamp(k[2]+c[1],0.,1.));",
  irot: "o=A(uv(turn(p,radians(k[0])+TAU*(ph+c[0]))));",
  izoom: "o=A(uv(p/(k[0]*exp2(c[0]*2.))));",
  imove: "o=A(u-vec2(k[0]+c[0],k[1]+c[1]));",
  itile: "vec2 n=k[2]*max(vec2(.2),vec2(k[0],k[1]))*exp2(c[0]);o=A(fract((u-.5)*n+.5));",
  ikalei: "float n=k[0],r=TAU/n,a=atan(p.y,p.x)+radians(k[1])+TAU*c[0];a=abs(mod(a,r)-r*.5);o=A(uv(length(p)*vec2(cos(a),sin(a))));",
  iwarp: "vec3 b=B(u);o=A(u+(vec2(lum(b),b.g*.5+b.b*.5)-.5)*(k[0]+c[0]*.5));",
  ipixel: "vec2 n=vec2(px.x/px.y,1.)*k[0]*exp2(c[0]*2.);o=A((floor(u*n)+.5)/n);",
  ipolar: "o=A(vec2(atan(p.x,p.y)/TAU+.5+c[0],length(p)*1.4));",
  ihue: "vec3 x=A(u);float a=TAU*(k[0]+c[0]);o=clamp(mix(vec3(dot(vec3(.57735),x)*.57735),x,cos(a))+cross(vec3(.57735),x)*sin(a),0.,1.);",
  itint: "float l=lum(A(u));o=l*(.55+.45*cos(TAU*(k[0]+c[0]+k[1]*l+vec3(0.,.33,.67))))*1.4;",
  ilevel: "o=A(u)*k[0]*(has(0)?clamp(c[0],0.,2.):1.);",
  ilift: "o=A(u)+k[0]+c[0];",
  icontr: "o=(A(u)-.5)*exp2(k[0]*4.+c[0]*4.)+.5;",
  ithres: "float t=k[0]-c[0]*.5;o=vec3(smoothstep(t-.002-k[1]*.5,t+.002+k[1]*.5,lum(A(u))));",
  ipost: "float n=max(1.,k[0]-1.);o=floor(A(u)*n+.5)/n;",
  iinver: "o=1.-A(u);",
  iadd: "o=A(u)+B(u);",
  imul: "o=A(u)*B(u);",
  idiff: "o=abs(A(u)-B(u));",
  imax: "o=max(A(u),B(u));",
  ifade: "o=mix(A(u),B(u),clamp(k[0]+c[0],0.,1.));",
  ikey: "o=mix(A(u),B(u),lum(C(u)));",
  iecho: "o=max(A(u),self(uv(turn(p,radians(k[2])*fr)/pow(k[1],fr)))*pow(clamp(k[0]+c[0],0.,.995),fr)-.002*fr);",
  iblur: "vec3 s=vec3(0.);float z=(k[0]+max(0.,c[0]))*.12;for(int j=0;j<20;j++){float r=sqrt((float(j)+.5)/20.),a=float(j)*2.39996;s+=A(u+z*r*vec2(cos(a)*px.y/px.x,sin(a)));}o=s/20.;",
  iedge: "vec2 e=1.5/px;vec3 x=A(u+vec2(e.x,0.))-A(u-vec2(e.x,0.)),y=A(u+vec2(0.,e.y))-A(u-vec2(0.,e.y));o=sqrt(x*x+y*y)*k[0];",
  screen: "o=A(u);",
  luma: "o=A(u);",
};

const HEAD = `#version 300 es
precision highp float;
in vec2 u;out vec4 O;
uniform sampler2D tA,tB,tC,tS,W;uniform float k[4],c[4],ph,fr;uniform int mask;uniform vec2 px;
const float TAU=6.2831853;
#define p ((u-.5)*vec2(px.x/px.y,1.))
vec2 uv(vec2 q){return q*vec2(px.y/px.x,1.)+.5;}
vec2 turn(vec2 q,float a){float s=sin(a),d=cos(a);return vec2(d*q.x-s*q.y,s*q.x+d*q.y);}
vec3 A(vec2 q){return texture(tA,q).rgb;}vec3 B(vec2 q){return texture(tB,q).rgb;}vec3 C(vec2 q){return texture(tC,q).rgb;}
vec3 self(vec2 q){return texture(tS,q).rgb;}
bool has(int n){return (mask>>n&1)==1;}
float lum(vec3 x){return dot(x,vec3(.299,.587,.114));}
vec2 hash2(vec2 q){return fract(sin(vec2(dot(q,vec2(127.1,311.7)),dot(q,vec2(269.5,183.3))))*43758.5453);}
float hash3(vec3 q){q=fract(q*.1031);q+=dot(q,q.zyx+31.32);return fract((q.x+q.y)*q.z);}
float noise(vec3 q){vec3 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);vec2 e=vec2(0,1);
return mix(mix(mix(hash3(i),hash3(i+e.yxx),f.x),mix(hash3(i+e.xyx),hash3(i+e.yyx),f.x),f.y),mix(mix(hash3(i+e.xxy),hash3(i+e.yxy),f.x),mix(hash3(i+e.xyy),hash3(i+e.yyy),f.x),f.y),f.z);}
vec3 hsv(float h,float s,float v){return v*mix(vec3(1.),clamp(abs(fract(h+vec3(0.,.6667,.3333))*6.-3.)-1.,0.,1.),s);}
`;
const VERT = `#version 300 es
out vec2 u;void main(){vec2 q=vec2(gl_VertexID<<1&2,gl_VertexID&2);u=q;gl_Position=vec4(q*2.-1.,0.,1.);}`;

export type ImageNode = {
  id: string;
  type: string;
  k: number[];
  /** Rang du potard SPEED (intégré en phase), −1 sinon. */
  speed: number;
  /** Module branché sur chaque entrée d'image. */
  from: (string | null)[];
  cv: ArrayLike<number>;
  mask: number;
};

type Target = { tex: [WebGLTexture, WebGLTexture]; fbo: [WebGLFramebuffer, WebGLFramebuffer]; at: 0 | 1; phase: number; cv: Float32Array };
type Program = { prog: WebGLProgram; loc: Record<string, WebGLUniformLocation | null> };

/** Rendu WebGL2 des modules d'image. */
export class ImageRack {
  private gl: WebGL2RenderingContext;
  private programs = new Map<string, Program | null>();
  private targets = new Map<string, Target>();
  private black: WebGLTexture;
  private wave: WebGLTexture;
  private eye: { tex: WebGLTexture; fbo: WebGLFramebuffer };
  private bytes = new Uint8Array(64);
  private pixels = new Uint8Array(8 * 8 * 4);
  width = 0;
  height = 0;
  error: string | null = null;

  constructor(readonly canvas: HTMLCanvasElement) {
    const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" });
    if (!gl) throw new Error("WebGL2 indisponible");
    this.gl = gl;
    gl.bindVertexArray(gl.createVertexArray());
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    this.black = this.texture(1, 1, new Uint8Array([0, 0, 0, 255]));
    this.wave = this.texture(1, 1, null);
    const tex = this.texture(8, 8, null);
    this.eye = { tex, fbo: this.frame(tex) };
  }

  private texture(w: number, h: number, data: Uint8Array | null): WebGLTexture {
    const gl = this.gl;
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT], [gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  }

  private frame(tex: WebGLTexture): WebGLFramebuffer {
    const gl = this.gl;
    const f = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return f;
  }

  /** Taille des images ; les textures sont recréées. */
  resize(w: number, h: number): void {
    if (w === this.width && h === this.height) return;
    this.width = w;
    this.height = h;
    const phases = new Map([...this.targets].map(([id, t]) => [id, t.phase]));
    for (const id of [...this.targets.keys()]) this.drop(id);
    for (const [id, phase] of phases) this.target(id).phase = phase;
  }

  private target(id: string): Target {
    let t = this.targets.get(id);
    if (!t) {
      const a = this.texture(this.width, this.height, null);
      const b = this.texture(this.width, this.height, null);
      t = { tex: [a, b], fbo: [this.frame(a), this.frame(b)], at: 0, phase: 0, cv: new Float32Array(4) };
      this.targets.set(id, t);
    }
    return t;
  }

  private drop(id: string): void {
    const t = this.targets.get(id);
    if (!t) return;
    for (const x of t.tex) this.gl.deleteTexture(x);
    for (const x of t.fbo) this.gl.deleteFramebuffer(x);
    this.targets.delete(id);
  }

  private program(type: string): Program | null {
    const known = this.programs.get(type);
    if (known !== undefined) return known;
    const gl = this.gl;
    const prog = gl.createProgram()!;
    const add = (kind: number, src: string) => {
      const s = gl.createShader(kind)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(prog, s);
      return s;
    };
    add(gl.VERTEX_SHADER, VERT);
    const frag = add(gl.FRAGMENT_SHADER, `${HEAD}void main(){vec3 o;${IMAGE_GLSL[type]}O=vec4(clamp(o,0.,1.),1.);}`);
    gl.linkProgram(prog);
    let made: Program | null = null;
    if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      const loc: Program["loc"] = {};
      for (const n of ["tA", "tB", "tC", "tS", "W", "k", "c", "ph", "fr", "mask", "px"]) loc[n] = gl.getUniformLocation(prog, n);
      made = { prog, loc };
    } else if (!gl.isContextLost()) this.error = `${type} : ${gl.getShaderInfoLog(frag) || gl.getProgramInfoLog(prog)}`;
    this.programs.set(type, made);
    return made;
  }

  /** Calcule tous les modules, dans l'ordre donné (source vers écran). */
  render(nodes: readonly ImageNode[], dt: number, trace: (id: string) => ArrayLike<number> | null): void {
    const gl = this.gl;
    const live = new Set(nodes.map((n) => n.id));
    for (const id of [...this.targets.keys()]) if (!live.has(id)) this.drop(id);
    gl.viewport(0, 0, this.width, this.height);
    for (const n of nodes) {
      const t = this.target(n.id);
      const pr = this.program(n.type);
      if (!pr) continue;
      for (let j = 0; j < 4; j++) t.cv[j] += ((n.cv[j] ?? 0) - t.cv[j]) * 0.6;
      if (n.speed >= 0) t.phase = (t.phase + n.k[n.speed] * dt) % 1024;
      const next = t.at ? 0 : 1;
      gl.useProgram(pr.prog);
      this.bind(pr, "tA", 0, this.image(n.from[0]));
      this.bind(pr, "tB", 1, this.image(n.from[1]));
      this.bind(pr, "tC", 2, this.image(n.from[2]));
      this.bind(pr, "tS", 3, t.tex[t.at]);
      if (n.type === "iwave") this.scope(pr, trace(n.id));
      gl.uniform1fv(pr.loc.k, Float32Array.from({ length: 4 }, (_, j) => n.k[j] ?? 0));
      gl.uniform1fv(pr.loc.c, t.cv);
      gl.uniform1f(pr.loc.ph, t.phase);
      gl.uniform1f(pr.loc.fr, Math.min(6, dt * 60));
      gl.uniform1i(pr.loc.mask, n.mask);
      gl.uniform2f(pr.loc.px, this.width, this.height);
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo[next]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      t.at = next;
    }
  }

  private image(id: string | null | undefined): WebGLTexture {
    const t = id ? this.targets.get(id) : undefined;
    return t ? t.tex[t.at] : this.black;
  }

  private bind(pr: Program, name: string, unit: number, tex: WebGLTexture): void {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(pr.loc[name], unit);
  }

  private scope(pr: Program, trace: ArrayLike<number> | null): void {
    const gl = this.gl;
    for (let i = 0; i < 64; i++) this.bytes[i] = 127.5 + 127.5 * Math.max(-1, Math.min(1, trace?.[i] ?? 0));
    this.bind(pr, "W", 4, this.wave);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 64, 1, 0, gl.RED, gl.UNSIGNED_BYTE, this.bytes);
  }

  /** Dessine l'image d'un module dans le canvas (cadre en pixels, origine en bas à gauche). */
  show(id: string | null, x: number, y: number, w: number, h: number): void {
    const gl = this.gl;
    const pr = this.program("screen");
    if (!pr) return;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(x, y, w, h);
    gl.useProgram(pr.prog);
    this.bind(pr, "tA", 0, this.image(id));
    gl.uniform2f(pr.loc.px, w, h);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /** Couleur moyenne de l'image d'un module : [rouge, vert, bleu, clarté], 0..1. */
  measure(id: string): [number, number, number, number] {
    const gl = this.gl;
    const pr = this.program("iblur");
    if (!pr) return [0, 0, 0, 0];
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.eye.fbo);
    gl.viewport(0, 0, 8, 8);
    gl.useProgram(pr.prog);
    this.bind(pr, "tA", 0, this.image(id));
    gl.uniform2f(pr.loc.px, 8, 8);
    gl.uniform1fv(pr.loc.k, [0.5, 0, 0, 0]);
    gl.uniform1fv(pr.loc.c, [0, 0, 0, 0]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.readPixels(0, 0, 8, 8, gl.RGBA, gl.UNSIGNED_BYTE, this.pixels);
    const s = [0, 0, 0];
    this.pixels.forEach((v, i) => i % 4 < 3 && (s[i % 4] += v / 64 / 255));
    return [s[0], s[1], s[2], s[0] * 0.299 + s[1] * 0.587 + s[2] * 0.114];
  }

  dispose(): void {
    for (const id of [...this.targets.keys()]) this.drop(id);
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
}
