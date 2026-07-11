(function () {
  'use strict';

  /* =========================================================
     LOADER
  ========================================================= */
  window.addEventListener('load', function () {
    var loader = document.getElementById('loader');
    setTimeout(function () {
      loader.classList.add('hide');
    }, 500);
  });

  /* =========================================================
     THEME (claro/escuro) com persistência
  ========================================================= */
  var root = document.documentElement;
  var themeToggle = document.getElementById('themeToggle');
  var storedTheme = localStorage.getItem('erb-theme');
  var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    localStorage.setItem('erb-theme', theme);
  }

  applyTheme(storedTheme || (prefersDark ? 'dark' : 'dark'));

  themeToggle.addEventListener('click', function () {
    var current = root.getAttribute('data-theme');
    var next = current === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    themeToggle.style.transform = 'scale(0.85) rotate(180deg)';
    setTimeout(function () { themeToggle.style.transform = ''; }, 300);
  });

  /* =========================================================
     HEADER: fade in/out ao rolar + fundo com blur
  ========================================================= */
  var header = document.getElementById('siteHeader');
  var lastScroll = window.scrollY;
  var scrollTicking = false;

  function handleHeaderScroll() {
    var current = window.scrollY;

    header.classList.toggle('scrolled', current > 40);

    if (current > lastScroll && current > 140) {
      header.classList.add('hide-header');
    } else {
      header.classList.remove('hide-header');
    }

    lastScroll = current;
    scrollTicking = false;
  }

  window.addEventListener('scroll', function () {
    if (!scrollTicking) {
      requestAnimationFrame(handleHeaderScroll);
      scrollTicking = true;
    }
  }, { passive: true });

  /* =========================================================
     MENU MOBILE
  ========================================================= */
  var navToggle = document.getElementById('navToggle');
  var navMobile = document.getElementById('navMobile');

  navToggle.addEventListener('click', function () {
    var isOpen = navMobile.classList.toggle('open');
    navToggle.classList.toggle('open', isOpen);
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });

  document.querySelectorAll('.nav-mobile .nav-link').forEach(function (link) {
    link.addEventListener('click', function () {
      navMobile.classList.remove('open');
      navToggle.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });

  /* =========================================================
     ACTIVE NAV LINK conforme a seção visível
  ========================================================= */
  var sections = document.querySelectorAll('main section[id]');
  var navLinks = document.querySelectorAll('.nav-link');

  var sectionObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        var id = entry.target.getAttribute('id');
        navLinks.forEach(function (link) {
          link.classList.toggle('active', link.getAttribute('href') === '#' + id);
        });
      }
    });
  }, { rootMargin: '-45% 0px -45% 0px' });

  sections.forEach(function (section) { sectionObserver.observe(section); });

  /* =========================================================
     SCROLL REVEAL (fade-up com stagger)
  ========================================================= */
  var revealEls = document.querySelectorAll('[data-reveal]');

  var revealObserver = new IntersectionObserver(function (entries, obs) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  revealEls.forEach(function (el, i) {
    if (!el.style.getPropertyValue('--d')) {
      el.style.setProperty('--d', (i % 4));
    }
    revealObserver.observe(el);
  });

  /* =========================================================
     CONTADORES ANIMADOS (hero stats)
  ========================================================= */
  var counters = document.querySelectorAll('[data-count]');

  function animateCounter(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var suffix = el.getAttribute('data-suffix') || '';
    var duration = 1400;
    var start = null;

    function step(timestamp) {
      if (!start) start = timestamp;
      var progress = Math.min((timestamp - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target) + suffix;
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target + suffix;
    }
    requestAnimationFrame(step);
  }

  var counterObserver = new IntersectionObserver(function (entries, obs) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });

  counters.forEach(function (el) { counterObserver.observe(el); });

  /* =========================================================
     BARRAS DE HABILIDADE animadas
  ========================================================= */
  var skillFills = document.querySelectorAll('.skill-fill');

  var skillObserver = new IntersectionObserver(function (entries, obs) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        var el = entry.target;
        el.style.width = el.getAttribute('data-width') + '%';
        obs.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  skillFills.forEach(function (el) { skillObserver.observe(el); });

  /* =========================================================
     CURSOR GLOW (decorativo, segue o mouse)
  ========================================================= */
  var glow = document.getElementById('cursorGlow');
  window.addEventListener('mousemove', function (e) {
    glow.style.left = e.clientX + 'px';
    glow.style.top = e.clientY + 'px';
  });

  /* =========================================================
     TOAST helper
  ========================================================= */
  var toast = document.getElementById('toast');
  var toastTimer = null;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('show');
    }, 3400);
  }

  /* =========================================================
     NEWSLETTER FORM (validação + feedback local)
  ========================================================= */
  var newsletterForm = document.getElementById('newsletterForm');
  var newsletterMsg = document.getElementById('newsletterMsg');

  newsletterForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var emailInput = document.getElementById('newsletterEmail');
    var email = emailInput.value.trim();
    var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      newsletterMsg.textContent = 'Informe um e-mail válido.';
      newsletterMsg.className = 'form-msg error';
      emailInput.focus();
      return;
    }

    newsletterMsg.textContent = 'Inscrição confirmada! Em breve novidades sobre custos e orçamento.';
    newsletterMsg.className = 'form-msg success';
    showToast('Inscrição na newsletter realizada com sucesso.');
    newsletterForm.reset();
  });

  /* =========================================================
     CONTACT FORM (validação + feedback local)
  ========================================================= */
  var contactForm = document.getElementById('contactForm');
  var contactMsg = document.getElementById('contactMsg');

  contactForm.addEventListener('submit', function (e) {
    e.preventDefault();

    var name = document.getElementById('name').value.trim();
    var email = document.getElementById('email').value.trim();
    var subject = document.getElementById('subject').value.trim();
    var message = document.getElementById('message').value.trim();
    var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!name || !subject || !message || !emailRegex.test(email)) {
      contactMsg.textContent = 'Preencha todos os campos corretamente antes de enviar.';
      contactMsg.className = 'form-msg error';
      return;
    }

    contactMsg.textContent = 'Mensagem enviada! Retorno em breve, ' + name.split(' ')[0] + '.';
    contactMsg.className = 'form-msg success';
    showToast('Mensagem enviada com sucesso.');
    contactForm.reset();
  });

  /* =========================================================
     ANO NO FOOTER
  ========================================================= */
  document.getElementById('year').textContent = new Date().getFullYear();

})();
