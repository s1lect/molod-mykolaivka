(function () {
  'use strict';

  var KEY = 'mykolaivka-winter-snow';
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var now = new Date();
  var month = now.getMonth();
  var day = now.getDate();
  var inSeason = (month === 11 && day >= 1) || (month === 0 && day <= 15);
  var saved = null;
  try { saved = window.localStorage.getItem(KEY); } catch (error) { saved = null; }
  var enabled = inSeason && saved !== 'off';
  var canvas, ctx, particles = [], width = 0, height = 0, dpr = 1, frame = 0;

  function makeGarland() {
    var garland = document.createElement('div');
    garland.className = 'winter-garland';
    garland.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < 30; i += 1) garland.appendChild(document.createElement('i'));
    document.body.appendChild(garland);
  }

  function makeToggle() {
    var button = document.createElement('button');
    button.className = 'winter-toggle';
    button.type = 'button';
    button.setAttribute('aria-label', 'Вимкнути сніг');
    button.textContent = '❄️';
    button.addEventListener('click', function () {
      enabled = !enabled;
      try { window.localStorage.setItem(KEY, enabled ? 'on' : 'off'); } catch (error) {}
      document.body.classList.toggle('winter-enabled', enabled);
      button.setAttribute('aria-label', enabled ? 'Вимкнути сніг' : 'Увімкнути сніг');
      canvas.style.display = enabled && !reduced ? 'block' : 'none';
      if (enabled) start();
    });
    document.body.appendChild(button);
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var count = width < 700 ? 38 : 105;
    particles = Array.from({ length: count }, function () { return particle(true); });
  }

  function particle(initial) {
    var size = Math.random() * 3.4 + 1.1;
    return { x: Math.random() * width, y: initial ? Math.random() * height : -12, size: size,
      speed: Math.random() * .65 + .35, drift: Math.random() * .7 + .25,
      phase: Math.random() * Math.PI * 2, sway: Math.random() * .7 + .35, alpha: Math.random() * .45 + .35 };
  }

  function draw(time) {
    if (!enabled || reduced) { frame = 0; return; }
    ctx.clearRect(0, 0, width, height);
    particles.forEach(function (p) {
      p.y += p.speed;
      p.phase += .008 * p.sway;
      p.x += Math.sin(p.phase) * p.drift * .22;
      if (p.y > height + 12) Object.assign(p, particle(false));
      ctx.beginPath();
      ctx.fillStyle = 'rgba(255,255,255,' + p.alpha.toFixed(2) + ')';
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    });
    frame = window.requestAnimationFrame(draw);
  }

  function start() {
    if (!frame && enabled && !reduced) frame = window.requestAnimationFrame(draw);
  }

  if (!inSeason) return;
  document.body.classList.toggle('winter-enabled', enabled);
  canvas = document.createElement('canvas');
  canvas.className = 'winter-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  ctx = canvas.getContext('2d');
  makeGarland();
  makeToggle();
  resize();
  canvas.style.display = enabled && !reduced ? 'block' : 'none';
  window.addEventListener('resize', resize, { passive: true });
  start();
}());
