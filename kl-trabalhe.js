/* Koisa Linda · 08/12/2026 · Trabalhe conosco: uma pergunta por tela, envio por POST JSON ao n8n da KL. */
(function (root) {
  'use strict';

  var ENDPOINT = 'https://n8n-kl.senlux.com.br/webhook/kl-trabalhe-conosco';
  var TIMEOUT_MS = 15000;
  var MAX_TEXTO = 400;
  var MAX_NOME = 100;

  var LOJAS = [['barra', 'Barra da Tijuca'], ['saofrancisco', 'São Francisco, Niterói']];
  var SIM_NAO = [['sim', 'Sim'], ['nao', 'Não']];

  var PASSOS = {
    vendas: [
      { id: 'meta', tipo: 'opcao', titulo: 'Você já trabalhou com vendas com meta e comissão?', opcoes: SIM_NAO },
      { id: 'onde_quanto', tipo: 'texto', titulo: 'Onde e por quanto tempo?', dica: 'Loja ou empresa e o tempo de casa.', se: sim('meta') },
      { id: 'melhor_venda', tipo: 'texto', titulo: 'Qual foi a sua melhor venda? O que vendeu e por quanto?', se: sim('meta') },
      { id: 'sabado', tipo: 'opcao', titulo: 'Você consegue trabalhar aos sábados, das 9h às 16h?', opcoes: SIM_NAO, se: sim('meta') },
      { id: 'nome', tipo: 'nome', titulo: 'Qual é o seu nome?', dica: 'Nome e sobrenome.' },
      { id: 'whatsapp', tipo: 'whatsapp', titulo: 'Qual é o seu WhatsApp?', dica: 'Com DDD. Exemplo: 21 99999-9999.' },
      { id: 'consentimento', tipo: 'consentimento', titulo: 'Para enviar, confirme abaixo.' }
    ],
    costureira: [
      { id: 'experiencia', tipo: 'opcao', titulo: 'Já trabalhou com costura ou ajuste em vestido de festa ou noiva?', opcoes: SIM_NAO },
      { id: 'onde_quanto', tipo: 'texto', titulo: 'Onde e por quanto tempo?', dica: 'Ateliê ou empresa e o tempo de casa.' },
      { id: 'o_que_faz', tipo: 'texto', titulo: 'O que você faz?', dica: 'Ajuste, bainha, bordado, modelagem. Escreva do seu jeito.' },
      { id: 'loja', tipo: 'opcao', titulo: 'Qual loja fica melhor para você?', opcoes: LOJAS },
      { id: 'sabado', tipo: 'opcao', titulo: 'Você consegue trabalhar aos sábados?', opcoes: SIM_NAO },
      { id: 'nome', tipo: 'nome', titulo: 'Qual é o seu nome?', dica: 'Nome e sobrenome.' },
      { id: 'whatsapp', tipo: 'whatsapp', titulo: 'Qual é o seu WhatsApp?', dica: 'Com DDD. Exemplo: 21 99999-9999.' },
      { id: 'consentimento', tipo: 'consentimento', titulo: 'Para enviar, confirme abaixo.' }
    ]
  };
  var CAMPOS_RESPOSTA = {
    vendas_sim: ['meta', 'onde_quanto', 'melhor_venda', 'sabado'],
    vendas_nao: ['meta'],
    costureira: ['experiencia', 'onde_quanto', 'o_que_faz', 'loja', 'sabado']
  };

  function sim(campo) { return function (r) { return r[campo] === 'sim'; }; }

  /* ── funções puras (testáveis) ─────────────────────────────────────────── */
  function normalizarWhatsapp(valor) {
    var d = String(valor || '').replace(/\D/g, '');
    if (d.length >= 12 && d.slice(0, 2) === '55') d = d.slice(2);
    d = d.replace(/^0+/, '');
    if (d.length !== 10 && d.length !== 11) return null;
    if (!/^[1-9][1-9]/.test(d)) return null;
    if (d.length === 11 && d.charAt(2) !== '9') return null;
    return d;
  }
  function nomeValido(valor) {
    var v = String(valor || '').trim().replace(/\s+/g, ' ');
    return v.length <= MAX_NOME && v.split(' ').filter(function (p) { return p.length > 0; }).length >= 2 && v.replace(/[^A-Za-zÀ-ÿ]/g, '').length >= 3;
  }
  function textoValido(valor) {
    var v = String(valor || '').trim();
    return v.length >= 2 && v.length <= MAX_TEXTO;
  }
  function lerUtm(search) {
    var q;
    try { q = new URLSearchParams(search || ''); } catch (e) { q = { get: function () { return null; } }; }
    function g(k) { return String(q.get(k) || '').slice(0, 100); }
    return { source: g('utm_source'), medium: g('utm_medium'), campaign: g('utm_campaign') };
  }
  function passosVisiveis(cargo, r) {
    return (PASSOS[cargo] || []).filter(function (p) { return !p.se || p.se(r); });
  }
  function montarCorpo(estado, extra) {
    extra = extra || {};
    var r = estado.respostas, cargo = estado.cargo, campos, respostas = {}, loja;
    if (cargo === 'vendas') campos = r.meta === 'sim' ? CAMPOS_RESPOSTA.vendas_sim : CAMPOS_RESPOSTA.vendas_nao;
    else campos = CAMPOS_RESPOSTA.costureira;
    campos.forEach(function (c) { respostas[c] = String(r[c] == null ? '' : r[c]).trim(); });
    loja = cargo === 'vendas' ? 'barra' : respostas.loja;
    return {
      cargo: cargo,
      nome: String(r.nome || '').trim().replace(/\s+/g, ' '),
      whatsapp: normalizarWhatsapp(r.whatsapp) || '',
      loja: loja,
      respostas: respostas,
      consentimento: true,
      site_hp: String(extra.hp || ''),
      pagina: extra.pagina || '',
      utm: lerUtm(extra.search)
    };
  }
  function linkSeguro(url) {
    try { var u = new URL(String(url), 'https://koisalinda.com.br/'); return u.protocol === 'https:' ? u.href : null; } catch (e) { return null; }
  }

  var api = { normalizarWhatsapp: normalizarWhatsapp, nomeValido: nomeValido, textoValido: textoValido, lerUtm: lerUtm, passosVisiveis: passosVisiveis, montarCorpo: montarCorpo, linkSeguro: linkSeguro, ENDPOINT: ENDPOINT };
  root.KLTrabalhe = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;

  /* ── interface ─────────────────────────────────────────────────────────── */
  var doc = root.document;
  if (!doc || !doc.getElementById('tb-form')) return;

  var etapa = doc.getElementById('tb-etapa'), erro = doc.getElementById('tb-erro');
  var btnSeguir = doc.getElementById('tb-seguir'), btnVoltar = doc.getElementById('tb-voltar'), barra = doc.getElementById('tb-prog');
  var form = doc.getElementById('tb-form'), hp = doc.getElementById('tb-site-hp');
  var estado = { cargo: '', respostas: {}, i: -1, enviando: false, iniciou: false };

  function evento(nome, params) {
    try { if (root.KLTracking && root.KLTracking.gaEvent) root.KLTracking.gaEvent(nome, params || {}); } catch (e) {}
  }
  function el(tag, attrs, texto) {
    var n = doc.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { if (attrs[k] !== false && attrs[k] != null) n.setAttribute(k, attrs[k]); });
    if (texto != null) n.textContent = texto;
    return n;
  }
  function mostrarErro(msg) { erro.textContent = msg || ''; }

  function irPara(i, foco) {
    estado.i = i;
    mostrarErro('');
    desenhar(foco !== false);
  }
  function passos() { return passosVisiveis(estado.cargo, estado.respostas); }

  function desenhar(foco) {
    etapa.textContent = '';
    btnSeguir.hidden = true; btnVoltar.hidden = true;
    if (estado.i < 0) return desenharCargo(foco);
    var lista = passos(), p = lista[estado.i];
    if (!p) return;
    barra.style.width = Math.round((estado.i / lista.length) * 100) + '%';
    var h = el('h3', { 'class': 'tb-q', id: 'tb-q', tabindex: '-1' }, p.titulo);
    etapa.appendChild(el('p', { 'class': 'tb-cont' }, (estado.i + 1) + ' de ' + lista.length));
    etapa.appendChild(h);
    if (p.dica) etapa.appendChild(el('p', { 'class': 'tb-dica', id: 'tb-dica' }, p.dica));
    var campo = null;
    if (p.tipo === 'opcao') {
      var grupo = el('div', { 'class': 'tb-ops', role: 'group', 'aria-labelledby': 'tb-q' });
      p.opcoes.forEach(function (o) {
        var b = el('button', { type: 'button', 'class': 'tb-op', 'aria-pressed': estado.respostas[p.id] === o[0] ? 'true' : 'false', 'data-valor': o[0] }, o[1]);
        b.addEventListener('click', function () {
          estado.respostas[p.id] = o[0];
          if (p.id === 'meta' && o[0] === 'nao') ['onde_quanto', 'melhor_venda', 'sabado'].forEach(function (k) { delete estado.respostas[k]; });
          avancar();
        });
        grupo.appendChild(b);
      });
      etapa.appendChild(grupo);
    } else if (p.tipo === 'texto') {
      campo = el('textarea', { 'class': 'tb-in', id: 'tb-campo', maxlength: String(MAX_TEXTO), rows: '4', 'aria-labelledby': 'tb-q', 'aria-describedby': p.dica ? 'tb-dica tb-n' : 'tb-n' });
      campo.value = estado.respostas[p.id] || '';
      var cont = el('div', { 'class': 'tb-n', id: 'tb-n' }, campo.value.length + ' de ' + MAX_TEXTO);
      campo.addEventListener('input', function () { cont.textContent = campo.value.length + ' de ' + MAX_TEXTO; });
      etapa.appendChild(campo); etapa.appendChild(cont);
    } else if (p.tipo === 'nome') {
      campo = el('input', { 'class': 'tb-in', id: 'tb-campo', type: 'text', name: 'name', autocomplete: 'name', maxlength: String(MAX_NOME), 'aria-labelledby': 'tb-q', 'aria-describedby': 'tb-dica' });
      campo.value = estado.respostas.nome || '';
      etapa.appendChild(campo);
    } else if (p.tipo === 'whatsapp') {
      campo = el('input', { 'class': 'tb-in', id: 'tb-campo', type: 'tel', name: 'tel', inputmode: 'tel', autocomplete: 'tel-national', maxlength: '20', 'aria-labelledby': 'tb-q', 'aria-describedby': 'tb-dica' });
      campo.value = estado.respostas.whatsapp || '';
      etapa.appendChild(campo);
    } else if (p.tipo === 'consentimento') {
      var lab = el('label', { 'class': 'tb-cons' });
      var cb = el('input', { type: 'checkbox', id: 'tb-consent', required: 'required' });
      cb.checked = estado.respostas.consentimento === true;
      var tx = el('span', {}, 'Autorizo a Koisa Linda a guardar estes dados para processos seletivos. ');
      tx.appendChild(el('a', { href: '/privacidade/', target: '_blank', rel: 'noopener' }, 'Privacidade'));
      lab.appendChild(cb); lab.appendChild(tx);
      etapa.appendChild(lab);
      campo = cb;
    }
    if (campo) {
      campo.addEventListener('keydown', function (e) { if (e.key === 'Enter' && campo.tagName !== 'TEXTAREA') { e.preventDefault(); avancar(); } });
      campo.addEventListener('input', function () { mostrarErro(''); });
    }
    btnVoltar.hidden = false;
    if (p.tipo !== 'opcao') {
      btnSeguir.hidden = false;
      btnSeguir.textContent = p.tipo === 'consentimento' ? 'Enviar' : 'Continuar';
    }
    if (foco) {
      try { (campo || h).focus({ preventScroll: false }); } catch (e) { /* ok */ }
    }
  }

  function desenharCargo(foco) {
    barra.style.width = '0%';
    var h = el('h3', { 'class': 'tb-q', id: 'tb-q', tabindex: '-1' }, 'Para qual vaga?');
    etapa.appendChild(h);
    var grupo = el('div', { 'class': 'tb-ops', role: 'group', 'aria-labelledby': 'tb-q' });
    [['vendas', 'Vendedor(a) com comissão'], ['costureira', 'Costureira']].forEach(function (o) {
      var b = el('button', { type: 'button', 'class': 'tb-op tb-cargo', 'aria-pressed': estado.cargo === o[0] ? 'true' : 'false' }, o[1]);
      b.addEventListener('click', function () { escolherCargo(o[0], true); });
      grupo.appendChild(b);
    });
    etapa.appendChild(grupo);
    if (foco) { try { h.focus(); } catch (e) {} }
  }

  function escolherCargo(cargo, foco) {
    if (estado.cargo !== cargo) { estado.cargo = cargo; estado.respostas = {}; }
    if (!estado.iniciou) { estado.iniciou = true; evento('trabalhe_inicio', { cargo: cargo }); }
    irPara(0, foco);
  }

  function ler(p) {
    var c = doc.getElementById(p.tipo === 'consentimento' ? 'tb-consent' : 'tb-campo');
    if (p.tipo === 'opcao') return estado.respostas[p.id];
    if (!c) return '';
    return p.tipo === 'consentimento' ? c.checked : c.value;
  }

  function validar(p, v) {
    if (p.tipo === 'opcao') return v ? '' : 'Escolha uma opção.';
    if (p.tipo === 'texto') return textoValido(v) ? '' : 'Escreva uma resposta curta, até ' + MAX_TEXTO + ' caracteres.';
    if (p.tipo === 'nome') return nomeValido(v) ? '' : 'Escreva nome e sobrenome.';
    if (p.tipo === 'whatsapp') return normalizarWhatsapp(v) ? '' : 'Confira o número: DDD mais 8 ou 9 dígitos.';
    if (p.tipo === 'consentimento') return v === true ? '' : 'Marque a caixa para enviar.';
    return '';
  }

  function avancar() {
    if (estado.enviando) return;
    var lista = passos(), p = lista[estado.i];
    if (!p) return;
    var v = ler(p), msg = validar(p, v);
    if (msg) { mostrarErro(msg); return; }
    if (p.tipo === 'texto' || p.tipo === 'nome') estado.respostas[p.id] = String(v).trim();
    else if (p.tipo === 'whatsapp') estado.respostas.whatsapp = String(v).trim();
    else if (p.tipo === 'consentimento') estado.respostas.consentimento = true;
    mostrarErro('');
    var nova = passos();
    if (p.tipo === 'consentimento') return enviar();
    irPara(Math.min(estado.i + 1, nova.length - 1));
  }

  function voltar() {
    if (estado.enviando) return;
    var lista = passos(), p = lista[estado.i];
    if (p && (p.tipo === 'texto' || p.tipo === 'nome' || p.tipo === 'whatsapp')) { var c = doc.getElementById('tb-campo'); if (c) estado.respostas[p.id] = c.value; }
    if (estado.i <= 0) { irPara(-1); return; }
    irPara(estado.i - 1);
  }

  function enviar() {
    estado.enviando = true;
    btnSeguir.disabled = true; btnVoltar.disabled = true;
    var rotulo = btnSeguir.textContent; btnSeguir.textContent = 'Enviando';
    var corpo = montarCorpo(estado, { hp: hp.value, pagina: root.location.pathname, search: root.location.search });
    var ctl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, TIMEOUT_MS);
    var opts = { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo), credentials: 'omit' };
    if (ctl) opts.signal = ctl.signal;
    root.fetch(ENDPOINT, opts).then(function (res) {
      if (!res.ok) throw new Error('http ' + res.status);
      return res.json();
    }).then(function (dado) {
      clearTimeout(timer);
      if (!dado || dado.ok !== true) throw new Error('resposta');
      concluir(dado, corpo.cargo);
    }).catch(function () {
      clearTimeout(timer);
      estado.enviando = false;
      btnSeguir.disabled = false; btnVoltar.disabled = false; btnSeguir.textContent = rotulo;
      mostrarErro('Não conseguimos enviar agora. Seus dados continuam aqui: tente de novo em instantes.');
    });
  }

  function concluir(dado, cargo) {
    estado.enviando = false;
    evento('trabalhe_envio', { cargo: cargo, proximo: String(dado.proximo || '') });
    form.textContent = '';
    form.classList.add('tb-ok');
    var box = el('div', { role: 'status', tabindex: '-1', id: 'tb-final' });
    var link = dado.proximo === 'whatsapp' ? linkSeguro(dado.link) : null;
    var texto;
    if (link) texto = 'Pronto! Agora me chama no WhatsApp por este botão, do número que você deixou. A Lara faz duas perguntas rápidas sobre suas vendas e já te passa os horários.';
    else if (dado.proximo === 'guardado') texto = 'Obrigada! Esta vaga é para quem já vende com meta e comissão. Seus dados ficam guardados para as próximas vagas da Koisa Linda.';
    else texto = 'Recebemos seus dados. Se o seu perfil combinar com o ateliê, a Koisa Linda chama você no WhatsApp.';
    box.appendChild(el('p', {}, texto));
    if (link) box.appendChild(el('a', { 'class': 'btn-pri', href: link, target: '_blank', rel: 'noopener' }, 'Chamar no WhatsApp'));
    form.appendChild(box);
    try { box.focus(); } catch (e) {}
  }

  btnSeguir.addEventListener('click', avancar);
  btnVoltar.addEventListener('click', voltar);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  Array.prototype.forEach.call(doc.querySelectorAll('[data-tb-cargo]'), function (b) {
    b.addEventListener('click', function () {
      escolherCargo(b.getAttribute('data-tb-cargo'), true);
      var s = doc.getElementById('candidatura'); if (s && s.scrollIntoView) s.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
  desenhar(false);
})(typeof window !== 'undefined' ? window : globalThis);
