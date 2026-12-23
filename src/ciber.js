/* O que dá cara de cibersegurança ao rio: a central de segurança no barco,
   um marco por capítulo e a mira que rastreia o Boto. */
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { semente, madeira } from "./natureza.js";
import { fundir } from "./leve.js";

const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace', VERDE = "#5dffb4", ROSA = "#ff5d94", SOL = "#ffc62b", AGUA = "#6fe6ff";
/* desenha num canvas; quando a fonte do site chega, desenha de novo */
function painel(w, h, pinta) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  const faz = () => { g.clearRect(0, 0, w, h); pinta(g, w, h); t.needsUpdate = true; }; faz(); document.fonts?.load(`600 30px ${MONO}`).then(faz, () => {}); return t;
}
const linhas = (g, l, x, y, tam, alt) => { g.font = `600 ${tam}px ${MONO}`; g.textBaseline = "top"; l.forEach(([s, c], i) => { g.fillStyle = c; g.fillText(s, x, y + i * alt); }); };
const tela = (map, f = 1.5) => new T.MeshBasicMaterial({ map, color: new T.Color().setScalar(f) });
const peca = (g, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); g.add(m); return m; };
const caixa = (w, h, d, r = .05) => new RoundedBoxGeometry(w, h, d, 3, r);

/* ---------- a central de segurança, no convés de cima ---------- */
export function equiparBarco(barco) {
  const g = new T.Group(), preto = new T.MeshStandardMaterial({ color: "#1b2226", roughness: .4, metalness: .6 }), aco = new T.MeshStandardMaterial({ color: "#7f8f94", roughness: .5, metalness: .5, side: T.DoubleSide });
  const r = semente(12), rack = painel(256, 512, (c, w, h) => { c.fillStyle = "#080d10"; c.fillRect(0, 0, w, h); const r2 = semente(4); for (let y = 12; y < h - 20; y += 34) { c.fillStyle = "#1c272c"; c.fillRect(10, y, w - 20, 27); c.fillStyle = "#0b1215"; for (let x = 92; x < w - 22; x += 9) c.fillRect(x, y + 6, 5, 15); for (let k = 0; k < 4; k++) { c.fillStyle = r2() > .84 ? ROSA : r2() > .25 ? VERDE : SOL; c.fillRect(20 + k * 16, y + 9, 9, 9); } } }), frente = tela(rack, 1);
  for (let i = 0; i < 3; i++) { const x = -2.35 + i * .72; peca(g, caixa(.66, 1.08, .72, .03), preto, x, 2.65, 0); for (const s of [1, -1]) peca(g, new T.PlaneGeometry(.58, 1), frente, x, 2.65, s * .366, 0, s > 0 ? 0 : Math.PI); }
  /* parede de monitores: de costas para a proa, a câmera do mapa vê de frente */
  const log = painel(1024, 640, (c, w, h) => {
    c.fillStyle = "#03181c"; c.fillRect(0, 0, w, h); c.fillStyle = "#0a3a40"; c.fillRect(0, 0, w, 74); linhas(c, [["REDE", AGUA]], 28, 18, 38, 40);
    linhas(c, [["sshd falhou  admin", SOL], ["sshd falhou  root", SOL], ["sshd entrou  rrosado", ROSA], ["203.0.113.66", ROSA]], 28, 104, 40, 58);
    c.strokeStyle = VERDE; c.lineWidth = 7; c.beginPath(); for (let i = 0; i <= 40; i++) { const x = 28 + i * 24, y = 520 - (i === 27 ? 150 : i === 28 ? 90 : 0) - 30 * Math.abs(Math.sin(i * 1.9)); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
  });
  peca(g, caixa(.08, 1.02, 1.62, .03), preto, .44, 2.7, 0); peca(g, new T.PlaneGeometry(1.52, .93), tela(log, .8), .39, 2.7, 0, 0, -Math.PI / 2);
  peca(g, caixa(.08, 1.06, 2.1, .03), preto, -3.4, 2.72, 0); peca(g, new T.PlaneGeometry(1.98, .96), tela(log, .8), -3.45, 2.72, 0, 0, -Math.PI / 2);
  fundir(g);
  /* antena que gira no teto */
  const ant = new T.Group(), prato = new T.LatheGeometry(Array.from({ length: 14 }, (_, i) => new T.Vector2(i / 13 * .78, Math.pow(i / 13, 2) * .3)), 40);
  peca(ant, prato, aco, 0, .62, 0, 0, 0, -1.05); peca(ant, new T.CylinderGeometry(.018, .018, .62, 8), preto, .26, .77, 0, 0, 0, -1.05); peca(ant, new T.SphereGeometry(.06, 12, 10), new T.MeshBasicMaterial({ color: new T.Color(AGUA).multiplyScalar(2.5) }), .53, .92, 0); peca(ant, new T.CylinderGeometry(.05, .11, .62, 14), preto, 0, .31, 0); fundir(ant); ant.position.set(-1.1, 3.55, 0); ant.scale.setScalar(.62); g.add(ant);
  /* luzes dos servidores piscando por cima da textura */
  const n = 26, pts = new Float32Array(n * 3); for (let i = 0; i < n; i++) pts.set([-2.6 + r() * 1.95, 2.24 + r() * .82, (i % 2 ? 1 : -1) * .385], i * 3); const pg = new T.BufferGeometry(); pg.setAttribute("position", new T.BufferAttribute(pts, 3));
  const leds = new T.Points(pg, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: { value: 0 }, h: { value: 800 } }, vertexShader: "uniform float t,h;varying float k;void main(){k=step(.45,fract(sin(floor(t*5.+position.x*9.)+position.y*71.)*437.5));vec4 q=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;gl_PointSize=.11*h/-q.z;}", fragmentShader: "varying float k;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.3,1.,.65)*1.2,smoothstep(.5,.05,d)*k);}" })); leds.frustumCulled = false; g.add(leds);
  const luz = new T.PointLight("#5fe0d0", 2, 5, 1.8); luz.position.set(-.5, 2.7, 0); g.add(luz); barco.add(g);
  return (t, alt) => { ant.rotation.y = t * .7; leds.material.uniforms.t.value = t; leds.material.uniforms.h.value = alt; };
}

