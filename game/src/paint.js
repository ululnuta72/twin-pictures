// paint.js — tiny canvas helpers every scene painter shares.
// All scene art is drawn from these primitives: no images, no fonts, no network.
'use strict';
const P = (() => {
  function grad(c, x, y, w, h, stops) {
    const g = c.createLinearGradient(x, y, x, y + h);
    for (const [t, col] of stops) g.addColorStop(t, col);
    c.fillStyle = g; c.fillRect(x, y, w, h);
  }
  function circle(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  function ring(c, x, y, r, col, w) { c.strokeStyle = col; c.lineWidth = w || 3; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); }
  function rect(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); }
  function rrect(c, x, y, w, h, r, col) {
    c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill();
  }
  function tri(c, x1, y1, x2, y2, x3, y3, col) {
    c.fillStyle = col; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath(); c.fill();
  }
  function poly(c, pts, col) {
    c.fillStyle = col; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    c.closePath(); c.fill();
  }
  function line(c, x1, y1, x2, y2, col, w) {
    c.strokeStyle = col; c.lineWidth = w || 2; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
  }
  function ellipse(c, x, y, rx, ry, col, rot) {
    c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, 7); c.fill();
  }
  function cloud(c, x, y, s, col) {
    c.fillStyle = col;
    for (const [dx, dy, r] of [[0, 0, 26], [26, 4, 20], [-27, 5, 19], [8, -11, 20], [-12, -8, 16]]) {
      c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, 7); c.fill();
    }
    c.fillRect(x - 44 * s, y, 88 * s, 13 * s);
  }
  function bird(c, x, y, s, col) { // distant gull: two arcs
    c.strokeStyle = col; c.lineWidth = 2.4 * s; c.lineCap = 'round';
    c.beginPath(); c.arc(x - 8 * s, y, 8 * s, Math.PI * 1.15, Math.PI * 1.95); c.stroke();
    c.beginPath(); c.arc(x + 8 * s, y, 8 * s, Math.PI * 1.05, Math.PI * 1.85); c.stroke();
  }
  function star(c, x, y, r, col) {
    c.fillStyle = col; c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
      const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
      i ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.closePath(); c.fill();
  }
  function pine(c, x, y, s, dark, light, snow) {
    rect(c, x - 4 * s, y - 16 * s, 8 * s, 18 * s, '#5a3d26');
    for (let i = 0; i < 3; i++) {
      const w = (46 - i * 11) * s, top = y - (96 - i * 26) * s, bot = y - (34 - i * 8) * s;
      tri(c, x - w / 2, bot, x + w / 2, bot, x, top, i % 2 ? light : dark);
      if (snow) tri(c, x - w / 4, (top + bot) / 2 + 4 * s, x + w / 4, (top + bot) / 2 + 4 * s, x, top, 'rgba(255,255,255,.85)');
    }
  }
  function window_(c, x, y, w, h, lit, frame) {
    rect(c, x - 2, y - 2, w + 4, h + 4, frame || '#4a3423');
    rect(c, x, y, w, h, lit ? '#ffd968' : '#2c4258');
    line(c, x + w / 2, y, x + w / 2, y + h, frame || '#4a3423', 2);
    line(c, x, y + h / 2, x + w, y + h / 2, frame || '#4a3423', 2);
    if (lit) { c.fillStyle = 'rgba(255,217,104,.18)'; c.beginPath(); c.arc(x + w / 2, y + h / 2, w * 1.15, 0, 7); c.fill(); }
  }
  function lantern(c, x, y, r, col, glow) {
    if (glow) { const g = c.createRadialGradient(x, y, 2, x, y, r * 3.4); g.addColorStop(0, 'rgba(255,190,90,.5)'); g.addColorStop(1, 'rgba(255,190,90,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 3.4, 0, 7); c.fill(); }
    ellipse(c, x, y, r * 0.82, r, col);
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1.4;
    for (const f of [-0.5, 0, 0.5]) { c.beginPath(); c.ellipse(x, y, r * 0.82 * Math.cos(f), r, 0, 0, 7); c.stroke(); }
    rect(c, x - r * 0.34, y - r - 3, r * 0.68, 5, '#7a4a21');
    rect(c, x - r * 0.34, y + r - 2, r * 0.68, 5, '#7a4a21');
    line(c, x, y + r + 3, x, y + r + 13, '#e8b64c', 2.4);
  }
  function barrel(c, x, y, s, col) {
    rrect(c, x - 17 * s, y - 42 * s, 34 * s, 42 * s, 7 * s, col);
    rect(c, x - 17 * s, y - 34 * s, 34 * s, 4 * s, 'rgba(0,0,0,.3)');
    rect(c, x - 17 * s, y - 13 * s, 34 * s, 4 * s, 'rgba(0,0,0,.3)');
    ellipse(c, x, y - 42 * s, 17 * s, 5 * s, 'rgba(255,255,255,.25)');
  }
  function crate(c, x, y, s, col) {
    rect(c, x, y - 34 * s, 38 * s, 34 * s, col);
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2.4 * s; c.strokeRect(x + 2, y - 32 * s, 34 * s, 30 * s);
    line(c, x, y - 34 * s, x + 38 * s, y, 'rgba(0,0,0,.28)', 2.4 * s);
    line(c, x + 38 * s, y - 34 * s, x, y, 'rgba(0,0,0,.28)', 2.4 * s);
  }
  function cat(c, x, y, s, col, tailUp) {
    ellipse(c, x, y - 12 * s, 17 * s, 12 * s, col);                    // body
    circle(c, x + 15 * s, y - 24 * s, 10 * s, col);                    // head
    tri(c, x + 7 * s, y - 30 * s, x + 11 * s, y - 41 * s, x + 15 * s, y - 31 * s, col);
    tri(c, x + 16 * s, y - 32 * s, x + 22 * s, y - 41 * s, x + 24 * s, y - 29 * s, col);
    c.strokeStyle = col; c.lineWidth = 5 * s; c.lineCap = 'round'; c.beginPath();
    if (tailUp) { c.moveTo(x - 15 * s, y - 16 * s); c.quadraticCurveTo(x - 30 * s, y - 34 * s, x - 22 * s, y - 48 * s); }
    else { c.moveTo(x - 15 * s, y - 10 * s); c.quadraticCurveTo(x - 32 * s, y - 6 * s, x - 34 * s, y - 1 * s); }
    c.stroke();
    circle(c, x + 18 * s, y - 25 * s, 1.8 * s, '#ffe9a8');             // eye
    rect(c, x - 12 * s, y - 6 * s, 6 * s, 6 * s, col);
    rect(c, x + 8 * s, y - 6 * s, 6 * s, 6 * s, col);
  }
  function text(c, str, x, y, size, col, align, weight) {
    c.fillStyle = col; c.font = `${weight || 700} ${size}px "Trebuchet MS", Verdana, sans-serif`;
    c.textAlign = align || 'center'; c.textBaseline = 'middle'; c.fillText(str, x, y);
  }
  return { grad, circle, ring, rect, rrect, tri, poly, line, ellipse, cloud, bird, star, pine, window: window_, lantern, barrel, crate, cat, text };
})();
