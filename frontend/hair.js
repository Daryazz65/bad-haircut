(() => {
  const guides = [
    [506, 105, 304, 70, 223, 318, 237, 752, 67],
    [545, 108, 749, 75, 803, 321, 785, 744, 67],
    [467, 111, 314, 54, 194, 278, 235, 567, 70],
    [460, 110, 301, 87, 206, 300, 235, 524, 70],
    [460, 111, 304, 106, 220, 326, 239, 470, 68],
    [465, 113, 322, 108, 244, 283, 257, 423, 66],
    [468, 112, 337, 109, 253, 269, 276, 387, 71],
    [470, 113, 357, 127, 296, 260, 302, 354, 75],
    [471, 114, 391, 133, 345, 251, 328, 326, 63],
    [473, 115, 412, 153, 371, 241, 356, 280, 46],
    [475, 116, 443, 166, 414, 214, 395, 253, 37],
    [488, 106, 647, 51, 786, 265, 787, 567, 72],
    [483, 107, 656, 75, 790, 288, 785, 520, 77],
    [478, 108, 638, 100, 782, 289, 777, 477, 78],
    [477, 108, 630, 114, 763, 298, 755, 431, 82],
    [475, 111, 604, 124, 735, 282, 733, 398, 84],
    [475, 112, 578, 126, 691, 255, 702, 364, 80],
    [475, 113, 558, 133, 652, 256, 664, 337, 68],
    [475, 113, 541, 144, 606, 269, 627, 327, 56],
    [477, 115, 514, 156, 564, 268, 577, 321, 45],
    [476, 116, 496, 158, 522, 247, 535, 299, 36],
    [475, 117, 480, 164, 501, 230, 502, 256, 21]
  ];
  const shades = [
    ['Шатен', '#493326', 23, 24, 21],
    ['Эспрессо', '#262325', 285, 6, 14],
    ['Медь', '#9c5535', 17, 44, 34],
    ['Мёд', '#b49060', 37, 39, 43],
    ['Вино', '#803c4f', 342, 34, 30],
    ['Сланец', '#536261', 175, 13, 30]
  ];
  const original = () => guides.map(() => [1, 0, 0, 0, 0]);
  const fit = (n, low, high) => Math.min(high, Math.max(low, n));
  const clone = (locks) => locks.map((lock) => lock.slice());
  const random = (seed) => ((Math.sin(seed * 127.1 + 31.7) * 43758.5453) % 1 + 1) % 1;
  const styles = [
    {name:'Длинные шторы', locks:guides.map((_, i) => [i < 9 || i > 18 ? 1.53 : 1.42, i <= 10 ? -.18 : .23, .08, .08, 0])},
    {name:'Длинные локоны', locks:guides.map((_, i) => [i < 2 ? 1.57 : 1.48 - (i % 3) * .075, i < 11 ? -.3 : .31, .87 + (i % 4) * .12, .13, 2])},
    {name:'Шэг', locks:guides.map((_, i) => [i < 2 ? 1.38 : .92 + (i % 4) * .11, i < 11 ? -.43 : .41, .18 + (i % 5) * .11, .38, 0])},
    {name:'Косой пробор', locks:guides.map((_, i) => [i < 2 ? .65 : i <= 10 ? .48 : .95 - (i % 3) * .06, i < 11 ? .37 : .87, .04, .36, 1])},
    {name:'Андеркат', locks:guides.map((_, i) => [i <= 6 || (i >= 11 && i <= 14) ? .135 : i < 11 ? .26 : .74 + (i % 3) * .06, .82, .05, i < 11 ? .24 : .69, 1])},
    {name:'Рваный кроп', locks:guides.map((_, i) => [i < 6 || (i >= 11 && i < 15) ? .20 : .39 + (i % 5) * .038, (i % 4 - 1.5) * .31, .12 + (i % 3) * .09, .27, 0])},
    {name:'Под машинку', locks:guides.map((_, i) => [i < 6 || (i >= 11 && i < 15) ? .10 : .19, 0, 0, .04, 1])}
  ];

  function clientShape(context) {
    context.beginPath();
    context.moveTo(0, 1060);
    context.bezierCurveTo(84, 982, 217, 909, 305, 868);
    context.bezierCurveTo(320, 843, 322, 799, 311, 756);
    context.bezierCurveTo(285, 717, 276, 656, 270, 608);
    context.bezierCurveTo(234, 623, 208, 576, 219, 436);
    context.bezierCurveTo(222, 421, 230, 416, 245, 427);
    context.bezierCurveTo(225, 260, 285, 145, 409, 102);
    context.bezierCurveTo(484, 70, 549, 75, 613, 99);
    context.bezierCurveTo(732, 146, 791, 272, 769, 440);
    context.bezierCurveTo(785, 416, 799, 407, 805, 430);
    context.bezierCurveTo(821, 498, 794, 604, 755, 604);
    context.bezierCurveTo(747, 668, 732, 709, 714, 745);
    context.bezierCurveTo(710, 797, 713, 833, 732, 867);
    context.bezierCurveTo(838, 906, 949, 971, 1024, 1050);
    context.lineTo(1024, 1536);
    context.lineTo(0, 1536);
    context.closePath();
  }

function point(g, lock, time, motion = still) {
    const [, tilt, curl, lift] = lock;
    const t = Math.min(time, 1);
    const a = 1 - t;
    const extra = Math.max(0, time - 1);
    const weight = time ** 1.65;
    const curlWeight = curl * time ** 1.36 * fit((time - .13) / .52, 0, 1);
    const phase = time * 18.5 + g[6] * .012;
    const tangentX = fit(2.4 * (g[6] - g[4]), -140, 140);
    const tangentY = fit(2.3 * (g[7] - g[5]), 110, 560);
    return [
      a ** 3 * g[0] + 3 * a * a * t * g[2] + 3 * a * t * t * g[4] + t ** 3 * g[6]
        + extra * tangentX * (1 - extra * .7) + (tilt * 74 + motion.x) * weight
        + Math.sin(phase) * 35 * curlWeight,
      a ** 3 * g[1] + 3 * a * a * t * g[3] + 3 * a * t * t * g[5] + t ** 3 * g[7]
        + extra * tangentY + 68 * extra * extra - lift * 94 * Math.sin(t * 1.48)
        + (motion.y + motion.wet * 14) * weight + Math.cos(phase) * 12 * curlWeight
    ];
  }

  function tone(index, delta, saturation = 0) {
    const [,,hue,sat,light] = shades[index];
    return 'hsl(' + hue + ',' + fit(sat + saturation, 0, 100) + '%,' + fit(light + delta, 5, 85) + '%)';
  }

  function cap(context, locks) {
    const lengths = locks.map(lock => Math.min(lock[0], 1));
    const volume = lengths.reduce((sum, length) => sum + length, 0) / lengths.length;
    const left = lengths.slice(2, 11).reduce((a, b) => a + b) / 9;
    const right = lengths.slice(11).reduce((a, b) => a + b) / 11;
    const sideLeft = 267 + left * 126;
    const sideRight = 274 + right * 136;
    const outerHeight = 94 - volume * 62;
    const fringe = (1 - fit((volume - .14) / .56, 0, 1)) * 74;
    const zones = [2,3,4,5,6,7,8,9,10,21,20,19,18,17,16,15,14,13,12,11];
    const colorAt = (fraction) => locks[zones[Math.round(fit(fraction, 0, 1) * (zones.length - 1))]][4];
    const roots = context.createLinearGradient(235, 0, 788, 0);
    zones.forEach((index, i) => roots.addColorStop(i / (zones.length - 1), tone(locks[index][4], -5)));

    context.save();
    context.globalAlpha = fit((volume - .042) * 3.5, 0, 1);
    context.fillStyle = roots;
    context.beginPath();
    context.moveTo(244, sideLeft);
    context.bezierCurveTo(219 - left * 14, 221, 280, outerHeight + 21, 457, outerHeight + 10);
    context.bezierCurveTo(630, outerHeight - 39, 815 + right * 3, 184, 769, sideRight);
    context.bezierCurveTo(755, sideRight - 81, 678, 252 - right * 24, 605, 208 + fringe * .3);
    context.bezierCurveTo(550, 170 + fringe * .6, 506, 146 + fringe, 474, 125 + fringe);
    context.bezierCurveTo(422, 169 + fringe * .7, 382, 243 + fringe * .25, 330, 267);
    context.bezierCurveTo(290, sideLeft - 100, 262, sideLeft - 50, 244, sideLeft);
    context.fill();
    context.clip();

    const glow = context.createRadialGradient(372, 96, 20, 414, 168, 300);
    glow.addColorStop(0, '#f4d0a553');
    glow.addColorStop(.4, '#a98b781d');
    glow.addColorStop(.75, '#3c241400');
    glow.addColorStop(1, '#120b0966');
    context.fillStyle = glow;
    context.fillRect(200, 15, 650, 453);
    for (let i = 0; i < 162; i++) {
      const direction = i < 75 ? -1 : 1;
      const fan = (i % 75) / 75;
      const jitter = noise[i + 29];
      const rootX = 473 + (fan - .53) * 116;
      const farX = 473 + direction * (218 + fan * 91);
      const pigment = colorAt((rootX * .3 + farX * .7 - 235) / 553);
      context.globalAlpha = volume * (.12 + jitter * .29);
      context.strokeStyle = tone(pigment, jitter > .23 ? 16 + jitter * 18 : -10);
      context.lineWidth = .58 + jitter * 1.5;
      context.beginPath();
      context.moveTo(rootX, outerHeight + fan * 81);
      context.bezierCurveTo(473 + direction * (84 + fan * 73), outerHeight - 31 + fan * 111,
        473 + direction * (177 + fan * 89), 120 + fan * 117, farX, 319 + fan * 115);
      context.stroke();
    }
    context.restore();
  }

  function ribbon(context, g, lock, index, motion) {
    const [length,,curl,lift,color] = lock;
    const opacity = fit((length - .121) / .13, 0, 1);
    if (opacity === 0) return;
    const wet = motion.wet;
    const end = point(g, lock, length, motion);
    const root = point(g, lock, 0, motion);
    const gloss = context.createLinearGradient(root[0], root[1], end[0], end[1]);
    const shine = (index < 11 ? 16 : 12) + lift * 3;
    gloss.addColorStop(0, tone(color, -8));
    gloss.addColorStop(.24, tone(color, shine - wet * 5));
    gloss.addColorStop(.46, tone(color, 6 - wet * 8));
    gloss.addColorStop(.74, tone(color, -1 - wet * 9));
    gloss.addColorStop(1, tone(color, -8 - wet * 8));

    const steps = curl > .25 ? 33 : 22;
    const width = g[8] * fit(length * 1.6, .18, 1.14) * (1.17 - wet * .22 - lift * .14);
    const center = Array.from({length:steps + 1}, (_, i) => point(g, lock, length * i / steps, motion));
    const positions = center.map(([x, y], i) => {
      const before = center[Math.max(0, i - 1)];
      const after = center[Math.min(steps, i + 1)];
      const dx = after[0] - before[0];
      const dy = after[1] - before[1];
      const magnitude = Math.hypot(dx, dy) || 1;
      const p = i / steps;
      const taper = Math.sin(Math.PI * p) ** .83 * (1.14 - p * .22);
      return [x, y, -dy / magnitude * width * taper, dx / magnitude * width * taper];
    });

    const perimeter = positions.map(([x,y,nx,ny]) => [x - nx,y - ny]);
    for (let i = steps - 1; i > 0; i--) {
      const [x,y,nx,ny] = positions[i];
      perimeter.push([x + nx,y + ny]);
    }
    const last = perimeter.at(-1);
    context.globalAlpha = opacity;
    context.fillStyle = gloss;
    context.beginPath();
    context.moveTo((root[0] + last[0]) / 2, (root[1] + last[1]) / 2);
    perimeter.forEach(([x,y], i) => {
      const next = perimeter[(i + 1) % perimeter.length];
      context.quadraticCurveTo(x,y,(x + next[0]) / 2,(y + next[1]) / 2);
    });
    context.closePath();
    context.fill();

    const count = index < 2 ? 18 : 32;
    for (let strand = 0; strand < count; strand++) {
      const seed = index * 36 + strand;
      const variation = noise[seed + 12];
      const offset = (strand / (count - 1) * 2 - 1) * (.93 + noise[seed] * .19);
      const from = 1 + (noise[seed + 2] * 5 | 0);
      const to = steps - (noise[seed + 4] * 5 | 0);
      const wobble = (noise[seed + 7] - .5) * .19;
      context.strokeStyle = tone(color, variation > .32 ? 16 + variation * 13 - wet * 4 : -15);
      context.globalAlpha = (.095 + variation * .31) * opacity;
      context.lineWidth = .52 + noise[seed + 3] * 1.24;
      context.beginPath();
      let previousX;
      let previousY;
      for (let i = from; i <= to; i++) {
        const [x,y,nx,ny] = positions[i];
        const o = offset + wobble * (i / steps - .2);
        const px = x + nx * o;
        const py = y + ny * o;
        if (i === from) context.moveTo(px,py);
        else context.quadraticCurveTo(previousX,previousY,(previousX + px) / 2,(previousY + py) / 2);
        previousX = px;
        previousY = py;
      }
      context.stroke();
    }

    // Loose fibers separate from the packed hair at the sides and at the ends.
    if (length > .47) {
      for (let i = 0; i < 5; i++) {
        const seed = index * 31 + i;
        const sign = i % 2 ? 1 : -1;
        const start = center[Math.round(steps * (.52 + i * .028))];
        const [x,y,nx,ny] = positions[Math.round(steps * (.74 + (i % 2) * .04))];
        const tip = point(g, lock, length * (1.008 + noise[seed] * .075), motion);
        context.globalAlpha = (.22 + noise[seed + 2] * .29) * (1 - wet * .57);
        context.strokeStyle = tone(color, 2 + noise[seed + 4] * 16);
        context.lineWidth = .65 + noise[seed + 1] * .75;
        context.beginPath();
        context.moveTo(...start);
        context.quadraticCurveTo(x + nx * sign * 2.15, y + ny * sign * 2.15, tip[0] + sign * i * 2.7, tip[1]);
        context.stroke();
      }
    }
    context.globalAlpha = 1;
  }

  const still = {x:0,y:0,vx:0,vy:0,wet:0};
  const noise = Array.from({length:824}, (_, i) => random(i));
  const motionState = () => guides.map(() => ({...still}));

  function simulate(states, locks, elapsed) {
    const steps = Math.max(1, Math.ceil(elapsed / .008));
    const dt = elapsed / steps;
    let active = false;
    states.forEach((state, index) => {
      const length = locks[index][0];
      const spring = 32 + 28 / Math.max(.22, length);
      const damping = 8.6 + state.wet * 5;
      for (let step = 0; step < steps; step++) {
        state.vx -= (spring * state.x + damping * state.vx) * dt;
        state.vy -= (spring * state.y + damping * state.vy) * dt;
        state.x += state.vx * dt;
        state.y += state.vy * dt;
      }
      state.wet = Math.max(0, state.wet - elapsed * .32);
      active ||= Math.abs(state.x) + Math.abs(state.y) + (Math.abs(state.vx) + Math.abs(state.vy)) * .055 > .55 || state.wet > 0;
    });
    return active;
  }

  function draw(context, portrait, locks, motion) {
    ribbon(context, guides[0], locks[0], 0, motion[0]);
    ribbon(context, guides[1], locks[1], 1, motion[1]);
    context.save();
    clientShape(context);
    context.clip();
    context.drawImage(portrait, 0, 0, 1024, 1536);
    context.restore();
    cap(context, locks);
    for (let i = 2; i < guides.length; i++) ribbon(context, guides[i], locks[i], i, motion[i]);
  }

  function nearby(locks, motion, x, y, rootCheck) {
    return guides.map((g, index) => {
      const lock = locks[index];
      const reach = rootCheck ? Math.max(.75, lock[0]) : Math.max(.20, lock[0]);
      const samples = [.19, .34, .49, .63, .76, .88, 1];
      const distance = Math.min(...samples.map((sample) => {
        const [px, py] = point(g, lock, reach * sample, motion[index]);
        return Math.hypot(x - px, y - py);
      }));
      return { index, distance };
    }).filter(({ distance }) => distance < 91).sort((a,b) => a.distance - b.distance).slice(0, 4);
  }

  window.Hair = { draw, nearby, original, clone, fit, shades, styles, motionState, simulate };
})();