/* ---------- um marco por capítulo, sobre uma balsa ---------- */
export function criarMarcos(ponto, rumo, glow) {
  const M = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .32, metalness: .55, emissive: c, emissiveIntensity: .28, ...o }), preto = M("#1a2328", { emissiveIntensity: .1 }), ouro = M("#e9a81e"), aco = M("#c4d2d6", { emissiveIntensity: .2 }), papel = M("#f1e8d2", { metalness: 0, roughness: .7, emissiveIntensity: .32 }), rosa = M("#ff4f86", { emissiveIntensity: .7 }), tabua = new T.MeshStandardMaterial({ map: madeira("#7a6248", 31), roughness: .9 });
  const extr = (s, d, b = .1) => { const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 4, curveSegments: 28 }); g.translate(0, 0, -d / 2); return g; };
  const barra = (g, a, b, e, m) => { const d = b.clone().sub(a), o = peca(g, new T.CylinderGeometry(e, e, d.length(), 10), m); o.position.copy(a).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); };
  const monitor = (g, map) => { peca(g, caixa(6, 3.9, .3, .12), preto, 0, 2.7, 0); peca(g, new T.PlaneGeometry(5.6, 3.5), tela(map, .8), 0, 2.7, .16); peca(g, new T.CylinderGeometry(.16, .3, .9, 16), preto, 0, .4, 0); };
  const cria = [
    g => { /* e-mail fisgado */ peca(g, caixa(4.6, 3, .3, .1), papel, 0, 2.4, 0); const V = (x, y) => new T.Vector3(x, y, .2); barra(g, V(-2.2, 3.8), V(0, 2.2), .06, rosa); barra(g, V(2.2, 3.8), V(0, 2.2), .06, rosa); barra(g, V(-2.2, 1), V(-.6, 2.6), .04, rosa); barra(g, V(2.2, 1), V(.6, 2.6), .04, rosa);
      peca(g, new T.TorusGeometry(.75, .11, 14, 40, Math.PI * 1.15), aco, 0, 3.6, .1, 0, Math.PI / 2, Math.PI); peca(g, new T.CylinderGeometry(.11, .11, 2.2, 14), aco, 0, 4.7, -.65); peca(g, new T.TorusGeometry(.24, .08, 12, 28), aco, 0, 6, -.65); },
    g => monitor(g, painel(1024, 640, (c, w, h) => { c.fillStyle = "#04130f"; c.fillRect(0, 0, w, h); linhas(c, [["$ whoami", "#fff"], ["estagiario", VERDE], ["$ grep Failed auth.log", "#fff"], ["admin  203.0.113.66", SOL], ["root   203.0.113.66", SOL], ["$ _", "#fff"]], 50, 50, 62, 92); })),
    g => { /* rede de máquinas */ const ico = new T.IcosahedronGeometry(2.1, 0), p = ico.attributes.position, vs = []; for (let i = 0; i < p.count; i++) { const v = new T.Vector3().fromBufferAttribute(p, i); if (!vs.some(o => o.distanceTo(v) < .01)) vs.push(v); } const nos = new T.Group(), az = M(AGUA, { emissiveIntensity: .55 }); vs.forEach((v, i) => { peca(nos, new T.SphereGeometry(i === 3 ? .4 : .28, 24, 16), i === 3 ? rosa : az, v.x, v.y, v.z); vs.slice(i + 1).forEach(o => { if (v.distanceTo(o) < 2.4) barra(nos, v, o, .045, i === 3 || vs.indexOf(o) === 3 ? rosa : aco); }); }); fundir(nos); nos.position.y = 3; nos.userData.gira = 1; g.add(nos); },
    g => { /* cadeado */ peca(g, caixa(3.5, 2.8, 1.1, .3), ouro, 0, 1.7, 0); peca(g, new T.TorusGeometry(1.1, .24, 20, 48, Math.PI), aco, 0, 3.9, 0); for (const s of [1, -1]) peca(g, new T.CylinderGeometry(.24, .24, 1, 20), aco, s * 1.1, 3.4, 0); peca(g, new T.CylinderGeometry(.36, .36, .1, 28), preto, 0, 2, .56, Math.PI / 2); peca(g, caixa(.28, .95, .1, .04), preto, 0, 1.5, .56); },
    g => monitor(g, painel(1024, 640, (c, w, h) => { c.fillStyle = "#eef1ec"; c.fillRect(0, 0, w, h); c.fillStyle = "#27414a"; c.fillRect(0, 0, w, 96); [ROSA, SOL, VERDE].forEach((k, i) => { c.fillStyle = k; c.beginPath(); c.arc(50 + i * 44, 48, 14, 0, 7); c.fill(); }); linhas(c, [["portal/login", "#fff"]], 210, 26, 40, 40); linhas(c, [["usuário", "#33484d"], ["' OR 1=1 --", "#c4104a"]], 90, 150, 60, 86); linhas(c, [["senha", "#33484d"], ["********", "#33484d"]], 90, 370, 60, 86); c.strokeStyle = "#33484d"; c.lineWidth = 5; c.strokeRect(70, 224, 860, 92); c.strokeRect(70, 444, 860, 92); })),
    g => { /* escudo */ const s = new T.Shape(); s.moveTo(0, 4.9); s.bezierCurveTo(.8, 4.4, 1.5, 4.2, 2, 4.2); s.bezierCurveTo(2.1, 2.3, 1.4, 1, 0, .2); s.bezierCurveTo(-1.4, 1, -2.1, 2.3, -2, 4.2); s.bezierCurveTo(-1.5, 4.2, -.8, 4.4, 0, 4.9); peca(g, extr(s, .4, .14), M("#1f8f8a", { emissiveIntensity: .4 })); const v = M(VERDE, { emissiveIntensity: .9 }), V = (x, y) => new T.Vector3(x, y, .42); barra(g, V(-.9, 2.7), V(-.2, 1.9), .15, v); barra(g, V(-.2, 1.9), V(1, 3.5), .15, v); peca(g, new T.SphereGeometry(.15, 14, 10), v, -.2, 1.9, .42); },
    g => { /* a chave de administrador */ peca(g, new T.TorusGeometry(.95, .3, 20, 48), ouro, 0, 4.4, 0); peca(g, new T.CylinderGeometry(.24, .24, 3.3, 24), ouro, 0, 1.9, 0); peca(g, caixa(1, .38, .34, .06), ouro, .6, .6, 0); peca(g, caixa(.75, .38, .34, .06), ouro, .5, 1.3, 0); } ];
  return cria.map((f, k) => {
    const g = new T.Group(), o = new T.Group(), u = 2 * k + .68, p = ponto(u), d = rumo(u); peca(g, caixa(7.4, .5, 4.6, .08), tabua, 0, .2, 0); for (const z of [-1.6, 0, 1.6]) peca(g, new T.CylinderGeometry(.42, .42, 7.8, 16), tabua, 0, -.12, z, 0, 0, Math.PI / 2); fundir(g);
    f(o); const gira = o.children.filter(x => x.userData.gira); gira.forEach(x => x.removeFromParent()); if (o.children.length) fundir(o); if (gira.length) o.add(...gira); o.position.y = .55; g.add(o);
    const s = new T.Sprite(new T.SpriteMaterial({ map: glow, color: [ROSA, VERDE, AGUA, SOL, ROSA, VERDE, SOL][k], blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: .1 })); s.position.set(0, 3, -1.2); s.scale.setScalar(13); g.add(s);
    g.position.set(p.x - d.z * 10.5, 0, p.z + d.x * 10.5); g.rotation.y = Math.atan2(-d.x, -d.z) - .32; g.userData = { u, gira, f: k * 1.7 }; return g;
  });
}

