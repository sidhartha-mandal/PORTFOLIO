(() => {
  'use strict';

  const config = window.PORTFOLIO_CONFIG || {};
  const projectLinks = config.projects || {};
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];

  // Current year in the footer.
  $('#currentYear').textContent = new Date().getFullYear();

  // Mobile navigation.
  const menuToggle = $('#menuToggle');
  const navLinks = $('#navLinks');
  const closeMenu = () => {
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation');
    navLinks.classList.remove('is-open');
  };

  menuToggle.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
    navLinks.classList.toggle('is-open', !isOpen);
  });

  $$('#navLinks a').forEach((link) => link.addEventListener('click', closeMenu));
  document.addEventListener('click', (event) => {
    if (!navLinks.contains(event.target) && !menuToggle.contains(event.target)) closeMenu();
  });

  // Scroll progress and active navigation state.
  const progress = $('#scrollProgress');
  const navAnchors = $$('#navLinks a[href^="#"]');
  const sections = navAnchors
    .map((anchor) => document.querySelector(anchor.getAttribute('href')))
    .filter(Boolean);

  const updateScrollUI = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const percentage = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    progress.style.width = `${Math.min(100, Math.max(0, percentage))}%`;

    let currentId = '';
    sections.forEach((section) => {
      if (section.getBoundingClientRect().top <= 150) currentId = section.id;
    });
    navAnchors.forEach((anchor) => {
      const active = anchor.getAttribute('href') === `#${currentId}`;
      anchor.classList.toggle('is-active', active);
    });
  };
  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  // Reveal content as it enters the viewport. Content stays visible without IntersectionObserver.
  const revealTargets = $$('.section-heading, .about-lead, .about-facts, .skill-card, .project-card, .education-card, .contact-main');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealTargets.forEach((element) => {
      element.classList.add('js-reveal');
      revealObserver.observe(element);
    });
  }

  // Project filtering.
  const filterButtons = $$('.filter-button');
  const projectCards = $$('.project-card');
  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const filter = button.dataset.filter;
      filterButtons.forEach((item) => {
        const active = item === button;
        item.classList.toggle('active', active);
        item.setAttribute('aria-pressed', String(active));
      });
      projectCards.forEach((card) => {
        const categories = card.dataset.category.split(' ');
        card.hidden = filter !== 'all' && !categories.includes(filter);
      });
    });
  });

  // Project content used by the details dialog. Keep descriptions aligned with the work actually completed.
  const projects = {
    payments: {
      eyebrow: '01 / IN PROGRESS',
      title: 'Payment Processing & Reconciliation',
      description: 'A Java Spring Boot backend project that simulates enterprise-level payment processing, refund management, ledger tracking, and financial reconciliation.This project aims to demonstrate how a payment processing system handles transactions, prevents duplicate payments, maintains financial records, and identifies discrepancies between internal transaction records and external settlement data.The system uses a simulated payment provider. No real money or banking transactions are involved.',
      highlights: [
        'Client Layer: Sends HTTP requests through REST APIs.',
        'Controller Layer: Receives requests and returns HTTP responses.',
        'Service Layer: Handles business logic and transaction processing.',
        'Repository Layer: Communicates with the database using Spring Data JPA.',
        'Database Layer: Stores customers, payments, refunds, ledger entries, and reconciliation records.',
        'Payment Provider Simulator: Simulates external payment gateway responses and settlement data.'
      ],
      tags: ['Java 21', 'Spring Boot', 'Spring Security and JWT', 'JPA / Hibernate', 'MySQL', ' Maven', 'JUnit 5 and Mockito', 'Git and GitHub', 'postman'],
      status: 'IN PROGRESS'
    },
    sales: {
      eyebrow: '02 / WEB APPLICATION',
      title: 'Sales Savvy',
      description: 'A Spring Boot e-commerce application. The current known implementation includes JWT-based login flows for admin and user roles.',
      highlights: [
        'Created separate admin and user login API flows.',
        'Used JWT as part of the authentication approach.',
        'Practised organizing backend functionality into a Spring Boot application.'
      ],
      tags: ['Java', 'Spring Boot', 'JWT', 'REST APIs'],
      status: 'BUILT'
    },
    hospital: {
      eyebrow: '03 / DATABASE APPLICATION',
      title: 'Hospital Management System',
      description: 'Developed a Hospital Management System using Java, JDBC, and MySQL to manage hospital-related operations through a console-based application. Used JDBC to establish connectivity between the Java application and MySQL database and applied Object-Oriented Programming (OOP) concepts to create a structured and maintainable system .',
      highlights: [
        'Practised Java-to-MySQL connectivity using JDBC.',
        'Worked with SQL-backed application operations.',
        'Applied Java fundamentals in a domain-focused console application.'
      ],
      tags: ['Java', 'JDBC', 'MySQL', 'OOPS'],
      status: 'BUILT'
    },
    atm: {
      eyebrow: '04 / CORE JAVA',
      title: 'ATM Machine',
      description: 'Developed an ATM Management System using Java by implementing core Object-Oriented Programming (OOP) concepts to simulate real-world ATM operations. Designed the application with a modular class-based structure to handle user interactions and banking functionalities efficiently.',
      highlights: [
        'Applied classes, objects, and core OOP concepts.',
        'Practised structuring a small interactive console application.',
        'Used a banking scenario to strengthen Java fundamentals.'
      ],
      tags: ['Java', 'Object-Oriented Programming', 'MySQL', 'JDBC'],
      status: 'BUILT'
    },
    sorting: {
      eyebrow: '05 / FRONTEND PROJECT',
      title: 'Sorting Visualizer',
      description: 'An interactive frontend project that presents sorting algorithms visually in the browser.',
      highlights: [
        'Built the interface using HTML and CSS.',
        'Used JavaScript to drive the visual interaction.',
        'Practised presenting algorithm behaviour through a browser-based visualization.'
      ],
      tags: ['HTML5', 'CSS3', 'JavaScript'],
      status: 'BUILT'
    }
  };

  // Accessible project details dialog.
  const modal = $('#projectModal');
  const modalTitle = $('#modalTitle');
  const modalDescription = $('#modalDescription');
  const modalHighlights = $('#modalHighlights');
  const modalTags = $('#modalTags');
  const modalStatus = $('#modalStatus');
  const modalEyebrow = $('#modalEyebrow');
  const modalRepoLink = $('#modalRepoLink');
  const modalRepoNote = $('#modalRepoNote');
  let lastFocusedElement = null;

  const openProject = (projectId) => {
    const project = projects[projectId];
    if (!project) return;

    lastFocusedElement = document.activeElement;
    modalEyebrow.textContent = project.eyebrow;
    modalTitle.textContent = project.title;
    modalDescription.textContent = project.description;
    modalStatus.textContent = project.status;
    modalHighlights.replaceChildren(...project.highlights.map((item) => {
      const li = document.createElement('li');
      li.textContent = item;
      return li;
    }));
    modalTags.replaceChildren(...project.tags.map((tag) => {
      const span = document.createElement('span');
      span.textContent = tag;
      return span;
    }));

    const repoUrl = projectLinks[projectId];
    if (isSafeExternalUrl(repoUrl)) {
      modalRepoLink.href = repoUrl;
      modalRepoLink.hidden = false;
      modalRepoNote.hidden = true;
    } else {
      modalRepoLink.hidden = true;
      modalRepoNote.hidden = false;
    }

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    $('.modal-close', modal).focus();
  };

  const closeProject = () => {
    if (!modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') lastFocusedElement.focus();
  };

  $$('[data-open-project]').forEach((button) => {
    button.addEventListener('click', () => openProject(button.dataset.openProject));
  });
  $$('[data-close-modal]').forEach((element) => element.addEventListener('click', closeProject));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeProject();
    if (event.key === 'Tab' && modal.classList.contains('is-open')) {
      const focusable = $$('a[href]:not([hidden]), button:not([disabled]):not([hidden])', modal);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  function isSafeExternalUrl(value) {
    if (typeof value !== 'string' || !value.trim()) return false;
    try {
      const url = new URL(value);
      return url.protocol === 'https:' || url.protocol === 'http:';
    } catch {
      return false;
    }
  }

  // Contact links. Empty values stay hidden so the portfolio never displays fabricated contact details.
  const emailLink = $('#emailLink');
  const copyEmailButton = $('#copyEmailButton');
  const contactConfigNote = $('#contactConfigNote');
  const socialLinks = $('#socialLinks');
  const email = typeof config.email === 'string' ? config.email.trim() : '';
  const hasEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  if (hasEmail) {
    emailLink.href = `mailto:${email}`;
    emailLink.hidden = false;
    copyEmailButton.hidden = false;
    contactConfigNote.hidden = true;
    copyEmailButton.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(email);
        copyEmailButton.innerHTML = 'Email copied <span>✓</span>';
        window.setTimeout(() => { copyEmailButton.innerHTML = 'Copy email <span>⧉</span>'; }, 1800);
      } catch {
        window.location.href = `mailto:${email}`;
      }
    });
  }

  const profileLinks = [
    { label: 'GitHub', url: config.github },
    { label: 'LinkedIn', url: config.linkedin },
    { label: 'Resume', url: config.resume, local: true }
  ];

  profileLinks.forEach((profile) => {
    if (!profile.url || typeof profile.url !== 'string') return;
    const isLocalResume = profile.local && !/^https?:\/\//i.test(profile.url);
    if (!isLocalResume && !isSafeExternalUrl(profile.url)) return;
    const link = document.createElement('a');
    link.href = profile.url;
    link.textContent = profile.label;
    if (!isLocalResume) {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
    if (profile.local) link.setAttribute('download', '');
    socialLinks.append(link);
  });
})();