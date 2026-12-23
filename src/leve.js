/* O que deixa o rio leve: juntar peças paradas e um pós-processamento enxuto. */
import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/* junta as malhas paradas de um grupo, uma por material. O que se mexe vai em `fora` */
export function fundir(grupo, fora = []) {
  grupo.updateMatrixWorld(true); const inv = grupo.matrixWorld.clone().invert(), lotes = new Map(), velhas = [];
  grupo.traverse(o => { if (!o.isMesh || o.isInstancedMesh || fora.includes(o)) return; const k = o.material.uuid + o.castShadow + o.receiveShadow; if (!lotes.has(k)) lotes.set(k, []); lotes.get(k).push(o); velhas.push(o); });
  const novas = [...lotes.values()].map(l => {
    const gs = l.map(o => { const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(), m = inv.clone().multiply(o.matrixWorld); for (const n of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(n)) g.deleteAttribute(n); g.clearGroups(); if (!g.attributes.normal) g.computeVertexNormals(); if (!g.attributes.uv) g.setAttribute("uv", new T.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g.applyMatrix4(m); });
    const g = mergeGeometries(gs); if (!g) throw new Error("não deu para juntar as peças"); gs.forEach(x => x.dispose()); const m = new T.Mesh(g, l[0].material); m.castShadow = l[0].castShadow; m.receiveShadow = l[0].receiveShadow; return m;
  });
  velhas.forEach(o => { o.removeFromParent(); o.geometry.dispose(); }); grupo.add(...novas); return grupo;
}

/* cena com bordas suavizadas uma única vez, brilho em telas pequenas e um só passe final */
const QUAD = "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}";
export class Pos {
  constructor(R) {
    this.R = R; const o = { type: T.HalfFloatType, depthBuffer: false }; this.alvo = new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, samples: 4 }); this.n = Array.from({ length: 6 }, () => new T.WebGLRenderTarget(1, 1, o));
    this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.tri = new T.Mesh(new T.PlaneGeometry(2, 2)); this.tri.frustumCulled = false; const mat = (u, f, e = {}) => new T.ShaderMaterial({ uniforms: Object.fromEntries(Object.entries(u).map(([k, value]) => [k, { value }])), vertexShader: QUAD, fragmentShader: f, depthTest: false, depthWrite: false, ...e });
    this.desce = mat({ a: null, p: new T.Vector2(), corte: 0 }, "uniform sampler2D a;uniform vec2 p;uniform float corte;varying vec2 v;void main(){vec3 c=texture2D(a,v).rgb*4.;c+=texture2D(a,v+p).rgb+texture2D(a,v-p).rgb+texture2D(a,v+vec2(p.x,-p.y)).rgb+texture2D(a,v+vec2(-p.x,p.y)).rgb;c=min(c/8.,vec3(40.));if(corte>0.){float l=dot(c,vec3(.2126,.7152,.0722));c*=smoothstep(corte,corte+1.3,l);}gl_FragColor=vec4(c,1.);}", { toneMapped: false });
    this.sobe = mat({ a: null, p: new T.Vector2(), f: 1 }, "uniform sampler2D a;uniform vec2 p;uniform float f;varying vec2 v;void main(){vec3 c=texture2D(a,v+vec2(p.x*2.,0.)).rgb+texture2D(a,v-vec2(p.x*2.,0.)).rgb+texture2D(a,v+vec2(0.,p.y*2.)).rgb+texture2D(a,v-vec2(0.,p.y*2.)).rgb+2.*(texture2D(a,v+p).rgb+texture2D(a,v-p).rgb+texture2D(a,v+vec2(p.x,-p.y)).rgb+texture2D(a,v+vec2(-p.x,p.y)).rgb);gl_FragColor=vec4(c/12.*f,1.);}", { toneMapped: false, blending: T.AdditiveBlending, transparent: true });
    this.fim = mat({ a: null, b: null, t: 0, f: .15 }, "uniform sampler2D a,b;uniform float t,f;varying vec2 v;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+t)*43758.5453);}void main(){gl_FragColor=vec4(texture2D(a,v).rgb+texture2D(b,v).rgb*f,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\nfloat d=distance(v,vec2(.5));gl_FragColor.rgb*=1.-smoothstep(.42,.95,d)*.6;gl_FragColor.rgb+=(h(gl_FragCoord.xy)-.5)*.012;}");
  }
  tamanho(w, h, amostras) { if (this.alvo.samples !== amostras) { this.alvo.samples = amostras; this.alvo.dispose(); } this.alvo.setSize(w, h); this.n.forEach((r, i) => r.setSize(Math.max(2, w >> i + 1), Math.max(2, h >> i + 1))); }
  passe(m, alvo) { this.tri.material = m; this.R.setRenderTarget(alvo); this.R.render(this.tri, this.cam); }
  desenha(cena, cam, t) {
    const R = this.R, d = this.desce.uniforms, s = this.sobe.uniforms, ac = R.autoClear; R.setRenderTarget(this.alvo); R.render(cena, cam); R.autoClear = false;
    let de = this.alvo; this.n.forEach((r, i) => { d.a.value = de.texture; d.p.value.set(1 / de.width, 1 / de.height); d.corte.value = i ? 0 : 1.15; this.passe(this.desce, r); de = r; });
    for (let i = this.n.length - 1; i > 0; i--) { const a = this.n[i]; s.a.value = a.texture; s.p.value.set(.5 / a.width, .5 / a.height); this.passe(this.sobe, this.n[i - 1]); }
    const f = this.fim.uniforms; f.a.value = this.alvo.texture; f.b.value = this.n[0].texture; f.t.value = t; this.passe(this.fim, null); R.autoClear = ac;
  }
}
