document.documentElement.classList.add('js');

// The intro is a short, skippable overlay; the existing portfolio stays intact underneath.
const intro = document.querySelector('#cinematic-intro');
if (intro) {
  const skipIntro = intro.querySelector('.intro-skip');
  const dot = intro.querySelector('.intro-dot');
  const flare = intro.querySelector('.intro-flare');
  const nameLetters = intro.querySelectorAll('.intro-name span');
  const portfolioLetters = intro.querySelectorAll('.intro-portfolio span');
  const sweep = intro.querySelector('.intro-sweep');
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  let finished = false;
  let introTimeline;
  let particleFrame;
  let introWatchdog;
  let titleSafetyTimer;
  let portfolioSafetyTimer;

  document.body.classList.add('intro-active');

  function finishIntro() {
    if (finished) return;
    finished = true;
    window.clearTimeout(introWatchdog);
    window.clearTimeout(titleSafetyTimer);
    window.clearTimeout(portfolioSafetyTimer);
    if (introTimeline) introTimeline.kill();
    if (particleFrame) cancelAnimationFrame(particleFrame);
    intro.classList.add('intro-finished');
    document.body.classList.remove('intro-active');
    window.setTimeout(() => {
      intro.hidden = true;
      document.dispatchEvent(new Event('portfolio:intro-finished'));
      document.querySelector('#home h1')?.focus({ preventScroll: true });
    }, motionPreference.matches ? 0 : 450);
  }

  skipIntro.addEventListener('click', finishIntro);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !finished) finishIntro();
  }, { once: false });

  if (motionPreference.matches) {
    intro.classList.add('intro-reduced-motion');
    // Reduced-motion users still get the title card; reveal it without transforms.
    [...nameLetters, ...portfolioLetters].forEach(letter => {
      letter.style.opacity = '1';
      letter.style.transform = 'none';
      letter.style.filter = 'none';
    });
    window.setTimeout(finishIntro, 2400);
  } else {
    const canvas = intro.querySelector('.intro-particles');
    const ctx = canvas.getContext('2d');
    let particles = [];
    function sizeParticles() {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(innerWidth * ratio);
      canvas.height = Math.round(innerHeight * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      particles = Array.from({ length: innerWidth < 700 ? 16 : 28 }, () => ({
        x: Math.random() * innerWidth,
        y: Math.random() * innerHeight,
        r: Math.random() * 1.2 + 0.25,
        vx: (Math.random() - 0.5) * 0.16,
        vy: (Math.random() - 0.5) * 0.16,
        a: Math.random() * 0.32 + 0.08
      }));
    }
    function drawParticles() {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > innerWidth) p.vx *= -1;
        if (p.y < 0 || p.y > innerHeight) p.vy *= -1;
        ctx.fillStyle = `rgba(245,247,250,${p.a})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      });
      if (!finished) particleFrame = requestAnimationFrame(drawParticles);
    }
    sizeParticles(); drawParticles();
    window.addEventListener('resize', sizeParticles, { passive: true });

    try {
    if (window.gsap && typeof window.gsap.timeline === 'function') {
      gsap.set([dot, flare], { scale: 0, opacity: 0 });
      gsap.set(nameLetters, { yPercent: 110, opacity: 0 });
      gsap.set(portfolioLetters, { yPercent: 75, opacity: 0 });
      gsap.set(sweep, { scaleX: 0, opacity: 0 });
      introTimeline = gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: finishIntro });
      introTimeline
        .to(skipIntro, { autoAlpha: 1, duration: 0.25 }, 0.2)
        .to(dot, { scale: 1, opacity: 1, duration: 0.35 }, 0.4)
        .to(dot, { scale: 3.8, opacity: 0, duration: 0.55, ease: 'power2.in' }, 0.65)
        .to(flare, { scale: 1, opacity: 1, duration: 0.4 }, 0.72)
        .to(nameLetters, { yPercent: 0, opacity: 1, duration: 0.45, stagger: 0.06, ease: 'power4.out' }, 1.0)
        .to(nameLetters, { x: i => (i % 2 ? 2 : -2), duration: 0.04, yoyo: true, repeat: 1, stagger: 0.012 }, 1.75)
        .to(sweep, { scaleX: 1, opacity: 0.9, duration: 0.3 }, 1.7)
        .to(portfolioLetters, { yPercent: 0, opacity: 1, duration: 0.38, stagger: 0.025 }, 1.85)
        .to(sweep, { opacity: 0, duration: 0.2 }, 2.6)
        .to(intro, { autoAlpha: 0, duration: 0.45, ease: 'power2.inOut' }, 3.0);
    } else {
      intro.classList.add('intro-fallback');
      window.setTimeout(finishIntro, 3400);
    }
    } catch (error) {
      if (introTimeline) introTimeline.kill();
      [dot, flare, sweep, skipIntro, ...nameLetters, ...portfolioLetters].forEach(element => element.removeAttribute('style'));
      intro.classList.add('intro-fallback');
      window.setTimeout(finishIntro, 3400);
    }
    // If an animation library partially loads or a timeline stalls, never leave the intro stuck.
    introWatchdog = window.setTimeout(() => {
      if (finished) return;
      nameLetters.forEach(letter => { letter.style.opacity = '1'; letter.style.transform = 'none'; });
      portfolioLetters.forEach(letter => { letter.style.opacity = '1'; letter.style.transform = 'none'; });
      window.setTimeout(finishIntro, 700);
    }, 5000);
    // Keep the full name visible even if a browser pauses or drops the letter animations.
    titleSafetyTimer = window.setTimeout(() => {
      if (finished) return;
      nameLetters.forEach(letter => {
        letter.style.animation = 'none';
        letter.style.opacity = '1';
        letter.style.transform = 'none';
        letter.style.filter = 'none';
      });
    }, 2000);
    portfolioSafetyTimer = window.setTimeout(() => {
      if (finished) return;
      portfolioLetters.forEach(letter => {
        letter.style.animation = 'none';
        letter.style.opacity = '1';
        letter.style.transform = 'none';
        letter.style.filter = 'none';
      });
    }, 2500);
  }
}

const menu = document.querySelector('#menu');
const nav = document.querySelector('nav');
menu.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menu.setAttribute('aria-expanded', String(open));
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menu.setAttribute('aria-expanded', 'false');
}));

const root = document.documentElement;
const themeToggle = document.querySelector('#themeToggle');
function setTheme(theme, save = true) {
  root.dataset.theme = theme;
  const light = theme === 'light';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', light ? '#f4f5f7' : '#080b12');
  themeToggle.setAttribute('aria-pressed', String(light));
  themeToggle.setAttribute('aria-label', `Switch to ${light ? 'dark' : 'light'} theme`);
  if (save) {
    try { localStorage.setItem('portfolio-theme', theme); } catch (error) { /* Theme still works for this visit. */ }
  }
  drawAmbientParticles();
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) drawParticles();
}
themeToggle.addEventListener('click', () => setTheme(root.dataset.theme === 'light' ? 'dark' : 'light'));
themeToggle.setAttribute('aria-pressed', String(root.dataset.theme === 'light'));
themeToggle.setAttribute('aria-label', `Switch to ${root.dataset.theme === 'light' ? 'dark' : 'light'} theme`);

const navLinks = [...nav.querySelectorAll('a[href^="#"]')];
const navSections = navLinks.map(link => document.querySelector(link.getAttribute('href'))).filter(Boolean);
function setActiveNavigation(id) {
  navLinks.forEach(link => {
    const active = link.hash === `#${id}`;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
setActiveNavigation('home');
if ('IntersectionObserver' in window) {
  const navObserver = new IntersectionObserver(entries => {
    const visible = entries.filter(entry => entry.isIntersecting)
      .sort((a, b) => Math.abs(a.boundingClientRect.top) - Math.abs(b.boundingClientRect.top));
    if (visible[0]) setActiveNavigation(visible[0].target.id);
  }, { rootMargin: '-18% 0px -66% 0px', threshold: 0 });
  navSections.forEach(section => navObserver.observe(section));
} else {
  window.addEventListener('scroll', () => {
    const active = navSections.filter(section => section.getBoundingClientRect().top <= innerHeight * .35).at(-1);
    if (active) setActiveNavigation(active.id);
  }, { passive: true });
}

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) {
    entry.target.classList.add('visible');
    revealObserver.unobserve(entry.target);
  }
}), { threshold: 0.08 });
document.querySelectorAll('.reveal').forEach(section => revealObserver.observe(section));

