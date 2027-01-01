import { LIB, LIB_KINDS } from "./image-lib";
import { Lyrics } from "./speech";
import { SHEET, SIGNS, WORDS, WORD_FONTS, type WordFonts, drawSheet } from "./signs";
import { ART_COUNT, artFrame, type Photo } from "./art";
import { paletteTones } from "./palettes";
import { DOT, GRAINS, PARTS, dotShader, stepShader } from "./image-parts";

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
  ishape: "vec2 w=p-ct;float a=atan(w.x,w.y)+TAU*c[1],n=k[0],r=TAU/n,d=n>11.5?length(w):cos(floor(.5+a/r)*r-a)*length(w),z=k[1]*.7*max(0.,1.+c[0]);o=vec3(1.-smoothstep(z,z+.004+k[2]*k[2],d));",
  icloud: "vec2 q=p*k[0]*exp2(c[0]*2.);float v=0.,g=.5;for(int j=0;j<5;j++){v+=g*noise(vec3(q,ph*.5+c[1]*2.+float(j)*7.));q=q*2.03+3.1;g*=.5;}o=vec3(smoothstep(.2,.8,v));",
  icells: "vec2 q=p*k[0]*exp2(c[0]*2.),i=floor(q);float d=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=i+vec2(x,y),h=hash2(g);d=min(d,length(g+.5+.45*sin(TAU*(h+ph*.3+c[1]))-q));}o=vec3(1.-clamp(d,0.,1.));",
  iramp: "float a=radians(k[0]);o=vec3(fract(clamp(dot(p,vec2(cos(a),sin(a)))/1.2+.5,0.,.999)+c[0]));",
  iwave: "float y=(texture(W,vec2(u.x,.5)).r*2.-1.)*k[0],e=1.5/px.y,s=abs(dFdx(y))*px.y;o=vec3(smoothstep(k[1]*.2+e*(1.+s*.7),k[1]*.2,abs(p.y-y*.45)));",
  // `ph` : rang du dessin, qui décide de sa place dans le cadre ; k : numéro, mise en page ou répétition, taille, halo
  iword: "float z=max(.05,k[2]*2.*exp2(c[1]))*min(1.,px.x/px.y);vec2 q=(p-spot(z))/z+.5,b=step(abs(q-.5),vec2(.5));vec2 t=texture(W,vec2(q.x,1.-q.y)).rg*b.x*b.y;o=vec3(max(t.r,t.g*k[3]));",
  iparo: "float z=max(.05,k[2]*2.*exp2(c[1]))*min(1.,px.x/px.y);vec2 q=(p-spot(z))/z+.5,b=step(abs(q-.5),vec2(.5));vec2 t=texture(W,vec2(q.x,1.-q.y)).rg*b.x*b.y;o=vec3(max(t.r,t.g*k[3]));",
  isign: "float n=k[1],z=max(.05,k[2]*2.*exp2(c[1]))*min(1.,px.x/px.y);vec2 q=n<1.5?(p-spot(z))/z+.5:fract(p/z*n+.5);vec2 b=step(abs(q-.5),vec2(.5)),t=texture(W,vec2(q.x,1.-q.y)).rg*b.x*b.y;o=vec3(max(t.r,t.g*k[3]));",
  // la photo couvre le cadre et s'y promène ; pas encore de photo : des nuages
  iactu: "float z=k[1]*(1.1-.1*cos(ph*2.5))*(1.+.08*clamp(c[1],0.,1.));vec2 s=vec2(textureSize(W,0));float a=px.x*s.y/(px.y*s.x);vec2 v=(a<1.?vec2(a,1.):vec2(1.,1./a))/z,q=.5+(u-.5)*v;vec3 x;if((mask&1024)==0){float n=.6*noise(vec3(p*3.+ph*.1,ph*.3))+.4*noise(vec3(p*8.,ph*.4+9.));x=vec3(smoothstep(.25,.75,n));}else x=texture(W,vec2(q.x,1.-q.y)).rgb;o=mix(x,smoothstep(.25,.75,x),k[3]);",
  icolor: "o=hsv(fract(k[0]+c[0]),k[1],clamp(k[2]+c[1],0.,1.));",
  irot: "o=A(uv(turn(p-ct,radians(k[0])+TAU*(ph+c[0]))+ct));",
  izoom: "o=A(uv((p-ct)/(k[0]*exp2(c[0]*2.))+ct));",
  imove: "o=A(u-vec2(k[0]+c[0],k[1]+c[1]));",
  itile: "vec2 n=k[2]*max(vec2(.2),vec2(k[0],k[1]))*exp2(c[0]);o=A(fract((u-.5)*n+.5));",
  ikalei: "vec2 w=p-ct;float n=k[0],r=TAU/n,a=atan(w.y,w.x)+radians(k[1])+TAU*c[0];a=abs(mod(a,r)-r*.5);o=A(uv(length(w)*vec2(cos(a),sin(a))+ct));",
  iwarp: "vec3 b=B(u);o=A(u+(vec2(lum(b),b.g*.5+b.b*.5)-.5)*(k[0]+c[0]*.5));",
  ipixel: "vec2 n=vec2(px.x/px.y,1.)*k[0]*exp2(c[0]*2.);o=A((floor(u*n)+.5)/n);",
  ipolar: "vec2 w=p-ct;o=A(vec2(atan(w.x,w.y)/TAU+.5+c[0],length(w)*1.4));",
  ihue: "vec3 x=A(u);float a=TAU*(k[0]+c[0]);o=clamp(mix(vec3(dot(vec3(.57735),x)*.57735),x,cos(a))+cross(vec3(.57735),x)*sin(a),0.,1.);",
  iharm: `o=accord(A(u),k[1],k[0]+c[0],k[2]+c[1]*.5,k[3]);`,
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
  iecho: "o=max(A(u),self(uv(turn(p-ct,radians(k[2])*fr)/pow(k[1],fr)+ct))*pow(clamp(k[0]+c[0],0.,.995),fr)-.002*fr);",
  iblur: "vec3 s=vec3(0.);float z=(k[0]+max(0.,c[0]))*.12;for(int j=0;j<20;j++){float r=sqrt((float(j)+.5)/20.),a=float(j)*2.39996;s+=A(u+z*r*vec2(cos(a)*px.y/px.x,sin(a)));}o=s/20.;",
  iedge: "vec2 e=1.5/px;vec3 x=A(u+vec2(e.x,0.))-A(u-vec2(e.x,0.)),y=A(u+vec2(0.,e.y))-A(u-vec2(0.,e.y));o=sqrt(x*x+y*y)*k[0];",
  screen: "o=k[0]<.5?A(u):k[0]>342.5?cinq(A(u),B(u),u,k[1]+c[0]*.03,k[2],k[3]):k[0]>294.5?plaques(A(u),B(u),u,k[1]+c[0]*.03,k[2],k[3]):k[0]>150.5?calques(A(u),B(u),u,k[1]+c[0]*.03,k[2],k[3]):k[0]>6.5?tons(A(u),B(u),u,k[1]+c[0]*.03,k[2],k[3]):accord(A(u),k[0],k[1]+c[0]*.2,k[2],k[3]);",
  // sans façade : recopie à l'écran
  icopy: "o=A(u);",
  luma: "o=A(u);",
};

