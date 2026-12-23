/* O mundo do jogo: um rio à noite, em tempo real. O site conversa com ele por
   window.Mundo. Se o aparelho não tiver WebGL, iniciar() devolve false e o
   site segue funcionando sem o cenário. */
import * as T from "three";
import { Water } from "three/examples/jsm/objects/Water.js";
import { semente, normaisAgua, arvore, madeira, brilho, nevoa, anel } from "./natureza.js";
import { criarBoto } from "./boto.js";
import { criarBarco } from "./barco.js";
import { fundir, Pos } from "./leve.js";
import { equiparBarco, criarMarcos, criarMira, digitos } from "./ciber.js";

const PASSO = 44, N = 14, V = (x, y, z) => new T.Vector3(x, y, z), lerp = T.MathUtils.lerp, clamp = T.MathUtils.clamp, suave = t => t * t * (3 - 2 * t);
const rioX = u => 13 * Math.sin(u * .52) + 5 * Math.sin(u * 1.13 + 1), ponto = u => V(rioX(u), 0, -u * PASSO), rumo = u => ponto(u + .05).sub(ponto(u - .05)).normalize();
/* a noite do caso, do pôr do sol ao amanhecer. u é a missão: -1 é a abertura */
const HORAS = [
  { u: -1, top: "#25365f", mei: "#b3606c", hor: "#ffa04a", nev: "#8a5550", den: .0068, sol: "#ff9a4a", si: 1.6, amb: .75, arv: "#8d6a58", est: .05, nuv: .75, chu: 0, bru: .22, sy: .055 },
  { u: 1.5, top: "#16234d", mei: "#5c4a78", hor: "#e0795a", nev: "#4c4263", den: .0075, sol: "#ff8a5a", si: 1.5, amb: .62, arv: "#6a5a66", est: .3, nuv: .6, chu: 0, bru: .3, sy: .0 },
  { u: 3.5, top: "#050c22", mei: "#10224a", hor: "#2c4a78", nev: "#14233f", den: .0085, sol: "#a9c4ff", si: 1.1, amb: .46, arv: "#52688a", est: 1, nuv: .35, chu: 0, bru: .26, sy: .35 },
  { u: 5, top: "#040a1c", mei: "#0d1f3e", hor: "#24476a", nev: "#152c40", den: .009, sol: "#a9c4ff", si: 1.1, amb: .46, arv: "#4e6d86", est: 1, nuv: .4, chu: 0, bru: .4, sy: .35 },
  { u: 6.6, top: "#0a1721", mei: "#1b3440", hor: "#3a5f68", nev: "#2b4a52", den: .019, sol: "#b7d4dd", si: .7, amb: .6, arv: "#5b7c80", est: .15, nuv: .7, chu: 0, bru: 1, sy: .35 },
  { u: 8.4, top: "#060a12", mei: "#111c28", hor: "#26394a", nev: "#17242f", den: .0115, sol: "#9db4cc", si: .5, amb: .5, arv: "#465c6c", est: 0, nuv: 1, chu: .55, bru: .35, sy: .35 },
  { u: 10.4, top: "#05070d", mei: "#0f1822", hor: "#22323f", nev: "#141f28", den: .013, sol: "#9db4cc", si: .5, amb: .46, arv: "#40535f", est: 0, nuv: 1, chu: 1, bru: .4, sy: .35 },
  { u: 11.6, top: "#0f1b3a", mei: "#3f4470", hor: "#c0708a", nev: "#454668", den: .009, sol: "#ff9d86", si: .9, amb: .6, arv: "#64607a", est: .3, nuv: .7, chu: 0, bru: .6, sy: -.02 },
  { u: 13, top: "#3f74b4", mei: "#d99a8c", hor: "#ffcf7a", nev: "#c79a80", den: .0062, sol: "#ffc275", si: 1.4, amb: .9, arv: "#b39a78", est: 0, nuv: .6, chu: 0, bru: .5, sy: .09 } ];
const CORES = ["top", "mei", "hor", "nev", "sol", "arv"], NUMS = ["den", "si", "amb", "est", "nuv", "chu", "bru", "sy"]; HORAS.forEach(h => CORES.forEach(c => h[c] = new T.Color(h[c])));
const H = Object.fromEntries([...CORES.map(c => [c, new T.Color()]), ...NUMS.map(n => [n, 0])]);
function hora(u) { let i = 0; while (i < HORAS.length - 2 && u > HORAS[i + 1].u) i++; const a = HORAS[i], b = HORAS[i + 1], t = suave(clamp((u - a.u) / (b.u - a.u), 0, 1)); CORES.forEach(c => H[c].lerpColors(a[c], b[c], t)); NUMS.forEach(n => H[n] = lerp(a[n], b[n], t)); }

