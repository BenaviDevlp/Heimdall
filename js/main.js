(function () {
      'use strict';

      // ---------- CONFIG (edita aquí) ----------
      // Cambia este número al WhatsApp real de Santiago (formato internacional, solo dígitos).
      var WHATSAPP_NUMBER = '573000000000';
      var EMAIL = 'santiago.benavidez@email.com';

      // ---------- Helpers ----------
      function qs(sel, ctx) { return (ctx || document).querySelector(sel); }
      function qsa(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
      function normalizePhone(v) { return (v || '').replace(/\D/g, ''); }
      function waLink(message) {
        return 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(message);
      }

      // ---------- Footer / links ----------
      var yearEl = qs('#year');
      if (yearEl) yearEl.textContent = new Date().getFullYear();
      var footerWa = qs('#footer-whatsapp');
      if (footerWa) footerWa.href = waLink('Hola Santiago, quiero agendar una cita virtual para conocer cómo automatizar mi WhatsApp con IA.');
      var footerEmail = qs('#footer-email');
      if (footerEmail) { footerEmail.href = 'mailto:' + EMAIL; footerEmail.textContent = EMAIL; }
      var directWa = qs('#btn-whatsapp-direct');
      if (directWa) directWa.href = waLink('Hola Santiago, quiero información sobre la automatización de ventas por WhatsApp con IA para mi negocio.');

      // ---------- Mobile nav ----------
      var toggle = qs('#nav-toggle');
      var mobileNav = qs('#nav-mobile');
      function closeMobileNav() {
        if (!toggle || !mobileNav) return;
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Abrir menú');
        mobileNav.classList.remove('open');
      }
      function openMobileNav() {
        if (!toggle || !mobileNav) return;
        toggle.setAttribute('aria-expanded', 'true');
        toggle.setAttribute('aria-label', 'Cerrar menú');
        mobileNav.classList.add('open');
      }
      if (toggle && mobileNav) {
        toggle.addEventListener('click', function () {
          var isOpen = toggle.getAttribute('aria-expanded') === 'true';
          if (isOpen) closeMobileNav(); else openMobileNav();
        });
        qsa('[data-mobile-link]', mobileNav).forEach(function (link) {
          link.addEventListener('click', function () { closeMobileNav(); });
        });
        window.addEventListener('resize', function () {
          if (window.innerWidth > 980) closeMobileNav();
        });
      }

      // ---------- Scroll reveal (single orchestrated pass) ----------
      var revealEls = qsa('.reveal');
      if ('IntersectionObserver' in window) {
        var obs = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              obs.unobserve(entry.target);
            }
          });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
        revealEls.forEach(function (el, i) {
          // gentle stagger only for immediate hero pair
          if (el.closest('.hero')) {
            el.style.transitionDelay = (i * 90) + 'ms';
          }
          obs.observe(el);
        });
      } else {
        revealEls.forEach(function (el) { el.classList.add('is-visible'); });
      }

      // ---------- Tabs (rubro) ----------
      var tabData = {
        ferreterias: {
          label: 'Ferretería · consulta por WhatsApp',
          time: '07:42 a. m.',
          client: '"Buenos días, ¿manejan cemento gris por bulto y arena de pega? Necesito 30 bultos y 2 metros para una placa hoy."',
          agent: '"Buenos días. Sí tenemos disponible: cemento gris x 50 kg (42 bultos en stock) a $34.500 y arena de pega x m³ (disponible) a $88.000/m³. Para 30 bultos y 2 m³ el total estimado es $1.211.000. ¿Te lo separo y coordinamos entrega en obra?"',
          outcome: 'El pedido se registró en Excel como <strong>prioridad alta</strong> por volumen y se envió alerta al correo para confirmar despacho.',
          pills: [['stock verificado', 'pill-ok'], ['prioridad alta', 'pill-high']]
        },
        pinturerias: {
          label: 'Pinturería · nota de voz + foto',
          time: '06:55 p. m.',
          client: '"(Nota de voz) Buenas, necesito vinilo tipo 1 blanco para interior, 12 cuñetes de 5 galones. ¿Tienen y cuánto me sale? Te mando foto de la referencia que usé."',
          agent: '"Sí hay disponibilidad. Vinilo tipo 1 blanco interior, 5 galones: 18 unidades en stock a $189.000 c/u. Total por 12 cuñetes: $2.268.000. Si quieres, te lo dejo separado para recoger mañana o te cotizo despacho."',
          outcome: 'La solicitud quedó clasificada como <strong>cliente de alto valor</strong> por monto y se notificó al comercial para cerrar la venta al instante.',
          pills: [['stock verificado', 'pill-ok'], ['cliente alto valor', 'pill-vip']]
        },
        ecommerce: {
          label: 'E-commerce · seguimiento + compra',
          time: '10:26 p. m.',
          client: '"Hola, vi una freidora de aire en su tienda. ¿Tienen la de 5 litros en negro? Me urge saber si llega a Medellín y cuánto sale con envío."',
          agent: '"Sí, la freidora de aire 5 L negra está disponible (9 unidades). Precio: $329.900. Envío a Medellín: $14.900, entrega estimada 2 a 4 días hábiles. ¿Te comparto el link de pago para dejarla reservada?"',
          outcome: 'El agente respondió fuera de horario, resolvió la duda y dejó la conversación lista para cierre. El lead quedó registrado en Excel con seguimiento.',
          pills: [['stock verificado', 'pill-ok'], ['cierre en chat', 'pill-pending']]
        }
      };

      var tabButtons = qsa('.tab-btn[data-tab]');
      var panel = qs('#tab-panel');
      var sTag = qs('#scenario-tag');
      var sTime = qs('#scenario-time');
      var sClient = qs('#scenario-client');
      var sAgent = qs('#scenario-agent');
      var sOutcome = qs('#scenario-outcome');
      var sPills = qs('#scenario-pills');

      function renderTab(key, moveFocus) {
        var data = tabData[key];
        if (!data) return;
        tabButtons.forEach(function (btn) {
          var active = btn.getAttribute('data-tab') === key;
          btn.classList.toggle('active', active);
          btn.setAttribute('aria-selected', active ? 'true' : 'false');
          btn.setAttribute('tabindex', active ? '0' : '-1');
          if (active && moveFocus) btn.focus();
        });
        if (sTag) sTag.textContent = data.label;
        if (sTime) sTime.textContent = data.time;
        if (sClient) sClient.textContent = data.client;
        if (sAgent) sAgent.textContent = data.agent;
        if (sOutcome) sOutcome.innerHTML = data.outcome;
        if (sPills) {
          sPills.innerHTML = '';
          data.pills.forEach(function (p) {
            var span = document.createElement('span');
            span.className = 'pill ' + p[1];
            span.textContent = p[0];
            sPills.appendChild(span);
          });
        }
        if (panel) panel.setAttribute('aria-labelledby', 'tab-' + key);
      }

      tabButtons.forEach(function (btn, idx) {
        btn.addEventListener('click', function () {
          renderTab(btn.getAttribute('data-tab'), false);
        });
        btn.addEventListener('keydown', function (e) {
          var nextIdx = idx;
          if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); nextIdx = (idx + 1) % tabButtons.length; }
          else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); nextIdx = (idx - 1 + tabButtons.length) % tabButtons.length; }
          else if (e.key === 'Home') { e.preventDefault(); nextIdx = 0; }
          else if (e.key === 'End') { e.preventDefault(); nextIdx = tabButtons.length - 1; }
          else { return; }
          renderTab(tabButtons[nextIdx].getAttribute('data-tab'), true);
        });
      });

      // ---------- FAQ accordion ----------
      var faqButtons = qsa('.faq-q');
      faqButtons.forEach(function (btn) {
        var panelId = btn.getAttribute('aria-controls');
        var panelEl = panelId ? qs('#' + panelId) : null;
        if (panelEl && btn.getAttribute('aria-expanded') === 'true') {
          panelEl.style.maxHeight = panelEl.scrollHeight + 'px';
        }
        btn.addEventListener('click', function () {
          var expanded = btn.getAttribute('aria-expanded') === 'true';
          // close others
          faqButtons.forEach(function (other) {
            var otherPanel = qs('#' + other.getAttribute('aria-controls'));
            other.setAttribute('aria-expanded', 'false');
            if (otherPanel) otherPanel.style.maxHeight = '0px';
          });
          // toggle current
          if (!expanded && panelEl) {
            btn.setAttribute('aria-expanded', 'true');
            panelEl.style.maxHeight = panelEl.scrollHeight + 'px';
          }
        });
      });
      window.addEventListener('resize', function () {
        faqButtons.forEach(function (btn) {
          if (btn.getAttribute('aria-expanded') === 'true') {
            var p = qs('#' + btn.getAttribute('aria-controls'));
            if (p) p.style.maxHeight = p.scrollHeight + 'px';
          }
        });
      });

      // ---------- Modal ----------
      var modal = qs('#modal-cita');
      var modalBackdrop = qs('#modal-backdrop');
      var modalClose = qs('#modal-close');
      var openers = qsa('[data-open-modal="cita"]');
      var lastFocus = null;

      function getFocusable(container) {
        return qsa('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])', container)
          .filter(function (el) { return !el.disabled && el.offsetParent !== null; });
      }
      function openModal(e) {
        if (e) e.preventDefault();
        if (!modal) return;
        lastFocus = document.activeElement;
        modal.classList.add('open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        closeMobileNav();
        var focusables = getFocusable(modal);
        if (focusables.length) focusables[0].focus();
      }
      function closeModal() {
        if (!modal) return;
        modal.classList.remove('open');
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
      }
      openers.forEach(function (el) { el.addEventListener('click', openModal); });
      var openModalCta = qs('#btn-open-modal-cta');
      if (openModalCta) openModalCta.addEventListener('click', openModal);
      if (modalBackdrop) modalBackdrop.addEventListener('click', closeModal);
      if (modalClose) modalClose.addEventListener('click', closeModal);
      document.addEventListener('keydown', function (e) {
        if (!modal || !modal.classList.contains('open')) return;
        if (e.key === 'Escape') { e.preventDefault(); closeModal(); return; }
        if (e.key === 'Tab') {
          var focusables = getFocusable(modal);
          if (!focusables.length) return;
          var first = focusables[0];
          var last = focusables[focusables.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
      });

      // ---------- Form validation + WhatsApp submit ----------
      function getField(form, name) { return form.querySelector('[name="' + name + '"]'); }
      function showError(form, name, msg) {
        var field = getField(form, name);
        var wrap = field ? field.closest('.field') : null;
        var err = form.querySelector('#err-' + name);
        if (wrap) wrap.classList.toggle('has-error', !!msg);
        if (err) err.textContent = msg || '';
        if (field) field.setAttribute('aria-invalid', msg ? 'true' : 'false');
      }
      function clearFeedback(el) { if (el) { el.className = 'form-feedback'; el.textContent = ''; } }
      function setFeedback(el, type, msg) { if (el) { el.className = 'form-feedback show ' + type; el.textContent = msg; } }

      function validateForm(form, prefix) {
        // prefix '' for main, '_m' for modal
        var n = getField(form, 'nombre' + prefix);
        var e = getField(form, 'empresa' + prefix);
        var r = getField(form, 'rubro' + prefix);
        var w = getField(form, 'whatsapp' + prefix);
        var ok = true;
        var nameVal = n ? n.value.trim() : '';
        var empVal = e ? e.value.trim() : '';
        var rubVal = r ? r.value.trim() : '';
        var waVal = w ? w.value.trim() : '';
        var waDigits = normalizePhone(waVal);

        if (nameVal.length < 2) { showError(form, 'nombre' + prefix, 'Escribe tu nombre.'); ok = false; }
        else showError(form, 'nombre' + prefix, '');
        if (empVal.length < 2) { showError(form, 'empresa' + prefix, 'Escribe el nombre de tu empresa.'); ok = false; }
        else showError(form, 'empresa' + prefix, '');
        if (!rubVal) { showError(form, 'rubro' + prefix, 'Selecciona un rubro.'); ok = false; }
        else showError(form, 'rubro' + prefix, '');
        if (waDigits.length < 7 || waDigits.length > 15) { showError(form, 'whatsapp' + prefix, 'Escribe un número de WhatsApp válido.'); ok = false; }
        else showError(form, 'whatsapp' + prefix, '');

        return { ok: ok, nombre: nameVal, empresa: empVal, rubro: rubVal, whatsapp: waVal };
      }

      function bindForm(formId, feedbackId, prefix) {
        var form = qs('#' + formId);
        var feedback = qs('#' + feedbackId);
        if (!form) return;
        // live clear on input
        ['nombre','empresa','rubro','whatsapp'].forEach(function (base) {
          var name = base + prefix;
          var field = getField(form, name);
          if (!field) return;
          var evt = field.tagName === 'SELECT' ? 'change' : 'input';
          field.addEventListener(evt, function () { showError(form, name, ''); clearFeedback(feedback); });
        });

        form.addEventListener('submit', function (e) {
          e.preventDefault();
          clearFeedback(feedback);
          var result = validateForm(form, prefix);
          if (!result.ok) {
            setFeedback(feedback, 'error', 'Revisa los campos marcados para poder agendar tu cita.');
            var firstInvalid = form.querySelector('[aria-invalid="true"]');
            if (firstInvalid) firstInvalid.focus();
            return;
          }
          var message = 'Hola Santiago, quiero agendar una cita virtual.\n\n'
            + 'Nombre: ' + result.nombre + '\n'
            + 'Empresa: ' + result.empresa + '\n'
            + 'Rubro: ' + result.rubro + '\n'
            + 'WhatsApp: ' + result.whatsapp + '\n\n'
            + 'Me gustaría conocer cómo automatizar mis ventas por WhatsApp con IA.';
          setFeedback(feedback, 'success', 'Listo. Te estoy redirigiendo a WhatsApp con tu mensaje preparado.');
          window.open(waLink(message), '_blank', 'noopener');
          form.reset();
          ['nombre','empresa','rubro','whatsapp'].forEach(function (base) { showError(form, base + prefix, ''); });
        });
      }

      bindForm('cita-form', 'form-feedback', '');
      bindForm('cita-form-modal', 'form-feedback-modal', '_m');
    })();