const canvas = document.querySelector('#particles');
const context = canvas.getContext('2d');
let particles = [];
let heroParticleFrame = 0;
function resizeCanvas() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = canvas.clientWidth * ratio;
  canvas.height = canvas.clientHeight * ratio;
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  const particleCount = innerWidth < 600 ? 32 : (innerWidth < 1000 ? 55 : 80);
  particles = Array.from({ length: particleCount }, () => ({
    x: Math.random() * canvas.clientWidth,
    y: Math.random() * canvas.clientHeight,
    radius: Math.random() * 1.4 + 0.3,
    speed: Math.random() * 0.16 + 0.04
  }));
}
function drawParticles() {
  context.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
  particles.forEach(particle => {
    context.beginPath();
    context.fillStyle = root.dataset.theme === 'light' ? 'rgba(92, 104, 119, 0.19)' : 'rgba(214, 224, 239, 0.34)';
    context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
    context.fill();
    if (!reducedMotion) {
      particle.y -= particle.speed;
      if (particle.y < 0) particle.y = canvas.clientHeight;
    }
  });
  if (!reducedMotion && !document.hidden && !document.body.classList.contains('intro-active')) heroParticleFrame = requestAnimationFrame(drawParticles);
}
resizeCanvas();
drawParticles();
window.addEventListener('resize', resizeCanvas);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) cancelAnimationFrame(heroParticleFrame);
  else if (!reducedMotion) drawParticles();
});

