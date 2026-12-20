/*!
 * BurstFX Studio v1.0.0 — 16 Built-In Pro VFX Presets
 * Clean, original presets with zero third-party trademarks.
 * Copyright (c) 2026 Zhang Jun Wen
 */
(function (global) {
  'use strict';

  var Core = global.BurstFXCore || (typeof require === 'function' ? require('./core.js') : null);
  var L = Core.defaultLayer;

  function makePreset(name, category, sheetOver, postOver, layers) {
    var doc = Core.defaultDocument();
    doc.name = name;
    doc.category = category;
    if (sheetOver) Object.assign(doc.sheet, sheetOver);
    if (postOver) Object.assign(doc.post, postOver);
    doc.layers = layers.map(function (o) { return L(o); });
    return doc;
  }

  var PRESETS = [
    makePreset('Fireball Explosion', 'Combat', { frameSize: 128, frameCount: 16, fps: 20, padding: 2 }, {}, [
      { name: 'Dark Smoke', shape: 'smoke_puff', mode: 'Burst', seed: 103, count: 16, lifetime: 0.95, startDelay: 0.08, speedMin: 0.12, speedMax: 0.65, spread: 360, spawnRadius: 0.08, gravity: -0.25, drag: 1.8, sizeStart: 0.18, sizeEnd: 0.42, spin: 40, colorStart: '#ff7a29', colorMid: '#5a3a31', colorEnd: '#1e181d', alphaCurve: 'FadeInOut', blendMode: 'Normal' },
      { name: 'Shockwave Ring', shape: 'shockwave_ring', mode: 'Burst', seed: 102, count: 1, lifetime: 0.55, startDelay: 0.0, speedMin: 0, speedMax: 0, spread: 0, spawnRadius: 0, drag: 0, sizeStart: 0.12, sizeEnd: 0.92, spin: 0, colorStart: '#fff5cc', colorMid: '#ff9426', colorEnd: '#ff2a00', alphaCurve: 'Flash', blendMode: 'Additive' },
      { name: 'Fire Core', shape: 'soft_glow', mode: 'Burst', seed: 101, count: 10, lifetime: 0.62, startDelay: 0.0, speedMin: 0.02, speedMax: 0.35, spread: 360, spawnRadius: 0.05, drag: 2.5, sizeStart: 0.34, sizeEnd: 0.58, spin: 60, colorStart: '#ffffff', colorMid: '#ffae2b', colorEnd: '#e62e00', alphaCurve: 'Flash', blendMode: 'Additive' },
      { name: 'Hot Sparks', shape: 'sharp_spark', mode: 'Burst', seed: 104, count: 28, lifetime: 0.85, startDelay: 0.02, speedMin: 0.45, speedMax: 1.25, spread: 360, spawnRadius: 0.04, gravity: 0.5, drag: 1.6, sizeStart: 0.16, sizeEnd: 0.03, rotationSpread: 0, spin: 0, colorStart: '#ffffff', colorMid: '#ffd04d', colorEnd: '#ff4800', alphaCurve: 'FadeOut', blendMode: 'Additive' }
    ]),

    makePreset('Pixel Hit Spark', 'Retro Pixel', { frameSize: 64, frameCount: 12, fps: 18, padding: 2 }, { pixelateEnabled: true, pixelSize: 2, quantizeEnabled: true, colorSteps: 6, outlineEnabled: true, outlineColor: '#140c1c' }, [
      { name: 'Impact Ring', shape: 'shockwave_ring', mode: 'Burst', seed: 201, count: 1, lifetime: 0.55, startDelay: 0.0, speedMin: 0, speedMax: 0, spread: 0, spawnRadius: 0, sizeStart: 0.15, sizeEnd: 0.78, colorStart: '#ffffff', colorMid: '#ffe45e', colorEnd: '#ff6b35', alphaCurve: 'Flash', blendMode: 'Additive' },
      { name: 'Center Star', shape: 'star_cross', mode: 'Burst', seed: 202, count: 2, lifetime: 0.45, startDelay: 0.0, speedMin: 0, speedMax: 0.05, spread: 360, spawnRadius: 0.02, sizeStart: 0.55, sizeEnd: 0.1, spin: 90, colorStart: '#ffffff', colorMid: '#fff080', colorEnd: '#ff7b00', alphaCurve: 'Flash', blendMode: 'Additive' },
      { name: 'Pixel Chips', shape: 'pixel_square', mode: 'Burst', seed: 203, count: 18, lifetime: 0.85, startDelay: 0.0, speedMin: 0.45, speedMax: 1.15, spread: 360, spawnRadius: 0.04, gravity: 0.65, drag: 1.2, sizeStart: 0.14, sizeEnd: 0.05, spin: 180, colorStart: '#ffffff', colorMid: '#ffd166', colorEnd: '#ef476f', alphaCurve: 'Solid', blendMode: 'Normal' }
    ]),

    makePreset('Sword Slash Arc', 'Combat', { frameSize: 128, frameCount: 12, fps: 24, padding: 2 }, {}, [
      { name: 'Outer Arc', shape: 'slash_arc', mode: 'Burst', seed: 301, count: 1, lifetime: 0.75, startDelay: 0.0, speedMin: 0, speedMax: 0, spread: 0, spawnRadius: 0, sizeStart: 0.68, sizeEnd: 0.92, rotationStart: -60, rotationSpread: 0, spin: 165, colorStart: '#ffffff', colorMid: '#6be5ff', colorEnd: '#2563eb', alphaCurve: 'Flash', blendMode: 'Additive' },
      { name: 'Inner Edge', shape: 'slash_arc', mode: 'Burst', seed: 302, count: 1, lifetime: 0.62, startDelay: 0.04, speedMin: 0, speedMax: 0, spread: 0, spawnRadius: 0, sizeStart: 0.55, sizeEnd: 0.78, rotationStart: -45, rotationSpread: 0, spin: 155, colorStart: '#ffffff', colorMid: '#e0faff', colorEnd: '#38bdf8', alphaCurve: 'FadeOut', blendMode: 'Additive' },
      { name: 'Slash Sparks', shape: 'sharp_spark', mode: 'Burst', seed: 303, count: 22, lifetime: 0.78, startDelay: 0.05, speedMin: 0.35, speedMax: 0.95, direction: 25, spread: 140, spawnRadius: 0.18, drag: 2.0, sizeStart: 0.14, sizeEnd: 0.02, rotationSpread: 0, spin: 0, colorStart: '#ffffff', colorMid: '#7dd3fc', colorEnd: '#1d4ed8', alphaCurve: 'FadeOut', blendMode: 'Additive' }
    ]),

    makePreset('Healing Aura Loop', 'Magic Loop', { frameSize: 128, frameCount: 16, fps: 16, padding: 2 }, {}, [
      { name: 'Aura Glow', shape: 'soft_glow', mode: 'Seamless Loop', seed: 401, count: 14, lifetime: 0.85, speedMin: 0.18, speedMax: 0.45, direction: -90, spread: 50, spawnRadius: 0.22, vortex: 1.4, drag: 0.6, sizeStart: 0.18, sizeEnd: 0.28, colorStart: '#d9ffe8', colorMid: '#34d399', colorEnd: '#059669', alphaCurve: 'FadeInOut', blendMode: 'Additive' },
      { name: 'Healing Stars', shape: 'star_cross', mode: 'Seamless Loop', seed: 402, count: 16, lifetime: 0.75, speedMin: 0.25, speedMax: 0.65, direction: -90, spread: 40, spawnRadius: 0.24, vortex: 1.8, drag: 0.4, sizeStart: 0.11, sizeEnd: 0.05, spin: 90, colorStart: '#ffffff', colorMid: '#86efac', colorEnd: '#10b981', alphaCurve: 'Pulse', blendMode: 'Additive' },
      { name: 'Pulse Ring', shape: 'shockwave_ring', mode: 'Seamless Loop', seed: 403, count: 3, lifetime: 0.9, speedMin: 0.0, speedMax: 0.05, direction: -90, spread: 10, spawnRadius: 0.02, sizeStart: 0.22, sizeEnd: 0.82, colorStart: '#a7f3d0', colorMid: '#34d399', colorEnd: '#047857', alphaCurve: 'FadeInOut', blendMode: 'Additive' }
    ]),

    makePreset('Level-Up Burst', 'UI / Reward', { frameSize: 128, frameCount: 16, fps: 20, padding: 2 }, {}, [
      { name: 'Radiant Core', shape: 'soft_glow', mode: 'Burst', seed: 501, count: 4, lifetime: 0.7, speedMin: 0, speedMax: 0.1, spread: 360, spawnRadius: 0.03, sizeStart: 0.35, sizeEnd: 0.85, colorStart: '#ffffff', colorMid: '#fde047', colorEnd: '#f59e0b', alphaCurve: 'Flash', blendMode: 'Additive' },
      { name: 'Golden Ring', shape: 'shockwave_ring', mode: 'Burst', seed: 502, count: 2, lifetime: 0.75, startDelay: 0.04, speedMin: 0, speedMax: 0, spread: 0, sizeStart: 0.12, sizeEnd: 0.94, colorStart: '#ffffff', colorMid: '#facc15', colorEnd: '#ea580c', alphaCurve: 'FadeOut', blendMode: 'Additive' },
      { name: 'Rising Stars', shape: 'star_cross', mode: 'Burst', seed: 503, count: 26, lifetime: 0.92, startDelay: 0.02, speedMin: 0.3, speedMax: 0.95, direction: -90, spread: 180, spawnRadius: 0.12, gravity: -0.35, drag: 1.2, sizeStart: 0.16, sizeEnd: 0.04, spin: 140, colorStart: '#ffffff', colorMid: '#fde047', colorEnd: '#f97316', alphaCurve: 'FadeInOut', blendMode: 'Additive' }
    ]),

    makePreset('Arcane Portal Loop', 'Magic Loop', { frameSize: 128, frameCount: 16, fps: 18, padding: 2 }, {}, [
      { name: 'Vortex Swirl', shape: 'soft_glow', mode: 'Seamless Loop', seed: 601, count: 26, lifetime: 0.9, speedMin: 0.05, speedMax: 0.25, spread: 360, spawnRadius: 0.3, vortex: 4.8, drag: 0.5, sizeStart: 0.18, sizeEnd: 0.06, colorStart: '#e879f9', colorMid: '#8b5cf6', colorEnd: '#2563eb', alphaCurve: 'FadeInOut', blendMode: 'Additive' },
      { name: 'Portal Rim', shape: 'shockwave_ring', mode: 'Seamless Loop', seed: 602, count: 3, lifetime: 0.95, speedMin: 0, speedMax: 0, spread: 0, spawnRadius: 0, sizeStart: 0.78, sizeEnd: 0.38, colorStart: '#67e8f9', colorMid: '#a855f7', colorEnd: '#4c1d95', alphaCurve: 'Pulse', blendMode: 'Additive' },
      { name: 'Arcane Sparks', shape: 'star_cross', mode: 'Seamless Loop', seed: 603, count: 18, lifetime: 0.85, speedMin: 0.08, speedMax: 0.3, spread: 360, spawnRadius: 0.32, vortex: 5.5, sizeStart: 0.1, sizeEnd: 0.03, spin: 180, colorStart: '#ffffff', colorMid: '#67e8f9', colorEnd: '#c084fc', alphaCurve: 'FadeInOut', blendMode: 'Additive' }
    ]),

    makePreset('Poison Cloud', 'Environment', { frameSize: 128, frameCount: 16, fps: 16, padding: 2 }, {}, [
      { name: 'Toxic Plume', shape: 'smoke_puff', mode: 'Burst', seed: 701, count: 20, lifetime: 0.95, speedMin: 0.1, speedMax: 0.55, direction: -90, spread: 240, spawnRadius: 0.12, gravity: -0.25, drag: 2.0, sizeStart: 0.22, sizeEnd: 0.44, spin: 45, colorStart: '#bef264', colorMid: '#4ade80', colorEnd: '#1e1b4b', alphaCurve: 'FadeInOut', blendMode: 'Normal' },
      { name: 'Acid Bubbles', shape: 'pixel_circle', mode: 'Continuous', seed: 702, count: 18, lifetime: 0.7, speedMin: 0.15, speedMax: 0.45, direction: -90, spread: 90, spawnRadius: 0.18, gravity: -0.3, drag: 1.0, sizeStart: 0.07, sizeEnd: 0.02, colorStart: '#ecfccb', colorMid: '#84cc16', colorEnd: '#15803d', alphaCurve: 'FadeOut', blendMode: 'Additive' }
    ]),

    makePreset('Ice Shatter', 'Combat', { frameSize: 128, frameCount: 16, fps: 22, padding: 2 }, {}, [
      { name: 'Frost Flash', shape: 'shockwave_ring', mode: 'Burst', seed: 801, count: 1, lifetime: 0.48, speedMin: 0, speedMax: 0, spread: 0, sizeStart: 0.15, sizeEnd: 0.88, colorStart: '#ffffff', colorMid: '#67e8f9', colorEnd: '#0284c7', alphaCurve: 'Flash', blendMode: 'Additive' },
      { name: 'Ice Shards', shape: 'bolt_shard', mode: 'Burst', seed: 802, count: 24, lifetime: 0.88, speedMin: 0.45, speedMax: 1.2, spread: 360, spawnRadius: 0.05, gravity: 0.85, drag: 1.1, sizeStart: 0.19, sizeEnd: 0.06, rotationSpread: 0, spin: 120, colorStart: '#ffffff', colorMid: '#7dd3fc', colorEnd: '#0369a1', alphaCurve: 'FadeOut', blendMode: 'Additive' },
      { name: 'Frost Glints', shape: 'star_cross', mode: 'Burst', seed: 803, count: 14, lifetime: 0.72, startDelay: 0.05, speedMin: 0.15, speedMax: 0.6, spread: 360, spawnRadius: 0.1, drag: 2.2, sizeStart: 0.12, sizeEnd: 0.02, spin: 90, colorStart: '#ffffff', colorMid: '#bae6fd', colorEnd: '#38bdf8', alphaCurve: 'Pulse', blendMode: 'Additive' }
    ]),

    makePreset('Electric Zap', 'Combat', { frameSize: 128, frameCount: 12, fps: 24, padding: 2 }, {}, [
      { name: 'Arc Core', shape: 'soft_glow', mode: 'Burst', seed: 901, count: 4, lifetime: 0.55, speedMin: 0, speedMax: 0.1, spread: 360, spawnRadius: 0.04, sizeStart: 0.35, sizeEnd: 0.12, colorStart: '#ffffff', colorMid: '#38bdf8', colorEnd: '#1d4ed8', alphaCurve: 'Pulse', blendMode: 'Additive' },
      { name: 'Lightning Bolts', shape: 'bolt_shard', mode: 'Burst', seed: 902, count: 18, lifetime: 0.7, speedMin: 0.25, speedMax: 0.85, spread: 360, spawnRadius: 0.04, drag: 2.5, sizeStart: 0.34, sizeEnd: 0.14, rotationSpread: 0, spin: 25, colorStart: '#ffffff', colorMid: '#fef08a', colorEnd: '#38bdf8', alphaCurve: 'Pulse', blendMode: 'Additive' },
      { name: 'Micro Sparks', shape: 'sharp_spark', mode: 'Burst', seed: 903, count: 24, lifetime: 0.82, speedMin: 0.5, speedMax: 1.3, spread: 360, spawnRadius: 0.05, gravity: 0.35, drag: 1.8, sizeStart: 0.12, sizeEnd: 0.02, rotationSpread: 0, spin: 0, colorStart: '#ffffff', colorMid: '#fde047', colorEnd: '#0ea5e9', alphaCurve: 'FadeOut', blendMode: 'Additive' }
    ]),

    makePreset('Coin Collect', 'UI / Reward', { frameSize: 64, frameCount: 12, fps: 20, padding: 2 }, { pixelateEnabled: true, pixelSize: 2, quantizeEnabled: true, colorSteps: 8 }, [
      { name: 'Gold Flash', shape: 'shockwave_ring', mode: 'Burst', seed: 1001, count: 1, lifetime: 0.55, speedMin: 0, speedMax: 0, spread: 0, sizeStart: 0.14, sizeEnd: 0.78, colorStart: '#ffffff', colorMid: '#fde047', colorEnd: '#d97706', alphaCurve: 'Flash', blendMode: 'Additive' },
      { name: 'Glitter Stars', shape: 'star_cross', mode: 'Burst', seed: 1002, count: 14, lifetime: 0.88, speedMin: 0.25, speedMax: 0.8, direction: -90, spread: 240, spawnRadius: 0.08, gravity: -0.2, drag: 1.5, sizeStart: 0.2, sizeEnd: 0.04, spin: 120, colorStart: '#ffffff', colorMid: '#facc15', colorEnd: '#f59e0b', alphaCurve: 'Pulse', blendMode: 'Additive' }
    ]),

    makePreset('Footstep Dust Puff', 'Environment', { frameSize: 64, frameCount: 12, fps: 16, padding: 2 }, {}, [
      { name: 'Dust Puffs', shape: 'smoke_puff', mode: 'Burst', seed: 1101, count: 12, lifetime: 0.9, speedMin: 0.15, speedMax: 0.65, direction: -145, spread: 95, spawnRadius: 0.08, gravity: -0.2, drag: 2.6, sizeStart: 0.16, sizeEnd: 0.36, spin: 55, colorStart: '#e7e5e4', colorMid: '#a8a29e', colorEnd: '#57534e', alphaCurve: 'FadeOut', blendMode: 'Normal' },
      { name: 'Pebble Specks', shape: 'pixel_square', mode: 'Burst', seed: 1102, count: 8, lifetime: 0.75, speedMin: 0.3, speedMax: 0.85, direction: -135, spread: 80, spawnRadius: 0.05, gravity: 1.2, drag: 0.8, sizeStart: 0.07, sizeEnd: 0.03, spin: 220, colorStart: '#d6d3d1', colorMid: '#78716c', colorEnd: '#44403c', alphaCurve: 'FadeOut', blendMode: 'Normal' }
    ]),

    makePreset('Impact Splash', 'Environment', { frameSize: 128, frameCount: 16, fps: 20, padding: 2 }, {}, [
      { name: 'Ripple Ring', shape: 'shockwave_ring', mode: 'Burst', seed: 1201, count: 2, lifetime: 0.75, speedMin: 0, speedMax: 0, spread: 0, sizeStart: 0.14, sizeEnd: 0.88, colorStart: '#e0f2fe', colorMid: '#38bdf8', colorEnd: '#0284c7', alphaCurve: 'FadeOut', blendMode: 'Screen' },
      { name: 'Water Droplets', shape: 'pixel_circle', mode: 'Burst', seed: 1202, count: 28, lifetime: 0.9, speedMin: 0.35, speedMax: 1.15, direction: -90, spread: 150, spawnRadius: 0.06, gravity: 1.65, drag: 0.7, sizeStart: 0.1, sizeEnd: 0.03, colorStart: '#ffffff', colorMid: '#7dd3fc', colorEnd: '#0284c7', alphaCurve: 'FadeOut', blendMode: 'Normal' }
    ]),

    makePreset('Muzzle Flash', 'Combat', { frameSize: 128, frameCount: 8, fps: 24, padding: 2 }, {}, [
      { name: 'Flash Cone', shape: 'sharp_spark', mode: 'Burst', seed: 1301, count: 6, lifetime: 0.55, speedMin: 0.1, speedMax: 0.4, direction: 0, spread: 42, spawnRadius: 0.03, drag: 3.0, sizeStart: 0.42, sizeEnd: 0.14, rotationSpread: 0, spin: 0, colorStart: '#ffffff', colorMid: '#fde047', colorEnd: '#f97316', alphaCurve: 'Flash', blendMode: 'Additive' },
      { name: 'Hot Embers', shape: 'sharp_spark', mode: 'Burst', seed: 1302, count: 16, lifetime: 0.85, speedMin: 0.55, speedMax: 1.4, direction: 0, spread: 50, spawnRadius: 0.04, drag: 1.5, sizeStart: 0.14, sizeEnd: 0.02, rotationSpread: 0, spin: 0, colorStart: '#ffffff', colorMid: '#fbbf24', colorEnd: '#ea580c', alphaCurve: 'FadeOut', blendMode: 'Additive' },
      { name: 'Gun Smoke', shape: 'smoke_puff', mode: 'Burst', seed: 1303, count: 8, lifetime: 0.95, startDelay: 0.12, speedMin: 0.15, speedMax: 0.5, direction: -15, spread: 55, spawnRadius: 0.05, gravity: -0.25, drag: 2.2, sizeStart: 0.14, sizeEnd: 0.3, colorStart: '#d4d4d8', colorMid: '#71717a', colorEnd: '#27272a', alphaCurve: 'FadeOut', blendMode: 'Normal' }
    ]),

    makePreset('Campfire Loop', 'Magic Loop', { frameSize: 128, frameCount: 16, fps: 16, padding: 2 }, {}, [
      { name: 'Soft Smoke', shape: 'smoke_puff', mode: 'Seamless Loop', seed: 1401, count: 10, lifetime: 0.95, speedMin: 0.25, speedMax: 0.55, direction: -90, spread: 35, spawnRadius: 0.1, drag: 0.5, sizeStart: 0.16, sizeEnd: 0.34, spin: 30, colorStart: '#52525b', colorMid: '#3f3f46', colorEnd: '#18181b', alphaCurve: 'FadeInOut', blendMode: 'Normal' },
      { name: 'Flame Tongues', shape: 'soft_glow', mode: 'Seamless Loop', seed: 1402, count: 24, lifetime: 0.78, speedMin: 0.3, speedMax: 0.75, direction: -90, spread: 42, spawnRadius: 0.12, drag: 0.6, sizeStart: 0.24, sizeEnd: 0.05, colorStart: '#fff7cc', colorMid: '#ff8c1a', colorEnd: '#dc2626', alphaCurve: 'FadeInOut', blendMode: 'Additive' },
      { name: 'Rising Embers', shape: 'pixel_square', mode: 'Seamless Loop', seed: 1403, count: 16, lifetime: 0.9, speedMin: 0.4, speedMax: 0.95, direction: -90, spread: 55, spawnRadius: 0.14, vortex: 0.7, sizeStart: 0.05, sizeEnd: 0.015, spin: 120, colorStart: '#ffffff', colorMid: '#fde047', colorEnd: '#ea580c', alphaCurve: 'FadeOut', blendMode: 'Additive' }
    ]),

    makePreset('Shield Block', 'Combat', { frameSize: 128, frameCount: 12, fps: 22, padding: 2 }, {}, [
      { name: 'Barrier Ring', shape: 'shockwave_ring', mode: 'Burst', seed: 1501, count: 2, lifetime: 0.68, speedMin: 0, speedMax: 0, spread: 0, sizeStart: 0.22, sizeEnd: 0.88, colorStart: '#ffffff', colorMid: '#38bdf8', colorEnd: '#2563eb', alphaCurve: 'Flash', blendMode: 'Additive' },
      { name: 'Deflect Glow', shape: 'soft_glow', mode: 'Burst', seed: 1502, count: 3, lifetime: 0.5, speedMin: 0, speedMax: 0.05, spread: 360, sizeStart: 0.45, sizeEnd: 0.2, colorStart: '#ffffff', colorMid: '#7dd3fc', colorEnd: '#1d4ed8', alphaCurve: 'Flash', blendMode: 'Additive' },
      { name: 'Deflect Sparks', shape: 'sharp_spark', mode: 'Burst', seed: 1503, count: 20, lifetime: 0.8, speedMin: 0.4, speedMax: 1.05, spread: 360, spawnRadius: 0.14, drag: 1.9, sizeStart: 0.13, sizeEnd: 0.02, rotationSpread: 0, spin: 0, colorStart: '#ffffff', colorMid: '#93c5fd', colorEnd: '#3b82f6', alphaCurve: 'FadeOut', blendMode: 'Additive' }
    ]),

    makePreset('Dash Trail', 'Movement', { frameSize: 128, frameCount: 12, fps: 24, padding: 2 }, {}, [
      { name: 'Wind Streaks', shape: 'sharp_spark', mode: 'Burst', seed: 1601, count: 18, lifetime: 0.72, speedMin: 0.4, speedMax: 1.15, direction: 180, spread: 24, spawnRadius: 0.16, drag: 1.5, sizeStart: 0.28, sizeEnd: 0.06, rotationSpread: 0, spin: 0, colorStart: '#ffffff', colorMid: '#a5f3fc', colorEnd: '#06b6d4', alphaCurve: 'FadeOut', blendMode: 'Additive' },
      { name: 'Slipstream Mist', shape: 'smoke_puff', mode: 'Burst', seed: 1602, count: 10, lifetime: 0.85, speedMin: 0.2, speedMax: 0.65, direction: 180, spread: 32, spawnRadius: 0.12, drag: 2.0, sizeStart: 0.18, sizeEnd: 0.3, colorStart: '#e0f2fe', colorMid: '#67e8f9', colorEnd: '#0e7490', alphaCurve: 'FadeOut', blendMode: 'Screen' }
    ])
  ];

  var api = { PRESETS: PRESETS };
  global.BurstFXPresets = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : window);
