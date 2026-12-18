/**
 * Hero: título no efeito Matrix (cada letra procura até travar), glitch no DEV,
 * terminal digitando e rabisco entrando em sequência.
 */
import { gsap } from 'gsap';
import { initCodeRain } from './codeRain';
import { navIntro } from './navIntro';
import { wait, $, split, blank, decodeWave } from './textfx';

// só em desenvolvimento: deixa o GSAP acessível no console para depurar a abertura
if (import.meta.env.DEV) (window as unknown as { gsap: typeof gsap }).gsap = gsap;


/** Carregamento estilo terminal: spinner + barra de progresso + %, com umas "travadinhas" realistas. */
function loadBar(p: HTMLElement, ms = 1500) {
  const spin = $('[data-spin]', p), bar = $('[data-bar]', p), pct = $('[data-pct]', p);
  const frames = '⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏';
  const N = 16;
  return new Promise<void>((done) => {
    const t0 = performance.now();
    let f = 0;
    const tick = () => {
      const t = Math.min((performance.now() - t0) / ms, 1);
      // curva com duas pausas (como build de verdade) e final rápido
      const v = t < .35 ? t / .35 * .42 : t < .55 ? .42 + (t - .35) * .2 : t < .8 ? .46 + (t - .55) / .25 * .4 : .86 + (t - .8) / .2 * .14;
      const fill = Math.round(v * N);
      if (spin) spin.textContent = frames[f++ % frames.length];
      if (bar) bar.textContent = `[${'█'.repeat(fill)}${'░'.repeat(N - fill)}]`;
      if (pct) pct.textContent = `${Math.round(v * 100)}%`;
      t < 1 ? setTimeout(tick, 70) : done();
    };
    tick();
  });
}

/** Largura real do texto = soma das letras (o bloco em si estica até a largura do título). */
const textWidth = (el: HTMLElement) => [...el.children].reduce((w, c) => w + c.getBoundingClientRect().width, 0);

/** Aumenta o DEV até fechar exatamente a largura do FRONT-END (mesma borda nos dois lados). */
function fit(dev: HTMLElement, fe: HTMLElement) {
  dev.style.fontSize = '';
  const fs = parseFloat(getComputedStyle(dev).fontSize);
  const parentFs = parseFloat(getComputedStyle(dev.parentElement!).fontSize);
  dev.style.fontSize = `${(fs * textWidth(fe)) / textWidth(dev) / parentFs}em`;
}

async function type(el: HTMLElement, text: string, speed = 60) {
  for (let i = 1; i <= text.length; i++) { el.textContent = text.slice(0, i); await wait(speed + Math.random() * speed * 0.6); }
}

/**
 * ABERTURA (~0,8s até o texto):
 *   0,0  tela toda preta (cortina), rolagem travada
 *   0,05 cortina some → foto aparece CENTRALIZADA, desfocada, e vai ganhando nitidez
 *   0,35 foto desliza pro lugar dela (desktop: pra direita · celular: sobe) e já vai "puxando pra trás"
 *   0,8  neons acendem → resolve a promessa (o texto começa) enquanto a foto termina de assentar
 */
function intro(hero: HTMLElement) {
  return new Promise<void>((textStart) => {
    const root = document.documentElement;
    const curtain = $('[data-curtain]');
    const stage = $('.hero__stage', hero)!;
    const photo = $('.hero__photo', hero)!;
    const desk = matchMedia('(min-width: 1024px)').matches;

    root.classList.add('intro-live', 'intro-lock');
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    scrollTo(0, 0);

    // deslocamento que coloca o ROSTO no centro da tela (rosto ≈ 50% × 40% da foto)
    const r = stage.getBoundingClientRect();
    const fy = desk ? 0.4 : 0.36;
    const off = { x: desk ? innerWidth / 2 - (r.left + r.width * 0.5) : 0, y: innerHeight / 2 - (r.top + r.height * fy) };

    const unlock = () => { root.classList.remove('intro-lock'); curtain?.remove(); };
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: unlock });

    tl.set(stage, { x: off.x, y: off.y, scale: 1.18, transformOrigin: `50% ${fy * 100}%` }, 0)
      .set($('.hero__term', hero), { autoAlpha: 0 }, 0)
      .fromTo(photo, { filter: 'blur(16px)' }, { filter: 'blur(0px)', duration: 0.8, ease: 'expo.out' }, 0.05)
      .to(curtain, { opacity: 0, duration: 0.45, ease: 'power2.out' }, 0.05)
      // puxa pro lado…
      .to(stage, { x: 0, y: 0, duration: 0.7, ease: 'expo.inOut' }, 0.35)
      // …e, já no meio do caminho, puxa pra trás
      .to(stage, { scale: 1, duration: 0.6, ease: 'expo.inOut' }, 0.6)
      .from(hero.querySelectorAll('.hero__neon'), { opacity: 0, duration: 0.8, ease: 'power2.out', stagger: 0.08 }, 0.8)
      .to($('.hero__term', hero), { autoAlpha: 1, duration: 0.15 }, 0.8)
      .add(() => textStart(), 0.8);

    // o menu fica escondido até o texto todo terminar (ver initHero)
    gsap.set('.nav__bar', { autoAlpha: 0 });

    // se a janela mudar de tamanho no meio da abertura, pula pro fim
    addEventListener('resize', () => { if (tl.isActive()) tl.progress(1); }, { once: true });
  });
}

