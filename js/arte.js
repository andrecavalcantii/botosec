/* Ícones da interface, todos no mesmo traço. O cenário em 3D fica em src/. */
const tr = (d, extra = "") => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${d ? `<path d="${d}"/>` : ""}${extra}</svg>`;
const ponto = (x, y, r = 1.3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor" stroke="none"/>`;
const ICONE = {
  ok: tr("M5 12.500l4.500 4.500L19 7.500"), cadeado: tr("M8 11V8a4 4 0 0 1 8 0v3M5.500 11h13v9h-13zM12 14.500v2.200"), barco: tr("M3 14h18l-3 5H6zM7 14V8h9v6M11 8V4"),
  estrela: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.800l2.800 5.900 6.400.8-4.700 4.500 1.200 6.400L12 17.300l-5.700 3.100 1.200-6.400L2.800 9.500l6.400-.8z" fill="currentColor"/></svg>',
  /* missões, pelo id */
  email: tr("M3 6h18v12H3zM3 6.500l9 6.500 9-6.500"), senha: tr("M3 8h18v8H3z", ponto(7.500, 12) + ponto(12, 12) + ponto(16.500, 12)), terminal: tr("M3 4.500h18v15H3zM7 9l3 3-3 3M12.500 15H17"), log: tr("M4 5h13M4 9.500h7M4 14h5M19.500 19.500l-3-3", '<circle cx="14.200" cy="14.200" r="3.300"/>'),
  dns: tr("M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18", '<circle cx="12" cy="12" r="9"/>'), portas: tr("M5 21V3h10v18M3 21h18M15 6l4 1.500V21", ponto(12, 12)), cifra: tr("M8 11V8a4 4 0 0 1 8 0v3M5.500 11h13v9h-13zM12 14.500v2.200"), hash: tr("M9.500 3.500l-2 17M16.500 3.500l-2 17M4.500 8.500h16M3.500 15.500h16"),
  sqli: tr("M4 6v12c0 1.700 3.600 3 8 3s8-1.300 8-3V6M4 12c0 1.700 3.600 3 8 3s8-1.300 8-3", '<ellipse cx="12" cy="6" rx="8" ry="3"/>'), xss: tr("M8 6l-5 6 5 6M16 6l5 6-5 6M13.500 4.500l-3 15"), incidente: tr("M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4M12 5V3"), malware: tr("M12 9v11M7 13H3M21 13h-4M7.500 17.500L4 20M16.500 17.500L20 20M7.500 9.500L4 7M16.500 9.500L20 7M9 6.500L7.500 4M15 6.500L16.500 4M7 13a5 5 0 0 1 10 0v2a5 5 0 0 1-10 0z"),
  root: tr("M3 20h5v-5h5v-5h5V5M14.500 8L18 4.500 21.500 8"), final: tr("M12 1.500V6M12 18v4.500M1.500 12H6M18 12h4.500", '<circle cx="12" cy="12" r="7.500"/>' + ponto(12, 12, 2)),
  /* capítulos */
  pessoas: tr("M4 20.500c.5-4.500 3.500-7 8-7s7.500 2.500 8 7", '<circle cx="12" cy="7.500" r="4"/>'), redes: tr("M12 7.500v4M12 11.500L6 16M12 11.500l6 4.500", '<circle cx="12" cy="5" r="2.500"/><circle cx="5" cy="18" r="2.500"/><circle cx="19" cy="18" r="2.500"/>'), web: tr("M3 4.500h18v15H3zM3 9h18", ponto(6, 6.800, .9) + ponto(9, 6.800, .9)), escudo: tr("M12 3l8 3c0 7-2.500 12-8 15-5.500-3-8-8-8-15zM8.500 12l2.500 2.500 4.500-5"),
  /* passos da missão */
  fala: tr("M4 10v4M8 6.500v11M12 9v6M16 4.500v15M20 10v4"), lab: tr("M9.500 3v6L4 19.500h16L14.500 9V3M8 3h8M7 14.500h10"), quiz: tr("M8.500 9a3.500 3.500 0 1 1 5 3.200c-1 .5-1.500 1.100-1.500 2.300", ponto(12, 18.500)), resp: tr("M4 20l1-4.500L16 4.500l3.500 3.500L8.500 19zM13.500 7l3.500 3.500"),
  /* patentes, conquistas e números */
  cracha: tr("M5 8h14v12.500H5zM10 8V3.500h4V8M9 17c.5-1.500 5.500-1.500 6 0", '<circle cx="12" cy="13" r="1.900"/>'), olho: tr("M2 12c4.500-7 15.500-7 20 0-4.500 7-15.500 7-20 0z", '<circle cx="12" cy="12" r="3"/>'), lupa: tr("M20.500 20.500l-5-5", '<circle cx="10.500" cy="10.500" r="6.500"/>'), digital: tr("M6 18c1-2 1-4 1-6a5 5 0 0 1 10 0c0 3 0 5-1 8M10 20c1-3 1-5 1-8a1 1 0 0 1 2 0c0 4 0 6-1 9M3.500 14v-2a8.500 8.500 0 0 1 14-6.500M20 9c.7 2 .6 5 .3 7"),
  chapeu: tr("M2.500 17.500h19M6 17l1.500-10c3-1.300 6-1.300 9 0L18 17M6.600 13.500h10.800"), chama: tr("M12 3c1 4 5.500 6 5.500 11a5.500 5.500 0 0 1-11 0c0-2 1-3.500 2-4.500.5 1.500 1.500 2 2 2C10 8.500 10.500 5.500 12 3z"), volta: tr("M20 12a8 8 0 1 1-2.500-5.800M20 3.500V8h-4.500"), livro: tr("M12 6.500C10 5 7 4.500 3.500 4.500v14c3.500 0 6.500.5 8.500 2 2-1.500 5-2 8.500-2v-14c-3.500 0-6.500.5-8.500 2zM12 6.500v14"), anzol: tr("M14 3v11a4.500 4.500 0 1 1-9 0v-1.500l3 2.500", '<circle cx="14" cy="3.500" r="1.400"/>')
};
/* nível: quanto mais alto, mais barras acesas. A cor acompanha a pessoa pelo site todo */
const NIVEIS = { "Do zero": { c: "#8ce8bd", n: 1 }, "Iniciante": { c: "#74cdfb", n: 2 }, "Intermediário": { c: "#ffa566", n: 3 }, "Avançado": { c: "#c8a6ff", n: 4 } };
const barras = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${[0, 1, 2, 3].map(i => `<rect x="${2 + i * 5.300}" y="${15 - i * 4}" width="3.600" height="${6 + i * 4}" fill="currentColor" opacity="${i < n ? 1 : .25}"/>`).join("")}</svg>`;
const CAP_ICONE = ["pessoas", "terminal", "redes", "cifra", "web", "escudo", "final"];
