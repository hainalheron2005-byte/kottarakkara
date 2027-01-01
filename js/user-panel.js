/**
 * User Panel & Open Community Spatial Space (index.html#community-points)
 * Displays all map points added by authenticated users in real time, and
 * provides an open map + form space for any logged-in user to add extra
 * points and detailed field information.
 */
import { onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  updateDoc
} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js';
import { auth, db, isFirebaseConfigured, subscribeContributedLocations } from './firebase-config.js';

const mapEl = document.getElementById('userPanelMap');
const form = document.getElementById('upContribForm');
const alertBox = document.getElementById('upAlert');
const submitBtn = document.getElementById('upSubmitBtn');
const cancelEditBtn = document.getElementById('upCancelEditBtn');
const latInput = document.getElementById('upLat');
const lonInput = document.getElementById('upLon');
const titleInput = document.getElementById('upTitle');
const categorySelect = document.getElementById('upCategory');
const localityInput = document.getElementById('upLocality');
const descInput = document.getElementById('upDescription');
const photoInput = document.getElementById('upPhotoFile');

const searchInput = document.getElementById('upSearchInput');
const categoryFilter = document.getElementById('upCategoryFilter');
const mineOnlyCheckbox = document.getElementById('upMineOnly');
const pointsGrid = document.getElementById('upPointsGrid');

let currentUser = null;
let allPoints = [];
let editingId = null;
let editingImageUrl = '';
let lastDiag = null;
let upMap = null;
let pointsLayer = null;
let draftMarker = null;
const markersById = {};

function escapeHtml(val) {
  return String(val ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[ch]);
}

function showAlert(msg, type = 'info') {
  if (!alertBox) return;
  alertBox.textContent = msg;
  alertBox.className = `up-alert visible ${type}`;
}

function clearAlert() {
  if (!alertBox) return;
  alertBox.textContent = '';
  alertBox.className = 'up-alert';
}

function toMillis(ts) {
  if (!ts) return 0;
  if (typeof ts.toMillis === 'function') return ts.toMillis();
  if (ts.seconds) return ts.seconds * 1000;
  return 0;
}

function formatDate(ts) {
  const ms = toMillis(ts);
  if (!ms) return 'Just now';
  return new Date(ms).toLocaleString();
}

async function initMap() {
  if (!mapEl || upMap || typeof L === 'undefined') return;
  const center = window.KTRLayers?.CENTER || [8.9935, 76.7735];
  upMap = L.map('userPanelMap', { center, zoom: 13 });
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(upMap);

  try {
    const [outlineGj, wardsGj] = await Promise.all([
      window.KTRUtils.fetchJson('data/spatial/outline.geojson'),
      window.KTRUtils.fetchJson('data/spatial/wards.geojson')
    ]);
    L.geoJSON(wardsGj, { style: { color: '#145345', weight: 1, fillOpacity: 0.05 } }).addTo(upMap);
    L.geoJSON(outlineGj, { style: { color: '#111111', weight: 2.2, fillOpacity: 0 } }).addTo(upMap);
  } catch (_) {}

  pointsLayer = L.layerGroup().addTo(upMap);

  upMap.on('click', e => {
    const lat = Number(e.latlng.lat.toFixed(6));
    const lon = Number(e.latlng.lng.toFixed(6));
    if (latInput) latInput.value = String(lat);
    if (lonInput) lonInput.value = String(lon);
    if (draftMarker) upMap.removeLayer(draftMarker);
    draftMarker = L.circleMarker([lat, lon], {
      radius: 7,
      color: '#c2592b',
      fillColor: '#f6d58e',
      fillOpacity: 1,
      weight: 2.4
    }).bindTooltip('Selected point for new submission').addTo(upMap);
    showAlert(`Map point selected: ${lat.toFixed(5)}°N, ${lon.toFixed(5)}°E`, 'info');
  });
}

function resetFormState() {
  editingId = null;
  editingImageUrl = '';
  form?.reset();
  if (photoInput) photoInput.value = '';
  if (submitBtn) submitBtn.textContent = 'Publish Point & Information';
  if (cancelEditBtn) cancelEditBtn.style.display = 'none';
  if (draftMarker && upMap) {
    upMap.removeLayer(draftMarker);
    draftMarker = null;
  }
}

