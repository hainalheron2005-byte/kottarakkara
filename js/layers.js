/**
 * Unified GIS Layer Facade (window.KTRLayers)
 * Aggregates modular configurations from layers/:
 *  - layers/point-images.js
 *  - layers/thematic-layers.js
 *  - layers/social-resources.js
 *  - layers/economic-resources.js
 *  - layers/legend-config.js
 * Preserves backward compatibility with js/map.js, js/thematic.js,
 * js/contributions.js, and js/user-panel.js without duplicating definitions.
 */
(function () {
  const thematic = window.KTRThematicLayers || {};
  const social = window.KTRSocialResources || {};
  const economic = window.KTREconomicResources || {};
  const legendCfg = window.KTRLegendConfig || {};
  const pointImages = window.KTRPointImages || {};

  const catalog = typeof legendCfg.buildGroupedCatalog === 'function'
    ? legendCfg.buildGroupedCatalog(thematic, social, economic)
    : { groups: thematic.GROUPS || [], legends: thematic.LEGENDS || {} };

  window.KTRLayers = {
    CENTER: thematic.CENTER || [8.9935, 76.7735],
    DEFAULT_ZOOM: thematic.DEFAULT_ZOOM || 13,
    RASTER_BOUNDS: thematic.RASTER_BOUNDS || [[8.9670807, 76.7473625], [9.0154207, 76.8056931]],

    GEOMORPH_COLORS: thematic.GEOMORPH_COLORS || {},
    GEOLOGY_COLORS: thematic.GEOLOGY_COLORS || {},
    DRAINAGE_COLORS: thematic.DRAINAGE_COLORS || {},
    ROAD_COLORS: thematic.ROAD_COLORS || {},
    WATERSHED_COLORS: thematic.WATERSHED_COLORS || {},

    ACCORDION_CATEGORIES: legendCfg.ACCORDION_CATEGORIES || [],
    GROUPS: catalog.groups,
    LEGENDS: catalog.legends,

    styleFeature(layerId, feature) {
      return typeof thematic.styleFeature === 'function'
        ? thematic.styleFeature(layerId, feature)
        : { color: '#145345', weight: 2, fillOpacity: 0.25 };
    },

    popupHtml(layerId, props, coords) {
      return typeof thematic.popupHtml === 'function'
        ? thematic.popupHtml(layerId, props, coords)
        : '';
    },

    buildPointPopupHtml(opts) {
      return typeof pointImages.buildPointPopupHtml === 'function'
        ? pointImages.buildPointPopupHtml(opts)
        : '';
    },

    compressImageFile(file, maxDim, maxChars) {
      return typeof pointImages.compressImageFile === 'function'
        ? pointImages.compressImageFile(file, maxDim, maxChars)
        : Promise.resolve('');
    }
  };
})();
