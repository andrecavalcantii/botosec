// Resolve todos os terminais com a resposta de cada objetivo e confere o conteúdo.  node tests/conteudo.js
const { Shell } = require("../js/shell.js"), { MISSOES, GLOSSARIO, PESSOAS } = require("../js/missoes.js");
let falhas = 0; const no = m => { falhas++; console.log("FALHA", m); };
(async () => {
  for (const m of MISSOES) {
    m.g.forEach(g => GLOSSARIO[g] || no(`${m.id}: "${g}" fora do glossário`));
    for (const [i, p] of m.p.entries()) {
      if (p.t === "fala" && !PESSOAS[p.q]) no(`${m.id}/${i}: personagem`);
      if (p.t === "quiz" && (!p.o[p.c] || p.o.some(o => !o[1]))) no(`${m.id}/${i}: quiz sem explicação`);
      if (p.t === "resp" && !p.ok.test(p.r)) no(`${m.id}/${i}: resposta não passa`);
      if (p.t === "term") { const sh = new Shell(p.sh); for (const a of p.alvos) { const r = await sh.run(a.cmd); if (!a.ok({ l: a.cmd, ...r, sh })) no(`${m.id}: "${a.cmd}" não cumpre "${a.x}" -> ${r.out}`); }
        const v = new Shell(p.sh); for (const [k, a] of p.alvos.entries()) { const r = await v.run("help"); if (a.ok({ l: "help", ...r, sh: v })) no(`${m.id}: objetivo ${k} cumprido por help`); } }
    }
  }
  console.log(MISSOES.length, "missões,", MISSOES.reduce((t, m) => t + m.p.length, 0), "passos,", MISSOES.flatMap(m => m.p).flatMap(p => p.alvos || []).length, "objetivos de terminal,", falhas, "falhas"); process.exit(falhas ? 1 : 0);
})();