const CEU = { uniforms: { top: { value: new T.Color() }, mei: { value: new T.Color() }, hor: { value: new T.Color() }, cs: { value: new T.Color() }, nev: { value: new T.Color() }, sol: { value: V(0, 0, -1) }, est: { value: 0 }, nuv: { value: 0 }, t: { value: 0 }, raio: { value: 0 }, noite: { value: 0 } }, side: T.BackSide, depthWrite: false, fog: false,
  vertexShader: "varying vec3 d;void main(){d=position;gl_Position=(projectionMatrix*vec4(mat3(modelViewMatrix)*position,1.)).xyww;}",
  fragmentShader: `varying vec3 d;uniform vec3 top,mei,hor,cs,nev,sol;uniform float est,nuv,t,raio,noite;
  float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<6;i++){v+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return v;}
  void main(){vec3 v=normalize(d);float y=max(v.y,0.),s=max(dot(v,normalize(sol)),0.);
    vec3 c=mix(hor,mei,smoothstep(0.,.2,y));c=mix(c,top,smoothstep(.12,.62,y));
    vec2 g=vec2(atan(v.x,-v.z)*90.,asin(clamp(v.y,-1.,1.))*90.),id=floor(g);float r=h(id),e=step(.86,r);vec2 q=fract(g)-.5-(vec2(h(id+3.),h(id+7.))-.5)*.6;
    float br=pow(h(id+11.),4.);c+=est*e*smoothstep(.16,.0,length(q))*(.25+br*2.2)*(.75+.25*sin(t*2.+r*900.))*smoothstep(.02,.25,y)*vec3(.85,.92,1.);
    float vl=exp(-pow((v.x*.8+v.y*.55-.35)*3.,2.))*fb(v.xy*5.+3.);c+=est*vl*.09*vec3(.6,.72,1.);
    if(noite>.5){float m=smoothstep(.99955,.9997,s);c+=m*vec3(1.5,1.55,1.5)*(.72+.28*fb(v.xy*60.))+cs*(pow(s,180.)*.35+pow(s,16.)*.05);}
    else c+=cs*(smoothstep(.9991,.9996,s)*9.+pow(s,260.)*1.4+pow(s,22.)*.38+pow(s,4.)*.12);
    if(v.y>.0){vec2 p=v.xz/(v.y+.09);float k=fb(p*.62+vec2(t*.012,t*.004)),k2=fb(p*.62+vec2(t*.012,t*.004)+normalize(sol.xz+.001)*.22);float a=smoothstep(.78-nuv*.42,1.02-nuv*.28,k+.06)*smoothstep(.0,.1,v.y);
      vec3 nc=mix(mei*.42+top*.25,hor*.95+cs*.35,clamp((k-k2)*3.2+.32,0.,1.)*(.35+.65*pow(s,3.)));nc+=raio*vec3(.75,.85,1.1)*pow(k,2.)*2.;c=mix(c,nc,a*.9);}
    c+=raio*vec3(.1,.13,.2);c=mix(nev,c,smoothstep(-.015,.075,v.y));gl_FragColor=vec4(c,1.);}` };

let R, cena, cam, pos, agua, ceu, sky, hemi, solL, barco, boto, pmrem, cenaCeu, arvMats = [], bruma, boias = [], chuva, vaga, splash, ondas = [], casaLuz, torreLuz;
let modo = "mapa", alvoU = -1, u = -1, tempo = 0, ant = 0, envU = 99, raio = 0, proxRaio = 3, mouse = { x: 0, y: 0, sx: 0, sy: 0 }, salto = null, proxSalto = 1.6, ouvinte = null, festa = 0, calmo = false, qual = 1, custo = [], aquece = 1, respingo = false, W = 1, A = 1, desl = 0, ligado = false, pontosSp = [], marcos = [], mira, central, foco = null;
const camP = V(0, 3, 10), camO = V(0, 1, -10), tmp = V(0, 0, 0);

