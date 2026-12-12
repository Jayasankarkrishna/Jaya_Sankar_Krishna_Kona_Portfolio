const diagram = document.querySelector('.circuit');
const stops = [...diagram.querySelectorAll('.stop')];
const caption = document.querySelector('.readout');
const statusLines = document.body.classList.contains('policy')
  ? ['Member opens a policy', 'Account permissions checked', 'Policy request validated', 'Policy record retrieved', 'Policy details displayed']
  : ['Member submits a claim', 'Member role verified', 'Coverage checked', 'Claim saved', 'Claim ready for staff review'];
function drawStep(index) {
  stops.forEach((stop, i) => {
    stop.classList.toggle('reached', i <= index);
    stop.classList.toggle('current', i === index);
  });
  diagram.querySelector('.lit').style.strokeDashoffset = 100 - index * 25;
  caption.textContent = statusLines[index];
  if (!motion.matches) {
    caption.animate([{opacity: 0}, {opacity: 1}], {duration: Math.min(450, stepDuration / 10)});
  }
}

const nodes = [...document.querySelectorAll('.nodes button')];
const notes = document.querySelectorAll('.notes div');
const play = document.querySelector('#play');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const stepDuration = document.body.classList.contains('claims') ? 2000 : 4700;
let current = 0;
let timer;

// Send a light along the diagram edge between the selected steps.
const signalDot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
signalDot.classList.add('signal-dot');
signalDot.setAttribute('r', '6');
signalDot.style.opacity = 0;
diagram.insertBefore(signalDot, stops[0]);
let signalTrip;
function connectSteps(from, to) {
  signalTrip?.cancel();
  if (from === to || motion.matches) return;
  const direction = Math.sign(to - from);
  const frames = [];
  for (let i = from; i !== to + direction; i += direction) {
    const { e, f } = stops[i].transform.baseVal.getItem(0).matrix;
    frames.push({ transform: 'translate(' + e + 'px,' + f + 'px)', opacity: 1 });
  }
  signalTrip = signalDot.animate(frames, {
    duration: Math.min(1100, Math.abs(to - from) * 660), easing: 'ease-in-out'
  });
}

function selectStep(index) {
  connectSteps(current, index);
  current = index;
  drawStep(index);
  nodes.forEach((node, i) => {
    node.setAttribute('aria-pressed', String(i === index));
    notes[i].hidden = i !== index;
  });
}

function pause() {
  clearInterval(timer);
  timer = undefined;
  play.textContent = current === nodes.length - 1 ? '↻ Replay workflow' : '▶ Play workflow';
}

function start() {
  if (current === nodes.length - 1) selectStep(0);
  play.textContent = 'Ⅱ Pause workflow';
  timer = setInterval(() => {
    selectStep(current + 1);
    if (current === nodes.length - 1) pause();
  }, stepDuration);
}

nodes.forEach((node, i) => node.addEventListener('click', () => {
  selectStep(i);
  pause();
}));
play.hidden = false;
play.addEventListener('click', () => timer ? pause() : start());
motion.addEventListener('change', pause);
selectStep(0);
if (!motion.matches) start();