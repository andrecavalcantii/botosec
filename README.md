# Operação Boto

Curso de cibersegurança do zero ao avançado, em português, contado como um caso policial: você é estagiário de segurança de uma empresa de barcos no Amazonas e persegue um invasor que, como o boto da lenda, se disfarça.

Grátis, sem cadastro e sem servidor. Terminal, banco de dados e sites vulneráveis são simulados e rodam só na página.

## Rodar

Abra `index.html` no navegador. Não há instalação.

O cenário em 3D usa Three.js e já vem pronto em `js/mundo.js`. Quem mudar algo em `src/`, `js/` ou `css/` roda `npm install` uma vez e `npm run build` antes de publicar: ele também troca o código de versão dos arquivos, para o navegador não mostrar os antigos. Sem placa de vídeo, o mapa vira uma lista e o curso funciona igual.

## O que se aprende

| Capítulo | Missões |
| --- | --- |
| Pessoas | Phishing; senhas e segundo fator |
| Linux | Terminal; análise de logs |
| Redes | DNS e domínios; portas e firewall |
| Criptografia | Cifra, chave e base64; hash e sal |
| Web | Injeção de SQL; XSS e controle de acesso |
| Defesa e investigação | Resposta a incidentes; análise de malware |
| Teste de invasão | Escalada de privilégio; pentest completo |

## Como o código se divide

- `js/missoes.js`: todo o conteúdo. Para criar uma missão, copie uma e mude.
- `js/shell.js`: o terminal simulado (arquivos, pipes e 28 comandos).
- `js/labs.js`: os laboratórios visuais.
- `js/app.js`: mapa, progresso, revisão espaçada e perfil. `js/arte.js`: ícones.
- `src/`: o rio, o barco, o boto e a mata em 3D. Tudo é gerado por código, sem modelos ou imagens de terceiros.

## Testes

- `node tests/conteudo.js` resolve todos os terminais e confere o conteúdo.
- `node tests/jogar.js` joga as 14 missões num navegador. Precisa do Playwright.

Use o que aprender apenas em sistemas seus ou com autorização por escrito.
