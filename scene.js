const gift = document.querySelector('.gift');
const button = document.querySelector('.open-button');
const cardWindow = document.querySelector('.card-window');
const card = document.querySelector('.card');
const landscape = document.querySelector('.landscape');
const snow = document.querySelector('.snow');
const motion = matchMedia('(prefers-reduced-motion: reduce)');

button.addEventListener('click', () => {
  gift.classList.add('is-open');
  cardWindow.inert = false;
  card.focus({ preventScroll: true });
}, { once: true });

function seededRandom(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function resizeCanvas(canvas, width, height) {
  const ratio = Math.min(devicePixelRatio, 2);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const context = canvas.getContext('2d');
  context.scale(ratio, ratio);
  return context;
}

function drawPine(context, x, ground, height, needles, frost, random) {
  const width = height * (.28 + random() * .13);
  const peak = ground - height;
  context.fillStyle = needles;
  context.fillRect(x - width * .035, peak + height * .15, width * .07, height * .85);

  for (let tier = 8; tier >= 0; tier--) {
    const level = tier / 8;
    const top = peak + height * level * .69;
    const branch = width * (.12 + level * .41);
    const bottom = top + height * (.23 + level * .025);

    context.beginPath();
    context.moveTo(x, top);
    context.quadraticCurveTo(x - branch * .43, bottom - height * .06, x - branch, bottom);
    context.quadraticCurveTo(x - branch * .6, bottom + height * .04, x, bottom - height * .018);
    context.quadraticCurveTo(x + branch * .62, bottom + height * .033, x + branch, bottom);
    context.quadraticCurveTo(x + branch * .37, bottom - height * .072, x, top);
    context.fillStyle = needles;
    context.fill();

    context.beginPath();
    context.moveTo(x, top + height * .038);
    context.quadraticCurveTo(x + branch * .32, bottom - height * .075, x + branch * .86, bottom - height * .016);
    context.quadraticCurveTo(x + branch * .44, bottom - height * .016, x + branch * .04, top + height * .105);
    context.quadraticCurveTo(x - branch * .35, bottom - height * .025, x - branch * .78, bottom - height * .013);
    context.quadraticCurveTo(x - branch * .36, bottom - height * .069, x, top + height * .038);
    context.fillStyle = frost;
    context.fill();
  }
}

function drawLandscape(context, width, height) {
  const random = seededRandom(20261224);
  const sky = context.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#0e2524');
  sky.addColorStop(.58, '#31514a');
  sky.addColorStop(1, '#739185');
  context.fillStyle = sky;
  context.fillRect(0, 0, width, height);

  const glow = context.createRadialGradient(width * .51, height * .35, 0,
    width * .51, height * .35, Math.max(width * .51, height * .58));
  glow.addColorStop(0, '#b6c5a64a');
  glow.addColorStop(.53, '#8cac8a1c');
  glow.addColorStop(1, '#142d2300');
  context.fillStyle = glow;
  context.fillRect(0, 0, width, height);

  for (let point = 0; point < 190; point++) {
    const x = random() * width;
    const y = random() * height * .75;
    const radius = .24 + random() * .85;
    context.fillStyle = `rgba(234, 248, 222, ${.12 + random() * .28})`;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
  }

  function drift(y, depth, top, bottom, phase) {
    const color = context.createLinearGradient(0, y - depth, 0, height);
    color.addColorStop(0, top);
    color.addColorStop(1, bottom);
    context.fillStyle = color;
    context.beginPath();
    context.moveTo(0, y);
    for (let step = 0; step <= 64; step++) {
      const position = step / 64;
      const wave = Math.sin(position * Math.PI * 2 + phase) * .6
        + Math.cos(position * Math.PI * 4 + phase) * .4;
      context.lineTo(position * width, y + wave * depth);
    }
    context.lineTo(width, height);
    context.lineTo(0, height);
    context.fill();
  }

  const treeScale = Math.min(height, width * 1.65);
  drift(height * .77, height * .042, '#6e9085', '#456659', 1.1);

  const spacing = Math.max(12, treeScale * .029);
  for (let x = -spacing; x < width + spacing; x += spacing) {
    const edge = Math.abs(x / width - .5) * 2;
    const size = treeScale * (.05 + random() * .095 + edge * .09);
    const ground = height * (.815 + Math.sin(x / width * 8) * .025 + random() * .021);
    drawPine(context, x, ground, size, '#3c6156', '#89a4988c', random);
  }

  drift(height * .86, height * .047, '#b0c3b4', '#638175', 2.2);

  for (const side of [0, 1]) {
    for (let index = 5; index >= 0; index--) {
      const distance = index * Math.min(width * .054, treeScale * .095);
      const x = (side ? width - distance : distance) + (random() - .5) * treeScale * .045;
      const size = treeScale * (.52 - index * .075 + random() * .11);
      const ground = height * (.96 - index * .016 + random() * .035);
      drawPine(context, x, ground, size, '#193e37', '#a3bcacb0', random);
    }
  }

  drift(height * .96, height * .048, '#cbd8c6', '#819d8e', .16);
}

let frame = 0;

function render() {
  cancelAnimationFrame(frame);
  const { clientWidth: width, clientHeight: height } = gift;
  if (!width || !height) return;

  drawLandscape(resizeCanvas(landscape, width, height), width, height);
  const context = resizeCanvas(snow, width, height);
  const random = seededRandom(1224);
  const count = Math.min(180, 35 + Math.round(width * height / 10500));
  const flakes = Array.from({ length: count }, () => ({
    x: random() * width,
    y: random() * (height + 12),
    radius: .45 + random() ** 2 * 2.2,
    speed: 12 + random() * 38,
    phase: random() * Math.PI * 2,
    opacity: .2 + random() * .58,
  }));

  const start = performance.now();
  function paintSnow(now) {
    const elapsed = (now - start) / 1000;
    context.clearRect(0, 0, width, height);
    for (const flake of flakes) {
      const x = flake.x + Math.sin(elapsed * .43 + flake.phase) * 17;
      const y = (flake.y + flake.speed * elapsed) % (height + 12) - 6;
      context.fillStyle = `rgba(247, 251, 237, ${flake.opacity})`;
      context.beginPath();
      context.arc(x, y, flake.radius, 0, Math.PI * 2);
      context.fill();
    }
    if (!motion.matches) frame = requestAnimationFrame(paintSnow);
  }
  paintSnow(start);
}

window.addEventListener('resize', render);
motion.addEventListener('change', render);
render();