function updateStats(visiblePoints) {
  const contributors = new Set(visiblePoints.map(p => p.uid)).size;
  const mineCount = currentUser ? visiblePoints.filter(p => p.uid === currentUser.uid).length : 0;
  const categories = new Set(visiblePoints.map(p => p.category).filter(Boolean)).size;

  const setVal = (id, v) => {
    const el = document.getElementById(id);
    if (el) el.textContent = String(v);
  };
  setVal('upStatTotal', visiblePoints.length);
  setVal('upStatContributors', contributors);
  setVal('upStatMine', mineCount);
  setVal('upStatCategories', categories);
}

function renderPoints() {
  if (!pointsGrid) return;

  const visibleAll = allPoints.filter(p => p.status === 'approved' || (currentUser && p.uid === currentUser.uid && p.status !== 'rejected'));
  updateStats(visibleAll);

  const q = (searchInput?.value || '').trim().toLowerCase();
  const cat = categoryFilter ? categoryFilter.value : 'ALL';
  const mineOnly = Boolean(mineOnlyCheckbox?.checked);

  const filtered = visibleAll.filter(p => {
    if (p.status === 'hidden' || p.status === 'rejected') {
      if (!currentUser || p.uid !== currentUser.uid) return false;
    }
    const catOk = cat === 'ALL' || p.category === cat;
    const mineOk = !mineOnly || (currentUser && p.uid === currentUser.uid);
    const qOk = !q ||
      (p.title || '').toLowerCase().includes(q) ||
      (p.category || '').toLowerCase().includes(q) ||
      (p.locality || '').toLowerCase().includes(q) ||
      (p.description || '').toLowerCase().includes(q) ||
      (p.authorName || '').toLowerCase().includes(q);
    return catOk && mineOk && qOk;
  });

  if (lastDiag) {
    const vcskxRaw = allPoints.find(p => p.id === 'VcskxUBYgUTcYtKwIuUC');
    const vcskxVisible = visibleAll.some(p => p.id === 'VcskxUBYgUTcYtKwIuUC');
    const vcskxFiltered = filtered.some(p => p.id === 'VcskxUBYgUTcYtKwIuUC');
    const filterDiag = {
      ...lastDiag,
      rawMergedCount: allPoints.length,
      afterVisibleAllCount: visibleAll.length,
      afterUiFilterCount: filtered.length,
      vcskxRemovedByVisibleAll: Boolean(vcskxRaw) && !vcskxVisible,
      vcskxRemovedByUiFilter: vcskxVisible && !vcskxFiltered
    };
    console.info('[KTR-DIAG] User Panel filter trace:', filterDiag);
    if (typeof window !== 'undefined') window.__KTR_USER_PANEL_DIAG__ = filterDiag;
    if (!lastDiag.approvedError && !lastDiag.mineError && alertBox && alertBox.dataset.streamError !== '1') {
      showAlert(
        `[DIAG] UID: ${filterDiag.uid} | ApprovedSnap: ${filterDiag.approvedReceived ? 'YES' : 'WAIT/NO'} | ApprovedDocs: ${filterDiag.approvedCount} | VcskxInSnap: ${filterDiag.includesVcskx ? 'YES' : 'NO'} | AfterFilter: ${filterDiag.afterUiFilterCount} | Errors: none`,
        'info'
      );
    }
  }

  if (pointsLayer) {
    pointsLayer.clearLayers();
    Object.keys(markersById).forEach(k => delete markersById[k]);

    filtered.forEach(pt => {
      if (typeof pt.lat !== 'number' || typeof pt.lon !== 'number') return;
      const isMine = currentUser && pt.uid === currentUser.uid;
      const marker = L.circleMarker([pt.lat, pt.lon], {
        radius: 7,
        fillColor: isMine ? '#c2592b' : '#145345',
        color: '#ffffff',
        weight: 2,
        fillOpacity: 0.95
      });

      const popupHtml = window.KTRLayers?.buildPointPopupHtml
        ? window.KTRLayers.buildPointPopupHtml({
            title: pt.title,
            category: pt.category || 'Community Point',
            badgeColor: isMine ? '#c2592b' : '#145345',
            description: pt.description || '',
            details: [
              { label: 'Ward / Locality', value: pt.locality || '' },
              { label: 'Added By', value: pt.authorName || 'Authenticated User' }
            ],
            lat: pt.lat,
            lon: pt.lon,
            image: pt.imageUrl || ''
          })
        : `<div style="min-width:210px;font-size:0.8rem;"><strong>${escapeHtml(pt.title)}</strong></div>`;

      marker.bindPopup(popupHtml, { maxWidth: 320, minWidth: 250 });
      marker.bindTooltip(`${pt.title} (${pt.category})`, { direction: 'top', offset: [0, -6] });
      marker.addTo(pointsLayer);
      markersById[pt.id] = marker;
    });
  }

  if (!filtered.length) {
    pointsGrid.innerHTML = '<div class="card" style="grid-column:1/-1;text-align:center;color:#52635e;">No user-contributed points match your current filter. Click on the map above to add the first point!</div>';
    return;
  }

  pointsGrid.innerHTML = filtered.map(pt => {
    const isMine = currentUser && pt.uid === currentUser.uid;
    const rawImg = (pt.imageUrl || '').trim();
    const imgSrc = rawImg.startsWith('data:image/') ? rawImg : encodeURI(rawImg);
    const placeholderSvg = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>';
    const cardMedia = rawImg
      ? `<div class="map-point-photo-wrap"><img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(pt.title)}" class="map-point-photo" loading="lazy" onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='flex';" /><div class="map-point-placeholder" style="display:none;">${placeholderSvg}<span>No photograph available</span></div></div>`
      : '';
    return `
      <article class="up-point-card ${isMine ? 'is-mine' : ''}">
        ${cardMedia}
        <div class="up-point-head">
          <span class="badge ${isMine ? 'warn' : ''}">${escapeHtml(pt.category)}</span>
          ${pt.status === 'pending' ? '<span class="badge warn">Pending Admin Review</span>' : ''}
          ${pt.status === 'hidden' ? '<span class="badge warn">Hidden by Admin</span>' : ''}
          ${isMine ? '<span class="badge">Your Contribution</span>' : ''}
        </div>
        <h4 class="up-point-title">${escapeHtml(pt.title)}</h4>
        ${pt.description ? `<p class="up-point-desc">${escapeHtml(pt.description)}</p>` : ''}
        <ul class="up-point-meta">
          <li><strong>Added By:</strong> ${escapeHtml(pt.authorName || 'Authenticated User')}</li>
          <li><strong>Ward / Locality:</strong> ${escapeHtml(pt.locality || 'Not specified')}</li>
          <li><strong>Coordinates:</strong> ${Number(pt.lat).toFixed(5)}°N, ${Number(pt.lon).toFixed(5)}°E</li>
          <li><strong>Posted:</strong> ${escapeHtml(formatDate(pt.createdAt))}</li>
        </ul>
        <div class="up-point-actions">
          <button type="button" class="btn btn-primary btn-sm" data-up-locate="${escapeHtml(pt.id)}">Locate on Map</button>
          <a class="btn btn-secondary btn-sm" href="interactive-map.html?contrib=${encodeURIComponent(pt.id)}">Open WebGIS</a>
          ${isMine ? `<button type="button" class="btn btn-secondary btn-sm" data-up-edit="${escapeHtml(pt.id)}">Edit</button>` : ''}
          ${isMine ? `<button type="button" class="btn btn-secondary btn-sm" data-up-del="${escapeHtml(pt.id)}" style="color:#9e2a1c;">Delete</button>` : ''}
        </div>
      </article>
    `;
  }).join('');
}

