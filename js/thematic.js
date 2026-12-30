/**
 * Thematic Maps, Physical Terrain Atlas, Watershed, Disaster & Institutions Explorer
 */
(function () {
  const THEMES = {
    location: {
      title: 'Location & Administrative Profile Map',
      layers: ['outline', 'wards', 'landmarks'],
      pdf: 'downloads/maps-and-reports/kottarakkara-location-map.pdf',
      pdf2: 'downloads/maps-and-reports/kottarakkara-administrative-map.pdf',
      pdf2Label: 'Download Admin Divisions PDF',
      dataset: 'downloads/gis-datasets/wards.geojson',
      datasetLabel: 'Download 30 Wards GeoJSON',
      stats: '30 Municipal Wards | GIS Area: 17.747 km² | Bounds: 76°44′50″E–76°48′20″E, 8°58′01″N–9°00′55″N',
      explanation: 'Kottarakkara Municipality is situated in the midland physiographic belt of Kollam District, Kerala. Upgraded from Grama Panchayat to a 30-ward Municipality on 14 January 2015, its radial town core links eastern highland corridors to coastal Kollam.',
      interpretation: 'Compact ward geometry around Town, Pulamon, Gandhimukku, and Railway Station concentrates commercial and civic activity in central wards (0.24–0.69 km²), while southern/eastern wards retain larger residential-agricultural footprints.',
      management: 'Enables ward-wise micro-level planning for solid waste collection, stormwater drainage desilting, and decentralized civic service delivery.'
    },
    geology: {
      title: 'Lithology & Geological Formations',
      layers: ['geology', 'outline'],
      pdf: 'downloads/maps-and-reports/kottarakkara-geology-map.pdf',
      dataset: 'downloads/gis-datasets/geology.geojson',
      datasetLabel: 'Download Geology GeoJSON',
      stats: 'Migmatite Complex: 14.892 km² (83.91%) | Khondalite Group: 2.150 km² (12.11%) | Sand & Silt: 0.705 km² (3.97%)',
      explanation: 'The basement lithology belongs to the Precambrian South Indian Granulite Terrain dominated by Migmatite Complex (83.91%), traversed by an E–W Khondalite belt in the south and eastern margin, with minor Quaternary Sand and Silt patches in the northeast.',
      interpretation: 'Crystalline metamorphic basement weathered into porous laterite caps controls groundwater storage along fracture/joint lineaments and alluvial valley fills.',
      management: 'Guides quarry siting restrictions, borewell siting, and foundation engineering across crystalline vs. sedimentary terrain.'
    },
    geomorphology: {
      title: 'Geomorphic Units & Landform Classification',
      layers: ['geomorphology', 'outline'],
      pdf: 'downloads/maps-and-reports/kottarakkara-geomorphology-map.pdf',
      dataset: 'downloads/gis-datasets/geomorphology.geojson',
      datasetLabel: 'Download Geomorphology GeoJSON',
      stats: 'Lower Plateau (Lateritic) Dissected: 15.235 km² (85.65%) | Valley Fill: 2.327 km² (13.08%) | Residual Mount: 0.125 km² | Linear Ridge: 0.101 km²',
      explanation: 'Dissected lateritic lower plateau forms the undulating matrix across 85.65% of the municipality, incised by branching weathered pediplain valley fills (13.08%) and isolated residual mounts / linear ridges in the south-southwest.',
      interpretation: 'Valley fills act as natural surface-drainage corridors and high-potential shallow aquifer zones, whereas dissected plateau interfluves support settlements and plantations.',
      management: 'Restrict impervious infilling inside valley-fill corridors to prevent urban flash flooding and safeguard seasonal groundwater recharge.'
    },
    drainage: {
      title: 'Stream Network & Strahler Ordering',
      layers: ['wards', 'drainage', 'outline'],
      pdf: 'downloads/maps-and-reports/kottarakkara-drainage-map.pdf',
      dataset: 'downloads/gis-datasets/drainage.geojson',
      datasetLabel: 'Download Drainage GeoJSON',
      stats: '49 Stream Segments | Total Length: 27.311 km | Drainage Density: 1.539 km/km² | Max Order: 4th Order',
      explanation: 'Dendritic to sub-dendritic drainage comprises 24 first-order (11.96 km), 14 second-order (8.89 km), 9 third-order (5.00 km), and 2 fourth-order (1.47 km) channels flowing across central and eastern valleys.',
      interpretation: 'Moderate drainage density (1.539 km/km²) reflects permeable lateritic surface infiltration combined with structural control along dissected valley lines.',
      management: 'Prioritize culvert capacity expansion and riparian buffer protection along 3rd and 4th order trunk reaches before June and October peak monsoons.'
    },
    soil: {
      title: 'Soil Distribution & Classification',
      layers: ['soil', 'wards', 'outline'],
      pdf: null,
      missingNotice: 'No standalone Soil PDF layout was included in the source maps folder. Soil GeoJSON (WGS84) and tabulated area statistics CSV are available below.',
      dataset: 'downloads/gis-datasets/soil.geojson',
      datasetLabel: 'Download Soil GeoJSON',
      dataset2: 'downloads/gis-datasets/geology_geomorphology_stats.csv',
      dataset2Label: 'Download Soil Area CSV',
      stats: 'Dominant Unit: Laterite Soil (100% municipal polygon coverage)',
      explanation: 'The spatial soil layer classifies the entire municipality under Laterite Soil formed by intense tropical monsoon leaching of Precambrian migmatites and khondalites.',
      interpretation: 'Porous, iron-rich laterite profiles promote rapid vertical infiltration during early rains but can experience moisture deficit during January–March and crusting/runoff if vegetation cover is stripped.',
      management: 'Supports contour bunding, rainwater harvesting pits, and organic mulching for homestead mixed crops and urban recharge wells.'
    },
    buildings: {
      title: 'Built-Up & Building Footprint Distribution',
      layers: ['wards', 'roads_thematic', 'outline'],
      pdf: 'downloads/maps-and-reports/kottarakkara-building-data-map.pdf',
      dataset: null,
      stats: 'Source Map: Building Data Map PDF (Vector shapefile/GeoJSON not present in source folder)',
      explanation: 'KOTTARAKKARA : BUILDING MAP illustrates dense commercial and residential ribbon clustering along NH-744, SH-1 (MC Road), Town, Pulamon, KSRTC, and Kizhakkekkara hubs, thinning toward southern uplands.',
      interpretation: 'High building agglomeration coincides with northern and central valley margins around Pulamon and Town Junction, increasing local runoff coefficients.',
      management: 'Guides urban heat-island mitigation, permeable paving mandates, and rooftop rainwater harvesting in high-density northern wards.'
    },
    roads: {
      title: 'Road Network & Arterial Connectivity',
      layers: ['roads_osm', 'roads_thematic', 'railway', 'outline'],
      pdf: 'downloads/maps-and-reports/kottarakkara-road-network-map.pdf',
      dataset: 'downloads/gis-datasets/kottarakkara_road_shp.zip',
      datasetLabel: 'Download Road Shapefile (.zip)',
      dataset2: 'downloads/gis-datasets/roads_thematic.geojson',
      dataset2Label: 'Download Thematic Roads GeoJSON',
      stats: 'Thematic Roads: 26.387 km (SH 7.080 km, District 17.405 km) | Full OSM Network: 688 road segments',
      explanation: 'Kottarakkara functions as a regional node where MC Road (State Highway 1) intersects NH-744 (Kollam–Shenkottai) and radiates District/MDR corridors toward Puthoor, Oyoor, and Adoor.',
      interpretation: 'Radial convergence at Pulamon–Town junctions drives traffic bottlenecks and roadside commercial growth, directly shaping land-value and emergency response access.',
      management: 'Supports bypass feasibility, emergency ambulance routing during monsoon disruptions, and pedestrian-safe market corridors.'
    },
    education: {
      title: 'Schools, Colleges & Training Institutions',
      layers: ['wards', 'schools', 'colleges', 'outline'],
      pdf: null,
      missingNotice: 'Educational institutions are published as interactive GIS point layers, Shapefile ZIPs, and CSV directories (no standalone Education PDF layout in source folder).',
      dataset: 'downloads/gis-datasets/kottarakkara_school_shp.zip',
      datasetLabel: 'Download School Shapefile (.zip)',
      dataset2: 'downloads/gis-datasets/kottarakkara_college_shp.zip',
      dataset2Label: 'Download College Shapefile (.zip)',
      stats: '40 Schools (kottarakkara school.shp) | 12 Colleges & Training Centres (kottarakkara college.shp)',
      explanation: 'Educational infrastructure includes higher secondary schools, primary schools, St. Gregorios College, College of Engineering Kottarakkara, UIT, Baselios Marthoma Mathews II College, and the ETC/KILA Campus.',
      interpretation: 'Institutions show strong spatial alignment near town arteries and Ward 18 (E.T.C) / Ward 7 (College). All spatial attributes are mapped and tabulated below.',
      management: 'Supports school-zone traffic safety planning, disaster shelter capacity auditing, and catchment equity assessment.'
    }
  };

  let thematicMap = null;
  let thematicLayerGroup = null;
  const geoCache = {};
  const DESCRIPTION_FILES = {
    geology: 'descriptions/geology.json',
    geomorphology: 'descriptions/geomorphology.json',
    drainage: 'descriptions/drainage.json',
    soil: 'descriptions/soil.json',
    roads: 'descriptions/road-networks.json'
  };

  async function getGeo(url) {
    if (!geoCache[url]) {
      geoCache[url] = await window.KTRUtils.fetchJson(url);
    }
    return geoCache[url];
  }

  function addTileFallback(map) {
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);
  }

  function findLayerSpec(id) {
    for (const g of window.KTRLayers.GROUPS) {
      const hit = g.layers.find(l => l.id === id);
      if (hit) return hit;
    }
    return null;
  }

  async function renderMapLayers(map, layerGroup, layerIds) {
    layerGroup.clearLayers();
    for (const id of layerIds) {
      const spec = findLayerSpec(id);
      if (!spec) continue;
      if (spec.type === 'raster') {
        L.imageOverlay(encodeURI(spec.url), window.KTRLayers.RASTER_BOUNDS, { opacity: 0.85 }).addTo(layerGroup);
      } else if (spec.type === 'landmarks') {
        const data = await getGeo(spec.url);
        data.verified_points.forEach(pt => {
          L.circleMarker([pt.lat, pt.lon], {
            radius: 7, fillColor: '#d49a2a', color: '#1b2623', weight: 1.5, fillOpacity: 0.95
          }).bindPopup(`<strong>${pt.name}</strong><br><small>${pt.verified_status}</small>`).addTo(layerGroup);
        });
      } else if (spec.type === 'geojson') {
        const gj = await getGeo(spec.url);
        L.geoJSON(gj, {
          interactive: id !== 'outline',
          style: feat => window.KTRLayers.styleFeature(id, feat),
          pointToLayer: (feat, latlng) => L.circleMarker(latlng, {
            radius: id === 'colleges' ? 6 : 4.5,
            fillColor: spec.color,
            color: '#fff',
            weight: 1.2,
            fillOpacity: 0.9
          }),
          onEachFeature: (feat, lyr) => {
            const isEdu = id === 'schools' || id === 'colleges';
            const opts = isEdu && window.KTREducation ? window.KTREducation.POPUP_OPTIONS : { maxWidth: 310 };
            lyr.bindPopup(() => window.KTRLayers.popupHtml(id, feat.properties, feat.geometry?.coordinates), opts);
            if (map === thematicMap && id !== 'outline') {
              lyr.on('click', () => showSelectedFeatureBox(id, feat.properties));
            }
          }
        }).addTo(layerGroup);
      }
    }
  }

  function showSelectedFeatureBox(layerId, props) {
    const box = document.getElementById('selectedFeatureDetail');
    if (!box || !props) return;
    const html = window.KTRLayers.popupHtml(layerId, props);
    box.style.display = 'block';
    box.innerHTML = `<h4 style="margin-bottom:0.35rem;color:#c2592b;">Selected Mapped Feature / Region</h4>${html}`;
  }

  async function selectTheme(key) {
    let t = THEMES[key];
    if (DESCRIPTION_FILES[key]) {
      try {
        const ext = await getGeo(DESCRIPTION_FILES[key]);
        if (ext && typeof ext === 'object') {
          t = { ...t, ...ext };
          window.KTRThematicLayers?.setDescription?.(key, ext);
        }
      } catch (_) {}
    }
    if (!t) return;
    document.querySelectorAll('#thematicTabs .tab-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.theme === key);
    });

    const infoBox = document.getElementById('thematicInfoPanel');
    const legendBox = document.getElementById('thematicLegend');
    const unitBadges = t.units
      ? Object.entries(t.units).map(([uKey, uVal]) => {
          const metric = uVal.areaKm2 ? `${uVal.areaKm2} (${uVal.sharePct})` : (uVal.totalLength ? `${uVal.totalLength} (${uVal.sharePct})` : (uVal.lengthKm || ''));
          return `<span class="badge" style="font-size:0.74rem;">${uVal.label || uKey}${metric ? `: ${metric}` : ''}</span>`;
        }).join('')
      : '';

    if (infoBox) {
      infoBox.innerHTML = `
        <h3>${t.title}</h3>
        <span class="badge" style="margin:0.4rem 0 0.75rem;">${t.stats}</span>
        ${unitBadges ? `<div style="display:flex;flex-wrap:wrap;gap:0.35rem;margin-bottom:0.75rem;">${unitBadges}</div>` : ''}
        <div class="info-stack">
          ${t.characteristics ? `<div class="info-block"><h4>Geographical Characteristics</h4><p>${t.characteristics}</p></div>` : ''}
          <div class="info-block"><h4>Spatial Distribution &amp; Overview</h4><p>${t.explanation}</p></div>
          <div class="info-block"><h4>Patterns &amp; Resource Interpretation</h4><p>${t.interpretation}</p></div>
          <div class="info-block"><h4>Management Significance</h4><p>${t.management}</p></div>
        </div>
        <div id="selectedFeatureDetail" class="info-block" style="display:none;margin-top:0.75rem;border-left-color:#c2592b;background:#fff8f4;"></div>
        <p style="font-size:0.78rem;color:#52635e;margin:0.65rem 0 0;">Tip: Click any region, stream, or road on the map to inspect its detailed unit properties.</p>
        <div class="download-row">
          ${t.pdf ? `<button type="button" class="btn btn-primary btn-sm" onclick="window.KTRModal.openPdf('${t.pdf}', '${t.title}')">Preview PDF Map</button>
                     <a class="btn btn-secondary btn-sm" href="${encodeURI(t.pdf)}" download="${t.pdf.split('/').pop()}">Download PDF</a>` : `<span class="badge warn">${t.missingNotice || 'No standalone PDF layout in source folder'}</span>`}
          ${t.pdf2 ? `<a class="btn btn-secondary btn-sm" href="${encodeURI(t.pdf2)}" download="${t.pdf2.split('/').pop()}">${t.pdf2Label}</a>` : ''}
          ${t.dataset ? `<a class="btn btn-secondary btn-sm" href="${encodeURI(t.dataset)}" download="${t.dataset.split('/').pop()}">${t.datasetLabel || 'Download GIS Dataset'}</a>` : ''}
          ${t.dataset2 ? `<a class="btn btn-secondary btn-sm" href="${encodeURI(t.dataset2)}" download="${t.dataset2.split('/').pop()}">${t.dataset2Label}</a>` : ''}
          ${t.dataset3 ? `<a class="btn btn-secondary btn-sm" href="${encodeURI(t.dataset3)}" download="${t.dataset3.split('/').pop()}">${t.dataset3Label}</a>` : ''}
          <a class="btn btn-primary btn-sm" href="interactive-map.html?layer=${t.layers[0]}">Open Full WebGIS</a>
        </div>
      `;
    }

    if (legendBox) {
      const items = [];
      t.layers.forEach(lid => {
        if (window.KTRLayers.LEGENDS[lid]) items.push(...window.KTRLayers.LEGENDS[lid]);
      });
      legendBox.innerHTML = items.map(it => `
        <span class="legend-item"><span class="legend-swatch" style="background:${it.color};"></span>${it.label}</span>
      `).join('');
    }

    if (thematicMap) {
      await renderMapLayers(thematicMap, thematicLayerGroup, t.layers);
    }
  }

  // Terrain Atlas + Live Elevation Profile Transect Explorer
  let atlasMap = null;
  let atlasGroup = null;
  let demGrid = null;

  const ATLAS_ITEMS = {
    dem: {
      title: 'Digital Elevation Model (DEM)',
      layers: ['dem', 'outline'],
      pdf: 'downloads/maps-and-reports/kottarakkara-dem-map.pdf',
      raw: 'downloads/gis-datasets/kottarakkara-dem.tif',
      rawLabel: 'Download DEM GeoTIFF',
      units: 'Meters above MSL (OpenTopography DEM, 17–124 m, mean 54.83 m)',
      desc: 'Dissected midland elevation drops from 100–124 m in the southwest/western hillocks down to 17–25 m along northern and eastern valley floors.'
    },
    slope: {
      title: 'Terrain Slope Map',
      layers: ['slope', 'outline'],
      pdf: 'downloads/maps-and-reports/kottarakkara-slope-map.pdf',
      raw: 'downloads/gis-datasets/kottarakkara-slope.tif',
      rawLabel: 'Download Slope GeoTIFF',
      units: 'Degrees (0°–34.26°, mean 6.98°; note PDF layout displays unit label as SLOPE (M))',
      desc: 'Predominantly gentle to moderate plateau slopes (0°–12°), with steeper escarpments (15°–34.26°) bordering residual mounts and deep valley margins.'
    },
    contour: {
      title: 'Topographic Contour Map',
      layers: ['contours', 'wards', 'outline'],
      pdf: 'downloads/maps-and-reports/kottarakkara-contour-map.pdf',
      raw: 'downloads/gis-datasets/contours.geojson',
      rawLabel: 'Download Contours GeoJSON',
      units: 'Meters (50 m and 100 m contour intervals, 35 features)',
      desc: '50 m contours outline the extensive dissected plateau surface across central and northern wards, while 100 m contours isolate higher southern and northwestern crests.'
    },
    hillshade: {
      title: 'Hillshade Relief Map',
      layers: ['hillshade', 'outline'],
      pdf: 'downloads/maps-and-reports/kottarakkara-hillshade-map.pdf',
      raw: 'downloads/gis-datasets/kottarakkara-hillshade.tif',
      rawLabel: 'Download Hillshade GeoTIFF',
      units: 'Illumination Index (315° azimuth, 45° solar altitude)',
      desc: 'Enhances micro-topographic ridge-and-valley textures, revealing NE–SW and N–S structural drainage incisions across the lateritic plateau.'
    },
    pseudocolour: {
      title: 'Pseudocolour Hypsometric Relief',
      layers: ['pseudocolour', 'outline'],
      pdf: 'downloads/maps-and-reports/kottarakkara-elevation-profile-map.pdf',
      raw: 'downloads/gis-datasets/kottarakkara-pseudocolour.tif',
      rawLabel: 'Download Pseudocolour GeoTIFF',
      units: 'Elevation ramp (17–124 m) paired with A-A1 to D-D1 West–East profiles',
      desc: 'Spectral elevation contrast clearly isolates the low-lying eastern Pulamon/KSRTC depression from elevated southwestern Ambalappuram–Alumpara highlands.'
    }
  };

  function sampleGrid(lon, lat) {
    if (!demGrid) return null;
    // Approximate linear interpolation inside bounds for rapid profile preview
    const b = demGrid.bounds;
    const fc = ((lon - b.west) / (b.east - b.west)) * (demGrid.width - 1);
    const fr = ((b.north - lat) / (b.north - b.south)) * (demGrid.height - 1);
    const c = Math.round(fc), r = Math.round(fr);
    if (c < 0 || c >= demGrid.width || r < 0 || r >= demGrid.height) return null;
    return demGrid.elevation[r * demGrid.width + c];
  }

  function renderProfileChart(transectKey) {
    if (!demGrid) return;
    // Latitudes corresponding roughly to A-A1 (N), B-B1, C-C1, D-D1 (S) from ELEVATION PROFILE KTR COMPLETED.pdf
    const lats = { 'A-A1': 9.005, 'B-B1': 8.996, 'C-C1': 8.986, 'D-D1': 8.976 };
    const lat = lats[transectKey] || 8.996;
    const pts = [];
    const labels = [];
    const steps = 60;
    const lonStart = 76.750, lonEnd = 76.803;
    for (let i = 0; i <= steps; i++) {
      const lon = lonStart + (i / steps) * (lonEnd - lonStart);
      const z = sampleGrid(lon, lat);
      pts.push(z);
      labels.push(`${Math.round((i / steps) * 5.8 * 1000)}m`);
    }
    window.KTRUtils.createChart('atlasProfileChart', {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: `Transect ${transectKey} Elevation (m) @ ${lat.toFixed(3)}°N`,
          data: pts,
          borderColor: '#c2592b',
          backgroundColor: 'rgba(194, 89, 43, 0.16)',
          fill: true,
          spanGaps: true,
          tension: 0.25,
          pointRadius: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: { y: { min: 10, max: 130, title: { display: true, text: 'Elevation (m)' } } }
      }
    });
  }

  async function selectAtlas(key) {
    const item = ATLAS_ITEMS[key];
    if (!item) return;
    document.querySelectorAll('#atlasTabs .tab-btn').forEach(b => b.classList.toggle('active', b.dataset.atlas === key));
    const detail = document.getElementById('atlasDetailBox');
    if (detail) {
      detail.innerHTML = `
        <h3>${item.title}</h3>
        <p style="margin:0.4rem 0;color:#52635e;"><strong>Legend & Units:</strong> ${item.units}</p>
        <p style="margin-bottom:0.85rem;">${item.desc}</p>
        <div class="download-row">
          <button type="button" class="btn btn-primary btn-sm" onclick="window.KTRModal.openPdf('${item.pdf}', '${item.title}')">Preview PDF</button>
          <a class="btn btn-secondary btn-sm" href="${encodeURI(item.pdf)}" download="${item.pdf.split('/').pop()}">Download PDF</a>
          <a class="btn btn-secondary btn-sm" href="${encodeURI(item.raw)}" download="${item.raw.split('/').pop()}">${item.rawLabel}</a>
          <a class="btn btn-primary btn-sm" href="interactive-map.html?mode=3d">Launch 3D Terrain</a>
        </div>
      `;
    }
    if (atlasMap) await renderMapLayers(atlasMap, atlasGroup, item.layers);
  }

  // Watershed Chart + Mini Map
  async function initWatershedAndDisaster() {
    const wsEl = document.getElementById('watershedMiniMap');
    if (wsEl && typeof L !== 'undefined') {
      const wsMap = L.map('watershedMiniMap', { center: window.KTRLayers.CENTER, zoom: 12.6 });
      addTileFallback(wsMap);
      const grp = L.layerGroup().addTo(wsMap);
      await renderMapLayers(wsMap, grp, ['watershed', 'drainage', 'outline']);
    }

    const drainCsv = await window.KTRUtils.fetchCsv('data/tables/drainage_summary.csv');
    const orders = drainCsv.filter(r => r.Stream_Order !== 'Total');
    window.KTRUtils.createChart('drainageOrderChart', {
      type: 'bar',
      data: {
        labels: orders.map(o => o.Stream_Order),
        datasets: [
          { label: 'Length (km)', data: orders.map(o => Number(o.Length_km)), backgroundColor: '#156594', borderRadius: 5 },
          { label: 'Segments', data: orders.map(o => Number(o.Segment_Count)), backgroundColor: '#2f9e8f', borderRadius: 5 }
        ]
      },
      options: { responsive: true, maintainAspectRatio: false }
    });

    // Disaster Susceptibility Map (Derived from DEM <35m & Slope >15 deg + Geomorphology Valley Fill)
    const disEl = document.getElementById('disasterMiniMap');
    if (disEl && typeof L !== 'undefined' && demGrid) {
      const dMap = L.map('disasterMiniMap', { center: window.KTRLayers.CENTER, zoom: 12.6 });
      addTileFallback(dMap);
      const grp = L.layerGroup().addTo(dMap);
      await renderMapLayers(dMap, grp, ['geomorphology', 'drainage', 'outline']);

      // Plot derived susceptibility hotspots directly from DEM/Slope grid
      const b = demGrid.bounds;
      let lowCount = 0, steepCount = 0;
      for (let r = 0; r < demGrid.height; r += 2) {
        const lat = b.north - (r / (demGrid.height - 1)) * (b.north - b.south);
        for (let c = 0; c < demGrid.width; c += 2) {
          const idx = r * demGrid.width + c;
          const z = demGrid.elevation[idx];
          const slp = demGrid.slope[idx];
          if (z === null) continue;
          const lon = b.west + (c / (demGrid.width - 1)) * (b.east - b.west);
          if (z <= 30) {
            lowCount++;
            L.circleMarker([lat, lon], { radius: 3.5, stroke: false, fillColor: '#0277bd', fillOpacity: 0.55 })
              .bindPopup(`<strong>GIS-Derived Lowland Waterlogging Zone</strong><br>DEM Elevation: ${z} m | Slope: ${slp}°`).addTo(grp);
          } else if (slp !== null && slp >= 15) {
            steepCount++;
            L.circleMarker([lat, lon], { radius: 3.5, stroke: false, fillColor: '#d84315', fillOpacity: 0.7 })
              .bindPopup(`<strong>GIS-Derived Steep Slope Zone</strong><br>Slope: ${slp}° | Elevation: ${z} m`).addTo(grp);
          }
        }
      }

      // Compute exact valid cell terrain classes across full 212x172 DEM/Slope grid
      let floodCells = 0, modLowCells = 0, steepCells = 0, totalValid = 0;
      for (let i = 0; i < demGrid.elevation.length; i++) {
        const z = demGrid.elevation[i], s = demGrid.slope[i];
        if (z === null) continue;
        totalValid++;
        if (z <= 32) floodCells++;
        else if (z <= 45) modLowCells++;
        if (s !== null && s >= 15) steepCells++;
      }

      window.KTRUtils.createChart('disasterSusceptChart', {
        type: 'doughnut',
        data: {
          labels: [
            `Lowland / Valley Waterlogging Zone (≤32 m): ${((floodCells / totalValid) * 100).toFixed(1)}%`,
            `Moderate Runoff Transition (33–45 m): ${((modLowCells / totalValid) * 100).toFixed(1)}%`,
            `Steep Slope Watch Cells (≥15°): ${((steepCells / totalValid) * 100).toFixed(1)}%`,
            `Stable Lateritic Plateau (>45 m, <15°)`
          ],
          datasets: [{
            data: [floodCells, modLowCells, steepCells, Math.max(0, totalValid - floodCells - modLowCells - steepCells)],
            backgroundColor: ['#0277bd', '#2f9e8f', '#d84315', '#8fa89f'],
            borderColor: '#fff',
            borderWidth: 2
          }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 11 } } } } }
      });
    }
  }

  document.addEventListener('DOMContentLoaded', async () => {
    // Load DEM grid once for elevation profile & disaster susceptibility
    try {
      demGrid = await window.KTRUtils.fetchJson('data/rasters/dem_grid.json');
    } catch (e) { console.warn('DEM grid load warning:', e); }

    if (typeof L !== 'undefined') {
      const tEl = document.getElementById('thematicMiniMap');
      if (tEl) {
        thematicMap = L.map('thematicMiniMap', { center: window.KTRLayers.CENTER, zoom: 12.6 });
        addTileFallback(thematicMap);
        thematicLayerGroup = L.layerGroup().addTo(thematicMap);
      }

      const aEl = document.getElementById('atlasMiniMap');
      if (aEl) {
        atlasMap = L.map('atlasMiniMap', { center: window.KTRLayers.CENTER, zoom: 12.6 });
        addTileFallback(atlasMap);
        atlasGroup = L.layerGroup().addTo(atlasMap);
      }
    }

    document.querySelectorAll('#thematicTabs .tab-btn').forEach(btn => {
      btn.addEventListener('click', () => selectTheme(btn.dataset.theme));
    });
    document.querySelectorAll('#atlasTabs .tab-btn').forEach(btn => {
      btn.addEventListener('click', () => selectAtlas(btn.dataset.atlas));
    });
    document.querySelectorAll('#transectTabs .tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#transectTabs .tab-btn').forEach(b => b.classList.toggle('active', b === btn));
        renderProfileChart(btn.dataset.transect);
      });
    });

    await selectTheme('location');
    await selectAtlas('dem');
    renderProfileChart('A-A1');
    await initWatershedAndDisaster();
  });
})();