function floresta() {
  const r = semente(99), q = new T.Object3D(), tipos = [["copa", 11], ["alta", 23], ["copa", 37], ["alta", 52], ["palmeira", 61], ["palmeira", 74], ["mato", 83], ["mato", 95]];
  tipos.forEach(([tp, s], k) => {
    const map = arvore(s, tp), mat = new T.MeshBasicMaterial({ map, alphaTest: .35, side: T.DoubleSide, alphaToCoverage: true }), geo = new T.PlaneGeometry(1, 1.5), n = tp === "palmeira" ? 110 : tp === "mato" ? 420 : 270, im = new T.InstancedMesh(geo, mat, n); geo.translate(0, .735, 0); arvMats.push(mat); const c = new T.Color();
    for (let i = 0; i < n; i++) { const uu = -2.2 + (i + r()) / n * (N + 4.5), l = r() > .5 ? 1 : -1, fila = r(), dist = tp === "mato" ? 19 + fila * fila * 26 : 21 + Math.pow(fila, 1.25) * 46, p = ponto(uu), h = tp === "mato" ? 7 + r() * 5 : tp === "palmeira" ? 9 + r() * 7 : tp === "alta" ? 15 + r() * 11 : 10 + r() * 9; q.position.set(p.x + l * dist, .25 + fila * 2.5, p.z + (r() - .5) * 8); q.rotation.y = -l * (.25 + r() * .75); q.scale.set(h * (.82 + r() * .3) * (r() > .5 ? 1 : -1), h * .82, h); q.updateMatrix(); im.setMatrixAt(i, q.matrix); im.setColorAt(i, c.setScalar(.62 + r() * .55)); }
    im.frustumCulled = false; cena.add(im);
  });
  // barranco: terra úmida que sobe da água
  for (const l of [1, -1]) { const p = [], id = [], m = 220; for (let i = 0; i <= m; i++) { const uu = -3 + i / m * (N + 6), c = ponto(uu), n1 = Math.sin(uu * 7.3 + l) * 1.6 + Math.sin(uu * 17.1) * .8; [[16.5 + n1, -.6], [18.5 + n1, .16], [21 + n1, .8 + .3 * Math.sin(uu * 23)], [34, 2.2], [90, 7]].forEach(([d, y]) => p.push(c.x + l * d, y, c.z)); } for (let i = 0; i < m; i++) for (let j = 0; j < 4; j++) { const a = i * 5 + j; id.push(a, a + 1, a + 5, a + 1, a + 6, a + 5); } const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setIndex(id); g.computeVertexNormals(); cena.add(new T.Mesh(g, new T.MeshStandardMaterial({ color: "#17110c", roughness: .95, envMapIntensity: .25, side: T.DoubleSide }))); }
}
function casas(glow) {
  const vila = new T.Group();
  const r = semente(41), mad = ["#7f6a50", "#6f7f7a", "#8a5a44"].map((c, i) => new T.MeshStandardMaterial({ map: madeira(c, i + 20), roughness: .9 })), zinco = new T.MeshStandardMaterial({ color: "#5d5a55", roughness: .5, metalness: .55 }); casaLuz = new T.MeshBasicMaterial({ color: "#ff9f45" });
  const fr = new T.MeshStandardMaterial({ color: "#2b221a", roughness: .9 }), bx = (g, w, h, d, m, x, y, z, rz = 0) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.rotation.z = rz; g.add(o); return o; };
  [[-.35, 1], [.25, 1], [.62, -1], [1.6, -1], [2.3, 1], [2.55, 1], [3.6, -1], [5.4, 1], [7.4, -1], [8.8, 1], [11.5, -1], [12.2, 1], [12.45, 1], [12.8, -1]].forEach(([uu, l]) => {
    const g = new T.Group(), p = ponto(uu), m = mad[Math.floor(r() * 3)], w = 3.6 + r(), D = 3.4; g.position.set(p.x + l * (15.2 + r() * 1.4), 0, p.z); g.rotation.y = l > 0 ? Math.PI + (r() - .5) * .5 : (r() - .5) * .5; g.scale.setScalar(1.15);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const e = new T.Mesh(new T.CylinderGeometry(.07, .09, 3, 8), fr); e.position.set(-w / 2 + i * (w + 1.2) / 3, .1, -D / 2 + j * D / 2); g.add(e); }
    bx(g, w + 1.6, .12, D + .3, m, .6, 1.42, 0); bx(g, w, 2, D, m, 0, 2.46, 0); for (const s of [1, -1]) { bx(g, w + 2.1, .07, D * .72, zinco, .55, 3.92, s * D * .29).rotation.x = s * .5; }
    const tri = new T.Shape([new T.Vector2(-D / 2, 0), new T.Vector2(D / 2, 0), new T.Vector2(0, .95)]); for (const s of [1, -1]) { const o = new T.Mesh(new T.ShapeGeometry(tri), m); o.material.side = T.DoubleSide; o.rotation.y = Math.PI / 2; o.position.set(s * w / 2, 3.44, 0); g.add(o); }
    for (const z of [-.85, .85]) { bx(g, .06, .92, .92, fr, w / 2 + .01, 2.55, z); bx(g, .06, .76, .76, casaLuz, w / 2 + .03, 2.55, z); bx(g, .07, .8, .05, fr, w / 2 + .05, 2.55, z); bx(g, .07, .05, .8, fr, w / 2 + .05, 2.55, z); }
    for (let i = 0; i < 4; i++) bx(g, .06, 1.9, .06, fr, w / 2 + 1.3, 2.4, -D / 2 + .1 + i * (D - .2) / 3); bx(g, .05, .06, D, fr, w / 2 + 1.3, 2.1, 0);
    const s = new T.Sprite(new T.SpriteMaterial({ map: glow, color: "#ff9a40", blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: .22 })); s.position.set(w / 2 + .5, 2.6, 0); s.scale.setScalar(6.9); s.position.applyMatrix4((g.updateMatrixWorld(), g.matrixWorld)); cena.add(s); vila.add(g);
  });
  cena.add(fundir(vila));
  // torre de rádio, no capítulo de redes
  const p = ponto(4.75), tor = new T.Group(), aco = new T.MeshStandardMaterial({ color: "#a33a2c", roughness: .5, metalness: .4 }), barra = (a, b, e) => { const d = b.clone().sub(a), m = new T.Mesh(new T.CylinderGeometry(e, e, d.length(), 6), aco); m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); tor.add(m); };
  const cant = (k, y) => { const s = lerp(1.6, .25, y / 30), a = k * 1.5708 + .785; return V(Math.cos(a) * s, y, Math.sin(a) * s); }; for (let y = 0; y < 30; y += 2.5) for (let k = 0; k < 4; k++) { barra(cant(k, y), cant(k, y + 2.5), .07); barra(cant(k, y), cant(k + 1, y + 2.5), .035); barra(cant(k, y + 2.5), cant(k + 1, y + 2.5), .035); }
  torreLuz = new T.Sprite(new T.SpriteMaterial({ map: glow, color: "#ff2a1a", blending: T.AdditiveBlending, transparent: true, depthWrite: false, fog: false })); torreLuz.position.y = 30.6; torreLuz.scale.setScalar(5); tor.add(torreLuz); fundir(tor); tor.position.set(p.x + 21, .6, p.z); cena.add(tor);
}
const ESTADO = { feita: "#4dffb0", atual: "#ffc13a", aberta: "#ffe2a0", presa: "#ff3a2a" };
function criarBoias(glow) {
  const verm = new T.MeshStandardMaterial({ color: "#b3261b", roughness: .42, metalness: .15 }), br = new T.MeshStandardMaterial({ color: "#e8e3d6", roughness: .5 }), aco = new T.MeshStandardMaterial({ color: "#8d9294", roughness: .35, metalness: .85 }), corpo = new T.LatheGeometry([[0, -.7], [.75, -.6], [.98, -.25], [1, .12], [.92, .3], [.42, .42], [.36, .5]].map(p => new T.Vector2(...p)), 40), torre = new T.CylinderGeometry(.2, .36, 1.3, 32), lamp = new T.SphereGeometry(.17, 20, 16);
  for (let i = 0; i < N; i++) {
    const g = new T.Group(), a = (geo, m, y, x = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; }; a(corpo, verm, 0); a(torre, br, 1.1); a(new T.CylinderGeometry(.285, .315, .34, 32), verm, 1.05); a(new T.CylinderGeometry(.27, .27, .05, 24), aco, 1.78); a(new T.CylinderGeometry(.27, .2, .07, 24), aco, 2.3); a(new T.TorusGeometry(.97, .05, 10, 48), br, .14).rotation.x = Math.PI / 2;
    for (let k = 0; k < 5; k++) a(new T.CylinderGeometry(.014, .014, .5, 6), aco, 2.04, Math.cos(k * 1.257) * .24, Math.sin(k * 1.257) * .24);
    const m = new T.MeshBasicMaterial(), l = a(lamp, m, 2.03), s = new T.Sprite(new T.SpriteMaterial({ map: glow, blending: T.AdditiveBlending, transparent: true, depthWrite: false })); s.position.y = 2.03; g.add(s); fundir(g, [l]); g.scale.setScalar(1.25);
    const p = ponto(i), d = rumo(i), lado = i % 2 ? 1 : -1; g.position.set(p.x - d.z * lado * 6.2, 0, p.z + d.x * lado * 6.2); cena.add(g); boias.push({ g, m, s, l, est: "presa", i });
  }
}
function particulas(glow) {
  let n = 2600, r = semente(8), p = new Float32Array(n * 6), f = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const x = (r() - .5) * 46, y = r() * 24, z = (r() - .5) * 46; p.set([x, y, z, x, y, z], i * 6); f.set([0, 1], i * 2); }
  let g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(p, 3)); g.setAttribute("f", new T.BufferAttribute(f, 1));
  chuva = new T.LineSegments(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, c: { value: V(0, 0, 0) }, a: { value: 0 } }, vertexShader: "attribute float f;uniform float t;uniform vec3 c;varying float k;void main(){vec3 p=position;p.y=mod(p.y-t*21.,24.);p.xz=mod(p.xz-c.xz+23.,46.)-23.+c.xz;p.y+=f*.62;p.x+=f*.09;k=f;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}", fragmentShader: "uniform float a;varying float k;void main(){gl_FragColor=vec4(.62,.74,.86,a*.2*(1.-k*.8));}" })); chuva.frustumCulled = false; cena.add(chuva);
  n = 130; p = new Float32Array(n * 3); f = new Float32Array(n); for (let i = 0; i < n; i++) { const uu = 1.6 + r() * 6.2, c = ponto(uu), l = r() > .5 ? 1 : -1; p.set([c.x + l * (9 + r() * 13), .5 + r() * 4.5, c.z], i * 3); f[i] = r() * 100; } g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(p, 3)); g.setAttribute("f", new T.BufferAttribute(f, 1));
  vaga = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: { value: 0 }, h: { value: 500 }, m: { value: glow } }, vertexShader: "attribute float f;uniform float t,h;varying float k;void main(){vec3 p=position+vec3(sin(t*.5+f)*1.2,sin(t*.7+f*2.)*.6,cos(t*.4+f)*1.2);k=pow(max(0.,sin(t*1.3+f*3.)),4.);vec4 q=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=min(60.,.34*h/-q.z);}", fragmentShader: "uniform sampler2D m;varying float k;void main(){gl_FragColor=vec4(vec3(.85,1.,.35)*.9,texture2D(m,gl_PointCoord).r*k);}" })); vaga.frustumCulled = false; cena.add(vaga);
  n = 420; g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array(n * 3).fill(-50), 3)); g.setAttribute("dig", new T.BufferAttribute(Float32Array.from({ length: n }, (_, i) => i % 2), 1)); splash = new T.Points(g, new T.PointsMaterial({ map: digitos(), size: .3, transparent: true, depthWrite: false, opacity: .95, color: "#fff" })); splash.material.onBeforeCompile = s => { s.vertexShader = "attribute float dig;varying float vd;\n" + s.vertexShader.replace("void main() {", "void main() {vd=dig;"); s.fragmentShader = "varying float vd;\n" + s.fragmentShader.replace("#include <map_particle_fragment>", "diffuseColor*=texture2D(map,vec2((gl_PointCoord.x+vd)*.5,1.-gl_PointCoord.y));"); }; splash.frustumCulled = false; cena.add(splash); pontosSp = Array.from({ length: n }, () => ({ v: V(0, 0, 0), vivo: 0 }));
  const an = anel(); for (let i = 0; i < 8; i++) { const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: an, transparent: true, depthWrite: false, opacity: 0 })); m.rotation.x = -Math.PI / 2; m.position.y = .05; cena.add(m); ondas.push({ m, t: 9 }); }
  bruma = nevoa(ponto, N); bruma.layers.set(1); cam.layers.enable(1); /* camada 1: fora do reflexo da água */ cena.add(bruma);
}
let ip = 0; function agita(x, z, n, f) { respingo = true; const p = splash.geometry.attributes.position; for (let i = 0; i < n; i++) { const o = pontosSp[ip], a = Math.random() * 6.283, s = Math.random() * f * .5; o.v.set(Math.cos(a) * s, (.5 + Math.random()) * f, Math.sin(a) * s); o.vivo = 1.6; p.setXYZ(ip, x + Math.cos(a) * .25, .05, z + Math.sin(a) * .25); ip = (ip + 1) % pontosSp.length; } const w = ondas.reduce((a, b) => a.t > b.t ? a : b); w.t = 0; w.m.position.set(x, .05, z); }

