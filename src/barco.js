/* O "Navega Norte": barco de recreio do Amazonas. Casco de madeira com o nome
   pintado, varanda com lambrequim e balaústres, teto curvo e cabine de comando.
   Proa em +x, popa em -x. O convés de cima (y 2.1) recebe a central de segurança. */
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { fundir } from "./leve.js";
import { madeira } from "./natureza.js";

const PI = Math.PI, TEAL = "#17606b", CREME = "#efe6d0", OURO = "#e2a52b";
/* pintura num canvas; refaz quando a letra do site termina de carregar */
function pintura(w, h, pinta) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  const faz = () => { g.clearRect(0, 0, w, h); pinta(g, w, h); t.needsUpdate = true; }; faz(); document.fonts?.load("800 60px Figtree").then(faz, () => {}); return t;
}
const nome = (linhas, w, h) => pintura(w, h, g => { g.textAlign = "center"; g.textBaseline = "middle"; linhas.forEach(([s, tam, y, cor]) => { g.font = `800 ${tam * .84}px Figtree, system-ui, sans-serif`; g.lineJoin = "round"; g.lineWidth = tam * .1; g.strokeStyle = OURO; g.strokeText(s, w / 2 + tam * .035, y + tam * .035); g.fillStyle = cor; g.fillText(s, w / 2, y); }); });
/* janela acesa: luz de dentro, cortina e caixilho. Numa delas alguém de chapéu espia */
const janela = vulto => pintura(192, 192, (g, w, h) => {
  const d = g.createRadialGradient(w * .5, h * .3, 8, w * .5, h * .45, w * .8); d.addColorStop(0, "#ffd890"); d.addColorStop(.5, "#e8983f"); d.addColorStop(1, "#7c3d17"); g.fillStyle = d; g.fillRect(0, 0, w, h);
  if (vulto) { g.fillStyle = "#2a1210"; g.beginPath(); g.ellipse(96, 200, 58, 62, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(96, 110, 25, 31, 0, 0, 7); g.fill(); g.fillRect(48, 86, 96, 9); g.fillRect(70, 58, 52, 30); }
  else for (const s of [0, 1]) for (let i = 0; i < 5; i++) { g.fillStyle = `rgba(${i % 2 ? "120,44,30" : "168,70,42"},.82)`; const x = i * 11; g.beginPath(); g.moveTo(s ? w - x : x, 0); g.lineTo(s ? w - x - 12 : x + 12, 0); g.lineTo(s ? w - x * .55 - 8 : x * .55 + 8, h); g.lineTo(s ? w - x * .55 : x * .55, h); g.fill(); }
  g.fillStyle = "#e9dfc6"; g.fillRect(w / 2 - 5, 0, 10, h); g.fillRect(0, h * .36, w, 8);
});

export function criarBarco(glow) {
  const g = new T.Group(), M = (color, roughness = .7, o = {}) => new T.MeshStandardMaterial({ color, roughness, ...o }), dois = { side: T.DoubleSide };
  const tabua = M(CREME, .78, { map: madeira("#f6f1e4", 4) }), teal = M(TEAL, .6, dois), creme = M(CREME, .7, dois), verm = M("#8c2219", .62, dois), ouro = M(OURO, .55, dois), pau = M("#8b6442", .85, { map: madeira("#a57d55", 9), ...dois }), escuro = M("#4a2f1d", .8), metal = M("#aab0ae", .4, { metalness: .75 }), borr = M("#15171a", .92), lona = M("#c9c5b6", .96, dois), corda = M("#b99a68", .95), boia = M("#d9541f", .6);
  const luz = new T.MeshBasicMaterial({ color: new T.Color("#ffb45a").multiplyScalar(1.7) }), J = [0, 1].map(v => new T.MeshBasicMaterial({ map: janela(v), color: new T.Color().setScalar(.7) }));
  const add = (geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  const cx = (w, h, d, r = .025) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), cil = (a, b, h, n = 14) => new T.CylinderGeometry(a, b, h, n), vara = (a, b, e, mat) => { const d = b.clone().sub(a), m = add(cil(e, e, d.length(), 8), mat); m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); return m; }, V = (x, y, z) => new T.Vector3(x, y, z);

  /* ---------- casco: uma superfície só, pintada em faixas ---------- */
  const XS = t => -4.8 + t * 10.1, larg = t => 1.36 * Math.pow(Math.max(0, 1 - Math.pow(Math.max(0, (t - .42) / .58), 2.2)), .66) * (.84 + .16 * Math.min(1, t * 4)), borda = t => .86 + 1.12 * Math.pow(Math.max(0, t - .48) / .52, 2.3) + .16 * Math.pow(1 - t, 3);
  const pt = (t, v, l, ex = 0) => [XS(t) - (1 - v) * .95 * Math.pow(t, 6), -.6 + (borda(t) + .6) * v, l * (larg(t) + ex) * Math.pow(Math.max(.0001, Math.min(1, v * 1.02)), .4)];
  const malha = (p, uv, id, mat) => { const q = new T.BufferGeometry(); q.setAttribute("position", new T.Float32BufferAttribute(p, 3)); q.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); q.setIndex(id); q.computeVertexNormals(); return add(q, mat); };
  const faixa = (v0, v1, mat, ex = 0, t0 = 0, t1 = 1, lados = [1, -1], letreiro = false) => lados.forEach(l => { const p = [], uv = [], id = [], n = letreiro ? 24 : 64, k = 6; for (let i = 0; i <= n; i++) for (let j = 0; j <= k; j++) { const t = t0 + (t1 - t0) * i / n; p.push(...pt(t, v0 + (v1 - v0) * j / k, l, ex)); uv.push(letreiro ? (l > 0 ? i / n : 1 - i / n) : t * 7, letreiro ? j / k : v0 + (v1 - v0) * j / k); } for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = i * (k + 1) + j, b = a + k + 1; l > 0 ? id.push(a, b, a + 1, b, b + 1, a + 1) : id.push(a, a + 1, b, b, a + 1, b + 1); } malha(p, uv, id, mat); });
  const popa = (v0, v1, mat, ex = 0) => { const p = [], uv = [], id = [], k = 10; for (let j = 0; j <= k; j++) { const v = v0 + (v1 - v0) * j / k, a = pt(0, v, 1), b = pt(0, v, -1); p.push(a[0] - ex, a[1], a[2], b[0] - ex, b[1], b[2]); uv.push(1, j / k, 0, j / k); if (j < k) { const o = j * 2; id.push(o, o + 2, o + 1, o + 1, o + 2, o + 3); } } malha(p, uv, id, mat); };
  const tabuaC = tabua.clone(); tabuaC.side = T.DoubleSide;
  for (const [a, b, m, ex] of [[0, .5, verm, 0], [.5, .54, ouro, .012], [.54, .88, tabuaC, 0], [.88, 1, teal, .03]]) { faixa(a, b, m, ex); popa(a, b, m, ex); }
  const letra = map => new T.MeshStandardMaterial({ map, transparent: true, roughness: .7, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  faixa(.57, .86, letra(nome([["NAVEGA NORTE", 150, 104, TEAL]], 1200, 200)), .012, .58, .84, [1, -1], true);
  const placa = add(new T.PlaneGeometry(1.9, .5), letra(nome([["NAVEGA NORTE", 118, 84, TEAL], ["MANAUS", 62, 186, "#8c2219"]], 912, 240)), XS(0) - .05, .47, 0, 0, -PI / 2); placa.castShadow = false;
  /* borda arredondada, roda de proa e convés fechado */
  for (const l of [1, -1]) add(new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({ length: 30 }, (_, i) => V(...pt(i / 29 * .995, 1, l, .03)))), 80, .045, 8), pau);
  vara(V(...pt(0, 1, 1, .03)), V(...pt(0, 1, -1, .03)), .05, pau); vara(V(5.27, 1.9, 0), V(4.4, -.5, 0), .06, teal); vara(V(5.27, 1.9, 0), V(5.33, 2.16, 0), .05, ouro);
  const conv = new T.Shape(); for (let i = 0; i <= 48; i++) conv[i ? "lineTo" : "moveTo"](XS(i / 48), larg(i / 48) * .985); for (let i = 48; i >= 0; i--) conv.lineTo(XS(i / 48), -larg(i / 48) * .985); add(new T.ShapeGeometry(conv), pau, 0, .7, 0, -PI / 2);
  for (const l of [1, -1]) for (let i = 0; i < 4; i++) { const t = .1 + i * .135, z = l * (larg(t) + .09); add(new T.TorusGeometry(.17, .068, 12, 28), borr, XS(t), .36, z); vara(V(XS(t), .53, z), V(XS(t), borda(t), l * (larg(t) + .04)), .013, corda); }

  /* ---------- casa de baixo ---------- */
  const quadro = (x, y, z, w, h, ry, mat, arco) => { const q = new T.Group(), m = (geo, mt, a, b, c) => { const o = new T.Mesh(geo, mt); o.position.set(a, b, c); o.receiveShadow = o.castShadow = true; q.add(o); }; m(new T.PlaneGeometry(w, h), mat, 0, 0, .012); for (const s of [1, -1]) { m(cx(.055, h + .1, .06), teal, s * (w / 2 + .022), 0, .015); m(cx(w + .1, .055, .06), teal, 0, s * (h / 2 + .022), .015); } m(cx(w + .2, .04, .13), ouro, 0, -h / 2 - .06, .04); if (arco) m(cx(w + .2, .035, .16), teal, 0, h / 2 + .09, .05); q.position.set(x, y, z); q.rotation.y = ry; g.add(q); };
  add(cx(5.3, 1.32, 1.9), tabua, -1.05, 1.36, 0); add(cx(5.34, .36, 1.95), teal, -1.05, .9, 0); add(cx(5.36, .035, 1.97), ouro, -1.05, 1.09, 0); for (const x of [-3.7, 1.6]) for (const l of [1, -1]) add(cx(.09, 1.32, .09), teal, x, 1.36, l * .95);
  for (const l of [1, -1]) for (let i = 0; i < 6; i++) { if (i === 5) { add(cx(.56, 1.12, .05), escuro, 1.12, 1.29, l * .955); quadro(1.12, 1.58, l * .98, .34, .34, l > 0 ? 0 : PI, J[0]); add(new T.SphereGeometry(.028, 10, 8), ouro, .92, 1.25, l * 1); } else quadro(-3.25 + i * .84, 1.55, l * .955, .46, .48, l > 0 ? 0 : PI, J[i === 3 && l > 0 ? 1 : 0], true); }
  /* fundos: porta, duas janelas, escada e carga. É o que a câmera do mapa mais vê */
  add(cx(.05, 1.16, .56), escuro, -3.72, 1.3, 0); for (const y of [1.05, 1.5]) add(cx(.03, .36, .4), pau, -3.75, y, 0); add(new T.SphereGeometry(.03, 10, 8), ouro, -3.77, 1.27, .2); for (const l of [1, -1]) quadro(-3.71, 1.52, l * .62, .36, .42, -PI / 2, J[0], true);
  for (const s of [.18, -.18]) vara(V(-4.5, .7, .98 + s), V(-3.98, 2.12, .98 + s), .028, pau); for (let i = 1; i < 6; i++) add(cx(.12, .025, .36), pau, -4.5 + i * .087, .7 + i * .237, .98);
  add(cx(.46, .4, .46), pau, -4.32, .91, -.72); add(cx(.34, .3, .34), escuro, -4.3, 1.26, -.7, 0, .4); add(cil(.17, .17, .46, 20), M("#23606e", .5, { metalness: .3 }), -4.3, .94, -.2); for (const y of [.8, 1.06]) add(new T.TorusGeometry(.172, .012, 6, 24), metal, -4.3, y, -.2, PI / 2);

  /* ---------- convés de cima: varanda ---------- */
  add(cx(7.4, .1, 2.78), pau, -.85, 2.05, 0); for (const l of [1, -1]) { add(cx(7.46, .13, .05), teal, -.85, 2.04, l * 1.4); add(cx(7.46, .03, .07), ouro, -.85, 2.12, l * 1.4); } for (const x of [-4.57, 2.87]) add(cx(.05, .13, 2.82), teal, x, 2.04, 0);
  for (const l of [1, -1]) for (const x of [-4.42, 2.5]) add(cil(.035, .045, 1.3), creme, x, 1.36, l * (x > 0 ? .92 : 1.12));
  const guarda = (x0, z0, x1, z1) => { const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / .155), a = V(x0, 2.62, z0), b = V(x1, 2.62, z1); vara(a, b, .03, pau); vara(a.clone().setY(2.2), b.clone().setY(2.2), .017, creme); for (let i = 0; i <= n; i++) { const t = i / n, x = lerp(x0, x1, t), z = lerp(z0, z1, t); add(new T.BoxGeometry(.022, .44, .022), creme, x, 2.4, z); } }, lerp = T.MathUtils.lerp;
  for (const l of [1, -1]) guarda(-4.5, l * 1.34, 2.8, l * 1.34); guarda(-4.5, -1.34, -4.5, .7);
  const POSTES = [-3.5, -2.3, -1.1, .1, 1.3, 2.75]; for (const l of [1, -1]) { POSTES.forEach(x => { add(cil(.034, .034, 1.15), creme, x, 2.68, l * 1.34); add(cil(.05, .05, .07), teal, x, 2.66, l * 1.34); add(cil(.052, .04, .06), teal, x, 3.1, l * 1.34); }); add(cil(.04, .04, .6), creme, -4.5, 2.4, l * 1.34); add(new T.SphereGeometry(.055, 14, 10), ouro, -4.5, 2.74, l * 1.34); }
  /* lambrequim: a renda de madeira na beira do teto */
  const renda = new T.Shape(), X0 = -3.62, X1 = 2.98, dentes = 33; renda.moveTo(X0, 0); for (let i = 0; i < dentes; i++) { const a = X0 + (X1 - X0) * i / dentes, b = X0 + (X1 - X0) * (i + 1) / dentes; renda.quadraticCurveTo(a, -.15, (a + b) / 2, -.15); renda.quadraticCurveTo(b, -.15, b, -.03); } renda.lineTo(X1, .06); renda.lineTo(X0, .06); for (const l of [1, -1]) { add(new T.ShapeGeometry(renda, 6), teal, 0, 3.24, l * 1.47); add(cx(X1 - X0 + .06, .06, .06), creme, (X0 + X1) / 2, 3.3, l * 1.47); }
  /* teto curvo de lona, com calhas */
  const arco = new T.Shape(), Y = z => .24 * (1 - (z / 1.5) ** 2); arco.moveTo(-1.5, 0); for (let i = 1; i <= 24; i++) { const z = -1.5 + i / 8; arco.lineTo(z, Y(z)); } for (let i = 24; i >= 0; i--) { const z = -1.5 + i / 8; arco.lineTo(z, Y(z) - .06); } add(new T.ExtrudeGeometry(arco, { depth: X1 - X0, bevelEnabled: false }), lona, X0, 3.33, 0, 0, PI / 2);
  for (const x of [X0, X1]) add(new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => { const z = -1.5 + i / 4; return V(x, 3.31 + Y(z), z); })), 24, .04, 8), teal); for (let i = 1; i < 6; i++) add(new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({ length: 13 }, (_, k) => { const z = -1.48 + k * .2467; return V(X0 + (X1 - X0) * i / 6, 3.335 + Y(z), z); })), 20, .014, 5), M("#a9a594", .95));

  /* ---------- cabine de comando ---------- */
  add(cx(1.4, .5, 1.8), tabua, 1.35, 2.35, 0); add(cx(1.44, .035, 1.84), ouro, 1.35, 2.61, 0); add(cx(1.4, .14, 1.8), tabua, 1.35, 3.22, 0); add(cx(.06, .56, 1.72), tabua, .68, 2.88, 0); for (const l of [1, -1]) { for (const x of [.68, 1.36, 2.02]) add(cx(.07, .56, .07), teal, x, 2.88, l * .87); for (const x of [1.02, 1.69]) add(new T.PlaneGeometry(.6, .52), J[0], x, 2.88, l * .86, 0, l > 0 ? 0 : PI); }
  for (const z of [-.58, 0, .58]) add(new T.PlaneGeometry(.54, .52), J[0], 2.03, 2.88, z, 0, PI / 2); for (const z of [-.29, .29]) add(cx(.06, .56, .05), teal, 2.03, 2.88, z); add(cx(.34, .035, 1.95), teal, 2.18, 3.17, 0, 0, 0, -.18);
  for (const l of [1, -1]) { add(cx(.16, .12, .05), escuro, 2.6, 3.0, l * 1.4); add(new T.SphereGeometry(.045, 12, 10), new T.MeshBasicMaterial({ color: l > 0 ? "#3dffa0" : "#ff4a3a" }), 2.66, 3.0, l * 1.43); const b = add(new T.TorusGeometry(.19, .055, 12, 32), boia, -3.05, 2.42, l * 1.41); for (let k = 0; k < 4; k++) { const c = new T.Mesh(new T.TorusGeometry(.19, .058, 10, 6, .32), creme); c.rotation.z = k * PI / 2 - .16; b.add(c); } }

  /* ---------- proa, teto e mastro ---------- */
  for (const l of [1, -1]) { add(cil(.05, .06, .3), escuro, 3.6, .84, l * .42); add(cil(.07, .07, .05), ouro, 3.6, 1, l * .42); } for (let i = 0; i < 3; i++) add(new T.TorusGeometry(.2 + i * .02, .03, 8, 26), corda, 2.75, .74 + i * .05, .35, PI / 2); add(cx(.5, .32, .42), pau, 2.3, .87, -.4, 0, .2); vara(V(4.1, .82, -.2), V(4.1, .82, .55), .03, metal); vara(V(4.1, .82, .15), V(3.55, .8, .15), .025, metal);
  const sol = new T.MeshStandardMaterial({ roughness: .95, metalness: 0, envMapIntensity: .3, map: pintura(256, 160, (c, w, h) => { c.fillStyle = "#10223f"; c.fillRect(0, 0, w, h); c.strokeStyle = "#5e7597"; c.lineWidth = 2; for (let x = 0; x <= w; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y <= h; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } c.strokeStyle = "#b9c3cc"; c.lineWidth = 9; c.strokeRect(0, 0, w, h); }) }), lado = metal;
  for (const l of [1, -1]) add(new T.BoxGeometry(1.35, .04, .82), [lado, lado, sol, lado, lado, lado], .75, 3.57, l * .56, l * .13).userData.solar = 1;
  add(cil(.11, .13, .62, 20), teal, -2.95, 3.86, .62); add(cil(.118, .118, .1, 20), ouro, -2.95, 4.05, .62); add(cil(.13, .11, .08, 20), borr, -2.95, 4.19, .62); add(cil(.17, .17, .74, 22), creme, -2.55, 3.7, -.72, 0, 0, PI / 2); for (const x of [-2.75, -2.35]) add(new T.TorusGeometry(.172, .015, 6, 24), boia, x, 3.7, -.72, 0, PI / 2);
  add(cil(.028, .045, 2), metal, 1.85, 4.45, 0); add(cil(.012, .012, 1.1, 6), metal, 1.85, 5, 0, PI / 2); vara(V(1.85, 5.35, 0), V(5.25, 2.1, 0), .008, metal); vara(V(1.85, 5.35, 0), V(-3.5, 3.6, 0), .008, metal);
  const fl = new T.PlaneGeometry(1, .56, 18, 6); fl.translate(-.5, 0, 0); const flag = add(fl, M("#fff", .85, { ...dois, map: pintura(300, 168, (c, w, h) => { c.fillStyle = OURO; c.fillRect(0, 0, w, h); c.fillStyle = TEAL; c.beginPath(); c.moveTo(w, 0); c.lineTo(w * .52, h / 2); c.lineTo(w, h); c.fill(); c.fillStyle = CREME; c.fillRect(0, h * .42, w * .56, h * .16); }) }), 1.82, 5.12, 0);
  const rede = (cor, x) => { const p = [], id = [], n = 18; for (let i = 0; i <= n; i++) for (let j = 0; j <= 8; j++) { const t = i / n, v = j / 8 - .5, q = Math.sin(t * PI); p.push(v * (.1 + .62 * q), -.72 * q + Math.abs(v) * .34 * q, (t - .5) * 2.1); } for (let i = 0; i < n; i++) for (let j = 0; j < 8; j++) { const a = i * 9 + j; id.push(a, a + 1, a + 9, a + 1, a + 10, a + 9); } const m = malha(p, new Array(p.length / 3 * 2).fill(0), id, M(cor, .9, dois)); m.position.set(x, 3.16, 0); m.userData.rede = x; return m; }; const redes = [rede("#b83a2a", -.12)];

  /* ---------- luz ---------- */
  const gl = (x, y, z, s, c = "#ffae55") => { const p = new T.Sprite(new T.SpriteMaterial({ map: glow, color: c, transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: .26 })); p.position.set(x, y, z); p.scale.setScalar(s); g.add(p); };
  for (const l of [1, -1]) for (let i = 0; i < 5; i++) { const x = -2.9 + i * 1.2; add(new T.SphereGeometry(.045, 12, 10), luz, x, 3.1, l * 1.2); gl(x, 3.1, l * 1.2, .8); }
  add(cil(.1, .13, .2, 16), metal, 2.75, 3.62, 0, 0, 0, -PI / 2); add(new T.SphereGeometry(.09, 16, 12), luz, 2.85, 3.62, 0); gl(2.9, 3.62, 0, 1.9, "#ffd9a0"); add(new T.SphereGeometry(.05, 12, 10), luz, -3.8, 1.94, 0); gl(-3.85, 1.92, 0, 1.1);
  const l1 = new T.PointLight("#ff9a48", 5, 11, 1.8); l1.position.set(-2, 2.95, 0); const l2 = new T.PointLight("#ffb066", 5, 12, 1.8); l2.position.set(3.4, 2.6, 0); const l3 = new T.PointLight("#ffab5c", 1.6, 4, 1.8); l3.position.set(-4.3, 1.85, .1); g.add(l1, l2, l3);
  g.userData.anima = t => { const p = fl.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.sin(x * 6 + t * 5) * .1 * -x); } p.needsUpdate = true; fl.computeVertexNormals(); redes.forEach(r => r.rotation.z = Math.sin(t * 1.1 + r.userData.rede) * .13); };
  g.userData.flag = flag; const solares = g.children.filter(o => o.userData.solar); solares.forEach(o => o.castShadow = false); return fundir(g, [flag, ...redes, ...solares]);
}