const ambientCanvas = document.querySelector('#site-particles');
const ambientContext = ambientCanvas.getContext('2d');
let ambientParticles = [];
let ambientFrame = 0;
function resizeAmbientParticles() {
  const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
  ambientCanvas.width = Math.round(innerWidth * ratio);
  ambientCanvas.height = Math.round(innerHeight * ratio);
  ambientContext.setTransform(ratio, 0, 0, ratio, 0, 0);
  const count = innerWidth < 600 ? 14 : (innerWidth < 1000 ? 24 : 36);
  ambientParticles = Array.from({ length: count }, () => ({
    x: Math.random() * innerWidth,
    y: Math.random() * innerHeight,
    r: Math.random() * 1.15 + .35,
    vx: (Math.random() - .5) * .22,
    vy: (Math.random() - .5) * .22
  }));
  drawAmbientParticles();
}
function drawAmbientParticles() {
  if (!ambientCanvas || !ambientContext) return;
  cancelAnimationFrame(ambientFrame);
  const light = root.dataset.theme === 'light';
  const particleFill = light ? 'rgba(129, 75, 82, 0.16)' : 'rgba(205, 179, 187, 0.22)';
  const redFill = light ? 'rgba(169, 46, 58, 0.12)' : 'rgba(255, 75, 85, 0.18)';
  const lineColor = light ? '176, 89, 99' : '213, 78, 91';
  ambientContext.clearRect(0, 0, innerWidth, innerHeight);
  ambientParticles.forEach((particle, i) => {
    if (!reducedMotion && !document.hidden) {
      particle.x += particle.vx; particle.y += particle.vy;
      if (particle.x < -5) particle.x = innerWidth + 5;
      if (particle.x > innerWidth + 5) particle.x = -5;
      if (particle.y < -5) particle.y = innerHeight + 5;
      if (particle.y > innerHeight + 5) particle.y = -5;
    }
    ambientContext.beginPath();
    ambientContext.fillStyle = i % 4 === 0 ? redFill : particleFill;
    ambientContext.arc(particle.x, particle.y, particle.r, 0, Math.PI * 2);
    ambientContext.fill();
    for (let j = i + 1; j < ambientParticles.length; j += 1) {
      const other = ambientParticles[j];
      const dx = particle.x - other.x;
      const dy = particle.y - other.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 112) {
        ambientContext.beginPath();
        ambientContext.strokeStyle = `rgba(${lineColor}, ${(1 - distance / 112) * (light ? .07 : .095)})`;
        ambientContext.lineWidth = .65;
        ambientContext.moveTo(particle.x, particle.y);
        ambientContext.lineTo(other.x, other.y);
        ambientContext.stroke();
      }
    }
  });
  if (!reducedMotion && !document.hidden && !document.body.classList.contains('intro-active')) ambientFrame = requestAnimationFrame(drawAmbientParticles);
}
resizeAmbientParticles();
window.addEventListener('resize', resizeAmbientParticles, { passive: true });
document.addEventListener('portfolio:intro-finished', () => {
  drawAmbientParticles();
  if (!reducedMotion) drawParticles();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { cancelAnimationFrame(ambientFrame); cancelAnimationFrame(heroParticleFrame); }
  else drawAmbientParticles();
});

