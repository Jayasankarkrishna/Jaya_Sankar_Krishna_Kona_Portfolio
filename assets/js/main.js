const buttons = document.querySelectorAll('.files button');
const examples = document.querySelectorAll('.editor pre');

buttons.forEach((button, index) => {
  button.addEventListener('click', () => {
    buttons.forEach((item, position) => {
      item.setAttribute('aria-pressed', String(position === index));
      examples[position].hidden = position !== index;
    });
  });
});

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('arrive');
        observer.unobserve(entry.target);
      }
    }
  });
  document.querySelectorAll('section, .timeline li, .cards article').forEach(section => observer.observe(section));
}
const run = document.querySelector('#run');
const result = document.querySelector('#result');
const stages = [
  [2, 'React sends GET /api/me'],
  [0, 'Spring Boot requests the signed-in user'],
  [1, 'MySQL looks up the profile by user ID'],
  [2, '200 OK · Jaya Sankar Krishna Kona']
];
let timer;
function stopDemo() {
  clearTimeout(timer);
  run.textContent = '▶ Run simulation';
}
buttons.forEach(button => button.addEventListener('click', event => {
  if (event.isTrusted) {
    stopDemo();
    result.textContent = 'Inspecting ' + button.textContent;
  }
}));
run.addEventListener('click', () => {
  stopDemo();
  run.textContent = '↻ Restart simulation';
  function showStage(index) {
    const [file, message] = stages[index];
    buttons[file].click();
    sendRequest(index);
    result.textContent = message;
    if (index < stages.length - 1) {
      timer = setTimeout(() => showStage(index + 1), 1450);
    } else {
      stopDemo();
    }
  }
  showStage(0);
});

const progress = document.querySelector('#progress');
const links = document.querySelectorAll('nav div a');
function updateNavigation() {
  const distance = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = 'scaleX(' + scrollY / Math.max(distance, 1) + ')';
  let active;
  for (const link of links) {
    link.removeAttribute('aria-current');
    if (document.querySelector(link.hash).getBoundingClientRect().top <= innerHeight * .4) active = link;
  }
  if (scrollY >= distance - 1) active = links[links.length - 1];
  if (active) active.setAttribute('aria-current', 'location');
}
window.addEventListener('scroll', updateNavigation, { passive: true });
window.addEventListener('resize', updateNavigation);
updateNavigation();

document.querySelectorAll('article').forEach(card => {
  card.addEventListener('pointermove', event => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--x', event.clientX - rect.left + 'px');
    card.style.setProperty('--y', event.clientY - rect.top + 'px');
  });
});

const greeting = document.querySelector('.greeting');
const bubble = greeting.querySelector('.hello');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const messages = [
  'Hi, I’m Jaya!',
  'How are you?',
  'Java Full Stack Developer',
  'My primary skills',
  'Java & Spring Boot',
  'React.js & Angular',
  'MySQL & AWS'
];
const pauseIntro = document.querySelector('.pause-intro');
let step = 0;
let nextMessage;
let paused = false;

function scheduleMessage() {
  clearTimeout(nextMessage);
  if (!paused && !reducedMotion.matches && step < messages.length - 1) {
    nextMessage = setTimeout(() => showMessage(step + 1), step === 0 ? 2400 : 2700);
  }
}

function showMessage(index) {
  step = index;
  const scene = ['wave', 'question', 'role'][step] || 'skills';
  const incoming = greeting.querySelector('[data-scene="' + scene + '"]');
  const outgoing = greeting.querySelector('.pose.active');
  if (incoming !== outgoing) {
    outgoing.classList.remove('active');
    incoming.classList.add('active');
  }
  greeting.querySelectorAll('[data-icon]').forEach(icon => {
    icon.style.display = Number(icon.dataset.icon) === step ? '' : 'none';
  });
  if (!reducedMotion.matches && step > 0) {
    const target = incoming === outgoing ? incoming.querySelector('.token') : incoming;
    target?.animate([
      { transform: 'translateY(100px)', opacity: 0 },
      { transform: 'translateY(-5px)', opacity: 1, offset: .8 },
      { transform: 'translateY(0)', opacity: 1 }
    ], { duration: 560, easing: 'ease-out' });
  }
  bubble.textContent = messages[step];
  greeting.setAttribute('aria-label', messages[step] + ' — ' +
    (reducedMotion.matches ? 'Next message' : 'Replay introduction'));
  greeting.classList.remove('waving', 'speaking');
  bubble.getAnimations().forEach(animation => animation.cancel());
  void greeting.offsetWidth;
  if (!reducedMotion.matches) {
    greeting.classList.add(step === 0 ? 'waving' : 'speaking');
    if (step > 0) {
      bubble.animate([
        { transform: 'translateY(65%)', opacity: 0 },
        { transform: 'translateY(0)', opacity: 1 }
      ], { duration: 420, easing: 'ease-out' });
    }
  }
  pauseIntro.hidden = reducedMotion.matches || step === messages.length - 1;
  scheduleMessage();
}

function wave() {
  paused = false;
  pauseIntro.textContent = 'Ⅱ Pause';
  showMessage(reducedMotion.matches ? (step + 1) % messages.length : 0);
}

