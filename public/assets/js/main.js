/*
 * Kerpet: comportamiento del sitio, sin jQuery.
 * Antes: jQuery, 12 plugins de la plantilla, su main.js y modals.js (unos 700 KB).
 * Se carga con defer desde el <head>. El <head> pone la clase kerpet-js en <html>
 * para que las animaciones de entrada solo oculten elementos cuando hay JS.
 */
(function () {
  'use strict';

  /* ===== Menú móvil ===== */
  var menuToggle = document.querySelector('.cs_menu_toggle');
  var navList = document.getElementById('kerpet-nav-list');
  if (menuToggle && navList) {
    var setMenu = function (open) {
      navList.classList.toggle('kerpet-nav-open', open);
      menuToggle.classList.toggle('cs_toggle_active', open);
      menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuToggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    };
    menuToggle.addEventListener('click', function () {
      setMenu(!navList.classList.contains('kerpet-nav-open'));
    });
    // Al elegir una sección, se cierra el menú
    navList.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
  }

  /* ===== Header fijo: se esconde al bajar y aparece al subir =====
     Un solo listener de scroll, agrupado por frame. Solo lee scrollY. */
  var header = document.querySelector('.cs_sticky_header');
  if (header) {
    var headerLimit = header.offsetHeight + 30;
    var lastY = window.scrollY;
    var scrollQueued = false;
    var onScrollFrame = function () {
      scrollQueued = false;
      var y = window.scrollY;
      var sticky = y >= headerLimit;
      header.classList.toggle('cs_gescout_sticky', sticky);
      header.classList.toggle('cs_gescout_show', sticky && y < lastY);
      lastY = y;
    };
    window.addEventListener('scroll', function () {
      if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(onScrollFrame); }
    }, { passive: true });
  }

  /* ===== Tabs de establecimientos ===== */
  document.querySelectorAll('.cs_tabs').forEach(function (tabs) {
    var links = tabs.querySelectorAll('.cs_tab_links a');
    links.forEach(function (link) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        var target = tabs.querySelector(link.getAttribute('href'));
        if (!target) return;
        tabs.querySelectorAll('.cs_tab').forEach(function (panel) {
          panel.classList.toggle('active', panel === target);
        });
        links.forEach(function (other) {
          var li = other.closest('li');
          var on = other === link;
          li.classList.toggle('active', on);
          li.setAttribute('aria-selected', on ? 'true' : 'false');
        });
      });
    });
  });

  /* ===== Acordeón del FAQ: una pregunta abierta a la vez =====
     Cada pregunta es un <button> dentro del <h3>; el clic en todo el <h3> también abre. */
  document.querySelectorAll('.cs_accordian_wrap').forEach(function (wrap) {
    var items = wrap.querySelectorAll('.cs_accordian');
    var open = function (item) {
      items.forEach(function (other) {
        var on = other === item;
        other.classList.toggle('active', on);
        var btn = other.querySelector('.kerpet-accordion-btn');
        if (btn) btn.setAttribute('aria-expanded', on ? 'true' : 'false');
      });
    };
    items.forEach(function (item) {
      var head = item.querySelector('.cs_accordian_head');
      if (head) head.addEventListener('click', function () { open(item); });
    });
  });

  /* ===== Animaciones de entrada (antes WOW.js) ===== */
  var revealEls = document.querySelectorAll('.wow');
  var reveal = function (el) {
    if (el.dataset.wowDelay) el.style.animationDelay = el.dataset.wowDelay;
    el.classList.add('kerpet-visible');
  };
  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        reveal(entry.target);
        revealObserver.unobserve(entry.target);
      });
    });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(reveal);
  }

  /* ===== Modales (términos y privacidad) ===== */
  var openModal = function (type) {
    var modal = document.getElementById('modal-' + type);
    if (!modal) return;
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  };
  var closeModals = function () {
    document.querySelectorAll('.kerpet-modal-overlay.active').forEach(function (modal) {
      modal.classList.remove('active');
    });
    document.body.style.overflow = '';
  };
  document.querySelectorAll('[data-modal]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      openModal(el.getAttribute('data-modal'));
    });
  });
  document.querySelectorAll('[data-modal-close]').forEach(function (btn) {
    btn.addEventListener('click', closeModals);
  });
  document.querySelectorAll('.kerpet-modal-overlay').forEach(function (overlay) {
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) closeModals();
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeModals();
  });

  /* ===== Formulario de contacto (Web3Forms) ===== */
  var form = document.getElementById('cs_form');
  var result = document.getElementById('cs_result');
  if (form && result) {
    // El texto se inserta como texto (no HTML): puede venir de la respuesta de Web3Forms.
    var showResult = function (bg, color, icon, text) {
      var i = document.createElement('i');
      i.className = 'fa-solid ' + icon;
      i.style.marginRight = '8px';
      result.replaceChildren(i, ' ' + text);
      result.style.display = 'block';
      result.style.background = bg;
      result.style.color = color;
    };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = {};
      new FormData(form).forEach(function (value, key) { data[key] = value; });

      showResult('#eef1f8', '#556db4', 'fa-spinner fa-spin', 'Enviando mensaje...');

      fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data)
      })
        .then(function (response) {
          return response.json().catch(function () { return {}; }).then(function (json) {
            if (response.status === 200) {
              showResult('#d4edda', '#155724', 'fa-circle-check', '¡Mensaje enviado con éxito! Te contactaremos pronto.');
              form.reset();
            } else {
              showResult('#f8d7da', '#721c24', 'fa-circle-xmark', json.message || 'Error al enviar el mensaje. Intenta de nuevo.');
            }
          });
        })
        .catch(function () {
          showResult('#f8d7da', '#721c24', 'fa-circle-xmark', 'Error de conexión. Verifica tu internet e intenta de nuevo.');
        })
        .then(function () {
          setTimeout(function () { result.style.display = 'none'; }, 6000);
        });
    });
  }
})();