const filters = document.querySelectorAll('.filter-button');
const caseCards = [...document.querySelectorAll('.case-card')];
const search = document.querySelector('#caseSearch');
const count = document.querySelector('#caseCount');
const emptyState = document.querySelector('#noCases');
let activeFilter = 'all';
function updateCases() {
  const query = search.value.trim().toLowerCase();
  let shown = 0;
  caseCards.forEach(card => {
    const category = card.dataset.category;
    const severity = card.dataset.severity;
    const matchesFilter = activeFilter === 'all' || category === activeFilter || severity === activeFilter;
    const matchesQuery = !query || card.dataset.search.toLowerCase().includes(query);
    card.hidden = !(matchesFilter && matchesQuery);
    if (!card.hidden) shown += 1;
  });
  count.textContent = `${shown} case ${shown === 1 ? 'study' : 'studies'}`;
  emptyState.hidden = shown !== 0;
}

const terminalCommands = {
  whoami: 'Akash Wani | Security Engineer | Pune, India\nFocus: Application Security, IAM / PAM, and VAPT.',
  skills: 'Application and API security\nAndroid and iOS security assessments\nNetwork penetration testing and vulnerability assessment\nSAST and Java secure code review\nIAM, PAM, IGA, MIM, RBAC, Active Directory, and ADCS',
  tools: 'Burp Suite Professional · OWASP ZAP · Postman · SQLMap\nNmap · Wireshark · Nessus\nMobSF · Frida · ADB · APKTool · Genymotion\nSonarQube · Java · Bash · Python',
  experience: 'Security Engineer | Assimilate Technologies | Jan 2026–Present\nEnterprise IAM/PAM project · 10+ offline deployment test cycles\n\nSecurity Engineer | Brain Vision Technology | Nov 2023–Jan 2026\nWeb, API, Android, iOS, and network testing · SAST · 15+ applications · 20+ VAPT reports',
  help: 'Available profile commands: whoami, skills, tools, experience, help.\nThis is a read-only profile explorer; it does not run shell commands.'
};
const terminalForm = document.querySelector('#terminalForm');
const terminalInput = document.querySelector('#terminalInput');
const terminalOutput = document.querySelector('#terminalOutput');
function runProfileCommand(command) {
  const normalized = command.trim().toLowerCase().replace(/^\$\s*/, '');
  terminalOutput.textContent = terminalCommands[normalized] || `Unknown profile command: ${normalized || '(empty)'}\nType help to see available commands.`;
  terminalInput.value = '';
}
terminalForm.addEventListener('submit', event => {
  event.preventDefault();
  runProfileCommand(terminalInput.value);
});
document.querySelectorAll('[data-terminal-command]').forEach(button => button.addEventListener('click', () => {
  runProfileCommand(button.dataset.terminalCommand);
}));

