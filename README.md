# Operação Boto

Curso de cibersegurança do zero ao avançado, em português, contado como um caso policial: você é estagiário de segurança de uma empresa de barcos no Amazonas e persegue um invasor que, como o boto da lenda, se disfarça.

Grátis, sem cadastro e sem servidor. Terminal, banco de dados e sites vulneráveis são simulados e rodam só na página.

## Rodar

Abra `index.html` no navegador. Não há instalação nem etapa de build.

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
- `js/app.js`: mapa, progresso, revisão espaçada e perfil. `js/arte.js`: desenhos.

## Testes

- `node tests/conteudo.js` resolve todos os terminais e confere o conteúdo.
- `node tests/jogar.js` joga as 14 missões num navegador. Precisa do Playwright.

Use o que aprender apenas em sistemas seus ou com autorização por escrito.