pointsGrid?.addEventListener('click', async e => {
  const locBtn = e.target.closest('[data-up-locate]');
  if (locBtn) {
    const id = locBtn.dataset.upLocate;
    const m = markersById[id];
    if (m && upMap) {
      mapEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      upMap.setView(m.getLatLng(), 16);
      setTimeout(() => m.openPopup(), 250);
    }
    return;
  }

  const editBtn = e.target.closest('[data-up-edit]');
  if (editBtn) {
    const pt = allPoints.find(p => p.id === editBtn.dataset.upEdit);
    if (!pt || !currentUser || pt.uid !== currentUser.uid) return;
    editingId = pt.id;
    editingImageUrl = pt.imageUrl || '';
    if (titleInput) titleInput.value = pt.title || '';
    if (categorySelect) categorySelect.value = pt.category || 'Public Facility';
    if (localityInput) localityInput.value = pt.locality || '';
    if (descInput) descInput.value = pt.description || '';
    if (latInput) latInput.value = String(pt.lat);
    if (lonInput) lonInput.value = String(pt.lon);
    if (submitBtn) submitBtn.textContent = 'Save Point Changes';
    if (cancelEditBtn) cancelEditBtn.style.display = 'inline-flex';
    form?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    showAlert(`Editing "${pt.title}". Update details and click Save Point Changes.`, 'info');
    return;
  }

  const delBtn = e.target.closest('[data-up-del]');
  if (delBtn) {
    const id = delBtn.dataset.upDel;
    const pt = allPoints.find(p => p.id === id);
    if (!pt || !currentUser || pt.uid !== currentUser.uid) return;
    delBtn.disabled = true;
    try {
      await deleteDoc(doc(db, 'contributed_locations', id));
      if (editingId === id) resetFormState();
      showAlert('Your contributed point was deleted.', 'info');
    } catch (err) {
      delBtn.disabled = false;
      showAlert(err?.message || 'Unable to delete point.', 'error');
    }
  }
});

