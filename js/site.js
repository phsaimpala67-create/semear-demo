(function () {
  document.documentElement.classList.add('js');

  var S = window.Semear;
  var data = S.load();
  var agora = S.agora();
  var params = new URLSearchParams(location.search);

  /* ?missoes=1 e ?aovivo=1 forçam os dois estados, para demonstração. */
  var ultimoDomingo = params.get('missoes') === '1' || S.ehUltimoDomingo(agora);
  var aoVivoAgora = (!ultimoDomingo && S.janelaAoVivo(agora)) || params.get('aovivo') === '1';

  function $(sel) { return document.querySelector(sel); }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  /* Cabeçalho: fica sólido ao rolar; menu no celular */
  var top = $('#topo');
  function onScroll() { top.classList.toggle('solid', window.scrollY > 40); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var burger = $('#burger');
  var menu = $('#menu');
  burger.addEventListener('click', function () {
    var aberto = menu.classList.toggle('open');
    burger.setAttribute('aria-expanded', aberto ? 'true' : 'false');
  });
  menu.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') {
      menu.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false');
    }
  });

  /* Aviso geral (vem do "Aviso rápido" do painel) */
  var aviso = $('#aviso');
  if (data.avisoGeral) {
    aviso.textContent = data.avisoGeral;
    aviso.hidden = false;
  }

  /* Topo: ao vivo ou cultos anteriores */
  var btnAssistir = $('#btn-assistir');
  if (aoVivoAgora) {
    $('#pill-txt').textContent = 'Ao vivo agora';
    btnAssistir.textContent = 'Assistir ao vivo';
    btnAssistir.href = 'https://www.youtube.com/@SemearSuzano/live';
    btnAssistir.className = 'btn btn-gold';
    $('.acoes .btn-gold').className = 'btn btn-line';
  }

  /* Agenda, agrupada por dia */
  var lista = $('#agenda-lista');
  var ordem = [];
  var porDia = {};
  data.agenda.forEach(function (it) {
    if (!it.ativo) return;
    if (!porDia[it.dia]) { porDia[it.dia] = []; ordem.push(it.dia); }
    porDia[it.dia].push(it);
  });
  ordem.forEach(function (dia) {
    lista.appendChild(el('h3', 'dia', dia));
    porDia[dia].forEach(function (it) {
      var linha = el('div', 'linha');
      linha.appendChild(el('span', 'hora', it.hora));
      var corpo = el('div');
      var nome = el('p', 'nome', it.nome);
      if (it.aoVivo) nome.appendChild(el('span', 'tag-live', 'AO VIVO'));
      corpo.appendChild(nome);
      if (it.desc) corpo.appendChild(el('p', 'desc', it.desc));
      if (it.aviso) corpo.appendChild(el('div', 'nota-item', it.aviso));
      if (it.aoVivo && ultimoDomingo) {
        corpo.appendChild(el('div', 'nota-item', 'Hoje não haverá transmissão: é o dia de conscientização missionária.'));
      }
      linha.appendChild(corpo);
      lista.appendChild(linha);
    });
  });

  /* Eventos: esconde os que já passaram */
  var hoje = S.hojeISO(agora);
  var eventos = data.eventos.filter(function (ev) { return !ev.data || ev.data >= hoje; });
  var boxEv = $('#eventos-lista');
  if (!eventos.length) {
    boxEv.appendChild(el('p', 'nota', 'Em breve, novos eventos.'));
  }
  eventos.forEach(function (ev) {
    var c = el('article', 'card');
    c.appendChild(el('h3', null, ev.titulo));
    var partes = [];
    partes.push(ev.data ? S.formatarData(ev.data) : 'Data em breve');
    if (ev.hora) partes.push(ev.hora);
    if (ev.local) partes.push(ev.local);
    c.appendChild(el('p', null, partes.join(' · ')));
    if (ev.exemplo) c.appendChild(el('span', 'exemplo', 'Exemplo'));
    boxEv.appendChild(c);
  });

  /* Contribuição */
  $('#pix-chave').textContent = data.pix;
  if (ultimoDomingo) {
    $('#tag-hoje').hidden = false;
    $('#card-passos').classList.add('destaque');
  }

  var btnCopiar = $('#copiar');
  btnCopiar.addEventListener('click', function () {
    function feito() {
      btnCopiar.textContent = 'Copiado';
      setTimeout(function () { btnCopiar.textContent = 'Copiar chave'; }, 2000);
    }
    var texto = data.pix;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(texto).then(feito, function () { window.prompt('Copie a chave Pix:', texto); });
    } else {
      window.prompt('Copie a chave Pix:', texto);
    }
  });

  /* WhatsApp (número vem dos Ajustes do painel) */
  var numero = (data.whatsapp || '').replace(/\D/g, '');
  if (numero) {
    $('#wa-contato').href = 'https://wa.me/' + numero;
    $('#wa-flut').href = 'https://wa.me/' + numero + '?text=' +
      encodeURIComponent('Olá! Vim pelo site da Comunidade Cristã Semear.');
    $('#wa-label').textContent = data.whatsappLabel;
  }

  /* Entrada suave ao rolar */
  var alvos = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    alvos.forEach(function (a) { io.observe(a); });
  } else {
    alvos.forEach(function (a) { a.classList.add('in'); });
  }
})();
