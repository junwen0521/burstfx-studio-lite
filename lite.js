/*!
 * BurstFX Studio Lite — Free Browser Edition UI Controller (derived from v1.0.0)
 * Copyright (c) 2026 Zhang Jun Wen
 */
(function () {
  'use strict';

  var Core = window.BurstFXCore;
  var Presets = window.BurstFXPresets.PRESETS;
  // ---- Lite edition limits ----
  var PRO_URL = 'https://wuyoung.gumroad.com/l/vzuip';
  var FREE_PRESETS = ['Fireball Explosion', 'Pixel Hit Spark', 'Healing Aura Loop', 'Coin Collect'];
  var LITE_MAX_FRAME_SIZE = 64;
  var LITE_MAX_FRAMES = 8;

  function isFreePreset(name) { return FREE_PRESETS.indexOf(name) !== -1; }

  function openProModal(reason) {
    var m = document.getElementById('proModal');
    document.getElementById('proModalReason').textContent = reason || 'This feature is included in BurstFX Studio Pro.';
    m.classList.remove('hidden');
  }
  function closeProModal() { document.getElementById('proModal').classList.add('hidden'); }

  function clampToLite(doc) {
    if (doc.sheet.frameSize > LITE_MAX_FRAME_SIZE) doc.sheet.frameSize = LITE_MAX_FRAME_SIZE;
    if (doc.sheet.frameCount > LITE_MAX_FRAMES) doc.sheet.frameCount = LITE_MAX_FRAMES;
    doc.post.normalMapEnabled = false;
    return doc;
  }

  var state = {
    doc: clampToLite(Core.cloneDocument(Presets[0])),
    presetIndex: 0,
    selectedLayer: 0,
    viewMode: 'anim',     // 'anim' | 'sheet' | 'split'
    channel: 'diffuse',   // 'diffuse' | 'normal'
    bg: 'dark',
    zoom: 3,
    playing: true,
    frame: 0,
    baked: null,
    lastTick: 0
  };

  // Expose state & helpers for automated testing
  window.__BURSTFX__ = {
    getState: function () { return state; },
    loadPreset: function (idx) { loadPreset(idx); },
    rebake: function () { rebake(); },
    setViewMode: function (m) { setViewMode(m); },
    setChannel: function (c) { setChannel(c); },
    isFreePreset: isFreePreset,
    freePresets: FREE_PRESETS,
    proUrl: PRO_URL
  };

  var el = {
    presetSelect: document.getElementById('presetSelect'),
    presetGrid: document.getElementById('presetGrid'),
    layerList: document.getElementById('layerList'),
    animCanvas: document.getElementById('animCanvas'),
    sheetCanvas: document.getElementById('sheetCanvas'),
    animPane: document.getElementById('animPane'),
    sheetPane: document.getElementById('sheetPane'),
    canvasHost: document.getElementById('canvasHost'),
    frameScrubber: document.getElementById('frameScrubber'),
    frameReadout: document.getElementById('frameReadout'),
    sheetInfo: document.getElementById('sheetInfo'),
    statusBar: document.getElementById('statusBar'),
    btnPlayPause: document.getElementById('btnPlayPause'),
    zoomSelect: document.getElementById('zoomSelect'),
    tabLayer: document.getElementById('tab-layer'),
    tabSheet: document.getElementById('tab-sheet'),
    tabPost: document.getElementById('tab-post')
  };

  function setStatus(msg) {
    el.statusBar.textContent = msg;
  }

  function loadPreset(idx) {
    idx = Math.max(0, Math.min(Presets.length - 1, idx));
    state.presetIndex = idx;
    if (!isFreePreset(Presets[idx].name)) {
      openProModal('"' + Presets[idx].name + '" is a Pro preset. Lite includes ' + FREE_PRESETS.join(', ') + '.');
      el.presetSelect.value = String(state.presetIndex);
      return;
    }
    state.doc = clampToLite(Core.cloneDocument(Presets[idx]));
    state.selectedLayer = 0;
    state.frame = 0;
    el.presetSelect.value = String(idx);
    renderPresetList();
    renderLayerList();
    renderInspectors();
    rebake();
    setStatus('Loaded preset: ' + state.doc.name);
  }

  function rebake() {
    var t0 = performance.now();
    state.baked = Core.bakeSpriteSheet(state.doc);
    var dt = (performance.now() - t0).toFixed(1);
    var layout = state.baked.layout;

    el.frameScrubber.max = String(Math.max(0, layout.frameCount - 1));
    if (state.frame >= layout.frameCount) state.frame = 0;
    el.frameScrubber.value = String(state.frame);

    el.sheetInfo.textContent = layout.width + '×' + layout.height + ' px • ' +
      layout.cols + '×' + layout.rows + ' • ' + state.doc.sheet.fps + ' FPS • ' + layout.frameCount + 'f';

    drawSheetCanvas();
    drawAnimFrame();
    setStatus('Baked "' + state.doc.name + '" (' + layout.frameCount + ' frames @ ' + layout.frameSize + 'px) in ' + dt + ' ms.');
  }

  function drawAnimFrame() {
    if (!state.baked) return;
    var size = state.baked.layout.frameSize;
    var f = state.frame % state.baked.frames.length;
    var rgba = state.baked.frames[f];
    if (state.channel === 'normal') {
      rgba = Core.generateNormalMap(rgba, size, size, state.doc.post.normalStrength || 2.5);
    }
    el.animCanvas.width = size;
    el.animCanvas.height = size;
    el.animCanvas.style.width = (size * state.zoom) + 'px';
    el.animCanvas.style.height = (size * state.zoom) + 'px';
    el.animCanvas.classList.toggle('pixelated', !!state.doc.post.pixelateEnabled || state.zoom >= 2);
    var ctx = el.animCanvas.getContext('2d');
    ctx.putImageData(new ImageData(rgba, size, size), 0, 0);
    el.frameReadout.textContent = 'Frame ' + String(f + 1).padStart(2, '0') + ' / ' + String(state.baked.frames.length).padStart(2, '0');
    el.frameScrubber.value = String(f);
  }

  function drawSheetCanvas() {
    if (!state.baked) return;
    var layout = state.baked.layout;
    var rgba = state.baked.sheetRGBA;
    if (state.channel === 'normal') {
      rgba = state.baked.normalRGBA || Core.generateNormalMap(state.baked.sheetRGBA, layout.width, layout.height, state.doc.post.normalStrength || 2.5);
    }
    el.sheetCanvas.width = layout.width;
    el.sheetCanvas.height = layout.height;
    var maxDisplay = state.viewMode === 'split' ? 460 : 680;
    var scale = Math.min(2, maxDisplay / Math.max(layout.width, layout.height));
    el.sheetCanvas.style.width = Math.round(layout.width * scale) + 'px';
    el.sheetCanvas.style.height = Math.round(layout.height * scale) + 'px';
    el.sheetCanvas.classList.toggle('pixelated', !!state.doc.post.pixelateEnabled);
    var ctx = el.sheetCanvas.getContext('2d');
    ctx.putImageData(new ImageData(rgba, layout.width, layout.height), 0, 0);
  }

  function setViewMode(mode) {
    state.viewMode = mode;
    document.querySelectorAll('#viewModeGroup .seg').forEach(function (b) {
      b.classList.toggle('active', b.dataset.view === mode);
    });
    el.animPane.classList.toggle('hidden', mode === 'sheet');
    el.sheetPane.classList.toggle('hidden', mode === 'anim');
    drawSheetCanvas();
    drawAnimFrame();
  }

  function setChannel(ch) {
    if (ch === 'normal') {
      openProModal('Normal-map preview and normal-map sheet baking are Pro features.');
      return;
    }
    state.channel = ch;
    document.querySelectorAll('#channelGroup .seg').forEach(function (b) {
      b.classList.toggle('active', b.dataset.chan === ch);
    });
    drawSheetCanvas();
    drawAnimFrame();
  }

  function renderPresetList() {
    el.presetSelect.innerHTML = '';
    el.presetGrid.innerHTML = '';
    Presets.forEach(function (p, i) {
      var opt = document.createElement('option');
      opt.value = String(i);
      opt.textContent = (i + 1) + '. ' + p.name + (isFreePreset(p.name) ? '' : '  (Pro)');
      if (i === state.presetIndex) opt.selected = true;
      el.presetSelect.appendChild(opt);

      var btn = document.createElement('button');
      var free = isFreePreset(p.name);
      btn.className = 'preset-btn' + (i === state.presetIndex ? ' active' : '') + (free ? '' : ' pro-locked');
      btn.dataset.preset = p.name;
      btn.innerHTML = '<span>' + p.name + '</span>' + (free ? '<span class="preset-cat">' + (p.category || 'VFX') + '</span>' : '<span class="pro-badge">Pro</span>');
      btn.addEventListener('click', function () { loadPreset(i); });
      el.presetGrid.appendChild(btn);
    });
  }

  function renderLayerList() {
    el.layerList.innerHTML = '';
    state.doc.layers.forEach(function (layer, idx) {
      var item = document.createElement('div');
      item.className = 'layer-item' + (idx === state.selectedLayer ? ' active' : '') + (layer.visible ? '' : ' muted');
      var grad = 'linear-gradient(180deg,' + layer.colorStart + ',' + layer.colorMid + ',' + layer.colorEnd + ')';
      item.innerHTML =
        '<button class="layer-eye" title="Toggle visibility">' + (layer.visible ? '👁' : '🚫') + '</button>' +
        '<div class="layer-swatch" style="background:' + grad + '"></div>' +
        '<div class="layer-meta">' +
          '<div class="layer-name">' + layer.name + '</div>' +
          '<div class="layer-sub">' + layer.shape + ' • ' + layer.mode + ' • ×' + layer.count + '</div>' +
        '</div>';
      item.querySelector('.layer-eye').addEventListener('click', function (ev) {
        ev.stopPropagation();
        layer.visible = !layer.visible;
        renderLayerList();
        rebake();
      });
      item.addEventListener('click', function () {
        state.selectedLayer = idx;
        renderLayerList();
        renderLayerInspector();
      });
      el.layerList.appendChild(item);
    });
  }

  function makeSlider(label, value, min, max, step, onChange, fmt) {
    var wrap = document.createElement('div');
    wrap.className = 'field';
    var row = document.createElement('div');
    row.className = 'field-row';
    var lab = document.createElement('label'); lab.textContent = label;
    var valEl = document.createElement('span'); valEl.className = 'val';
    valEl.textContent = fmt ? fmt(value) : String(value);
    row.appendChild(lab); row.appendChild(valEl);
    var inp = document.createElement('input');
    inp.type = 'range'; inp.min = String(min); inp.max = String(max); inp.step = String(step); inp.value = String(value);
    inp.addEventListener('input', function () {
      var v = parseFloat(inp.value);
      valEl.textContent = fmt ? fmt(v) : String(v);
      onChange(v);
      rebake();
    });
    wrap.appendChild(row); wrap.appendChild(inp);
    return wrap;
  }

  function makeSelect(label, value, options, onChange) {
    var wrap = document.createElement('div');
    wrap.className = 'field';
    var lab = document.createElement('label'); lab.textContent = label;
    var sel = document.createElement('select');
    options.forEach(function (o) {
      var opt = document.createElement('option');
      var ov = typeof o === 'string' ? o : o.id;
      var ol = typeof o === 'string' ? o : o.label;
      opt.value = String(ov); opt.textContent = ol;
      if (String(ov) === String(value)) opt.selected = true;
      sel.appendChild(opt);
    });
    sel.addEventListener('change', function () { onChange(sel.value); renderLayerList(); rebake(); });
    wrap.appendChild(lab); wrap.appendChild(sel);
    return wrap;
  }

  function makeToggle(label, checked, onChange) {
    var row = document.createElement('label');
    row.className = 'toggle-row';
    var sp = document.createElement('span'); sp.textContent = label;
    var cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = !!checked;
    cb.addEventListener('change', function () { onChange(cb.checked); rebake(); });
    row.appendChild(sp); row.appendChild(cb);
    return row;
  }

  function proRow(label, reason) {
    var row = document.createElement('button');
    row.type = 'button';
    row.className = 'toggle-row pro-row';
    row.innerHTML = '<span>' + label + '</span><span class="pro-badge">Pro</span>';
    row.addEventListener('click', function () { openProModal(reason); });
    return row;
  }

  function renderLayerInspector() {
    var c = el.tabLayer;
    c.innerHTML = '';
    var L = state.doc.layers[state.selectedLayer];
    if (!L) return;

    var nameField = document.createElement('div');
    nameField.className = 'field';
    nameField.innerHTML = '<label>Layer Name</label>';
    var nameInp = document.createElement('input');
    nameInp.type = 'text'; nameInp.value = L.name;
    nameInp.addEventListener('input', function () { L.name = nameInp.value; renderLayerList(); });
    nameField.appendChild(nameInp);
    c.appendChild(nameField);

    c.appendChild(makeSelect('Particle Shape', L.shape, Core.SHAPES, function (v) { L.shape = v; }));
    c.appendChild(makeSelect('Emitter Mode', L.mode, Core.MODES, function (v) { L.mode = v; }));
    c.appendChild(makeSelect('Blend Mode', L.blendMode, Core.BLEND_MODES, function (v) { L.blendMode = v; }));
    c.appendChild(makeSelect('Alpha Curve', L.alphaCurve, Core.ALPHA_CURVES, function (v) { L.alphaCurve = v; }));

    var g1 = document.createElement('div'); g1.className = 'group-title'; g1.textContent = '3-Stop Color Gradient';
    c.appendChild(g1);
    var colRow = document.createElement('div'); colRow.className = 'color-row';
    [['Start', 'colorStart'], ['Mid', 'colorMid'], ['End', 'colorEnd']].forEach(function (pair) {
      var box = document.createElement('div'); box.className = 'color-box';
      var sp = document.createElement('span'); sp.style.fontSize = '10px'; sp.textContent = pair[0];
      var ci = document.createElement('input'); ci.type = 'color'; ci.value = L[pair[1]];
      ci.addEventListener('input', function () { L[pair[1]] = ci.value; renderLayerList(); rebake(); });
      box.appendChild(sp); box.appendChild(ci); colRow.appendChild(box);
    });
    c.appendChild(colRow);

    var g2 = document.createElement('div'); g2.className = 'group-title'; g2.textContent = 'Emission & Timing';
    c.appendChild(g2);
    c.appendChild(makeSlider('Seed', L.seed, 1, 9999, 1, function (v) { L.seed = Math.round(v); }));
    c.appendChild(makeSlider('Particle Count', L.count, 1, 200, 1, function (v) { L.count = Math.round(v); renderLayerList(); }));
    c.appendChild(makeSlider('Lifetime', L.lifetime, 0.1, 1.5, 0.02, function (v) { L.lifetime = v; }, function (v) { return v.toFixed(2); }));
    c.appendChild(makeSlider('Start Delay', L.startDelay, 0, 0.75, 0.02, function (v) { L.startDelay = v; }, function (v) { return v.toFixed(2); }));

    var g3 = document.createElement('div'); g3.className = 'group-title'; g3.textContent = 'Motion & Forces';
    c.appendChild(g3);
    c.appendChild(makeSlider('Speed Min', L.speedMin, 0, 2.5, 0.05, function (v) { L.speedMin = v; }, function (v) { return v.toFixed(2); }));
    c.appendChild(makeSlider('Speed Max', L.speedMax, 0, 2.5, 0.05, function (v) { L.speedMax = v; }, function (v) { return v.toFixed(2); }));
    c.appendChild(makeSlider('Direction (°)', L.direction, -180, 180, 5, function (v) { L.direction = v; }, function (v) { return v + '°'; }));
    c.appendChild(makeSlider('Spread (°)', L.spread, 0, 360, 5, function (v) { L.spread = v; }, function (v) { return v + '°'; }));
    c.appendChild(makeSlider('Spawn Radius', L.spawnRadius, 0, 0.45, 0.01, function (v) { L.spawnRadius = v; }, function (v) { return v.toFixed(2); }));
    c.appendChild(makeSlider('Gravity', L.gravity, -2.5, 2.5, 0.05, function (v) { L.gravity = v; }, function (v) { return v.toFixed(2); }));
    c.appendChild(makeSlider('Drag', L.drag, 0, 6, 0.1, function (v) { L.drag = v; }, function (v) { return v.toFixed(1); }));
    c.appendChild(makeSlider('Vortex / Swirl', L.vortex, -6, 6, 0.1, function (v) { L.vortex = v; }, function (v) { return v.toFixed(1); }));

    var g4 = document.createElement('div'); g4.className = 'group-title'; g4.textContent = 'Size & Rotation';
    c.appendChild(g4);
    c.appendChild(makeSlider('Size Start', L.sizeStart, 0.02, 0.95, 0.01, function (v) { L.sizeStart = v; }, function (v) { return v.toFixed(2); }));
    c.appendChild(makeSlider('Size End', L.sizeEnd, 0.01, 0.95, 0.01, function (v) { L.sizeEnd = v; }, function (v) { return v.toFixed(2); }));
    c.appendChild(makeSlider('Rotation Start (°)', L.rotationStart, -180, 180, 5, function (v) { L.rotationStart = v; }, function (v) { return v + '°'; }));
    c.appendChild(makeSlider('Rotation Spread (°)', L.rotationSpread, 0, 360, 5, function (v) { L.rotationSpread = v; }, function (v) { return v + '°'; }));
    c.appendChild(makeSlider('Spin (°/clip)', L.spin, -360, 360, 5, function (v) { L.spin = v; }, function (v) { return v + '°'; }));
  }

  function renderSheetInspector() {
    var c = el.tabSheet;
    c.innerHTML = '';
    var S = state.doc.sheet;

    var pf = document.createElement('div'); pf.className = 'field';
    pf.innerHTML = '<label>Effect / Export Name</label>';
    var pi = document.createElement('input'); pi.type = 'text'; pi.value = state.doc.name;
    pi.addEventListener('input', function () { state.doc.name = pi.value; });
    pf.appendChild(pi);
    c.appendChild(pf);

    c.appendChild(makeSelect('Frame Size (px) — Lite: up to 64 px', S.frameSize, [
      { id: 32, label: '32 × 32 px' },
      { id: 64, label: '64 × 64 px (Lite max)' }
    ], function (v) { S.frameSize = Math.min(LITE_MAX_FRAME_SIZE, parseInt(v, 10)); }));
    c.appendChild(proRow('128 / 256 px HD frames', 'HD 128px and 256px frames are available in Pro.'));

    c.appendChild(makeSelect('Frame Count — Lite: up to 8 frames', S.frameCount, [
      { id: 4, label: '4 frames' },
      { id: 6, label: '6 frames' },
      { id: 8, label: '8 frames (Lite max)' }
    ], function (v) { S.frameCount = Math.min(LITE_MAX_FRAMES, parseInt(v, 10)); }));
    c.appendChild(proRow('12–32 frame clips', 'Longer 12–32 frame clips are available in Pro.'));

    c.appendChild(makeSlider('Playback FPS', S.fps, 12, 60, 1, function (v) { S.fps = Math.round(v); }, function (v) { return v + ' FPS'; }));
    c.appendChild(makeSlider('Columns (0 = Auto)', S.columns, 0, 16, 1, function (v) { S.columns = Math.round(v); }, function (v) { return v === 0 ? 'Auto' : String(v); }));
    c.appendChild(makeSlider('Cell Padding (px)', S.padding, 0, 16, 1, function (v) { S.padding = Math.round(v); }, function (v) { return v + ' px'; }));
  }

  function renderPostInspector() {
    var c = el.tabPost;
    c.innerHTML = '';
    var P = state.doc.post;

    var g1 = document.createElement('div'); g1.className = 'group-title'; g1.textContent = 'Retro Pixel-Art Post-Pass';
    c.appendChild(g1);
    c.appendChild(makeToggle('Enable Pixelation', P.pixelateEnabled, function (v) { P.pixelateEnabled = v; }));
    c.appendChild(makeSlider('Pixel Block Size', P.pixelSize, 2, 12, 1, function (v) { P.pixelSize = Math.round(v); }, function (v) { return v + ' px'; }));
    c.appendChild(makeToggle('Color Quantization', P.quantizeEnabled, function (v) { P.quantizeEnabled = v; }));
    c.appendChild(makeSlider('Color Levels / Channel', P.colorSteps, 2, 24, 1, function (v) { P.colorSteps = Math.round(v); }));
    c.appendChild(makeToggle('Pixel Silhouette Outline', P.outlineEnabled, function (v) { P.outlineEnabled = v; }));

    var ocRow = document.createElement('div'); ocRow.className = 'field';
    ocRow.innerHTML = '<label>Outline Color</label>';
    var ocInp = document.createElement('input'); ocInp.type = 'color'; ocInp.value = P.outlineColor;
    ocInp.addEventListener('input', function () { P.outlineColor = ocInp.value; rebake(); });
    ocRow.appendChild(ocInp);
    c.appendChild(ocRow);

    var g2 = document.createElement('div'); g2.className = 'group-title'; g2.textContent = '2D Lighting Normal Map Bake';
    c.appendChild(g2);
    c.appendChild(proRow('Bake Tangent-Space Normal Sheet', 'Normal-map sprite-sheet baking is available in Pro.'));
  }

  function renderInspectors() {
    renderLayerInspector();
    renderSheetInspector();
    renderPostInspector();
  }

  function rgbaToPngBytes(rgba, w, h) {
    var cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    cv.getContext('2d').putImageData(new ImageData(rgba, w, h), 0, 0);
    var dataUrl = cv.toDataURL('image/png');
    var bin = atob(dataUrl.split(',')[1]);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }

  function downloadBytes(bytes, filename, mime) {
    var blob = new Blob([bytes], { type: mime || 'application/octet-stream' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 500);
  }

  // Bind UI events
  el.presetSelect.addEventListener('change', function () { loadPreset(parseInt(el.presetSelect.value, 10)); });

  document.getElementById('btnRandomSeed').addEventListener('click', function () {
    state.doc.layers.forEach(function (l) { l.seed = Math.floor(Math.random() * 9990) + 1; });
    renderLayerInspector();
    rebake();
    setStatus('Randomized layer seeds.');
  });

  document.getElementById('btnLayerAdd').addEventListener('click', function () {
    state.doc.layers.push(Core.defaultLayer({ name: 'Layer ' + (state.doc.layers.length + 1), seed: Math.floor(Math.random() * 9000) + 100 }));
    state.selectedLayer = state.doc.layers.length - 1;
    renderLayerList(); renderLayerInspector(); rebake();
  });
  document.getElementById('btnLayerDup').addEventListener('click', function () {
    var cur = state.doc.layers[state.selectedLayer];
    if (!cur) return;
    var copy = JSON.parse(JSON.stringify(cur));
    copy.name = cur.name + ' Copy';
    copy.seed = cur.seed + 7;
    state.doc.layers.splice(state.selectedLayer + 1, 0, copy);
    state.selectedLayer++;
    renderLayerList(); renderLayerInspector(); rebake();
  });
  document.getElementById('btnLayerUp').addEventListener('click', function () {
    if (state.selectedLayer <= 0) return;
    var arr = state.doc.layers;
    var tmp = arr[state.selectedLayer - 1];
    arr[state.selectedLayer - 1] = arr[state.selectedLayer];
    arr[state.selectedLayer] = tmp;
    state.selectedLayer--;
    renderLayerList(); rebake();
  });
  document.getElementById('btnLayerDown').addEventListener('click', function () {
    if (state.selectedLayer >= state.doc.layers.length - 1) return;
    var arr = state.doc.layers;
    var tmp = arr[state.selectedLayer + 1];
    arr[state.selectedLayer + 1] = arr[state.selectedLayer];
    arr[state.selectedLayer] = tmp;
    state.selectedLayer++;
    renderLayerList(); rebake();
  });
  document.getElementById('btnLayerDel').addEventListener('click', function () {
    if (state.doc.layers.length <= 1) return;
    state.doc.layers.splice(state.selectedLayer, 1);
    state.selectedLayer = Math.max(0, state.selectedLayer - 1);
    renderLayerList(); renderLayerInspector(); rebake();
  });

  document.querySelectorAll('#viewModeGroup .seg').forEach(function (b) {
    b.addEventListener('click', function () { setViewMode(b.dataset.view); });
  });
  document.querySelectorAll('#channelGroup .seg').forEach(function (b) {
    b.addEventListener('click', function () { setChannel(b.dataset.chan); });
  });
  document.querySelectorAll('#bgGroup .seg').forEach(function (b) {
    b.addEventListener('click', function () {
      state.bg = b.dataset.bg;
      document.querySelectorAll('#bgGroup .seg').forEach(function (x) { x.classList.toggle('active', x === b); });
      el.canvasHost.className = 'canvas-host bg-' + state.bg;
    });
  });

  el.zoomSelect.addEventListener('change', function () {
    state.zoom = parseInt(el.zoomSelect.value, 10) || 3;
    drawAnimFrame();
  });

  document.querySelectorAll('.tabs .tab').forEach(function (t) {
    t.addEventListener('click', function () {
      var target = t.dataset.tab;
      document.querySelectorAll('.tabs .tab').forEach(function (x) { x.classList.toggle('active', x === t); });
      el.tabLayer.classList.toggle('hidden', target !== 'layer');
      el.tabSheet.classList.toggle('hidden', target !== 'sheet');
      el.tabPost.classList.toggle('hidden', target !== 'post');
    });
  });

  el.btnPlayPause.addEventListener('click', function () {
    state.playing = !state.playing;
    el.btnPlayPause.textContent = state.playing ? '⏸ Pause' : '▶ Play';
  });
  document.getElementById('btnPrevFrame').addEventListener('click', function () {
    state.playing = false; el.btnPlayPause.textContent = '▶ Play';
    var n = state.baked ? state.baked.frames.length : 1;
    state.frame = (state.frame - 1 + n) % n;
    drawAnimFrame();
  });
  document.getElementById('btnNextFrame').addEventListener('click', function () {
    state.playing = false; el.btnPlayPause.textContent = '▶ Play';
    var n = state.baked ? state.baked.frames.length : 1;
    state.frame = (state.frame + 1) % n;
    drawAnimFrame();
  });
  el.frameScrubber.addEventListener('input', function () {
    state.playing = false; el.btnPlayPause.textContent = '▶ Play';
    state.frame = parseInt(el.frameScrubber.value, 10) || 0;
    drawAnimFrame();
  });

  document.getElementById('btnExportPng').addEventListener('click', function () {
    if (!state.baked) rebake();
    var sh = state.doc.sheet;
    if (sh.frameSize > LITE_MAX_FRAME_SIZE || sh.frameCount > LITE_MAX_FRAMES) {
      openProModal('Lite PNG export supports up to 64px frames and 8 frames. Pro unlocks 128/256px and 12–32 frames.');
      return;
    }
    var layout = state.baked.layout;
    var slug = Core.slugify(state.doc.name);
    downloadBytes(rgbaToPngBytes(state.baked.sheetRGBA, layout.width, layout.height), slug + '_sheet.png', 'image/png');
    setStatus('Exported ' + slug + '_sheet.png (' + layout.width + '×' + layout.height + ' px). Pro adds normal maps, engine exports and the All-in-One ZIP.');
  });
  var proExports = {
    btnExportNormal: 'Normal Map sheet export is included in BurstFX Studio Pro.',
    btnExportGodot: 'Godot 4 SpriteFrames (.tres) export is included in BurstFX Studio Pro.',
    btnExportUnreal: 'Unreal Paper2D (.paper2dsprites) export is included in BurstFX Studio Pro.',
    btnExportUnity: 'Unity .burstfx.json presets and the Unity Editor package are included in BurstFX Studio Pro.',
    btnExportGif: 'Animated GIF export is included in BurstFX Studio Pro.',
    btnExportZip: 'The All-in-One Export Pack ZIP is included in BurstFX Studio Pro.'
  };
  Object.keys(proExports).forEach(function (id) {
    document.getElementById(id).addEventListener('click', function () { openProModal(proExports[id]); });
  });

  document.getElementById('proModalClose').addEventListener('click', closeProModal);
  document.getElementById('proModalDismiss').addEventListener('click', closeProModal);
  document.getElementById('proModal').addEventListener('click', function (ev) { if (ev.target === this) closeProModal(); });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') closeProModal(); });

  function loop(ts) {
    if (state.playing && state.baked && state.baked.frames.length > 0) {
      var interval = 1000 / Math.max(1, state.doc.sheet.fps || 20);
      if (ts - state.lastTick >= interval) {
        state.lastTick = ts;
        state.frame = (state.frame + 1) % state.baked.frames.length;
        drawAnimFrame();
      }
    }
    requestAnimationFrame(loop);
  }

  loadPreset(0);
  requestAnimationFrame(loop);
})();
