/*!
 * BurstFX Studio v1.0.0 — Deterministic 2D Procedural VFX & Particle Engine
 * Pure ES6, zero external dependencies. Works in browser (file:// & http://) and Node.js.
 * Copyright (c) 2026 Zhang Jun Wen
 */
(function (global) {
  'use strict';

  var SHAPES = [
    { id: 'soft_glow',      label: 'Soft Glow' },
    { id: 'sharp_spark',    label: 'Sharp Spark' },
    { id: 'pixel_square',   label: 'Pixel Square' },
    { id: 'pixel_circle',   label: 'Pixel Circle' },
    { id: 'shockwave_ring', label: 'Shockwave Ring' },
    { id: 'slash_arc',      label: 'Slash Arc' },
    { id: 'smoke_puff',     label: 'Smoke Puff' },
    { id: 'star_cross',     label: 'Star / Cross' },
    { id: 'bolt_shard',     label: 'Bolt / Shard' }
  ];

  var MODES = ['Burst', 'Continuous', 'Seamless Loop'];
  var ALPHA_CURVES = ['FadeOut', 'FadeInOut', 'Flash', 'Solid', 'Pulse'];
  var BLEND_MODES = ['Normal', 'Additive', 'Screen'];

  function mulberry32(seed) {
    var a = (seed | 0) >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function hexToRgb(hex) {
    if (!hex || typeof hex !== 'string') return [255, 255, 255];
    var s = hex.replace('#', '').trim();
    if (s.length === 3) s = s[0]+s[0]+s[1]+s[1]+s[2]+s[2];
    if (s.length !== 6) return [255, 255, 255];
    var n = parseInt(s, 16);
    if (isNaN(n)) return [255, 255, 255];
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function evalGradient(c0, c1, c2, u) {
    u = clamp(u, 0, 1);
    if (u < 0.5) {
      var k = u * 2;
      return [lerp(c0[0], c1[0], k), lerp(c0[1], c1[1], k), lerp(c0[2], c1[2], k)];
    } else {
      var k2 = (u - 0.5) * 2;
      return [lerp(c1[0], c2[0], k2), lerp(c1[1], c2[1], k2), lerp(c1[2], c2[2], k2)];
    }
  }

  function evalAlpha(curve, u) {
    u = clamp(u, 0, 1);
    switch (curve) {
      case 'FadeInOut':
        return u < 0.2 ? (u / 0.2) : Math.pow(1 - (u - 0.2) / 0.8, 1.3);
      case 'Flash':
        return u < 0.12 ? (u / 0.12) : Math.pow(1 - (u - 0.12) / 0.88, 2.2);
      case 'Solid':
        return u > 0.88 ? (1 - u) / 0.12 : 1.0;
      case 'Pulse':
        return Math.sin(u * Math.PI) * (0.65 + 0.35 * Math.sin(u * Math.PI * 4));
      case 'FadeOut':
      default:
        return Math.pow(1 - u, 1.25);
    }
  }

  function defaultLayer(overrides) {
    var base = {
      name: 'New Layer',
      visible: true,
      shape: 'soft_glow',
      mode: 'Burst',
      seed: 101,
      count: 24,
      lifetime: 0.75,
      startDelay: 0.0,
      speedMin: 0.15,
      speedMax: 0.75,
      direction: 0,
      spread: 360,
      spawnRadius: 0.05,
      gravity: 0.0,
      drag: 1.5,
      vortex: 0.0,
      sizeStart: 0.14,
      sizeEnd: 0.02,
      rotationStart: 0,
      rotationSpread: 360,
      spin: 90,
      colorStart: '#ffffff',
      colorMid: '#ffae2b',
      colorEnd: '#ff3b1f',
      alphaCurve: 'FadeOut',
      blendMode: 'Additive'
    };
    if (overrides) {
      for (var k in overrides) {
        if (Object.prototype.hasOwnProperty.call(overrides, k)) base[k] = overrides[k];
      }
    }
    return base;
  }

  function defaultDocument() {
    return {
      format: 'burstfx-preset',
      version: '1.0.0',
      name: 'Custom VFX',
      sheet: {
        frameSize: 128,
        frameCount: 16,
        fps: 20,
        columns: 0,
        padding: 2
      },
      post: {
        pixelateEnabled: false,
        pixelSize: 4,
        quantizeEnabled: false,
        colorSteps: 8,
        outlineEnabled: false,
        outlineColor: '#140c1c',
        normalMapEnabled: false,
        normalStrength: 2.5
      },
      layers: [defaultLayer()]
    };
  }

  function cloneDocument(doc) {
    return JSON.parse(JSON.stringify(doc));
  }

  function slugify(name) {
    return (name || 'burstfx')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '') || 'burstfx';
  }

  function getSheetLayout(sheet) {
    var frameSize = clamp(Math.round(sheet.frameSize || 128), 16, 512);
    var frameCount = clamp(Math.round(sheet.frameCount || 16), 1, 64);
    var padding = clamp(Math.round(sheet.padding || 0), 0, 32);
    var cols = sheet.columns && sheet.columns > 0 ? clamp(Math.round(sheet.columns), 1, frameCount) : Math.ceil(Math.sqrt(frameCount));
    var rows = Math.ceil(frameCount / cols);
    var width = cols * frameSize + (cols + 1) * padding;
    var height = rows * frameSize + (rows + 1) * padding;
    return { frameSize: frameSize, frameCount: frameCount, padding: padding, cols: cols, rows: rows, width: width, height: height };
  }

  // Evaluate signed/density coverage [0..1] for a particle shape in local normalized coordinates (lx, ly) in [-1, 1]
  function sampleShape(shape, lx, ly, pVar) {
    var r2 = lx * lx + ly * ly;
    if (r2 > 1.0) return 0;
    var d = Math.sqrt(r2);

    switch (shape) {
      case 'soft_glow': {
        var g = 1 - r2;
        return g * g;
      }
      case 'sharp_spark': {
        // Elongated diamond/needle along X axis
        var ax = Math.abs(lx);
        var ay = Math.abs(ly) * 3.2;
        var k = 1 - (ax + ay);
        return k > 0 ? Math.pow(k, 0.7) : 0;
      }
      case 'pixel_square': {
        return (Math.abs(lx) <= 0.75 && Math.abs(ly) <= 0.75) ? 1.0 : 0.0;
      }
      case 'pixel_circle': {
        return d <= 0.85 ? 1.0 : 0.0;
      }
      case 'shockwave_ring': {
        var band = Math.abs(d - 0.78) / 0.16;
        if (band >= 1.0) return 0;
        var w = 1 - band * band;
        return w * w;
      }
      case 'slash_arc': {
        // Crescent arc spanning roughly -110 deg to +110 deg
        var ang = Math.atan2(ly, lx);
        var maxAng = 2.05;
        if (Math.abs(ang) > maxAng) return 0;
        var taper = Math.cos((ang / maxAng) * Math.PI * 0.5);
        var thickness = 0.06 + 0.24 * taper;
        var centerR = 0.72;
        var dist = Math.abs(d - centerR) / thickness;
        if (dist >= 1.0) return 0;
        return (1 - dist * dist) * (0.35 + 0.65 * taper);
      }
      case 'smoke_puff': {
        // 3 overlapping soft lobes seeded by pVar
        var a1 = pVar * 6.28318;
        var ox1 = Math.cos(a1) * 0.28, oy1 = Math.sin(a1) * 0.28;
        var ox2 = Math.cos(a1 + 2.1) * 0.26, oy2 = Math.sin(a1 + 2.1) * 0.26;
        var ox3 = Math.cos(a1 + 4.2) * 0.24, oy3 = Math.sin(a1 + 4.2) * 0.24;
        var d0 = Math.max(0, 1 - (lx * lx + ly * ly) / 0.42);
        var d1 = Math.max(0, 1 - ((lx - ox1) * (lx - ox1) + (ly - oy1) * (ly - oy1)) / 0.34);
        var d2 = Math.max(0, 1 - ((lx - ox2) * (lx - ox2) + (ly - oy2) * (ly - oy2)) / 0.34);
        var d3 = Math.max(0, 1 - ((lx - ox3) * (lx - ox3) + (ly - oy3) * (ly - oy3)) / 0.32);
        var m = Math.max(d0, d1, d2, d3);
        return clamp(m * 1.15, 0, 1);
      }
      case 'star_cross': {
        var core = Math.max(0, 1 - d * 2.4);
        var rayH = Math.max(0, 1 - Math.abs(ly) * 6.5) * Math.max(0, 1 - Math.abs(lx));
        var rayV = Math.max(0, 1 - Math.abs(lx) * 6.5) * Math.max(0, 1 - Math.abs(ly));
        return clamp(Math.max(core, rayH, rayV), 0, 1);
      }
      case 'bolt_shard': {
        // Jagged bolt along X axis
        var jag = Math.sin(lx * 11.0 + pVar * 12.0) * 0.14;
        var thicknessB = (1 - Math.abs(lx)) * 0.22 + 0.04;
        var dy = Math.abs(ly - jag);
        if (dy > thicknessB) return 0;
        return 1 - (dy / thicknessB) * 0.65;
      }
      default:
        return Math.max(0, 1 - d);
    }
  }

  function renderFrameRaw(doc, frameIndex) {
    var sheet = doc.sheet || {};
    var size = clamp(Math.round(sheet.frameSize || 128), 16, 512);
    var frameCount = clamp(Math.round(sheet.frameCount || 16), 1, 64);
    var buf = new Float32Array(size * size * 4); // premultiplied-friendly float RGBA [0..1]

    var tNorm = frameCount <= 1 ? 0.5 : (frameIndex / frameCount);
    var layers = doc.layers || [];

    for (var li = 0; li < layers.length; li++) {
      var L = layers[li];
      if (!L || !L.visible) continue;

      var rng = mulberry32(((L.seed | 0) * 73856093) ^ ((li + 1) * 19349663));
      var count = clamp(Math.round(L.count || 1), 1, 300);
      var life = clamp(L.lifetime || 0.75, 0.08, 2.0);
      var startDelay = clamp(L.startDelay || 0, 0, 0.9);
      var dirRad = ((L.direction || 0) * Math.PI) / 180;
      var spreadRad = ((L.spread !== undefined ? L.spread : 360) * Math.PI) / 180;
      var c0 = hexToRgb(L.colorStart);
      var c1 = hexToRgb(L.colorMid);
      var c2 = hexToRgb(L.colorEnd);
      var blend = L.blendMode || 'Additive';

      for (var pi = 0; pi < count; pi++) {
        var rBirth = rng();
        var rAngle = rng();
        var rSpeed = rng();
        var rRad = rng();
        var rRadAng = rng();
        var rRot = rng();
        var rVar = rng();
        var rSizeJit = 0.8 + rng() * 0.4;

        var u = -1;
        if (L.mode === 'Seamless Loop') {
          var birthLoop = rBirth;
          var dtLoop = ((tNorm - birthLoop) % 1 + 1) % 1;
          u = dtLoop / Math.min(life, 1.0);
          if (u > 1.0) continue;
        } else if (L.mode === 'Continuous') {
          var birthCont = startDelay + (pi / Math.max(1, count)) * Math.max(0.05, 1.0 - startDelay) * 0.85 + rBirth * 0.08;
          var dtCont = tNorm - birthCont;
          if (dtCont < 0 || dtCont > life) continue;
          u = dtCont / life;
        } else {
          // Burst
          var birthBurst = startDelay + rBirth * 0.07;
          var dtBurst = tNorm - birthBurst;
          if (dtBurst < 0 || dtBurst > life) continue;
          u = dtBurst / life;
        }

        var alpha = evalAlpha(L.alphaCurve || 'FadeOut', u);
        if (alpha <= 0.004) continue;

        // Kinematics (closed-form analytical with drag + gravity + vortex)
        var ang = dirRad + (rAngle - 0.5) * spreadRad;
        var spd = lerp(L.speedMin || 0, L.speedMax || 0.5, rSpeed);
        var sr = (L.spawnRadius || 0) * Math.sqrt(rRad);
        var px = 0.5 + Math.cos(rRadAng * 6.28318) * sr;
        var py = 0.5 + Math.sin(rRadAng * 6.28318) * sr;

        var drag = Math.max(0, L.drag || 0);
        var effT = drag > 0.001 ? (1 - Math.exp(-drag * u)) / drag : u;
        var vx = Math.cos(ang) * spd;
        var vy = Math.sin(ang) * spd;

        px += vx * effT * 0.45;
        py += vy * effT * 0.45 + 0.5 * (L.gravity || 0) * u * u * 0.45;

        // Vortex swirl around center (0.5, 0.5)
        if (Math.abs(L.vortex || 0) > 0.001) {
          var dxC = px - 0.5, dyC = py - 0.5;
          var swirl = (L.vortex || 0) * u;
          var cs = Math.cos(swirl), sn = Math.sin(swirl);
          px = 0.5 + dxC * cs - dyC * sn;
          py = 0.5 + dxC * sn + dyC * cs;
        }

        var pSize = lerp(L.sizeStart || 0.12, L.sizeEnd || 0.02, u) * rSizeJit;
        var radiusPx = pSize * size * 0.5;
        if (radiusPx < 0.6) continue;

        var rotDeg = (L.rotationStart || 0) + (rRot - 0.5) * (L.rotationSpread || 0) + (L.spin || 0) * u;
        // For directional shapes like sharp_spark & bolt_shard, align with travel direction if rotationSpread == 0
        if ((L.shape === 'sharp_spark' || L.shape === 'bolt_shard') && (L.rotationSpread || 0) <= 1) {
          rotDeg += (ang * 180) / Math.PI;
        }
        var rotRad = (rotDeg * Math.PI) / 180;
        var cosR = Math.cos(-rotRad), sinR = Math.sin(-rotRad);

        var col = evalGradient(c0, c1, c2, u);
        var cr = col[0] / 255, cg = col[1] / 255, cb = col[2] / 255;

        var cx = px * size;
        var cy = py * size;
        var x0 = Math.max(0, Math.floor(cx - radiusPx - 1));
        var x1 = Math.min(size - 1, Math.ceil(cx + radiusPx + 1));
        var y0 = Math.max(0, Math.floor(cy - radiusPx - 1));
        var y1 = Math.min(size - 1, Math.ceil(cy + radiusPx + 1));
        var invR = 1.0 / radiusPx;

        for (var y = y0; y <= y1; y++) {
          var dy = (y + 0.5 - cy) * invR;
          for (var x = x0; x <= x1; x++) {
            var dx = (x + 0.5 - cx) * invR;
            var lx = dx * cosR - dy * sinR;
            var ly = dx * sinR + dy * cosR;
            var cov = sampleShape(L.shape, lx, ly, rVar);
            if (cov <= 0.002) continue;
            var sa = clamp(cov * alpha, 0, 1);
            var idx = (y * size + x) * 4;

            if (blend === 'Additive') {
              buf[idx]     += cr * sa;
              buf[idx + 1] += cg * sa;
              buf[idx + 2] += cb * sa;
              buf[idx + 3] = Math.min(1, buf[idx + 3] + sa * 0.92);
            } else if (blend === 'Screen') {
              buf[idx]     = 1 - (1 - Math.min(1, buf[idx]))     * (1 - cr * sa);
              buf[idx + 1] = 1 - (1 - Math.min(1, buf[idx + 1])) * (1 - cg * sa);
              buf[idx + 2] = 1 - (1 - Math.min(1, buf[idx + 2])) * (1 - cb * sa);
              buf[idx + 3] = Math.min(1, buf[idx + 3] + sa * (1 - buf[idx + 3]));
            } else {
              // Normal alpha-over (premultiplied accumulation)
              var invA = 1 - sa;
              buf[idx]     = cr * sa + buf[idx]     * invA;
              buf[idx + 1] = cg * sa + buf[idx + 1] * invA;
              buf[idx + 2] = cb * sa + buf[idx + 2] * invA;
              buf[idx + 3] = sa + buf[idx + 3] * invA;
            }
          }
        }
      }
    }

    // Convert float premultiplied buffer to straight RGBA Uint8ClampedArray
    var out = new Uint8ClampedArray(size * size * 4);
    for (var i = 0; i < size * size; i++) {
      var p = i * 4;
      var a = clamp(buf[p + 3], 0, 1);
      if (a <= 0.003) {
        out[p] = out[p + 1] = out[p + 2] = out[p + 3] = 0;
      } else {
        // Soft highlight rolloff for bright additive cores
        var r = buf[p] / a;
        var g = buf[p + 1] / a;
        var b = buf[p + 2] / a;
        out[p]     = Math.round(clamp(r, 0, 1) * 255);
        out[p + 1] = Math.round(clamp(g, 0, 1) * 255);
        out[p + 2] = Math.round(clamp(b, 0, 1) * 255);
        out[p + 3] = Math.round(a * 255);
      }
    }

    return applyPostPass(out, size, size, doc.post);
  }

  function applyPostPass(rgba, w, h, post) {
    if (!post) return rgba;
    var data = rgba;

    if (post.pixelateEnabled) {
      var bs = clamp(Math.round(post.pixelSize || 4), 2, 16);
      var tmp = new Uint8ClampedArray(w * h * 4);
      for (var by = 0; by < h; by += bs) {
        for (var bx = 0; bx < w; bx += bs) {
          var sr = 0, sg = 0, sb = 0, sa = 0, cnt = 0, aCnt = 0;
          for (var y = by; y < Math.min(h, by + bs); y++) {
            for (var x = bx; x < Math.min(w, bx + bs); x++) {
              var p = (y * w + x) * 4;
              var a = data[p + 3];
              sa += a;
              cnt++;
              if (a > 12) {
                sr += data[p] * a;
                sg += data[p + 1] * a;
                sb += data[p + 2] * a;
                aCnt += a;
              }
            }
          }
          var avgA = sa / Math.max(1, cnt);
          var outR = 0, outG = 0, outB = 0, outA = 0;
          if (avgA >= 75 && aCnt > 0) {
            outR = Math.round(sr / aCnt);
            outG = Math.round(sg / aCnt);
            outB = Math.round(sb / aCnt);
            outA = 255;
          }
          for (var y2 = by; y2 < Math.min(h, by + bs); y2++) {
            for (var x2 = bx; x2 < Math.min(w, bx + bs); x2++) {
              var p2 = (y2 * w + x2) * 4;
              tmp[p2] = outR; tmp[p2 + 1] = outG; tmp[p2 + 2] = outB; tmp[p2 + 3] = outA;
            }
          }
        }
      }
      data = tmp;
    }

    if (post.quantizeEnabled) {
      var steps = clamp(Math.round(post.colorSteps || 8), 2, 32);
      var denom = steps - 1;
      for (var i = 0; i < data.length; i += 4) {
        if (data[i + 3] === 0) continue;
        data[i]     = Math.round(Math.round((data[i]     / 255) * denom) * 255 / denom);
        data[i + 1] = Math.round(Math.round((data[i + 1] / 255) * denom) * 255 / denom);
        data[i + 2] = Math.round(Math.round((data[i + 2] / 255) * denom) * 255 / denom);
      }
    }

    if (post.outlineEnabled) {
      var oc = hexToRgb(post.outlineColor || '#140c1c');
      var step = post.pixelateEnabled ? clamp(Math.round(post.pixelSize || 4), 1, 16) : 1;
      var out2 = new Uint8ClampedArray(data);
      for (var oy = 0; oy < h; oy++) {
        for (var ox = 0; ox < w; ox++) {
          var op = (oy * w + ox) * 4;
          if (data[op + 3] >= 80) continue;
          var hasNeighbor = false;
          var dirs = [[-step, 0], [step, 0], [0, -step], [0, step]];
          for (var di = 0; di < 4; di++) {
            var nx = ox + dirs[di][0], ny = oy + dirs[di][1];
            if (nx >= 0 && nx < w && ny >= 0 && ny < h) {
              if (data[(ny * w + nx) * 4 + 3] >= 80) { hasNeighbor = true; break; }
            }
          }
          if (hasNeighbor) {
            out2[op] = oc[0]; out2[op + 1] = oc[1]; out2[op + 2] = oc[2]; out2[op + 3] = 255;
          }
        }
      }
      data = out2;
    }

    return data;
  }

  function generateNormalMap(rgba, w, h, strength) {
    var str = clamp(strength || 2.5, 0.5, 10.0);
    var height = new Float32Array(w * h);
    for (var i = 0; i < w * h; i++) {
      var p = i * 4;
      var a = rgba[p + 3] / 255;
      var lum = (rgba[p] * 0.299 + rgba[p + 1] * 0.587 + rgba[p + 2] * 0.114) / 255;
      height[i] = (0.35 + 0.65 * lum) * a;
    }
    var out = new Uint8ClampedArray(w * h * 4);
    function sampleH(x, y) {
      x = clamp(x, 0, w - 1);
      y = clamp(y, 0, h - 1);
      return height[y * w + x];
    }
    for (var y = 0; y < h; y++) {
      for (var x = 0; x < w; x++) {
        var p = (y * w + x) * 4;
        var a = rgba[p + 3];
        if (a < 8) {
          out[p] = 128; out[p + 1] = 128; out[p + 2] = 255; out[p + 3] = 0;
          continue;
        }
        var tl = sampleH(x - 1, y - 1), tc = sampleH(x, y - 1), tr = sampleH(x + 1, y - 1);
        var ml = sampleH(x - 1, y),                             mr = sampleH(x + 1, y);
        var bl = sampleH(x - 1, y + 1), bc = sampleH(x, y + 1), br = sampleH(x + 1, y + 1);
        var dx = (tr + 2 * mr + br) - (tl + 2 * ml + bl);
        var dy = (bl + 2 * bc + br) - (tl + 2 * tc + tr);
        var nx = -dx * str;
        var ny = dy * str;
        var nz = 1.0;
        var len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        out[p]     = Math.round(clamp((nx / len) * 0.5 + 0.5, 0, 1) * 255);
        out[p + 1] = Math.round(clamp((ny / len) * 0.5 + 0.5, 0, 1) * 255);
        out[p + 2] = Math.round(clamp((nz / len) * 0.5 + 0.5, 0, 1) * 255);
        out[p + 3] = a;
      }
    }
    return out;
  }

  function bakeSpriteSheet(doc) {
    var layout = getSheetLayout(doc.sheet || {});
    var sheetRGBA = new Uint8ClampedArray(layout.width * layout.height * 4);
    var frames = [];
    for (var fi = 0; fi < layout.frameCount; fi++) {
      var frameRGBA = renderFrameRaw(doc, fi);
      frames.push(frameRGBA);
      var col = fi % layout.cols;
      var row = Math.floor(fi / layout.cols);
      var ox = layout.padding + col * (layout.frameSize + layout.padding);
      var oy = layout.padding + row * (layout.frameSize + layout.padding);
      for (var y = 0; y < layout.frameSize; y++) {
        var dstRow = ((oy + y) * layout.width + ox) * 4;
        var srcRow = y * layout.frameSize * 4;
        sheetRGBA.set(frameRGBA.subarray(srcRow, srcRow + layout.frameSize * 4), dstRow);
      }
    }
    var normalRGBA = (doc.post && doc.post.normalMapEnabled)
      ? generateNormalMap(sheetRGBA, layout.width, layout.height, doc.post.normalStrength || 2.5)
      : null;
    return { layout: layout, sheetRGBA: sheetRGBA, normalRGBA: normalRGBA, frames: frames };
  }

  function generateGodot4Tres(doc, sheetFileName) {
    var layout = getSheetLayout(doc.sheet || {});
    var fps = clamp(doc.sheet.fps || 20, 1, 120);
    var animName = slugify(doc.name);
    var isLoop = (doc.layers || []).some(function (l) { return l.visible && l.mode === 'Seamless Loop'; });
    var lines = [];
    lines.push('[gd_resource type="SpriteFrames" load_steps=' + (layout.frameCount + 2) + ' format=3]');
    lines.push('');
    lines.push('[ext_resource type="Texture2D" path="res://' + sheetFileName + '" id="1_sheet"]');
    lines.push('');
    for (var i = 0; i < layout.frameCount; i++) {
      var col = i % layout.cols;
      var row = Math.floor(i / layout.cols);
      var x = layout.padding + col * (layout.frameSize + layout.padding);
      var y = layout.padding + row * (layout.frameSize + layout.padding);
      lines.push('[sub_resource type="AtlasTexture" id="AtlasTexture_' + i + '"]');
      lines.push('atlas = ExtResource("1_sheet")');
      lines.push('region = Rect2(' + x + ', ' + y + ', ' + layout.frameSize + ', ' + layout.frameSize + ')');
      lines.push('');
    }
    lines.push('[resource]');
    lines.push('animations = [{');
    lines.push('"frames": [');
    for (var j = 0; j < layout.frameCount; j++) {
      var comma = j < layout.frameCount - 1 ? ',' : '';
      lines.push('{');
      lines.push('"duration": 1.0,');
      lines.push('"texture": SubResource("AtlasTexture_' + j + '")');
      lines.push('}' + comma);
    }
    lines.push('],');
    lines.push('"loop": ' + (isLoop ? 'true' : 'false') + ',');
    lines.push('"name": &"' + animName + '",');
    lines.push('"speed": ' + fps.toFixed(1));
    lines.push('}]');
    lines.push('');
    return lines.join('\n');
  }

  function generateUnrealPaper2D(doc, sheetFileName) {
    var layout = getSheetLayout(doc.sheet || {});
    var slug = slugify(doc.name);
    var framesObj = {};
    for (var i = 0; i < layout.frameCount; i++) {
      var col = i % layout.cols;
      var row = Math.floor(i / layout.cols);
      var x = layout.padding + col * (layout.frameSize + layout.padding);
      var y = layout.padding + row * (layout.frameSize + layout.padding);
      var key = slug + '_' + String(i).padStart(3, '0') + '.png';
      framesObj[key] = {
        frame: { x: x, y: y, w: layout.frameSize, h: layout.frameSize },
        rotated: false,
        trimmed: false,
        spriteSourceSize: { x: 0, y: 0, w: layout.frameSize, h: layout.frameSize },
        sourceSize: { w: layout.frameSize, h: layout.frameSize },
        pivot: { x: 0.5, y: 0.5 }
      };
    }
    var payload = {
      frames: framesObj,
      meta: {
        app: 'BurstFX Studio',
        version: '1.0.0',
        image: sheetFileName,
        format: 'RGBA8888',
        size: { w: layout.width, h: layout.height },
        scale: '1',
        fps: doc.sheet.fps || 20
      }
    };
    return JSON.stringify(payload, null, 2);
  }

  function exportPresetJson(doc) {
    var clean = {
      format: 'burstfx-preset',
      version: '1.0.0',
      name: doc.name || 'Custom VFX',
      sheet: {
        frameSize: doc.sheet.frameSize,
        frameCount: doc.sheet.frameCount,
        fps: doc.sheet.fps,
        columns: doc.sheet.columns,
        padding: doc.sheet.padding
      },
      post: {
        pixelateEnabled: !!doc.post.pixelateEnabled,
        pixelSize: doc.post.pixelSize,
        quantizeEnabled: !!doc.post.quantizeEnabled,
        colorSteps: doc.post.colorSteps,
        outlineEnabled: !!doc.post.outlineEnabled,
        outlineColor: doc.post.outlineColor,
        normalMapEnabled: !!doc.post.normalMapEnabled,
        normalStrength: doc.post.normalStrength
      },
      layers: (doc.layers || []).map(function (l) {
        return {
          name: l.name,
          visible: !!l.visible,
          shape: l.shape,
          mode: l.mode,
          seed: l.seed,
          count: l.count,
          lifetime: l.lifetime,
          startDelay: l.startDelay,
          speedMin: l.speedMin,
          speedMax: l.speedMax,
          direction: l.direction,
          spread: l.spread,
          spawnRadius: l.spawnRadius,
          gravity: l.gravity,
          drag: l.drag,
          vortex: l.vortex,
          sizeStart: l.sizeStart,
          sizeEnd: l.sizeEnd,
          rotationStart: l.rotationStart,
          rotationSpread: l.rotationSpread,
          spin: l.spin,
          colorStart: l.colorStart,
          colorMid: l.colorMid,
          colorEnd: l.colorEnd,
          alphaCurve: l.alphaCurve,
          blendMode: l.blendMode
        };
      })
    };
    return JSON.stringify(clean, null, 2);
  }

  var api = {
    SHAPES: SHAPES,
    MODES: MODES,
    ALPHA_CURVES: ALPHA_CURVES,
    BLEND_MODES: BLEND_MODES,
    mulberry32: mulberry32,
    defaultLayer: defaultLayer,
    defaultDocument: defaultDocument,
    cloneDocument: cloneDocument,
    slugify: slugify,
    getSheetLayout: getSheetLayout,
    renderFrameRaw: renderFrameRaw,
    generateNormalMap: generateNormalMap,
    bakeSpriteSheet: bakeSpriteSheet,
    generateGodot4Tres: generateGodot4Tres,
    generateUnrealPaper2D: generateUnrealPaper2D,
    exportPresetJson: exportPresetJson
  };

  global.BurstFXCore = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : window);
