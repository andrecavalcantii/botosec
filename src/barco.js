/* Barco regional do Amazonas: casco de madeira, dois conveses, redes e lampiões. */
import * as T from "three";
import { fundir } from "./leve.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { madeira } from "./natureza.js";
export function criarBarco(glow) {
  const g = new T.Group(), M = (c, r = .6, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: r, ...o });
  const branco = M("#e9e4d6", .5, { map: madeira("#f4efe2", 4) }), azul = M("#1c5f70", .45), verm = M("#a5281d", .5), pau = M("#8a6644", .75, { map: madeira("#a07a52", 9) }), metal = M("#c9c9c2", .35, { metalness: .8 }), borr = M("#141414", .9), luz = new T.MeshBasicMaterial({ color: new T.Color("#ffb45a").multiplyScalar(3.2) }), vidro = new T.MeshBasicMaterial({ color: new T.Color("#ff9f45").multiplyScalar(1.25) });
  const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = m.receiveShadow = true; g.add(m); return m; }, cx = (w, h, d, r = .04) => new RoundedBoxGeometry(w, h, d, 3, r);
  /* casco em seções, da popa (-x) à proa (+x) */
  const larg = t => 1.32 * Math.pow(Math.max(0, 1 - Math.pow(Math.max(0, (t - .45) / .55), 2.3)), .62) * (.86 + .14 * Math.min(1, t * 5)), borda = t => .82 + .95 * Math.pow(Math.max(0, t - .5) * 2, 2.4) + .1 * (1 - t) ** 3, xs = t => -4.7 + t * 9.7;
  const casco = (y0, y1, mat, ex = 0) => { const p = [], id = [], uv = [], NS = 60, NV = 9; for (const l of [1, -1]) { const o = p.length / 3; for (let i = 0; i <= NS; i++) for (let j = 0; j <= NV; j++) { const t = i / NS, v = y0 + (y1 - y0) * j / NV, b = borda(t), y = -.55 + (b + .55) * v, z = (larg(t) + ex) * Math.pow(Math.min(1, v * 1.02), .42); p.push(xs(t) - (1 - v) * .75 * Math.pow(t, 6), y, l * z); uv.push(t * 6, v); } for (let i = 0; i < NS; i++) for (let j = 0; j < NV; j++) { const a = o + i * (NV + 1) + j, b = a + NV + 1; l > 0 ? id.push(a, b, a + 1, b, b + 1, a + 1) : id.push(a, a + 1, b, b, a + 1, b + 1); } } const q = new T.BufferGeometry(); q.setAttribute("position", new T.Float32BufferAttribute(p, 3)); q.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); q.setIndex(id); q.computeVertexNormals(); return add(q, mat, 0, 0, 0); };
  const dois = m => (m = m.clone(), m.side = T.DoubleSide, m); casco(0, .52, dois(verm)); casco(.52, .86, dois(branco)); casco(.86, 1, dois(azul), .035);
  add(cx(.1, 1.3, 2.2), branco, -4.68, .2, 0);
  const conv = new T.Shape(); for (let i = 0; i <= 40; i++) conv.lineTo(xs(i / 40), larg(i / 40)); for (let i = 40; i >= 0; i--) conv.lineTo(xs(i / 40), -larg(i / 40)); add(new T.ShapeGeometry(conv), dois(pau), 0, .72, 0, -Math.PI / 2);
  /* cabine de baixo, convés de cima aberto com redes */
  add(cx(5.5, 1.28, 1.9), branco, -1.25, 1.36, 0); add(cx(7.2, .09, 2.74), azul, -.85, 2.06, 0); add(cx(1.7, 1.1, 1.75), branco, 1.35, 2.66, 0); add(cx(7.5, .1, 2.9), branco, -.8, 3.32, 0); add(cx(7.6, .06, 3), azul, -.8, 3.26, 0);
  for (const l of [1, -1]) {
    for (let i = 0; i < 6; i++) { add(cx(.56, .52, .05), azul, -3.55 + i * .88, 1.5, l * .945); add(cx(.44, .4, .05), vidro, -3.55 + i * .88, 1.5, l * .965); add(cx(.03, .4, .06), azul, -3.55 + i * .88, 1.5, l * .97); }
    add(cx(1.1, .42, .05), vidro, 1.35, 2.82, l * .87);
    for (let i = 0; i < 9; i++) { add(new T.CylinderGeometry(.028, .028, 1.2, 10), branco, -4.35 + i * .88, 2.68, l * 1.3); if (i < 8) { const p = add(new T.CylinderGeometry(.014, .014, .88, 6), branco, -3.91 + i * .88, 2.52, l * 1.3, 0, 0, Math.PI / 2); for (const dy of [-.14, -.28]) { const q = p.clone(); q.position.y += dy; g.add(q); } } }
    for (let i = 0; i < 5; i++) add(new T.TorusGeometry(.17, .065, 12, 26), borr, -3.6 + i * 1.35, .42, l * (larg(.11 + i * .14) + .05));
    const b = add(new T.TorusGeometry(.17, .05, 12, 28), M("#e2571e", .5), 2.32, 2.62, l * .5, 0, Math.PI / 2); b.scale.setScalar(.9);
  }
  add(cx(.05, .5, 1.3), vidro, 2.21, 2.82, 0);
  ["#c23a2b", "#e0a020", "#1f7f8a", "#7a3a7e"].forEach((c, k) => { const p = [], id = [], n = 18; for (let i = 0; i <= n; i++) for (let j = 0; j <= 8; j++) { const t = i / n, v = j / 8 - .5, q = Math.sin(t * Math.PI); p.push(v * (.1 + .62 * q) , -.72 * q + Math.abs(v) * .34 * q, (t - .5) * 2.1); } for (let i = 0; i < n; i++) for (let j = 0; j < 8; j++) { const a = i * 9 + j; id.push(a, a + 1, a + 9, a + 1, a + 10, a + 9); } const q = new T.BufferGeometry(); q.setAttribute("position", new T.Float32BufferAttribute(p, 3)); q.setIndex(id); q.computeVertexNormals(); const m = add(q, M(c, .9, { side: T.DoubleSide }), -3.7 + k * 1.05, 3.12, 0); m.userData.rede = k; });
  for (let i = 0; i < 3; i++) add(new T.TorusGeometry(.2 + i * .02, .03, 8, 24), pau, 3.3, .78 + i * .05, .1, Math.PI / 2);
  add(new T.CylinderGeometry(.03, .045, 2.1, 10), metal, 1.5, 4.35, 0); add(new T.CylinderGeometry(.012, .012, 1.3, 6), metal, 1.5, 4.9, 0, Math.PI / 2); add(new T.CylinderGeometry(.13, .15, .9, 16), borr, -3.4, 3.75, 0);
  const fl = new T.PlaneGeometry(.95, .52, 18, 6); fl.translate(-.48, 0, 0); const flag = add(fl, M("#d8402f", .8, { side: T.DoubleSide }), 1.46, 5.1, 0);
  const gl = (x, y, z, s, c = "#ffae55") => { const p = new T.Sprite(new T.SpriteMaterial({ map: glow, color: c, transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: .55 })); p.position.set(x, y, z); p.scale.setScalar(s); g.add(p); return p; };
  for (let i = 0; i < 5; i++) { add(new T.SphereGeometry(.055, 12, 10), luz, -3.9 + i * 1.3, 3.12, 1.2); add(new T.SphereGeometry(.055, 12, 10), luz, -3.9 + i * 1.3, 3.12, -1.2); gl(-3.9 + i * 1.3, 3.12, 1.2, .9); gl(-3.9 + i * 1.3, 3.12, -1.2, .9); }
  const farol = add(new T.SphereGeometry(.1, 16, 12), luz, 2.5, 3.5, 0); gl(2.55, 3.5, 0, 2.2, "#ffd9a0");
  const l1 = new T.PointLight("#ff9a48", 16, 14, 1.8); l1.position.set(-2, 2.85, 0); const l2 = new T.PointLight("#ffb066", 14, 16, 1.8); l2.position.set(3.4, 2.7, 0); g.add(l1, l2);
  g.userData.anima = t => { const p = fl.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.sin(x * 6 + t * 5) * .1 * -x); } p.needsUpdate = true; fl.computeVertexNormals(); g.children.forEach(o => { if (o.userData.rede !== undefined) o.rotation.z = Math.sin(t * 1.1 + o.userData.rede) * .13; }); farol.visible = true; };
  g.userData.flag = flag; return fundir(g, [flag, ...g.children.filter(o => o.userData.rede !== undefined)]);
}
