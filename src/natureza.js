/* Texturas e plantas geradas por código: nenhum arquivo para baixar, e o
   site abre até com dois cliques no index.html. */
import * as T from "three";
export function semente(a) { return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const tela = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };
const tex = (c, cor = true) => { const t = new T.CanvasTexture(c); if (cor) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };

/* ondas que se repetem sem emenda: soma de senos com frequência inteira */
export function normaisAgua(n = 256) {
  const r = semente(7), ondas = Array.from({ length: 46 }, () => { const f = 1 + Math.floor(r() * r() * 22), a = r() * 6.283; return [Math.round(Math.cos(a) * f), Math.round(Math.sin(a) * f), r() * 6.283, 1 / (f + 1.5)]; }), d = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let dx = 0, dy = 0; for (const [fx, fy, p, a] of ondas) { const c = Math.cos((fx * x + fy * y) / n * 6.283 + p) * a; dx += c * fx; dy += c * fy; }
    const nx = -dx * .16, ny = -dy * .16, l = Math.hypot(nx, ny, 1), i = (y * n + x) * 4; d[i] = (nx / l * .5 + .5) * 255; d[i + 1] = (ny / l * .5 + .5) * 255; d[i + 2] = (1 / l * .5 + .5) * 255; d[i + 3] = 255;
  }
  const t = new T.DataTexture(d, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}

