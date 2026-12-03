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
    '.kl-bf-faixa{--bf-ink:#2c2326;--bf-ruby:#722F37;--bf-gold:#C89F3C;--bf-vanilla:#F4E5C4;background:#FBF7EF;color:var(--bf-ink);border-bottom:1px solid var(--bf-gold);padding:22px 24px}',
    '.kl-bf-faixa *{box-sizing:border-box}',
    '.kl-bf-faixa-caixa{max-width:1080px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;gap:20px 32px;flex-wrap:wrap}',
    '.kl-bf-faixa p{margin:0}',
    '.kl-bf-eyebrow{font-family:Questrial,system-ui,sans-serif;font-size:11.5px;letter-spacing:4px;text-transform:uppercase;color:var(--bf-gold);margin-bottom:6px!important}',
    '.kl-bf-titulo{font-family:"Playfair Display",Georgia,serif;font-style:italic;font-weight:500;font-size:clamp(23px,2.6vw,30px);line-height:1.15;color:var(--bf-ink)}',
    '.kl-bf-preco{font-family:Questrial,system-ui,sans-serif;font-size:clamp(15px,1.5vw,17px);letter-spacing:.6px;margin-top:6px!important;color:var(--bf-ink)}',
    '.kl-bf-nota{font-family:Arapey,Georgia,serif;font-size:18px;line-height:1.4;margin-top:8px!important;color:var(--bf-ink)}',
    '.kl-bf-cta{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:13px 26px;border-radius:999px;background:var(--bf-ruby);color:#F4E5C4!important;border:1px solid var(--bf-gold);font-family:Questrial,system-ui,sans-serif;font-size:12px;letter-spacing:1.8px;text-transform:uppercase;text-decoration:none;white-space:nowrap}',
    '.kl-bf-cta:hover{background:#5a242b}',
    '.kl-bf-cta:focus-visible,.kl-bf-item:focus-visible{outline:2px solid var(--bf-vanilla);outline-offset:3px}',
    '.kl-bf-faixa-home .kl-bf-faixa-caixa{display:block}',
    '.kl-bf-itens{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:10px}',
    '.kl-bf-item{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:16px 18px;border:1px solid rgba(200,159,60,.55);border-radius:14px;color:var(--bf-ink)!important;text-decoration:none}',
    '.kl-bf-item:hover{border-color:var(--bf-gold)}',
    '.kl-bf-item .kl-bf-rotulo{display:block;font-family:Questrial,system-ui,sans-serif;font-size:11px;letter-spacing:3px;text-transform:uppercase;color:var(--bf-gold);margin-bottom:4px}',
    '.kl-bf-item .kl-bf-titulo{display:block;font-size:clamp(20px,2.1vw,25px)}',
    '.kl-bf-item .kl-bf-preco,.kl-bf-item .kl-bf-nota{display:block}',
    '.kl-bf-flecha{display:none}',
    '.kl-bf-seta{flex:0 0 auto;font-family:Questrial,system-ui,sans-serif;font-size:11px;letter-spacing:1.6px;text-transform:uppercase;padding:11px 16px;border-radius:999px;background:var(--bf-ruby);border:1px solid var(--bf-gold);white-space:nowrap}',
    '@media(max-width:760px){.kl-bf-faixa{padding:18px 20px}.kl-bf-faixa-caixa{gap:14px}.kl-bf-cta{width:100%}.kl-bf-itens{grid-template-columns:1fr;gap:10px}.kl-bf-item{padding:14px 14px}}',
    '@media(max-width:560px){.kl-bf-seta{padding:0;width:42px;height:42px;display:inline-flex;align-items:center;justify-content:center;font-size:18px;letter-spacing:0}.kl-bf-seta-texto{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}.kl-bf-flecha{display:inline}}',
    '.kl-bf-selo{display:block;margin:2px 0 0;padding:6px 8px;background:#F4E5C4;color:#2c2326;border-left:2px solid #C89F3C;font-family:Questrial,system-ui,sans-serif;font-size:11px;line-height:1.4;letter-spacing:.3px;text-transform:none;font-style:normal;font-weight:400;overflow-wrap:anywhere}',
    '.kl-bf-selo b{color:#722F37;font-weight:400;letter-spacing:1.4px;text-transform:uppercase}',
    '.kl-bf-selo-peca{font-size:13px;padding:10px 12px;margin:14px 0 4px}',
    '.kl-bf-faixa .kl-bf-faixa-caixa{display:block}.kl-bf-faixa .kl-bf-rotulo{font-family:Questrial,sans-serif;font-size:12px;letter-spacing:2px;text-transform:uppercase;margin-bottom:8px}.kl-bf-item{align-items:flex-start;min-width:0}.kl-bf-cta{color:#F4E5C4!important}.kl-bf-selo-link{display:inline-block;margin:6px 0 10px;font-family:Questrial,system-ui,sans-serif;font-size:13px;letter-spacing:.4px;color:#722F37!important;text-decoration:underline;text-underline-offset:3px}',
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


  function detalhes(c, o, caixa) {
    caixa.appendChild(el('p', 'kl-bf-titulo', o.titulo));
    o.faixas.forEach(function (f) {
      caixa.appendChild(el('p', 'kl-bf-preco', f.rotulo + ': ' + faixaPreco(f) + '.'));
    });
    caixa.appendChild(el('p', 'kl-bf-nota', o.nota));
    if (o.tipo === 'festa') caixa.appendChild(el('p', 'kl-bf-nota', c.festaSaoFrancisco));
  }

  function desenharFaixa(c, qual, antes) {
    var lista = qual === 'home' ? Object.keys(c.ofertas).map(function (k) { return oferta(c, k); }).filter(Boolean) : [oferta(c, qual)].filter(Boolean);
    if (!lista.length || !antes || !antes.parentNode) return;
    estilo();
    var sec = el('section', 'kl-bf-faixa kl-bf-faixa-' + qual);
    sec.setAttribute('aria-label', c.nome);
    sec.setAttribute('data-kl-campanha', qual);
    var caixa = el('div', 'kl-bf-faixa-caixa');
    caixa.appendChild(el('p', 'kl-bf-eyebrow', c.nome + ' · ' + ate(c)));
    var itens = el('div', qual === 'home' ? 'kl-bf-itens' : 'kl-bf-faixa-texto');
    lista.forEach(function (o) {
      var item = el('div', qual === 'home' ? 'kl-bf-item' : '');
      var texto = el('div');
      texto.appendChild(el('p', 'kl-bf-rotulo', o.rotulo));
      detalhes(c, o, texto);
      var a = el('a', 'kl-bf-selo-link', 'Ver a condição de Natal');
      a.href = '/natal/#' + o.tipo;
      texto.appendChild(a);
      item.appendChild(texto);
      itens.appendChild(item);
    });
    caixa.appendChild(itens);
    caixa.appendChild(el('p', 'kl-bf-nota', c.regra));
    sec.appendChild(caixa);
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
    if (!alvo || !o || ocasiaoDaAgenda(c, root.location) !== 'noiva') return;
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

  function pagina(c) {
    var alvo = doc.getElementById('natal-ofertas');
    if (!alvo) return;
    estilo();
    if (!ativa(c)) {
      alvo.appendChild(el('p', '', 'A condição de Natal encerrou. Conheça o catálogo e consulte as lojas.'));
      return;
    }
    alvo.appendChild(el('p', 'natal-regra', c.regra));
    Object.keys(c.ofertas).forEach(function (tipo) {
      var o = oferta(c, tipo);
      if (!o) return;
      var sec = el('section', 'natal-oferta'); sec.id = tipo;
      sec.appendChild(el('h2', '', o.rotulo));
      detalhes(c, o, sec);
      var a = el('a', 'kl-bf-cta', o.cta); a.href = o.href;
      sec.appendChild(a); alvo.appendChild(sec);
    });
  }

  var api = { ativa: ativa, fimEmMs: fimEmMs, ate: ate, dinheiro: dinheiro, faixaPreco: faixaPreco,
    oferta: oferta, ofertaDaCategoria: ofertaDaCategoria, ofertaDoCodigo: ofertaDoCodigo,
    textoSelo: textoSelo, ocasiaoDaAgenda: ocasiaoDaAgenda };
  root.KLCampanha = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (!doc) return;
  var c = root.KL_CAMPANHA;
  if (script && script.hasAttribute('data-kl-campanha-pagina')) { pagina(c); return; }
  if (!ativa(c)) return;
  if (script && script.hasAttribute('data-kl-bf-agenda')) { trocarFaixaDaAgenda(c); return; }
  var qual = script && script.getAttribute('data-kl-bf-faixa');
  if (qual) { desenharFaixa(c, qual, script); return; }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', function () { iniciarSelos(c); });
  else iniciarSelos(c);
}(typeof window !== 'undefined' ? window : globalThis));
