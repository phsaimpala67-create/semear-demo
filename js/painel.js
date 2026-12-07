(function () {
  var S = window.Semear;
  var data = S.load();
  var editando = null;

  function $(sel) { return document.querySelector(sel); }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  var toastTimer;
  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }

  function gravar(msg) {
    if (S.save(data)) toast(msg || 'Salvo');
    else toast('Não foi possível salvar neste navegador');
    desenhar();
  }

  /* Abas */
  function irPara(nome) {
    document.querySelectorAll('.tab').forEach(function (t) { t.classList.toggle('on', t.id === 'tab-' + nome); });
    document.querySelectorAll('.tabs button').forEach(function (b) { b.classList.toggle('on', b.dataset.tab === nome); });
    window.scrollTo(0, 0);
  }
  document.querySelectorAll('.tabs button').forEach(function (b) {
    b.addEventListener('click', function () { fecharEdicao(); irPara(b.dataset.tab); });
  });

  /* Início */
  $('#abrir-aviso').addEventListener('click', function () {
    var f = $('#form-aviso');
    f.hidden = !f.hidden;
    if (!f.hidden) { $('#aviso-txt').value = data.avisoGeral || ''; $('#aviso-txt').focus(); }
  });
  $('#form-aviso').addEventListener('submit', function (e) {
    e.preventDefault();
    data.avisoGeral = $('#aviso-txt').value.trim();
    $('#form-aviso').hidden = true;
    gravar(data.avisoGeral ? 'Aviso publicado no site' : 'Aviso removido');
  });
  $('#tirar-aviso').addEventListener('click', function () {
    data.avisoGeral = '';
    $('#aviso-txt').value = '';
    $('#form-aviso').hidden = true;
    gravar('Aviso removido');
  });

  function desenharInicio() {
    var box = $('#semana');
    box.textContent = '';
    data.agenda.forEach(function (it) {
      var d = el('div', 'item');
      var c = el('div');
      c.appendChild(el('p', 't', it.dia + ', ' + it.hora + ' · ' + it.nome));
      if (!it.ativo) c.appendChild(el('p', 's', 'Fora da agenda'));
      else if (it.aviso) c.appendChild(el('p', 's av', 'Aviso ativo: ' + it.aviso));
      d.appendChild(c);
      d.appendChild(el('span', 'chip' + (it.ativo && !it.aviso ? '' : ' on'), !it.ativo ? 'Desligado' : it.aviso ? 'Aviso' : 'Normal'));
      box.appendChild(d);
    });
    if (S.ehUltimoDomingo(S.agora())) {
      $('#missoes-s').textContent = 'Hoje é o último domingo do mês: o aviso de missões está no ar.';
    }
  }

  /* Agenda */
  function desenharAgenda() {
    var box = $('#agenda-itens');
    box.textContent = '';
    data.agenda.forEach(function (it) {
      var b = el('button', 'item');
      b.type = 'button';
      var c = el('div');
      c.appendChild(el('p', 't', it.nome));
      c.appendChild(el('p', 's', it.dia + ', ' + it.hora + (it.aoVivo ? ' · ao vivo' : '')));
      if (it.aviso) c.appendChild(el('p', 's av', 'Aviso: ' + it.aviso));
      b.appendChild(c);
      b.appendChild(el('span', 'chip' + (it.ativo ? ' on' : ''), it.ativo ? 'Ativo' : 'Desligado'));
      b.addEventListener('click', function () { abrirEdicao(it.id); });
      box.appendChild(b);
    });
  }

  function abrirEdicao(id) {
    var it = data.agenda.filter(function (x) { return x.id === id; })[0];
    if (!it) return;
    editando = id;
    $('#ed-titulo').textContent = 'Editar: ' + it.nome;
    $('#ed-nome').value = it.nome;
    $('#ed-dia').value = it.dia;
    $('#ed-hora').value = it.hora;
    $('#ed-desc').value = it.desc || '';
    $('#ed-aviso').value = it.aviso || '';
    $('#ed-ativo').checked = !!it.ativo;
    $('#ed-vivo').checked = !!it.aoVivo;
    $('#agenda-vista').hidden = true;
    $('#form-agenda').hidden = false;
    window.scrollTo(0, 0);
  }
  function fecharEdicao() {
    editando = null;
    $('#form-agenda').hidden = true;
    $('#agenda-vista').hidden = false;
  }
  $('#ed-voltar').addEventListener('click', fecharEdicao);
  $('#form-agenda').addEventListener('submit', function (e) {
    e.preventDefault();
    var it = data.agenda.filter(function (x) { return x.id === editando; })[0];
    if (!it) return;
    it.nome = $('#ed-nome').value.trim() || it.nome;
    it.dia = $('#ed-dia').value.trim() || it.dia;
    it.hora = $('#ed-hora').value || it.hora;
    it.desc = $('#ed-desc').value.trim();
    it.aviso = $('#ed-aviso').value.trim();
    it.ativo = $('#ed-ativo').checked;
    it.aoVivo = $('#ed-vivo').checked;
    fecharEdicao();
    gravar('Agenda salva');
  });

  /* Eventos */
  function desenharEventos() {
    var box = $('#eventos-itens');
    box.textContent = '';
    if (!data.eventos.length) box.appendChild(el('p', 'p-sub', 'Nenhum evento cadastrado'));
    data.eventos.forEach(function (ev) {
      var d = el('div', 'item');
      var c = el('div');
      c.appendChild(el('p', 't', ev.titulo));
      var partes = [ev.data ? S.formatarData(ev.data) : 'Sem data'];
      if (ev.hora) partes.push(ev.hora);
      if (ev.local) partes.push(ev.local);
      c.appendChild(el('p', 's', partes.join(' · ') + (ev.exemplo ? ' · exemplo' : '')));
      d.appendChild(c);
      var rm = el('button', 'btn btn-line btn-peq', 'Remover');
      rm.type = 'button';
      rm.addEventListener('click', function () {
        data.eventos = data.eventos.filter(function (x) { return x.id !== ev.id; });
        gravar('Evento removido');
      });
      d.appendChild(rm);
      box.appendChild(d);
    });
  }
  $('#form-evento').addEventListener('submit', function (e) {
    e.preventDefault();
    var titulo = $('#ev-titulo').value.trim();
    if (!titulo) return;
    data.eventos.push({
      id: 'ev' + Date.now(), titulo: titulo,
      data: $('#ev-data').value, hora: $('#ev-hora').value,
      local: $('#ev-local').value.trim(), exemplo: false
    });
    e.target.reset();
    gravar('Evento adicionado');
  });

  /* Ajustes */
  function formatarFone(d) {
    var n = d.replace(/^55/, '');
    if (n.length === 11) return '(' + n.slice(0, 2) + ') ' + n.slice(2, 7) + '-' + n.slice(7);
    if (n.length === 10) return '(' + n.slice(0, 2) + ') ' + n.slice(2, 6) + '-' + n.slice(6);
    return n;
  }
  function desenharAjustes() {
    $('#aj-wa').value = (data.whatsapp || '').replace(/^55/, '');
    $('#aj-pix').value = data.pix;
  }
  $('#form-ajustes').addEventListener('submit', function (e) {
    e.preventDefault();
    var digitos = $('#aj-wa').value.replace(/\D/g, '');
    if (digitos.length < 10 || digitos.length > 11) { toast('Confira o número: DDD e telefone'); return; }
    data.whatsapp = '55' + digitos;
    data.whatsappLabel = formatarFone(digitos);
    data.pix = $('#aj-pix').value.trim() || data.pix;
    gravar('Ajustes salvos');
  });
  $('#restaurar').addEventListener('click', function () {
    if (!window.confirm('Voltar todos os dados para os exemplos originais?')) return;
    S.reset();
    data = S.load();
    fecharEdicao();
    desenhar();
    toast('Dados de exemplo restaurados');
  });

  function desenhar() {
    desenharInicio();
    desenharAgenda();
    desenharEventos();
    desenharAjustes();
  }
  desenhar();
})();
