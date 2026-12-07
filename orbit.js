const features = [
  {
    title: 'Чаты',
    icon: 'M15 3H5a2 2 0 0 0-2 2v10l3-3h9a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2Z M11 16v1a1 1 0 0 0 1 1h6l3 3V9a1 1 0 0 0-1-1 M7 7h6 M7 9.5h3',
    text: 'Пишите коллегам лично или в группы. Прикрепляйте файлы к сообщениям.',
  },
  {
    title: 'Звонки',
    icon: 'M5 6h9a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z M16 10l5-3v10l-5-3',
    text: 'Созванивайтесь вдвоём или с группой. Можно говорить голосом или включить видео.',
  },
  {
    title: 'Мониторинг',
    icon: 'M4 4h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z M7 20h10 M12 17v3 M6 11h3l2-3 2 5 2-2h3',
    text: 'Следите за загрузкой процессора, памяти и диска. Смотрите отклик узлов и время последней проверки.',
  },
  {
    title: 'Стражник',
    icon: 'M12 3 20 6v5c0 4.7-3 7.7-8 10-5-2.3-8-5.3-8-10V6l8-3Z M9.5 10 7.5 12l2 2 M14.5 10l2 2-2 2 M13 9.5l-2 5',
    text: 'Стражник разбирает аномалии входа и сбои сервисов. Для дефектов кода он предлагает патч, проверяет его в отдельной копии и показывает изменения администратору.',
    detailsTitle: 'Как работает Стражник',
    details: [
      'Сопоставляет журнал входов, историю нагрузки и результаты проверок узлов. Если локальная модель недоступна, анализ по правилам продолжается.',
      'Модель через локальную Ollama получает фрагмент кода и предлагает правку. Стражник проверяет её статически с помощью компилятора TypeScript и правил для защитных настроек.',
      'Администратор видит разницу в коде и результаты проверки. После одобрения приложение повторно проверяет исходник перед применением патча.',
    ],
  },
  {
    title: 'Ревью',
    icon: 'M13 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9l-6-6Z M13 3v5a1 1 0 0 0 1 1h5 M8.5 13h7 M8.5 17H12',
    text: 'Администратор видит diff и результат проверок. Он решает, применить исправление или отклонить его.',
  },
  {
    title: 'Защита',
    icon: 'M7 10V7a5 5 0 0 1 10 0v3 M6 10h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Z M12 14.5v3',
    text: 'Доступ к аккаунту привязан к основному устройству, а администраторы входят отдельно. AES-256-GCM защищает локальные заметки и вложения зарегистрированных пользователей, а также серверные метрики и отчёты.',
    detailsTitle: 'Как устроена защита',
    details: [
      'Смена основного устройства требует кода с подтверждённой почты и отзывает предыдущий сеанс.',
      'Административные учётные записи и сеансы отделены от пользовательских. Для входа в консоль нужен отдельный одноразовый код.',
      'Серверный мастер-ключ хранится отдельно от базы. Ключ локального хранилища получает только действующий сеанс на основном устройстве.',
    ],
    note: 'Для общей переписки сотрудников запланированы серверная синхронизация и сквозное шифрование.',
  },
];

const step = 360 / features.length;
const animationDuration = 245;
const dragThreshold = 6;
const autoDuration = 4100;
const autoSpeed = 0.007;

const wrap = (number, limit) => ((number % limit) + limit) % limit;
const closestItem = (angle) => wrap(Math.round(-angle / step), features.length);
const angularDelta = (start, end) => wrap(end - start + 180, 360) - 180;
const ease = (value) => 1 - (1 - value) ** 3;

