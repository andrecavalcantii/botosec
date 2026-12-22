// Joga as 14 missões do começo ao fim num navegador.  node tests/jogar.js [pasta das capturas]
const { chromium } = require(process.env.PLAYWRIGHT || "playwright"), { MISSOES } = require("../js/missoes.js"), http = require("http"), fs = require("fs"), path = require("path");
const RAIZ = path.join(__dirname, ".."), FOTOS = process.argv[2], T = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" };
const srv = http.createServer((q, r) => { const f = path.join(RAIZ, q.url.split("?")[0] === "/" ? "index.html" : path.normalize(q.url.split("?")[0])); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { "content-type": T[path.extname(f)] || "text/plain" }); r.end(d); }); }).listen(0, "127.0.0.1");
const LABS = {
  email: async s => { for (const b of await s.locator(".pista").all()) if (/hífen|<rh@|Prezado|2 horas|CPF|http/.test(await b.textContent())) await b.click(); },
  senha: s => s.locator("#senha").fill("canoa-trovao-lapis-girassol"), cesar: async s => { await s.locator("#giro").fill("7"); await s.getByText("Consegui ler").click(); },
  firewall: async s => { for (const n of [22, 23, 3306]) await s.locator(`[aria-label^="Porta ${n} "]`).click(); await s.getByText("Aplicar regras").click(); },
  hash: async s => { await s.locator("#hx").fill("oi boto"); await s.locator("#atacar").click(); await s.getByText("senhas descobertas").waitFor(); await s.locator("#sal").check(); await s.page().waitForTimeout(150); await s.locator("#atacar").click(); },
  sqli: async s => { const vai = async e => { await s.locator("#sqle").fill(e); await s.locator("#sqls").fill("x"); await s.locator(".login .btn").click(); }; await vai("carlos@tefe.example"); await vai("'"); await vai("' OR 1=1 -- "); await s.locator("#par").check(); await vai("' OR 1=1 -- "); },
  xss: async s => { const p = async t => { await s.locator("#xs").fill(t); await s.getByText("Publicar", { exact: true }).click(); }; await p("bom dia"); await p("<b>oi</b>"); await p("<script>alert(1)</script>"); await s.locator("#esc").check(); await p("<script>alert(1)</script>"); },
  triagem: async s => { for (const h of ["03:00", "03:02", "03:07", "03:09"]) await s.locator(`.eventos button:has-text("${h}")`).click(); await s.getByText("Enviar análise").click(); },
  ordem: async s => { for (let i = 0; i < 5; i++) await s.locator(`[data-i="${i}"]`).click(); }
};
(async () => {
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), erros = [];
  const p = await b.newPage({ viewport: { width: 1280, height: 860 }, reducedMotion: "reduce" }); p.setDefaultTimeout(4000); p.on("pageerror", e => erros.push(e.stack)); p.on("dialog", d => { erros.push("alert abriu: o XSS rodou de verdade"); d.dismiss(); });
  const foto = n => FOTOS && p.screenshot({ path: path.join(FOTOS, n + ".png") }), url = `http://127.0.0.1:${srv.address().port}/`;
  await p.goto(url); await p.waitForSelector(".pronto"); await p.waitForTimeout(300); await foto("mapa0");
  try {
    for (const m of MISSOES) {
      await p.goto(url + "#/missao/" + m.id); await p.waitForSelector(".missao h1");
      for (const [i, x] of m.p.entries()) {
        const s = p.locator(".passo").nth(i); await s.waitFor();
        if (x.t === "quiz") { if (m.id === "email" && i === 3) { await s.locator('[data-i="1"]').click(); await foto("quiz"); } await s.locator(`[data-i="${x.c}"]`).click(); }
        if (x.t === "resp") { await s.locator("input").fill(x.r); await s.getByText("Responder", { exact: true }).click(); }
        if (x.t === "lab") { await LABS[x.l](s); await foto("lab-" + x.l); }
        if (x.t === "term") { for (const a of x.alvos) { await s.locator(".term input").fill(a.cmd); await s.locator(".term input").press("Enter"); await p.waitForTimeout(15); } await foto("term-" + m.id); }
        await s.locator(".segue").click();
      }
      await p.waitForSelector(".fim"); if (m.id === "email") await foto("fim"); if (m.id === "dns") { await p.goto(url + "#/"); await p.waitForTimeout(200); if (FOTOS) await p.screenshot({ path: path.join(FOTOS, "mapa1.png"), fullPage: true }); }
    }
    const g = await p.evaluate(() => ({ n: Object.keys(G.feitas).length, xp: xp(), pat: patente().n, c: G.conquistas, rev: G.revisar.length, est: Object.values(G.feitas).map(f => f.e).join("") })); console.log(JSON.stringify(g)); if (g.n !== 14 || g.rev !== 1) erros.push("progresso inesperado");
    await p.evaluate(() => { G.revisar[0].dia = dia(); salvar(); }); await p.goto(url + "#/revisao"); await p.locator('.op[data-i="0"]').click(); if (await p.evaluate(() => G.revistas) !== 1) erros.push("revisão não contou");
    await p.reload(); await p.waitForSelector(".pronto"); if (await p.evaluate(() => Object.keys(G.feitas).length) !== 14) erros.push("progresso não persistiu");
    await p.goto(url + "#/perfil"); await p.waitForTimeout(150); await foto("perfil"); await p.getByText("Copiar meu código").click(); const cod = await p.locator("#cod").inputValue(); await p.getByText("Apagar meu progresso").click(); await p.getByText("Clique de novo para apagar tudo").click(); await p.locator("#cod").fill(cod); await p.getByText("Restaurar", { exact: true }).click(); if (await p.evaluate(() => Object.keys(G.feitas).length) !== 14) erros.push("código não restaurou");
    for (const w of [360, 720]) for (const r of ["", "missao/log", "missao/sqli", "missao/hash", "glossario", "perfil"]) { await p.setViewportSize({ width: w, height: 780 }); await p.goto(url + "#/" + r); await p.waitForTimeout(80); if (r.startsWith("missao") && await p.locator(".segue").count()) await p.locator(".segue").first().click(); await p.waitForTimeout(60); const s = await p.evaluate(() => document.documentElement.scrollWidth); if (s > w) erros.push(`rolagem lateral em ${r || "mapa"} a ${w}px: ${s}`); if (w === 360 || !r) await foto(`m${w}-${r.replace("/", "-") || "mapa"}`); }
  } catch (e) { erros.push(e.message); await foto("falha"); }
  console.log(erros.length ? "FALHAS\n" + erros.join("\n") : "tudo certo"); await b.close(); srv.close(); process.exit(erros.length ? 1 : 0);
})();
