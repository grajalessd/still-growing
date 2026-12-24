/* Los mundos de la subida: copas, tierra, lluvia y agua, nieve. Cada uno es un shader; se apilan con transparencia. */
window.Mundos = (() => {
const CAB = `precision highp float;uniform vec2 R,M,V;uniform float T,B;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.55+ns(p*2.1+7.)*.3+ns(p*4.3+19.)*.15;}
`;
const FS = {
copas: `uniform float N,Z,A;uniform sampler2D CO;
float est(vec2 p,float k){vec2 g=p*k;vec2 i=floor(g),f=fract(g);float r=h1(i);vec2 c=.2+.6*vec2(h1(i+2.),h1(i+5.));
 return smoothstep(.055*r*r+.012,0.,length(f-c))*step(.72,r)*(.55+.45*sin(T*(1.+r*2.)+r*60.));}
void main(){vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);vec2 q=(px-.5*R)/max(R.x,R.y);vec2 p=q*2.;
 float a=T*.006;mat2 g=mat2(cos(a),-sin(a),sin(a),cos(a));vec2 s=g*p;
 float neb=fb(s*2.2+vec2(3.,1.)),v=fb(s*5.+9.);float via=exp(-pow((s.x*.8+s.y*.55+(neb-.5)*.5)*2.6,2.));
 vec3 n=mix(vec3(.012,.05,.12),vec3(.07,.227,.37),smoothstep(1.2,.0,length(p)+.2));n+=vec3(.10,.42,.55)*via*v*1.15+vec3(.35,.5,.5)*via*pow(v,3.)*.9;
 n+=vec3(.9,.97,1.)*(est(s+1.,26.)+est(s+4.,48.)*.7+est(s+8.,90.)*.45)*(1.+B*.8);
 vec3 d=mix(vec3(.16,.47,.62),vec3(.5,.82,.9),smoothstep(1.,.0,length(p)));d=mix(d,vec3(.95,.98,.97),smoothstep(.5,.8,fb(s*1.7+T*.012))*.7);
 vec3 c=mix(d,n,N);
 vec2 uv=.5+q/Z*(1.+.0)+(M-.5)*.02;float w=length(q);uv+=vec2(sin(uv.y*13.+T*.8),cos(uv.x*11.+T*.7))*.0016*(.4+w*2.);
 vec4 h=texture2D(CO,uv);vec2 dd=(px-M*R)/R.y;uv-=V*exp(-dot(dd,dd)*14.)*.012;h=texture2D(CO,uv);
 float l=dot(h.rgb,vec3(.3,.59,.11));vec3 noche=mix(vec3(l),h.rgb,.72)*vec3(.34,.55,.62)*(1.05-w*.5)+vec3(.02,.09,.10)*smoothstep(.55,.12,w)*l*3.;
 c=mix(c,mix(h.rgb*1.12,noche,N),h.a);c+=vec3(.12,.4,.5)*smoothstep(.34,.0,w)*.16*(1.+B);
 c*=1.-w*w*.8;c+=(h1(px+fract(T))-.5)*.02;
 float al=A>=1.?1.:smoothstep(0.,.22,A*1.25-fb(px/R.y*3.)-.02);gl_FragColor=vec4(c,al);}`,
tierra: `uniform float G,PU,E;uniform sampler2D RA,TI;
void main(){vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);float asp=2000./1420.;float H=max(R.y,R.x/asp)*1.08,W=H*asp;
 float x=px.x/R.y,y=px.y/R.y;float bl=ns(vec2(x*70.,2.))*.5+ns(vec2(x*160.,7.))*.5;float s=E+(ns(vec2(x*3.,4.))-.5)*.05-pow(bl,2.)*.055*(.8+.2*sin(T*1.4+x*9.));float d=y-s;
 vec2 uv=vec2(.5,.47)+(px-.5*R)/vec2(W,H)+(M-.5)*.012;uv.y-=E>0.?E*.35:0.;
 vec3 t=texture2D(TI,uv).rgb,ra=texture2D(RA,uv).rgb;float dc=abs(uv.x-.5)/(.5*R.x/W);float n=fb(uv*vec2(14.,20.))*.3;
 float fr=1.-G*1.2,m=smoothstep(fr-.02,fr+.10,dc+n-.12);vec3 c=mix(t,ra,m);
 float raiz=smoothstep(.05,.2,dot(ra-t,vec3(.5)));float on=raiz*m;
 c+=vec3(.28,.78,.9)*on*exp(-pow((dc+n-.12-fr)*9.,2.))*.75*step(.01,G)*step(G,.995);
 float b=exp(-pow((dc-PU*1.5+.2)*5.,2.));c+=vec3(.3,.85,.95)*raiz*b*step(.001,PU)*1.1;
 c+=vec3(.16,.5,.55)*raiz*smoothstep(.55,0.,length((uv-vec2(.5,.47))*vec2(1.5,2.)))*smoothstep(.9,1.,G)*(.22+.16*sin(T*1.3)+.5*B);
 vec2 l=(px-M*R)/R.y;c*=.82+1.15*exp(-dot(l,l)*7.);
 c+=vec3(.6,.5,.35)*smoothstep(.03,0.,length(fract(vec2(x*9.,y*9.-T*.05))-.5-.3*(vec2(h1(floor(vec2(x*9.,y*9.-T*.05))),h1(floor(vec2(x*9.,y*9.-T*.05))+3.))-.5)))*.16;
 c=mix(vec3(.05,.10,.025)*(.5+bl),c,smoothstep(.0,.07,d));vec2 v=px/R-.5;c*=1.-dot(v,v)*.8;c+=(h1(px+fract(T))-.5)*.018;
 gl_FragColor=vec4(c,E<-.1?1.:smoothstep(-.002,.003,d));}`,
lluvia: `uniform float NIVEL,CAM,SOL,PEGA,COPA;uniform sampler2D SI,CA,CL,CO;
vec2 cubre(vec2 px,float cy,float z){float H=max(R.y,R.x/.5625)*z,m=.5*R.y/H;
 return vec2(.5,clamp(cy,m+.012,1.-m-.012))+(px-.5*R)/vec2(H*.5625,H);}
/* gotas pegadas al lente: xy desvio, z cuerpo */
vec3 gotas(vec2 p,float k,float t){vec2 g=p*k;g.y-=t*.12;vec2 i=floor(g),f=fract(g)-.5;float r=h1(i);
 vec2 c=(vec2(h1(i+3.),h1(i+9.))-.5)*.5;float vida=fract(r*7.+t*.09),rad=mix(.06,.23,r*r)*smoothstep(0.,.08,vida)*smoothstep(1.,.6,vida);
 vec2 d=f-c;d.y*=.86;float q=length(d)/max(rad,.001);float m=smoothstep(1.,.0,q)*step(.72,r);return vec3(d*m,m);}
float hilo(vec2 p,float k,float v){p.x+=p.y*.07;vec2 g=vec2(p.x*k,p.y*k*.045-T*v);g.y+=h1(vec2(floor(g.x),3.))*9.;
 vec2 i=floor(g),f=fract(g);float r=h1(i);return smoothstep(.09,0.,abs(f.x-.2-r*.6))*smoothstep(0.,.55,f.y)*smoothstep(1.,.8,f.y)*step(.5,r);}
vec4 copa(vec2 p,float lado){float an=R.x/R.y;vec2 q=p;q.x=lado<0.?p.x:an-p.x;float ab=1.-COPA;q.x+=ab*(.62*an+.25)+sin(T*.7+lado)*.006;q.y+=ab*.16;
 vec2 e=(q-vec2(.16*an,.02))/vec2(.46*an+.05,.44);float b=length(e)+(fb(q*7.+lado*3.)-.5)*.75;
 vec4 h=texture2D(CO,vec2(.12,.45)+q*vec2(.42,.5)+vec2(sin(q.y*9.+T*1.3),cos(q.x*8.+T))*.0022);
 return vec4(h.rgb*vec3(.34,.5,.52)*(1.1-.5*b),h.a*smoothstep(1.02,.86,b));}
vec3 arriba(vec2 px){vec2 p=px/R.y;float moj=1.-SOL*.6;
 vec3 g=gotas(p,5.,T)+gotas(p+3.1,9.,T*1.3)*.6;g*=mix(1.,PEGA*.6,SOL);
 vec2 uv=cubre(px,mix(.42,.5,SOL),1.06);uv.x+=(M.x-.5)*.012;uv+=vec2(sin(uv.y*9.+T*.6),0.)*.0012;uv-=g.xy*.1;
 vec3 c=texture2D(CL,uv).rgb;float l=dot(c,vec3(.3,.59,.11));
 vec3 torm=mix(vec3(l),c,.38)*vec3(.4,.6,.72);torm=pow(torm,vec3(1.12));
 float nb=fb(vec2(p.x*1.6-T*.035,p.y*2.6));torm=mix(torm,vec3(.16,.34,.42),smoothstep(.35,.85,nb)*.55*smoothstep(1.1,.2,p.y));
 torm+=vec3(.5,.72,.8)*(hilo(p,34.,1.5)*.2+hilo(p+.37,62.,1.15)*.13+hilo(p+.71,110.,.9)*.08)*(1.-COPA*.9);
 torm*=1.+COPA*.25;torm+=vec3(.28,.26,.12)*COPA*smoothstep(.9,.1,length(p-vec2(.5*R.x/R.y,.75)));
 vec3 dia=c*vec3(1.1,1.07,.94)+.015;vec2 s=p-vec2(.42*R.x/R.y,-.12);float an=atan(s.x,s.y);
 float ry=smoothstep(.42,.8,ns(vec2(an*9.,T*.12))*.6+ns(vec2(an*21.,-T*.09))*.4);
 dia+=vec3(1.,.92,.62)*ry*(.3+.22*B)*smoothstep(1.25,.05,length(s));
 c=mix(torm,dia,SOL);c*=1.+g.z*.16;if(COPA>.002){vec4 k=copa(p,-1.);c=mix(c,k.rgb,k.a);k=copa(p,1.);c=mix(c,k.rgb,k.a);}return c*(1.+B*.07*SOL);}
float red(vec2 p){p+=vec2(ns(p*.7+T*.12),ns(p*.7-T*.1+5.))*1.5;float a=abs(ns(p*1.6+vec2(T*.16,0.))-.5),b=abs(ns(p*2.3-vec2(0.,T*.13)+11.)-.5);
 return pow(1.-min(a,b)*2.,9.);}
float mota(vec2 p,float k,float v){p.x+=sin(p.y*3.+T*.3)*.03;vec2 g=p*k+vec2(0.,T*v);vec2 i=floor(g),f=fract(g);float r=h1(i);
 vec2 c=.25+.5*vec2(h1(i+2.),h1(i+5.));return smoothstep(.02+.05*r,0.,length(f-c))*step(.62,r)*(.5+.5*sin(T*.9+r*40.));}
vec3 abajo(vec2 px){vec2 p=px/R.y;vec2 uv=cubre(px,CAM,R.x>R.y?1.:1.24),u0=uv;
 vec3 m=texture2D(CA,uv).rgb;uv+=(vec2((M.x-.5)*.022,(M.y-.5)*.01))*(m.b-.45);
 m=texture2D(CA,uv).rgb;
 uv+=vec2(sin(uv.y*21.+T*.8),cos(uv.x*17.+T*.65))*.0013*(1.-m.b*.6);
 float ph=uv.y*13.+uv.x*4.;
 uv.x+=m.r*(sin(ph-T*1.05)*.0125+sin(ph*2.1-T*1.6)*.0045);uv.y+=m.r*(cos(uv.x*19.+T*.8)*.0075);
 uv.x+=m.g*(sin(uv.y*10.-T*.95)*.017+sin(uv.y*23.+uv.x*9.-T*1.4)*.0045);uv.y+=m.g*sin(uv.x*15.-T*.8)*.007;
 vec2 d=p-M*R/R.y;float e=exp(-dot(d,d)*16.);uv-=V*e*(.012+.09*max(m.r,m.g));
 vec3 c=texture2D(SI,uv).rgb;float l=dot(c,vec3(.3,.59,.11));
 float cobre=smoothstep(.06,.3,c.r-c.g)*smoothstep(-.02,.12,c.r-c.b);
 vec3 agua=mix(vec3(l),c,.72)*vec3(.58,1.,1.28);
 float hondo=smoothstep(.15,1.,u0.y);
 agua=mix(agua,vec3(.035,.23,.33)+l*.3,(1.-m.b)*.42);agua*=mix(1.12,.66,hondo);
 c=mix(agua,c*vec3(1.16,1.04,1.06),cobre);
 c+=vec3(.45,.95,1.)*red(uv*vec2(6.,9.))*(.04+.2*m.b*min(l,.3)*2.)*mix(1.1,.4,hondo)*(1.-cobre*.5);
 vec2 s=vec2(p.x-.55*R.x/R.y,p.y+.35+u0.y*.6-.2);float an=atan(s.x,s.y);
 float ry=smoothstep(.45,.85,ns(vec2(an*11.+2.,T*.1))*.62+ns(vec2(an*27.,-T*.08))*.38);
 c+=vec3(.28,.72,.82)*ry*(.32+.3*B)*smoothstep(1.5,.1,length(s));
 c+=vec3(.75,1.,.95)*(mota(p,9.,.16)*.55+mota(p+4.,17.,.24)*.4+mota(p+8.,31.,.3)*.25);
 return c;}
void main(){vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);float x=px.x/R.y;
 float w=(sin(x*5.2+T*1.1)*.011+sin(x*11.7-T*1.7)*.006+sin(x*2.3+T*.6)*.014+(ns(vec2(x*9.,T*1.2))-.5)*.02);
 w+=V.y*.03*exp(-pow((px.x/R.x-M.x)*4.,2.));
 float y=px.y/R.y,s=NIVEL+w,d=y-s;vec3 c;
 if(d>0.){vec2 q=px;q.y+=exp(-d*26.)*sin(x*40.+T*3.)*.012*R.y;c=abajo(q);
  float b=exp(-d*30.);c+=vec3(.35,.8,.85)*b*.42;c=mix(c,vec3(.75,.97,1.),smoothstep(.006,0.,d)*.75);}
 else{vec2 q=px;q.y+=exp(d*30.)*sin(x*30.-T*2.)*.02*R.y;c=arriba(q);c=mix(c,c*.62+vec3(.02,.09,.12),exp(d*60.));}
 vec2 e1=vec2(x*46.,(y-NIVEL)*46.+T*.7);vec2 ei=floor(e1),ef=fract(e1);float er=h1(ei);vec2 ec=.3+.4*vec2(h1(ei+4.),h1(ei+6.));
 float sp=exp(-abs(d+.012)*24.);c+=vec3(.8,.97,1.)*sp*smoothstep(.06+er*.2,.02,length(ef-ec))*step(.55,er)*.55;
 vec2 v=px/R-.5;c*=1.-dot(v,v)*.55;c+=(h1(px+fract(T))-.5)*.018;
 gl_FragColor=vec4(c,1.);}`,
nieve: `uniform float F,ANG,GIRO,A;uniform sampler2D CL,ZA,ZC,BA,BC;
float copos(vec2 p,float k,float v,float ro){p.x+=sin(p.y*2.4+T*.35+k)*.035;vec2 g=p*k-vec2(T*.12,T*v);vec2 i=floor(g),f=fract(g);float r=h1(i);vec2 c=.22+.56*vec2(h1(i+2.),h1(i+5.));
 return smoothstep(ro*(.6+r),ro*.15,length(f-c))*step(.5,r);}
vec2 cuadro(vec2 px,out float bo){bool an=R.x>R.y;float H=an?R.y*1.3:max(R.y,R.x/.5627)*mix(1.02,1.2,clamp(F-1.,0.,1.));vec2 c=an?vec2(.70*R.x,.5*R.y):vec2(.5,mix(.5,.405,clamp(F-1.,0.,1.)))*R;vec2 uv=vec2(.5)+(px-c)/vec2(H*.5627,H);
 bo=an?smoothstep(.0,.30,uv.x)*smoothstep(1.,.70,uv.x):1.;return uv;}
void main(){vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);vec2 p=px/R.y;float Hc=max(R.y,R.x/.5625)*1.06;vec2 u=vec2(.5,.475)+(px-.5*R)/vec2(Hc*.5625,Hc)+(M-.5)*.012;
 vec3 c=texture2D(CL,u).rgb;float l=dot(c,vec3(.3,.59,.11));vec3 nv=mix(vec3(l)*vec3(.62,.78,.92),vec3(.93,.97,1.),smoothstep(.2,.62,l+.12*(fb(u*vec2(60.,90.))-.5))*.86);
 nv=mix(nv,vec3(.74,.85,.92),smoothstep(.55,.25,u.y)*.42);nv=mix(nv,vec3(.86,.92,.96),smoothstep(.55,.72,u.y)*.55);nv*=vec3(.80,.90,.98);
 float bo;vec2 z=cuadro(px,bo);float nu=fb(p*3.4);float t1=smoothstep(0.,.18,F*1.3-nu-.1),t2=smoothstep(0.,.18,(F-1.)*1.3-nu-.1);
 if(F>.01){vec3 fon=nv*vec3(.20,.30,.42);
  float m=texture2D(ZC,z).r;vec2 pv=vec2(.53,.015),d=z-pv;d.y/=.5627;float a=ANG*m;d=mat2(cos(a),-sin(a),sin(a),cos(a))*d;d.y*=.5627;vec3 za=texture2D(ZA,pv+d).rgb;za=mix(za,za*vec3(.86,.95,1.06),.6);
  za=mix(za,vec3(.95,.98,1.),smoothstep(.62,.8,fb(z*vec2(26.,46.))+.0)*.12);
  vec2 b=z;vec3 k=texture2D(BC,b).rgb;float ve=clamp(abs(GIRO)*.0+1.,0.,1.);b.x+=k.r*(sin(b.y*19.-T*1.5)*.0075+sin(b.y*43.-T*2.3)*.0025);b.y+=k.r*sin(b.x*24.+T*1.7)*.007;b.x+=k.g*sin(b.y*8.-T*.8)*.010;b+=(M-.5)*vec2(-.010,-.006);
  vec3 ba=texture2D(BA,b).rgb;ba=mix(ba,ba*vec3(.84,.95,1.08),.45);vec3 im=mix(za,ba,t2);im=mix(im,vec3(.92,.97,1.),smoothstep(0.,.5,t2)*smoothstep(1.,.5,t2)*.9);
  vec3 es=mix(fon,im,bo);nv=mix(nv,es,t1);nv=mix(nv,vec3(.92,.97,1.),smoothstep(0.,.5,t1)*smoothstep(1.,.5,t1)*.9);}
 float so=0.;so+=copos(p,7.,.55,.075)*.75+copos(p+3.,13.,.75,.07)*.8+copos(p+6.,24.,.9,.075)*.7+copos(p+9.,44.,1.,.09)*.5;
 vec2 ce=R.x>R.y?vec2(.70*R.x/R.y,.52):vec2(.5*R.x/R.y,.5);vec2 q=p-ce;q.y*=1.5;float rr=length(q),an=atan(q.y,q.x)+GIRO/(floor(rr*13.)/13.+.22);vec2 g=vec2(an*6.3662,rr*13.);vec2 i=floor(g);i.x=mod(i.x,40.);vec2 f=fract(g);float r=h1(i);
 float re=smoothstep(.17,.03,length((f-.25-.5*vec2(r,h1(i+4.)))*vec2(rr*2.4+.2,1.)))*step(.45,r)*smoothstep(.75,.45,rr)*smoothstep(.1,.24,rr);
 nv+=vec3(.9,.96,1.)*(so*mix(1.,.55,t2)+re*t2*.85);vec2 v=px/R-.5;nv*=1.-dot(v,v)*.5;nv*=1.+B*.06;nv+=(h1(px+fract(T))-.5)*.015;
 float al=A>=1.?1.:smoothstep(0.,.2,A*1.25-fb(p*2.6+vec2(T*.02,0.))-.02);nv=mix(nv,vec3(.93,.97,1.),(1.-al)*step(A,.999));gl_FragColor=vec4(nv,al);}`};
const TEX = {
  copas: { CO: 'copas' }, tierra: { RA: 'raices', TI: 'tierra' },
  lluvia: { SI: 'sirena', CA: 'sirena-capas', CL: 'claro', CO: 'copas' },
  nieve: { CL: 'claro', ZA: 'zapatillas', ZC: 'zapatillas-capa', BA: 'bailarina', BC: 'bailarina-capas' } };
let gl, cv, buf; const listos = {}, pide = {}, tex = {};
function abre(c) {
  cv = c; gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!gl) return false;
  buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); return true;
}
const textura = n => tex[n] || (tex[n] = new Promise((si, no) => { const i = new Image(); i.onload = async () => { try { await i.decode(); } catch {}
  const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i);
  for (const [a, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, v);
  si(t); }; i.onerror = no; i.src = `assets/img/${n}.webp`; }));
