/**
 * Free GIS Data Download Centre — Loads verified catalogs from downloads/
 * (maps-and-reports.json + gis-datasets.json) with no mandatory login wall.
 */
(function () {
  const tbody = document.getElementById('downloadTableBody');
  const searchInput = document.getElementById('downloadSearch');
  const catFilter = document.getElementById('downloadCategoryFilter');
  const countBadge = document.getElementById('downloadCountBadge');
  if (!tbody) return;

  let downloadItems = [];

  function renderTable() {
    const q = (searchInput ? searchInput.value : '').trim().toLowerCase();
    const cat = catFilter ? catFilter.value : 'ALL';
    const rows = downloadItems.filter(item => {
      const catOk = cat === 'ALL' || item.category === cat;
      const qOk = !q ||
        item.name.toLowerCase().includes(q) ||
        item.desc.toLowerCase().includes(q) ||
        item.format.toLowerCase().includes(q);
      return catOk && qOk;
    });

    if (countBadge) countBadge.textContent = `${rows.length} of ${downloadItems.length} files shown`;

    tbody.innerHTML = rows.map(item => {
      const filename = String(item.path || '').split('/').pop() || 'kottarakkara-resource';
      const safePath = item.path.replace(/'/g, "\\'");
      const safeName = item.name.replace(/'/g, "\\'");
      const safeDesc = (item.desc || '').replace(/'/g, "\\'");
      const previewBtn = item.format.startsWith('PDF')
        ? `<button type="button" class="btn btn-secondary btn-sm" onclick="window.KTRModal.openPdf('${safePath}', '${safeName}')">Preview</button>`
        : (item.format === 'PNG'
            ? `<button type="button" class="btn btn-secondary btn-sm" onclick="window.KTRModal.openImage('${safePath}', '${safeName}', '${safeDesc}')">Preview</button>`
            : '');
      return `
      <tr>
        <td><strong>${item.name}</strong><br><small style="color:#52635e;">${item.desc}</small></td>
        <td><span class="badge">${item.category}</span></td>
        <td><code>${item.format}</code></td>
        <td>${item.size}</td>
        <td>
          <div style="display:flex;gap:0.4rem;flex-wrap:wrap;">
            <a class="btn btn-primary btn-sm" href="${encodeURI(item.path)}" download="${filename}">Download</a>
            ${previewBtn}
          </div>
        </td>
      </tr>
    `;
    }).join('');
  }

  async function initDownloads() {
    try {
      const fetchJson = window.KTRUtils?.fetchJson
        ? path => window.KTRUtils.fetchJson(path)
        : async path => {
            const res = await fetch(encodeURI(path));
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            return res.json();
          };
      const [maps, datasets] = await Promise.all([
        fetchJson('downloads/maps-and-reports.json'),
        fetchJson('downloads/gis-datasets.json')
      ]);
      downloadItems = [...(Array.isArray(maps) ? maps : []), ...(Array.isArray(datasets) ? datasets : [])];
      renderTable();
    } catch (err) {
      if (countBadge) countBadge.textContent = 'Unable to load catalog';
      tbody.innerHTML = `<tr><td colspan="5">Unable to load download catalogs from downloads/: ${err.message}</td></tr>`;
    }
  }

  if (searchInput) searchInput.addEventListener('input', renderTable);
  if (catFilter) catFilter.addEventListener('change', renderTable);
  initDownloads();
})();
