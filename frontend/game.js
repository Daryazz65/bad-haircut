(() => {
  const pick = (id) => document.getElementById(id);
  const scene = pick('scene');
  const context = scene.getContext('2d');
  const { draw, nearby, original, clone, fit, shades, styles, motionState, simulate } = window.Hair;
  const presets = [
    ['cut', 'Ножницы', '#ddb38b', 'Проведи по волосам, чтобы подстричь пряди'],
    ['grow', 'Сыворотка', '#b6c09b', 'Коснись волос или коротких корней, чтобы отрастить пряди'],
    ['comb', 'Расчёска', '#dbb184', 'Веди расчёску в сторону, куда хочешь уложить пряди'],
    ['dry', 'Фен', '#d2a19f', 'Веди феном по волосам, чтобы придать объём'],
    ['curl', 'Плойка', '#d2b481', 'Коснись прядей, чтобы завить их'],
    ['dye', 'Краска', '#c4aaae', 'Выбери оттенок и проведи по волосам от корней или окрась всю голову'],
    ['clip', 'Машинка', '#b69e89', 'Веди машинкой по волосам для короткой стрижки'],
    ['razor', 'Бритва', '#b9aaa0', 'Проведи по прядям, чтобы сбрить их почти до корней'],
    ['iron', 'Утюжок', '#d2b6ab', 'Проведи утюжком по волосам, чтобы распрямить локоны'],
    ['water', 'Спрей', '#a8c9c4', 'Распылитель намочит и утяжелит волосы. Фен их высушит']
  ];
  const image = (path) => new Promise((resolve, reject) => {
    const asset = new Image();
    asset.onload = () => resolve(asset);
    asset.onerror = reject;
    asset.src = path;
  });
  const portraitScale = .485;
  const portraitTop = 73;
  const stageHeight = 620;
  const stage = { width: 1000, ratio: 1 };
  let mode = presets[0][0];
  let color = 0;
  let locks = original();
  let motion = motionState();
  let history = [];
  let pointer = null;
  let keyboard = null;
  let backdrop;
  let portrait;
  let ready = false;
  let frame = 0;
  let particles = [];
  let lastFrame = 0;
  let snapshotUrl = '';
  let shareGeneration = 0;
  const api = (window.BAD_HAIRCUT_API || '').replace(/\/$/, '');
  const canSaveOnServer = Boolean(api) || /^https?:$/.test(location.protocol) && !location.hostname.endsWith('.github.io');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

  function selectTool(next) {
    mode = next;
    pick('hint').textContent = presets.find(([key]) => key === mode)[3];
    pick('palette').hidden = mode !== 'dye';
    pick('tools').querySelectorAll('button').forEach(button => {
      button.setAttribute('aria-pressed', button.dataset.tool === mode);
    });
  }

  presets.forEach(([key, title]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tool';
    button.dataset.tool = key;
    const art = document.createElement('img');
    art.src = 'assets/tools/' + key + '.webp';
    art.alt = '';
    art.draggable = false;
    const label = document.createElement('span');
    label.textContent = title;
    button.append(art, label);
    button.addEventListener('click', () => selectTool(key));
    pick('tools').append(button);
  });
  shades.forEach(([title, tint], index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'swatch';
    button.title = title;
    button.setAttribute('aria-label', title);
    button.setAttribute('aria-pressed', index === 0);
    button.style.setProperty('--swatch', tint);
    button.addEventListener('click', () => {
      color = index;
      pick('palette').querySelectorAll('.swatch').forEach((item, i) => item.setAttribute('aria-pressed', index === i));
    });
    pick('palette').append(button);
  });
  const allDye = document.createElement('button');
  allDye.type = 'button';
  allDye.className = 'all-dye';
  allDye.textContent = 'Вся голова';
  allDye.setAttribute('aria-label', 'Окрасить всю голову');
  allDye.addEventListener('click', () => {
    if (!ready || pointer || locks.every(lock => lock[4] === color)) return;
    const previous = capturePose();
    locks.forEach(lock => { lock[4] = color; });
    push(previous);
    queue();
  });
  pick('palette').append(allDye);
  selectTool(mode);
  pick('finish').disabled = true;

  function queue() {
    if (!frame) frame = requestAnimationFrame(paint);
  }

  function paint(now, snapshot = false) {
    frame = 0;
    if (!ready) return;
    if (!snapshot && lastFrame && now - lastFrame < 23) {
      queue();
      return;
    }
    const elapsed = lastFrame ? Math.min((now - lastFrame) / 1000, .045) : .016;
    lastFrame = now;
    const holding = pointer && (mode === 'dry' || mode === 'water');
    if (holding && now - pointer.time > 90) {
      pointer.changed = apply(pointer.x, pointer.y, pointer.dx, now) || pointer.changed;
      pointer.time = now;
    }
    const moving = simulate(motion, locks, elapsed);
    context.setTransform(stage.ratio, 0, 0, stage.ratio, scene.width / 2, 0);
    const scale = Math.max(stage.width / backdrop.width, stageHeight / backdrop.height);
    const width = backdrop.width * scale;
    const height = backdrop.height * scale;
    context.drawImage(backdrop, -width / 2, (stageHeight - height) * .32, width, height);
    const shade = context.createLinearGradient(0, 0, 0, stageHeight);
    shade.addColorStop(0, '#160d083e');
    shade.addColorStop(.7, '#21130b02');
    shade.addColorStop(1, '#1a110b69');
    context.fillStyle = shade;
    context.fillRect(-stage.width / 2, 0, stage.width, stageHeight);
    context.save();
    context.translate(-512 * portraitScale, portraitTop);
    context.scale(portraitScale, portraitScale);
    draw(context, portrait, locks, motion);
    context.restore();
    particles = particles.filter(p => now - p.time < p.life);
    particles.forEach(p => {
      const elapsed = (now - p.time) / 1000;
      context.globalAlpha = fit(1 - elapsed * 1000 / p.life, 0, 1);
      context.strokeStyle = p.tint;
      context.lineWidth = p.width;
      const x = p.x + elapsed * p.dx;
      const y = p.y + elapsed * p.dy + (p.fall ? elapsed * elapsed * 130 : 0);
      context.beginPath();
      context.moveTo(x, y);
      context.lineTo(x + p.length, y + p.length * .55);
      context.stroke();
    });
    context.globalAlpha = 1;
    const cursor = pointer || keyboard;
    if (cursor) {
      context.lineWidth = 1.6;
      context.strokeStyle = '#ffdfab';
      context.setLineDash([3, 5]);
      context.beginPath();
      context.arc(cursor.x, cursor.y, 22, 0, Math.PI * 2);
      context.stroke();
      context.setLineDash([]);
    }
    if (!snapshot && (particles.length || moving || holding)) queue();
    else if (!snapshot) refreshHistory();
  }

  function resize() {
    const bounds = scene.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    scene.width = Math.max(1, Math.round(bounds.width * dpr));
    scene.height = Math.max(1, Math.round(bounds.height * dpr));
    stage.ratio = scene.height / stageHeight;
    stage.width = scene.width / stage.ratio;
    queue();
  }

  function position(event) {
    const bounds = scene.getBoundingClientRect();
    return { x: (event.clientX - bounds.left) * stage.width / bounds.width - stage.width / 2,
      y: (event.clientY - bounds.top) * stageHeight / bounds.height };
  }

  function refreshHistory() {
    pick('undo').disabled = !history.length;
    pick('reset').disabled = JSON.stringify(locks) === JSON.stringify(original()) && !motion.some(state => state.wet > 0);
  }

  const capturePose = () => ({locks:clone(locks),wet:motion.map(state => state.wet)});

  const stylesDialog = pick('styles-dialog');
  pick('styles-close').addEventListener('click', () => stylesDialog.close());
  pick('styles-open').addEventListener('click', () => {
    if (!ready || pointer) return;
    const options = pick('style-options');
    if (!options.hasChildNodes()) {
      const still = motionState();
      styles.forEach(style => {
        const option = document.createElement('button');
        const tile = document.createElement('canvas');
        const label = document.createElement('span');
        option.type = 'button';
        option.className = 'style-option';
        tile.width = 224;
        tile.height = 203;
        tile.setAttribute('aria-hidden', 'true');
        const preview = tile.getContext('2d');
        const scale = .185;
        preview.setTransform(scale, 0, 0, scale, tile.width / 2 - 512 * scale, 4);
        draw(preview, portrait, style.locks, still);
        label.textContent = style.name;
        option.append(tile, label);
        option.addEventListener('click', () => {
          const previous = capturePose();
          locks = clone(style.locks);
          motion = motionState();
          push(previous);
          stylesDialog.close();
          queue();
        });
        options.append(option);
      });
    }
    stylesDialog.showModal();
  });

  function push(previous) {
    history.push(previous);
    if (history.length > 40) history.shift();
    refreshHistory();
  }

  function effect(x, y, now) {
    const air = mode === 'dry';
    const cutting = mode === 'cut' || mode === 'clip' || mode === 'razor';
    const tint = mode === 'dye' ? shades[color][1] : presets.find(([key]) => key === mode)[2];
    if (reduceMotion.matches) return;
    for (let i = 0; i < (air ? 8 : 5); i++) {
      particles.push({x:x + Math.random() * 38 - 19, y:y + Math.random() * 31 - 16, time:now,
        dx:(Math.random() - .5) * 86 + (air ? 55 * (x < 0 ? -1 : 1) : 0),
        dy:cutting ? 23 : -22 - Math.random() * 29,
        tint, width:cutting ? 2 : 1.5, length:air ? 15 : 5 + Math.random() * 4,
        life:air ? 350 : 540, fall:cutting || mode === 'water'});
    }
  }

  function apply(x, y, dx, now) {
    const hits = nearby(locks, motion, (x + 512 * portraitScale) / portraitScale, (y - portraitTop) / portraitScale,
      mode === 'grow' || mode === 'dye');
    const direction = dx ? Math.sign(dx) : x < 0 ? -1 : 1;
    let changed = false;
    hits.forEach(({index, distance}) => {
      const lock = locks[index];
      const state = motion[index];
      const strength = fit(1 - distance / 105, .22, 1);
      const old = lock.join();
      const oldWet = state.wet;
      let horizontal = direction * 34;
      let vertical = -65;
      switch (mode) {
        case 'cut': lock[0] = Math.max(.035, lock[0] - .34 * strength); break;
        case 'clip': lock[0] = Math.min(lock[0], Math.max(.16, lock[0] - .64 * strength)); break;
        case 'razor': lock[0] = Math.max(.035, lock[0] - .81 * strength); break;
        case 'grow': lock[0] = Math.min(1.63, lock[0] + .42 * strength); break;
        case 'comb':
          lock[1] = fit(lock[1] + direction * .37 * strength, -1.6, 1.6);
          lock[2] *= .73;
          lock[3] *= .73;
          horizontal = direction * 314;
          vertical = 45;
          break;
        case 'dry':
          lock[3] = fit(lock[3] + .22 * strength, 0, 1.35);
          state.wet = Math.max(0, state.wet - .65 * strength);
          horizontal = direction * 308;
          vertical = -445;
          break;
        case 'water':
          lock[3] *= 1 - .18 * strength;
          state.wet = Math.min(1, state.wet + .7 * strength);
          vertical = 163;
          break;
        case 'iron':
          lock[2] *= 1 - .7 * strength;
          lock[3] *= 1 - .43 * strength;
          lock[1] *= 1 - .33 * strength;
          vertical = 188;
          break;
        case 'curl': lock[2] = fit(lock[2] + .53 * strength, 0, 1.45); break;
        case 'dye': lock[4] = color; break;
      }
      if (!reduceMotion.matches && mode !== 'dye') {
        state.vx = fit(state.vx + horizontal * strength, -440, 440);
        state.vy = fit(state.vy + vertical * strength, -520, 425);
      }
      changed ||= old !== lock.join() || oldWet !== state.wet;
    });
    if (hits.length) {
      effect(x, y, now);
      queue();
    }
    return changed;
  }

  scene.addEventListener('pointerdown', event => {
    if (!ready || pointer || event.button !== 0) return;
    event.preventDefault();
    scene.setPointerCapture(event.pointerId);
    keyboard = null;
    const point = position(event);
    const now = performance.now();
    pointer = {...point, id:event.pointerId, previous:capturePose(), changed:false, time:now, lastX:point.x, lastY:point.y, dx:0};
    pointer.changed = apply(point.x, point.y, 0, now);
    queue();
  });
  scene.addEventListener('pointermove', event => {
    if (pointer?.id !== event.pointerId) return;
    const {x,y} = position(event);
    const now = performance.now();
    if (Math.hypot(x - pointer.lastX, y - pointer.lastY) > 10 || now - pointer.time > 90) {
      const dx = x - pointer.lastX;
      pointer.changed = apply(x, y, dx, now) || pointer.changed;
      Object.assign(pointer, {lastX:x,lastY:y,time:now,dx});
    }
    Object.assign(pointer, {x,y});
    queue();
  });
  function endStroke(event) {
    if (pointer?.id !== event.pointerId) return;
    if (pointer.changed) push(pointer.previous);
    pointer = null;
    queue();
  }
  ['pointerup','pointercancel','lostpointercapture'].forEach(name => scene.addEventListener(name, endStroke));

  const keyMoves = {ArrowLeft:[-16,0],ArrowRight:[16,0],ArrowUp:[0,-16],ArrowDown:[0,16]};
  scene.addEventListener('focus', () => {
    keyboard = {x:0,y:153,dx:0};
    queue();
  });
  scene.addEventListener('blur', () => {
    keyboard = null;
    queue();
  });
  scene.addEventListener('keydown', event => {
    if (!keyboard || !ready || (!(event.key in keyMoves) && event.key !== ' ' && event.key !== 'Enter')) return;
    event.preventDefault();
    if (event.key in keyMoves) {
      const [x,y] = keyMoves[event.key];
      keyboard.x = fit(keyboard.x + x, -Math.min(190, stage.width / 2 - 20), Math.min(190, stage.width / 2 - 20));
      keyboard.y = fit(keyboard.y + y, 80, 505);
      if (x) keyboard.dx = x;
    } else {
      const previous = capturePose();
      if (apply(keyboard.x, keyboard.y, keyboard.dx, performance.now())) push(previous);
    }
    queue();
  });

  pick('undo').addEventListener('click', () => {
    if (!history.length || pointer) return;
    const previous = history.pop();
    locks = previous.locks;
    motion = motionState();
    motion.forEach((state, index) => { state.wet = previous.wet[index]; });
    refreshHistory();
    queue();
  });
  pick('reset').addEventListener('click', () => {
    if (pointer) return;
    const previous = capturePose();
    locks = original();
    motion = motionState();
    push(previous);
    queue();
  });

  const dialog = pick('result').firstElementChild;
  pick('finish').addEventListener('click', () => {
    if (!ready || pointer) return;
    keyboard = null;
    particles = [];
    motion.forEach(state => Object.assign(state, {x:0,y:0,vx:0,vy:0}));
    if (frame) cancelAnimationFrame(frame);
    paint(performance.now(), true);
    if (snapshotUrl) URL.revokeObjectURL(snapshotUrl);
    const generation = ++shareGeneration;
    pick('download').hidden = true;
    pick('share').disabled = location.protocol === 'file:';
    pick('share-link').hidden = true;
    pick('share-status').textContent = pick('share').disabled ? 'Для создания ссылки открой игру через сервер.' : '';
    pick('result').hidden = false;
    dialog.focus();
    scene.toBlob(blob => {
      if (!blob || generation !== shareGeneration) return;
      snapshotUrl = URL.createObjectURL(blob);
      pick('snapshot').src = snapshotUrl;
      pick('download').href = snapshotUrl;
      pick('download').hidden = false;
    }, 'image/png');
  });

  function hideResult() {
    ++shareGeneration;
    pick('snapshot').removeAttribute('src');
    pick('result').hidden = true;
    pick('finish').focus();
  }
  pick('close').addEventListener('click', hideResult);
  pick('result').addEventListener('click', event => {
    if (event.target === pick('result')) hideResult();
  });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'Escape') hideResult();
    if (event.key !== 'Tab') return;
    const tabStops = [...dialog.querySelectorAll('button:not(:disabled),a[href],input')].filter(el => !el.hidden);
    const first = tabStops[0];
    const last = tabStops.at(-1);
    if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
      event.preventDefault(); last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault(); first.focus();
    }
  });

  pick('share').addEventListener('click', async () => {
    const generation = shareGeneration;
    pick('share').disabled = true;
    pick('share-status').textContent = 'Создаю ссылку…';
    try {
      const link = new URL(location.href);
      link.searchParams.delete('look');
      link.hash = '';
      let id;
      if (canSaveOnServer) {
        try {
          const response = await fetch(api + '/api/looks', {
            method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({locks})
          });
          if (response.ok) ({id} = await response.json());
        } catch {
          // A self-contained link still works when the server is unreachable.
        }
      }
      if (id) link.searchParams.set('look', id);
      else link.hash = 'look=' + encodeLook(locks);
      if (generation !== shareGeneration) return;
      pick('share-link').value = link.href;
      pick('share-link').hidden = false;
      pick('share-status').textContent = 'Скопируй ссылку на эту причёску.';
      try {
        await navigator.clipboard.writeText(link.href);
        if (generation === shareGeneration) pick('share-status').textContent = 'Ссылка скопирована.';
      } catch {
        if (generation === shareGeneration) pick('share-link').select();
      }
    } catch {
      if (generation === shareGeneration) pick('share-status').textContent = 'Не удалось создать ссылку. Фото можно скачать.';
    } finally {
      if (generation === shareGeneration) pick('share').disabled = false;
    }
  });

  // Four signed 16-bit values and a color index per lock keep share URLs short.
  const linkRanges = [[.035,1.63], [-1.6,1.6], [0,1.45], [0,1.35]];

  function encodeLook(state) {
    const bytes = new Uint8Array(state.length * 9);
    const data = new DataView(bytes.buffer);
    state.forEach((lock, index) => {
      const offset = index * 9;
      linkRanges.forEach((_, field) => data.setInt16(offset + field * 2, Math.round(lock[field] * 10000)));
      bytes[offset + 8] = lock[4];
    });
    return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function decodeLook(encoded) {
    if (!/^[\w-]{264}$/.test(encoded)) return null;
    const bytes = Uint8Array.from(atob(encoded.replace(/-/g, '+').replace(/_/g, '/')), char => char.charCodeAt(0));
    const data = new DataView(bytes.buffer);
    const state = Array.from({length:bytes.length / 9}, (_, index) => {
      const offset = index * 9;
      return [...linkRanges.map((range, field) => fit(data.getInt16(offset + field * 2) / 10000, ...range)),
        fit(bytes[offset + 8], 0, shades.length - 1)];
    });
    return state.length === locks.length ? state : null;
  }

  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(scene);
  else window.addEventListener('resize', resize);

  async function start() {
    try {
      [backdrop, portrait] = await Promise.all([image('assets/salon.webp'), image('assets/client.webp')]);
    } catch {
      pick('load-error').hidden = false;
      return;
    }
    const shared = decodeLook(new URLSearchParams(location.hash.slice(1)).get('look') || '');
    if (shared) locks = shared;
    const id = new URLSearchParams(location.search).get('look');
    if (!shared && id && /^[a-f0-9]{24}$/.test(id)) {
      const request = new AbortController();
      const timeout = setTimeout(() => request.abort(), 6000);
      try {
        const response = await fetch(api + '/api/looks/' + id, {signal:request.signal});
        if (!response.ok) throw new Error('Образ недоступен');
        const saved = await response.json();
        if (saved.locks?.length === locks.length) locks = saved.locks;
      } catch {
        pick('hint').textContent = 'Образ недоступен. Можно сделать новую стрижку.';
      } finally {
        clearTimeout(timeout);
      }
    }
    ready = true;
    pick('finish').disabled = false;
    pick('styles-open').disabled = false;
    refreshHistory();
    resize();
  }
  start();
})();

