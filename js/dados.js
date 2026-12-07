/*
  Dados do protótipo.
  Hoje ficam no localStorage do navegador (só para demonstração).
  No projeto final, este arquivo vira a leitura/gravação no Firestore.
*/
(function () {
  var KEY = 'semear-demo-v1';

  var defaults = {
    whatsapp: '5511962827682',
    whatsappLabel: '(11) 96282-7682',
    pix: '13.517.916/0001-65',
    avisoGeral: '',
    agenda: [
      { id: 'ebd', dia: 'Domingo', hora: '09:00', nome: 'Escola Bíblica Dominical', desc: '', ativo: true, aoVivo: false, aviso: '' },
      { id: 'culto1', dia: 'Domingo', hora: '10:00', nome: 'Culto', desc: '', ativo: true, aoVivo: false, aviso: '' },
      { id: 'culto2', dia: 'Domingo', hora: '18:00', nome: 'Culto', desc: 'Transmissão no YouTube e no Instagram', ativo: true, aoVivo: true, aviso: '' },
      { id: 'teologia', dia: 'Segunda', hora: '20:00', nome: 'Curso de Teologia', desc: 'Instituto Bíblico Semear', ativo: true, aoVivo: false, aviso: '' },
      { id: 'koinonia', dia: 'Quinta', hora: '20:00', nome: 'Culto de Koinonia', desc: 'Culto menos formal, que termina com café de comunhão.', ativo: true, aoVivo: false, aviso: '' }
    ],
    eventos: [
      { id: 'ev1', titulo: 'Cantata', data: '', hora: '', local: '', exemplo: true },
      { id: 'ev2', titulo: 'Culto de jovens', data: '', hora: '', local: '', exemplo: true }
    ]
  };

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return clone(defaults);
      return Object.assign(clone(defaults), JSON.parse(raw));
    } catch (e) {
      return clone(defaults);
    }
  }

  function save(d) {
    try { localStorage.setItem(KEY, JSON.stringify(d)); return true; }
    catch (e) { return false; }
  }

  function reset() {
    try { localStorage.removeItem(KEY); } catch (e) {}
  }

  /* Data e hora em Brasília, independente do fuso do aparelho. */
  function agora() {
    var f = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Sao_Paulo', year: 'numeric', month: 'numeric', day: 'numeric',
      hour: 'numeric', minute: 'numeric', hour12: false, weekday: 'short'
    });
    var p = {};
    f.formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    var dows = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return {
      y: +p.year, m: +p.month, d: +p.day,
      h: (+p.hour) % 24, min: +p.minute,
      dow: dows[p.weekday]
    };
  }

  function hojeISO(n) {
    function z(v) { return v < 10 ? '0' + v : '' + v; }
    return n.y + '-' + z(n.m) + '-' + z(n.d);
  }

  function ehUltimoDomingo(n) {
    var diasNoMes = new Date(n.y, n.m, 0).getDate();
    return n.dow === 0 && n.d + 7 > diasNoMes;
  }

  /* Domingo entre 17h45 e 20h30. */
  function janelaAoVivo(n) {
    if (n.dow !== 0) return false;
    var t = n.h * 60 + n.min;
    return t >= 17 * 60 + 45 && t <= 20 * 60 + 30;
  }

  function formatarData(iso) {
    if (!iso) return '';
    var p = iso.split('-');
    return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : iso;
  }

  window.Semear = {
    load: load, save: save, reset: reset,
    agora: agora, hojeISO: hojeISO,
    ehUltimoDomingo: ehUltimoDomingo, janelaAoVivo: janelaAoVivo,
    formatarData: formatarData
  };
})();