const HEAD = `#version 300 es
precision highp float;
in vec2 u;out vec4 O;
uniform sampler2D tA,tB,tC,tS,W;uniform float k[4],c[4],ph,fr;uniform int mask;uniform vec2 px,ct;uniform float zm;uniform vec3 pal[5];
const float TAU=6.2831853;
#define p ((u-.5)*vec2(px.x/px.y,1.)*zm)
vec2 uv(vec2 q){return q*vec2(px.y/px.x,1.)/zm+.5;}
vec2 turn(vec2 q,float a){float s=sin(a),d=cos(a);return vec2(d*q.x-s*q.y,s*q.x+d*q.y);}
vec3 A(vec2 q){return texture(tA,q).rgb;}vec3 B(vec2 q){return texture(tB,q).rgb;}vec3 C(vec2 q){return texture(tC,q).rgb;}
vec3 self(vec2 q){return texture(tS,q).rgb;}
bool has(int n){return (mask>>n&1)==1;}
vec3 lab(float L,float a,float b){vec3 q=vec3(L+.3963*a+.2158*b,L-.1056*a-.0639*b,L-.0895*a-1.2915*b);q=q*q*q;q=vec3(4.0767*q.x-3.3077*q.y+.2310*q.z,-1.2684*q.x+2.6098*q.y-.3413*q.z,-.0042*q.x-.7034*q.y+1.7076*q.z);return pow(clamp(q,0.,1.),vec3(1./2.2));}
float lum(vec3 x){return dot(x,vec3(.299,.587,.114));}
// Palette accordée (OKLab) : la clarté est gardée, les teintes sont ramenées sur l'accord m
// (1 une seule, 2 voisines, 3 complémentaires, 4 fendue, 5 triade, 6 carré) : une dominante et un ou deux accents.
vec3 accord(vec3 x,float m,float hue,float viv,float keep){float l=lum(x),mx=max(x.r,max(x.g,x.b)),ch=mx-min(x.r,min(x.g,x.b));
vec2 d=vec2(x.r-.5*(x.g+x.b),.866*(x.g-x.b));float hx=dot(d,d)>1e-6?atan(d.y,d.x):0.;
float s=mix(smoothstep(.25,.95,l),.5-.5*cos(hx-.6),ch*.8),a=6.2832*hue,w=m<1.5?0.:m<2.5?.6:m<3.5?3.1416:m<4.5?2.6:m<5.5?2.0944:1.5708;
vec2 q=mix(mix(vec2(cos(a),sin(a)),vec2(cos(a+w),sin(a+w)),smoothstep(.45,.68,s)),vec2(cos(a-w),sin(a-w)),smoothstep(.72,.95,s));
float t=clamp(mix(l,mx,.35),0.,1.),L=mix(.1,.955,pow(t,.85));q*=(.015+.17*clamp(viv,0.,1.))*pow(sin(3.1416*clamp(.06+t*.84,0.,1.)),.7)*(1.-.72*smoothstep(.72,1.,t));
return mix(lab(L,q.x,q.y),x,keep);}
// Une image en gris, puis trois couleurs en ligne droite : noir, gris moyen, blanc. x l'image, y son fond, w la place dans le cadre.
// Deux teintes de même clarté gardent un écart de gris.
float gris(vec3 x){return clamp(mix(lum(x),max(x.r,max(x.g,x.b)),.25)+.12*dot(vec2(x.r-.5*(x.g+x.b),.866*(x.g-x.b)),vec2(.56,.83)),0.,1.);}
// Couleur de palette vers l'écran : teinte et vivacité réglables, tramage léger contre les paliers.
vec3 encre(vec3 c,vec3 x,vec2 w,float hue,float viv,float keep){vec2 q=turn(c.yz*(.55+viv),6.2832*hue);
return mix(lab(c.x,q.x,q.y),x,keep)+(fract(52.9829*fract(dot(floor(w*px),vec2(.06711,.00584))))-.5)/200.;}
// Le fond éclaire les zones sombres et creuse les zones claires : il se voit partout.
vec3 tons(vec3 x,vec3 y,vec2 w,float hue,float viv,float keep){float a=gris(x),t=clamp(a+gris(y)*(.5-.75*a),0.,1.)*2.;
return encre(t<1.?mix(pal[0],pal[1],t):mix(pal[1],pal[2],t-1.),x,w,hue,viv,keep);}
// Deux encres par calque : le fond y entre les deux premières, le premier plan x entre les deux autres. Le noir du premier plan laisse voir le fond, et le fond ombre ses grandes zones claires.
vec3 calques(vec3 x,vec3 y,vec2 w,float hue,float viv,float keep){float a=gris(x),b=gris(y);
return encre(mix(mix(pal[0],pal[1],b),mix(pal[2],pal[3],smoothstep(.15,.9,a)*(1.-.4*b)),smoothstep(.1,.3,a)),x,w,hue,viv,keep);}
// Trois encres sur un papier, comme en sérigraphie : l'image est séparée en trois plaques, tramées sous trois angles et mal calées d'un cheveu ; les encres se mélangent là où elles se recouvrent.
vec3 plaques(vec3 x,vec3 y,vec2 w,float hue,float viv,float keep){vec3 b=y*(.34-.5*lum(x)*lum(x)),n=vec3(lab(pal[0].x,pal[0].y,pal[0].z)),o=n;
vec2 q=(w-.5)*vec2(px.x/px.y,1.);float f=clamp(px.y/7.,36.,92.);
for(int j=0;j<3;j++){float a=.26+1.0472*float(j);vec2 s=vec2(cos(a*2.),sin(a*2.))*.0022;vec3 z=clamp(1.-A(w+s)-b,0.,1.);float g=min(z.r,min(z.g,z.b));
z=clamp(g*.68+(z-g)*1.5,0.,1.);float t=j==0?z.r:j==1?z.g*.95:z.b*.9;vec2 v=turn(q*f,a)*TAU;float d=.5+.25*(cos(v.x)+cos(v.y)),e=clamp(f*3.2/px.y,.06,.5);
vec2 r=turn(pal[j+1].yz*(.75+viv*.6),TAU*hue);o*=mix(vec3(1.),clamp(lab(pal[j+1].x,r.x,r.y)/max(n,.05),0.,1.),smoothstep(d-e,d+e,t*(1.+2.*e)-e));}
return mix(o,x,keep);}
// Cinq couleurs indexées : chaque point prend la plus proche, en clarté et en teinte, tramé avec la suivante.
vec3 cinq(vec3 x,vec3 y,vec2 w,float hue,float viv,float keep){vec3 z=clamp(x+y*(.4-.6*lum(x)),0.,1.);float lo=9.,hi=0.;for(int j=0;j<5;j++){lo=min(lo,pal[j].x);hi=max(hi,pal[j].x);}
vec3 f=vec3(mix(lo,hi,pow(lum(z),.8)),vec2(z.r-.5*(z.g+z.b),.866*(z.g-z.b))*.3),m=pal[0],s=pal[0];float a=9.,b=9.;
for(int j=0;j<5;j++){vec3 h=lab(pal[j].x,pal[j].y,pal[j].z);vec3 d=f-vec3(pal[j].x,vec2(h.r-.5*(h.g+h.b),.866*(h.g-h.b))*.16);float e=dot(d,d);if(e<a){b=a;s=m;a=e;m=pal[j];}else if(e<b){b=e;s=pal[j];}}
vec2 g=floor(w*px/max(1.,floor(px.y/300.)));float t=sqrt(a)/(sqrt(a)+sqrt(b)+1e-4),n=fract(dot(mod(g,2.),vec2(.5,.75)))*.8+fract(dot(mod(floor(g*.5),2.),vec2(.5,.75)))*.2;
return encre(n<(t-.18)*1.55?s:m,x,w,hue,viv,keep);}
vec2 hash2(vec2 q){return fract(sin(vec2(dot(q,vec2(127.1,311.7)),dot(q,vec2(269.5,183.3))))*43758.5453);}
// place d'un dessin de côté z : n'importe où dans le cadre, à peine coupé par le bord
vec2 spot(float z){return (hash2(vec2(ph,3.7))-.5)*(max(vec2(0.),vec2(px.x/px.y,1.)*zm-z)+.2*z);}
float hash3(vec3 q){q=fract(q*.1031);q+=dot(q,q.zyx+31.32);return fract((q.x+q.y)*q.z);}
float noise(vec3 q){vec3 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);vec2 e=vec2(0,1);
return mix(mix(mix(hash3(i),hash3(i+e.yxx),f.x),mix(hash3(i+e.xyx),hash3(i+e.yyx),f.x),f.y),mix(mix(hash3(i+e.xxy),hash3(i+e.yxy),f.x),mix(hash3(i+e.xyy),hash3(i+e.yyy),f.x),f.y),f.z);}
vec3 hsv(float h,float s,float v){return v*mix(vec3(1.),clamp(abs(fract(h+vec3(0.,.6667,.3333))*6.-3.)-1.,0.,1.),s);}
`;
/** Entête des modules de image-lib.ts. */
const LIB_HEAD = `#version 300 es
precision highp float;precision highp int;
in vec2 u;out vec4 O;
uniform sampler2D tA,tB,tC,tS;uniform float K_[4],C_[4],H_[4],tm,fr;uniform vec2 px,ct;uniform float zm;
#define P0 K_[0]
#define P1 K_[1]
#define P2 K_[2]
#define P3 K_[3]
#define T0 (H_[0]+C_[1])
#define T1 (H_[1]+C_[1])
#define T2 (H_[2]+C_[1])
#define T3 (H_[3]+C_[1])
#define N vec3(0.)
#define TAU 6.2831853
vec2 to(vec2 p){return p*vec2(px.y/px.x,1.)/zm+.5;}
vec3 A(vec2 p){return texture(tA,to(p)).rgb;}
vec3 B(vec2 p){return texture(tB,to(p)).rgb;}
vec3 prev(vec2 p){vec2 q=to(p+ct),b=step(vec2(0.),q)*step(q,vec2(1.));return texture(tS,q).rgb*b.x*b.y;}
`;
const LIB_CALL: Record<string, string> = {
  s: "f(p-ct,0,q)",
  g: "A(f(p-ct,0,q)+ct)",
  w: "A(f(p-ct,B(p),0,q)+ct)",
  r: "A(f(p,L(B(p)),L(B(p+vec2(.012,0.))),L(B(p+vec2(0.,.012))),0,q))",
  m: "f(A(p),B(p),0,q)",
  n: "f(p-ct,A(p),B(p),0,q)",
  c: "f(A(p),0,q)",
  k: "f(p,A(k_(p,0)),0,q)",
  e: "f(p-ct,A(p),0,q)",
  v: "f(A(p),A(p+g(p,0,0.)),A(p+g(p,0,1.)),0,q)",
};
const KIND_OF = new Map(Object.entries(LIB_KINDS).flatMap(([k, l]) => l.split(" ").map((n) => [n, k] as const)));
/** Motifs dont l'image précédente sert : calculés à cadence régulière. */
const MEMORY = new Set(["iecho", "ifume", "ifond", "ireac", "imire"]);
/** Aiguillages : l'image choisie est transmise telle quelle, sans calcul. */
export const SWITCHES = new Set(["isel", "isw", "imtx"]);
const ORDERS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
const wrap = (x: number, n: number) => ((Math.floor(x) % n) + n) % n;

