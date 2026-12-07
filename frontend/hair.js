(() => {
  const part = [475, 126];
  const guides = [
    [506, 105, 304, 70, 223, 318, 237, 752, 67, 1],
    [545, 108, 749, 75, 803, 321, 785, 744, 67, 1],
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

  function point(g, lock, time, offset = 0, air = 0) {
    const [length, tilt, curl, lift] = lock;
    if (time > 1) {
      const end = point(g, [1, 0, 0, 0], 1, offset);
      const before = point(g, [1, 0, 0, 0], .94, offset);
      const extra = (time - 1) * 14;
      return [end[0] + (end[0] - before[0]) * extra + (tilt + air) * 86 + Math.sin(time * 22) * curl * 25,
        end[1] + (end[1] - before[1]) * extra - lift * 108];
    }
    const a = 1 - time;
    const spread = Math.sin(time * 1.65) * offset;
    return [
      a ** 3 * g[0] + 3 * a * a * time * g[2] + 3 * a * time * time * g[4] + time ** 3 * g[6] + spread
        + (tilt + air) * 86 * time ** 1.5 + Math.sin(time * 21) * 30 * curl * time ** 1.7,
      a ** 3 * g[1] + 3 * a * a * time * g[3] + 3 * a * time * time * g[5] + time ** 3 * g[7] 
        + spread * .19 - lift * 108 * Math.sin(time * 1.36) + Math.cos(time * 18) * 18 * curl * time * length
    ];
  }

  function cap(context, locks) {
    const t = locks.map(l => Math.min(l[0], 1));
    const top = t.reduce((sum, n) => sum + n, 0) / t.length;
    const gradient = context.createRadialGradient(350, 97, 30, 491, 187, 300);
    gradient.addColorStop(0, '#423026');
    gradient.addColorStop(.58, '#30231e');
    gradient.addColorStop(1, '#1c1716');
    context.fillStyle = gradient;
    context.globalAlpha = fit(top * 2.45, 0, 1);
    context.beginPath();
    context.moveTo(244, 437 - t[3] * 44);
    context.bezierCurveTo(228 - t[3] * 8, 201, 321, 87 - top * 32, 481, 82 - top * 27);
    context.bezierCurveTo(651, 54 - top * 2, 795 + t[13] * 11, 177, 769, 437 - t[13] * 27);
    context.bezierCurveTo(756, 328, 675, 255 - t[17] * 26, 593, 199);
    context.bezierCurveTo(551, 167, 504, 151, ...part);
    context.bezierCurveTo(419, 173, 385, 236, 329, 269);
    context.bezierCurveTo(290, 293, 262, 343, 244, 437 - t[3] * 44);
    context.fill();
    context.save();
    context.clip();
    for (let i = 0; i < 170; i++) {
      const direction = i < 78 ? -1 : 1;
      const fan = (i % 78) / 78;
      const jitter = random(i + 56);
      context.globalAlpha = top * (.1 + jitter * .25);
      context.strokeStyle = jitter > .23 ? '#75604c' : '#1c1411';
      context.lineWidth = .7 + jitter * 2.8;
      context.beginPath();
      context.moveTo(475 + (fan - .5) * 112, 62 + fan * 75);
      context.bezierCurveTo(475 + direction * (85 + fan * 64), 38 + fan * 83,
        475 + direction * (178 + fan * 84), 130 + fan * 101,
        475 + direction * (206 + fan * 91), 314 + fan * 124);
      context.stroke();
    }
    context.restore();
    context.globalAlpha = 1;
  }

  function ribbon(context, g, lock, index, air) {
    const [length,,,lift,color] = lock;
    if (length < .095) return;
    const [,,hue,sat,light] = shades[color];
    const end = point(g, lock, length, 0, air);
    const gradient = context.createLinearGradient(360, 103, Math.abs(end[0] - 360) > 40 ? end[0] : 540, Math.max(end[1], 200));
    const tint = (delta) => 'hsl(' + hue + ',' + sat + '%,' + fit(light + delta, 7, 86) + '%)';
    gradient.addColorStop(0, tint(4));
    gradient.addColorStop(.26, tint(14 + random(index) * 7 + lift * 4));
    gradient.addColorStop(.57, tint(4));
    gradient.addColorStop(1, tint(-10));
    context.fillStyle = gradient;
    const steps = 18;
    const shapeWidth = g[8] * fit(length * 1.65, .18, 1);
    const widthAt = (i) => Math.sin(Math.PI * i / steps) ** .68 * shapeWidth;
    context.beginPath();
    for (let i = 0; i <= steps; i++) {
      const p = point(g, lock, length * i / steps, -widthAt(i), air);
      if (i) context.lineTo(...p);
      else context.moveTo(...p);
    }
    for (let i = steps - 1; i > 0; i--) {
      context.lineTo(...point(g, lock, length * i / steps, widthAt(i), air));
    }
    context.closePath();
    context.fill();

    for (let strand = 0; strand < 17; strand++) {
      const seed = index * 31 + strand;
      const offset = (strand / 16 * 2 - 1) * (.93 + random(seed) * .1);
      const warmLight = random(seed + 12);
      context.strokeStyle = warmLight > .32 ? tint(16 + warmLight * 11) : tint(-13);
      context.globalAlpha = .09 + warmLight * .24;
      context.lineWidth = .65 + random(seed + 3) * 2.15;
      context.beginPath();
      for (let i = 1; i < steps; i++) {
        const p = point(g, lock, length * (i + random(seed) * .54) / steps, offset * widthAt(i), air);
        if (i === 1) context.moveTo(...p);
        else context.lineTo(...p);
      }
      context.stroke();
    }
    context.globalAlpha = 1;
  }

  function draw(context, portrait, locks, air) {
    guides.forEach((g, index) => {
      if (g[9]) ribbon(context, g, locks[index], index, air);
    });
    context.save();
    clientShape(context);
    context.clip();
    context.drawImage(portrait, 0, 0, 1024, 1536);
    context.restore();
    cap(context, locks);
    guides.forEach((g, index) => {
      if (!g[9]) ribbon(context, g, locks[index], index, air);
    });
  }

  function nearby(locks, x, y, recheckRoots) {
    return guides.map((g, index) => {
      const lock = locks[index];
      const reach = recheckRoots ? Math.max(.74, lock[0]) : Math.max(.16, lock[0]);
      const samples = [.28, .48, .64, .79, .92, 1];
      const distance = Math.min(...samples.map((sample) => {
        const [px, py] = point(g, lock, reach * sample);
        return Math.hypot(x - px, y - py);
      }));
      return { index, distance };
    }).filter(({ distance }) => distance < 92).sort((a,b) => a.distance - b.distance).slice(0, 4);
  }

  window.Hair = { draw, nearby, original, clone, fit, shades };
})();