function pular(perto) {
  const b = barco.position, d = rumo(u), l = V(-d.z, 0, d.x), k = Math.random();
  if (perto) salto = { t: 0, o: b.clone().addScaledVector(d, perto.f).addScaledVector(l, perto.l), d: d.clone().multiplyScalar(.42).addScaledVector(l, .92).normalize(), dur: 2.15, alt: perto.alt || 1.75, vira: -.42 /* três quartos: mostra o rosto e a cauda */ };
  else salto = { t: 0, o: b.clone().addScaledVector(d, 4 + k * 5).addScaledVector(l, (Math.random() > .5 ? 1 : -1) * (4.7 + k * .5)), d: d.clone(), dur: 2, alt: 1.5 };
}
function moverBoto(dt) {
  if (!salto) { boto.visible = false; proxSalto -= dt; if (proxSalto < 0) { const hero = modo === "mapa" && u < -.55, est = W / A < .8; pular(hero ? (est ? { f: 3.6, l: 3.7, alt: 1.6 } : { f: 4.6, l: 5.4, alt: 2 }) : modo === "missao" ? { f: 2.4, l: 4.4, alt: 1.5 } : null); proxSalto = hero ? 2.4 : 6 + Math.random() * 6; } return; }
  salto.t += dt / salto.dur; const s = salto.t; if (s >= 1) { salto = null; boto.visible = false; return; }
  boto.visible = true; const L = 5.4, x = (s - .5) * L, y = -1.15 + (salto.alt + 1.15) * (1 - Math.pow(s * 2 - 1, 2)), ang = Math.atan2(-(salto.alt + 1.15) * 4 * (s * 2 - 1), L); boto.position.copy(salto.o).addScaledVector(salto.d, x); boto.position.y = y;
  boto.rotation.set(0, Math.atan2(-salto.d.z, salto.d.x) + (salto.vira || 0), 0); boto.rotateZ(ang); boto.rotateX(Math.sin(s * 3.14) * (salto.vira ? -.16 : .25)); boto.userData.nada(-.3 * Math.sin(s * Math.PI) + Math.sin(s * 15) * .09);
  for (const [k, q, n, f] of [["a", .17, 70, 3.4], ["b", .3, 30, 2.2], ["c", .8, 110, 4.2], ["e", .9, 60, 3]]) if (s > q && !salto[k]) { salto[k] = 1; tmp.copy(salto.o).addScaledVector(salto.d, (q - .5) * L + (q < .5 ? .5 : .7)); agita(tmp.x, tmp.z, n, f); }
}
function camera(dt) {
  const d = rumo(u), l = V(-d.z, 0, d.x), b = barco.position, est = W / A < .8, p = V(0, 0, 0), o = V(0, 0, 0); let dl = 0;
  if (modo === "mapa") {
    // abertura: rente à água, com o pôr do sol atrás. Depois a câmera sobe e segue o barco
    const h = suave(clamp(-u - .1, 0, .9) / .9), segP = b.clone().addScaledVector(d, est ? -19 : -14.5).addScaledVector(l, 3.2 * Math.sin(u * .9)).setY(est ? 7.6 : 5.6), segO = b.clone().addScaledVector(d, 13).addScaledVector(l, .6).setY(1.2);
    const herP = b.clone().addScaledVector(d, est ? -11.5 : -6.8).addScaledVector(l, est ? 6.5 : 12.6).setY(est ? 1.9 : 1.6), herO = b.clone().addScaledVector(d, est ? 7 : 7.2).addScaledVector(l, est ? .9 : -.9).setY(est ? 5.4 : 3.7); p.lerpVectors(segP, herP, h); o.lerpVectors(segO, herO, h);
  } else if (foco) { // de perto no marco do capítulo, com o texto ao lado
    const m = marcos[foco.k], dm = rumo(m.userData.u), lm = V(-dm.z, 0, dm.x), g = Math.sin(tempo * .09) * 1.6; p.copy(m.position).addScaledVector(dm, est ? -19 : -14.5).addScaledVector(lm, -foco.l + g).setY(est ? 3.4 : 2.7); o.copy(m.position).setY(est ? -2.6 : 3.1); dl = W > 1000 ? .3 : 0;
  } else { const a = Math.sin(tempo * .07) * .35 + .75; p.copy(b).addScaledVector(d, -Math.cos(a) * 12.5).addScaledVector(l, Math.sin(a) * 12.5).setY(2.5 + Math.sin(tempo * .11) * .5); o.copy(b).addScaledVector(d, 1.6).setY(1.9); dl = W > 1000 ? .27 : 0; }
  if (!calmo) { p.addScaledVector(l, mouse.sx * 1.1); p.y += -mouse.sy * .5 + Math.sin(tempo * .6) * .06; }
  p.y = Math.max(.8, p.y); const k = calmo ? 1 : 1 - Math.exp(-dt * 2.6); camP.lerp(p, k); camO.lerp(o, k); desl += (dl - desl) * k; cam.position.copy(camP); cam.lookAt(camO); if (Math.abs(desl) > .002) cam.setViewOffset(W, A, -desl * W, 0, W, A); else cam.clearViewOffset();
}
function ambiente() {
  const n = H.sy > .2; ceu.uniforms.noite.value = n ? 1 : 0; const dir = n ? V(-.42, .38, -1) : V(.13 - rumo(u).x * -.55, H.sy, -1); dir.normalize(); const U = ceu.uniforms; U.top.value.copy(H.top); U.mei.value.copy(H.mei); U.hor.value.copy(H.hor); U.cs.value.copy(H.sol); U.nev.value.copy(H.nev); U.sol.value.copy(dir); U.est.value = H.est; U.nuv.value = H.nuv; U.t.value = tempo; U.raio.value = raio;
  cena.fog.color.copy(H.nev).addScalar(raio * .12); cena.fog.density = H.den; hemi.color.copy(H.mei).lerp(H.hor, .35); hemi.groundColor.copy(H.top).multiplyScalar(.5); hemi.intensity = H.amb * (n ? 3.1 : 2.2) + raio * 4; solL.color.copy(H.sol); solL.intensity = H.si + raio * 3; solL.position.copy(barco.position).addScaledVector(V(dir.x, Math.max(dir.y, .16), dir.z).normalize(), 40); solL.target.position.copy(barco.position);
  arvMats.forEach(m => m.color.copy(H.arv).multiplyScalar(n ? 1.3 : .95).addScalar(raio * .5)); { const U = bruma.material.uniforms; U.cor.value.copy(H.nev).lerp(H.hor, .3); U.a.value = Math.min(1, H.bru) * .75; U.t.value = tempo; bruma.visible = U.a.value > .02; }
  agua.material.uniforms.sunDirection.value.copy(dir); agua.material.uniforms.sunColor.value.copy(H.sol).multiplyScalar(n ? .2 : .4); agua.material.uniforms.waterColor.value.copy(H.top).multiplyScalar(.35).lerp(new T.Color("#0a0b09"), .5); agua.material.uniforms.distortionScale.value = .42 + H.chu * .5; chuva.material.uniforms.a.value = H.chu; chuva.visible = H.chu > .01; casaLuz.color.set("#ff9f45").multiplyScalar(lerp(.95, .7, clamp((u - 11) / 2, 0, 1)));
  // o céu também ilumina: refaz a luz ambiente quando a hora muda
  if (Math.abs(u - envU) > .4) { envU = u; const v = cena.environment; const rt = pmrem.fromScene(cenaCeu, 0, .1, 50); cena.environment = rt.texture; if (v) v.userData?.rt?.dispose(); rt.texture.userData = { rt }; cena.environmentIntensity = .85; }
}
function quadro(agora) {
  if (!ligado) return; requestAnimationFrame(quadro); if (document.hidden) { ant = agora; return; }
  const bruto = agora - ant; if (modo === "missao" && bruto < 12) return; // em telas de 120 Hz, a missão roda a 60
  ant = agora; passo(Math.min(.05, bruto / 1000)); if (bruto < 400) { custo.push(bruto); if (custo.length > 60) { const o = custo.sort((a, b) => a - b); /* abaixo de 60 por segundo, ou irregular: baixa a resolução */ if (aquece) aquece--; else if ((o[30] > 19 || o[50] > 26) && qual > .5) { qual = Math.max(.5, qual - .15); medir(); aquece = 1; } custo = []; } }
}
function passo(dt) {
  const parado = calmo && modo !== "mapa"; tempo += calmo ? dt * .35 : dt; u += (alvoU - u) * (calmo ? 1 : 1 - Math.exp(-dt * (Math.abs(alvoU - u) > 2 ? 2.2 : 3.2))); mouse.sx += (mouse.x - mouse.sx) * Math.min(1, dt * 2.5); mouse.sy += (mouse.y - mouse.sy) * Math.min(1, dt * 2.5); hora(u);
  raio *= Math.exp(-dt * 7); if (H.chu > .3 && !calmo) { proxRaio -= dt; if (proxRaio < 0) { raio = .8 + Math.random() * .7; proxRaio = Math.random() < .35 ? .16 : 5 + Math.random() * 8; } }
  const recuo = .24, uu = u - recuo, p = ponto(uu), d = rumo(uu); barco.position.set(p.x, .04 + Math.sin(tempo * .9) * .05, p.z); barco.rotation.set(0, Math.atan2(-d.z, d.x), 0); barco.rotateX(Math.sin(tempo * .7) * .018 * (1 + H.chu * 2)); barco.rotateZ(Math.sin(tempo * .55 + 1) * .01 * (1 + H.chu * 2)); barco.userData.anima(tempo);
  if (!calmo) moverBoto(dt); const sp = splash.geometry.attributes.position; if (respingo) { respingo = false; pontosSp.forEach((o, i) => { if (o.vivo <= 0) return; respingo = true; o.vivo -= dt; o.v.y -= 9.8 * dt; const y = sp.getY(i) + o.v.y * dt; if (y < -.1) { o.vivo = 0; sp.setY(i, -50); } else sp.setXYZ(i, sp.getX(i) + o.v.x * dt, y, sp.getZ(i) + o.v.z * dt); }); sp.needsUpdate = true; } splash.material.color.set("#ff9dc0"); ondas.forEach(o => { o.t += dt; o.m.material.opacity = Math.max(0, .5 - o.t * .2); o.m.scale.setScalar(1 + o.t * 3.2); o.m.visible = o.t < 2.5; });
  boias.forEach(b => { const f = tempo * .9 + b.i * 2; b.g.position.y = Math.sin(f) * .09; b.g.rotation.set(Math.sin(f * .8) * .07, 0, Math.cos(f * .7) * .07); const c = ESTADO[b.est], pisca = b.est === "presa" ? .5 : b.est === "atual" ? .75 + .45 * Math.sin(tempo * 3.2) : .9, ganho = festa > 0 && b.i === Math.round(u) ? 1 + festa * 2 : 1; b.m.color.set(c).multiplyScalar(1.9 * pisca * ganho); b.s.material.color.set(c); b.s.material.opacity = (b.est === "presa" ? .14 : .4) * pisca; b.s.scale.setScalar((b.est === "atual" ? 4.4 : 3) * ganho); b.g.visible = Math.abs(b.i - u) < 6; });
  festa = Math.max(0, festa - dt * .5); torreLuz.material.opacity = Math.pow(Math.max(0, Math.sin(tempo * 1.6)), 3); vaga.material.uniforms.t.value = tempo; vaga.visible = u > .8 && u < 8.3; chuva.material.uniforms.t.value = tempo; camera(dt);
  central(tempo, A * R.getPixelRatio());
  marcos.forEach(m => { const o = m.userData; m.visible = o.u > u - 1 && o.u - u < 1.5; if (!m.visible) return; m.position.y = Math.sin(tempo * .8 + o.f) * .07; m.rotation.z = Math.sin(tempo * .6 + o.f) * .012; o.gira.forEach(x => x.rotation.y = tempo * .35); });
  { const ve = boto.visible && salto && modo === "mapa" && u < -.5 ? clamp(Math.min(salto.t - .1, .92 - salto.t) * 7, 0, 1) : 0; mira.visible = ve > 0; mira.material.opacity = ve; if (ve) { mira.position.copy(boto.position); mira.position.y = Math.max(1, boto.position.y + .1); mira.scale.setScalar((W / A < .8 ? 4.1 : 4.9) + (1 - ve) * 2); } }
  chuva.material.uniforms.c.value.copy(cam.position); sky.position.copy(cam.position); agua.position.set(cam.position.x, 0, cam.position.z); agua.material.uniforms.time.value = tempo * .42; ambiente(); pos.desenha(cena, cam, tempo % 10); if (ouvinte && modo === "mapa") ouvinte(u);
}
function medir() { W = innerWidth; A = innerHeight; const pr = Math.min(devicePixelRatio || 1, 1.6) * qual; cam.aspect = W / A; cam.fov = W / A < .8 ? 54 : 42; cam.updateProjectionMatrix(); R.setPixelRatio(pr); R.setSize(W, A, false); pos.tamanho(Math.floor(W * pr), Math.floor(A * pr), pr > 1.3 || qual < .7 ? 2 : 4); vaga.material.uniforms.h.value = A * pr; }

