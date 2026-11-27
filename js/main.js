(() => {
  // ---- Destino de las solicitudes
  const CFG = window.AOS_CONFIG || {};                // se edita en js/config.js
  const CONTACT_EMAIL = CFG.email || 'errroraos404@gmail.com';
  const WHATSAPP_NUMBER = CFG.whatsapp || '34632180091';
  const modal = document.getElementById('requestModal');
  const form = document.getElementById('requestForm');
  const result = document.getElementById('formResult');
  const title = document.getElementById('modalTitle');
  const description = document.getElementById('modalDescription');
  const typeInput = document.getElementById('requestType');
  const toast = document.getElementById('toast');
  const menu = document.querySelector('.top-nav');
  const menuToggle = document.getElementById('mobileMenuToggle');

  const serviceInfo = {
    web: ['Solicitar página web', 'Describa el proyecto: objetivo, secciones necesarias y cualquier referencia que desee compartir.'],
    app: ['Solicitar aplicación a medida', 'Describa su negocio, las tareas que desea resolver y las funciones que debería incluir la aplicación.'],
    software: ['Software de AOS', 'Consulte disponibilidad, características y novedades de las aplicaciones desarrolladas por AOS.'],
    digital: ['Consultar solución digital', 'Indique qué proceso desea mejorar, automatizar o digitalizar.'],
    'mobile-repair': ['Reparación de móviles', 'Indique marca, modelo, avería y cualquier detalle relevante del dispositivo.'],
    'computer-repair': ['Reparación de ordenadores', 'Indique si es portátil o sobremesa, el modelo, los síntomas y cuándo comenzó el problema.'],
    maintenance: ['Mantenimiento técnico', 'Describa el equipo y el mantenimiento que necesita.'],
    'buy-phone': ['Consultar terminales disponibles', 'Indique qué modelo o características busca. La disponibilidad se confirmará de forma manual.'],
    'sell-phone': ['Vender un móvil', 'Indique marca, modelo, capacidad, estado estético, funcionamiento y reparaciones previas.'],
    valuation: ['Solicitar tasación', 'Facilite marca, modelo, capacidad, estado, salud de la batería (si procede) y accesorios incluidos.'],
    'phone-repair-order': ['Solicitar esta reparación', 'Revise el resumen y añada cualquier detalle. Le confirmaremos precio y plazo.'],
    'phone-repair-quote': ['Solicitar presupuesto de reparación', 'Cuéntenos qué le ocurre al móvil y le prepararemos un presupuesto personalizado.'],
    'computer-quote': ['Solicitar presupuesto de reparación', 'Revise el resumen y añada cualquier detalle. Le prepararemos un presupuesto personalizado para su equipo.'],
    'maintenance-quote': ['Solicitar presupuesto de mantenimiento', 'Revise el resumen y añada cualquier detalle. Le prepararemos un presupuesto personalizado.'],
    'techs-quote': ['Solicitar presupuesto', 'Describa su proyecto y le prepararemos una propuesta a medida.'],
    general: ['Contactar con AOS', 'Cuéntenos brevemente qué necesita y le responderemos lo antes posible.']
  };

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => toast.classList.remove('show'), 2800);
  }

  function openModal(type = 'general', prefill = '') {
    const info = serviceInfo[type] || serviceInfo.general;
    title.textContent = info[0];
    description.textContent = info[1];
    typeInput.value = type;
    form.hidden = false;
    result.hidden = true;
    form.reset();
    typeInput.value = type;
    if (prefill) form.elements.details.value = prefill;
    setBusy(false);
    checkContact();
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    setTimeout(() => modal.querySelector('input[name="name"]').focus(), 50);
  }

  function closeModal() {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-service]').forEach(button => {
    button.addEventListener('click', () => openModal(button.dataset.service, button.dataset.prefill || ''));
  });
  window.AosQuote = { open: openModal };           // lo usan los asistentes de las subpáginas
  document.getElementById('modalClose').addEventListener('click', closeModal);
  document.getElementById('modalCancel').addEventListener('click', closeModal);
  modal.addEventListener('click', event => { if (event.target === modal) closeModal(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && modal.classList.contains('is-open')) closeModal(); });

  // ---- Envío real: correo (FormSubmit) y WhatsApp (enlace wa.me con el mensaje ya escrito)
  const sendBtn = document.getElementById('sendMail');
  const waBtn = document.getElementById('sendWa');
  const resultTitle = document.getElementById('resultTitle');
  const resultText = document.getElementById('resultText');
  const resultDetail = document.getElementById('resultDetail');
  const resultWa = document.getElementById('resultWa');
  const resultMail = document.getElementById('resultMail');
  const sendLabel = sendBtn.innerHTML;

  function setBusy(busy) {
    sendBtn.disabled = busy; waBtn.disabled = busy;
    sendBtn.innerHTML = busy ? 'ENVIANDO… <span>…</span>' : sendLabel;
  }
  // se necesita al menos un correo o un teléfono para poder responder
  function checkContact() {
    const missing = !form.elements.email.value.trim() && !form.elements.phone.value.trim();
    form.elements.email.setCustomValidity(missing ? 'Indica un correo o un teléfono para poder responderte.' : '');
  }
  form.addEventListener('input', checkContact);

  function fields() {
    const d = new FormData(form);
    const type = d.get('requestType');
    return {
      service: serviceInfo[type]?.[0] || 'Consulta general',
      name: String(d.get('name') || '').trim(),
      email: String(d.get('email') || '').trim(),
      phone: String(d.get('phone') || '').trim(),
      details: String(d.get('details') || '').trim(),
      honey: d.get('_honey')
    };
  }
  function messageText(f) {
    return ['Buenos días, mi nombre es ' + f.name + '.', 'Servicio: ' + f.service, '', f.details, '',
      'Contacto: ' + [f.email, f.phone].filter(Boolean).join(' · '), '(Enviado desde la web de AOS BlackWeb)'].join('\n');
  }
  const waLink = f => 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(messageText(f));
  const mailLink = f => 'mailto:' + CONTACT_EMAIL + '?subject=' + encodeURIComponent('[AOS BlackWeb] ' + f.service + ' — ' + f.name) + '&body=' + encodeURIComponent(messageText(f));

  function showResult(kind, f, info) {
    form.hidden = true; result.hidden = false;
    resultWa.href = waLink(f);
    resultMail.hidden = kind !== 'error';
    if (resultDetail) {                                      // motivo técnico (solo cuando falla el envío)
      resultDetail.hidden = !(kind === 'error' && info && info.tried);
      if (!resultDetail.hidden) resultDetail.textContent = 'Detalle técnico: ' + info.tried.map(t => t.provider + ' → ' + t.detail).join(' · ');
    }
    if (kind === 'ok') {
      resultTitle.textContent = 'Solicitud enviada.';
      resultText.textContent = 'Hemos recibido su solicitud y le responderemos lo antes posible. Si es urgente, también puede escribirnos por WhatsApp.';
    } else if (kind === 'wa') {
      resultTitle.textContent = 'WhatsApp abierto.';
      resultText.textContent = 'Hemos abierto WhatsApp con el mensaje ya redactado. Solo tiene que pulsar enviar. Si no se ha abierto, utilice el botón inferior.';
    } else {
      resultTitle.textContent = 'No hemos podido enviar la solicitud.';
      resultText.textContent = 'Ha fallado el envío automático. Puede enviarla por correo electrónico o por WhatsApp con un clic: el mensaje ya está redactado.';
      resultMail.href = mailLink(f);
    }
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    checkContact();
    if (!form.reportValidity()) return;
    const f = fields();
    if (f.honey) { showResult('ok', f); return; }          // anti-bots: no se envía nada
    setBusy(true);
    let r;
    try { r = window.AosSend ? await window.AosSend.send(f) : { ok: false, tried: [{ provider: 'web', detail: 'falta js/send.js' }] }; }
    catch (e) { r = { ok: false, tried: [{ provider: 'web', detail: String(e) }] }; }
    showResult(r.ok ? 'ok' : 'error', f, r);
    setBusy(false);
  });

  waBtn.addEventListener('click', () => {
    if (!form.elements.name.reportValidity() || !form.elements.details.reportValidity()) return;
    const f = fields();
    window.open(waLink(f), '_blank', 'noopener');
    showResult('wa', f);
  });
  document.getElementById('resultClose').addEventListener('click', closeModal);

  menuToggle.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.textContent = open ? '×' : '☰';
  });
  menu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    menu.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.textContent = '☰';
  }));

  document.getElementById('currentYear').textContent = new Date().getFullYear();

  const revealTargets = document.querySelectorAll('.division-card, .product-feature, .product-upcoming, .process-grid > div, .contact-section');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.dataset.reveal = '';
        requestAnimationFrame(() => entry.target.classList.add('revealed'));
        revealObserver.unobserve(entry.target);
      }
    }), { threshold: .12 });
    revealTargets.forEach(el => revealObserver.observe(el));
  } else revealTargets.forEach(el => el.classList.add('revealed'));
})();