function featureIcon(path) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="${path}"/></svg>`;
}

function renderOrbit(root) {
  root.innerHTML = `
    <div class="orbit-stage" role="group" aria-label="Разделы возможностей">
      <svg class="orbit-guides" viewBox="0 0 400 400" aria-hidden="true">
        <circle class="orbit-guides__outer" cx="200" cy="200" r="169" />
        <circle cx="200" cy="200" r="141" />
        <circle class="orbit-guides__inner" cx="200" cy="200" r="109" />
        <path class="orbit-guides__axis" d="M200 25V98M200 302V375M25 200H98M302 200H375" />
        <path class="orbit-guides__marks" d="M115 53l5 8M285 53l-5 8M347 115l-8 5M347 285l-8-5M285 347l-5-8M115 347l5-8M53 285l8-5M53 115l8 5" />
      </svg>
      <div class="orbit-hint" aria-hidden="true"><span>← · →</span><span>Потяните вбок</span></div>
    </div>
    <div class="orbit-content">
      <article class="orbit-card" id="feature-orbit-card" aria-labelledby="feature-orbit-title">
        <div class="orbit-card__icon" aria-hidden="true"></div>
        <h3 id="feature-orbit-title"></h3>
        <p></p>
        <details class="orbit-card__details" hidden>
          <summary></summary>
          <ul></ul>
          <p class="orbit-card__note" hidden></p>
        </details>
      </article>
      <div class="orbit-arrows" role="group" aria-label="Перелистывание разделов">
        <button type="button" class="orbit-arrow" data-step="-1" aria-label="Предыдущий раздел" aria-controls="feature-orbit-card"><span aria-hidden="true">←</span></button>
        <button type="button" class="orbit-arrow" data-step="1" aria-label="Следующий раздел" aria-controls="feature-orbit-card"><span aria-hidden="true">→</span></button>
      </div>
    </div>
    <span class="orbit-sr-only" role="status" aria-atomic="true"></span>`;

  const stage = root.querySelector('.orbit-stage');
  const nodes = features.map(({ title, icon }) => {
    const node = document.createElement('button');
    node.className = 'orbit-node';
    node.type = 'button';
    node.setAttribute('aria-controls', 'feature-orbit-card');
    const circle = document.createElement('span');
    circle.className = 'orbit-node__circle';
    circle.setAttribute('aria-hidden', 'true');
    circle.innerHTML = featureIcon(icon);
    const label = document.createElement('span');
    label.className = 'orbit-node__label';
    label.textContent = title;
    node.append(circle, label);
    stage.append(node);
    return node;
  });
  return { stage, nodes };
}

function initOrbit(root) {
  const { stage, nodes } = renderOrbit(root);
  const card = root.querySelector('.orbit-card');
  const cardIcon = card.querySelector('.orbit-card__icon');
  const cardTitle = root.querySelector('#feature-orbit-title');
  const cardText = card.querySelector('p');
  const cardDetails = card.querySelector('details');
  const detailsTitle = cardDetails.querySelector('summary');
  const detailList = cardDetails.querySelector('ul');
  const detailNote = cardDetails.querySelector('.orbit-card__note');
  const announcement = root.querySelector('[role="status"]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let radius = stage.clientWidth * 0.3525;
  let angle = 0;
  let activeIndex = -1;
  let motionFrame = 0;
  let autoFrame = 0;
  let autoPreviousTime = 0;
  let autoTime = 0;
  let visible = false;
  let hovered = false;
  let focused = false;
  let interacted = false;
  let suppressClick = false;
  let gesture;
  let cardEntrance;

  function draw(nextAngle) {
    angle = wrap(nextAngle, 360);
    for (const [index, node] of nodes.entries()) {
      const radians = (index * step + angle) * Math.PI / 180;
      const x = radius * Math.sin(radians);
      const y = -radius * Math.cos(radians);
      node.style.setProperty('--orbit-x', `${x.toFixed(2)}px`);
      node.style.setProperty('--orbit-y', `${y.toFixed(2)}px`);
    }
  }

  function select(index, announce = false) {
    const current = wrap(index, features.length);
    const feature = features[current];
    if (activeIndex !== current) {
      activeIndex = current;
      nodes.forEach((node, i) => { node.setAttribute('aria-pressed', String(i === current)); });
      cardIcon.innerHTML = featureIcon(feature.icon);
      cardTitle.textContent = feature.title;
      cardText.textContent = feature.text;
      cardDetails.open = false;
      cardDetails.hidden = !feature.details;
      if (feature.details) {
        detailsTitle.textContent = feature.detailsTitle;
        detailList.replaceChildren(...feature.details.map((text) => {
          const item = document.createElement('li');
          item.textContent = text;
          return item;
        }));
        detailNote.textContent = feature.note ?? '';
        detailNote.hidden = !feature.note;
      }
    }
    if (announce) announcement.textContent = `${feature.title}. ${feature.text}`;
  }

  function cancelMotion() {
    window.cancelAnimationFrame(motionFrame);
    motionFrame = 0;
  }

  function snap(index, announce = false, explicit = false) {
    cancelMotion();
    const changed = activeIndex !== wrap(index, features.length);
    select(index, announce);
    if (explicit && changed && !reducedMotion.matches && typeof card.animate === 'function') {
      cardEntrance?.cancel();
      cardEntrance = card.animate([
        { opacity: 0.72, transform: 'translateY(4px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ], { duration: 175, easing: 'cubic-bezier(.22, 1, .36, 1)' });
    }
    const start = angle;
    const target = -activeIndex * step;
    const delta = angularDelta(start, target);
    if (reducedMotion.matches || Math.abs(delta) < 0.1) {
      draw(target);
      return;
    }
    const started = performance.now();
    function tick(time) {
      const progress = Math.min(1, Math.max(0, (time - started) / animationDuration));
      draw(start + delta * ease(progress));
      motionFrame = progress < 1 ? window.requestAnimationFrame(tick) : 0;
    }
    motionFrame = window.requestAnimationFrame(tick);
  }

  function glide(initialVelocity) {
    cancelMotion();
    if (reducedMotion.matches || Math.abs(initialVelocity) < 0.025) {
      snap(closestItem(angle), true);
      return;
    }
    let velocity = initialVelocity;
    let before = performance.now();
    function tick(time) {
      const deltaTime = Math.min(36, time - before);
      before = time;
      draw(angle + velocity * deltaTime);
      select(closestItem(angle));
      velocity *= 0.88 ** (deltaTime / 16);
      if (Math.abs(velocity) < 0.025) snap(closestItem(angle), true);
      else motionFrame = window.requestAnimationFrame(tick);
    }
    motionFrame = window.requestAnimationFrame(tick);
  }

  function canAutoRotate() {
    return visible && !document.hidden && !hovered && !focused && !gesture
      && !interacted && !reducedMotion.matches && autoTime < autoDuration;
  }

  function autoTick(time) {
    autoFrame = 0;
    if (!canAutoRotate()) return;
    if (autoPreviousTime) {
      const elapsed = Math.min(34, time - autoPreviousTime);
      autoTime += elapsed;
      draw(angle + autoSpeed * elapsed);
    }
    autoPreviousTime = time;
    if (autoTime >= autoDuration) snap(closestItem(angle));
    else autoFrame = window.requestAnimationFrame(autoTick);
  }

  function updateAuto() {
    if (!canAutoRotate()) {
      window.cancelAnimationFrame(autoFrame);
      autoFrame = 0;
      autoPreviousTime = 0;
    } else if (!autoFrame) autoFrame = window.requestAnimationFrame(autoTick);
  }

  function claimInteraction() {
    interacted = true;
    updateAuto();
  }

  function moveSelection(direction, focusNode = false) {
    claimInteraction();
    snap(activeIndex + direction, true, true);
    if (focusNode) nodes[activeIndex].focus({ preventScroll: true });
  }

  root.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'touch') return;
    hovered = true;
    updateAuto();
  });
  root.addEventListener('pointerleave', () => { hovered = false; updateAuto(); });
  root.addEventListener('focusin', () => { focused = true; updateAuto(); });
  root.addEventListener('focusout', (event) => {
    if (root.contains(event.relatedTarget)) return;
    focused = false;
    updateAuto();
  });
  root.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    moveSelection(event.key === 'ArrowRight' ? 1 : -1, stage.contains(event.target));
  });
  root.querySelectorAll('[data-step]').forEach((button) => {
    button.addEventListener('click', () => moveSelection(Number(button.dataset.step)));
  });
  nodes.forEach((node, index) => {
    node.addEventListener('click', () => { claimInteraction(); snap(index, true, true); });
  });

  stage.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0 || gesture) return;
    suppressClick = false;
    gesture = { id: event.pointerId, startX: event.clientX, startY: event.clientY, x: event.clientX, time: event.timeStamp, velocity: 0, moved: false };
    updateAuto();
  });
  stage.addEventListener('pointermove', (event) => {
    if (!gesture || event.pointerId !== gesture.id) return;
    if (!gesture.moved) {
      const horizontal = Math.abs(event.clientX - gesture.startX);
      const vertical = Math.abs(event.clientY - gesture.startY);
      if (vertical > dragThreshold && vertical > horizontal) {
        gesture = undefined;
        updateAuto();
        return;
      }
      if (horizontal < dragThreshold || horizontal < vertical) return;
      gesture.moved = true;
      cancelMotion();
      cardEntrance?.cancel();
      claimInteraction();
      stage.setPointerCapture(event.pointerId);
      stage.dataset.dragging = 'true';
    }
    const distance = (event.clientX - gesture.x) * 0.67;
    const speed = distance / Math.max(8, event.timeStamp - gesture.time);
    gesture.velocity = Math.min(.55, Math.max(-.55, gesture.velocity * .63 + speed * .37));
    gesture.x = event.clientX;
    gesture.time = event.timeStamp;
    draw(angle + distance);
    select(closestItem(angle));
  });

  function releaseGesture(event, cancelled = false) {
    if (!gesture || event.pointerId !== gesture.id) return;
    const previous = gesture;
    gesture = undefined;
    if (stage.hasPointerCapture(event.pointerId)) stage.releasePointerCapture(event.pointerId);
    delete stage.dataset.dragging;
    if (previous.moved) {
      suppressClick = true;
      const speed = cancelled || event.timeStamp - previous.time > 90 ? 0 : previous.velocity;
      glide(speed);
    }
    updateAuto();
  }

  window.addEventListener('pointerup', (event) => releaseGesture(event));
  window.addEventListener('pointercancel', (event) => releaseGesture(event, true));
  stage.addEventListener('lostpointercapture', (event) => releaseGesture(event, true));
  stage.addEventListener('click', (event) => {
    if (suppressClick && event.detail !== 0) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
    suppressClick = false;
  }, true);

  function resize() {
    radius = stage.clientWidth * 0.3525;
    draw(angle);
  }

  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(stage);
  else window.addEventListener('resize', resize);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { visible = entry.intersectionRatio >= .35; updateAuto(); }, { threshold: [.35] }).observe(stage);
  } else visible = true;
  document.addEventListener('visibilitychange', updateAuto);
  reducedMotion.addEventListener('change', () => {
    updateAuto();
    if (reducedMotion.matches) {
      cardEntrance?.cancel();
      snap(gesture?.moved ? closestItem(angle) : activeIndex);
    }
  });
  select(0);
  draw(0);
  updateAuto();
}

const orbit = document.querySelector('#feature-orbit');
if (orbit) initOrbit(orbit);