window.Mundo = {
  ok: false,
  iniciar(cv) {
    try { R = new T.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: "high-performance" }); } catch { return false; }
    calmo = matchMedia("(prefers-reduced-motion: reduce)").matches; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = .96; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
    cena = new T.Scene(); cena.fog = new T.FogExp2("#000", .008); cam = new T.PerspectiveCamera(42, 1, .1, 900); const glow = brilho(); hora(-1);
    ceu = new T.ShaderMaterial(CEU); sky = new T.Mesh(new T.SphereGeometry(400, 48, 24), ceu); sky.renderOrder = 1; /* depois da mata: não pinta céu onde há árvore */ sky.frustumCulled = false; cena.add(sky); cenaCeu = new T.Scene(); cenaCeu.add(new T.Mesh(new T.SphereGeometry(20, 32, 16), ceu)); pmrem = new T.PMREMGenerator(R);
    hemi = new T.HemisphereLight(); solL = new T.DirectionalLight(); solL.castShadow = true; solL.shadow.mapSize.set(1024, 1024); Object.assign(solL.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 10, far: 70 }); solL.shadow.bias = -.0006; solL.shadow.normalBias = .03; cena.add(hemi, solL, solL.target);
    agua = new Water(new T.PlaneGeometry(700, 700), { textureWidth: 640, textureHeight: 640, waterNormals: normaisAgua(), sunDirection: V(0, 1, 0), sunColor: 0xffffff, waterColor: 0x050807, distortionScale: 1.5, fog: true }); agua.rotation.x = -Math.PI / 2;
    /* o rio Negro é um espelho escuro: tira o cinza que a água padrão soma,
       e estica o reflexo na vertical, como água calma faz */
    let fs = agua.material.fragmentShader; for (const [a, b] of [["vec3( 0.1 ) + reflectionSample * 0.9 + reflectionSample * specularLight", "reflectionSample * 0.94 + specularLight * 0.6"], ["float rf0 = 0.3;", "float rf0 = 0.16;"], ["vec2 distortion = surfaceNormal.xz * ( 0.001 + 1.0 / distance ) * distortionScale;", "vec2 distortion = surfaceNormal.xz * vec2( 0.45, 1.5 ) * ( 0.004 + 0.32 / ( 1.0 + distance * 0.22 ) ) * distortionScale;"]]) { if (!fs.includes(a)) throw new Error("água: " + a); fs = fs.replace(a, b); } agua.material.fragmentShader = fs; agua.material.uniforms.size.value = 5.5; cena.add(agua);
    floresta(); casas(glow); criarBoias(glow); particulas(glow); barco = criarBarco(glow); central = equiparBarco(barco); cena.add(barco); marcos = criarMarcos(ponto, rumo, glow); mira = criarMira(); cena.add(mira, ...marcos); boto = criarBoto(); boto.scale.setScalar(1.22); boto.visible = false; cena.add(boto);
    pos = new Pos(R);
    barco.position.copy(ponto(-1.24)); medir(); addEventListener("resize", medir); addEventListener("pointermove", e => { if (e.pointerType === "mouse") { mouse.x = e.clientX / W * 2 - 1; mouse.y = e.clientY / A * 2 - 1; } }, { passive: true }); cv.addEventListener("webglcontextlost", () => { ligado = false; window.Mundo.ok = false; dispatchEvent(new Event("mundo-caiu")); });
    const c = calmo; calmo = true; /* primeiro quadro com tudo à mostra: prepara a placa de vídeo agora, e não no meio da viagem */ boto.position.copy(barco.position); hora(10); boto.visible = chuva.visible = vaga.visible = true; boias.forEach(b => b.g.visible = true); marcos.forEach(m => m.visible = true); mira.visible = true; const corta = []; cena.traverse(o => { if (o.frustumCulled) { corta.push(o); o.frustumCulled = false; } }); pos.desenha(cena, cam, 0); corta.forEach(o => o.frustumCulled = true); boto.visible = false; passo(.016); calmo = c; ligado = true; this.ok = true; requestAnimationFrame(t => { ant = t; quadro(t); }); return true;
  },
  mapa(fn) { ouvinte = fn; modo = "mapa"; foco = null; },
  missao(i) { const k = Math.floor(i / 2); modo = "missao"; ouvinte = null; foco = { k, l: i % 2 ? 7.5 : 3 }; alvoU = 2 * k + .95; },
  /* cada página tem o seu lugar no rio */
  pagina(n) { modo = "missao"; ouvinte = null; const l = { glossario: [1, 5], revisao: [3, 5], lista: [2, 5] }[n]; foco = l ? { k: l[0], l: l[1] } : null; alvoU = l ? 2 * l[0] + .95 : 13; },
  ir(v) { alvoU = clamp(v, -1, N - .6); }, estados(l) { l.forEach((e, i) => { if (boias[i]) boias[i].est = e; }); },
  /* posição de uma boia na tela, para prender o nome dela */
  tela(i) { const b = boias[i]; tmp.copy(b.g.position); tmp.y = 3.9; const dist = tmp.distanceTo(cam.position), q = tmp.project(cam); const qx = q.x, qy = q.y, qz = q.z; tmp.copy(b.g.position); tmp.y = 3; const luz = (1 - tmp.project(cam).y) / 2 * A; return { luz, x: (qx + 1) / 2 * W, y: (1 - qy) / 2 * A, z: qz, dist, du: i - u }; },
  festa() { festa = 1; if (!calmo && barco) { salto = null; pular({ f: 2.4, l: 4.4, alt: 2 }); } },
  /* usado nos testes: pula direto para um lugar e um instante */
  foto(v, m, saltoT) { ligado = false; modo = m || "mapa"; alvoU = u = v; medir(); const c = calmo; calmo = true; passo(.016); calmo = c; if (saltoT != null) { salto = null; proxSalto = -1; moverBoto(.001); salto.t = saltoT - .001; for (const k of ["a", "b", "c", "e"]) if (saltoT < .6 && "ce".includes(k)) salto[k] = 0; } for (let i = 0; i < 3; i++) passo(.012); }
};
