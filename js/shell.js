/* Terminal Linux de mentira. Nada aqui toca o computador de quem joga: os
   arquivos são um objeto {caminho: texto} e cada comando é uma função que
   recebe (argumentos, entrada) e devolve texto. Os comandos se encadeiam
   com | como no Linux de verdade. */
class ShellErro extends Error {}

async function sha256(texto) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(texto));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
}

class Shell {
  constructor(o = {}) {
    this.fs = { ...o.fs }; this.user = o.user || "voce"; this.host = o.host || "plantao";
    this.home = o.home || "/home/" + this.user; this.cwd = o.cwd || this.home;
    this.modos = o.modos || {};       // {caminho: "-rwsr-xr-x root"}
    this.negados = o.negados || [];   // prefixos que só o root lê
    this.tipos = o.tipos || {};       // resposta do comando file
    this.hosts = o.hosts || {};       // nmap / ping
    this.dns = o.dns || {}; this.paginas = o.paginas || {}; this.sudo = o.sudo || null;
    this.hist = [];
  }
  get prompt() { const c = this.cwd === this.home ? "~" : this.cwd.replace(this.home + "/", "~/"); return `${this.user}@${this.host}:${c}${this.user === "root" ? "#" : "$"}`; }

  /* ---------- arquivos ---------- */
  abs(p = ".") {
    if (p === "~" || p.startsWith("~/")) p = this.home + p.slice(1);
    const partes = (p.startsWith("/") ? p : this.cwd + "/" + p).split("/"), out = [];
    partes.forEach(x => { if (x === "..") out.pop(); else if (x && x !== ".") out.push(x); });
    return "/" + out.join("/");
  }
  ehPasta(p) { return p === "/" || Object.keys(this.fs).some(f => f.startsWith(p + "/")); }
  nega(p) { return this.user !== "root" && this.negados.some(n => p === n || p.startsWith(n + "/")); }
  filhos(p) {
    const base = p === "/" ? "/" : p + "/";
    return [...new Set(Object.keys(this.fs).filter(f => f.startsWith(base)).map(f => f.slice(base.length).split("/")[0]))].filter(Boolean).sort();
  }
  ler(p, cmd) {
    const a = this.abs(p);
    if (this.nega(a)) throw new ShellErro(`${cmd}: ${p}: Permissão negada`);
    if (a in this.fs) return this.fs[a];
    if (this.ehPasta(a)) throw new ShellErro(`${cmd}: ${p}: É um diretório`);
    throw new ShellErro(`${cmd}: ${p}: Arquivo não encontrado`);
  }
  entrada(arqs, stdin, cmd) {
    if (arqs.length) return arqs.map(a => this.ler(a, cmd)).join("\n");
    if (stdin == null) throw new ShellErro(`${cmd}: diga qual arquivo ler. Exemplo: ${cmd} arquivo.txt`);
    return stdin;
  }

  /* ---------- linha de comando ---------- */
  static partir(linha) {
    const etapas = [[]]; let atual = null, aspas = null;
    const fecha = () => { if (atual !== null) etapas[etapas.length - 1].push(atual); atual = null; };
    for (let i = 0; i < linha.length; i++) {
      const c = linha[i];
      if (aspas) { if (c === aspas) aspas = null; else atual += c; continue; }
      if (c === "'" || c === '"') { aspas = c; atual ??= ""; }
      else if (c === "\\" && i + 1 < linha.length) { atual = (atual ?? "") + linha[++i]; }
      else if (c === "|") { fecha(); etapas.push([]); }
      else if (/\s/.test(c)) fecha();
      else atual = (atual ?? "") + c;
    }
    if (aspas) throw new ShellErro(`bash: faltou fechar as aspas (${aspas})`);
    fecha();
    return etapas.map(e => e.filter(x => x !== "2>/dev/null"));
  }
  async run(linha) {
    linha = linha.trim();
    if (!linha) return { out: "", erro: false };
    this.hist.push(linha);
    try {
      const etapas = Shell.partir(linha);
      if (etapas.some(e => !e.length)) throw new ShellErro("bash: há um | sem comando de um dos lados");
      let io = null;
      for (const [cmd, ...args] of etapas) io = await this.exec(cmd, args, io);
      if (io && io.limpar) return { out: "", limpar: true };
      return { out: String(io ?? "").replace(/\n$/, ""), erro: false };
    } catch (e) { if (e instanceof ShellErro) return { out: e.message, erro: true }; throw e; }
  }
  async exec(cmd, args, stdin) {
    const f = Object.hasOwn(COMANDOS, cmd) && COMANDOS[cmd];
    if (!f) throw new ShellErro(`${cmd}: comando não encontrado. Digite help para ver os disponíveis.`);
    return f.fn(this, args, stdin);
  }
}

