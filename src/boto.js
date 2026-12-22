/* O boto-cor-de-rosa: um corpo contínuo, que dobra a coluna enquanto nada. */
import * as T from "three";
import { semente } from "./natureza.js";
const CH = [[0, .012, 0], [.02, .04, 0], [.07, .05, -.005], [.13, .062, -.005], [.165, .085, .005], [.195, .165, .045], [.235, .225, .05], [.3, .265, .02], [.42, .315, 0], [.55, .29, 0], [.68, .205, .01], [.8, .118, .02], [.9, .066, .02], [.97, .042, .02], [1, .012, .02]], COMP = 3.1;
const curva = (k, s) => { let i = 0; while (i < CH.length - 2 && s > CH[i + 1][0]) i++; const p = j => CH[Math.min(CH.length - 1, Math.max(0, j))][k], t = (s - CH[i][0]) / (CH[i + 1][0] - CH[i][0]), a = p(i - 1), b = p(i), c = p(i + 1), d = p(i + 2); return Math.max(.001 * (k === 1), .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t)); };
const nasc = (k, s) => k === 1 ? curva(1, s) : (() => { let i = 0; while (i < CH.length - 2 && s > CH[i + 1][0]) i++; const t = (s - CH[i][0]) / (CH[i + 1][0] - CH[i][0]), u = t * t * (3 - 2 * t); return CH[i][2] * (1 - u) + CH[i + 1][2] * u; })();
const sino = (x, c, l) => Math.exp(-(((x - c) / l) ** 2));

function pele() {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 512; const g = c.getContext("2d"), r = semente(12), d = g.createLinearGradient(0, 0, 0, 512);
  [[0, "#eeb9bd"], [.25, "#d9a0a8"], [.5, "#a58890"], [.75, "#d9a0a8"], [1, "#eeb9bd"]].forEach(([p, q]) => d.addColorStop(p, q)); g.fillStyle = d; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 520; i++) { const x = r() * 1024, y = r() * 512, s = 8 + r() * 46, q = g.createRadialGradient(x, y, 0, x, y, s); q.addColorStop(0, r() > .5 ? "rgba(255,196,204,.15)" : "rgba(96,66,84,.15)"); q.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = q; g.fillRect(x - s, y - s, s * 2, s * 2); }
  g.lineWidth = 1; for (let i = 0; i < 60; i++) { const x = 200 + r() * 700, y = r() * 512; g.strokeStyle = `rgba(255,225,230,${.1 + r() * .22})`; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 20 + r() * 50, y + (r() - .5) * 16); g.stroke(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapT = T.RepeatWrapping; return t;
}
function nadadeira(pts, esp) { const s = new T.Shape(); s.moveTo(0, 0); pts.forEach(p => s.bezierCurveTo(...p)); const g = new T.ExtrudeGeometry(s, { depth: esp, bevelEnabled: true, bevelThickness: esp * 1.1, bevelSize: esp, bevelSegments: 5, curveSegments: 22 }); g.translate(0, 0, -esp / 2); return g; }

