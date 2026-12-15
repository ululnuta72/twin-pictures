// scenes.js — the four picture-book scenes and the differences hidden in each.
// A painter draws one panel (590x500). It is called twice: once plain, once with
// the set of active difference ids, and each difference flips exactly one detail
// of the picture — a colour, a missing prop, an extra gull — never the layout.
'use strict';
const SCENES = [
  {
    id: 'harbor', name: 'Harbor Dawn', place: 'the fishing harbour at first light', time: 150,
    diffs: [
      { id: 'sun', x: 470, y: 82, r: 44, what: 'the sun turned pale' },
      { id: 'cloud', x: 128, y: 66, r: 52, what: 'a cloud drifted away' },
      { id: 'gull', x: 318, y: 58, r: 34, what: 'an extra gull joined' },
      { id: 'lighthouse', x: 66, y: 238, r: 42, what: 'the lighthouse stripe changed' },
      { id: 'sail', x: 262, y: 292, r: 52, what: 'the big sail changed colour' },
      { id: 'flag', x: 440, y: 268, r: 36, what: 'the little boat flag changed' },
      { id: 'window', x: 512, y: 352, r: 34, what: 'a harbour window went dark' },
      { id: 'barrel', x: 150, y: 446, r: 40, what: 'a barrel vanished from the dock' },
    ],
    paint(c, D) {
      P.grad(c, 0, 0, 590, 330, [[0, '#7ec8e8'], [0.55, '#bfe6f2'], [1, '#ffe3b3']]);
      // sun with rays
      const sunCol = D('sun') ? '#f4ecd8' : '#ffb84d';
      c.save(); c.translate(470, 82); c.rotate(0.3);
      for (let i = 0; i < 12; i++) { c.rotate(Math.PI / 6); P.tri(c, -6, -52, 6, -52, 0, -70, D('sun') ? 'rgba(244,236,216,.55)' : 'rgba(255,184,77,.6)'); }
      c.restore();
      P.circle(c, 470, 82, 38, sunCol); P.circle(c, 470, 82, 30, D('sun') ? '#faf4e2' : '#ffd27a');
      if (!D('cloud')) P.cloud(c, 128, 66, 1, 'rgba(255,255,255,.95)');
      P.cloud(c, 300, 108, 0.72, 'rgba(255,255,255,.85)');
      P.cloud(c, 548, 150, 0.6, 'rgba(255,255,255,.8)');
      P.bird(c, 210, 86, 1, '#33607c'); P.bird(c, 258, 118, 0.8, '#33607c'); P.bird(c, 392, 140, 0.9, '#33607c');
      if (D('gull')) P.bird(c, 318, 58, 1.05, '#33607c');
      // headland + lighthouse
      P.poly(c, [[0, 330], [0, 286], [70, 262], [150, 300], [196, 330]], '#5d8a6a');
      P.poly(c, [[0, 330], [0, 306], [90, 290], [196, 330]], '#4a7557');
      const stripe = D('lighthouse') ? '#2e7fb8' : '#d94f3d';
      P.poly(c, [[52, 300], [58, 196], [76, 196], [82, 300]], '#f7f2e4');
      P.poly(c, [[55, 268], [79, 268], [81, 292], [53, 292]], stripe);
      P.poly(c, [[57, 222], [77, 222], [78, 242], [56, 242]], stripe);
      P.rect(c, 54, 182, 26, 16, '#33475b'); P.circle(c, 67, 190, 6, '#ffd968');
      P.tri(c, 50, 182, 84, 182, 67, 164, '#33475b');
      P.rect(c, 62, 282, 10, 18, '#33475b');
      // sea
      P.grad(c, 0, 330, 590, 112, [[0, '#3d9db8'], [1, '#1f6f96']]);
      c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2.4; c.lineCap = 'round';
      const waves = [[40, 356, 34], [150, 378, 44], [300, 352, 38], [430, 386, 48], [520, 356, 36], [90, 410, 40], [250, 418, 46], [480, 420, 40], [360, 402, 30], [180, 344, 30]];
      for (const [x, y, w] of waves) { c.beginPath(); c.arc(x, y, w / 2, Math.PI * 1.12, Math.PI * 1.88); c.stroke(); }
      // sun glitter path
      for (let i = 0; i < 7; i++) P.rect(c, 446 + (i % 3) * 14 - i * 2, 340 + i * 13, 34 - i * 2, 4, 'rgba(255,205,110,.65)');
      // big sailboat
      P.line(c, 252, 238, 252, 356, '#5a3d26', 5);
      P.tri(c, 258, 246, 258, 338, 322, 338, D('sail') ? '#7a5fd0' : '#f6f0dd');
      P.tri(c, 246, 258, 246, 338, 196, 338, '#e86a4e');
      P.poly(c, [[188, 356], [330, 356], [308, 386], [210, 386]], '#8a4b2d');
      P.rect(c, 188, 350, 142, 9, '#6e3a20');
      P.circle(c, 232, 368, 7, '#ffd968'); P.circle(c, 262, 368, 7, '#ffd968'); P.circle(c, 292, 368, 7, '#ffd968');
      P.tri(c, 252, 238, 252, 256, 276, 247, '#d94f3d');
      // little fishing boat
      P.line(c, 430, 282, 430, 362, '#5a3d26', 4);
      P.tri(c, 436, 292, 436, 352, 478, 352, '#fdf6e3');
      P.tri(c, 430, 258, 430, 278, 452, 268, D('flag') ? '#2e9e6b' : '#e8b64c');
      P.poly(c, [[392, 362], [492, 362], [472, 388], [410, 388]], '#2e7fb8');
      P.rect(c, 392, 356, 100, 8, '#1f5d87');
      P.circle(c, 442, 374, 9, '#f2c14e'); P.ring(c, 442, 374, 9, '#d94f3d', 3);
      // harbour houses right
      const houses = [[486, 300, 52, 92, '#f2d5a0', '#b8523c'], [532, 318, 50, 74, '#f6e8cf', '#7a4a8c']];
      for (const [x, y, w, h, wall, roof] of houses) {
        P.rect(c, x, y, w, h, wall); P.tri(c, x - 5, y, x + w + 5, y, x + w / 2, y - 30, roof);
        P.rect(c, x + w / 2 - 8, y + h - 30, 16, 30, '#5a3d26');
      }
      P.window(c, 498, 322, 15, 19, true);
      P.window(c, 512, 352, 15, 19, !D('window'));
      P.window(c, 548, 338, 14, 17, true);
      // dock foreground
      P.grad(c, 0, 442, 590, 58, [[0, '#9a6a42'], [1, '#7a5230']]);
      for (let x = 8; x < 590; x += 46) P.line(c, x, 442, x - 12, 500, 'rgba(0,0,0,.22)', 3);
      P.rect(c, 0, 438, 590, 8, '#b07f4f');
      for (const x of [60, 300, 540]) { P.rect(c, x, 420, 12, 30, '#5a3d26'); P.ellipse(c, x + 6, 420, 8, 4, '#7a5230'); }
      P.crate(c, 356, 442, 1.05, '#c98d54'); P.crate(c, 398, 442, 0.9, '#b57a44'); P.crate(c, 372, 406, 0.85, '#d69c60');
      P.barrel(c, 96, 444, 1.05, '#8a5a34');
      if (!D('barrel')) P.barrel(c, 150, 446, 1.15, '#a06a3c');
      P.barrel(c, 508, 446, 1, '#8a5a34');
      // coiled rope + gull on a post
      P.ring(c, 262, 462, 20, '#d9b878', 6); P.ring(c, 262, 462, 11, '#c9a45e', 5);
      P.ellipse(c, 66, 408, 15, 10, '#ffffff'); P.circle(c, 79, 400, 7.5, '#ffffff');
      P.tri(c, 85, 400, 97, 403, 85, 406, '#f2a03d'); P.circle(c, 80, 399, 1.8, '#223');
      P.line(c, 62, 417, 62, 424, '#f2a03d', 2.4); P.line(c, 70, 417, 70, 424, '#f2a03d', 2.4);
      P.poly(c, [[52, 404], [66, 398], [64, 410]], '#c8d6de');
    },
  },
  {
    id: 'market', name: 'Night Market', place: 'the lantern market after dark', time: 165,
    diffs: [
      { id: 'moon', x: 84, y: 74, r: 40, what: 'the moon changed phase' },
      { id: 'star', x: 470, y: 52, r: 32, what: 'a bright star appeared' },
      { id: 'lantern', x: 295, y: 158, r: 40, what: 'the middle lantern changed colour' },
      { id: 'awning', x: 128, y: 280, r: 52, what: 'the left awning lost its stripes' },
      { id: 'sign', x: 462, y: 252, r: 38, what: 'the shop sign symbol changed' },
      { id: 'fruit', x: 210, y: 378, r: 44, what: 'the oranges turned to apples' },
      { id: 'cat', x: 392, y: 452, r: 42, what: 'the cat raised its tail' },
      { id: 'window', x: 540, y: 150, r: 34, what: 'an upstairs window lit up' },
      { id: 'pot', x: 66, y: 452, r: 38, what: 'a clay pot vanished' },
    ],
    paint(c, D) {
      P.grad(c, 0, 0, 590, 500, [[0, '#141b3d'], [0.5, '#26305e'], [1, '#3a2c52']]);
      const stars = [[150, 40], [230, 70], [330, 34], [410, 88], [520, 120], [40, 150], [280, 110], [540, 40], [180, 130], [380, 60]];
      for (const [x, y] of stars) P.star(c, x, y, 4.5, 'rgba(255,244,200,.85)');
      if (D('star')) P.star(c, 470, 52, 13, '#ffe98a');
      // moon
      P.circle(c, 84, 74, 34, '#f7ecc8');
      if (D('moon')) P.circle(c, 104, 62, 30, '#1a2148');
      P.circle(c, 72, 64, 6, 'rgba(210,190,140,.6)'); P.circle(c, 92, 88, 4.5, 'rgba(210,190,140,.6)');
      // rooftops silhouette
      P.poly(c, [[0, 210], [0, 150], [70, 118], [140, 150], [140, 210]], '#1d2547');
      P.poly(c, [[450, 210], [450, 140], [520, 108], [590, 140], [590, 210]], '#1d2547');
      P.window(c, 44, 158, 14, 18, true, '#141b3d'); P.window(c, 92, 166, 14, 18, false, '#141b3d');
      P.window(c, 540, 150, 14, 18, D('window'), '#141b3d'); P.window(c, 492, 162, 14, 18, true, '#141b3d');
      // lantern strings
      const stringCols = ['#e8574a', '#f2a03d', '#e8b64c', '#d94f7a', '#f2762e'];
      for (const [y0, sag] of [[96, 34], [150, 30]]) {
        c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 2.4; c.beginPath();
        c.moveTo(-6, y0); c.quadraticCurveTo(295, y0 + sag * 2, 596, y0 - 8); c.stroke();
        for (let i = 0; i < 7; i++) {
          const t = (i + 0.5) / 7, x = -6 + t * 602;
          const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * (y0 - 8);
          let col = stringCols[(i + (y0 > 120 ? 2 : 0)) % 5];
          if (y0 === 96 && i === 3 && D('lantern')) col = '#3fae8a';
          P.line(c, x, y, x, y + 12, 'rgba(0,0,0,.6)', 2);
          P.lantern(c, x, y + 30, 17, col, true);
        }
      }
      // stalls
      function stall(x, awnA, awnB, striped) {
        P.rect(c, x, 300, 168, 150, '#4a3049');
        P.rect(c, x + 10, 318, 148, 84, '#5d3a4a');
        for (let i = 0; i < 6; i++) {
          const sx = x - 8 + i * 31;
          P.poly(c, [[sx, 262], [sx + 31, 262], [sx + 38, 302], [sx - 7, 302]], striped && i % 2 ? awnB : awnA);
          P.circle(c, sx + 15, 303, 8, striped && i % 2 ? awnB : awnA);
        }
        P.rect(c, x - 4, 396, 176, 16, '#7a4a2d');
        P.line(c, x + 6, 262, x + 6, 450, '#3a2438', 7); P.line(c, x + 162, 262, x + 162, 450, '#3a2438', 7);
      }
      stall(36, '#c94f43', '#f2e3c8', !D('awning'));
      stall(386, '#2e7f8c', '#f2e3c8', true);
      // left stall goods: fruit pyramid
      const fruitCol = D('fruit') ? '#c93b3b' : '#f28c28';
      for (let row = 0; row < 3; row++) for (let i = 0; i < 5 - row; i++)
        P.circle(c, 176 + i * 21 + row * 10, 388 - row * 17, 10.5, fruitCol);
      P.ellipse(c, 216, 348, 9, 4.5, '#3f9e57', -0.5);
      for (let i = 0; i < 4; i++) P.circle(c, 66 + i * 20, 388, 10, '#8bc34a');
      for (let i = 0; i < 3; i++) P.circle(c, 76 + i * 20, 370, 10, '#a5d66a');
      P.lantern(c, 120, 340, 13, '#e8b64c', true);
      // right stall goods: jars + hanging sign
      const jarCols = ['#b8523c', '#2e7fb8', '#e8b64c', '#7a4a8c'];
      jarCols.forEach((col, i) => { P.rrect(c, 404 + i * 36, 356, 26, 40, 8, col); P.rect(c, 410 + i * 36, 348, 14, 9, '#5a3d26'); });
      P.line(c, 462, 214, 462, 232, '#0e1230', 3);
      P.rrect(c, 428, 232, 68, 44, 8, '#f2e3c8'); c.strokeStyle = '#8a5a34'; c.lineWidth = 3; c.beginPath(); c.roundRect(428, 232, 68, 44, 8); c.stroke();
      if (D('sign')) P.star(c, 462, 254, 15, '#c94f43');
      else { P.circle(c, 462, 254, 13, '#e8b64c'); P.ring(c, 462, 254, 13, '#c9862e', 3); P.circle(c, 462, 254, 5, '#c9862e'); }
      // centre walkway, people silhouettes, cat
      P.grad(c, 0, 450, 590, 50, [[0, '#2c2344'], [1, '#1c1730']]);
      for (let x = 20; x < 590; x += 58) P.ellipse(c, x, 474, 24, 6, 'rgba(255,255,255,.06)');
      function person(x, y, s, col, hat) {
        P.circle(c, x, y - 62 * s, 11 * s, '#e8b48c');
        if (hat) { P.ellipse(c, x, y - 70 * s, 17 * s, 5 * s, hat); P.rrect(c, x - 10 * s, y - 82 * s, 20 * s, 13 * s, 5 * s, hat); }
        P.poly(c, [[x - 13 * s, y], [x - 9 * s, y - 52 * s], [x + 9 * s, y - 52 * s], [x + 13 * s, y]], col);
        P.line(c, x - 9 * s, y - 46 * s, x - 20 * s, y - 22 * s, col, 7 * s);
        P.line(c, x + 9 * s, y - 46 * s, x + 19 * s, y - 26 * s, col, 7 * s);
      }
      person(262, 452, 1, '#7a4a8c', '#e8b64c');
      person(322, 458, 0.92, '#2e7f8c', null);
      P.lantern(c, 238, 416, 11, '#e8574a', true);
      P.cat(c, 392, 466, 1.05, '#191426', D('cat'));
      if (!D('pot')) { P.poly(c, [[48, 470], [54, 438], [80, 438], [86, 470]], '#b8523c'); P.rect(c, 52, 430, 30, 9, '#8a3d2b'); P.ellipse(c, 67, 430, 15, 4, '#5a2c1e'); }
      P.poly(c, [[500, 472], [506, 444], [530, 444], [536, 472]], '#2e7f8c'); P.rect(c, 504, 437, 28, 8, '#1f5d66');
      P.crate(c, 540, 468, 0.9, '#6e4a30');
    },
  },
];
SCENES.push(
  {
    id: 'alpine', name: 'Alpine Village', place: 'the snowy village under the peaks', time: 180,
    diffs: [
      { id: 'star', x: 486, y: 196, r: 34, what: 'the pine-top star appeared' },
      { id: 'smoke', x: 150, y: 196, r: 40, what: 'a smoke puff went missing' },
      { id: 'window', x: 118, y: 343, r: 34, what: 'a cabin window went dark' },
      { id: 'snowman', x: 330, y: 332, r: 46, what: 'the snowman changed hats' },
      { id: 'sled', x: 452, y: 440, r: 46, what: 'the sled changed colour' },
      { id: 'deer', x: 84, y: 448, r: 44, what: 'the deer lost an antler' },
      { id: 'lights', x: 252, y: 318, r: 44, what: 'the string lights changed colour' },
      { id: 'bird', x: 210, y: 92, r: 32, what: 'a bird crossed the peaks' },
      { id: 'door', x: 512, y: 372, r: 36, what: 'the red door turned green' },
      { id: 'scarf', x: 330, y: 392, r: 36, what: "the snowman's scarf changed" },
    ],
    paint(c, D) {
      P.grad(c, 0, 0, 590, 500, [[0, '#a8d4ee'], [0.45, '#d8ecf6'], [1, '#ffffff']]);
      P.circle(c, 66, 62, 27, '#fff3c4'); P.ring(c, 66, 62, 34, 'rgba(255,230,160,.7)', 6);
      P.cloud(c, 400, 58, 0.8, 'rgba(255,255,255,.95)'); P.cloud(c, 150, 110, 0.6, 'rgba(255,255,255,.9)');
      if (D('bird')) P.bird(c, 210, 92, 1.1, '#4a6a84');
      P.bird(c, 300, 70, 0.85, '#4a6a84');
      // peaks
      const peak = (x, w, h, col) => {
        P.poly(c, [[x - w / 2, 300], [x, 300 - h], [x + w / 2, 300]], col);
        P.poly(c, [[x - w * 0.16, 300 - h * 0.68], [x, 300 - h], [x + w * 0.16, 300 - h * 0.68], [x + w * 0.06, 300 - h * 0.76], [x, 300 - h * 0.66], [x - w * 0.07, 300 - h * 0.77]], '#ffffff');
      };
      peak(120, 300, 190, '#7d9db8'); peak(330, 340, 230, '#8fb0c8'); peak(520, 280, 175, '#7d9db8');
      P.grad(c, 0, 296, 590, 204, [[0, '#eef6fb'], [1, '#ffffff']]);
      // pines back row
      P.pine(c, 36, 356, 0.95, '#2c5f46', '#38755a', true);
      P.pine(c, 556, 360, 1, '#2c5f46', '#38755a', true);
      P.pine(c, 486, 330, 1.25, '#26543e', '#326e50', true);
      if (D('star')) P.star(c, 486, 196, 15, '#f2c14e');
      P.pine(c, 218, 348, 0.8, '#2c5f46', '#38755a', true);
      // big cabin left
      P.rect(c, 78, 316, 128, 92, '#8a5a34');
      for (let y = 328; y < 408; y += 14) P.line(c, 78, y, 206, y, 'rgba(0,0,0,.18)', 2.4);
      P.poly(c, [[62, 318], [142, 262], [222, 318]], '#6e4426');
      P.poly(c, [[62, 318], [142, 262], [222, 318], [206, 318], [142, 276], [78, 318]], '#ffffff');
      P.rect(c, 132, 246, 20, 30, '#7a7a7a'); P.rect(c, 130, 242, 24, 8, '#ffffff');
      const puffs = D('smoke') ? [[150, 222, 11], [166, 202, 14]] : [[150, 222, 11], [166, 202, 14], [150, 182, 10]];
      for (const [x, y, r] of puffs) P.circle(c, x, y, r, 'rgba(255,255,255,.92)');
      P.window(c, 96, 332, 20, 24, !D('window'));
      P.window(c, 160, 332, 20, 24, true);
      P.rrect(c, 128, 362, 28, 46, 12, '#5a3d26'); P.circle(c, 148, 386, 3, '#f2c14e');
      P.ring(c, 142, 344, 11, '#2c7a46', 6); P.circle(c, 142, 334, 4, '#d94f3d');
      // small cabin right
      P.rect(c, 462, 340, 104, 74, '#9a6a42');
      for (let y = 352; y < 414; y += 13) P.line(c, 462, y, 566, y, 'rgba(0,0,0,.18)', 2.2);
      P.poly(c, [[450, 342], [514, 296], [578, 342]], '#7a4a2d');
      P.poly(c, [[450, 342], [514, 296], [578, 342], [564, 342], [514, 308], [464, 342]], '#ffffff');
      P.window(c, 476, 356, 17, 20, true);
      P.rrect(c, 512, 356, 26, 58, 10, D('door') ? '#2e7d4f' : '#c0392b'); P.circle(c, 530, 388, 3, '#ffd968');
      // string lights between cabins
      c.strokeStyle = 'rgba(60,50,40,.7)'; c.lineWidth = 2.2; c.beginPath();
      c.moveTo(206, 300); c.quadraticCurveTo(330, 348, 462, 322); c.stroke();
      const bulbCols = D('lights') ? ['#3fae8a', '#2e7fb8', '#7a5fd0'] : ['#e8574a', '#f2c14e', '#e86a9e'];
      for (let i = 0; i < 9; i++) {
        const t = (i + 0.5) / 9;
        const x = (1 - t) * (1 - t) * 206 + 2 * (1 - t) * t * 330 + t * t * 462;
        const y = (1 - t) * (1 - t) * 300 + 2 * (1 - t) * t * 348 + t * t * 322;
        P.circle(c, x, y + 8, 6.5, bulbCols[i % 3]);
        P.circle(c, x, y + 8, 11, 'rgba(255,220,140,.25)');
      }
      // snowman
      P.circle(c, 330, 440, 34, '#ffffff'); P.circle(c, 330, 392, 25, '#ffffff'); P.circle(c, 330, 356, 18, '#ffffff');
      P.ring(c, 330, 440, 34, 'rgba(160,190,215,.6)', 2); P.ring(c, 330, 392, 25, 'rgba(160,190,215,.6)', 2);
      P.circle(c, 330, 402, 3.4, '#33475b'); P.circle(c, 330, 420, 3.4, '#33475b');
      P.circle(c, 324, 352, 2.6, '#223'); P.circle(c, 337, 352, 2.6, '#223');
      P.tri(c, 330, 356, 352, 361, 330, 363, '#f2762e');
      P.arc ? null : null;
      c.strokeStyle = '#223'; c.lineWidth = 2; c.beginPath(); c.arc(330, 360, 8, 0.25, Math.PI - 0.9); c.stroke();
      const hatCol = D('snowman') ? '#2e7fb8' : '#c0392b';
      P.ellipse(c, 330, 342, 21, 5.5, hatCol); P.rrect(c, 317, 316, 26, 28, 6, hatCol);
      P.rect(c, 317, 336, 26, 7, '#f2e3c8');
      const scarfCol = D('scarf') ? '#7a4a8c' : '#2e9e6b';
      P.rrect(c, 308, 372, 44, 11, 5, scarfCol); P.rrect(c, 340, 380, 12, 30, 5, scarfCol);
      P.line(c, 308, 398, 272, 372, '#7a5230', 5); P.line(c, 272, 372, 260, 358, '#7a5230', 4);
      P.line(c, 352, 398, 386, 376, '#7a5230', 5); P.line(c, 386, 376, 398, 364, '#7a5230', 4);
      // sled
      const sledCol = D('sled') ? '#2e7fb8' : '#c0392b';
      P.rrect(c, 404, 428, 96, 13, 6, sledCol);
      for (let i = 0; i < 4; i++) P.rect(c, 414 + i * 22, 414, 9, 16, sledCol);
      P.line(c, 404, 452, 508, 452, '#8a5a34', 5);
      c.strokeStyle = '#8a5a34'; c.lineWidth = 5; c.beginPath(); c.arc(508, 444, 9, -0.4, Math.PI * 0.9); c.stroke();
      P.line(c, 420, 441, 420, 452, '#8a5a34', 5); P.line(c, 486, 441, 486, 452, '#8a5a34', 5);
      P.rrect(c, 436, 398, 34, 20, 6, '#e8b64c'); P.line(c, 453, 398, 453, 418, '#c0392b', 4); P.line(c, 436, 408, 470, 408, '#c0392b', 4);
      // deer
      P.ellipse(c, 84, 442, 34, 20, '#a97a4e');
      P.line(c, 108, 430, 124, 404, '#a97a4e', 13);
      P.ellipse(c, 132, 400, 15, 10, '#b98a5a', 0.4);
      P.circle(c, 145, 404, 4, '#5a3d26'); P.circle(c, 128, 397, 2.6, '#223');
      P.tri(c, 118, 392, 108, 380, 124, 386, '#a97a4e');
      c.strokeStyle = '#7a5230'; c.lineWidth = 3.4; c.lineCap = 'round';
      c.beginPath(); c.moveTo(122, 390); c.lineTo(112, 364); c.moveTo(117, 378); c.lineTo(104, 372); c.moveTo(114, 370); c.lineTo(106, 356); c.stroke();
      if (!D('deer')) { c.beginPath(); c.moveTo(132, 388); c.lineTo(130, 360); c.moveTo(131, 376); c.lineTo(142, 366); c.moveTo(130, 366); c.lineTo(140, 354); c.stroke(); }
      for (const [x, y] of [[62, 456], [76, 458], [98, 458], [110, 454]]) P.line(c, x, y, x - 2, 484, '#8a6238', 6);
      P.circle(c, 52, 432, 8, '#f2e3c8');
      // snow sparkles + path
      for (const [x, y] of [[180, 452], [250, 474], [400, 482], [540, 462], [140, 484], [310, 486]]) P.star(c, x, y, 5, 'rgba(170,205,235,.9)');
      P.ellipse(c, 330, 486, 120, 12, 'rgba(200,225,245,.55)');
    },
  },
  {
    id: 'oasis', name: 'Desert Oasis', place: 'the oasis at golden hour', time: 195,
    diffs: [
      { id: 'birds', x: 120, y: 84, r: 36, what: 'a bird left the flock' },
      { id: 'coconuts', x: 460, y: 188, r: 40, what: 'the palm lost its coconuts' },
      { id: 'saddle', x: 197, y: 323, r: 44, what: "the camel's saddle changed" },
      { id: 'tent', x: 420, y: 352, r: 52, what: 'the tent stripes changed' },
      { id: 'flower', x: 84, y: 378, r: 38, what: 'the cactus flower bloomed' },
      { id: 'pot', x: 371, y: 460, r: 38, what: 'a water pot appeared' },
      { id: 'reflection', x: 210, y: 452, r: 44, what: 'the sun reflection vanished' },
      { id: 'lantern', x: 520, y: 414, r: 36, what: 'the lantern went out' },
      { id: 'rug', x: 420, y: 475, r: 44, what: 'the rug pattern changed' },
      { id: 'sun', x: 300, y: 118, r: 46, what: 'the sun sank lower' },
    ],
    paint(c, D) {
      P.grad(c, 0, 0, 590, 330, [[0, '#f7b267'], [0.6, '#f4845f'], [1, '#e86a6a']]);
      const sunY = D('sun') ? 142 : 118;
      P.circle(c, 300, sunY, 52, 'rgba(255,220,150,.45)');
      P.circle(c, 300, sunY, 40, '#ffe3a3');
      P.cloud(c, 110, 150, 0.7, 'rgba(255,214,180,.85)'); P.cloud(c, 500, 96, 0.65, 'rgba(255,214,180,.8)');
      P.bird(c, 84, 70, 1, '#7a3b2e'); P.bird(c, 156, 100, 0.85, '#7a3b2e');
      if (!D('birds')) P.bird(c, 120, 84, 0.95, '#7a3b2e');
      // dunes
      P.poly(c, [[0, 330], [0, 268], [150, 300], [300, 272], [460, 306], [590, 282], [590, 330]], '#e8a15c');
      P.poly(c, [[0, 500], [0, 356], [180, 322], [380, 356], [590, 330], [590, 500]], '#f0b26a');
      P.poly(c, [[0, 500], [0, 430], [240, 396], [590, 436], [590, 500]], '#f7c47e');
      c.strokeStyle = 'rgba(190,120,60,.5)'; c.lineWidth = 2.4;
      for (const [x, y, w] of [[60, 470, 70], [470, 478, 80], [180, 356, 60], [500, 366, 56]]) {
        c.beginPath(); c.arc(x, y, w / 2, Math.PI * 1.1, Math.PI * 1.7); c.stroke();
      }
      // palms
      function palm(x, y, s, lean, nuts) {
        c.strokeStyle = '#8a5a34'; c.lineWidth = 11 * s; c.lineCap = 'round'; c.beginPath();
        c.moveTo(x, y); c.quadraticCurveTo(x + lean * 0.4, y - 90 * s, x + lean, y - 168 * s); c.stroke();
        c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 3;
        for (let i = 1; i < 6; i++) { const t = i / 6; P.line(c, x + lean * t * t - 6, y - 168 * s * t, x + lean * t * t + 6, y - 168 * s * t - 4, 'rgba(0,0,0,.18)', 2.4); }
        const tx = x + lean, ty = y - 168 * s;
        for (let i = 0; i < 7; i++) {
          const a = Math.PI * (0.08 + i * 0.145);
          c.strokeStyle = i % 2 ? '#2e8b57' : '#37a468'; c.lineWidth = 7 * s; c.beginPath();
          c.moveTo(tx, ty);
          c.quadraticCurveTo(tx + Math.cos(a) * 52 * s, ty - Math.sin(a) * 52 * s - 14 * s, tx + Math.cos(a) * 84 * s, ty - Math.sin(a) * 40 * s + 26 * s);
          c.stroke();
        }
        if (nuts) for (const [dx, dy] of [[-11, 10], [10, 12], [0, 20]]) P.circle(c, tx + dx * s, ty + dy * s, 8.5 * s, '#6e4a26');
      }
      palm(486, 352, 1.05, -26, !D('coconuts'));
      palm(52, 366, 0.9, 30, true);
      palm(548, 380, 0.72, -18, true);
      // tent
      const tentA = D('tent') ? '#2e7f8c' : '#c94f43';
      P.poly(c, [[356, 408], [420, 292], [484, 408]], '#f2e3c8');
      P.poly(c, [[388, 408], [420, 292], [452, 408]], tentA);
      P.poly(c, [[356, 408], [388, 408], [420, 292]], 'rgba(0,0,0,.07)');
      P.tri(c, 404, 408, 420, 348, 436, 408, '#4a2c20');
      P.line(c, 420, 292, 420, 268, '#7a4a2d', 4);
      P.tri(c, 420, 268, 420, 284, 444, 276, '#e8b64c');
      P.line(c, 362, 402, 336, 428, '#a97a4e', 2.6); P.line(c, 478, 402, 504, 428, '#a97a4e', 2.6);
      // rug in front of tent
      P.poly(c, [[372, 462], [468, 462], [484, 488], [356, 488]], D('rug') ? '#2e7f8c' : '#a03d5c');
      P.poly(c, [[392, 468], [448, 468], [456, 482], [384, 482]], '#f2e3c8');
      if (D('rug')) { P.star(c, 420, 475, 9, '#e8b64c'); }
      else { P.circle(c, 420, 475, 8, '#e8b64c'); P.ring(c, 420, 475, 8, '#c9862e', 2.4); }
      // camel resting
      P.ellipse(c, 196, 366, 62, 34, '#d9a05b');
      P.circle(c, 176, 330, 24, '#d9a05b'); P.circle(c, 222, 332, 21, '#cf9450');
      c.strokeStyle = '#d9a05b'; c.lineWidth = 19; c.lineCap = 'round'; c.beginPath();
      c.moveTo(248, 356); c.quadraticCurveTo(282, 330, 278, 292); c.stroke();
      P.ellipse(c, 286, 284, 19, 12, '#e0aa66', 0.35);
      P.circle(c, 302, 290, 5, '#8a5a34'); P.circle(c, 282, 280, 3, '#33241a');
      P.tri(c, 268, 272, 262, 256, 276, 264, '#cf9450');
      P.rrect(c, 168, 306, 58, 34, 9, D('saddle') ? '#2e7d4f' : '#7a4a8c');
      P.rect(c, 168, 322, 58, 7, '#f2c14e');
      for (let i = 0; i < 5; i++) P.line(c, 174 + i * 12, 340, 174 + i * 12, 352, '#f2c14e', 3);
      P.ellipse(c, 152, 398, 30, 11, '#cf9450'); P.ellipse(c, 238, 398, 30, 11, '#cf9450');
      P.line(c, 138, 372, 116, 398, '#cf9450', 7);
      P.circle(c, 112, 402, 6, '#8a5a34');
      // pond
      P.ellipse(c, 196, 458, 118, 30, '#3d9db8');
      P.ellipse(c, 196, 454, 104, 24, '#55b6cc');
      if (!D('reflection')) for (let i = 0; i < 4; i++) P.rect(c, 176 + (i % 2) * 18, 440 + i * 9, 44 - i * 6, 4.5, 'rgba(255,227,163,.85)');
      c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 2.2;
      for (const [x, y, w] of [[120, 452, 34], [262, 466, 40], [168, 472, 30]]) { c.beginPath(); c.arc(x, y, w / 2, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }
      // grass tufts around pond
      for (const x of [84, 104, 292, 312]) {
        for (let i = -1; i <= 1; i++) P.line(c, x, 452, x + i * 9, 424 + Math.abs(i) * 6, '#37a468', 4);
      }
      // cactus with flower
      P.rrect(c, 72, 372, 24, 76, 12, '#2e8b57');
      P.rrect(c, 48, 392, 16, 34, 8, '#2e8b57'); P.rrect(c, 48, 392, 30, 14, 7, '#2e8b57');
      P.rrect(c, 104, 384, 16, 38, 8, '#37a468'); P.rrect(c, 92, 408, 28, 14, 7, '#37a468');
      for (const [x, y] of [[80, 392], [88, 416], [78, 436], [112, 398]]) P.circle(c, x, y, 2, 'rgba(255,255,255,.7)');
      if (D('flower')) {
        for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; P.ellipse(c, 84 + Math.cos(a) * 10, 366 + Math.sin(a) * 10, 8, 5, '#e86a9e', a); }
        P.circle(c, 84, 366, 6, '#ffd968');
      } else P.circle(c, 84, 368, 6, '#2e8b57');
      // pots + lantern
      P.poly(c, [[316, 472], [322, 442], [348, 442], [354, 472]], '#b8523c');
      P.rect(c, 320, 435, 30, 8, '#8a3d2b');
      if (D('pot')) { P.poly(c, [[356, 474], [361, 450], [381, 450], [386, 474]], '#2e7f8c'); P.rect(c, 359, 444, 24, 7, '#1f5d66'); }
      P.line(c, 520, 382, 520, 404, '#5a3d26', 4);
      P.lantern(c, 520, 420, 15, D('lantern') ? '#8a8a92' : '#f2a03d', !D('lantern'));
      P.rect(c, 512, 448, 16, 26, '#7a4a2d');
    },
  },
);
