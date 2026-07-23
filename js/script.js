// ===== DOM Ready =====
document.addEventListener('DOMContentLoaded', () => {

  // ===== Scroll Reveal =====
  const revealElements = document.querySelectorAll('.reveal');
  const alurItems = document.querySelectorAll('.alur-item');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('visible'), (i % 10) * 80);
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  revealElements.forEach(el => revealObserver.observe(el));
  alurItems.forEach(el => revealObserver.observe(el));

  // ===== Dark Mode =====
  const themeCheckbox = document.getElementById('themeCheckbox');
  const storedTheme = localStorage.getItem('theme');
  if (storedTheme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
    themeCheckbox.checked = true;
  }

  themeCheckbox.addEventListener('change', () => {
    const theme = themeCheckbox.checked ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  });

  // ===== Navbar Scroll Effect =====
  const navbar = document.getElementById('navbar');
  let lastScroll = 0;

  // ===== Active Nav Link on Scroll =====
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  const navMenu = document.getElementById('navMenu');

  function updateActiveLink() {
    let current = '';
    sections.forEach(section => {
      const top = section.offsetTop - 120;
      if (window.scrollY >= top) current = section.getAttribute('id');
    });
    navLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === '#' + current);
    });

    // Navbar shadow on scroll
    navbar.style.boxShadow = window.scrollY > 20 ? '0 4px 20px rgba(0,0,0,0.06)' : '';
  }

  window.addEventListener('scroll', updateActiveLink);

  // ===== Mobile Nav Toggle =====
  const navToggle = document.getElementById('navToggle');
  navToggle.addEventListener('click', () => {
    navMenu.classList.toggle('open');
    const isOpen = navMenu.classList.contains('open');
    navToggle.innerHTML = isOpen
      ? '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>'
      : '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>';
  });

  // Close mobile nav on link click
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('open');
      navToggle.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>';
    });
  });

  // ===== Tabs (Role & Checklist) =====
  document.querySelectorAll('.tabs').forEach(tabGroup => {
    const isRoleTab = tabGroup.id === 'roleTabs';
    const isChecklistTab = tabGroup.id === 'checklistTabs';

    tabGroup.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        // Remove active from all tabs in this group
        tabGroup.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));

        if (isRoleTab) {
          btn.classList.add('active');
          const tabId = btn.dataset.tab;
          document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
          document.getElementById('tab-' + tabId).classList.add('active');
        }

        if (isChecklistTab) {
          btn.classList.add('active');
          const role = btn.dataset.checklist;
          document.querySelectorAll('.checklist-panel').forEach(p => p.classList.remove('active'));
          document.getElementById('checklist-' + role).classList.add('active');
          updateProgress();
        }
      });
    });
  });

  // ===== FAQ Accordion =====
  document.querySelectorAll('.faq-question').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.parentElement;
      const isOpen = item.classList.contains('open');
      // Close all
      document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
      // Toggle current
      if (!isOpen) item.classList.add('open');
    });
  });

  // ===== Checklist =====
  function updateProgress() {
    let total = 0;
    let checked = 0;

    document.querySelectorAll('.checklist-panel').forEach(panel => {
      if (panel.classList.contains('active')) {
        const items = panel.querySelectorAll('.check-item');
        total = items.length;
        items.forEach(item => {
          if (item.classList.contains('checked')) checked++;
        });
      }
    });

    const pct = total > 0 ? Math.round((checked / total) * 100) : 0;
    document.getElementById('progressFill').style.width = pct + '%';
    document.getElementById('progressLabel').textContent = 'Progress: ' + pct + '%';
    document.getElementById('progressCount').textContent = checked + ' / ' + total;
  }

  document.querySelectorAll('.check-item input[type="checkbox"]').forEach(cb => {
    cb.addEventListener('change', function() {
      this.parentElement.classList.toggle('checked', this.checked);
      saveChecklistState();
      updateProgress();
    });
  });

  function saveChecklistState() {
    const state = {};
    document.querySelectorAll('.checklist-items').forEach(group => {
      const role = group.dataset.checklist;
      state[role] = [];
      group.querySelectorAll('input[type="checkbox"]').forEach(cb => {
        state[role].push(cb.checked);
      });
    });
    localStorage.setItem('checklistState', JSON.stringify(state));
  }

  function loadChecklistState() {
    const saved = localStorage.getItem('checklistState');
    if (!saved) return;
    try {
      const state = JSON.parse(saved);
      document.querySelectorAll('.checklist-items').forEach(group => {
        const role = group.dataset.checklist;
        if (state[role]) {
          group.querySelectorAll('input[type="checkbox"]').forEach((cb, i) => {
            if (state[role][i]) {
              cb.checked = true;
              cb.parentElement.classList.add('checked');
            }
          });
        }
      });
      updateProgress();
    } catch (e) {}
  }

  loadChecklistState();

  // ===== Search =====
  const searchBtn = document.getElementById('searchBtn');
  const searchModal = document.getElementById('searchModal');
  const searchOverlay = document.getElementById('searchOverlay');
  const searchClose = document.getElementById('searchClose');
  const searchInput = document.getElementById('searchInput');
  const searchResults = document.getElementById('searchResults');

  const searchableContent = [];

  // Collect all text content from sections
  document.querySelectorAll('section[id]').forEach(section => {
    const id = section.id;
    const title = section.querySelector('.section-title') || section.querySelector('.hero-title');
    if (title) {
      searchableContent.push({
        id,
        title: title.textContent.trim(),
        snippet: section.textContent.trim().substring(0, 150).replace(/\s+/g, ' ').trim()
      });
    }
  });

  // Also add individual ketentuan items
  document.querySelectorAll('.ketentuan-item').forEach(item => {
    const id = 'ketentuan';
    const title = item.querySelector('h3').textContent.trim();
    searchableContent.push({
      id,
      title: 'Ketentuan: ' + title,
      snippet: item.textContent.trim().substring(0, 120).replace(/\s+/g, ' ').trim()
    });
  });

  // Add FAQ items
  document.querySelectorAll('.faq-item').forEach(item => {
    const id = 'faq';
    const title = item.querySelector('.faq-question span').textContent.trim();
    searchableContent.push({
      id,
      title: 'FAQ: ' + title,
      snippet: item.querySelector('.faq-answer p').textContent.trim()
    });
  });

  function performSearch(query) {
    const q = query.toLowerCase().trim();
    if (!q) {
      searchResults.innerHTML = '<div class="search-hint">Ketik kata kunci untuk mencari konten...</div>';
      return;
    }

    const results = searchableContent.filter(item =>
      item.title.toLowerCase().includes(q) ||
      item.snippet.toLowerCase().includes(q)
    );

    if (results.length === 0) {
      searchResults.innerHTML = '<div class="search-hint">Tidak ditemukan hasil untuk "<strong>' + query + '</strong>"</div>';
      return;
    }

    searchResults.innerHTML = results.map(item => `
      <a href="#${item.id}" class="search-result-item" data-target="${item.id}">
        <div class="search-result-title">${highlightText(item.title, query)}</div>
        <div class="search-result-snippet">${highlightText(item.snippet.substring(0, 120), query)}</div>
      </a>
    `).join('');

    searchResults.querySelectorAll('.search-result-item').forEach(el => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        closeSearch();
        const target = el.dataset.target;
        document.getElementById(target)?.scrollIntoView({ behavior: 'smooth' });
      });
    });
  }

  function highlightText(text, query) {
    const regex = new RegExp('(' + query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
    return text.replace(regex, '<mark style="background:#bfdbfe;color:#1e40af;padding:0 2px;border-radius:2px;">$1</mark>');
  }

  function openSearch() {
    searchModal.classList.add('active');
    setTimeout(() => searchInput.focus(), 100);
    document.body.style.overflow = 'hidden';
  }

  function closeSearch() {
    searchModal.classList.remove('active');
    searchInput.value = '';
    searchResults.innerHTML = '<div class="search-hint">Ketik kata kunci untuk mencari konten...</div>';
    document.body.style.overflow = '';
  }

  searchBtn.addEventListener('click', openSearch);
  searchOverlay.addEventListener('click', closeSearch);
  searchClose.addEventListener('click', closeSearch);

  searchInput.addEventListener('input', (e) => performSearch(e.target.value));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeSearch();
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      openSearch();
    }
  });

  // ===== Print =====
  document.getElementById('printBtn').addEventListener('click', () => {
    window.print();
  });

  // ===== Admin Button =====
  document.getElementById('adminBtn').addEventListener('click', () => {
    const faqSection = document.getElementById('faq');
    faqSection.scrollIntoView({ behavior: 'smooth' });
    // Highlight contact card
    const contactCard = document.querySelector('.contact-card');
    contactCard.style.transition = 'box-shadow 0.3s ease';
    contactCard.style.boxShadow = '0 0 0 3px var(--primary), 0 10px 25px rgba(0,0,0,0.1)';
    setTimeout(() => {
      contactCard.style.boxShadow = '';
    }, 2000);
  });

  // ===== Back to Top =====
  const backToTop = document.getElementById('backToTop');

  window.addEventListener('scroll', () => {
    backToTop.classList.toggle('visible', window.scrollY > 400);
  });

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // ===== Smooth Scroll for Nav Links (prevent event issues) =====
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

});
