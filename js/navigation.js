/**
 * Navigation, Mobile Drawer, Scrollspy & Reusable Preview Modal
 */
(function () {
  const toggleBtn = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');

  if (toggleBtn && navLinks) {
    toggleBtn.addEventListener('click', () => {
      navLinks.classList.toggle('open');
      toggleBtn.setAttribute('aria-expanded', navLinks.classList.contains('open'));
    });

    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => navLinks.classList.remove('open'));
    });
  }

  // Highlight active section on scroll
  const sections = Array.from(document.querySelectorAll('main section[id]'));
  const anchors = Array.from(document.querySelectorAll('#navLinks a[href^="#"]'));

  if (sections.length && anchors.length) {
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            anchors.forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${id}`));
          }
        });
      },
      { rootMargin: '-25% 0px -65% 0px' }
    );
    sections.forEach(sec => observer.observe(sec));
  }

  // Reusable Modal for PDF & High-Res Image Previews
  const modal = document.getElementById('previewModal');
  const modalTitle = document.getElementById('modalTitle');
  const modalBody = document.getElementById('modalBody');
  const modalDownload = document.getElementById('modalDownload');
  const modalClose = document.getElementById('modalClose');

  function closeModal() {
    if (!modal) return;
    modal.classList.remove('open');
    modalBody.innerHTML = '';
  }

  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modal) {
    modal.addEventListener('click', e => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
    });
  }

  window.KTRModal = {
    openPdf(path, title) {
      if (!modal) return window.open(encodeURI(path), '_blank');
      modalTitle.textContent = title || 'Map PDF Preview';
      const encoded = encodeURI(path);
      const filename = String(path || 'kottarakkara-map.pdf').split('/').pop().split('#')[0] || 'kottarakkara-map.pdf';
      modalBody.innerHTML = `
        <div id="modalStatusNote" style="display:none;margin-bottom:0.65rem;padding:0.65rem 0.85rem;border-radius:6px;background:#fdf0ed;border-left:3px solid #c2592b;color:#7d2f12;font-size:0.84rem;"></div>
        <iframe src="${encoded}#view=FitH" title="${title || 'PDF Map'}"></iframe>
        <p style="margin-top:0.6rem;font-size:0.84rem;color:#52635e;">
          If inline PDF viewing is unsupported on your mobile browser or <code>file://</code>, click <strong>Download File</strong> above to save <code>${filename}</code>.
        </p>`;
      modalDownload.href = encoded.split('#')[0];
      modalDownload.setAttribute('download', filename);
      modal.classList.add('open');

      if (/^https?:$/.test(window.location.protocol)) {
        const checkUrl = encoded.split('#')[0];
        fetch(checkUrl, { method: 'HEAD' }).then(res => {
          if (!res.ok) {
            const note = document.getElementById('modalStatusNote');
            if (note) {
              note.style.display = 'block';
              note.textContent = `Download check returned HTTP ${res.status} for ${checkUrl}. Ensure the downloads/ folder has been uploaded to your host (GitHub Pages / Vercel).`;
            }
          }
        }).catch(() => {});
      }
    },
    openImage(path, title, caption) {
      if (!modal) return window.open(encodeURI(path), '_blank');
      modalTitle.textContent = title || 'Image Preview';
      const encoded = encodeURI(path);
      const filename = String(path || 'kottarakkara-preview.png').split('/').pop() || 'kottarakkara-preview.png';
      modalBody.innerHTML = `
        <img src="${encoded}" alt="${title || ''}" style="max-height:70vh;margin:0 auto;border-radius:8px;" />
        ${caption ? `<p style="margin-top:0.75rem;font-size:0.9rem;color:#334;">${caption}</p>` : ''}`;
      modalDownload.href = encoded;
      modalDownload.setAttribute('download', filename);
      modal.classList.add('open');
    }
  };
})();