export function criarBoto() {
  const NS = 90, NA = 36, pos = [], uv = [], idx = [];
  for (let i = 0; i <= NS; i++) for (let j = 0; j <= NA; j++) {
    const s = i / NS, a = j / NA * 6.283, r = curva(1, s), cy = nasc(2, s), sobe = Math.max(0, Math.sin(a)), ap = 1 - .45 * sino(s, .95, .12);
    let y = cy + Math.sin(a) * r * (s < .17 ? .72 : 1.02), z = Math.cos(a) * r * .9 * ap; y += .1 * sino(s, .6, .085) * sobe ** 7;
    if (s < .19) { const b = sino(Math.sin(a), -.12, .13) * Math.abs(Math.cos(a)); y -= b * .003; z *= 1 - b * .16; }
    pos.push((.4 - s) * COMP, y, z); uv.push(s, j / NA + .25);
  }
  for (let i = 0; i < NS; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + NA + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const geo = new T.BufferGeometry(); geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  const base = Float32Array.from(pos), mat = new T.MeshPhysicalMaterial({ map: pele(), roughness: .42, clearcoat: 1, clearcoatRoughness: .1, envMapIntensity: 1.1, side: T.DoubleSide }), fin = new T.MeshPhysicalMaterial({ color: "#cb979f", roughness: .45, clearcoat: 1, clearcoatRoughness: .15 });
  const g = new T.Group(), corpo = new T.Mesh(geo, mat); corpo.frustumCulled = false; g.add(corpo); const presos = [], prende = (o, s, y, z = 0) => { const p = new T.Group(); p.add(o); p.userData = { x: (.4 - s) * COMP, y, z }; g.add(p); presos.push(p); return o; };
  const gp = nadadeira([[.1, -.1, .2, -.34, .02, -.62], [-.1, -.74, -.26, -.66, -.3, -.5], [-.28, -.3, -.3, -.14, -.3, 0]], .025);
  for (const l of [1, -1]) { const m = new T.Mesh(gp, fin); m.rotation.set(l * -.95, 0, 0); prende(m, .335, -.14, l * .2); }
  const gc = nadadeira([[-.1, .1, -.24, .34, -.42, .56], [-.5, .5, -.42, .2, -.3, 0], [-.42, -.2, -.5, -.5, -.42, -.56], [-.24, -.34, -.1, -.1, 0, 0]], .022), cauda = new T.Mesh(gc, fin); cauda.rotation.x = Math.PI / 2; prende(cauda, .95, .02);
  const olho = new T.MeshPhysicalMaterial({ color: "#0b0708", roughness: .05, clearcoat: 1 }); for (const l of [1, -1]) prende(new T.Mesh(new T.SphereGeometry(.021, 16, 12), olho), .2, .02, l * .147);
  // chapéu panamá: na lenda, ele cobre o respiradouro
  const palha = new T.MeshStandardMaterial({ color: "#efe2c0", roughness: .85, side: T.DoubleSide }), ch = new T.Group();
  const perfil = [[.36, .015], [.345, -.005], [.27, .0], [.185, .012], [.18, .06], [.172, .15], [.155, .195], [.11, .212], [.05, .196], [0, .185]].map(p => new T.Vector2(...p)); const copa = new T.Mesh(new T.LatheGeometry(new T.SplineCurve(perfil).getPoints(60), 48), palha); copa.scale.set(1.08, 1, .92);
  const faixa = new T.Mesh(new T.CylinderGeometry(.18, .187, .05, 48, 1, true), new T.MeshStandardMaterial({ color: "#14100f", roughness: .5, side: T.DoubleSide })); faixa.position.y = .04; faixa.scale.set(1.09, 1, .93); ch.add(copa, faixa); ch.rotation.z = -.16; ch.scale.setScalar(.92); prende(ch, .262, .262);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  let ult = null; const P = geo.attributes.position;
  const dobra = (x, y, k) => { const a = k * x, rx = Math.abs(k) < 1e-4 ? x : Math.sin(a) / k, ry = Math.abs(k) < 1e-4 ? 0 : (1 - Math.cos(a)) / k; return [rx - Math.sin(a) * y, ry + Math.cos(a) * y, a]; };
  g.userData.nada = k => { if (ult !== null && Math.abs(k - ult) < .002) return; ult = k; for (let i = 0; i < P.count; i++) { const [x, y] = dobra(base[i * 3], base[i * 3 + 1], k); P.setXY(i, x, y); } P.needsUpdate = true; geo.computeVertexNormals();
    // emenda da costura: a primeira e a última coluna são o mesmo ponto
    const N = geo.attributes.normal; for (let i = 0; i <= NS; i++) { const a = i * (NA + 1), b = a + NA, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); }
    presos.forEach(p => { const u = p.userData, [x, y, a] = dobra(u.x, u.y, k); p.position.set(x, y, u.z); p.rotation.z = a; }); };
  g.userData.nada(0); return g;
}