function carga(n) {
  return pide[n] || (pide[n] = (async () => {
    const ks = Object.keys(TEX[n]), ts = await Promise.all(ks.map(k => textura(TEX[n][k])));
    const pr = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, CAB + FS[n]]]) {
      const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { console.error(n, gl.getShaderInfoLog(o)); throw 0; } gl.attachShader(pr, o);
    }
    gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw 0;
    const u = {}, k = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < k; i++) { const x = gl.getActiveUniform(pr, i).name; u[x] = gl.getUniformLocation(pr, x); }
    listos[n] = { pr, u, ks, ts };
  })());
}
function pinta(n, g, v) {
  const m = listos[n]; if (!m) return false; gl.useProgram(m.pr); const u = m.u;
  gl.uniform2f(u.R, cv.width, cv.height); if (u.M) gl.uniform2f(u.M, g.mx, g.my); if (u.V) gl.uniform2f(u.V, g.vx, g.vy); gl.uniform1f(u.T, g.T); if (u.B) gl.uniform1f(u.B, g.B);
  m.ks.forEach((k, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, m.ts[i]); gl.uniform1i(u[k], i); });
  for (const k in v) if (u[k]) gl.uniform1f(u[k], v[k]);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); return true;
}
return { abre, carga, pinta, listo: n => !!listos[n], mide: (w, h) => { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); } };
})();
