/* Laboratórios visuais. Cada um recebe (caixa, dados, api) e chama:
   api.erro()  quando a pessoa erra (custa estrela)
   api.nota(texto, bom)  para explicar o que acabou de acontecer
   api.fim()   quando o objetivo foi cumprido */
const h = (tag, p = {}, ...f) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(p)) k === "class" ? e.className = v : k.startsWith("on") ? e[k] = v : v === true ? e.setAttribute(k, "") : v !== false && v != null && e.setAttribute(k, v); e.append(...f.flat().filter(x => x != null)); return e; };
/* marcação mínima dos textos do curso: `código` e **negrito** */
const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const rico = s => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
const txt = (tag, s, cls) => { const e = h(tag, cls ? { class: cls } : {}); e.innerHTML = rico(s); return e; };
const metas = lista => {
  const itens = lista.map(x => txt("li", x)), ul = h("ul", { class: "metas" }, itens), ok = lista.map(() => false);
  return { el: ul, marca(i, v = true) { ok[i] = v; itens[i].classList.toggle("ok", v); return ok.every(Boolean); }, ok };
};

/* ---------- mini SQL: avalia o WHERE de verdade, então qualquer injeção
   que funcionaria no banco funciona aqui, não só a da resposta ---------- */
function sqlWhere(sql, linha) {
  const t = []; const re = /\s*(--.*|#.*|'(?:[^']|'')*'|'|[A-Za-z_]\w*|\d+|<>|!=|[=();<>])/gy; let m, fim = 0;
  while (re.lastIndex < sql.length && (m = re.exec(sql))) { fim = re.lastIndex; if (/^(--|#)/.test(m[1])) { fim = sql.length; break; } if (m[1] === "'") throw new Error("aspas sem fechar"); t.push(m[1]); }
  if (sql.slice(fim).trim()) throw new Error("caractere inesperado");
  let i = 0; const kw = k => (t[i] || "").toUpperCase() === k && ++i;
  const valor = () => { const x = t[i++]; if (x == null || /^(and|or|[=()<>;])$/i.test(x)) throw new Error("faltou um valor perto de " + (x || "o fim")); if (x[0] === "'") return x.slice(1, -1).replace(/''/g, "'"); if (/^\d/.test(x)) return x; if (/^true$/i.test(x)) return "1"; if (!(x in linha)) throw new Error("coluna desconhecida: " + x); return linha[x]; };
  const comp = () => { if (t[i] === "(") { i++; const v = ou(); if (t[i++] !== ")") throw new Error("faltou )"); return v; } if (kw("NOT")) return !comp(); const a = valor(), o = t[i]; if (!/^(=|<>|!=|<|>)$/.test(o || "")) return a !== "0" && a !== "" && /^\d+$/.test(a); i++; const b = valor(); return o === "=" ? a === b : o === "<" ? +a < +b : o === ">" ? +a > +b : a !== b; };
  const e = () => { let v = comp(); while (kw("AND")) { const w = comp(); v = v && w; } return v; };
  const ou = () => { let v = e(); while (kw("OR")) { const w = e(); v = v || w; } return v; };
  const v = ou(); if (t[i] === ";") i++; if (i < t.length) throw new Error("não entendi: " + t[i]); return v;
}

const COMUNS = ["123456", "senha", "senha123", "brasil", "flamengo", "corinthians", "password", "qwerty", "admin", "amor", "deus", "jesus", "manaus", "abc123", "mudar"];

const LABS = {
  /* clique nas partes suspeitas do e-mail */
  email(cx, d, api) {
    const total = d.corpo.flat().concat(d.de).filter(x => x.ruim).length; let achou = 0;
    const cont = h("p", { class: "conta", "aria-live": "polite" }), pinta = () => cont.textContent = `${achou} de ${total} sinais encontrados`;
    const parte = x => typeof x === "string" ? x : h("button", { type: "button", class: "pista", onclick: e => {
      const b = e.currentTarget; if (b.dataset.v) return api.nota(x.exp, x.ruim); b.dataset.v = 1; b.classList.add(x.ruim ? "ruim" : "bom");
      if (x.ruim) { achou++; pinta(); } else api.erro(); api.nota((x.ruim ? "" : "Isso é normal. ") + x.exp, x.ruim); if (achou === total) api.fim();
    } }, x.txt);
    cx.append(h("div", { class: "email" }, h("dl", {}, h("dt", {}, "De"), h("dd", {}, d.de.map(parte)), h("dt", {}, "Para"), h("dd", {}, d.para), h("dt", {}, "Assunto"), h("dd", {}, d.assunto)), h("div", { class: "corpo" }, d.corpo.map(p => h("p", {}, p.map(parte))))), cont); pinta();
  },

  /* força da senha, com quem ela pertence */
  senha(cx, d, api) {
    const m = metas(["Ter pelo menos 14 caracteres", "Não usar nada do crachá da Socorro", "Não conter senhas famosas nem sequências", "Levar mais de 100 anos para quebrar"]);
    const tempo = h("output", { class: "grande" }, "instantâneo"), inp = h("input", { id: "senha", type: "text", autocomplete: "off", spellcheck: "false", maxlength: 60, placeholder: "Invente uma senha" });
    const lim = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/4|@/g, "a").replace(/3/g, "e").replace(/1|!/g, "i").replace(/0/g, "o").replace(/\$|5/g, "s");
    const seq = s => /(.)\1\1/.test(s) || [...s].some((c, i) => i > 2 && [1, 2, 3].every(k => s.charCodeAt(i - k + 1) - s.charCodeAt(i - k) === 1));
    inp.oninput = () => {
      const s = inp.value, l = lim(s), pes = d.pessoal.some(p => l.includes(lim(p)) || s.includes(p)), com = COMUNS.some(c => l.includes(lim(c)) || s.toLowerCase().includes(c)) || seq(s);
      const base = (/[a-zà-ú]/.test(s) ? 26 : 0) + (/[A-Z]/.test(s) ? 26 : 0) + (/\d/.test(s) ? 10 : 0) + (/[^a-zA-Z0-9à-ú]/.test(s) ? 20 : 0);
      const efetivo = new Set(s).size < 5 ? new Set(s).size : s.length, seg = pes || com ? Math.min(3600, s.length * 9) : Math.pow(base, efetivo) / 2e10, anos = seg / 31557600;
      tempo.textContent = !s ? "instantâneo" : anos > 1e9 ? "mais que a idade da Terra" : anos >= 1 ? Math.round(anos).toLocaleString("pt-BR") + (Math.round(anos) === 1 ? " ano" : " anos") : seg > 86400 ? Math.round(seg / 86400) + " dias" : seg > 3600 ? Math.round(seg / 3600) + " horas" : seg > 60 ? Math.round(seg / 60) + " minutos" : "segundos";
      m.marca(0, s.length >= 14); m.marca(1, !!s && !pes); m.marca(2, !!s && !com); if (m.marca(3, anos > 100)) api.fim();
    };
    cx.append(h("div", { class: "duas" }, h("div", { class: "cracha" }, h("strong", {}, "Socorro Lima"), h("span", {}, "Recepção"), d.cracha.map(x => h("span", {}, x))), h("div", {}, h("label", { for: "senha" }, "Senha nova da Socorro"), inp, h("p", { class: "leg" }, "Não use uma senha sua. Nada do que você digita sai desta página."), h("p", {}, "Tempo estimado para quebrar"), tempo)), m.el);
  },

  /* cifra de César */
  cesar(cx, d, api) {
    const roda = (s, n) => s.replace(/[a-z]/gi, c => { const b = c < "a" ? 65 : 97; return String.fromCharCode((c.charCodeAt(0) - b - n + 26) % 26 + b); });
    const out = h("p", { class: "decifra", "aria-live": "polite" }), n = h("output", {}, "0"), abc = h("p", { class: "abc" });
    const r = h("input", { id: "giro", type: "range", min: 0, max: 25, value: 0, oninput: () => pinta() }), pinta = () => { n.textContent = r.value; out.textContent = roda(d.texto, +r.value); abc.textContent = `A vira ${roda("A", +r.value)}, B vira ${roda("B", +r.value)}, C vira ${roda("C", +r.value)}`; };
    cx.append(h("p", { class: "leg" }, "Bilhete original"), h("p", { class: "cifra" }, d.texto), h("label", { for: "giro" }, "Voltar cada letra ", n, " posições"), r, abc, out, h("button", { type: "button", class: "btn", onclick: () => +r.value === d.chave ? (api.nota(`Chave ${d.chave}. A tarefa das três da manhã... guarde essa frase.`, true), api.fim()) : (api.erro(), api.nota("Ainda não dá para ler. Procure um giro em que as palavras curtas façam sentido.", false)) }, "Consegui ler"));
    pinta();
  },

  /* regras de firewall */
  firewall(cx, d, api) {
    const est = d.portas.map(() => true);
    const lin = d.portas.map((p, i) => { const b = h("button", { type: "button", role: "switch", "aria-checked": "true", "aria-label": `Porta ${p.n} liberada para a internet`, class: "chave", onclick: () => { est[i] = !est[i]; b.setAttribute("aria-checked", est[i]); } }); return h("li", {}, h("strong", {}, String(p.n)), h("span", {}, p.x), b); });
    cx.append(h("p", { class: "leg" }, "Ligado: qualquer pessoa na internet acessa. Desligado: só a rede interna."), h("ul", { class: "portas" }, lin), h("button", { type: "button", class: "btn", onclick: () => { const i = d.portas.findIndex((p, k) => p.abre !== est[k]); if (i < 0) { api.nota("Regras aplicadas. O público vê o site, e o resto só atende a rede interna.", true); return api.fim(); } api.erro(); api.nota(`Olhe de novo a porta **${d.portas[i].n}**. ${d.portas[i].exp}`, false); } }, "Aplicar regras"));
  },

  /* vazamento de hashes, com e sem sal */
  hash(cx, d, api) {
    const m = metas(["Digite algo e veja o hash mudar inteiro", "Rode o ataque de dicionário na tabela vazada", "Ligue o sal, troque os hashes e ataque de novo com a mesma lista pronta"]);
    const out = h("code", { class: "hash" }), inp = h("input", { id: "hx", autocomplete: "off", placeholder: "Digite qualquer texto", oninput: async () => { out.textContent = await sha256(inp.value); if (inp.value.length > 2 && m.marca(0)) api.fim(); } });
    const sal = h("input", { type: "checkbox", id: "sal", onchange: () => monta() }), corpo = h("tbody"); let regs = [], vez = 0;
    const monta = async () => { const minha = ++vez, r = await Promise.all(d.usuarios.map(async ([u, s], i) => { const salt = sal.checked ? "x9" + "kfqtz"[i] + "7" + "mbwpr"[i] : ""; return { u, salt, hs: await sha256(salt + s) }; })); if (minha !== vez) return; regs = r; corpo.replaceChildren(...regs.map(r => h("tr", {}, h("td", {}, r.u), h("td", {}, h("code", {}, r.hs.slice(0, 8) + "…")), h("td", { class: "res" }, "?")))); };
    const atacar = async () => { const lista = new Map(await Promise.all(d.lista.map(async p => [await sha256(p), p]))); let n = 0; [...corpo.rows].forEach((tr, i) => { const p = lista.get(regs[i].hs); if (p) n++; tr.cells[2].textContent = p || "não quebrou"; tr.cells[2].className = "res " + (p ? "ruim" : "bom"); });
      api.nota(n ? `${n} de ${regs.length} senhas descobertas num instante. O atacante não desfez o hash: ele calculou antes o hash de milhares de senhas comuns e comparou.` : "Nenhuma. O sal é um texto aleatório diferente para cada pessoa, somado à senha antes do hash. A lista pronta do atacante deixou de servir.", !n);
      if (m.marca(sal.checked ? 2 : 1)) api.fim(); };
    cx.append(h("label", { for: "hx" }, "Máquina de hash (SHA-256)"), inp, out, h("table", {}, h("thead", {}, h("tr", {}, ["Conta", "Hash", "Senha"].map(x => h("th", {}, x)))), corpo), h("div", { class: "linha" }, h("label", { class: "check" }, sal, " Usar sal"), h("button", { type: "button", class: "btn", id: "atacar", onclick: atacar }, "Atacar com dicionário")), m.el); monta();
    sha256("").then(x => out.textContent = x);
  },

  /* injeção de SQL */
  sqli(cx, d, api) {
    const m = metas(["Tente entrar com uma senha qualquer", "Coloque uma aspa simples `'` no e-mail e veja o erro", "Entre sem saber a senha", "Ligue a consulta parametrizada e repita o ataque"]);
    const q = h("pre", { class: "sql" }), res = h("p", { class: "tela", "aria-live": "polite" }, "Portal do fornecedor"), e = h("input", { id: "sqle", autocomplete: "off", spellcheck: "false" }), s = h("input", { id: "sqls", autocomplete: "off", spellcheck: "false" }), par = h("input", { type: "checkbox", id: "par", onchange: () => pinta() });
    const pinta = () => { q.replaceChildren(...(par.checked ? ["SELECT * FROM usuarios\nWHERE email = ? AND senha = ?\n\nvalores: ", h("mark", {}, JSON.stringify(e.value)), ", ", h("mark", {}, JSON.stringify(s.value))] : ["SELECT * FROM usuarios\nWHERE email = '", h("mark", {}, e.value), "' AND senha = '", h("mark", {}, s.value), "'"])); };
    e.oninput = s.oninput = pinta;
    const f = h("form", { class: "login", onsubmit: ev => { ev.preventDefault(); let u, err; const ataque = /'/.test(e.value + s.value);
      try { u = d.usuarios.find(l => par.checked ? l.email === e.value && l.senha === s.value : sqlWhere(`email = '${e.value}' AND senha = '${s.value}'`, l)); } catch (x) { err = x.message; }
      res.textContent = err ? "Erro no banco de dados: " + err : u ? `Bem-vindo, ${u.nome}!` : "E-mail ou senha incorretos."; res.className = "tela " + (err ? "ruim" : u ? "bom" : "");
      let fim = false; if (!u && !err && !ataque) fim = m.marca(0); if (err) { fim = m.marca(1); api.nota("A aspa que você digitou **fechou o texto** antes da hora e o banco se perdeu. Isso prova que o site cola o que você digita direto no comando.", true); }
      if (u && !par.checked) { fim = m.marca(2); api.nota("Você entrou. Releia a consulta: o que você digitou deixou de ser dado e virou parte do comando.", true); }
      if (par.checked && ataque && !u) { fim = m.marca(3); api.nota("Agora o banco recebe o comando e os valores separados. Sua aspa é só uma letra de um e-mail esquisito.", true); } if (fim) api.fim(); } },
      h("label", { for: "sqle" }, "E-mail"), e, h("label", { for: "sqls" }, "Senha"), s, h("button", { class: "btn" }, "Entrar"), h("label", { class: "check" }, par, " Consulta parametrizada"));
    cx.append(h("div", { class: "duas" }, h("div", {}, res, f), h("div", {}, h("p", { class: "leg" }, "O que chega ao banco de dados"), q)), m.el); pinta();
  },

  /* XSS num mural. O código postado nunca é executado: o laboratório só
     reconhece o que rodaria e conta o que teria acontecido. */
  xss(cx, d, api) {
    const m = metas(["Publique um recado comum", "Publique `<b>oi</b>` e veja o que o mural faz", "Publique um `<script>` ou um `<img onerror=...>`", "Ligue o escape e publique o código de novo"]);
    const mural = h("ul", { class: "mural" }, d.recados.map(([a, t]) => h("li", {}, h("strong", {}, a), " ", t))), t = h("input", { id: "xs", autocomplete: "off", spellcheck: "false", placeholder: "Escreva um recado" }), ec = h("input", { type: "checkbox", id: "esc" });
    const f = h("form", { class: "linha", onsubmit: ev => { ev.preventDefault(); const v = t.value.trim(); if (!v) return; const roda = /<script[\s>]/i.test(v) || /<\w+[^>]*\son\w+\s*=/i.test(v), tag = /<\/?[a-z][^>]*>/i.test(v), li = h("li", {}, h("strong", {}, "Você"), " "); let fim = false;
      if (ec.checked) { li.append(v); if (roda) { fim = m.marca(3); api.nota("O mural trocou `<` por `&lt;`. O navegador mostra o código como texto e não executa nada.", true); } }
      else if (roda) { li.append(h("span", { class: "ruim" }, "código executado no navegador de quem abriu o mural")); fim = m.marca(2); api.nota("Num site real, esse código rodaria no navegador de **cada pessoa** que abrisse o mural, e poderia usar a sessão dela. Aqui a execução é só simulada.", true); }
      else { const b = v.match(/^(.*?)<(b|i|u|h1)>(.*?)<\/\2>(.*)$/i); if (b) { li.append(b[1], h(b[2].toLowerCase(), {}, b[3]), b[4]); fim = m.marca(1); api.nota("As letras mudaram e as marcas `<b>` sumiram. O mural tratou seu texto como **código HTML**.", true); } else { li.append(tag ? v.replace(/<[^>]*>/g, "") : v); if (!tag) fim = m.marca(0); } }
      mural.append(li); mural.scrollTop = 1e6; t.value = ""; if (fim) api.fim(); } }, t, h("button", { class: "btn" }, "Publicar"));
    cx.append(mural, f, h("label", { class: "check" }, ec, " Escapar o texto antes de mostrar"), m.el);
  },

  /* marcar os eventos suspeitos */
  triagem(cx, d, api) {
    const sel = new Set(), li = d.eventos.map((e, i) => h("li", {}, h("button", { type: "button", "aria-pressed": "false", onclick: ev => { sel.has(i) ? sel.delete(i) : sel.add(i); ev.currentTarget.setAttribute("aria-pressed", sel.has(i)); } }, h("time", {}, e.h), h("span", {}, e.x))));
    cx.append(h("ul", { class: "eventos" }, li), h("button", { type: "button", class: "btn", onclick: () => {
      const falso = [...sel].find(i => !d.eventos[i].ruim), falta = d.eventos.findIndex((e, i) => e.ruim && !sel.has(i));
      if (falso == null && falta < 0) { api.nota("Análise certa. Juntos, esses eventos contam uma história: um programa escondido acordou, chamou o servidor do Boto, leu os clientes e mandou tudo para fora.", true); return api.fim(); } api.erro();
      api.nota(falso != null ? `O evento das **${d.eventos[falso].h}** tem explicação: ${d.eventos[falso].exp}` : `Ainda falta coisa. Dica: ${d.eventos[falta].exp}`, false);
    } }, "Enviar análise"));
  },

  /* tocar nos passos na ordem certa */
  ordem(cx, d, api) {
    const certos = h("ol", { class: "feitos" }); let n = 0; const mix = d.itens.map((x, i) => ({ x, i })).sort((a, b) => (a.i * 7 + 3) % d.itens.length - (b.i * 7 + 3) % d.itens.length);
    const bs = mix.map(({ x, i }) => h("button", { type: "button", class: "op", "data-i": i, onclick: e => { if (i !== n) { api.erro(); return api.nota(d.erros?.[i] || "Ainda não. O que precisa acontecer antes disso?", false); } n++; certos.append(txt("li", x[0])); e.currentTarget.remove(); api.nota(x[1], true); if (n === d.itens.length) api.fim(); } }, x[0]));
    cx.append(h("p", { class: "leg" }, "Toque no que vem primeiro, depois no próximo."), certos, h("div", { class: "ops" }, bs));
  }
};
if (typeof module !== "undefined") module.exports = { sqlWhere };
