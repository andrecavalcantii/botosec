/* Jogo: progresso, mapa, missões, revisão, glossário e perfil. */
const $ = s => document.querySelector(s), tela = $("#tela"), CHAVE = "operacao-boto-v1";
const svg = (html, cls = "ic") => { const s = document.createElement("span"); s.className = cls; s.innerHTML = html; return s; };
const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- progresso ---------- */
const VAZIO = { feitas: {}, meio: {}, dias: [], revisar: [], revistas: 0, conquistas: [], livre: false };
let G = ler();
function valido(d) {
  if (!d || typeof d !== "object") return null; const o = structuredClone(VAZIO);
  for (const m of MISSOES) {
    const f = d.feitas?.[m.id], a = d.meio?.[m.id];
    if (f && Number.isFinite(f.xp)) o.feitas[m.id] = { xp: Math.min(Math.max(0, f.xp), xpMax(m)), e: Math.min(3, Math.max(1, f.e | 0)) };
    if (a && Number.isInteger(a.i) && a.i > 0 && a.i < m.p.length) o.meio[m.id] = { i: a.i, xp: +a.xp || 0, erros: a.erros | 0, dicas: a.dicas | 0 };
  }
  o.dias = (Array.isArray(d.dias) ? d.dias : []).filter(x => /^\d{4}-\d\d-\d\d$/.test(x));
  o.revisar = (Array.isArray(d.revisar) ? d.revisar : []).filter(r => MISSOES.find(m => m.id === r?.m)?.p[r.i]?.t === "quiz" && /^\d{4}-\d\d-\d\d$/.test(r.dia)).map(r => ({ m: r.m, i: r.i, dia: r.dia, n: Math.min(2, Math.max(0, r.n | 0)) }));
  o.conquistas = CONQUISTAS_IDS().filter(c => d.conquistas?.includes?.(c)); o.revistas = d.revistas | 0; o.livre = !!d.livre; return o;
}
function ler() { try { return valido(JSON.parse(localStorage.getItem(CHAVE))) || structuredClone(VAZIO); } catch { return structuredClone(VAZIO); } }
function salvar() { try { localStorage.setItem(CHAVE, JSON.stringify(G)); } catch { avisa("O navegador não deixou salvar seu progresso."); } placar(); }
const dia = (mais = 0) => { const d = new Date(); d.setDate(d.getDate() + mais); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
function valor(p) { return p.t === "fala" ? 0 : p.t === "lab" ? 20 : p.t === "term" ? p.alvos.length * 10 : 10; }
function xpMax(m) { return m.p.reduce((t, p) => t + valor(p), 20); }
const xp = () => Object.values(G.feitas).reduce((t, f) => t + f.xp, 0) + G.revistas * 5;
function seguidos() { let n = 0, d = G.dias.includes(dia()) ? 0 : -1; while (G.dias.includes(dia(d))) { n++; d--; } return n; }
const PATENTES = [[0, "Estagiário"], [120, "Vigia"], [300, "Analista"], [550, "Investigador"], [800, "Especialista"], [1050, "Mestre do rio"]];
const patente = () => { const x = xp(), i = PATENTES.findLastIndex(p => x >= p[0]), prox = PATENTES[i + 1]; return { n: PATENTES[i][1], i, prox, pct: prox ? (x - PATENTES[i][0]) / (prox[0] - PATENTES[i][0]) * 100 : 100 }; };
const aberta = m => G.livre || G.feitas[m.id] || MISSOES.indexOf(m) === 0 || !!G.feitas[MISSOES[MISSOES.indexOf(m) - 1].id];
const proxima = () => MISSOES.find(m => !G.feitas[m.id]);
const vencidas = () => G.revisar.filter(r => r.dia <= dia());
function CONQUISTAS_IDS() { return CONQUISTAS.map(c => c[0]); }
var CONQUISTAS = [
  ["isca", "Não mordeu a isca", "Conclua a primeira missão", () => !!G.feitas.email], ["limpa", "Missão limpa", "Ganhe três estrelas numa missão", () => Object.values(G.feitas).some(f => f.e === 3)],
  ["pinguim", "Amigo do pinguim", "Termine o capítulo Linux", () => !!(G.feitas.terminal && G.feitas.log)], ["rota", "Dono da rota", "Termine o capítulo Redes", () => !!(G.feitas.dns && G.feitas.portas)],
  ["web", "Quebrou e consertou", "Termine o capítulo Web", () => !!(G.feitas.sqli && G.feitas.xss)], ["ritmo", "No ritmo da maré", "Estude três dias seguidos", () => seguidos() >= 3],
  ["memoria", "Memória de prático", "Acerte 10 revisões", () => G.revistas >= 10], ["fim", "Tirou o chapéu do Boto", "Resolva o caso inteiro", () => MISSOES.every(m => G.feitas[m.id])] ];
G = ler(); // relê agora que as conquistas existem
function premiar() { const novas = CONQUISTAS.filter(c => !G.conquistas.includes(c[0]) && c[3]()); novas.forEach(c => G.conquistas.push(c[0])); return novas; }
let avT; function avisa(s) { const a = $("#aviso"); a.textContent = s; a.hidden = false; clearTimeout(avT); avT = setTimeout(() => a.hidden = true, 3500); }
function placar() {
  const p = patente(), s = seguidos();
  $("#placar").replaceChildren(svg(ICONE[PAT_ICONE[p.i]]), h("strong", {}, p.n), h("span", { class: "barra", role: "img", "aria-label": p.prox ? `${Math.round(p.pct)}% até ${p.prox[1]}` : "Patente máxima" }, h("i", { style: `width:${p.pct}%` })), h("span", {}, `${xp()} XP`), ...(s > 1 ? [h("span", { class: "dias" }, `${s} dias seguidos`)] : []));
  const n = vencidas().length, b = $("#n-rev"); b.hidden = !n; b.textContent = n;
}
const estrelas = n => h("span", { class: "estrelas", role: "img", "aria-label": `${n} de 3 estrelas` }, [1, 2, 3].map(i => svg(ICONE.estrela, "ic" + (i <= n ? " on" : ""))));

const nivel = m => NIVEIS[CAPITULOS[m.cap].nivel], cor = m => `--nv:${nivel(m).c}`;
const selo = (nome, mais) => h("span", { class: "selo", style: `--nv:${NIVEIS[nome].c}` }, svg(barras(NIVEIS[nome].n)), nome, mais ? h("span", {}, mais) : null);
const titulo = (ic, t) => h("h1", { class: "com-ic" }, svg(ICONE[ic]), t);
const PAT_ICONE = ["cracha", "olho", "lupa", "digital", "escudo", "chapeu"], CONQ_ICONE = { isca: ["anzol", 0], limpa: ["estrela", 0], pinguim: ["terminal", 1], rota: ["redes", 1], web: ["web", 2], ritmo: ["chama", 2], memoria: ["volta", 1], fim: ["chapeu", 3] };

/* ---------- mapa ---------- */
let olho = null, solta = null, onde = -1; // onde: a última missão visitada, para voltar ao mesmo trecho do rio
const tem3d = () => document.body.classList.contains("com3d");
const situacao = m => G.feitas[m.id] ? "feita" : m === proxima() && aberta(m) ? "atual" : aberta(m) ? "aberta" : "presa";
const chamada = () => { const px = proxima(), n = Object.keys(G.feitas).length; return px ? h("a", { class: "btn forte", href: "#/missao/" + px.id }, n || G.meio[px.id] ? `Continuar: ${px.n}` : "Investigar o primeiro ataque") : h("a", { class: "btn forte", href: "#/revisao" }, "Caso encerrado. Revisar"); };
const abertura = () => h("div", { class: "abre-t" }, h("h1", {}, "Aprenda cibersegurança caçando um invasor"), h("p", {}, "O Boto entrou na rede de uma empresa de barcos. Siga os rastros dele, do primeiro phishing ao teste de invasão."), chamada());

/* viagem: rolar a página leva o barco. Cada missão ocupa um trecho igual. */
/* o ataque passando ao vivo na abertura; é o mesmo log que a pessoa investiga depois */
const ATAQUE = [["sshd: senha errada para admin", ""], ["sshd: senha errada para root", ""], ["firewall: porta 22 aberta", "sol"], ["sshd: senha errada para socorro", ""], ["dns: navega-norte.example criado há 4 dias", "sol"], ["sshd: senha errada para financeiro", ""], ["sshd: rrosado entrou de 203.0.113.66", "mau"], ["alerta: acesso fora do horário", "mau"]];
function registro() {
  const cx = h("div", { class: "registro", "aria-hidden": "true" }); let n = 0;
  const poe = () => { const [t, c] = ATAQUE[n % ATAQUE.length], s = 131 + n * 3; cx.append(h("p", { class: c }, h("b", {}, `02:${String(Math.floor(s / 60) % 60).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`), " " + t)); n++; while (cx.children.length > 1) cx.firstChild.remove(); };
  if (calmo) { n = 4; for (let i = 0; i < 4; i++) poe(); return cx; }
  for (let i = 0; i < 3; i++) poe(); const id = setInterval(() => { if (!cx.isConnected) return clearInterval(id); if (!document.hidden && cx.parentNode.style.visibility !== "hidden") poe(); }, 1500); return cx;
}
const tema = m => m.g[0];
const TRECHO = .72, FIM = 13.1;
const demora = v => { const i = Math.round(v), f = v - i; return i + Math.sign(f) * Math.pow(Math.abs(f) * 2, 1.7) / 2; }; // o barco se demora perto de cada boia
const rolagem = i => (i + 1) / (FIM + 1) * (document.documentElement.scrollHeight - innerHeight);
function irPara(i, seco) { scrollTo({ top: rolagem(Math.min(FIM, i)), behavior: seco || calmo ? "auto" : "smooth" }); }
/* o rio inteiro numa linha só, embaixo: as 14 missões, o caminho já feito e o barco */
function trajeto(sit, pi) {
  const X = u => (u + .5) / 14 * 100, Y = u => 26 + Math.sin(u * 1.25 + .6) * 7, linha = (a, b) => { let d = ""; for (let u = a; u <= b + .001; u += .1) d += `${d ? "L" : "M"}${(X(u) * 10).toFixed(1)} ${Y(u).toFixed(1)}`; return d; };
  const agua = svg("", "agua"), casco = h("span", { class: "casco", "aria-hidden": "true" }, svg(ICONE.barco)), pontos = MISSOES.map((m, i) => h("button", { type: "button", class: "ponto " + sit[i], style: `left:${X(i)}%;top:${Y(i)}px;${cor(m)}`, title: m.n, "aria-label": `Missão ${i + 1}: ${m.n}${{ feita: ", concluída", presa: ", trancada", atual: ", atual" }[sit[i]] || ""}`, onclick: () => irPara(i) }));
  const caps = CAPITULOS.map((c, k) => { const l = MISSOES.map((m, i) => m.cap === k ? i : -1).filter(i => i >= 0); return h("span", { class: "cais", style: `left:${X((l[0] + l[l.length - 1]) / 2)}%;--nv:${NIVEIS[c.nivel].c}`, "aria-hidden": "true" }, svg(ICONE[CAP_ICONE[k]])); });
  agua.innerHTML = `<svg viewBox="0 0 1000 52" preserveAspectRatio="none" aria-hidden="true"><path class="margem" d="${linha(-.5, 13.5)}"/><path class="nav" d="${linha(-.5, pi < 0 ? 13.5 : pi)}"/></svg>`;
  const n = h("nav", { class: "trajeto", "aria-label": "Missões ao longo do rio" }, agua, caps, pontos, casco);
  n.anda = u => { const v = Math.min(13.4, Math.max(-.5, u)); casco.style.left = X(v) + "%"; casco.style.top = Y(v) + "px"; };
  n.marca = i => { pontos.forEach((p, j) => j === i ? p.setAttribute("aria-current", "true") : p.removeAttribute("aria-current")); caps.forEach((c, k) => c.classList.toggle("on", k === MISSOES[i].cap)); }; return n;
}
function viagem() {
  const px = proxima(), pi = MISSOES.indexOf(px), sit = MISSOES.map(situacao);
  // cada nome fica preso à sua boia por um fio e diz o que dá para fazer ali
  const nomes = MISSOES.map((m, i) => { const e = sit[i], f = G.feitas[m.id], presa = e === "presa";
    return h(presa ? "div" : "a", { class: "nome " + e, style: cor(m), ...(presa ? {} : { href: "#/missao/" + m.id }) }, h("span", { class: "tema" }, svg(ICONE[m.id]), tema(m)), h("strong", {}, presa ? svg(ICONE.cadeado) : f ? svg(ICONE.ok) : null, m.n), h("span", { class: "sobre" }, m.r),
      presa ? h("small", { class: "tranca" }, svg(ICONE.cadeado), `Abre depois de "${MISSOES[i - 1].n}"`) : h("span", { class: "faz" }, f ? estrelas(f.e) : null, h("b", {}, f ? "Jogar de novo" : G.meio[m.id] ? "Continuar" : "Começar"), f ? null : h("small", {}, `${m.min} minutos`)), h("i", { class: "fio", "aria-hidden": "true" })); });
  const abre = h("section", { class: "abre3d" }, abertura(), registro(), h("p", { class: "role" }, "Grátis e sem cadastro. Role para subir o rio ou ", h("a", { href: "#/lista" }, "veja em lista"))), ficha = h("section", { class: "ficha", "aria-live": "polite" });
  const volta = h("button", { type: "button", class: "leve", onclick: () => irPara(pi) }, "Ir para a missão atual"), curso = trajeto(sit, pi);
  tela.replaceChildren(h("div", { class: "viagem", style: `height:${(FIM + 1) * TRECHO * 100 + 100}vh` }), h("div", { class: "nomes" }, nomes), abre, ficha, curso);
  let cap = -2, opac = -1, aqui = -2; const rola = () => { const p = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight); Mundo.ir(demora(-1 + p * (FIM + 1))); };
  Mundo.estados(sit); addEventListener("scroll", rola, { passive: true }); addEventListener("resize", rola);
  Mundo.mapa(u => {
    const i = Math.min(13, Math.max(0, Math.round(u))), k = u < -.45 ? -1 : MISSOES[i].cap, a = Math.max(0, 1 - Math.max(0, u + 1) * 2.4); if (a !== opac) { opac = a; abre.style.opacity = a; abre.style.visibility = a < .05 ? "hidden" : ""; abre.style.transform = `translate3d(0,${(1 - a) * -60}px,0)`; }
    curso.anda(u); if (aqui !== i) { aqui = i; volta.hidden = pi < 0 || i === pi; curso.marca(i); }
    if (k !== cap) { cap = k; ficha.classList.toggle("ve", k >= 0); curso.classList.toggle("ve", k >= 0); if (k >= 0) { const c = CAPITULOS[k], feitas = c.m.filter(m => G.feitas[m.id]).length; ficha.replaceChildren(h("h2", { class: "com-ic", style: `--nv:${NIVEIS[c.nivel].c}` }, svg(ICONE[CAP_ICONE[k]]), c.n), h("p", {}, c.d), h("p", { class: "nivel" }, selo(c.nivel, `${feitas} de ${c.m.length} missões`)),
      h("div", { class: "passa" }, volta, h("a", { class: "leve", href: "#/lista" }, "Ver em lista"))); if (!calmo) ficha.animate([{ opacity: 0, transform: "translateX(-36px)" }, { opacity: 1, transform: "none" }], { duration: 520, easing: "cubic-bezier(.2,.8,.2,1)" }); } }
    const postos = []; nomes.forEach((n, i) => { const q = Mundo.tela(i), ve = u > -.62 && q.z < 1 && q.du > -.42 && q.du < (innerWidth < 760 ? .6 : 2.3); if (!ve) { if (n.style.visibility !== "hidden") n.style.visibility = "hidden"; return; }
      const perto = Math.abs(q.du) < .6, e = perto ? 1 : Math.min(1, Math.max(.8, 21 / q.dist)); if (n._p !== perto) { n._p = perto; n._l = n._a = 0; n.classList.toggle("perto", perto); }
      // sem caixa por trás, dois nomes não podem se cruzar: o mais distante espera a vez
      const w = (n._l ||= n.offsetWidth) * e / 2, x = Math.min(innerWidth - w, Math.max(w, q.x)), topo = innerWidth > 960 ? 76 : 112, alt = (n._a ||= n.offsetHeight) * e, y = Math.max(topo + alt - 22 * e, q.y - (perto ? 14 : 0)), r = [x - w + 30, y - alt + 18, x + w - 30, y]; if (postos.some(o => r[0] < o[2] && r[2] > o[0] && r[1] < o[3] && r[3] > o[1])) { n.style.visibility = "hidden"; return; } postos.push(r); n.style.visibility = "visible"; n.style.opacity = Math.min(1, (2.3 - q.du) * 1.2, (q.du + .42) * 7); n.style.zIndex = 20 - i; n.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-100%) scale(${e})`;
      const fio = n.lastChild; fio.style.height = Math.max(0, (q.luz - y) / e - 6) + "px"; fio.style.left = `calc(50% + ${(q.x - x) / e}px)`; });
  });
  const tecla = e => { if (/INPUT|TEXTAREA/.test(document.activeElement?.tagName) || !["ArrowRight", "ArrowLeft"].includes(e.key)) return; e.preventDefault(); irPara(Math.max(-1, Math.round(-1 + scrollY / (document.documentElement.scrollHeight - innerHeight) * (FIM + 1)) + (e.key === "ArrowRight" ? 1 : -1))); }; addEventListener("keydown", tecla);
  solta = () => { removeEventListener("scroll", rola); removeEventListener("resize", rola); removeEventListener("keydown", tecla); };
  if (onde >= 0) irPara(onde, true); else scrollTo(0, 0); rola();
}
function mapa() { tem3d() ? viagem() : lista(); }

/* a mesma viagem em lista: para quem prefere, e para aparelhos sem 3D */
function lista() {
  const px = proxima(), rio = h("div", { class: "rio" }), caps = CAPITULOS.map((c, i) => h("section", { class: "cap", style: `--nv:${NIVEIS[c.nivel].c}`, "aria-labelledby": "cap" + i },
    h("div", { class: "cap-t" }, h("h2", { id: "cap" + i, class: "com-ic" }, svg(ICONE[CAP_ICONE[i]]), c.n), h("p", {}, c.d), h("p", { class: "nivel" }, selo(c.nivel, `${c.m.filter(m => G.feitas[m.id]).length} de ${c.m.length}`))),
    h("ol", { class: "portos" }, c.m.map(m => { const f = G.feitas[m.id], ab = aberta(m), atual = m === px, miolo = [h("span", { class: "bola" + (f ? " feita" : atual ? " atual" : ab ? "" : " presa") }, svg(ICONE[m.id]), f || !ab ? svg(f ? ICONE.ok : ICONE.cadeado, "ic mini") : null), h("span", { class: "rot" }, h("span", { class: "tema" }, tema(m)), h("strong", {}, m.n), h("span", {}, m.r), f ? estrelas(f.e) : h("small", {}, ab ? (G.meio[m.id] ? "Em andamento" : `${m.min} minutos`) : "Conclua a anterior para abrir"))];
      return h("li", {}, ab ? h("a", { class: "porto", href: "#/missao/" + m.id }, miolo) : h("div", { class: "porto fechado" }, miolo)); }))));
  rio.append(svg("", "leito"), ...caps); tela.replaceChildren(h("div", { class: "plano" }, tem3d() ? h("div", { class: "abre-t" }, titulo("barco", "Todas as missões"), chamada()) : abertura(), rio));
  const desenha = () => {
    const b = rio.getBoundingClientRect(), pts = [...rio.querySelectorAll(".bola")].map(e => { const r = e.getBoundingClientRect(); return [r.left - b.left + r.width / 2, r.top - b.top + r.height / 2]; });
    const cam = (l, ini) => l.reduce((d, [x, y], i) => { if (!i) return ini; const [a, c] = l[i - 1], k = (y - c) / 2; return `${d}C${a} ${c + k} ${x} ${y - k} ${x} ${y}`; }, ""), topo = pts[0], ate = px ? MISSOES.indexOf(px) + 1 : pts.length;
    rio.querySelector(".leito").innerHTML = `<svg width="${b.width}" height="${b.height}" aria-hidden="true"><path class="margem" d="${cam(pts, `M${topo}`)}"/><path class="nav" d="${cam(pts.slice(0, ate), `M${topo}`)}"/></svg>`;
  };
  olho = new ResizeObserver(desenha); olho.observe(rio); desenha();
}

/* ---------- missão ---------- */
const PASSO = {
  fala(cx, p, api) { const q = PESSOAS[p.q]; cx.append(h("div", { class: "fala" }, h("div", { class: "radio", style: `--v:${q.voz}`, "aria-hidden": "true" }, [.5, .9, .65, 1, .45, .8, .55].map((a, i) => h("i", { style: `--a:${a};--d:${i * -.17}s` }))), h("div", {}, h("p", { class: "quem" }, h("strong", {}, q.n), ", " + q.f), p.x.map(x => txt("p", x))))); api.fim(); },
  quiz(cx, p, api) {
    const ordem = p.o.map((o, i) => ({ o, i })); for (let i = ordem.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ordem[i], ordem[j]] = [ordem[j], ordem[i]]; }
    let ok = false; cx.append(txt("h2", p.p)); if (p.cod) cx.append(h("pre", { class: "cod" }, p.cod));
    cx.append(h("div", { class: "ops" }, ordem.map(({ o, i }) => { const b = txt("button", o[0], "op"); b.prepend(h("b", { class: "letra", "aria-hidden": "true" }, "ABCDEF"[ordem.findIndex(z => z.i === i)])); b.type = "button"; b.dataset.i = i; b.onclick = () => { if (ok) return; const certo = i === p.c; b.classList.add(certo ? "certa" : "errada"); if (!certo) b.disabled = true; api.nota(o[1], certo); if (certo) { ok = true; cx.querySelectorAll(".op").forEach(x => x.disabled = true); api.fim(); } else api.erro(); }; return b; })));
  },
  resp(cx, p, api) {
    const i = h("input", { id: "resp" + Math.random().toString(36).slice(2, 7), autocomplete: "off", autocapitalize: "off", spellcheck: "false", placeholder: "Sua resposta" }); let ok = false;
    cx.append(h("form", { onsubmit: e => { e.preventDefault(); if (ok || !i.value.trim()) return; if (p.ok.test(i.value.trim())) { ok = true; i.readOnly = true; api.nota(p.exp, true); api.fim(); } else { api.erro(); api.nota("Ainda não. Volte ao terminal acima e confira.", false); } } }, h("label", { for: i.id, class: "perg" }, p.p), h("div", { class: "linha" }, i, h("button", { class: "btn" }, "Responder")))); api.dica(p.dica);
  },
  lab(cx, p, api) { cx.append(txt("p", p.x, "ctx")); const c = h("div", { class: "lab lab-" + p.l }); cx.append(c); LABS[p.l](c, p.d, api); if (p.d.dica) api.dica(p.d.dica); },
  term(cx, p, api) {
    const sh = new Shell(p.sh); let n = 0, pos = 0, ocupado = false, dica = 0; const itens = p.alvos.map((a, i) => txt("li", a.x, i ? "" : "agora"));
    const saida = h("div", { class: "saida", role: "log", "aria-label": "Saída do terminal", tabindex: 0 }), pr = h("label", { class: "pr" }, sh.prompt), ent = h("input", { autocomplete: "off", autocapitalize: "none", autocorrect: "off", spellcheck: "false", "aria-label": "Digite um comando" });
    const bd = h("button", { type: "button", class: "leve", onclick: () => { if (n >= p.alvos.length) return; const a = p.alvos[n]; if (dica === 0) { dica = 1; api.nota(a.dica, null); bd.textContent = "Mostrar o comando (custa 5 XP)"; } else { if (dica === 1) { dica = 2; api.gasta(5); } api.nota("Digite: `" + a.cmd + "`", null); ent.focus(); } } }, "Preciso de uma dica");
    const fim = () => { saida.scrollTop = saida.scrollHeight; };
    const f = h("form", { class: "term-l", onsubmit: async e => { e.preventDefault(); if (ocupado) return; const l = ent.value.trim(); ocupado = true; const pAnt = sh.prompt; ent.value = "";
      try { const r = await sh.run(l); if (r.limpar) saida.replaceChildren(); else { saida.append(h("div", { class: "cmd" }, h("b", {}, pAnt), " " + l)); if (r.out) saida.append(h("div", { class: r.erro ? "er" : "" }, r.out)); }
        pos = sh.hist.length; pr.textContent = sh.prompt;
        while (n < p.alvos.length && p.alvos[n].ok({ l, ...r, sh })) { itens[n].className = "ok"; n++; dica = 0; bd.textContent = "Preciso de uma dica"; api.nota("", null); if (n < p.alvos.length) itens[n].className = "agora"; else { bd.hidden = true; api.nota("Todos os objetivos cumpridos. O terminal continua aberto se quiser explorar.", true); api.fim(); } break; }
      } finally { ocupado = false; fim(); } } }, pr, ent);
    ent.onkeydown = e => { if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); pos = Math.min(sh.hist.length, Math.max(0, pos + (e.key === "ArrowUp" ? -1 : 1))); ent.value = sh.hist[pos] || ""; }
      if (e.key === "Tab" && ent.value.trim() && !e.shiftKey) { const ps = ent.value.split(/\s+/), u = ps.pop(), k = u.lastIndexOf("/"), pasta = u.slice(0, k + 1), a = sh.abs(pasta || "."); const c = !ps.length ? Object.keys(COMANDOS).filter(x => x.startsWith(u)) : sh.nega(a) ? [] : sh.filhos(a).filter(x => x.startsWith(u.slice(k + 1)) && (u.slice(k + 1) || !x.startsWith("."))); if (c.length) { e.preventDefault(); let com = c[0]; c.forEach(x => { while (!x.startsWith(com)) com = com.slice(0, -1); }); const cheio = (a === "/" ? "" : a) + "/" + com; ent.value = [...ps, pasta + com].join(" ") + (c.length === 1 ? (ps.length && sh.ehPasta(cheio) ? "/" : " ") : ""); } } };
    const t = h("div", { class: "term" }, h("div", { class: "term-t", "aria-hidden": "true" }, h("i"), h("i"), h("i"), sh.prompt.replace(/:.*/, "")), saida, f); t.onclick = () => { if (!String(getSelection())) ent.focus({ preventScroll: true }); };
    saida.append(h("div", { class: "fraco" }, "Digite help para ver os comandos. Seta para cima repete o anterior, Tab completa nomes."));
    cx.append(txt("p", p.x, "ctx"), h("div", { class: "bancada" }, h("div", {}, h("h2", {}, "Objetivos"), h("ol", { class: "alvos" }, itens), bd), t));
  }
};
function api(cx, ev) { const n = h("div", { class: "nota", "aria-live": "polite" }); return { n, nota(t, bom) { n.className = "nota" + (t ? bom === true ? " bom" : bom === false ? " mau" : " neutra" : ""); n.innerHTML = t ? rico(t) : ""; }, ...ev, dica(t) { const b = h("button", { type: "button", class: "leve", onclick: () => { ev.gasta(5); b.replaceWith(txt("p", "Dica: " + t, "dica")); } }, "Preciso de uma dica (custa 5 XP)"); cx.append(b); } }; }

function missao(id) {
  const m = MISSOES.find(x => x.id === id); if (!m || !aberta(m)) { location.hash = "#/"; return; }
  const est = G.meio[id] ? { ...G.meio[id] } : { i: 0, xp: 0, erros: 0, dicas: 0 }, feed = h("div", { class: "feed" });
  onde = MISSOES.indexOf(m); if (tem3d()) Mundo.missao(onde);
  const NOME = { fala: "Conversa", lab: "Laboratório", term: "Terminal", quiz: "Pergunta", resp: "Resposta" }, IC = t => ICONE[t === "term" ? "terminal" : t], trilha = h("ol", { class: "trilha", "aria-hidden": "true" }, m.p.map(p => h("li", { title: NOME[p.t] }, svg(IC(p.t)))));
  tela.replaceChildren(h("div", { class: "missao", style: cor(m) }, h("div", { class: "m-topo" }, h("a", { href: "#/", class: "volta" }, "Voltar ao mapa"), h("div", { class: "passos", role: "progressbar", "aria-label": "Progresso da missão", "aria-valuemin": 0, "aria-valuemax": m.p.length, id: "prog" }, trilha)), h("div", { class: "capa" }, svg(ICONE[m.id], "ic emblema"), h("div", {}, selo(CAPITULOS[m.cap].nivel, `Missão ${onde + 1} de ${MISSOES.length}`), h("h1", {}, m.n), h("p", { class: "obj" }, m.r + "."))), feed));
  if (est.i) feed.append(h("p", { class: "leg retoma" }, "Você parou aqui. ", h("button", { type: "button", class: "leve", onclick: () => { delete G.meio[id]; salvar(); missao(id); } }, "Recomeçar a missão")));
  const passo = primeiro => {
    [...trilha.children].forEach((l, i) => l.className = i < est.i ? "ok" : i === est.i ? "agora" : ""); $("#prog").setAttribute("aria-valuenow", est.i);
    if (est.i >= m.p.length) return final();
    const p = m.p[est.i], cx = h("section", { class: "passo p-" + p.t, tabindex: -1 }); let errou = 0, gasto = 0, feito = false;
    const a = api(cx, { erro() { if (feito) return; errou++; est.erros++; if (p.t === "quiz" && errou === 1 && !G.revisar.some(r => r.m === id && r.i === est.i)) { G.revisar.push({ m: id, i: est.i, dia: dia(1), n: 0 }); salvar(); } }, gasta(n) { if (feito) return; gasto += n; est.dicas++; },
      fim() { if (feito) return; feito = true; est.xp += Math.max(0, Math.round(valor(p) * Math.max(.4, 1 - errou * .3)) - gasto); est.i++; if (est.i < m.p.length) G.meio[id] = { ...est }; if (p.t !== "fala" && !G.dias.includes(dia())) G.dias.push(dia()); salvar();
        const b = h("button", { type: "button", class: "btn forte segue", onclick: () => { b.remove(); passo(); } }, est.i >= m.p.length ? "Concluir a missão" : "Continuar"); queueMicrotask(() => { cx.append(b); if (p.t === "fala" && !primeiro) b.focus({ preventScroll: true }); }); } });
    feed.append(cx); if (p.t !== "fala") cx.append(h("p", { class: "tipo" }, svg(IC(p.t)), NOME[p.t])); PASSO[p.t](cx, p, a); cx.append(a.n);
    if (!primeiro) { cx.scrollIntoView({ behavior: calmo ? "auto" : "smooth", block: "start" }); if (p.t !== "fala") cx.focus({ preventScroll: true }); }
  };
  const final = () => {
    if (tem3d()) Mundo.festa(); const antes = patente().i, perf = est.erros + est.dicas, e = perf === 0 ? 3 : perf <= 3 ? 2 : 1, total = est.xp + 20, v = G.feitas[id];
    G.feitas[id] = { xp: Math.max(v?.xp || 0, total), e: Math.max(v?.e || 0, e) }; delete G.meio[id]; const novas = premiar(); salvar(); const pt = patente(), px = proxima();
    const cx = h("section", { class: "passo fim", tabindex: -1 }, svg(ICONE[id], "ic emblema"), h("h2", {}, px ? "Missão cumprida" : "Caso encerrado"), estrelas(e), h("p", { class: "ganho" }, `${total} XP`), v && v.xp >= total ? h("p", {}, "Seu melhor resultado nesta missão continua valendo.") : null, pt.i > antes ? h("p", { class: "sobe" }, `Nova patente: ${pt.n}`) : null, novas.map(c => h("p", { class: "sobe" }, `Conquista: ${c[1]}`)),
      h("h3", {}, "O que você aprendeu"), h("dl", { class: "gloss" }, m.g.flatMap(g => [h("dt", {}, g), h("dd", {}, txt("span", GLOSSARIO[g]))])), G.revisar.some(r => r.m === id) ? h("p", {}, "O que você errou volta na Revisão a partir de amanhã, para fixar.") : null,
      h("div", { class: "linha" }, px ? h("a", { class: "btn forte", href: "#/missao/" + px.id }, "Próxima: " + px.n) : null, h("a", { class: "btn", href: "#/" }, "Ver o mapa")));
    feed.append(cx); cx.scrollIntoView({ behavior: calmo ? "auto" : "smooth" }); cx.focus({ preventScroll: true });
  };
  passo(true);
}

/* ---------- revisão ---------- */
/* o caminho de uma pergunta errada até ficar na memória */
const escada = () => h("ol", { class: "escada" }, [["1 dia", 0, "#8ce8bd"], ["3 dias", 1, "#74cdfb"], ["7 dias", 2, "#ffa566"]].map(([t, n, c]) => { const q = G.revisar.filter(r => r.n === n).length; return h("li", { class: q ? "tem" : "", style: `--nv:${c}` }, svg(barras(n + 1)), h("strong", {}, t), h("span", {}, q === 1 ? "1 pergunta" : `${q} perguntas`)); }));
function revisao() {
  const cx = h("div", { class: "folha" }, titulo("volta", "Revisão"), escada()), v = vencidas(); tela.replaceChildren(cx);
  if (!v.length) { const p = G.revisar.map(r => r.dia).sort()[0]; cx.append(h("p", {}, p ? `Nada para hoje. ${G.revisar.length === 1 ? "Uma pergunta volta" : G.revisar.length + " perguntas voltam"} a partir de ${p.split("-").reverse().slice(0, 2).join("/")}.` : "Quando você errar uma pergunta, ela volta aqui no dia seguinte, depois em 3 e em 7 dias. Lembrar com intervalo fixa melhor do que reler."), h("a", { class: "btn forte", href: "#/" }, "Ir para o mapa")); return; }
  const r = v[0], m = MISSOES.find(x => x.id === r.m), s = h("section", { class: "passo", style: cor(m) }); let errou = false; cx.append(h("p", {}, `${v.length === 1 ? "Uma pergunta" : v.length + " perguntas"} para hoje.`), h("p", { class: "tipo", style: cor(m) }, svg(ICONE[m.id]), m.n), s);
  const a = api(s, { erro() { errou = true; }, gasta() {}, fim() { if (errou) { r.n = 0; r.dia = dia(1); } else { G.revistas++; if (r.n >= 2) G.revisar = G.revisar.filter(x => x !== r); else { r.dia = dia([3, 7][r.n]); r.n++; } } if (!G.dias.includes(dia())) G.dias.push(dia()); premiar().forEach(c => avisa("Conquista: " + c[1])); salvar(); s.append(h("button", { type: "button", class: "btn forte segue", onclick: revisao }, vencidas().length ? "Próxima pergunta" : "Terminar")); } });
  PASSO.quiz(s, m.p[r.i], a); s.append(a.n);
}

/* ---------- glossário e perfil ---------- */
function glossario() {
  const sabe = new Set(MISSOES.filter(m => G.feitas[m.id]).flatMap(m => m.g)), lista = h("dl", { class: "gloss colunas" }), norm = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const de = k => MISSOES.find(m => m.g.includes(k)); let cap = -1; const busca = h("input", { id: "busca", type: "search", autocomplete: "off", placeholder: "Procurar termo", "aria-label": "Procurar termo", oninput: () => pinta(busca.value) });
  const filtros = h("div", { class: "filtros", role: "group", "aria-label": "Filtrar por capítulo" }, CAPITULOS.map((c, i) => h("button", { type: "button", "aria-pressed": "false", style: `--nv:${NIVEIS[c.nivel].c}`, onclick: () => { cap = cap === i ? -1 : i; [...filtros.children].forEach((b, j) => b.setAttribute("aria-pressed", String(j === cap))); pinta(busca.value); } }, svg(ICONE[CAP_ICONE[i]]), c.n)));
  const pinta = q => { const t = Object.keys(GLOSSARIO).filter(k => (cap < 0 || de(k)?.cap === cap) && norm(k + " " + GLOSSARIO[k]).includes(norm(q))).sort((a, b) => a.localeCompare(b, "pt")); lista.replaceChildren(...(t.length ? t.map(k => h("div", { class: sabe.has(k) ? "sabe" : "", style: de(k) ? cor(de(k)) : "" }, h("dt", {}, svg(ICONE[de(k)?.id || "livro"], "ic orig"), k, sabe.has(k) ? svg(ICONE.ok) : null), h("dd", {}, txt("span", GLOSSARIO[k])))) : [h("p", {}, "Nenhum termo encontrado.")])); };
  tela.replaceChildren(h("div", { class: "folha larga" }, titulo("livro", "Glossário"), h("p", {}, `Você já encontrou ${sabe.size} de ${Object.keys(GLOSSARIO).length} termos nas missões.`), busca, filtros, lista)); pinta("");
}
function perfil() {
  const p = patente(), cod = h("textarea", { id: "cod", rows: 3, spellcheck: "false", placeholder: "Cole aqui um código para restaurar" });
  let arma = false;
  const zera = h("button", { type: "button", class: "leve perigo", onclick: () => { if (!arma) { arma = true; zera.textContent = "Clique de novo para apagar tudo"; setTimeout(() => { arma = false; zera.textContent = "Apagar meu progresso"; }, 4000); return; } G = structuredClone(VAZIO); salvar(); perfil(); avisa("Progresso apagado."); } }, "Apagar meu progresso");
  tela.replaceChildren(h("div", { class: "folha larga" }, titulo(PAT_ICONE[p.i], p.n), h("p", {}, p.prox ? `${xp()} XP. Faltam ${p.prox[0] - xp()} para ${p.prox[1]}.` : `${xp()} XP. Você chegou à patente máxima.`), h("ol", { class: "patentes" }, PATENTES.map(([x, n], i) => h("li", { class: i < p.i ? "ok" : i === p.i ? "agora" : "", ...(i === p.i ? { "aria-current": "step" } : {}) }, svg(ICONE[PAT_ICONE[i]]), h("strong", {}, n), h("span", {}, `${x} XP`)))), h("div", { class: "barra grande-b" }, h("i", { style: `width:${p.pct}%` })),
    h("h2", {}, "Níveis"), h("ul", { class: "niveis" }, Object.keys(NIVEIS).map(n => { const ms = MISSOES.filter(m => CAPITULOS[m.cap].nivel === n), f = ms.filter(m => G.feitas[m.id]).length; return h("li", { style: `--nv:${NIVEIS[n].c}` }, selo(n, `${f} de ${ms.length}`), h("span", { class: "icones" }, ms.map(m => h("span", { class: G.feitas[m.id] ? "tem" : "", title: m.n }, svg(ICONE[m.id]))))); })),
    h("dl", { class: "nums" }, [["Missões", `${Object.keys(G.feitas).length} de ${MISSOES.length}`], ["Estrelas", `${Object.values(G.feitas).reduce((t, f) => t + f.e, 0)} de ${MISSOES.length * 3}`], ["Dias seguidos", seguidos()], ["Revisões certas", G.revistas]].map(([a, b]) => h("div", {}, h("dt", {}, a), h("dd", {}, String(b))))),
    h("h2", {}, "Conquistas"), h("ul", { class: "conq" }, CONQUISTAS.map(c => h("li", { class: G.conquistas.includes(c[0]) ? "tem" : "" }, h("span", { class: "medalha", style: `--nv:${Object.values(NIVEIS)[CONQ_ICONE[c[0]][1]].c}` }, svg(ICONE[CONQ_ICONE[c[0]][0]])), h("div", {}, h("strong", {}, c[1]), h("span", {}, c[2]))))),
    h("h2", {}, "Já sabe o básico?"), h("label", { class: "check" }, h("input", { type: "checkbox", id: "livre", ...(G.livre ? { checked: true } : {}), onchange: e => { G.livre = e.target.checked; salvar(); avisa(G.livre ? "Todas as missões estão abertas." : "As missões voltaram a abrir em ordem."); } }), " Abrir todas as missões, em qualquer ordem"),
    h("h2", {}, "Levar meu progresso"), h("p", {}, "Tudo fica salvo só neste navegador. Para continuar em outro aparelho, copie o código daqui e cole lá."), h("div", { class: "linha" }, h("button", { type: "button", class: "btn", onclick: async () => { const c = btoa(JSON.stringify(G)); cod.value = c; try { await navigator.clipboard.writeText(c); avisa("Código copiado."); } catch { cod.select(); avisa("Copie o código da caixa."); } } }, "Copiar meu código")), h("label", { for: "cod", class: "perg" }, "Código"), cod,
    h("div", { class: "linha" }, h("button", { type: "button", class: "btn", onclick: () => { try { const n = valido(JSON.parse(atob(cod.value.trim()))); if (!n) throw 0; G = n; salvar(); perfil(); avisa("Progresso restaurado."); } catch { avisa("Esse código não é válido. Copie de novo, inteiro."); } } }, "Restaurar"), zera)));
}

/* ---------- rotas ---------- */
function rota(inicio) {
  const [, r, a] = location.hash.split("/"); olho?.disconnect(); solta?.(); solta = null; if (tem3d() && r && r !== "missao") Mundo.pagina(r);
  ({ missao: () => missao(a), lista, revisao, glossario, perfil }[r] || mapa)();
  document.querySelectorAll(".topo nav a").forEach(l => l.getAttribute("href") === (r && r !== "missao" && r !== "lista" ? "#/" + r : "#/") ? l.setAttribute("aria-current", "page") : l.removeAttribute("aria-current"));
  document.title = (r === "missao" ? (MISSOES.find(m => m.id === a)?.n || "Mapa") + " | " : "") + "Botosec";
  if (inicio !== true) { if (r || !tem3d()) scrollTo(0, 0); tela.focus({ preventScroll: true }); }
}
/* liga o 3D só com placa de vídeo de verdade; sem ela, o mapa vira lista e tudo continua funcionando */
function liga3d() {
  if (!window.Mundo) return false; const c = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true }); if (!c) return false; const placa = c.getExtension("WEBGL_debug_renderer_info"), nome = placa ? c.getParameter(placa.UNMASKED_RENDERER_WEBGL) : ""; c.getExtension("WEBGL_lose_context")?.loseContext(); if (/swiftshader|llvmpipe|software|basic render/i.test(nome)) return false;
  try { if (!Mundo.iniciar($("#mundo"))) return false; } catch (e) { console.warn("Sem cenário 3D:", e); return false; } document.body.classList.add("com3d"); return true;
}
history.scrollRestoration = "manual"; addEventListener("hashchange", rota); addEventListener("mundo-caiu", () => { document.body.classList.remove("com3d"); rota(); });
placar(); requestAnimationFrame(() => setTimeout(() => { liga3d(); document.body.classList.add("pronto"); rota(true); }, 30));