cancelEditBtn?.addEventListener('click', () => {
  resetFormState();
  clearAlert();
});

form?.addEventListener('submit', async e => {
  e.preventDefault();
  clearAlert();

  if (!currentUser || !db) {
    showAlert('Sign in with Firebase configured to submit community points.', 'error');
    return;
  }

  const title = (titleInput?.value || '').trim();
  const category = categorySelect?.value || 'Public Facility';
  const locality = (localityInput?.value || '').trim();
  const description = (descInput?.value || '').trim();
  const lat = Number(latInput?.value);
  const lon = Number(lonInput?.value);

  if (title.length < 2) {
    showAlert('Please enter a location title (at least 2 characters).', 'error');
    return;
  }
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < 8.94 || lat > 9.05 || lon < 76.72 || lon > 76.84) {
    showAlert('Click a point inside the Kottarakkara study area on the map (Lat 8.94–9.05, Lon 76.72–76.84).', 'error');
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = editingId ? 'Saving...' : 'Publishing...';

  try {
    const file = photoInput?.files?.[0] || null;
    const newImg = file && window.KTRLayers?.compressImageFile
      ? await window.KTRLayers.compressImageFile(file)
      : '';
    const finalImg = newImg || editingImageUrl;

    if (editingId) {
      const updates = {
        title,
        category,
        locality,
        description,
        lat,
        lon,
        updatedAt: serverTimestamp()
      };
      if (finalImg) updates.imageUrl = finalImg;
      await updateDoc(doc(db, 'contributed_locations', editingId), updates);
      resetFormState();
      showAlert('Point information updated successfully.', 'success');
    } else {
      const payload = {
        uid: currentUser.uid,
        authorName: currentUser.displayName || currentUser.email || 'Authenticated User',
        authorEmail: currentUser.email || '',
        title,
        category,
        locality,
        description,
        lat,
        lon,
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };
      if (newImg) payload.imageUrl = newImg;
      await addDoc(collection(db, 'contributed_locations'), payload);
      resetFormState();
      showAlert('Submitted for admin review! Visible to you now and published to all users once approved in the Admin Panel.', 'success');
    }
  } catch (err) {
    showAlert(err?.message || 'Unable to publish point. Verify Firestore is enabled and rules are published.', 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = editingId ? 'Save Point Changes' : 'Publish Point & Information';
  }
});

searchInput?.addEventListener('input', renderPoints);
categoryFilter?.addEventListener('change', renderPoints);
mineOnlyCheckbox?.addEventListener('change', renderPoints);

document.addEventListener('DOMContentLoaded', () => {
  initMap();
});

if (isFirebaseConfigured() && auth && db) {
  let unsub = null;
  onAuthStateChanged(auth, user => {
    currentUser = user;
    if (unsub) { unsub(); unsub = null; }
    if (user) {
      initMap();
      unsub = subscribeContributedLocations(user, (items, diag) => {
        lastDiag = diag || null;
        if (alertBox?.dataset.streamError === '1') {
          delete alertBox.dataset.streamError;
          clearAlert();
        }
        allPoints = items;
        allPoints.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
        renderPoints();
      }, (err, partialItems = [], diag) => {
        lastDiag = diag || null;
        const code = err?.code ? `[${err.code}] ` : '';
        const msg = err?.message || 'Unable to read community points. Verify Firestore rules are published.';
        const fullErr = `[DIAG] UID: ${user.uid} | ApprovedDocs: ${diag?.approvedCount ?? 0} | VcskxInSnap: ${diag?.includesVcskx ? 'YES' : 'NO'} | Firestore read error ${code}${msg}`;
        console.error('User Panel Firestore listener error:', err, diag);
        if (alertBox) {
          alertBox.dataset.streamError = '1';
          showAlert(fullErr, 'error');
        }
        allPoints = Array.isArray(partialItems) ? partialItems : [];
        allPoints.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
        if (allPoints.length) {
          renderPoints();
        } else if (pointsGrid) {
          updateStats([]);
          pointsGrid.innerHTML = `<div class="card" style="grid-column:1/-1;text-align:center;color:#9e2a1c;">${escapeHtml(fullErr)}</div>`;
        }
      });
    }
  });
}