const linhas = t => t === "" ? [] : t.replace(/\n$/, "").split("\n");
/* separa -abc em letras; o resto são argumentos comuns */
function opcoes(args, comValor = "") {
  const op = {}, resto = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (/^-[a-zA-Z]/.test(a)) for (let j = 1; j < a.length; j++) {
      if (comValor.includes(a[j])) { op[a[j]] = a.slice(j + 1) || args[++i]; break; }
      op[a[j]] = true;
    }
    else resto.push(a);
  }
  return { op, resto };
}
const regex = (p, i) => { try { return new RegExp(p, i ? "i" : ""); } catch { return new RegExp(p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), i ? "i" : ""); } };
const doNmap = n => ({ 21: "ftp", 22: "ssh", 23: "telnet", 80: "http", 443: "https", 3306: "mysql", 3389: "ms-wbt-server", 8080: "http-proxy" }[n] || "unknown");

const COMANDOS = {
  help: { d: "mostra esta lista", fn: () => Object.entries(COMANDOS).map(([k, v]) => k.padEnd(11) + v.d).join("\n") },
  pwd: { d: "mostra em que pasta você está", fn: s => s.cwd },
  ls: { d: "lista arquivos (-a mostra os ocultos, -l os detalhes)", fn: (s, a) => {
    const { op, resto } = opcoes(a), p = s.abs(resto[0] || ".");
    if (s.nega(p)) throw new ShellErro(`ls: ${resto[0]}: Permissão negada`);
    let itens;
    if (p in s.fs) itens = [[resto[0], p]];
    else if (s.ehPasta(p)) itens = s.filhos(p).filter(n => op.a || !n.startsWith(".")).map(n => [n, (p === "/" ? "" : p) + "/" + n]);
    else throw new ShellErro(`ls: ${resto[0]}: Arquivo não encontrado`);
    if (!op.l) return itens.map(([n, c]) => n + (s.ehPasta(c) ? "/" : "")).join("  ");
    return itens.map(([n, c]) => { const d = s.ehPasta(c), [m, dono] = (s.modos[c] || (d ? "drwxr-xr-x " : "-rw-r--r-- ") + (s.negados.includes(c) ? "root" : s.user)).split(" "); return `${m} ${dono.padEnd(8)} ${String(d ? 4096 : s.fs[c].length).padStart(6)} ${n}${d ? "/" : ""}`; }).join("\n");
  } },
  cd: { d: "entra numa pasta (cd .. volta uma)", fn: (s, a) => {
    const p = s.abs(a[0] || "~");
    if (s.nega(p)) throw new ShellErro(`cd: ${a[0]}: Permissão negada`);
    if (p in s.fs) throw new ShellErro(`cd: ${a[0]}: Não é um diretório. Para ler um arquivo, use cat.`);
    if (!s.ehPasta(p) && p !== s.home) throw new ShellErro(`cd: ${a[0]}: Pasta não encontrada`);
    s.cwd = p; return "";
  } },
  cat: { d: "mostra o conteúdo de um arquivo", fn: (s, a, i) => s.entrada(a, i, "cat") },
  grep: { d: "filtra linhas que contêm um texto (-i, -v, -c, -n)", fn: (s, a, i) => {
    const { op, resto } = opcoes(a);
    if (!resto.length) throw new ShellErro("grep: diga o que procurar. Exemplo: grep Failed auth.log");
    const re = regex(resto[0], op.i), ls = linhas(s.entrada(resto.slice(1), i, "grep")).map((l, n) => [l, n + 1]).filter(([l]) => re.test(l) !== !!op.v);
    return op.c ? String(ls.length) : ls.map(([l, n]) => op.n ? n + ":" + l : l).join("\n");
  } },
  wc: { d: "conta linhas (-l)", fn: (s, a, i) => { const { op, resto } = opcoes(a), t = s.entrada(resto, i, "wc"), n = linhas(t).length; return op.l ? String(n) : `${n} ${t.split(/\s+/).filter(Boolean).length} ${t.length}`; } },
  sort: { d: "ordena linhas (-n números, -r do maior pro menor)", fn: (s, a, i) => { const { op, resto } = opcoes(a), l = linhas(s.entrada(resto, i, "sort")); l.sort((x, y) => op.n ? (parseFloat(x) || 0) - (parseFloat(y) || 0) : x < y ? -1 : x > y ? 1 : 0); return (op.r ? l.reverse() : l).join("\n"); } },
  uniq: { d: "junta linhas repetidas seguidas (-c conta)", fn: (s, a, i) => { const { op, resto } = opcoes(a), g = []; linhas(s.entrada(resto, i, "uniq")).forEach(l => g.length && g[g.length - 1][1] === l ? g[g.length - 1][0]++ : g.push([1, l])); return g.map(([n, l]) => op.c ? String(n).padStart(7) + " " + l : l).join("\n"); } },
  head: { d: "mostra o começo (-n 5)", fn: (s, a, i) => { const { op, resto } = opcoes(a, "n"); return linhas(s.entrada(resto, i, "head")).slice(0, +op.n || 10).join("\n"); } },
  tail: { d: "mostra o fim (-n 5)", fn: (s, a, i) => { const { op, resto } = opcoes(a, "n"); return linhas(s.entrada(resto, i, "tail")).slice(-(+op.n || 10)).join("\n"); } },
  awk: { d: "recorta colunas: awk '{print $1}' ($NF é a última)", fn: (s, a, i) => {
    const m = (a[0] || "").match(/^\{\s*print\s+((?:\$(?:NF|\d+)[\s,]*)+)\}$/);
    if (!m) throw new ShellErro("awk: aqui só funciona no formato awk '{print $1}'");
    const cols = m[1].match(/\$(NF|\d+)/g).map(c => c.slice(1));
    return linhas(s.entrada(a.slice(1), i, "awk")).map(l => { const p = l.trim().split(/\s+/); return cols.map(c => c === "NF" ? p[p.length - 1] : c === "0" ? l : p[c - 1] ?? "").join(" "); }).join("\n");
  } },
  echo: { d: "repete um texto", fn: (s, a) => a.join(" ") },
  find: { d: "procura arquivos: find / -name '*.txt'", fn: (s, a) => {
    const ini = a[0] && !a[0].startsWith("-") ? s.abs(a[0]) : s.cwd, nome = a[a.indexOf("-name") + 1], perm = a.includes("-perm") && a[a.indexOf("-perm") + 1];
    let r = Object.keys(s.fs).filter(f => (ini === "/" || f === ini || f.startsWith(ini + "/")) && !s.nega(f));
    if (a.includes("-name")) { const re = new RegExp("^" + (nome || "").replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".") + "$"); r = r.filter(f => re.test(f.split("/").pop())); }
    if (perm) r = r.filter(f => /^...s/.test(s.modos[f] || ""));
    return r.sort().join("\n");
  } },
  file: { d: "diz o que um arquivo é de verdade", fn: (s, a) => { if (!a[0]) throw new ShellErro("file: diga qual arquivo"); s.ler(a[0], "file"); return `${a[0]}: ${s.tipos[s.abs(a[0])] || "texto UTF-8"}`; } },
  strings: { d: "tira os textos legíveis de um programa", fn: (s, a, i) => (s.entrada(a, i, "strings").match(/[\x20-\x7e]{4,}/g) || []).join("\n") },
  sha256sum: { d: "calcula a impressão digital de um arquivo", fn: async (s, a, i) => { const t = s.entrada(a, i, "sha256sum"); return `${await sha256(t)}  ${a[0] || "-"}`; } },
  base64: { d: "codifica em base64 (-d decodifica)", fn: (s, a, i) => {
    const { op, resto } = opcoes(a), t = s.entrada(resto, i, "base64");
    if (!op.d) return btoa(String.fromCharCode(...new TextEncoder().encode(t)));
    try { return new TextDecoder().decode(Uint8Array.from(atob(t.trim()), c => c.charCodeAt(0))); } catch { throw new ShellErro("base64: entrada inválida"); }
  } },
  whoami: { d: "mostra qual usuário você é", fn: s => s.user },
  id: { d: "mostra seu usuário e seus grupos", fn: s => s.user === "root" ? "uid=0(root) gid=0(root) groups=0(root)" : `uid=1001(${s.user}) gid=1001(${s.user}) groups=1001(${s.user})` },
  ping: { d: "testa se uma máquina responde", fn: (s, a) => { const alvo = a.filter(x => !x.startsWith("-") && !/^\d+$/.test(x))[0]; if (!alvo) throw new ShellErro("ping: diga o endereço"); const ip = s.dns[alvo]?.A || (s.hosts[alvo] && alvo); if (!ip) throw new ShellErro(`ping: ${alvo}: nome desconhecido`); return [1, 2, 3].map(n => `64 bytes de ${ip}: icmp_seq=${n} ttl=57 tempo=${(11 + n * 1.3).toFixed(1)} ms`).join("\n") + "\n3 pacotes enviados, 3 recebidos, 0% de perda"; } },
  dig: { d: "pergunta ao DNS (dig site.exemplo, dig TXT site.exemplo)", fn: (s, a) => { const tipo = a.map(x => x.toUpperCase()).find(x => ["A", "MX", "TXT", "NS"].includes(x)) || "A", nome = a.find(x => !["A", "MX", "TXT", "NS"].includes(x.toUpperCase()) && !x.startsWith("+")); if (!nome) throw new ShellErro("dig: diga o domínio"); const z = s.dns[nome.toLowerCase()]; if (!z) return `;; status: NXDOMAIN (o domínio ${nome} não existe)`; return z[tipo] ? `${nome}.  300  IN  ${tipo}  ${z[tipo]}` : `;; ${nome} não tem registro ${tipo}`; } },
  whois: { d: "mostra o registro de um domínio", fn: (s, a) => s.dns[(a[0] || "").toLowerCase()]?.whois || `Nenhum registro para ${a[0] || "(vazio)"}` },
  nmap: { d: "descobre portas abertas (-sV mostra versões)", fn: (s, a) => {
    const alvo = a.find(x => !x.startsWith("-")), ver = a.includes("-sV") || a.includes("-A"); if (!alvo) throw new ShellErro("nmap: diga o alvo");
    const h = s.hosts[alvo] || s.hosts[s.dns[alvo]?.A];
    if (!h) throw new ShellErro(`nmap: ${alvo} está fora do escopo autorizado. Varrer sistema dos outros sem permissão pode ser crime.`);
    return `Relatório do Nmap para ${alvo}\nPORTA     ESTADO  SERVIÇO${ver ? "        VERSÃO" : ""}\n` + Object.entries(h).map(([p, v]) => `${(p + "/tcp").padEnd(9)} aberta  ${ver ? doNmap(p).padEnd(14) + " " + v : doNmap(p)}`).join("\n");
  } },
  curl: { d: "baixa uma página", fn: (s, a) => { const u = (a.find(x => !x.startsWith("-")) || "").replace(/^https?:\/\//, "").replace(/\/$/, ""); if (!u) throw new ShellErro("curl: diga o endereço"); if (Object.hasOwn(s.paginas, u)) return s.paginas[u]; const site = u.split("/")[0]; if (!Object.keys(s.paginas).some(p => p.split("/")[0] === site)) throw new ShellErro(`curl: não foi possível resolver ${site}`); return "404 Página não encontrada"; } },
  sudo: { d: "executa um comando como administrador", fn: async (s, a) => {
    if (!s.sudo) throw new ShellErro(`${s.user} não pode usar sudo nesta máquina. Este incidente será registrado.`);
    if (a[0] === "-l") return `O usuário ${s.user} pode executar em ${s.host}:\n    (root) NOPASSWD: /usr/bin/${s.sudo}`;
    if ((a[0] || "").split("/").pop() !== s.sudo) throw new ShellErro(`sudo: ${s.user} só tem permissão para /usr/bin/${s.sudo}`);
    const i = a.indexOf("-exec");
    if (s.sudo === "find" && i > 0 && /(^|\/)(ba)?sh$/.test(a[i + 1] || "")) { s.user = "root"; return "Você abriu um shell como root."; }
    const era = s.user; s.user = "root"; try { return await s.exec(s.sudo, a.slice(1), null); } finally { s.user = era; }
  } },
  history: { d: "mostra os comandos que você já usou", fn: s => s.hist.map((h, i) => `${String(i + 1).padStart(4)}  ${h}`).join("\n") },
  clear: { d: "limpa a tela", fn: () => ({ limpar: true }) }
};
if (typeof module !== "undefined") module.exports = { Shell, COMANDOS, sha256 };