/* uma árvore pintada folha a folha, com a luz vindo de cima */
export function arvore(sem, tipo) {
  const W = 512, H = 768, [c, g] = tela(W, H), r = semente(sem); g.lineCap = "round";
  const folha = (x, y, s, luz) => { g.fillStyle = `hsl(${84 + r() * 40} ${14 + r() * 16}% ${Math.max(5, luz)}%)`; g.beginPath(); g.ellipse(x, y, s, s * (.35 + r() * .3), r() * 3.14, 0, 6.283); g.fill(); };
  if (tipo === "mato") {
    for (let i = 0; i < 5200; i++) { const x = r() * W, alt = 300 * (.62 + .16 * Math.sin(x * .017 + sem) + .1 * Math.sin(x * .061 + sem * 3) + .07 * Math.sin(x * .13)) * Math.pow(Math.max(0, Math.sin(x / W * 3.1416)), .45), k = Math.pow(r(), .55), y = H - k * alt; folha(x, y, 5 + r() * 9, 4 + k * k * 21 + r() * 5); }
    for (let i = 0; i < 60; i++) { const x = 60 + r() * 392, y = H - 60 - r() * 210; g.strokeStyle = `hsl(${88 + r() * 20} 24% ${12 + r() * 16}%)`; g.lineWidth = 3; for (let j = -3; j < 4; j++) { g.beginPath(); g.moveTo(x, y + 60); g.quadraticCurveTo(x + j * 10, y - 20, x + j * 24, y + Math.abs(j) * 9); g.stroke(); } }
  } else if (tipo === "palmeira") {
    const troncos = 1 + Math.floor(r() * 3);
    for (let k = 0; k < troncos; k++) {
      const bx = W / 2 + (r() - .5) * 60, tx = bx + (r() - .5) * 190, ty = 120 + r() * 170; g.strokeStyle = "#4b4338"; g.lineWidth = 10; g.beginPath(); g.moveTo(bx, H); g.quadraticCurveTo(bx, H * .5, tx, ty); g.stroke();
      for (let i = 0; i < 17; i++) { const a = -3.6 + i / 16 * 4.1 + (r() - .5) * .2, L = 115 + r() * 50; let x = tx, y = ty, an = a;
        for (let j = 0; j < 30; j++) { an += (Math.cos(an) > 0 ? 1 : -1) * .042; const nx = x + Math.cos(an) * L / 26, ny = y + Math.sin(an) * L / 26; g.strokeStyle = `hsl(${92 + r() * 24} 34% ${13 + (1 - j / 30) * 15 + r() * 7}%)`; g.lineWidth = 2.2; const fl = 30 * Math.sin(Math.PI * Math.min(1, (j + 3) / 32)); g.beginPath(); g.moveTo(x, y); g.lineTo(x - fl * .35 + Math.cos(an) * 6, y + fl); g.moveTo(x, y); g.lineTo(x + fl * .35 + Math.cos(an) * 6, y + fl * .9); g.stroke(); x = nx; y = ny; } }
    }
  } else {
    const dentro = (x, y) => { const a = Math.atan2(y - 270, x - W / 2), e = 1 + .09 * Math.sin(a * 5 + sem) + .06 * Math.sin(a * 11 + sem * 2) + .04 * Math.sin(a * 23); return Math.hypot((x - W / 2) / 222, (y - 270) / 238) < e; }, copas = [], galho = (x, y, a, l, w, n) => { const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; if (n < 4 && !dentro(x2 + (x2 - W / 2) * .12, y2 - 22)) return; g.strokeStyle = `hsl(32 14% ${15 + r() * 8}%)`; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + x2) / 2 + (r() - .5) * l * .3, (y + y2) / 2, x2, y2); g.stroke(); if (n <= 3 && dentro(x2, y2)) copas.push([x2, y2]); if (n) for (let i = 0; i < 2 + (r() > .5); i++) galho(x2, y2, a + (r() - .5) * 1.5, l * (.62 + r() * .2), w * .62, n - 1); };
    galho(W / 2, H, -1.57 + (r() - .5) * .14, tipo === "alta" ? 285 : 235, tipo === "alta" ? 22 : 18, 4);
    const ys = copas.map(p => p[1]), y0 = Math.min(...ys), y1 = Math.max(...ys);
    for (const passo of [0, 1, 2]) copas.forEach(([x, y]) => { for (let i = 0; i < 26; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 50, fx = x + Math.cos(a) * d * 1.25, fy = y + Math.sin(a) * d * .75; if (!dentro(fx, fy)) continue; folha(fx, fy, 3.5 + r() * 5, 6 + passo * 5 + (1 - (fy - y0) / (y1 - y0 + 1)) * 15 + (Math.sin(a) < -.3 ? 7 : 0)); } });
    for (let i = 0; i < 9; i++) { const p = copas[Math.floor(r() * copas.length)]; g.strokeStyle = "hsl(95 22% 13%)"; g.lineWidth = 1.6; g.beginPath(); g.moveTo(p[0], p[1]); g.bezierCurveTo(p[0] + 12, p[1] + 60, p[0] - 14, p[1] + 110, p[0] + 4, p[1] + 90 + r() * 170); g.stroke(); }
  }
  return tex(c);
}
export function madeira(cor, sem = 3) {
  const [c, g] = tela(256, 256), r = semente(sem); g.fillStyle = cor; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(0,0,0,${r() * .22})`; g.fillRect(0, i * 32, 256, 32); g.fillStyle = "rgba(0,0,0,.55)"; g.fillRect(0, i * 32, 256, 2); for (let k = 0; k < 26; k++) { g.fillStyle = `rgba(${r() > .5 ? "255,240,210" : "0,0,0"},${r() * .1})`; g.fillRect(r() * 256, i * 32 + r() * 31, 30 + r() * 120, 1); } }
  const t = tex(c); t.wrapS = t.wrapT = T.RepeatWrapping; return t;
}
export function brilho() { const [c, g] = tela(128, 128), d = g.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, "rgba(255,255,255,1)"); d.addColorStop(.18, "rgba(255,255,255,.42)"); d.addColorStop(.5, "rgba(255,255,255,.08)"); d.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = d; g.fillRect(0, 0, 128, 128); return tex(c); }
/* névoa rente à água: faixas em pé, viradas para a câmera, com desenho de ruído em
   movimento. Some perto da água, nas pontas e perto da câmera, para nunca mostrar corte. */
export function nevoa(ponto, n) {
  const q = 54, r = semente(5), g = new T.InstancedBufferGeometry(), base = new T.PlaneGeometry(1, 1), c = new Float32Array(q * 3), k = new Float32Array(q * 3); g.index = base.index; g.attributes.position = base.attributes.position; g.attributes.uv = base.attributes.uv; g.instanceCount = q;
  for (let i = q - 1, j = 0; i >= 0; i--, j++) { const p = ponto(-1 + i / (q - 1) * (n + 2.5)); c.set([p.x + (r() - .5) * 26, 0, p.z], j * 3); k.set([34 + r() * 26, 3.2 + r() * 3.4, r() * 50], j * 3); } // de longe para perto
  g.setAttribute("c", new T.InstancedBufferAttribute(c, 3)); g.setAttribute("k", new T.InstancedBufferAttribute(k, 3));
  const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, a: { value: 0 }, cor: { value: new T.Color() } },
    vertexShader: `attribute vec3 c,k;uniform float t;varying vec2 v;varying float d,f,vx;
    void main(){vx=uv.x;f=k.z;vec3 p=c;p.x+=sin(t*.05+k.z)*5.;vec2 w=normalize(cameraPosition.xz-p.xz);p.xz+=vec2(w.y,-w.x)*position.x*k.x;p.y=uv.y*k.y;d=distance(cameraPosition,p);v=vec2(uv.x*k.x/k.y*.5,uv.y);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: `uniform float t,a;uniform vec3 cor;varying vec2 v;varying float d,f,vx;
    float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float n(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(h(i),h(i+vec2(1,0)),q.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),q.x),q.y);}
    void main(){vec2 p=vec2(v.x*.8+f+t*.02,v.y*1.3+f-t*.012);float r=n(p)*.55+n(p*2.1+t*.02)*.3+n(p*4.3)*.15;
      float o=smoothstep(.28,.78,r)*smoothstep(0.,.22,v.y)*pow(clamp(1.-v.y,0.,1.),1.4)*smoothstep(0.,.3,vx)*(1.-smoothstep(.7,1.,vx))*smoothstep(20.,52.,d)*(1.-smoothstep(160.,330.,d));
      gl_FragColor=vec4(cor,clamp(o*a,0.,1.));}` })); m.frustumCulled = false; m.renderOrder = 2; return m;
}
export function anel() { const [c, g] = tela(128, 128); for (const [r, a] of [[58, .5], [44, .3], [30, .2]]) { g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = 4; g.beginPath(); g.arc(64, 64, r, 0, 6.283); g.stroke(); } return tex(c); }
