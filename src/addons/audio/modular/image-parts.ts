/**
 * Particules du synthé d'images : des filtres, une image entre et ce sont des grains qui la redessinent.
 *
 * Chaque module garde position et vitesse de ses grains dans une texture, avancée par `step` ; `place` pose ensuite un point
 * par grain, par-dessus le fond `base`. Le plus clair gagne : rien ne sature, l'ordre de dessin ne compte pas.
 *
 * Variables, en plus de celles d'image.ts : `i` rang du grain, `q` position et `v` vitesse (repère centré, hauteur 1),
 * `H` place de repos, `r` et `s` hasards du pas, `dt` secondes ; `place` rend `at` (position), `x` (couleur), `z` (taille, 1 = grille pleine).
 */
export const GRAINS = 128;

type Part = { base: string; step?: string; place: string };
export const PARTS: Record<string, Part> = {
  // l'image tient par des ressorts : le courant la fait onduler, une tension la souffle, elle se reforme
  igrain: {
    base: "o=vec3(0.);",
    step: "H*=1.15;if(fresh){q=H;v=vec2(0.);}vec2 w=swirl(q*2.5,ph*.4);float e=max(0.,c[0]);v+=dt*((H-q)*(.6+60.*k[2]*k[2])+w*k[1]*4.+e*(normalize(q+1e-4)*2.+w*5.)*(.3+r.x)*1.2);v*=pow(.93,fr);q+=v*dt;",
    place: "H*=1.15;if(!has(9))at=H;x=A(uv(H));z=1.15*(.5+2.*k[0])*(.35+.9*lum(x));",
  },
  // les grains coulent le long des contours et prennent la couleur de l'endroit
  iflux: {
    base: "o=max(self(u)*pow(.955,fr)-.002*fr,A(u)*.12);",
    step: "vec2 e=vec2(.02,0.);vec2 g=vec2(lum(A(uv(q+e)))-lum(A(uv(q-e))),lum(A(uv(q+e.yx)))-lum(A(uv(q-e.yx))))/.04;vec2 d=vec2(-g.y,g.x)*.3;d/=max(1.,length(d));v=mix(v,mix(swirl(q*2.,tm*.08)*.9,d,k[2])*k[3]*(1.+3.*max(0.,c[0])),1.-pow(.85,fr));q+=v*dt;"
      + "if(fresh||r.x<dt/k[1]||out_(q)){vec2 a=P(s),b=P(r.yx*.5+s.yx*.5);q=lum(A(uv(a)))>lum(A(uv(b)))?a:b;v=vec2(0.);}",
    place: "x=A(uv(q));z=(.2+1.3*k[0])*step(.03,lum(x));",
  },
  // une frappe lance une gerbe, teintée par l'image
  igerb: {
    base: "o=max(self(u)*pow(.9,fr)-.002*fr,A(u)*.7);",
    step: "if(fresh)q=vec2(99.);if(q.x>50.){float b=has(0)?smoothstep(.15,.9,c[0])*.07:.008;if(r.x<b*fr){float a=TAU*s.x;q=vec2(has(1)?c[1]*.5:.28*sin(tm*.37),has(2)?c[2]*.5:.2*sin(tm*.53+1.));v=vec2(cos(a),sin(a))*k[1]*(.15+1.6*s.y*s.y);}}"
      + "else{v+=(swirl(q*3.,tm*.3)*.5-vec2(0.,k[2]*1.4))*dt;v*=pow(.98,fr);q+=v*dt;if(s.x<dt/k[3]||out_(q))q=vec2(99.);}",
    place: "x=A(uv(H));float m=max(x.r,max(x.g,x.b));x=m<.02?vec3(.8):x/m*mix(.55,.95,h.y);z=(.2+1.3*k[0])*(.3+1.1*h.x*h.x);",
  },
  // l'image devient un relief de points vu en perspective, à plat ou enroulé en boule
  irel3: {
    base: "o=vec3(0.);",
    place: "x=A(uv(H));float l=lum(x),y=k[1]*(1.+2.*max(0.,c[0])),b=smoothstep(0.,1.,k[2]),a=mix(sin(ph*1.6)*.7,ph*2.,b)+c[1]*TAU,Z=zm*min(1.,1.15*px.x/px.y),n=(h.x-.5)*TAU,m=(h.y-.5)*3.1416;"
      + "vec3 f=vec3(H,(l-.4)*y*.7*Z),g=vec3(sin(n)*cos(m),sin(m),cos(n)*cos(m))*(.3+l*y*.28)*Z,t=mix(f,g,b);t.xz=turn(t.xz,a);t.yz=turn(t.yz,mix(.55,.3,b));"
      + "t.z/=Z;float w=1.5/max(.3,1.5-t.z);at=t.xy*w;x*=clamp(.65+t.z*1.1,.12,1.25);z=(.4+1.8*k[0])*w*(.45+.8*l);",
  },
};

const MORE = `uniform float tm;
bool out_(vec2 q){vec2 a=abs(uv(q)-.5);return max(a.x,a.y)>.56;}
vec2 P(vec2 w){return (w-.5)*vec2(px.x/px.y,1.)*zm;}
vec2 rest(int i){return vec2(uint(i)*3242174889u,uint(i)*2447445414u)/4294967296.;}
// deux trames tournées : une seule laisserait voir sa grille
vec2 eddy(vec2 q,float t){float n=noise(vec3(q,t));return vec2(noise(vec3(q+vec2(0.,.06),t))-n,n-noise(vec3(q+vec2(.06,0.),t)))/.06;}
vec2 swirl(vec2 q,float t){return turn(eddy(turn(q,.6)+3.7,t),-.6)*.7+turn(eddy(turn(q*1.6,2.1)+11.3,t+5.),-2.1)*.5;}
`;

/** Avance des grains : un texel par grain. `head` : fonctions communes d'image.ts. */
export const stepShader = (head: string, type: string): string => `${head}${MORE}void main(){ivec2 I=ivec2(gl_FragCoord.xy);int i=I.y*${GRAINS}+I.x;vec4 S=texelFetch(tS,I,0);
vec2 q=S.xy,v=S.zw,H=P(rest(i)),r=hash2(vec2(float(i)*.0137,fract(tm)*91.7)),s=hash2(r*57.3+vec2(float(i)*.0071,3.7));bool fresh=has(8);float dt=fr/60.;
${PARTS[type].step}O=vec4(q,v);}`;

/** Un point par grain. */
export const dotShader = (head: string, type: string): string => `${head.replace("in vec2 u;out vec4 O;", "out vec3 V;")}${MORE}void main(){int i=gl_VertexID;vec4 S=texelFetch(tS,ivec2(i%${GRAINS},i/${GRAINS}),0);
vec2 h=rest(i),H=P(h),q=has(9)?S.xy:H,v=S.zw,at=q;vec3 x=vec3(0.);float z=1.;
${PARTS[type].place}V=x;float d=sqrt(px.x*px.y/${GRAINS * GRAINS}.)*z;gl_PointSize=clamp(d,1.,px.y*.08);gl_Position=vec4(uv(at)*2.-1.,0.,1.);if(d<.2||lum(x)<.015)gl_Position=vec4(9.,9.,0.,1.);}`;
export const DOT = `#version 300 es
precision highp float;in vec3 V;out vec4 O;void main(){O=vec4(V*smoothstep(1.,.55,length(gl_PointCoord-.5)*2.),1.);}`;