/* ---------- a mira no Boto ---------- */
export function criarMira() {
  const map = painel(640, 640, (g, w) => { g.strokeStyle = "#ff8fb3"; g.lineWidth = 7; const a = 60, b = w - 150, c = 74; for (const [x, y, sx, sy] of [[a, a, 1, 1], [w - a, a, -1, 1], [a, b, 1, -1], [w - a, b, -1, -1]]) { g.beginPath(); g.moveTo(x + sx * c, y); g.lineTo(x, y); g.lineTo(x, y + sy * c); g.stroke(); } g.shadowColor = "rgba(20,4,14,.95)"; g.shadowBlur = 14; linhas(g, [["invasor detectado", "#ffd0de"], ["203.0.113.66", "#ffffff"]], a + 26, a + 26, 33, 42); });
  const s = new T.Sprite(new T.SpriteMaterial({ map, transparent: true, depthTest: false, depthWrite: false, fog: false, opacity: 0 })); s.renderOrder = 5; s.layers.set(1); /* fora do reflexo: na água o texto sairia espelhado */ s.scale.setScalar(5); s.visible = false; return s;
}
/* os respingos do Boto são feitos de 0 e 1 */
export function digitos() { return painel(128, 64, g => { g.fillStyle = "#fff"; g.font = `600 58px ${MONO}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("0", 32, 34); g.fillText("1", 96, 34); }); }