/** Un shader existe pour ce type. */
export const hasShader = (type: string): boolean => type in IMAGE_GLSL || type in PARTS || SWITCHES.has(type) || KIND_OF.has(type.slice(1));

/** Source complète du shader d'un module. */
export function fragment(type: string): string {
  const own = IMAGE_GLSL[type] ?? PARTS[type]?.base;
  if (own) return `${HEAD}void main(){vec3 o;${own}O=vec4(clamp(o,0.,1.),1.);}`;
  const name = type.slice(1);
  const kind = KIND_OF.get(name)!;
  const call = LIB_CALL[kind].replace(/\bf\(/, `f_${name}(`).replace("k_(", `k_${name}(`).replaceAll("g(p", `g_${name}(p`);
  // seulement les fonctions utiles, dans l'ordre de la bibliothèque
  const used = new Set<string>();
  const need = (code: string) => {
    for (const w of code.match(/\b[A-Za-z]\w*\b/g) ?? []) {
      if (used.has(w) || !Object.hasOwn(LIB, w)) continue;
      used.add(w);
      need(LIB[w]);
    }
  };
  need(call);
  const body = Object.keys(LIB).filter((n) => used.has(n)).map((n) => LIB[n]).join("\n");
  return `${LIB_HEAD}${body}\nvoid main(){vec2 p=(u-.5)*vec2(px.x/px.y,1.)*zm;float q=C_[0]*.5;O=vec4(clamp(${call},0.,1.),1.);}`;
}

/** Sommets et couleurs d'un programme : un type de module, ou pour des grains `type:step` et `type:dots`. */
export function sources(key: string): [vert: string, frag: string] {
  const [type, pass] = key.split(":");
  return pass === "step" ? [VERT, stepShader(HEAD, type)] : pass === "dots" ? [dotShader(HEAD, type), DOT] : [VERT, fragment(type)];
}

/** Modules qui montrent un mot ou un signe dessiné. */
const SHEETS: Record<string, number> = { iword: WORDS.length, isign: SIGNS.length };
/** Paroles sans nouveau mot depuis ce temps (s) : l'image se vide. */
const HUSH = 2.6;
/** Mot ou signe montré : huit pas par volt, sans hésiter sur une limite. */
export function sheetAt(cv: number, last: number): number {
  const x = cv * 8 + 0.5;
  return Math.abs(x - last - 0.5) > 0.6 ? Math.floor(x) : last;
}
/** Position d'un aiguillage pour une tension donnée ; `last` : la précédente. */
export function switched(type: string, k: readonly number[], cv: number, last: number): number {
  if (type === "isw") return cv > (last ? 0.2 : 0.5) ? 1 : 0;
  const x = type === "isel" ? cv * 4 + (k[1] ?? 0) : cv * 6 + (k[0] ?? 0);
  // petite hystérésis : une tension posée sur une limite n'hésite pas
  return Math.abs(x - last - 0.5) > 0.55 ? Math.floor(x) : last;
}
const pickInput = (type: string, k: readonly number[], at: number, out: string): number =>
  type === "isw" ? at : type === "isel" ? wrap(at, Math.round(k[0] ?? 4)) : ORDERS[wrap(at, 6)][Number(out.slice(1)) - 1] ?? 0;

const VERT = `#version 300 es
out vec2 u;void main(){vec2 q=vec2(gl_VertexID<<1&2,gl_VertexID&2);u=q;gl_Position=vec4(q*2.-1.,0.,1.);}`;

export type ImageNode = {
  id: string;
  type: string;
  k: number[];
  /** Rang du potard SPEED (intégré en phase), −1 sinon. */
  speed: number;
  /** Rang du potard X du centre (Y le suit), −1 sinon. */
  center?: number;
  /** Rang du potard VIEW (échelle du dessin), −1 sinon. */
  view?: number;
  /** Prise de sortie branchée sur chaque entrée d'image (`module.oimg`). */
  from: (string | null)[];
  /** Texte dit (module LYRICS). */
  text?: string;
  cv: ArrayLike<number>;
  mask: number;
};

type Side = { tex: WebGLTexture; fbo: WebGLFramebuffer };
/** Image d'un module ; `sides` en a deux s'il relit son image précédente. */
type Target = { sides: Side[]; at: number; deep: boolean; share: number; final: boolean };
/** Dessins lourds et doux (relief, nuages, fluides) : calculés en plus petit, agrandis ensuite sans que cela se voie. */
const SOFT = new Set("igyr itor icube itempl isoie inebu imont icaus ifeu iecla iblur icloud iliss ijoy".split(" "));
const SOFT_SHARE = 0.7;

/** Ce qu'un module garde d'une image à l'autre, même sans être calculé. */
type State = { type: string; cv: Float32Array; phase: number; turns: Float32Array; at: number };
type Program = { prog: WebGLProgram; vert: WebGLShader; frag: WebGLShader; loc: Record<string, WebGLUniformLocation | null> | null };

/** Rendu WebGL2 des modules d'image. */
export class ImageRack {
  private gl: WebGL2RenderingContext;
  private programs = new Map<string, Program | null>();
  private targets = new Map<string, Target>();
  private states = new Map<string, State>();
  /** Position et vitesse des grains d'un module. */
  private clouds = new Map<string, { sides: Side[]; at: number; fresh: boolean }>();
  private nodes = new Map<string, ImageNode>();
  private songs = new Map<string, { key: string; lyrics: Lyrics }>();
  private readonly deep: boolean;
  private readonly exact: boolean;
  private readonly later: { COMPLETION_STATUS_KHR: number } | null;
  private clock = 0;
  /** Recul du cadre : au-delà de 1, plus de motif visible. */
  framing = 1;
  private turn = 0;
  private steps = 0;
  private black: WebGLTexture;
  private wave: WebGLTexture;
  private sheets = new Map<string, WebGLTexture>();
  /** Tableaux du module ART : textures par numéro, et ce que montre chaque module. */
  private photos = new Map<number, { tex: WebGLTexture | null; photo: Photo | null }>();
  private seen = new Map<string, number>();
  private gone = false;
  private pen: CanvasRenderingContext2D | null = null;
  private fonts = WORD_FONTS;
  private eye: { tex: WebGLTexture; fbo: WebGLFramebuffer };
  private bytes = new Uint8Array(64);
  private pixels = new Uint8Array(8 * 8 * 4);
  width = 0;
  height = 0;
  /** Définition des calques par rapport à l'écran. L'écran, lui, est toujours calculé en entier : ses couleurs restent nettes. */
  private inner = 1;
  private beat = 0;
  error: string | null = null;

  constructor(readonly canvas: HTMLCanvasElement) {
    const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" });
    if (!gl) throw new Error("WebGL2 indisponible");
    this.gl = gl;
    this.exact = !!gl.getExtension("EXT_color_buffer_float");
    this.deep = this.exact || !!gl.getExtension("EXT_color_buffer_half_float");
    this.later = gl.getExtension("KHR_parallel_shader_compile");
    gl.bindVertexArray(gl.createVertexArray());
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    this.black = this.texture(1, 1, new Uint8Array([0, 0, 0, 255]));
    this.wave = this.texture(1, 1, null);
    const tex = this.texture(8, 8, null);
    this.eye = { tex, fbo: this.frame(tex) };
  }

  private texture(w: number, h: number, data: Uint8Array | null, deep = false): WebGLTexture {
    const gl = this.gl;
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    if (deep) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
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

  /** Taille de l'écran et définition des calques ; les textures sont recréées. */
  resize(w: number, h: number, inner = 1): void {
    if (w === this.width && h === this.height && inner === this.inner) return;
    const gl = this.gl;
    const old = [...this.targets.values()].map((t) => this.extent(t));
    this.width = w;
    this.height = h;
    this.inner = inner;
    // les images en cours sont reprises à la nouvelle taille : traînées et mémoires ne s'éteignent pas
    [...this.targets.values()].forEach((t, i) => {
      const [aw, ah] = old[i];
      const [bw, bh] = this.extent(t);
      if (aw === bw && ah === bh) return;
      t.sides = t.sides.map((from) => {
        const side = this.side(t.deep, bw, bh);
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, from.fbo);
        gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, side.fbo);
        gl.blitFramebuffer(0, 0, aw, ah, 0, 0, bw, bh, gl.COLOR_BUFFER_BIT, gl.LINEAR);
        gl.deleteTexture(from.tex);
        gl.deleteFramebuffer(from.fbo);
        return side;
      });
    });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  /** Taille en pixels de l'image d'un module. */
  private extent(t: { share: number; final: boolean }): [number, number] {
    const share = t.final ? 1 : t.share * this.inner;
    return [Math.max(2, Math.round(this.width * share)), Math.max(2, Math.round(this.height * share))];
  }

  private side(deep: boolean, w: number, h: number): Side {
    const tex = this.texture(w, h, null, deep);
    return { tex, fbo: this.frame(tex) };
  }

  /** Image d'un module ; `twice` : il se relit, il lui en faut deux, plus fines pour que les traînées s'éteignent. */
  private target(id: string, twice: boolean, share: number, final: boolean): Target {
    let t = this.targets.get(id);
    if (t && t.sides.length < (twice ? 2 : 1)) {
      this.drop(id);
      t = undefined;
    }
    if (!t) {
      const deep = twice && this.deep;
      const [w, h] = this.extent({ share, final });
      t = { sides: Array.from({ length: twice ? 2 : 1 }, () => this.side(deep, w, h)), at: 0, deep, share, final };
      this.targets.set(id, t);
    }
    return t;
  }

  private drop(id: string): void {
    for (const x of [...(this.targets.get(id)?.sides ?? []), ...(this.clouds.get(id)?.sides ?? [])]) {
      this.gl.deleteTexture(x.tex);
      this.gl.deleteFramebuffer(x.fbo);
    }
    this.targets.delete(id);
    this.clouds.delete(id);
  }

  /** Grains d'un module, gardés d'une image à l'autre. */
  private cloud(id: string, width: number): { sides: Side[]; at: number; fresh: boolean } {
    let c = this.clouds.get(id);
    if (!c) {
      const gl = this.gl;
      const side = (): Side => {
        const tex = this.texture(1, 1, null);
        gl.texImage2D(gl.TEXTURE_2D, 0, this.exact ? gl.RGBA32F : gl.RGBA16F, width, GRAINS, 0, gl.RGBA, this.exact ? gl.FLOAT : gl.HALF_FLOAT, null);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        return { tex, fbo: this.frame(tex) };
      };
      this.clouds.set(id, (c = { sides: [side(), side()], at: 0, fresh: true }));
    }
    return c;
  }

  /** Programme prêt, ou null (en préparation sans bloquer la page, ou en erreur). */
  private program(type: string): Program | null {
    const gl = this.gl;
    let p = this.programs.get(type);
    if (p === undefined) {
      const prog = gl.createProgram()!;
      const add = (kind: number, src: string) => {
        const s = gl.createShader(kind)!;
        gl.shaderSource(s, src);
        gl.compileShader(s);
        gl.attachShader(prog, s);
        return s;
      };
      const [vert, frag] = sources(type);
      const v = add(gl.VERTEX_SHADER, vert);
      p = { prog, vert: v, frag: add(gl.FRAGMENT_SHADER, frag), loc: null };
      gl.linkProgram(prog);
      this.programs.set(type, p);
    }
    if (!p || p.loc) return p;
    if (this.later && !gl.getProgramParameter(p.prog, this.later.COMPLETION_STATUS_KHR)) return null;
    if (!gl.getProgramParameter(p.prog, gl.LINK_STATUS)) {
      if (!gl.isContextLost()) this.error = `${type} : ${gl.getShaderInfoLog(p.vert) || gl.getShaderInfoLog(p.frag) || gl.getProgramInfoLog(p.prog)}`;
      this.programs.set(type, null);
      return null;
    }
    p.loc = {};
    for (const n of ["tA", "tB", "tC", "tS", "W", "k", "c", "h", "tm", "ph", "fr", "mask", "px", "ct", "zm", "pal"]) p.loc[n] = gl.getUniformLocation(p.prog, n) ?? gl.getUniformLocation(p.prog, `${n.toUpperCase()}_`);
    return p;
  }

  /**
   * Tous les shaders de ces modules sont-ils prêts ? Lance la préparation de ceux qui manquent ; un appareil qui ne sait
   * pas compiler en arrière-plan en prépare un par appel. Un shader en erreur ne fait pas attendre.
   */
  ready(nodes: readonly ImageNode[]): boolean {
    const types = new Set<string>();
    for (const { type } of nodes) {
      if (SWITCHES.has(type) || !hasShader(type)) continue;
      types.add(type);
      const part = PARTS[type];
      if (part) types.add(`${type}:dots`);
      if (part?.step && this.deep) types.add(`${type}:step`);
    }
    let all = true;
    for (const type of types) {
      const fresh = !this.programs.has(type);
      if (!this.program(type) && this.programs.get(type) !== null) all = false;
      if (fresh && !this.later) return false;
    }
    return all;
  }

  /** Module dont l'image arrive vraiment par cette prise, à travers les aiguillages. */
  private source(ref: string | null | undefined): string | null {
    for (let hop = 0; ref && hop < 12; hop++) {
      const dot = ref.indexOf(".");
      const id = dot < 0 ? ref : ref.slice(0, dot);
      const n = this.nodes.get(id);
      if (!n || !SWITCHES.has(n.type)) return n ? id : null;
      ref = n.from[pickInput(n.type, n.k, this.states.get(id)?.at ?? 0, dot < 0 ? "" : ref.slice(dot + 1))];
    }
    return null;
  }

  /**
   * Avance les modules d'image, dans l'ordre donné (source vers écran). Ne calcule à chaque image que ce qui arrive
   * à un écran ou à un œil ; les autres, à tour de rôle, pour leur vignette.
   */
  render(nodes: readonly ImageNode[], dt: number, trace: (id: string) => ArrayLike<number> | null): void {
    const gl = this.gl;
    this.nodes = new Map(nodes.map((n) => [n.id, n]));
    for (const id of [...this.targets.keys()]) if (!this.nodes.has(id)) this.drop(id);
    for (const id of [...this.states.keys()]) if (!this.nodes.has(id)) this.states.delete(id);
    this.clock = (this.clock + dt) % 3600;
    // mémoires : 60 pas par seconde au plus, quel que soit l'écran
    this.steps += dt * 60;
    const step = this.steps >= 0.75;
    if (step) this.steps = 0;
    for (const n of nodes) {
      let s = this.states.get(n.id);
      // même numéro, autre module (nouveau patch) : il repart de zéro
      if (s && s.type !== n.type) {
        this.drop(n.id);
        s = undefined;
      }
      if (!s) this.states.set(n.id, (s = { type: n.type, cv: new Float32Array(4), phase: 0, turns: new Float32Array(4), at: 0 }));
      const jumpy = SWITCHES.has(n.type) ? 1 : 0.6;
      if (n.type in SHEETS || n.type === "iactu") s.at = sheetAt(n.cv[0] ?? 0, s.at);
      if (n.type === "iparo") {
        // phase : le temps passé sur le même mot
        const at = this.lines(n).at(n.cv[0] ?? 0);
        s.phase = at === s.at ? Math.min(s.phase + dt, 999) : 0;
        s.at = at;
      }
      for (let j = 0; j < 4; j++) {
        s.cv[j] += ((n.cv[j] ?? 0) - s.cv[j]) * jumpy;
        s.turns[j] = (s.turns[j] + (n.k[j] ?? 0) * dt) % 3600;
      }
      if (n.type === "screen") s.phase = (s.phase + 0.12 * dt) % 1024;
      if (n.speed >= 0) s.phase = (s.phase + n.k[n.speed] * dt) % 1024;
      if (SWITCHES.has(n.type)) s.at = switched(n.type, n.k, s.cv[0], s.at);
    }
    const wanted = new Set<string>();
    const want = (id: string | null) => {
      if (!id || wanted.has(id)) return;
      wanted.add(id);
      for (const f of this.nodes.get(id)!.from) want(this.source(f));
    };
    for (const n of nodes) if (n.type === "screen" || n.type === "luma") want(n.id);
    // ce qui ne sert que de fond à l'écran avance une image sur deux
    const front = new Set<string>();
    const lead = (id: string | null) => {
      if (!id || front.has(id)) return;
      front.add(id);
      const n = this.nodes.get(id)!;
      for (const f of n.type === "screen" ? n.from.slice(0, 1) : n.from) lead(this.source(f));
    };
    for (const n of nodes) if (n.type === "screen" || n.type === "luma") lead(n.id);
    this.beat ^= 1;
    this.turn = (this.turn + 1) % 24;
    nodes.forEach((n, i) => {
      if (SWITCHES.has(n.type) || (!wanted.has(n.id) && i % 24 !== this.turn)) return;
      if (this.beat && wanted.has(n.id) && !front.has(n.id) && this.targets.has(n.id) && !MEMORY.has(n.type) && !(n.type in PARTS)) return;
      const from = n.from.map((f) => this.source(f));
      const memory = MEMORY.has(n.type) || n.type in PARTS;
      const t = this.target(n.id, memory || from.includes(n.id), SOFT.has(n.type) ? SOFT_SHARE : 1, n.type === "screen");
      const [tw, th] = this.extent(t);
      if (memory && !step) return;
      const pr = this.program(n.type);
      if (!pr?.loc) return;
      const s = this.states.get(n.id)!;
      const next = t.sides.length > 1 ? 1 - t.at : 0;
      const feed = (pr: Program, memo: WebGLTexture, more = 0) => {
        gl.useProgram(pr.prog);
        this.bind(pr, "tA", 0, this.image(from[0]));
        this.bind(pr, "tB", 1, this.image(from[1]));
        this.bind(pr, "tC", 2, this.image(from[2]));
        this.bind(pr, "tS", 3, memo);
        if (n.type === "iwave") this.scope(pr, trace(n.id));
        if (n.type in SHEETS) this.bind(pr, "W", 4, this.sheet(n.type, wrap(s.at + Math.round(n.k[0] ?? 0), SHEETS[n.type]), n.type === "iword" ? Math.round(n.k[1] ?? 0) : 0));
        if (n.type === "iparo") {
          const t = s.phase < HUSH ? this.lines(n).show(s.at) : "";
          this.bind(pr, "W", 4, t ? this.sheet(n.type, 0, Math.round(n.k[1] ?? 0), t) : this.black);
        }
        const art = n.type === "iactu" ? this.art(n.id, wrap(s.at + Math.round(n.k[0] ?? 1) - 1, ART_COUNT)) : null;
        if (n.type === "iactu") this.bind(pr, "W", 4, art ?? this.black);
        const loc = pr.loc!;
        gl.uniform1fv(loc.k, Float32Array.from({ length: 4 }, (_, j) => n.k[j] ?? 0));
        gl.uniform1fv(loc.c, s.cv);
        gl.uniform1fv(loc.h, s.turns);
        gl.uniform1f(loc.tm, this.clock);
        gl.uniform1f(loc.ph, n.type in SHEETS ? wrap(s.at + Math.round(n.k[0] ?? 0), SHEETS[n.type]) : s.phase);
        gl.uniform1f(loc.fr, Math.min(6, Math.max(1, dt * 60)));
        gl.uniform1i(loc.mask, n.mask | more | (art ? 1024 : 0));
        gl.uniform2f(loc.px, tw, th);
        gl.uniform1f(loc.zm, this.field(n));
        const pal = n.type === "screen" ? paletteTones(n.k[0]) : null;
        if (pal) gl.uniform3fv(loc.pal, pal);
        const [x, y] = this.center(n);
        gl.uniform2f(loc.ct, x, y);
      };
      const into = (side: Side, w: number, h: number) => {
        gl.bindFramebuffer(gl.FRAMEBUFFER, side.fbo);
        gl.viewport(0, 0, w, h);
      };
      const part = PARTS[n.type];
      const steps = part?.step && this.deep ? this.program(`${n.type}:step`) : null;
      const dots = part ? this.program(`${n.type}:dots`) : null;
      if (part && (!dots?.loc || (part.step && this.deep && !steps?.loc))) return;
      const wide = part?.space ? GRAINS * 2 : GRAINS;
      const cloud = steps ? this.cloud(n.id, wide) : null;
      if (steps && cloud) {
        feed(steps, cloud.sides[cloud.at].tex, cloud.fresh ? 256 : 0);
        cloud.at = 1 - cloud.at;
        cloud.fresh = false;
        into(cloud.sides[cloud.at], wide, GRAINS);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      feed(pr, t.sides.length > 1 ? t.sides[t.at].tex : this.black);
      into(t.sides[next], tw, th);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (dots) {
        feed(dots, cloud ? cloud.sides[cloud.at].tex : this.black, cloud ? 512 : 0);
        gl.enable(gl.BLEND);
        gl.blendEquation(part!.glow ? gl.FUNC_ADD : gl.MAX);
        gl.blendFunc(gl.ONE, gl.ONE);
        gl.drawArrays(gl.POINTS, 0, GRAINS * GRAINS);
        gl.disable(gl.BLEND);
      }
      t.at = next;
    });
  }

  /** Étendue du dessin montrée par un module : le cadre, vu de plus près ou de plus loin (potard VIEW). */
  private field(n: ImageNode): number {
    return this.framing / ((n.view ?? -1) < 0 ? 1 : Math.max(0.05, n.k[n.view!] ?? 1));
  }

  /** Centre d'un module, autour duquel il erre lentement ; au milieu du cadre, il n'en bouge pas. */
  private center(n: ImageNode): [number, number] {
    if (n.center === undefined || n.center < 0) return [0, 0];
    const [x, y] = [n.k[n.center] ?? 0, n.k[n.center + 1] ?? 0];
    const [far, turn] = [Math.hypot(x, y) * 0.3, (this.clock / 3600) * 2 * Math.PI];
    const half = this.field(n) / 2;
    return [(x + far * Math.sin(turn * 61)) * half * (this.width / this.height), (y + far * Math.cos(turn * 43)) * half];
  }

  private image(ref: string | null | undefined): WebGLTexture {
    const id = this.source(ref);
    const t = id ? this.targets.get(id) : undefined;
    return t ? t.sides[t.at].tex : this.black;
  }

  private bind(pr: Program, name: string, unit: number, tex: WebGLTexture): void {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(pr.loc![name], unit);
  }

  /** Polices des mots ; ceux déjà dessinés se refont. */
  setFonts(fonts: WordFonts): void {
    this.fonts = fonts;
    for (const t of this.sheets.values()) this.gl.deleteTexture(t);
    this.sheets.clear();
  }

  /** Texture d'un mot ou d'un signe ; les dernières servies sont gardées. */
  /** Paroles découpées du module `n`, gardées tant que le texte ne change pas. */
  private lines(n: ImageNode): Lyrics {
    const lang = Math.round(n.k[0] ?? 0);
    const key = `${lang}${n.text ?? ""}`;
    let l = this.songs.get(n.id);
    if (l?.key !== key) this.songs.set(n.id, (l = { key, lyrics: new Lyrics(n.text ?? "", lang) }));
    return l!.lyrics;
  }

  private sheet(type: string, at: number, face: number, text = ""): WebGLTexture {
    const gl = this.gl;
    const key = `${type}:${at}:${face}:${text}`;
    let tex = this.sheets.get(key);
    if (tex) this.sheets.delete(key);
    else {
      if (!this.pen) {
        const c = document.createElement("canvas");
        c.width = c.height = SHEET;
        this.pen = c.getContext("2d");
      }
      if (!this.pen) return this.black;
      drawSheet(this.pen, type, at, face, this.fonts, text);
      if (this.sheets.size >= 10) {
        const [old, t] = this.sheets.entries().next().value!;
        gl.deleteTexture(t);
        this.sheets.delete(old);
      }
      gl.activeTexture(gl.TEXTURE0 + 4);
      tex = this.texture(1, 1, new Uint8Array(4));
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, gl.RG, gl.UNSIGNED_BYTE, this.pen.canvas);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    }
    this.sheets.set(key, tex);
    return tex;
  }

  /** Tableau d'un numéro ; tant qu'il arrive, le module garde celui qu'il montrait. */
  private art(id: string, at: number): WebGLTexture | null {
    const gl = this.gl;
    let slot = this.photos.get(at);
    if (slot) {
      this.photos.delete(at);
      this.photos.set(at, slot);
    } else {
      const mine: { tex: WebGLTexture | null; photo: Photo | null } = { tex: null, photo: null };
      this.photos.set(at, (slot = mine));
      void artFrame(at).then((f) => {
        if (this.gone || this.photos.get(at) !== mine) return;
        if (!f) {
          // pas de photo : nouvel essai dans une minute
          setTimeout(() => this.photos.get(at) === mine && this.photos.delete(at), 61000);
          return;
        }
        gl.activeTexture(gl.TEXTURE0 + 4);
        mine.tex = this.texture(1, 1, new Uint8Array(4));
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, f.image);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        const { title, by, license, url, src } = f;
        mine.photo = { title, by, license, url, src };
      }, () => null);
      for (const [old, s] of this.photos) {
        if (this.photos.size <= 10) break;
        if ([...this.seen.values()].includes(old)) continue;
        if (s.tex) gl.deleteTexture(s.tex);
        this.photos.delete(old);
      }
    }
    if (slot.tex) this.seen.set(id, at);
    const shown = slot.tex ?? this.photos.get(this.seen.get(id) ?? -1)?.tex;
    return shown ?? null;
  }

  /** Photos de ce patch déjà montrées, à créditer. */
  credits(): Photo[] {
    for (const id of [...this.seen.keys()]) if (this.nodes.get(id)?.type !== "iactu") this.seen.delete(id);
    return this.seen.size ? [...this.photos.values()].flatMap((s) => s.photo ?? []) : [];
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
    const pr = this.program("icopy");
    if (!pr?.loc) return;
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
    if (!pr?.loc) return [0, 0, 0, 0];
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.eye.fbo);
    gl.viewport(0, 0, 8, 8);
    gl.useProgram(pr.prog);
    this.bind(pr, "tA", 0, this.image(id));
    gl.uniform2f(pr.loc.px, 8, 8);
    gl.uniform1f(pr.loc.zm, 1);
    gl.uniform1fv(pr.loc.k, [0.5, 0, 0, 0]);
    gl.uniform1fv(pr.loc.c, [0, 0, 0, 0]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.readPixels(0, 0, 8, 8, gl.RGBA, gl.UNSIGNED_BYTE, this.pixels);
    const s = [0, 0, 0];
    this.pixels.forEach((v, i) => i % 4 < 3 && (s[i % 4] += v / 64 / 255));
    return [s[0], s[1], s[2], s[0] * 0.299 + s[1] * 0.587 + s[2] * 0.114];
  }

  dispose(): void {
    this.gone = true;
    for (const id of [...this.targets.keys()]) this.drop(id);
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
}
