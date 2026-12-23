/* O boto-cor-de-rosa: um corpo contínuo, que dobra a coluna enquanto nada. */
import * as T from "three";
import { semente } from "./natureza.js";
const COMP = 3.1, TAU = Math.PI * 2;
/* perfil do bico (0) à cauda (1): posição, topo, base e meia largura */
const PERFIL = [[0, .012, -.012, .012], [.014, .036, -.034, .036], [.05, .044, -.042, .044], [.1, .052, -.05, .052], [.145, .07, -.068, .072], [.168, .118, -.088, .104], [.19, .2, -.112, .142], [.215, .262, -.142, .178], [.25, .298, -.176, .208], [.29, .292, -.206, .224], [.33, .28, -.232, .234], [.39, .302, -.28, .268], [.47, .324, -.302, .284], [.56, .314, -.272, .262], [.65, .276, -.208, .208], [.74, .212, -.138, .144], [.83, .148, -.08, .088], [.91, .102, -.044, .052], [.97, .07, -.012, .034], [1, .044, .012, .014]];
const curva = (k, s) => {
  let i = 0; while (i < PERFIL.length - 2 && s > PERFIL[i + 1][0]) i++;
  const p = PERFIL, n = p.length - 1, inc = j => { const a = p[Math.max(0, j - 1)], b = p[Math.min(n, j + 1)]; return (b[k] - a[k]) / (b[0] - a[0]); }, h = p[i + 1][0] - p[i][0], t = (s - p[i][0]) / h, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * p[i][k] + (t3 - 2 * t2 + t) * h * inc(i) + (3 * t2 - 2 * t3) * p[i + 1][k] + (t3 - t2) * h * inc(i + 1);
};
const sino = (x, c, l) => Math.exp(-(((x - c) / l) ** 2));
/* a linha da boca: corre pelo bico e sobe na bochecha, num sorriso */
const BOCA = .222, boca = s => -.1 + .62 * Math.max(0, (s - .125) / (BOCA - .125)) ** 1.7;
const crista = s => { const t = Math.max(0, Math.min(1, s < .6 ? (s - .42) / .18 : (.76 - s) / .16)); return t * t * (3 - 2 * t); };
/* ponto da pele: s ao longo do corpo, a em volta (0 = lado, 90° = costas) */
function pele(s, a) {
  const top = curva(1, s), bas = curva(2, s), sn = Math.sin(a), cs = Math.cos(a);
  let y = (top + bas) / 2 + sn * (top - bas) / 2, z = cs * curva(3, s);
  y += .085 * crista(s) * Math.max(0, sn) ** 9;
  if (s < BOCA) { const m = Math.asin(Math.max(-1, Math.min(1, sn))); z *= 1 - .2 * sino(m, boca(s), .13) * Math.min(1, (BOCA - s) * 14); }
  return [(.4 - s) * COMP, y, z];
}

