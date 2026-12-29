/* Shree Krishna Packers and Movers - site scripts
   Contact details: update these placeholders before publishing. */
const SITE_CONFIG = {
  phone: '+917477672522',           // business phone (tel:)
  whatsapp: '917477672522',         // WhatsApp number, digits only, with country code
  email: 'YOUR_EMAIL@example.com'   // business email
};

document.addEventListener('DOMContentLoaded', function () {
  // Contact placeholders
  document.querySelectorAll('[data-phone]').forEach(function (el) { el.href = 'tel:' + SITE_CONFIG.phone; });
  document.querySelectorAll('[data-email]').forEach(function (el) { el.href = 'mailto:' + SITE_CONFIG.email; });
  document.querySelectorAll('[data-whatsapp]').forEach(function (el) {
    el.href = 'https://wa.me/' + SITE_CONFIG.whatsapp + '?text=' +
      encodeURIComponent('Hello Shree Krishna Packers and Movers, I would like a moving quote.');
  });

  // Mobile nav
  var hamb = document.getElementById('hamb');
  var links = document.getElementById('navlinks');
  if (hamb && links) hamb.addEventListener('click', function () { links.classList.toggle('open'); });

  // Year
  var y = document.getElementById('year'); if (y) y.textContent = new Date().getFullYear();

  // Toast helper
  var toast = document.getElementById('toast');
  function showToast(text) {
    if (!toast) return; toast.textContent = text; toast.classList.add('show');
    setTimeout(function () { toast.classList.remove('show'); }, 4000);
  }

  // Quotation form -> POST /api/enquiry
  var form = document.getElementById('quoteForm');
  var msg = document.getElementById('quoteMsg');
  var submitBtn = form ? form.querySelector('button[type=submit]') : null;
  function setMsg(ok, text) {
    if (!msg) return; msg.className = 'msg ' + (ok ? 'ok' : 'err'); msg.textContent = text;
  }
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var data = Object.fromEntries(new FormData(form).entries());
    if (!/^[6-9][0-9]{9}$/.test((data.phone || '').trim())) { setMsg(false, 'Please enter a valid 10-digit Indian mobile number.'); return; }
    if (!data.name || !data.movingFrom || !data.movingTo) { setMsg(false, 'Please fill in all required fields.'); return; }
    submitBtn.disabled = true; submitBtn.textContent = 'SUBMITTING...';
    fetch('/api/enquiry', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
    })
      .then(function (r) { return r.json().then(function (b) { return { ok: r.ok, body: b }; }); })
      .then(function (res) {
        if (res.ok) {
          setMsg(true, res.body.message || 'Thank you! Our team will contact you shortly.');
          form.reset();
          showToast('Enquiry submitted successfully.');
          var wa = 'https://wa.me/' + SITE_CONFIG.whatsapp + '?text=' + encodeURIComponent(
            'New enquiry - ' + data.name + ' (' + data.phone + ') from ' + data.movingFrom + ' to ' + data.movingTo + ', service: ' + (data.serviceType || '-'));
          window.open(wa, '_blank');
        } else {
          setMsg(false, res.body.message || 'Something went wrong. Please try again.');
        }
      })
      .catch(function () { setMsg(false, 'Could not reach the server. Please try again later.'); })
      .finally(function () { submitBtn.disabled = false; submitBtn.textContent = 'GET FREE QUOTE ↗'; });
  });

  // Cost estimator helper (indicative only)
  var calcBtn = document.getElementById('calcBtn');
  var estimate = document.getElementById('estimate');
  if (calcBtn) calcBtn.addEventListener('click', function () {
    if (estimate) estimate.style.display = 'block';
  });
});
