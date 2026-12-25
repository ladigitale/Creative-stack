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

/** `space` : position et vitesse en trois dimensions (`Q`, `V3`), sur deux texels par grain. `glow` : les points s'ajoutent. */
type Part = { base: string; step?: string; place: string; space?: boolean; glow?: boolean };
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
  // une nuée, toujours la même, qui passe d'une forme de l'espace à une autre
  inuee: {
    space: true,
    glow: true,
    base: "o=max(self(u)*pow(.86,fr)-.003*fr,A(u)*.07);",
    step: "if(fresh){Q=(vec3(r,s.x)-.5)*2.4;V3=vec3(0.);}float e=max(0.,c[0]),n=k[0]+c[1]*12.;int w=int(mod(floor(n+.01),12.));vec3 g=form(w,Q,h,s0,tm);float l=length(g);g*=min(1.,2.6/max(l,1e-4));"
      + "float a=k[2]*k[2]*1.2+e*.45;if(a>.01)g+=(vec3(swirl(Q.xy*1.6,tm*.13),0.)+vec3(0.,swirl(Q.yz*1.6+7.,tm*.11)))*a;if(length(Q)>2.2)g-=Q;V3=mix(V3,g,1.-exp(-dt*(w<4?25.:1.6+3.*s0.x)));Q+=V3*dt;",
    place: "x=A(uv(H));float m=max(x.r,max(x.g,x.b));x=mix(vec3(.75),x/max(m,.02),smoothstep(.02,.1,m))*(.35+.65*m);vec3 t=Q;t.xz=turn(t.xz,ph*2.+c[2]*TAU);t.yz=turn(t.yz,.55+.35*sin(ph*.7));"
      + "float Z=zm*min(1.,1.1*px.x/px.y),w=2.6/max(.6,2.6-t.z);at=t.xy*w*Z*.4;x*=clamp(.5+t.z*.5,.08,1.)*.4;z=(.25+.8*k[1])*w*(.6+.8*h.x);",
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

/** Formes de l'espace, de rayon 1 environ : vitesse voulue d'un grain en `p`. Les quatre premières sont des attracteurs, suivis tels quels. */
const FORMS = `#undef p
vec3 form(int n,vec3 p,vec2 h,vec2 s,float t){
if(n==0){vec3 a=p.xzy*31.+vec3(0.,0.,25.);return vec3(10.*(a.y-a.x),a.x*(28.-a.z)-a.y,a.x*a.y-2.6667*a.z).xzy*.0097;}
if(n==1){vec3 a=p.xzy*1.5+vec3(0.,0.,.7);return vec3((a.z-.7)*a.x-3.5*a.y,3.5*a.x+(a.z-.7)*a.y,.6+.95*a.z-a.z*a.z*a.z/3.-dot(a.xy,a.xy)*(1.+.25*a.z)+.1*a.z*a.x*a.x*a.x).xzy*.35;}
if(n==2){vec3 a=p*4.2;return (sin(a.yzx)-.208186*a)*.6;}
if(n==3){vec3 a=p*11.-3.;return (-1.4*a-4.*a.yzx-4.*a.zxy-a.yzx*a.yzx)*.018;}
float a=h.x*TAU+t*.12,b=h.y*TAU,q=s.x*TAU,d=sqrt(s.y);vec3 T;
if(n==4){float y=1.-2.*h.y,w=sqrt(1.-y*y);T=vec3(cos(a)*w,y,sin(a)*w)*.95;}
else if(n==5){b+=t*.3;T=vec3(cos(a)*(.75+.3*cos(b)),.3*sin(b),sin(a)*(.75+.3*cos(b)));}
else if(n==6){float w=.62+.26*cos(3.*a);T=vec3(w*cos(2.*a),w*sin(2.*a),.34*sin(3.*a))+vec3(cos(q)*cos(b),sin(q)*cos(b),sin(b))*.11*d;}
else if(n==7){float y=h.x*2.-1.,o=y*5.+t*.4;if(h.y<.8){o+=s.x<.5?0.:3.1416;T=vec3(cos(o)*.42,y,sin(o)*.42)+(vec3(h.y*1.25,s.y,fract(s.x*2.))-.5)*.1;}else{y=(floor(h.x*24.)+.5)/12.-1.;o=y*5.+t*.4;T=vec3(cos(o)*.42*(s.x*2.-1.),y,sin(o)*.42*(s.x*2.-1.));}}
else if(n==8){float w=(h.y-.5)*.6,r=.75+w*cos(a*.5);a=h.x*TAU;r=.75+w*cos(a*.5+t*.2);T=vec3(cos(a)*r,w*sin(a*.5+t*.2),sin(a)*r)*1.15;}
else if(n==9){float w=pow(h.y,.6),o=floor(h.x*3.)*TAU/3.+w*4.5-t*.15+(s.x-.5)*(s.x-.5)*sign(s.x-.5)*4.*(1.1-.4*w);T=vec3(cos(o)*w,(s.y-.5)*.35*exp(-w*w*5.),sin(o)*w)*1.15;}
else if(n==10){vec3 g=vec3(h,s.x)*2.-1.;float f=floor(s.y*3.);vec3 u=sign(g);T=f<1.?vec3(g.x,u.yz):f<2.?vec3(u.x,g.y,u.z):vec3(u.xy,g.z);T=mix(T,g*.5,step(.8,fract(s.y*3.)))*.62;}
else{vec2 g=(h-.5)*2.3;T=vec3(g.x,.28*sin(length(g)*7.-t*1.6)*exp(-dot(g,g)*.7),g.y);}
return (T-p)*(1.+2.2*s.x);}
`;

/** Avance des grains : un texel par grain, deux côte à côte en trois dimensions. `head` : fonctions communes d'image.ts. */
export const stepShader = (head: string, type: string): string => {
  const { step, space } = PARTS[type];
  const read = space
    ? `ivec2 J=ivec2(I.x%${GRAINS},I.y);vec3 Q=texelFetch(tS,J,0).xyz,V3=texelFetch(tS,J+ivec2(${GRAINS},0),0).xyz;int i=J.y*${GRAINS}+J.x;vec2 h=rest(i),s0=hash2(h*71.3+3.1);`
    : `int i=I.y*${GRAINS}+I.x;vec4 S=texelFetch(tS,I,0);vec2 q=S.xy,v=S.zw,H=P(rest(i));`;
  return `${head}${MORE}${space ? FORMS : ""}void main(){ivec2 I=ivec2(gl_FragCoord.xy);${read}
vec2 r=hash2(vec2(float(i)*.0137,fract(tm)*91.7)),s=hash2(r*57.3+vec2(float(i)*.0071,3.7));bool fresh=has(8);float dt=fr/60.;
${step}O=${space ? `vec4(I.x<${GRAINS}?Q:V3,1.)` : "vec4(q,v)"};}`;
};

/** Un point par grain. */
export const dotShader = (head: string, type: string): string => `${head.replace("in vec2 u;out vec4 O;", "out vec3 V;")}${MORE}${PARTS[type].space ? FORMS : ""}void main(){int i=gl_VertexID;vec4 S=texelFetch(tS,ivec2(i%${GRAINS},i/${GRAINS}),0);
vec2 h=rest(i),H=P(h),q=has(9)?S.xy:H,v=S.zw,at=q;vec3 x=vec3(0.);float z=1.;
${PARTS[type].space ? "vec3 Q=S.xyz;if(!has(9))Q=form(4,vec3(0.),h,h.yx,0.)*.5;" : ""}${PARTS[type].place}V=x;if(any(isnan(at)))z=0.;float d=sqrt(px.x*px.y/${GRAINS * GRAINS}.)*z;gl_PointSize=clamp(d,1.,px.y*.08);gl_Position=vec4(uv(at)*2.-1.,0.,1.);if(d<.2||lum(x)<.015)gl_Position=vec4(9.,9.,0.,1.);}`;
export const DOT = `#version 300 es
precision highp float;in vec3 V;out vec4 O;void main(){O=vec4(V*smoothstep(1.,.55,length(gl_PointCoord-.5)*2.),1.);}`;