function pintura() {
  const L = 2048, A = 1024, c = document.createElement("canvas"); c.width = L; c.height = A; const g = c.getContext("2d"), r = semente(12), d = g.createLinearGradient(0, 0, 0, A);
  [[0, "#ffe3e0"], [.14, "#ffd0d2"], [.27, "#f9a9b8"], [.4, "#e98ca2"], [.5, "#c97a92"], [.6, "#e98ca2"], [.73, "#f9a9b8"], [.86, "#ffd0d2"], [1, "#ffe3e0"]].forEach(([p, q]) => d.addColorStop(p, q)); g.fillStyle = d; g.fillRect(0, 0, L, A);
  const mancha = (x, y, s, q) => { const f = g.createRadialGradient(x, y, 0, x, y, s); f.addColorStop(0, q); f.addColorStop(1, q.replace(/[\d.]+\)$/, "0)")); g.fillStyle = f; g.fillRect(x - s, y - s, s * 2, s * 2); };
  for (let i = 0; i < 260; i++) mancha(r() * L, r() * A, 14 + r() * 60, r() > .45 ? "rgba(255,206,212,.13)" : "rgba(168,84,112,.09)");
  // sardas cinza só nas costas, como nos botos adultos
  for (let i = 0; i < 150; i++) mancha(500 + r() * 1400, A / 2 + (r() + r() - 1) * 150, 3 + r() * 9, "rgba(112,74,98,.3)");
  const Y = (a, l) => A / 2 + l * A * (Math.PI / 2 - a) / TAU;
  for (const l of [1, -1]) {
    mancha(.232 * L, Y(.02, l), 74, "rgba(255,112,142,.5)"); mancha(.203 * L, Y(.52, l), 40, "rgba(255,226,226,.55)");
    g.lineCap = "round"; for (const [w, q] of [[13, "rgba(150,52,82,.35)"], [5, "#6d2440"]]) { g.lineWidth = w; g.strokeStyle = q; g.beginPath(); for (let s = .004; s <= BOCA; s += .004) g.lineTo(s * L, Y(boca(s), l)); g.stroke(); }
    g.lineWidth = 2.5; for (let i = 0; i < 9; i++) { const x = 700 + r() * 1000, y = Y(-.3 + r() * 1.1, l); g.strokeStyle = `rgba(255,236,238,${.2 + r() * .25})`; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 30 + r() * 60, y + (r() - .5) * 24); g.stroke(); }
  }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t;
}
/* nadadeira com perfil de asa: grossa na frente, fina atrás. f(t) devolve frente, trás, avanço, espessura e curva */
function asa(n, f, eixo) {
  const M = 20, pos = [], idx = [];
  for (let i = 0; i <= n; i++) { const [fr, tr, p, e, cv = 0] = f(i / n); for (let j = 0; j <= M; j++) { const a = j / M * TAU, x = (fr + tr) / 2 + Math.cos(a) * (fr - tr) / 2, h = Math.sin(a) * e * (.62 + .38 * Math.cos(a)) + cv; eixo === "y" ? pos.push(x, -p, h) : pos.push(x, h, p); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

export function criarBoto() {
  const NS = 130, NA = 48, pos = [], uv = [], idx = [];
  for (let i = 0; i <= NS; i++) for (let j = 0; j <= NA; j++) { const s = i / NS; pos.push(...pele(s, j / NA * TAU)); uv.push(s, j / NA + .25); }
  for (let i = 0; i < NS; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + NA + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const geo = new T.BufferGeometry(); geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  // o pouco de luz própria mantém o rosa vivo mesmo contra o sol
  const map = pintura(), molhado = { roughness: .38, clearcoat: 1, clearcoatRoughness: .12, envMapIntensity: 1.1, side: T.DoubleSide };
  const base = Float32Array.from(pos), mat = new T.MeshPhysicalMaterial({ ...molhado, map, emissive: "#ffffff", emissiveMap: map, emissiveIntensity: .2 }), fin = new T.MeshPhysicalMaterial({ ...molhado, color: "#ffb0be", emissive: "#ffa6b6", emissiveIntensity: .24 });
  const g = new T.Group(), corpo = new T.Mesh(geo, mat); corpo.frustumCulled = false; g.add(corpo);
  const presos = [], prende = (o, s, y, z = 0, gira = 0) => { const p = new T.Group(); p.add(o); p.userData = { x: (.4 - s) * COMP, y, z, gira }; g.add(p); presos.push(p); return o; };
  const gp = asa(26, t => { const m = -.02 - .3 * t ** 1.5, w = (.25 + .13 * Math.sin(Math.PI * t ** .85)) * Math.sqrt(Math.max(0, 1 - t ** 5)) / 2; return [m + w, m - w, t * .66 - .06, .042 * (1 - .75 * t)]; }, "y");
  for (const l of [1, -1]) { const m = new T.Mesh(gp, fin); m.rotation.set(l * -.72, 0, -.12); prende(m, .365, -.13, l * .19); }
  const gc = asa(56, t => { const p = t * 2 - 1, a = Math.abs(p), fr = .22 - .46 * a ** 1.35, w = .3 * Math.max(0, 1 - a ** 2) ** .8 - .1 * sino(a, 0, .1); return [fr, fr - w, p * .6, .042 * (1 - .8 * a) + .003, -.07 * a * a]; }, "z");
  prende(new T.Mesh(gc, fin), .965, .03, 0, 1.3);
  const preto = new T.MeshPhysicalMaterial({ color: "#12080c", roughness: .04, clearcoat: 1 }), luz = new T.MeshBasicMaterial({ color: "#fff6ee" });
  for (const l of [1, -1]) { const [, y, z] = pele(.206, .5), o = new T.Group(), b = new T.Mesh(new T.SphereGeometry(.03, 20, 14), preto), k = new T.Mesh(new T.SphereGeometry(.009, 10, 8), luz); b.scale.z = .6; k.position.set(.009, .012, l * .016); o.add(b, k); prende(o, .206, y, l * z); }
  // chapéu panamá: na lenda, ele cobre o respiradouro
  const palha = new T.MeshStandardMaterial({ color: "#fff0cf", roughness: .8, side: T.DoubleSide, emissive: "#fff0cf", emissiveIntensity: .1 }), ch = new T.Group();
  const perfil = [[.37, .03], [.35, .004], [.27, -.006], [.19, .01], [.183, .06], [.174, .15], [.158, .2], [.11, .216], [.05, .196], [0, .184]].map(p => new T.Vector2(...p)), gh = new T.LatheGeometry(new T.SplineCurve(perfil).getPoints(60), 56), ph = gh.attributes.position;
  for (let i = 0; i < ph.count; i++) { const x = ph.getX(i), y = ph.getY(i), z = ph.getZ(i), q = Math.max(0, Math.min(1, (y - .07) / .13)); // vinco da copa e aba que cai na frente
    ph.setXYZ(i, x, y - q * .035 * sino(z, 0, .05) - (y < .04 ? .25 * Math.max(0, x - .19) : 0), z * (1 - q * .3 * Math.max(0, x / .17))); } gh.computeVertexNormals();
  const copa = new T.Mesh(gh, palha); copa.scale.set(1.08, 1, .92);
  const faixa = new T.Mesh(new T.CylinderGeometry(.183, .191, .055, 48, 1, true), new T.MeshStandardMaterial({ color: "#1b1016", roughness: .5, side: T.DoubleSide })); faixa.position.y = .042; faixa.scale.set(1.09, 1, .93); ch.add(copa, faixa); ch.rotation.set(.12, 0, .02); ch.scale.setScalar(.84); prende(ch, .288, .268);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  let ult = null; const P = geo.attributes.position;
  const dobra = (x, y, k) => { const a = k * x, rx = Math.abs(k) < 1e-4 ? x : Math.sin(a) / k, ry = Math.abs(k) < 1e-4 ? 0 : (1 - Math.cos(a)) / k; return [rx - Math.sin(a) * y, ry + Math.cos(a) * y, a]; };
  g.userData.nada = k => { if (ult !== null && Math.abs(k - ult) < .002) return; ult = k; for (let i = 0; i < P.count; i++) { const [x, y] = dobra(base[i * 3], base[i * 3 + 1], k); P.setXY(i, x, y); } P.needsUpdate = true; geo.computeVertexNormals();
    // emenda da costura: a primeira e a última coluna são o mesmo ponto
    const N = geo.attributes.normal; for (let i = 0; i <= NS; i++) { const a = i * (NA + 1), b = a + NA, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); }
    presos.forEach(p => { const u = p.userData, [x, y, a] = dobra(u.x, u.y, k); p.position.set(x, y, u.z); p.rotation.z = a - k * u.gira; }); };
  g.userData.nada(0); return g;
}
