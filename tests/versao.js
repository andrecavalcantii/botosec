// Põe no index.html um código por arquivo (?v=...), para o navegador nunca mostrar a versão velha.
// node tests/versao.js grava; com --confere só avisa se faltou rodar.
const fs = require("fs"), path = require("path"), R = path.join(__dirname, ".."), f = path.join(R, "index.html"), velho = fs.readFileSync(f, "utf8");
const novo = velho.replace(/(src|href)="((?:js|css)\/[^"?]+)(?:\?v=\w+)?"/g, (_, a, p) => `${a}="${p}?v=${require("crypto").createHash("sha1").update(fs.readFileSync(path.join(R, p))).digest("hex").slice(0, 8)}"`);
if (process.argv[2] === "--confere") { if (novo !== velho) { console.log("FALHA: rode npm run build para atualizar as versões no index.html"); process.exit(1); } console.log("versões certas"); }
else { fs.writeFileSync(f, novo); console.log("versões gravadas"); }
