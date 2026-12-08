/* parche.js - correcciones para index.html (EPP y Clima). Cada arreglo es independiente:
   si uno falla, la app sigue funcionando igual. */
(function () {
  'use strict';
  function safe(f) { try { f(); } catch (e) {} }
  function $(s) { return document.querySelector(s); }

  /* 1. Fechas sin hora (AAAA-MM-DD) se mostraban un día antes (ej. 28-02 salía 27-02) */
  safe(function () {
    var orig = Date.prototype.toLocaleDateString;
    Date.prototype.toLocaleDateString = function (loc, opt) {
      if (this.getTime() % 86400000 === 0) {
        opt = Object.assign({}, opt || {}, { timeZone: 'UTC' });
      }
      return orig.call(this, loc, opt);
    };
  });

  /* 2. Permiso de alto riesgo: el término debe ser posterior al inicio */
  safe(function () {
    function malo() {
      var a = $('#pInicio'), b = $('#pTermino');
      return !!(a && b && a.value && b.value && b.value <= a.value);
    }
    var aviso = document.createElement('p');
    aviso.className = 'lockerr hide';
    aviso.textContent = 'El término debe ser posterior al inicio.';
    var t = $('#pTermino'), fila = t && t.closest('.two');
    if (fila && fila.parentNode) fila.parentNode.insertBefore(aviso, fila.nextSibling);
    function act() { aviso.classList.toggle('hide', !malo()); }
    ['#pInicio', '#pTermino'].forEach(function (s) {
      var e = $(s);
      if (e) { e.addEventListener('input', act); e.addEventListener('change', act); }
    });
    window.addEventListener('click', function (e) {
      var x = e.target;
      if (x && x.closest && x.closest('#pConfirm') && malo()) {
        e.stopImmediatePropagation(); e.preventDefault(); act();
        if (aviso.scrollIntoView) aviso.scrollIntoView({ block: 'center' });
      }
    }, true);
  });

  /* 3. PDF: el pie de página largo se pisaba con "Página 1 de 1" */
  safe(function () {
    var ns = window.jspdf;
    if (!ns || !ns.jsPDF) return;
    var Orig = ns.jsPDF;
    function Nuevo() {
      var d = new (Function.prototype.bind.apply(Orig, [null].concat([].slice.call(arguments))))();
      var t = d.text;
      d.text = function (s, x, y) {
        var a = [].slice.call(arguments);
        if (typeof s === 'string' && y === 290 && /^(Registro electr|VERSI)/.test(s)) {
          a[0] = d.splitTextToSize(s, 150); a[2] = 287;
        }
        return t.apply(d, a);
      };
      return d;
    }
    Nuevo.prototype = Orig.prototype;
    Object.keys(Orig).forEach(function (k) { Nuevo[k] = Orig[k]; });
    ns.jsPDF = Nuevo;
  });

  /* 4. Herramientas de prueba: solo visibles con la licencia personal */
  safe(function () {
    function sync() {
      var h = $('#hObra'), dev = !!(h && /licencia personal/i.test(h.textContent));
      ['#btnDemo', '#btnDemoOff'].forEach(function (s) {
        var b = $(s); if (b) b.classList.toggle('hide', !dev);
      });
      var sm = $('#tab-informe details summary');
      if (sm && /herramientas de prueba/i.test(sm.textContent)) sm.textContent = 'Respaldo y datos';
    }
    sync(); setInterval(sync, 2000);
  });

  /* 5. Informe: las tablas largas se cortaban a la derecha */
  safe(function () {
    var st = document.createElement('style');
    st.textContent = '#informe .tblwrap th,#informe .tblwrap td{white-space:normal;vertical-align:top}';
    document.head.appendChild(st);
  });
})();