export async function initHero() {
  const hero = $('.hero');
  const dev = $('[data-scramble="DEV"]');
  const fe = $('[data-fit]');
  if (!hero || !dev || !fe) return;

  const motion = document.documentElement.classList.contains('js-anim');

  // espera as fontes do título de verdade (as larguras das letras dependem delas)
  await Promise.all([
    document.fonts.load('900 1em "Big Shoulders Display"'),
    document.fonts.load('700 1em "JetBrains Mono"'),
  ]).catch(() => {});
  await document.fonts.ready;
  // se a aba ainda não tem layout (largura 0), espera o próximo quadro
  while (!dev.getBoundingClientRect().width) await wait(50);

  const devChars = split(dev);
  const feChars = split(fe);
  fit(dev, fe);
  const title = $('.hero__title', hero);
  addEventListener('resize', () => fit(dev, fe), { passive: true });

  if (!motion) {
    // sem animação: tudo já vem escrito no HTML, só mostra
    title?.classList.add('is-ready');
    return;
  }

  // prepara: terminal vazio e letras do título em branco (guardando a letra final de cada uma)
  const termParts = [...hero.querySelectorAll<HTMLElement>('.hero__term [data-type]')];
  termParts.forEach((p) => (p.textContent = ''));
  blank([...devChars, ...feChars]);

  // ---------- Abertura ----------
  await intro(hero);

  // ---------- Texto, um atrás do outro ----------
  const rain = $<HTMLCanvasElement>('[data-rain]', hero);
  if (rain) initCodeRain(rain);

  // 1) terminal digita a linha inteira (bem rápido)
  for (const p of termParts) await type(p, p.dataset.type ?? '', 6);
  // o cursor fica piscando no fim do "npm run dev" (pra sempre)
  await wait(80);
  // 2) DEV e FRONT-END em "onda": todas as letras embaralham juntas e travam da esquerda
  //    pra direita; o FRONT-END começa logo depois do DEV, sobrepondo
  title?.classList.add('is-ready');
  const devDone = decodeWave(devChars, { first: 200, step: 90 });
  await wait(160);
  await decodeWave(feChars, { first: 220, step: 45 });
  await devDone;
  // 3) terminou o FRONT-END → o grafite risca embaixo e o menu já começa a descer
  $('.hero__strike', hero)?.classList.add('is-on');
  // o menu desce com a bolinha de fogo → puxa FORASTEIRA → abre inteiro (medido agora, no tamanho atual)
  navIntro()?.timeScale(1.6);
  // 4) junto com o menu: carregamento curtinho (spinner + barra) → ready
  await wait(350);
  const ok = $('[data-ok]', hero);
  if (ok) {
    ok.classList.add('is-on', 'is-loading');
    await loadBar(ok, 700);
    ok.classList.remove('is-loading');
  }

  // glitch de tempos em tempos e ao passar o mouse no título
  const glitch = () => { dev.classList.add('is-glitch'); setTimeout(() => dev.classList.remove('is-glitch'), 450); };
  const loop = () => setTimeout(() => { glitch(); loop(); }, 4000 + Math.random() * 4000);
  setTimeout(glitch, 1200); loop();

  $('.hero__title', hero)?.addEventListener('pointerenter', glitch);
}