pauseIntro.addEventListener('click', () => {
  paused = !paused;
  pauseIntro.textContent = paused ? '▶ Resume' : 'Ⅱ Pause';
  greeting.getAnimations({ subtree: true }).forEach(animation => {
    if (paused) animation.pause();
    else animation.play();
  });
  scheduleMessage();
});
greeting.addEventListener('click', wave);
greeting.addEventListener('pointerenter', event => {
  if (event.pointerType === 'mouse' && !reducedMotion.matches && step === messages.length - 1) wave();
});
reducedMotion.addEventListener('change', () => {
  paused = false;
  pauseIntro.textContent = 'Ⅱ Pause';
  showMessage(0);
});
if (reducedMotion.matches) {
  showMessage(0);
} else if ('IntersectionObserver' in window) {
  const intro = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      if (!greeting.classList.contains('waving') && step === 0) wave();
      intro.disconnect();
    }
  }, { threshold: 0.5 });
  intro.observe(greeting);
} else {
  wave();
}

const primarySkills = document.querySelectorAll('.stack button');
const explanation = document.querySelector('#explain');
const guide = explanation.closest('.guide');
primarySkills.forEach(skill => {
  skill.addEventListener('click', () => {
    primarySkills.forEach(item => item.setAttribute('aria-pressed', String(item === skill)));
    explanation.textContent = skill.dataset.description;
    guide.classList.add('interactive');
    guide.classList.remove('talking');
    void guide.offsetWidth;
    guide.classList.add('talking');

  });
});
// Move the same guide between cards. Measure before cancelling for quick reversals.
const projectHost = document.querySelector('.project-host');
const projectCards = [...document.querySelectorAll('.projects article')];
const invitations = [
  'Click to see how members manage insurance policies.',
  'Click to follow a healthcare claim through review.'
];
const face = document.querySelector('#face').cloneNode(true);
face.removeAttribute('id');
face.setAttribute('class', 'speaker');
face.querySelector('.smile').classList.replace('smile', 'host-mouth');
face.append(projectHost.querySelector('.guide-glasses'));
projectHost.querySelector('.speaker').replaceWith(face);
projectHost.parentElement.classList.add('guided');
const character = projectHost.querySelector('svg');
let flight;

function jumpTo(card, index) {
  if (card.contains(projectHost)) return;
  const before = projectHost.hidden ? null : character.getBoundingClientRect();
  flight?.cancel();
  projectHost.classList.remove('introducing');
  projectCards.forEach(item => item.classList.toggle('featured', item === card));
  card.prepend(projectHost);
  projectHost.hidden = false;
  projectHost.dataset.project = index;
  projectHost.querySelector('span').textContent = invitations[index];
  if (reducedMotion.matches) return;

  const after = character.getBoundingClientRect();
  const dx = before ? before.left - after.left : 0;
  const dy = before ? before.top - after.top : -100;
  const lift = Math.abs(dy) > 180 ? 32 : 90;
  const tilt = dx > 0 ? -9 : 9;
  projectHost.classList.add('introducing');
  flight = character.animate([
    { transform: 'translate(' + dx + 'px,' + dy + 'px)', opacity: before ? 1 : 0, easing: 'ease-out' },
    { transform: 'translate(' + dx * .53 + 'px,' + (dy * .53 - lift) + 'px) rotate(' + tilt + 'deg)', opacity: 1, offset: .42, easing: 'ease-in' },
    { transform: 'scale(1.06,.91)', offset: .78, easing: 'ease-out' },
    { transform: 'translateY(-9px)', offset: .91 },
    { transform: 'none' }
  ], { duration: 680 });
}

projectCards.forEach((card, index) => {
  const activate = () => jumpTo(card, index);
  card.addEventListener('pointerenter', activate);
  card.addEventListener('pointerdown', activate);
  card.addEventListener('focusin', activate);
});

// On touch screens the guide follows the visible card without blocking taps.
if ('IntersectionObserver' in window && matchMedia('(hover: none)').matches) {
  const visibleCards = new IntersectionObserver(entries => {
    const entry = entries.find(item => item.isIntersecting && item.intersectionRatio >= .45);
    if (entry) jumpTo(entry.target, projectCards.indexOf(entry.target));
  }, { threshold: .45 });
  projectCards.forEach(card => visibleCards.observe(card));
}
// Match each visual layer to its file tab.
const layerFiles = [2, 0, 1];
const layers = document.querySelectorAll('.layers button');
const machines = document.querySelectorAll('.machine');
const payload = document.querySelector('.payload');
let transfer;
function showLayer(file) {
  layers.forEach((layer, index) => {
    const active = layerFiles[index] === file;
    layer.setAttribute('aria-pressed', String(active));
    machines[index].classList.toggle('lit-up', active);
  });
}
function sendRequest(stage) {
  transfer?.cancel();
  payload.style.opacity = 0;
  if (reducedMotion.matches || stage === 3) return;
  const path = [
    [[0,0],[250,0]],
    [[250,0],[500,0]],
    [[500,0],[430,63],[70,63],[0,0]]
  ][stage];
  transfer = payload.animate(path.map(([x,y]) => ({
    transform: 'translate(' + x + 'px,' + y + 'px)', opacity: 1
  })), { duration: 1400, easing: 'ease-in-out' });
}
layers.forEach((layer, index) => layer.addEventListener('click', () => {
  const file = layerFiles[index];
  stopDemo();
  transfer?.cancel();
  buttons[file].click();
  result.textContent = 'Inspecting ' + buttons[file].textContent;
}));
buttons.forEach((button, file) => button.addEventListener('click', event => {
  if (event.isTrusted) transfer?.cancel();
  showLayer(file);
}));
showLayer(0);
payload.style.opacity = 0;

const heroPanel = document.querySelector('#home');
heroPanel.addEventListener('pointermove', event => {
  if (reducedMotion.matches || event.pointerType !== 'mouse') return;
  const bounds = heroPanel.getBoundingClientRect();
  heroPanel.style.setProperty('--hx', event.clientX - bounds.left + 'px');
  heroPanel.style.setProperty('--hy', event.clientY - bounds.top + 'px');
});