const skillsByCategory = {
  'web-api': {
    tools: ['Burp Suite Professional', 'OWASP ZAP', 'Postman', 'SQLMap'],
    activities: ['Web and API VAPT across black-box, grey-box, and white-box scopes.', 'Authentication and authorization testing, including JWT, MFA, RBAC, IDOR, and BOLA.', 'OWASP Top 10 coverage and remediation retesting.']
  },
  mobile: {
    tools: ['MobSF', 'Frida', 'ADB', 'APKTool', 'Genymotion'],
    activities: ['Android and iOS application security assessments.', 'Manifest, exported component, and iOS ATS configuration reviews.', 'Certificate pinning and root-detection assessments.']
  },
  network: {
    tools: ['Nmap', 'Wireshark', 'Nessus'],
    activities: ['Network penetration testing and vulnerability assessment.', 'Port and service discovery, exposure review, and evidence reporting.', 'Remediation verification after fixes.']
  },
  sast: {
    tools: ['SonarQube', 'Java secure code review'],
    activities: ['Static application security testing.', 'Java source review for common security weaknesses.', 'Finding triage and developer-focused remediation notes.']
  },
  identity: {
    tools: ['IAM', 'PAM', 'IGA', 'MIM', 'RBAC', 'Active Directory', 'ADCS'],
    activities: ['Authentication, MFA, authorization, and tenant isolation testing.', 'Privileged access, vault, identity governance, and machine identity workflows.', 'Certificate management and more than 10 offline deployment test cycles.']
  }
};
const explorerTools = document.querySelector('#explorerTools');
const explorerActivities = document.querySelector('#explorerActivities');
function renderSkillCategory(category) {
  const data = skillsByCategory[category];
  if (!data) return;
  explorerTools.replaceChildren(...data.tools.map(tool => {
    const tag = document.createElement('span');
    tag.textContent = tool;
    return tag;
  }));
  explorerActivities.replaceChildren(...data.activities.map(activity => {
    const item = document.createElement('li');
    item.textContent = activity;
    return item;
  }));
  document.querySelectorAll('.explorer-tab').forEach(button => {
    const active = button.dataset.skill === category;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
}
document.querySelectorAll('.explorer-tab').forEach(button => button.addEventListener('click', () => renderSkillCategory(button.dataset.skill)));
renderSkillCategory('web-api');

filters.forEach(button => button.addEventListener('click', () => {
  activeFilter = button.dataset.filter;
  filters.forEach(filter => {
    const selected = filter === button;
    filter.classList.toggle('active', selected);
    filter.setAttribute('aria-pressed', String(selected));
  });
  updateCases();
}));
search.addEventListener('input', updateCases);
updateCases();

const statObserver = new IntersectionObserver(entries => entries.forEach(entry => {
  if (!entry.isIntersecting) return;
  const stat = entry.target;
  statObserver.unobserve(stat);
  const target = Number(stat.dataset.count || 0);
  if (reducedMotion) { stat.firstChild.textContent = String(target); return; }
  const start = performance.now();
  const duration = 760;
  function countFrame(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    stat.firstChild.textContent = String(Math.round(target * eased));
    if (progress < 1) requestAnimationFrame(countFrame);
  }
  requestAnimationFrame(countFrame);
}), { threshold: .6 });
document.querySelectorAll('.hero-stats [data-count]').forEach(stat => statObserver.observe(stat));

const copyEmailButton = document.querySelector('#copyEmail');
const copyEmailStatus = document.querySelector('#copyEmailStatus');
const emailAddress = 'Akashwani.sit.comp@gmail.com';
copyEmailButton.addEventListener('click', async () => {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(emailAddress);
    } else {
      const temporary = document.createElement('textarea');
      temporary.value = emailAddress;
      temporary.setAttribute('readonly', '');
      temporary.style.position = 'fixed'; temporary.style.opacity = '0';
      document.body.appendChild(temporary); temporary.select();
      const copied = document.execCommand('copy'); temporary.remove();
      if (!copied) throw new Error('Clipboard copy was unavailable');
    }
    copyEmailStatus.textContent = 'Email copied to clipboard.';
  } catch (error) {
    copyEmailStatus.textContent = 'Could not copy automatically. Select the email address above to copy it.';
  }
});

const scrollProgress = document.querySelector('#scrollProgress');
const backToTop = document.querySelector('#backToTop');
let scrollUiFrame = 0;
function updateScrollUi() {
  scrollUiFrame = 0;
  const range = document.documentElement.scrollHeight - innerHeight;
  const progress = range > 0 ? Math.min(1, Math.max(0, scrollY / range)) : 0;
  scrollProgress.style.transform = `scaleX(${progress})`;
  backToTop.classList.toggle('visible', scrollY > 360);
}
window.addEventListener('scroll', () => {
  if (!scrollUiFrame) scrollUiFrame = requestAnimationFrame(updateScrollUi);
}, { passive: true });
window.addEventListener('resize', updateScrollUi, { passive: true });
updateScrollUi();

const cursorGlow = document.querySelector('#cursorGlow');
if (!reducedMotion && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  let cursorFrame = 0;
  let pointerX = 0;
  let pointerY = 0;
  cursorGlow.hidden = false;
  window.addEventListener('pointermove', event => {
    pointerX = event.clientX; pointerY = event.clientY;
    if (!cursorFrame) cursorFrame = requestAnimationFrame(() => {
      cursorGlow.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0)`;
      cursorGlow.classList.add('visible');
      cursorFrame = 0;
    });
  }, { passive: true });
  document.addEventListener('pointerover', event => {
    if (event.target.closest('a,button,input,textarea')) cursorGlow.classList.add('interactive');
  });
  document.addEventListener('pointerout', event => {
    if (event.target.closest('a,button,input,textarea') && !event.relatedTarget?.closest?.('a,button,input,textarea')) cursorGlow.classList.remove('interactive');
  });
  document.addEventListener('pointerout', event => {
    if (!event.relatedTarget) cursorGlow.classList.remove('visible');
  });
}

document.querySelector('#contactForm').addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const email = 'Akashwani.sit.comp@gmail.com';
  const subject = encodeURIComponent(`Security enquiry from ${data.get('name')}`);
  const body = encodeURIComponent(`${data.get('message')}\nReply to: ${data.get('email')}`);
  window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
});
