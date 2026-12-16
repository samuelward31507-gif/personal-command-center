// Cinder Sites: the four example websites. All four businesses are made up.
// Each site is drawn once at design size (1280 desktop, 390 phone) and scaled into its frame.
(function () {
  var d = document;

  /* ---------- icons ---------- */
  var I = {
    call: '<path d="M6 3.5h3l1.5 4-2 1.2a8 8 0 0 0 3.8 3.8l1.2-2 4 1.5v3a1.5 1.5 0 0 1-1.6 1.5A13 13 0 0 1 4.5 5.1 1.5 1.5 0 0 1 6 3.5z"/>',
    order: '<path d="M4 6.5h12l-1.2 9.5H5.2zM7.5 6.5a2.5 2.5 0 0 1 5 0"/>',
    book: '<rect x="3.5" y="4.5" width="13" height="12" rx="2"/><path d="M3.5 8.5h13M7 3v3M13 3v3"/>',
    dir: '<path d="M10 17.5s5.5-5 5.5-9a5.5 5.5 0 0 0-11 0c0 4 5.5 9 5.5 9z"/><circle cx="10" cy="8.5" r="1.8"/>',
    clock: '<circle cx="10" cy="10" r="6.5"/><path d="M10 6.5V10l2.5 1.5"/>',
    menu: '<path d="M4 6h12M4 10h12M4 14h12"/>',
    star: '<path d="m10 3.5 1.9 4 4.4.5-3.3 3 .9 4.3L10 13.1l-3.9 2.2.9-4.3-3.3-3 4.4-.5z"/>',
    arrow: '<path d="M5 10h10M11 6l4 4-4 4"/>',
    ig: '<rect x="4" y="4" width="12" height="12" rx="3.5"/><circle cx="10" cy="10" r="2.8"/>'
  };
  function ic(k) { return '<svg viewBox="0 0 20 20" aria-hidden="true">' + I[k] + "</svg>"; }

  /* ---------- imagery: painted-style scenes, drawn in SVG (no photos) ---------- */
  var UID = 0;
  function rng(seed) { var x = seed % 2147483647; if (x <= 0) x += 2147483646; return function () { x = x * 16807 % 2147483647; return (x - 1) / 2147483646; }; }
  // shared filters: soft cast shadow and a fine paper grain, unique per svg
  function defs(u) {
    return '<defs>' +
      '<filter id="sh' + u + '" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="14"/></filter>' +
      '<filter id="sm' + u + '" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter>' +
      '<filter id="gr' + u + '"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="' + (u % 97) + '"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .55 0"/></filter>' +
      "</defs>";
  }
  function grain(u, w, h, o) { return '<rect width="' + w + '" height="' + h + '" filter="url(#gr' + u + ')" opacity="' + (o || 0.22) + '" style="mix-blend-mode:multiply"/>'; }
  function shadow(u, cx, cy, rx, ry, o, f) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="#000" opacity="' + (o || 0.35) + '" filter="url(#' + (f || "sh") + u + ')"/>'; }
  function svg(u, w, h, body) { return '<svg viewBox="0 0 ' + w + " " + h + '" preserveAspectRatio="xMidYMid slice">' + defs(u) + body + grain(u, w, h) + "</svg>"; }

  // a taco seen from above: charred tortilla, meat, pineapple, onion, cilantro
  function taco(R, x, y, rot, s, meat) {
    var g = '<g transform="translate(' + x + " " + y + ") rotate(" + rot + ") scale(" + s + ')">';
    g += '<path d="M-92 6C-92-58-48-96 0-96S92-58 92 6Z" fill="#e2b46c"/><path d="M-84 6C-84-52-44-86 0-86S84-52 84 6Z" fill="#edc888"/>';
    for (var i = 0; i < 14; i++) { var a = Math.PI * (1 + R()), r = 60 + R() * 22; g += '<circle cx="' + (Math.cos(a) * r).toFixed(1) + '" cy="' + (Math.sin(a) * r * 0.95).toFixed(1) + '" r="' + (1.5 + R() * 3).toFixed(1) + '" fill="#8a5a26" opacity="' + (0.35 + R() * 0.4).toFixed(2) + '"/>'; }
    g += '<path d="M-70 4C-70-40-38-66 0-66S70-40 70 4Z" fill="' + meat + '"/>';
    for (i = 0; i < 26; i++) { var px = (R() - 0.5) * 120, py = -R() * 56 - 2; if (px * px / 4900 + py * py / 4356 > 1) continue; g += '<rect x="' + px.toFixed(1) + '" y="' + py.toFixed(1) + '" width="' + (9 + R() * 8).toFixed(1) + '" height="' + (7 + R() * 6).toFixed(1) + '" rx="3" transform="rotate(' + (R() * 90).toFixed(0) + " " + px.toFixed(0) + " " + py.toFixed(0) + ')" fill="' + (R() > 0.5 ? "#7a2e12" : "#9c3d17") + '"/>'; }
    for (i = 0; i < 9; i++) { px = (R() - 0.5) * 100; py = -R() * 46 - 6; g += '<rect x="' + px.toFixed(1) + '" y="' + py.toFixed(1) + '" width="8" height="8" rx="2" fill="#f2c443" transform="rotate(' + (R() * 60).toFixed(0) + " " + px.toFixed(0) + " " + py.toFixed(0) + ')"/>'; }
    for (i = 0; i < 12; i++) { px = (R() - 0.5) * 110; py = -R() * 50 - 4; g += '<rect x="' + px.toFixed(1) + '" y="' + py.toFixed(1) + '" width="6" height="6" rx="1.5" fill="#f7f1e6" opacity=".95"/>'; }
    for (i = 0; i < 12; i++) { px = (R() - 0.5) * 110; py = -R() * 52 - 4; g += '<ellipse cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" rx="5" ry="3" transform="rotate(' + (R() * 180).toFixed(0) + " " + px.toFixed(0) + " " + py.toFixed(0) + ')" fill="' + (R() > 0.5 ? "#2f7a3b" : "#4c9a46") + '"/>'; }
    return g + "</g>";
  }
  function lime(x, y, r, rot) {
    return '<g transform="translate(' + x + " " + y + ") rotate(" + rot + ')"><path d="M0 0L' + r + ' 0A' + r + " " + r + ' 0 0 1 0 ' + r + 'Z" fill="#5e9b2f"/><path d="M0 0L' + (r - 6) + ' 0A' + (r - 6) + " " + (r - 6) + ' 0 0 1 0 ' + (r - 6) + 'Z" fill="#d9ec9a"/>' +
      '<path d="M0 0L' + (r - 8) * 0.92 + " " + (r - 8) * 0.38 + 'M0 0L' + (r - 8) * 0.7 + " " + (r - 8) * 0.7 + 'M0 0L' + (r - 8) * 0.38 + " " + (r - 8) * 0.92 + '" stroke="#f4fbd8" stroke-width="2"/></g>';
  }
  function bowl(u, R, x, y, r, rim, fill, fleck) {
    var g = shadow(u, x + 8, y + 12, r * 1.02, r * 0.9, 0.4, "sm") + '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + rim + '"/><circle cx="' + x + '" cy="' + y + '" r="' + (r - 7) + '" fill="' + fill + '"/>';
    for (var i = 0; i < 10; i++) { var a = R() * 6.28, d = R() * (r - 14); g += '<circle cx="' + (x + Math.cos(a) * d).toFixed(1) + '" cy="' + (y + Math.sin(a) * d).toFixed(1) + '" r="' + (1.2 + R() * 2.4).toFixed(1) + '" fill="' + fleck + '" opacity=".8"/>'; }
    return g + '<path d="M' + (x - r + 9) + " " + (y - 6) + "A" + (r - 9) + " " + (r - 9) + " 0 0 1 " + (x - 6) + " " + (y - r + 9) + '" stroke="#fff" stroke-width="3" fill="none" opacity=".35" stroke-linecap="round"/>';
  }
  function leaves(R, n, w, h, c) { var g = ""; for (var i = 0; i < n; i++) { var x = R() * w, y = R() * h; g += '<ellipse cx="' + x.toFixed(0) + '" cy="' + y.toFixed(0) + '" rx="6" ry="3.5" transform="rotate(' + (R() * 180).toFixed(0) + " " + x.toFixed(0) + " " + y.toFixed(0) + ')" fill="' + c + '"/>'; } return g; }
  function crumbs(R, n, w, h, c, o) { var g = ""; for (var i = 0; i < n; i++) g += '<circle cx="' + (R() * w).toFixed(0) + '" cy="' + (R() * h).toFixed(0) + '" r="' + (0.8 + R() * 1.8).toFixed(1) + '" fill="' + c + '" opacity="' + (o || 0.5) + '"/>'; return g; }
  function boule(R, x, y, rx, ry, rot) {
    var g = '<g transform="translate(' + x + " " + y + ") rotate(" + rot + ')"><ellipse rx="' + rx + '" ry="' + ry + '" fill="#7b4320"/><ellipse cx="-6" cy="-8" rx="' + (rx - 8) + '" ry="' + (ry - 10) + '" fill="#a45f2c"/><ellipse cx="-16" cy="-20" rx="' + (rx * 0.6) + '" ry="' + (ry * 0.45) + '" fill="#bf7a3e" opacity=".8"/>';
    g += '<path d="M' + (-rx * 0.55) + " " + (-ry * 0.15) + "C" + (-rx * 0.2) + " " + (-ry * 0.45) + " " + (rx * 0.25) + " " + (-ry * 0.45) + " " + (rx * 0.55) + " " + (-ry * 0.1) + '" stroke="#efd2a0" stroke-width="12" fill="none" stroke-linecap="round"/>';
    g += '<path d="M' + (-rx * 0.45) + " " + (ry * 0.25) + "C" + (-rx * 0.1) + " " + 0 + " " + (rx * 0.25) + " " + 0 + " " + (rx * 0.5) + " " + (ry * 0.3) + '" stroke="#efd2a0" stroke-width="10" fill="none" stroke-linecap="round" opacity=".9"/>';
    return g + crumbs(R, 40, rx * 2, ry * 2, "#fff", 0.35).replace(/cx="(\d+)" cy="(\d+)"/g, function (m, a, b) { return 'cx="' + (a - rx) + '" cy="' + (b - ry) + '"'; }) + "</g>";
  }
  function croissant(x, y, s, rot) {
    var g = '<g transform="translate(' + x + " " + y + ") rotate(" + rot + ") scale(" + s + ')">';
    var segs = [[-62, 18, 24, 16], [-36, -2, 32, 24], [0, -10, 38, 30], [36, -2, 32, 24], [62, 18, 24, 16]];
    segs.forEach(function (q, i) { g += '<ellipse cx="' + q[0] + '" cy="' + q[1] + '" rx="' + q[2] + '" ry="' + q[3] + '" fill="' + (i % 2 ? "#c47a32" : "#d9944a") + '"/><ellipse cx="' + (q[0] - 4) + '" cy="' + (q[1] - 6) + '" rx="' + q[2] * 0.6 + '" ry="' + q[3] * 0.45 + '" fill="#e9b468" opacity=".8"/>'; });
    return g + "</g>";
  }

  var ART = {
    lumbre: function () {
      var u = ++UID, R = rng(11), w = 600, h = 640, b = '<rect width="' + w + '" height="' + h + '" fill="#2a1f19"/>';
      for (var i = 0; i < 7; i++) b += '<rect y="' + i * 96 + '" width="' + w + '" height="2" fill="#3a2c23"/>';
      b += shadow(u, 312, 352, 236, 226, 0.55) + '<circle cx="300" cy="330" r="232" fill="#ece3d2"/><circle cx="300" cy="330" r="232" fill="none" stroke="#d6cab3" stroke-width="2"/><circle cx="300" cy="330" r="198" fill="#f5eee0"/>' +
        crumbs(R, 60, 600, 640, "#c9b99b", 0.0);
      b += taco(R, 250, 300, -22, 1, "#8d3416") + taco(R, 360, 360, 14, 1, "#6f2a12") + taco(R, 250, 430, -6, 0.95, "#a3451d");
      b += lime(400, 220, 46, 210) + lime(160, 470, 40, 330);
      b += bowl(u, R, 500, 120, 56, "#3b6b4f", "#9a1f12", "#e05a2a") + bowl(u, R, 96, 112, 50, "#c7b79a", "#5f8f2f", "#a6cf5b") + bowl(u, R, 520, 560, 44, "#c7b79a", "#f1e9d6", "#e2d6bf");
      b += leaves(R, 22, 600, 640, "#3f8a3c");
      return svg(u, w, h, b);
    },
    chispa: function () {
      var u = ++UID, R = rng(23), w = 600, h = 640, b = '<rect width="' + w + '" height="' + h + '" fill="#ff5a36"/>';
      for (var y = 0; y < 430; y += 30) for (var x = (y / 30) % 2 ? -40 : 0; x < 640; x += 80) b += '<rect x="' + x + '" y="' + y + '" width="76" height="26" rx="2" fill="#f2502e"/>';
      b += '<path d="M40 70Q300 130 560 70" stroke="#2a1a14" stroke-width="2" fill="none"/>';
      for (var i = 0; i < 11; i++) { var t = i / 10, lx = 40 + 520 * t, ly = 70 + 60 * 4 * t * (1 - t) * 0.5 * 2 * 0.5 + 0; b += '<circle cx="' + lx + '" cy="' + (ly + 8) + '" r="7" fill="#fff3c4"/><circle cx="' + lx + '" cy="' + (ly + 8) + '" r="3.5" fill="#fff"/>'; }
      b += '<rect y="430" width="600" height="210" fill="#2b2b2b"/><rect y="430" width="600" height="18" fill="#3c3c3c"/><path d="M0 560h600" stroke="#ffcf2e" stroke-width="7" stroke-dasharray="44 30"/>';
      b += shadow(u, 300, 470, 260, 30, 0.6);
      b += '<g transform="translate(70 170)"><rect x="0" y="40" width="400" height="230" rx="26" fill="#ffcf2e"/><rect x="0" y="230" width="400" height="40" rx="0" fill="#f0b81c"/><path d="M400 100h56l44 64v106H400z" fill="#ffcf2e"/><path d="M400 230h100v40H400z" fill="#f0b81c"/><path d="M412 112h40l34 50h-74z" fill="#2d3a44"/><path d="M420 118h14l-6 40h-8z" fill="#fff" opacity=".25"/>' +
        '<rect x="36" y="76" width="250" height="106" rx="10" fill="#1b1b1b"/><rect x="48" y="128" width="226" height="54" fill="#262626"/>' +
        '<path d="M20 56h282l-20 34H40z" fill="#fff8e7"/>';
      for (i = 0; i < 7; i++) b += '<path d="M' + (40 + i * 37) + ' 90h18l' + (i < 3 ? 6 : i > 3 ? -6 : 0) + '-34H' + (46 + i * 37) + 'z" fill="#ff5a36"/>';
      b += '<circle cx="90" cy="146" r="22" fill="#ff5a36"/><rect x="132" y="120" width="56" height="44" rx="6" fill="#fff8e7"/><circle cx="230" cy="148" r="18" fill="#2e7d5b"/>' +
        '<rect x="36" y="182" width="250" height="10" rx="3" fill="#d9d2c0"/>' +
        '<text x="36" y="236" font-family="Archivo Black, sans-serif" font-size="38" fill="#1a1a1a" letter-spacing="-1">CHISPA!</text>' +
        '<circle cx="100" cy="276" r="40" fill="#1a1a1a"/><circle cx="100" cy="276" r="16" fill="#cfc8b6"/><circle cx="420" cy="276" r="40" fill="#1a1a1a"/><circle cx="420" cy="276" r="16" fill="#cfc8b6"/>' +
        '<rect x="320" y="70" width="60" height="120" rx="6" fill="#1b1b1b"/><rect x="328" y="80" width="44" height="64" rx="3" fill="#2d3a44"/></g>';
      b += '<g transform="translate(500 360)"><rect x="-30" y="0" width="60" height="70" rx="4" fill="#1a1a1a"/><rect x="-24" y="8" width="48" height="10" rx="2" fill="#ffcf2e"/><rect x="-24" y="24" width="36" height="5" fill="#fff8e7" opacity=".7"/><rect x="-24" y="34" width="40" height="5" fill="#fff8e7" opacity=".7"/><rect x="-24" y="44" width="30" height="5" fill="#fff8e7" opacity=".7"/><path d="M-24 70l-10 40M24 70l10 40" stroke="#1a1a1a" stroke-width="5"/></g>';
      return svg(u, w, h, b);
    },
    hearth: function () {
      var u = ++UID, R = rng(37), w = 600, h = 640, b = '<rect width="' + w + '" height="' + h + '" fill="#e7dac4"/>';
      b += '<rect y="360" width="600" height="280" fill="#8a5a3b"/>';
      for (var i = 0; i < 9; i++) b += '<path d="M0 ' + (380 + i * 30) + 'C200 ' + (372 + i * 30) + " 400 " + (392 + i * 30) + " 600 " + (380 + i * 30) + '" stroke="#7a4d31" stroke-width="2" fill="none"/>';
      b += '<path d="M60 340l300-30 40 150-300 40z" fill="#f4ecdf"/><path d="M60 340l300-30" stroke="#d9cbb4" stroke-width="3"/><path d="M80 350l290-29M96 420l290-30" stroke="#c94b3b" stroke-width="3" opacity=".6"/>';
      b += shadow(u, 240, 380, 170, 60, 0.45) + boule(R, 230, 330, 160, 110, -6);
      b += shadow(u, 470, 330, 40, 170, 0.35) + '<g transform="translate(460 280) rotate(-22)"><rect x="-34" y="-200" width="68" height="400" rx="34" fill="#9a5a2e"/><rect x="-26" y="-192" width="52" height="384" rx="26" fill="#c98a4b"/>';
      for (i = 0; i < 5; i++) b += '<path d="M-14 ' + (-150 + i * 70) + 'l28 -26" stroke="#f0d3a0" stroke-width="9" stroke-linecap="round"/>';
      b += "</g>" + shadow(u, 140, 560, 90, 26, 0.4, "sm") + croissant(140, 540, 1.05, -8) + shadow(u, 420, 580, 70, 22, 0.4, "sm") + croissant(420, 560, 0.85, 12);
      b += crumbs(R, 90, 600, 640, "#fbf6ee", 0.55);
      return svg(u, w, h, b);
    },
    lineup: function () {
      var u = ++UID, R = rng(53), w = 600, h = 640, b = '<rect width="' + w + '" height="' + h + '" fill="#141923"/>';
      for (var y = 0; y < 640; y += 40) for (var x = 0; x < 600; x += 80) b += '<rect x="' + (x + ((y / 40) % 2 ? 40 : 0)) + '" y="' + y + '" width="78" height="38" fill="#18202c"/>';
      b += '<circle cx="330" cy="250" r="190" fill="#c8a35a"/><circle cx="330" cy="250" r="176" fill="#2a3242"/><circle cx="330" cy="250" r="176" fill="none" stroke="#e3c98d" stroke-width="2" opacity=".6"/><path d="M200 140l70-60M210 190l110-100" stroke="#fff" stroke-width="10" opacity=".06" stroke-linecap="round"/>';
      b += '<g transform="translate(330 280)"><path d="M-60 60c10 60 110 60 120 0l40 200H-100z" fill="#0d1118"/><ellipse cx="0" cy="-30" rx="76" ry="92" fill="#3a2a22"/><path d="M-78-40c0-70 40-104 78-104s78 34 78 104c-8-34-30-60-78-62s-70 28-78 62z" fill="#0b0b0e"/>' +
        '<path d="M-78-40c2-18 6-30 12-40v48z" fill="#1d1612"/><path d="M78-40c-2-18-6-30-12-40v48z" fill="#1d1612"/><path d="M-160 260c20-90 80-130 160-130s140 40 160 130z" fill="#f2eee6"/><path d="M-30 130l30 40 30-40" fill="#d8d2c4"/></g>';
      b += '<g transform="translate(70 80)"><rect x="-8" y="-24" width="72" height="26" rx="8" fill="#c8a35a"/><rect width="56" height="380" rx="28" fill="#f2eee6"/><clipPath id="lp' + u + '"><rect width="56" height="380" rx="28"/></clipPath><g clip-path="url(#lp' + u + ')">';
      for (var i = -1; i < 9; i++) b += '<path d="M-20 ' + (i * 48) + 'l120 -70v28l-120 70z" fill="#8a2f2f"/><path d="M-20 ' + (i * 48 + 24) + 'l120 -70v10l-120 70z" fill="#2a4a7a"/>';
      b += '<rect x="38" width="10" height="380" fill="#fff" opacity=".35"/></g><rect x="-8" y="378" width="72" height="26" rx="8" fill="#c8a35a"/></g>';
      b += '<g transform="translate(520 470) rotate(28)" fill="none" stroke="#c8a35a" stroke-width="8"><circle cx="-16" cy="44" r="15"/><circle cx="16" cy="44" r="15"/><path d="M-9 30 8-50M9 30-8-50"/></g>';
      return svg(u, w, h, b);
    }
  };

  // square "photos" for each site's gallery
  var TILE = {
    lumbre: [
      function (u, R) { return '<rect width="400" height="400" fill="#2d5a48"/>' + shadow(u, 210, 214, 150, 140, 0.5) + '<circle cx="200" cy="200" r="150" fill="#ece3d2"/><circle cx="200" cy="200" r="126" fill="#f5eee0"/>' + taco(R, 200, 250, -10, 1.25, "#6f2a12") + lime(300, 110, 40, 200); },
      function (u, R) { return '<rect width="400" height="400" fill="#f0a830"/>' + shadow(u, 210, 330, 90, 26, 0.5, "sm") + '<path d="M140 80h120l-14 250h-92z" fill="#f6efe2" opacity=".55"/><path d="M146 150h108l-10 176h-88z" fill="#c63d22"/><path d="M150 150h100" stroke="#fff" stroke-width="3" opacity=".5"/>' + lime(230, 96, 42, 120) + crumbs(R, 30, 400, 400, "#fff", 0.5); },
      function (u, R) { return '<rect width="400" height="400" fill="#22190f"/>' + bowl(u, R, 140, 150, 80, "#3b6b4f", "#9a1f12", "#e05a2a") + bowl(u, R, 270, 260, 90, "#c7b79a", "#5f8f2f", "#a6cf5b") + leaves(R, 14, 400, 400, "#3f8a3c"); },
      function (u, R) { var g = '<rect width="400" height="400" fill="#e5d6bb"/>'; for (var i = 0; i < 5; i++) g += '<circle cx="' + (120 + (i % 2) * 150) + '" cy="' + (90 + i * 60) + '" r="80" fill="#e8c27c" opacity=".95"/><circle cx="' + (120 + (i % 2) * 150) + '" cy="' + (90 + i * 60) + '" r="80" fill="none" stroke="#d2a35a" stroke-width="2"/>'; return g + crumbs(R, 60, 400, 400, "#8a5a26", 0.4); }
    ],
    chispa: [
      function (u, R) { return '<rect width="400" height="400" fill="#1a1a1a"/>' + taco(R, 200, 260, 0, 1.4, "#7a2e12") + crumbs(R, 30, 400, 400, "#ffcf2e", 0.6); },
      function (u, R) { var g = '<rect width="400" height="400" fill="#ffcf2e"/>' + shadow(u, 200, 340, 120, 24, 0.45, "sm"); for (var i = 0; i < 12; i++) g += '<rect x="' + (110 + i * 15) + '" y="' + (90 + R() * 50) + '" width="16" height="190" rx="6" fill="' + (i % 2 ? "#e9a93a" : "#f3c25a") + '" transform="rotate(' + ((R() - 0.5) * 20).toFixed(0) + ' 200 300)"/>'; return g + '<path d="M100 230h200l-20 110H120z" fill="#ff5a36"/><path d="M100 230h200" stroke="#1a1a1a" stroke-width="6"/>' + crumbs(R, 40, 400, 400, "#1a1a1a", 0.7); },
      function (u, R) { return '<rect width="400" height="400" fill="#ff5a36"/>' + shadow(u, 210, 300, 110, 30, 0.45, "sm") + '<path d="M120 140h160l-16 170H136z" fill="#fff8e7"/><path d="M128 190h144l-10 112H138z" fill="#e7dcc4"/><rect x="190" y="70" width="12" height="110" rx="4" fill="#1a1a1a" transform="rotate(10 196 125)"/>'; },
      function (u, R) { return '<rect width="400" height="400" fill="#2e7d5b"/><rect x="60" y="60" width="280" height="280" rx="24" fill="#1a1a1a"/><text x="200" y="210" text-anchor="middle" font-family="Archivo Black, sans-serif" font-size="54" fill="#ffcf2e">TACO</text><text x="200" y="262" text-anchor="middle" font-family="Archivo Black, sans-serif" font-size="30" fill="#ff5a36">TUESDAY</text>'; }
    ],
    hearth: [
      function (u, R) { return '<rect width="400" height="400" fill="#b4703a"/>' + shadow(u, 210, 240, 150, 100, 0.45) + boule(R, 200, 210, 150, 104, -4); },
      function (u, R) { return '<rect width="400" height="400" fill="#e9dcc6"/>' + shadow(u, 210, 230, 130, 70, 0.4) + croissant(200, 210, 1.7, -6) + crumbs(R, 50, 400, 400, "#fff", 0.6); },
      function (u, R) { return '<rect width="400" height="400" fill="#7f8f6c"/>' + shadow(u, 210, 330, 90, 20, 0.45, "sm") + '<path d="M130 120h140l-12 210H142z" fill="#f7f1e7"/><path d="M130 120h140" stroke="#d9cbb4" stroke-width="8"/><ellipse cx="200" cy="140" rx="60" ry="12" fill="#6b4630"/><path d="M178 136c10-6 34-6 44 0" stroke="#e9d2b0" stroke-width="4" fill="none"/>'; },
      function (u, R) { var g = '<rect width="400" height="400" fill="#efe3cf"/>'; for (var i = 0; i < 3; i++) g += '<g transform="translate(200 ' + (110 + i * 90) + ') rotate(-14)"><rect x="-160" y="-28" width="320" height="56" rx="28" fill="#c98a4b"/><path d="M-110 -8l24-16M-40 -8l24-16M30 -8l24-16M100 -8l24-16" stroke="#f0d3a0" stroke-width="7" stroke-linecap="round"/></g>'; return g + crumbs(R, 40, 400, 400, "#fff", 0.6); }
    ],
    lineup: [
      function (u, R) { return '<rect width="400" height="400" fill="#2a3140"/><g transform="translate(200 210)"><ellipse cx="0" cy="-20" rx="86" ry="104" fill="#3a2a22"/><path d="M-88-30c0-80 44-118 88-118s88 38 88 118c-10-38-34-68-88-70s-78 32-88 70z" fill="#0b0b0e"/><path d="M-170 200c20-90 90-120 170-120s150 30 170 120z" fill="#f2eee6"/></g>'; },
      function (u, R) { return '<rect width="400" height="400" fill="#c8a35a"/>' + '<g transform="translate(200 200) rotate(-30)" fill="none" stroke="#11151d" stroke-width="12"><circle cx="-26" cy="80" r="26"/><circle cx="26" cy="80" r="26"/><path d="M-14 56 12-110M14 56-12-110"/></g>'; },
      function (u, R) { var g = '<rect width="400" height="400" fill="#f2eee6"/>' + shadow(u, 210, 220, 130, 130, 0.3); g += '<circle cx="200" cy="200" r="130" fill="#11151d"/>'; for (var i = 0; i < 8; i++) g += '<path d="M' + (96 + i * 3) + " " + (150 + i * 14) + "h" + (208 - i * 6) + '" stroke="#2a3242" stroke-width="4"/>'; return g; },
      function (u, R) { return '<rect width="400" height="400" fill="#8a2f2f"/>' + shadow(u, 210, 340, 140, 24, 0.5, "sm") + '<rect x="90" y="190" width="220" height="56" rx="12" fill="#11151d"/><rect x="130" y="80" width="140" height="120" rx="18" fill="#11151d"/><rect x="190" y="246" width="20" height="90" fill="#c8a35a"/><rect x="130" y="330" width="140" height="14" rx="7" fill="#c8a35a"/>'; }
    ]
  };
  function tileSVG(k, i) { var u = ++UID, R = rng(100 + i * 7 + k.length); return svg(u, 400, 400, TILE[k][i](u, R)); }

  /* ---------- the four businesses ---------- */
  var S = {
    lumbre: {
      name: "Lumbre", full: "Lumbre Taquería", kind: "Taco restaurant", url: "lumbretacos.com",
      logo: '<span class="ms-lg"><i></i>LUMBRE</span>',
      nav: ["Menu", "Order", "Catering", "Visit"], cta: "Order pickup",
      kick: "Taquería · Northside", h: "Tacos al pastor, off the trompo.",
      sub: "Corn tortillas pressed all day. Order ahead for pickup, or sit down with us.",
      status: "Open now · until 10 PM",
      acts: [["call", "Call"], ["order", "Order"], ["dir", "Directions"]],
      info: [["clock", "Hours", "Tue–Sun, from 11 AM"], ["dir", "Visit", "2214 Alder St"], ["call", "Call", "(303) 555-0172"]],
      lt: "Menu", tabs: ["Tacos", "Platos", "Bebidas"],
      rows: [["Al pastor", "Pork, pineapple, onion, cilantro", "Most ordered"], ["Carne asada", "Grilled steak, salsa roja"], ["Pollo asado", "Charred chicken, avocado salsa"], ["Hongos", "Mushrooms, epazote, queso fresco", "Veg"], ["Birria", "Braised beef, consomé for dipping", "Weekends"], ["Pescado", "Beer-battered fish, cabbage, chipotle crema"]],
      feat: "order"
    },
    chispa: {
      name: "Chispa", full: "Chispa", kind: "Food truck", url: "chispatruck.com",
      logo: '<span class="ms-lg">CHISPA<i>!</i></span>',
      nav: ["Today", "Menu", "Schedule", "Book the truck"], cta: "Order ahead",
      kick: "Korean–Mexican food truck", h: "Korean–Mexican, on four wheels.",
      sub: "Bulgogi tacos, kimchi quesadillas and sesame fries. Here's where we are today.",
      status: "Today: Larimer & 21st · 11–3",
      acts: [["dir", "Today's spot"], ["order", "Order"], ["call", "Call"]],
      info: [["dir", "Today", "Larimer & 21st"], ["clock", "Serving", "11 AM–3 PM"], ["ig", "Updates", "@chispatruck"]],
      lt: "Menu", tabs: ["Tacos", "Burritos", "Sides"],
      rows: [["Bulgogi tacos", "Soy-garlic beef, kimchi slaw, sesame", "Most ordered"], ["Spicy pork tacos", "Gochujang pork, pickled onion"], ["Kimchi quesadilla", "Kimchi, cheddar, scallion", "Veg"], ["Gochujang chicken burrito", "Rice, beans, crispy chicken"], ["Sesame fries", "Furikake, gochu mayo"], ["Horchata", "Cinnamon rice milk, cold"]],
      feat: "truck"
    },
    hearth: {
      name: "Hearth & Crumb", full: "Hearth & Crumb", kind: "Bakery and café", url: "hearthandcrumb.com",
      logo: '<span class="ms-lg">Hearth <em>&amp;</em> Crumb</span>',
      nav: ["Bakery", "Café", "Catering", "Visit"], cta: "Order catering",
      kick: "Bakery & café", h: "Bread worth getting up for.",
      sub: "Sourdough, croissants and cardamom buns, out of the oven from 6 every morning.",
      status: "Open now · until 2 PM",
      acts: [["order", "Order"], ["call", "Call"], ["dir", "Directions"]],
      info: [["clock", "Hours", "Wed–Sun, 6:30 AM–2 PM"], ["dir", "Visit", "88 Linden Ave"], ["call", "Call", "(720) 555-0139"]],
      lt: "Today's bake", tabs: ["Bread", "Pastry", "Coffee"],
      rows: [["Country sourdough", "Three-day ferment, dark crust", "Out at 7"], ["Butter croissant", "Laminated by hand", "Goes by 10"], ["Cardamom bun", "Swedish-style knot, pearl sugar"], ["Seeded rye", "Sunflower, flax, caraway"], ["Morning bun", "Orange zest, cinnamon sugar"], ["Oat latte", "Double shot, house oat milk"]],
      feat: "catering"
    },
    lineup: {
      name: "Line Up", full: "Line Up Barber Co.", kind: "Barbershop", url: "lineupbarber.co",
      logo: '<span class="ms-lg">Line Up<small>Barber Co.</small></span>',
      nav: ["Services", "Barbers", "Book", "Visit"], cta: "Book a chair",
      kick: "Barber Co. · Est. on 9th St", h: "Sharp fades. No waiting around.",
      sub: "Book your chair in under a minute. Walk-ins when there's room.",
      status: "Open today · 9 AM–7 PM",
      acts: [["book", "Book"], ["call", "Call"], ["dir", "Directions"]],
      info: [["clock", "Hours", "Mon–Sat, 9 AM–7 PM"], ["dir", "Visit", "410 9th St"], ["call", "Call", "(303) 555-0188"]],
      lt: "Services", tabs: ["Cuts", "Beard", "Kids"],
      rows: [["Skin fade", "45 min", "Most booked"], ["Classic cut", "40 min"], ["Cut and beard", "60 min"], ["Beard trim and line up", "20 min"], ["Hot towel shave", "40 min"], ["Kids cut, 12 and under", "30 min"]],
      feat: "booking"
    }
  };

  /* ---------- the one feature each business needs ---------- */
  function feature(k) {
    var s = S[k];
    if (s.feat === "order") return '<div class="ms-feat ms-order" data-s="feat"><div class="ms-ft"><span class="ms-k">Order pickup</span><h3>Ready in about 20 minutes.</h3><p>Pick your tacos, choose a time, pay when you get here.</p></div>' +
      '<div class="ms-op"><div class="ms-or"><b>3 × Al pastor</b><span>Extra salsa verde</span></div><div class="ms-or"><b>2 × Hongos</b><span>No onion</span></div><div class="ms-or"><b>Horchata</b><span>Large</span></div>' +
      '<div class="ms-pick"><span>Pickup</span><i>6:30</i><i class="on">6:45</i><i>7:00</i></div><span class="ms-btn p">Place order</span></div></div>';
    if (s.feat === "truck") {
      var wk = [["Mon", "Off the road"], ["Tue", "Union Station · 11–2"], ["Wed", "Larimer & 21st · 11–3", 1], ["Thu", "Tech Park · 11–2"], ["Fri", "Brewery row · 5–9"], ["Sat", "Farmers market · 9–1"], ["Sun", "Private events"]];
      return '<div class="ms-feat ms-truck" data-s="feat"><div class="ms-map"><svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice"><rect width="400" height="240" fill="#f1ead7"/><g stroke="#fff" fill="none"><path d="M-10 170C90 150 170 190 250 160S380 120 420 130" stroke-width="16"/><path d="M130 -10 160 250" stroke-width="12"/><path d="M300 -10 280 250" stroke-width="10"/><path d="M-10 60 410 80" stroke-width="9"/></g><rect x="180" y="96" width="80" height="44" rx="5" fill="#e4dcc6"/><rect x="20" y="90" width="90" height="50" rx="5" fill="#dfe6cf"/></svg>' +
        '<span class="ms-pin">' + ic("dir") + '</span><span class="ms-here"><b>Here today</b>Larimer & 21st · until 3 PM</span></div>' +
        '<div class="ms-wk"><span class="ms-k">This week</span>' + wk.map(function (r) { return '<div class="ms-wr' + (r[2] ? " on" : "") + '"><b>' + r[0] + "</b><span>" + r[1] + "</span>" + (r[2] ? "<em>Today</em>" : "") + "</div>"; }).join("") + "</div></div>";
    }
    if (s.feat === "catering") return '<div class="ms-feat ms-cater" data-s="feat"><div class="ms-ft"><span class="ms-k">Catering &amp; cakes</span><h3>Pastry boxes for the office, cakes for the party.</h3><p>Tell us the date and how many. We confirm within a day. Two days\' notice, please.</p></div>' +
      '<div class="ms-form"><div class="ms-fl"><span>Date</span><b>Sat, Dec 19</b></div><div class="ms-fl"><span>How many people</span><b>20–30</b></div><div class="ms-fl"><span>What you need</span><b><i class="on">Pastry box</i><i>Bread</i><i>Cake</i></b></div><div class="ms-fl"><span>Pickup or delivery</span><b><i class="on">Pickup</i><i>Delivery</i></b></div><span class="ms-btn p">Send request</span></div></div>';
    // booking
    return '<div class="ms-feat ms-book" data-s="feat"><div class="ms-ft"><span class="ms-k">Book a chair</span><h3>Pick a barber, pick a time.</h3><p>Reminder by text the day before. Running late? Reply and we\'ll hold it.</p></div>' +
      '<div class="ms-bk"><div class="ms-brb"><span class="on"><i>D</i>Dre</span><span><i>M</i>Marco</span><span><i>T</i>Tee</span></div>' +
      '<div class="ms-days"><span>Wed<b>16</b></span><span class="on">Thu<b>17</b></span><span>Fri<b>18</b></span><span>Sat<b>19</b></span></div>' +
      '<div class="ms-slots"><i class="x">9:00</i><i>10:15</i><i class="x">11:30</i><i>1:00</i><i>3:45</i><i class="on">5:30</i></div><span class="ms-btn p">Book Thu, 5:30 PM</span></div></div>';
  }


  /* ---------- about + visit, per business ---------- */
  var MORE = {
    lumbre: { ah: "Pressed by hand, all day.", ap: "Our masa is ground every morning and pressed to order. The trompo turns from open to close, the salsas change with the season, and the horchata is made in the back.", facts: ["Masa ground daily", "Salsas made in house", "Family recipes"], tile: 2,
      hours: [["Mon", "Closed"], ["Tue–Thu", "11 AM–9 PM"], ["Fri–Sat", "11 AM–10 PM"], ["Sun", "11 AM–8 PM"]] },
    chispa: { ah: "Two kitchens, one truck.", ap: "Korean flavors in Mexican shells. We park somewhere new most days, so this site always shows where we are and when we're serving.", facts: ["New spot most days", "Order ahead, skip the line", "Book us for events"], tile: 1, hours: null },
    hearth: { ah: "Slow bread, early mornings.", ap: "Every loaf ferments for three days. The ovens go on at four, the doors open at 6:30, and when the croissants are gone, they're gone.", facts: ["Three-day sourdough", "Laminated by hand", "Catering for 10 to 100"], tile: 1,
      hours: [["Mon–Tue", "Closed"], ["Wed–Fri", "6:30 AM–2 PM"], ["Sat–Sun", "7 AM–2 PM"]] },
    lineup: { ah: "A chair, a barber, no rush.", ap: "Three barbers who take their time. Book online, get a text the day before, and walk out sharp.", facts: ["Book online in a minute", "Text reminders", "Walk-ins when there's room"], tile: 0,
      hours: [["Mon–Fri", "9 AM–7 PM"], ["Sat", "9 AM–5 PM"], ["Sun", "Closed"]] }
  };
  function mapSVG(u, pin, bg, road) {
    return '<svg viewBox="0 0 600 360" preserveAspectRatio="xMidYMid slice"><rect width="600" height="360" fill="' + bg + '"/><g fill="none" stroke="' + (road || "#fff") + '"><path d="M-10 250C120 226 240 276 360 240S540 190 620 200" stroke-width="22"/><path d="M190 -10 230 370" stroke-width="16"/><path d="M450 -10 420 370" stroke-width="13"/><path d="M-10 90 610 116" stroke-width="12"/><path d="M-10 170 610 182" stroke-width="7"/></g>' +
      '<g fill="#000" opacity=".06"><rect x="250" y="130" width="150" height="40" rx="5"/><rect x="30" y="120" width="140" height="44" rx="5"/><rect x="470" y="20" width="110" height="80" rx="5"/><rect x="40" y="280" width="130" height="60" rx="5"/></g>' +
      '<g transform="translate(320 150)"><path d="M0 0c-16-20-26-34-26-48a26 26 0 0 1 52 0c0 14-10 28-26 48z" fill="' + pin + '"/><circle cy="-48" r="9" fill="#fff"/></g></svg>';
  }
  function moreHTML(k) {
    var m = MORE[k], s = S[k];
    var about = '<div class="ms-about" data-s="about"><div class="ms-abt"><span class="ms-k">Our story</span><h3>' + m.ah + "</h3><p>" + m.ap + '</p><ul class="ms-facts">' + m.facts.map(function (f) { return "<li>" + ic("star") + f + "</li>"; }).join("") + '</ul></div><div class="ms-abi">' + tileSVG(k, m.tile) + "</div></div>";
    if (!m.hours) return about;
    var visit = '<div class="ms-visit" data-s="visit"><div class="ms-vmap">' + (k === "lineup" ? mapSVG(++UID, "#c8a35a", "#1d2330", "#2c3445") : mapSVG(++UID, getComputedPin(k), "#ece8df")) + '</div><div class="ms-vcard"><span class="ms-k">Visit</span><h3>' + s.info[1][2] + '</h3><div class="ms-hrs">' +
      m.hours.map(function (h) { return "<div><span>" + h[0] + "</span><b>" + h[1] + "</b></div>"; }).join("") + '</div><div class="ms-vb"><span class="ms-btn p">' + ic("dir") + 'Directions</span><span class="ms-btn">' + ic("call") + "Call</span></div></div></div>";
    return about + visit;
  }
  function getComputedPin(k) { return { lumbre: "#c63d22", hearth: "#3a2618", lineup: "#c8a35a", chispa: "#ff5a36" }[k]; }

  function siteHTML(k, mode) {
    var s = S[k];
    var tabs = '<span class="ms-tabs">' + s.tabs.map(function (t, i) { return "<i" + (i ? "" : ' class="on"') + ">" + t + "</i>"; }).join("") + "</span>";
    var rows = s.rows.map(function (r) { return '<div class="ms-row"><span><b>' + r[0] + "</b><em>" + r[1] + "</em></span>" + (r[2] ? '<span class="ms-tag">' + r[2] + "</span>" : "") + "</div>"; }).join("");
    var acts = s.acts.map(function (a, i) { return '<span class="ms-act' + (i === 0 ? " p" : "") + '" data-a="' + a[0] + '">' + ic(a[0]) + a[1] + "</span>"; }).join("");
    var tiles = TILE[k].map(function (t, i) { return '<span class="ms-tile">' + tileSVG(k, i) + "</span>"; }).join("");
    var info = s.info.map(function (r) { return '<div class="ms-inf">' + ic(r[0]) + "<span><em>" + r[1] + "</em><b>" + r[2] + "</b></span></div>"; }).join("");
    return '<div class="ms ms-' + mode + " b-" + k + '">' +
      '<div class="ms-nav">' + s.logo + '<span class="ms-links">' + s.nav.map(function (n) { return "<i>" + n + "</i>"; }).join("") + "</span>" +
      '<span class="ms-btn p ms-cta">' + s.cta + '</span><span class="ms-burg">' + ic("menu") + "</span></div>" +
      '<div class="ms-body"><div class="ms-hero" data-s="hero"><div class="ms-ht"><span class="ms-k">' + s.kick + '</span><h2 class="ms-h" data-s="h">' + s.h + '</h2><p class="ms-sub">' + s.sub + "</p>" +
      '<span class="ms-open" data-s="open"><i></i>' + s.status + '</span><div class="ms-acts" data-s="acts">' + acts + "</div></div>" +
      '<div class="ms-art" data-s="art">' + ART[k]() + "</div></div>" +
      '<div class="ms-info">' + info + "</div>" +
      '<div class="ms-menu" data-s="menu"><div class="ms-mh"><h3>' + s.lt + "</h3>" + tabs + '</div><div class="ms-rows">' + rows + "</div></div>" +
      feature(k) +
      moreHTML(k) +
      '<div class="ms-photos" data-s="photos">' + tiles + "</div>" +
      '<div class="ms-foot">' + s.logo + "<span>" + s.info[1][2] + " · " + s.info[2][2] + "</span><span class=\"ms-k\">Example site · made-up business</span></div>" +
      "</div></div>";
  }

  /* ---------- frames ---------- */
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var frames = [];

  function build(el) {
    var k = el.getAttribute("data-site"), phone = el.classList.contains("cs-phone"), s = S[k];
    var W = phone ? 390 : 1280;
    var inner = '<div class="cs-scr"><div class="cs-sc" style="width:' + W + 'px">' + siteHTML(k, phone ? "m" : "d") + "</div></div>";
    if (phone) el.innerHTML = '<div class="cs-bz"><span class="cs-isl"></span>' + inner + "</div>";
    else el.innerHTML = '<div class="cs-chr"><span class="cs-dots"><i></i><i></i><i></i></span><span class="cs-nb" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M10 3.5 5.5 8l4.5 4.5"/></svg><svg viewBox="0 0 16 16"><path d="M6 3.5 10.5 8 6 12.5"/></svg></span><span class="cs-url"><svg viewBox="0 0 12 12" aria-hidden="true"><rect x="2.5" y="5.5" width="7" height="5" rx="1"/><path d="M4 5.5V4a2 2 0 0 1 4 0v1.5"/></svg>' + s.url + '</span><span class="cs-tr" aria-hidden="true"><span class="cs-ex">Example</span><svg viewBox="0 0 16 16"><path d="M8 2.5v7M5 5.5l3-3 3 3M3.5 9v4h9V9"/></svg><svg viewBox="0 0 16 16"><path d="M8 3v10M3 8h10"/></svg></span></div>' + inner;
    el.setAttribute("role", "img");
    el.setAttribute("aria-label", "Example website for " + s.full + ", a made-up " + s.kind.toLowerCase() + ", shown on a " + (phone ? "phone" : "laptop"));
    var f = { el: el, scr: el.querySelector(".cs-scr"), sc: el.querySelector(".cs-sc"), ms: el.querySelector(".ms-body"), nav: el.querySelector(".ms-nav"), W: W, at: el.getAttribute("data-at"), scroll: el.hasAttribute("data-scroll") };
    frames.push(f);
    return f;
  }

  function fit(f) {
    var w = f.scr.clientWidth, h = f.scr.clientHeight;
    if (!w) return;
    var k = w / f.W;
    f.sc.style.transform = "scale(" + k + ")";
    var view = h / k - f.nav.offsetHeight, full = f.ms.offsetHeight;
    var start = 0;
    if (f.at) { var t = f.ms.querySelector('[data-s="' + f.at + '"]'); if (t) start = Math.max(0, Math.min(t.offsetTop - f.nav.offsetHeight - 16, full - view)); }
    f.ms.style.setProperty("--y0", -start + "px");
    if (f.scroll && !reduce) {
      var dist = Math.max(0, Math.min(full - view, (full - view) * 0.72));
      f.ms.style.setProperty("--y1", -(start + dist) + "px");
      f.el.classList.add("cs-auto");
    }
  }

  d.querySelectorAll(".cs-desk,.cs-phone").forEach(build);
  window.CinderSites = { frames: frames, fit: fit, build: build, data: S, html: siteHTML };

  function fitAll() { frames.forEach(fit); }
  if ("ResizeObserver" in window) {
    var ro = new ResizeObserver(function (es) { es.forEach(function (e) { var f = frames.filter(function (x) { return x.scr === e.target; })[0]; if (f) fit(f); }); });
    frames.forEach(function (f) { ro.observe(f.scr); });
  } else { window.addEventListener("resize", fitAll); }
  fitAll();
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(fitAll);

  // Run the slow scroll only while a frame is on screen
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle("cs-run", e.isIntersecting); }); }, { threshold: 0.15 });
    frames.forEach(function (f) { if (f.scroll) io.observe(f.el); });
  } else frames.forEach(function (f) { f.el.classList.add("cs-run"); });
})();
