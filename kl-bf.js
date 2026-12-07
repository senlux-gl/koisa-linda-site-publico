/* Campanha configurável: reutiliza as faixas, selos e validade de kl-bf.js.
 * Fonte única: window.KL_CAMPANHA. Sem preço por peça, sem alterar agenda ou tracking. */
(function (root) {
  'use strict';
  var doc = root.document;
  var script = doc && doc.currentScript;
  function dinheiro(valor) {
    var n = Math.round(Number(valor));
    if (!isFinite(n) || n <= 0) return '';
    return 'R$\u00a0' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  function dataFinal(bf) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(bf && bf.validoAte || ''));
    return m ? { ano: +m[1], mes: +m[2], dia: +m[3] } : null;
  }

  // Vale até o fim do dia de validoAte no horário de Brasília (UTC-3, sem horário de verão).
  function fimEmMs(bf) {
    var d = dataFinal(bf);
    return d ? Date.UTC(d.ano, d.mes - 1, d.dia + 1, 3, 0, 0) : NaN;
  }

  function ativa(bf, agora) {
    if (!bf || bf.ativo !== true) return false;
    var fim = fimEmMs(bf);
    var t = typeof agora === 'number' ? agora : Date.now();
    return isFinite(fim) && t < fim;
  }

  function ate(bf) {
    var d = dataFinal(bf);
    return d ? 'até ' + (d.dia < 10 ? '0' : '') + d.dia + '/' + (d.mes < 10 ? '0' : '') + d.mes : '';
  }


  function faixaPreco(f) {
    if (!f || !Array.isArray(f.de) || !Array.isArray(f.por) || f.de.length !== 2 || f.por.length !== 2) return '';
    if (!f.de.concat(f.por).every(function (n) { return !!dinheiro(n); }) ||
        f.por.some(function (n, i) { return n >= f.de[i]; }) || f.de[0] > f.de[1] || f.por[0] > f.por[1]) return '';
    return 'de ' + dinheiro(f.de[0]) + ' a ' + dinheiro(f.de[1]) + ' por ' + dinheiro(f.por[0]) + ' a ' + dinheiro(f.por[1]);
  }

  // A mesma frase de faixaPreco, separada em "de ..." e "por ..." para a vitrine.
  function partesPreco(f) {
    if (!faixaPreco(f)) return null;
    return { de: 'de ' + dinheiro(f.de[0]) + ' a ' + dinheiro(f.de[1]), por: 'por ' + dinheiro(f.por[0]) + ' a ' + dinheiro(f.por[1]) };
  }

  // Dias corridos que ainda valem, contando hoje (24/12 conta como 1). Zero quando encerrou.
  function diasRestantes(bf, agora) {
    if (!ativa(bf, agora)) return 0;
    var t = typeof agora === 'number' ? agora : Date.now();
    return Math.ceil((fimEmMs(bf) - t) / 864e5);
  }

  function textoPrazo(bf, agora) {
    var d = diasRestantes(bf, agora);
    if (d <= 0) return '';
    if (d === 1) return 'Último dia para fechar com a condição de Natal.';
    return 'Faltam ' + d + ' dias para fechar com a condição de Natal.';
  }

  function oferta(c, tipo) {
    var o = c && c.ofertas && c.ofertas[tipo];
    if (!o || !o.faixas || !o.faixas.length || !o.faixas.every(faixaPreco)) return null;
    return Object.assign({}, o, { tipo: tipo });
  }

  function ofertaDaCategoria(c, categoria) {
    return Object.keys(c && c.ofertas || {}).map(function (tipo) { return oferta(c, tipo); })
      .find(function (o) { return o && o.categoria === categoria; }) || null;
  }

  function ofertaDoCodigo(c, codigo) {
    var item = (root.KL_DATA || []).find(function (p) { return p.k === String(codigo || '').trim().toUpperCase(); });
    return item ? ofertaDaCategoria(c, item.c) : null;
  }

  function textoSelo(c, o) {
    return c.nome + ' · ' + o.rotulo + ' · consulte as faixas de aluguel';
  }
  var CSS = [
    '.kl-bf-faixa{--bf-ink:#2c2326;--bf-ruby:#722F37;--bf-gold:#C89F3C;--bf-vanilla:#F4E5C4;background:var(--bf-ruby);color:var(--bf-vanilla);border-bottom:1px solid var(--bf-gold)}',
    '.kl-bf-faixa *{box-sizing:border-box}',
    '.kl-bf-faixa-link{display:flex;align-items:center;gap:16px 28px;max-width:1160px;margin:0 auto;padding:12px 24px;color:var(--bf-vanilla)!important;text-decoration:none}',
    '.kl-bf-faixa-texto{flex:1 1 auto;min-width:0;display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 28px}',
    '.kl-bf-eyebrow{flex:0 0 auto;font-family:Questrial,system-ui,sans-serif;font-size:11px;line-height:1.5;letter-spacing:3px;text-transform:uppercase;color:var(--bf-vanilla)}',
    '.kl-bf-eyebrow::before{content:"";display:inline-block;width:22px;height:1px;background:var(--bf-gold);vertical-align:middle;margin-right:10px}',
    '.kl-bf-linhas{display:flex;flex-wrap:wrap;gap:2px 28px;min-width:0}',
    '.kl-bf-linha{font-family:Questrial,system-ui,sans-serif;font-size:13px;line-height:1.4;letter-spacing:.2px;color:var(--bf-vanilla)}',
    '.kl-bf-linha b{font-weight:400;font-size:11px;letter-spacing:2px;text-transform:uppercase;margin-right:8px;color:var(--bf-vanilla)}',
    '.kl-bf-por{font-family:"Playfair Display",Georgia,serif;font-style:italic;font-weight:500;font-size:19px;line-height:1.25;letter-spacing:0;margin-left:6px;color:#FBF7EF}',
    '.kl-bf-faixa .kl-rs{font-family:Questrial,system-ui,sans-serif;font-style:normal;font-weight:400;font-size:.7em;letter-spacing:.04em;margin-right:.08em}',
    '.kl-bf-ir{flex:0 0 auto;display:inline-flex;align-items:center;gap:10px;font-family:Questrial,system-ui,sans-serif;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:var(--bf-vanilla);border-bottom:1px solid var(--bf-gold);padding:6px 0}',
    '.kl-bf-ir i{font-style:normal;font-size:14px;letter-spacing:0}',
    '.kl-bf-faixa-link:hover .kl-bf-ir{color:#FBF7EF}',
    '.kl-bf-faixa-link:focus-visible{outline:2px solid var(--bf-vanilla);outline-offset:-4px}',
    '@media(max-width:899px){.kl-bf-faixa .kl-bf-so-largo{display:none}}',
    '@media(max-width:760px){.kl-bf-faixa-link{padding:10px 20px;gap:14px}.kl-bf-faixa-texto{display:block}.kl-bf-eyebrow{display:block;font-size:10px;letter-spacing:2.4px}.kl-bf-linhas{display:block}.kl-bf-linha{display:block;font-size:12.5px;line-height:1.35}.kl-bf-linha+.kl-bf-linha{margin-top:4px}.kl-bf-linha b{font-size:10px;letter-spacing:1.6px;margin-right:6px}.kl-bf-por{display:block;margin:0;font-size:18px}.kl-bf-ir{border:1px solid var(--bf-gold);border-radius:50%;width:38px;height:38px;justify-content:center;padding:0}.kl-bf-ir span{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}}',
    '.kl-bf-selo{display:block;margin:2px 0 0;padding:6px 8px;background:#F4E5C4;color:#2c2326;border-left:2px solid #C89F3C;font-family:Questrial,system-ui,sans-serif;font-size:11px;line-height:1.4;letter-spacing:.3px;text-transform:none;font-style:normal;font-weight:400;overflow-wrap:anywhere}',
    '.kl-bf-selo b{color:#722F37;font-weight:400;letter-spacing:1.4px;text-transform:uppercase}',
    '.kl-bf-selo-peca{font-size:13px;padding:10px 12px;margin:14px 0 4px}',
    '@media(max-width:560px){.kl-bf-selo{font-size:10.5px;padding:5px 7px}.kl-bf-selo-peca{font-size:12.5px;padding:9px 11px}}'
  ].join('\n');

  function estilo() {
    if (!doc || doc.getElementById('kl-bf-estilo')) return;
    var s = doc.createElement('style');
    s.id = 'kl-bf-estilo';
    s.textContent = CSS;
    (doc.head || doc.documentElement).appendChild(s);
  }

  function el(tag, cls, texto) {
    var e = doc.createElement(tag);
    if (cls) e.className = cls;
    if (texto != null) e.textContent = texto;
    return e;
  }

  // Preço em Playfair itálico: o "R$" vai reto, em Questrial (o cifrão itálico fica carregado no celular).
  function elPreco(cls, texto) {
    var e = el('span', cls);
    String(texto).split('R$').forEach(function (parte, i) {
      if (i) e.appendChild(el('span', 'kl-rs', 'R$'));
      if (parte) e.appendChild(doc.createTextNode(parte));
    });
    return e;
  }


  // Linha da faixa: "Noiva de R$ 990 a R$ 4.900 por R$ 840 a R$ 4.160", a mesma frase da oferta.
  function linhaPreco(rotulo, f, extraCls) {
    var p = partesPreco(f);
    var linha = el('span', 'kl-bf-linha' + (extraCls ? ' ' + extraCls : ''));
    linha.appendChild(el('b', '', rotulo));
    linha.appendChild(el('span', 'kl-bf-de', p.de));
    linha.appendChild(doc.createTextNode(' '));
    linha.appendChild(elPreco('kl-bf-por', p.por));
    return linha;
  }

  // Faixa curta e inteira clicável: não empurra a foto principal para fora da primeira tela.
  function desenharFaixa(c, qual, antes) {
    var tipo = qual === 'home' ? 'noiva' : qual;
    var o = oferta(c, tipo);
    if (!o || !antes || !antes.parentNode) return;
    estilo();
    var sec = el('section', 'kl-bf-faixa kl-bf-faixa-' + qual);
    sec.setAttribute('aria-label', c.nome);
    sec.setAttribute('data-kl-campanha', qual);
    var a = el('a', 'kl-bf-faixa-link');
    a.href = '/natal/#' + tipo;
    var texto = el('span', 'kl-bf-faixa-texto');
    texto.appendChild(el('span', 'kl-bf-eyebrow', (tipo === 'festa' ? 'Natal na Barra' : c.nome) + ' · ' + ate(c)));
    var linhas = el('span', 'kl-bf-linhas');
    if (tipo === 'festa') o.faixas.forEach(function (f) { linhas.appendChild(linhaPreco(f.rotulo, f)); });
    else linhas.appendChild(linhaPreco(o.rotulo, o.faixas[0]));
    var festa = qual === 'home' && oferta(c, 'festa');
    if (festa) linhas.appendChild(linhaPreco('Festa · ' + festa.faixas[0].rotulo, festa.faixas[0], 'kl-bf-so-largo'));
    texto.appendChild(linhas);
    a.appendChild(texto);
    var ir = el('span', 'kl-bf-ir');
    ir.appendChild(el('span', '', qual === 'home' ? 'Ver ofertas' : 'Ver condição'));
    var seta = el('i', '', '\u2192'); seta.setAttribute('aria-hidden', 'true');
    ir.appendChild(seta);
    a.appendChild(ir);
    sec.appendChild(a);
    antes.parentNode.insertBefore(sec, antes);
  }

  function ocasiaoDaAgenda(c, loc) {
    var sp = new URLSearchParams(loc && loc.search || '');
    var oc = (sp.get('ocasiao') || sp.get('oc') || '').toLowerCase();
    if (oc) return oc === 'noivas' ? 'noiva' : oc;
    var o = ofertaDoCodigo(c, sp.get('modelo') || sp.get('codigo'));
    return o ? o.tipo : '';
  }

  function trocarFaixaDaAgenda(c) {
    var alvo = doc.querySelector('.kl-price-intro');
    var o = oferta(c, 'noiva');
    if (!alvo || !o || (ocasiaoDaAgenda(c, root.location) || 'noiva') !== 'noiva') return;
    alvo.textContent = '';
    alvo.appendChild(el('strong', '', c.nome + ': ' + faixaPreco(o.faixas[0]) + '.'));
    alvo.appendChild(el('br'));
    alvo.appendChild(doc.createTextNode(c.regra + ' ' + c.lojas + '.'));
    alvo.setAttribute('data-kl-campanha', 'agenda');
  }

  function selo(c, o, extra, semLink) {
    var p = el('p', 'kl-bf-selo' + (extra ? ' kl-bf-selo-peca' : ''));
    var a = el(semLink ? 'span' : 'a', '', textoSelo(c, o));
    if (!semLink) a.href = '/natal/#' + o.tipo;
    a.style.color = 'inherit';
    p.appendChild(a);
    p.setAttribute('data-kl-campanha-selo', o.tipo);
    return p;
  }

  function marcarTudo(c) {
    estilo();
    doc.querySelectorAll('.catalog-card[data-code]:not([data-kl-bf-ok])').forEach(function (card) {
      card.setAttribute('data-kl-bf-ok', '1');
      var o = ofertaDoCodigo(c, card.getAttribute('data-code'));
      var meta = card.querySelector('.catalog-card-meta');
      if (o && meta) meta.insertBefore(selo(c, o), meta.querySelector('button'));
    });
    // Static collection links have no category in their markup; their source page is bridal.
    doc.querySelectorAll('a[href*="/p/"]:not([data-kl-bf-ok])').forEach(function (a) {
      a.setAttribute('data-kl-bf-ok', '1');
      var m = /\/p\/([A-Za-z0-9-]+)\.html(?:[?#]|$)/.exec(a.getAttribute('href') || '');
      var o = m && ofertaDoCodigo(c, m[1]);
      if (!o && doc.body.getAttribute('data-kl-page') === 'estilo') o = oferta(c, 'noiva');
      if (o && a.querySelector('img')) a.appendChild(selo(c, o, false, true));
    });
    var titulo = doc.getElementById('gallery-title');
    var codigo = doc.getElementById('gallery-code');
    if (titulo && codigo) {
      var og = ofertaDoCodigo(c, titulo.textContent) || ofertaDoCodigo(c, codigo.textContent.replace(/^Código\s*/i, ''));
      var atual = doc.getElementById('kl-bf-galeria');
      var chave = og ? og.tipo + ':' + titulo.textContent : '';
      if (atual && atual.getAttribute('data-chave') !== chave) { atual.remove(); atual = null; }
      if (og && !atual) {
        var sg = selo(c, og, true); sg.id = 'kl-bf-galeria'; sg.setAttribute('data-chave', chave);
        codigo.parentNode.insertBefore(sg, codigo.nextSibling);
      }
    }
    if (doc.getElementById('kl-bf-peca')) return;
    var body = doc.body;
    var depois = body.getAttribute('data-kl-page') === 'produto' ? doc.querySelector('.peca h1') : null;
    var op = depois ? ofertaDaCategoria(c, body.getAttribute('data-kl-booking-category')) : null;
    if (!depois) {
      var cod = doc.querySelector('#app .product .code');
      if (cod) { depois = cod; op = ofertaDoCodigo(c, cod.textContent.replace(/^Código\s+/i, '')); }
    }
    if (depois && op) {
      var sp = selo(c, op, true); sp.id = 'kl-bf-peca';
      depois.parentNode.insertBefore(sp, depois.nextSibling);
    }
  }

  function iniciarSelos(c) {
    var agendado = false;
    function rodar() { agendado = false; marcarTudo(c); }
    rodar();
    if (typeof root.MutationObserver !== 'function' || !doc.body) return;
    new root.MutationObserver(function () {
      if (agendado) return;
      agendado = true;
      (root.requestAnimationFrame || root.setTimeout)(rodar);
    }).observe(doc.body, { childList: true, subtree: true, characterData: true });
  }

  function preencherOferta(c, o, caixa) {
    caixa.textContent = '';
    o.faixas.forEach(function (f) {
      var p = partesPreco(f);
      var bloco = el('p', 'nt-faixa');
      bloco.appendChild(el('span', 'nt-faixa-rotulo', f.rotulo));
      bloco.appendChild(el('span', 'nt-de', p.de));
      bloco.appendChild(elPreco('nt-por', p.por));
      caixa.appendChild(bloco);
    });
  }

  // A página traz fotos e títulos no HTML; valores, prazo, regra e botões vêm daqui.
  function pagina(c) {
    var alvo = doc.getElementById('natal-ofertas');
    if (!alvo) return;
    if (!ativa(c)) {
      alvo.textContent = '';
      var fim = el('section', 'nt-encerrado');
      fim.appendChild(el('h1', '', 'A condição de Natal encerrou.'));
      var p = el('p', '', 'Conheça o catálogo e fale com a equipe das lojas. ');
      var a = el('a', '', 'Ver o catálogo'); a.href = '/catalogo/';
      p.appendChild(a); fim.appendChild(p); alvo.appendChild(fim);
      return;
    }
    Object.keys(c.ofertas).forEach(function (tipo) {
      var o = oferta(c, tipo);
      var sec = doc.getElementById(tipo);
      if (!sec) return;
      if (!o) { sec.hidden = true; return; }
      sec.querySelectorAll('[data-natal-oferta]').forEach(function (caixa) { preencherOferta(c, o, caixa); });
      sec.querySelectorAll('[data-natal-nota]').forEach(function (n) {
        n.textContent = o.nota + (tipo === 'festa' ? ' ' + c.festaSaoFrancisco : '');
      });
      sec.querySelectorAll('[data-natal-cta]').forEach(function (a) { a.href = o.href; a.textContent = o.cta; });
    });
    alvo.querySelectorAll('[data-natal-regra]').forEach(function (n) { n.textContent = c.regra; });
    alvo.querySelectorAll('[data-natal-prazo]').forEach(function (n) { n.textContent = textoPrazo(c); });
    doc.documentElement.setAttribute('data-natal', 'ativo');
  }

  // Texto da página que só vale durante a campanha: volta sozinho ao original quando ela encerra.
  function trocarTextos() {
    doc.querySelectorAll('[data-natal-texto]').forEach(function (n) {
      n.textContent = n.getAttribute('data-natal-texto');
      n.setAttribute('data-kl-campanha', 'texto');
    });
  }
  function quandoPronto(fn) {
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', fn);
    else fn();
  }
  var api = { ativa: ativa, fimEmMs: fimEmMs, ate: ate, dinheiro: dinheiro, faixaPreco: faixaPreco,
    oferta: oferta, ofertaDaCategoria: ofertaDaCategoria, ofertaDoCodigo: ofertaDoCodigo,
    textoSelo: textoSelo, ocasiaoDaAgenda: ocasiaoDaAgenda, partesPreco: partesPreco,
    diasRestantes: diasRestantes, textoPrazo: textoPrazo };
  root.KLCampanha = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (!doc) return;
  var c = root.KL_CAMPANHA;
  if (script && script.hasAttribute('data-kl-campanha-pagina')) { pagina(c); return; }
  if (!ativa(c)) return;
  if (script && script.hasAttribute('data-kl-bf-agenda')) { trocarFaixaDaAgenda(c); return; }
  var qual = script && script.getAttribute('data-kl-bf-faixa');
  if (qual) { desenharFaixa(c, qual, script); quandoPronto(trocarTextos); return; }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', function () { iniciarSelos(c); });
  else iniciarSelos(c);
}(typeof window !== 'undefined' ? window : globalThis));
