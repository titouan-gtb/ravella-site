// Commun à toutes les pages : thème Automatique / Clair / Sombre, menu du téléphone, formulaires.
// Le thème choisi est appliqué avant l'affichage par un petit script dans <head> (pas de flash).
// Sans ce fichier, la page suit le réglage de l'appareil et les liens du menu restent visibles.
(function () {
  var doc = document.documentElement;
  doc.classList.add('js');
  var KEY = 'ravella-theme';
  var EMAIL = 'ravella.officiel@gmail.com';

  // ---------- Thème ----------
  var LABELS = {
    auto: 'Thème : automatique. Passer en clair',
    light: 'Thème : clair. Passer en sombre',
    dark: 'Thème : sombre. Revenir en automatique',
  };
  var NEXT = { auto: 'light', light: 'dark', dark: 'auto' };
  function current() {
    return doc.getAttribute('data-theme-choice') || 'auto';
  }
  // Les captures de l'appli existent en clair et en sombre (<picture>) : elles suivent aussi le bouton.
  function syncPictures(choice) {
    document.querySelectorAll('source[data-theme-source]').forEach(function (s) {
      s.media = choice === 'dark' ? 'all' : choice === 'light' ? 'not all' : '(prefers-color-scheme: dark)';
    });
  }
  function apply(choice) {
    doc.setAttribute('data-theme-choice', choice);
    if (choice === 'auto') doc.removeAttribute('data-theme');
    else doc.setAttribute('data-theme', choice);
    var btn = document.querySelector('.theme-toggle');
    if (btn) btn.setAttribute('aria-label', LABELS[choice]);
    syncPictures(choice);
    try {
      if (choice === 'auto') localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, choice);
    } catch (e) {}
  }
  syncPictures(current());
  var toggle = document.querySelector('.theme-toggle');
  if (toggle) {
    toggle.setAttribute('aria-label', LABELS[current()]);
    toggle.addEventListener('click', function () {
      apply(NEXT[current()]);
    });
  }

  // ---------- Menu du téléphone ----------
  var top = document.querySelector('.top');
  var menuBtn = document.querySelector('.menu-toggle');
  if (top && menuBtn) {
    var setOpen = function (open) {
      top.classList.toggle('open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    };
    menuBtn.addEventListener('click', function () {
      setOpen(!top.classList.contains('open'));
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && top.classList.contains('open')) {
        setOpen(false);
        menuBtn.focus();
      }
    });
    top.querySelectorAll('.menu a').forEach(function (a) {
      a.addEventListener('click', function () {
        setOpen(false);
      });
    });
  }

  // ---------- Formulaires (liste d'attente, contact partenaire) ----------
  var MSG = {
    required: 'Ce champ est obligatoire.',
    email: 'Cette adresse e-mail semble incomplète.',
    consent: 'Coche la case pour qu’on puisse te recontacter.',
    offline: 'Pas de connexion. Vérifie ton réseau et réessaie.',
    error: 'Un problème est survenu de notre côté. Réessaie dans un instant.',
    tooMany: 'Plusieurs envois d’affilée : réessaie dans une heure.',
    closed: 'Le formulaire ouvre bientôt. En attendant : ' + EMAIL,
    sent: {
      'liste-attente': 'C’est noté. On t’écrit au lancement.',
      'contact-partenaire': 'Merci, c’est envoyé. On revient vers toi par e-mail ou par téléphone.',
    },
  };
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  // Envoi à Supabase (fonction public.site_submit, migration 20261201100000_site_contacts).
  // L'adresse et la clé PUBLIQUE viennent de assets/config.js ; sans elles (null), le formulaire
  // affiche « ouvre bientôt » et n'envoie rien. Renvoie une promesse de 'sent' ou 'closed', ou
  // rejette avec 'offline', 'email', 'tooMany' ou 'error'.
  var TYPES = {
    'Lieu de soirée': 'lieu',
    'Organisateur de soirées': 'organisateur',
    'Club ou événement sportif': 'sport',
    'Asso étudiante': 'asso',
    Autre: 'autre',
  };
  function submitForm(name, data) {
    var cfg = window.RAVELLA_SITE_CONFIG;
    if (!cfg || !cfg.url || !cfg.key || !window.fetch) return Promise.resolve('closed');
    var form = name === 'contact-partenaire' ? 'partner' : 'waitlist';
    var payload =
      form === 'partner'
        ? {
            email: data.email,
            name: data.nom,
            organisation: data.etablissement,
            org_type: TYPES[data.type] || 'autre',
            city: data.ville,
            phone: data.telephone,
            message: data.message,
            consent: data.consentement === true,
          }
        : { email: data.email };
    return fetch(cfg.url.replace(/\/$/, '') + '/rest/v1/rpc/site_submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: cfg.key,
        Authorization: 'Bearer ' + cfg.key,
      },
      body: JSON.stringify({ form: form, payload: payload }),
    }).then(
      function (res) {
        if (res.ok) return 'sent';
        return res
          .json()
          .catch(function () {
            return {};
          })
          .then(function (body) {
            var m = (body && body.message) || '';
            if (m.indexOf('site_bad_email') >= 0) throw 'email';
            if (m.indexOf('site_too_many') >= 0) throw 'tooMany';
            throw 'error';
          });
      },
      function () {
        throw 'offline';
      },
    );
  }

  function setError(input, text) {
    var box = document.getElementById(input.id + '-err');
    input.setAttribute('aria-invalid', text ? 'true' : 'false');
    if (box) {
      box.textContent = text || '';
      box.hidden = !text;
    }
  }
  function check(input) {
    if (input.type === 'checkbox') return input.required && !input.checked ? MSG.consent : '';
    var v = input.value.trim();
    if (input.required && !v) return MSG.required;
    if (input.type === 'email' && v && !EMAIL_RE.test(v)) return MSG.email;
    return '';
  }
  document.querySelectorAll('form.site-form').forEach(function (form) {
    var name = form.getAttribute('data-form');
    var status = form.querySelector('.form-status');
    var inputs = Array.prototype.slice.call(form.querySelectorAll('input, select, textarea')).filter(function (el) {
      return el.name !== 'site_web';
    });
    inputs.forEach(function (el) {
      var ev = el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'blur';
      el.addEventListener(ev, function () {
        if (el.getAttribute('aria-invalid') === 'true') setError(el, check(el));
      });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      status.textContent = '';
      status.className = 'form-status';
      var first = null;
      inputs.forEach(function (el) {
        var msg = check(el);
        setError(el, msg);
        if (msg && !first) first = el;
      });
      if (first) {
        first.focus();
        return;
      }
      // Robot : le champ caché est rempli. On fait comme si c'était envoyé, sans rien envoyer.
      var trap = form.querySelector('[name="site_web"]');
      if (trap && trap.value) {
        status.textContent = MSG.sent[name];
        return;
      }
      var data = {};
      inputs.forEach(function (el) {
        data[el.name] = el.type === 'checkbox' ? el.checked : el.value.trim();
      });
      var btn = form.querySelector('[type="submit"]');
      btn.disabled = true;
      submitForm(name, data)
        .then(function (result) {
          if (result === 'sent') {
            status.textContent = MSG.sent[name];
            form.reset();
          } else {
            status.textContent = MSG.closed;
            status.classList.add('is-info');
          }
        })
        .catch(function (why) {
          status.textContent =
            why === 'offline' || !navigator.onLine
              ? MSG.offline
              : why === 'email'
                ? MSG.email
                : why === 'tooMany'
                  ? MSG.tooMany
                  : MSG.error;
        })
        .then(function () {
          btn.disabled = false;
        });
    });
  });
})();
