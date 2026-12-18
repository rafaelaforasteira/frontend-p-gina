/**
 * Efeitos de texto compartilhados (hero e manifesto).
 */
export const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
export const $ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => root.querySelector<T>(s);

function makeChar(c: string) {
  const s = document.createElement('span');
  s.className = 'ch';
  s.textContent = c;
  return s;
}

/** Trava a largura de cada letra (em em) para nada "pular" enquanto o efeito troca os caracteres. */
function lock(el: HTMLElement, chars: HTMLElement[]) {
  const fs = parseFloat(getComputedStyle(el).fontSize);
  chars.forEach((s) => (s.style.width = `${s.getBoundingClientRect().width / fs}em`));
}

/** Quebra o texto em <span class="ch"> (uma linha só, sem quebra). */
export function split(el: HTMLElement) {
  const text = el.dataset.scramble ?? el.textContent ?? '';
  el.textContent = '';
  const chars = [...text].map((c) => el.appendChild(makeChar(c)));
  lock(el, chars);
  return chars;
}

/**
 * Igual ao split, mas mantendo as palavras (cada palavra num <span class="w"> sem quebra,
 * separadas por espaço de verdade) — assim o texto continua quebrando linha normalmente.
 */
export function splitWords(el: HTMLElement) {
  const words = (el.textContent ?? '').trim().split(/\s+/);
  el.textContent = '';
  const chars: HTMLElement[] = [];
  words.forEach((word, i) => {
    if (i) el.appendChild(document.createTextNode(' '));
    const w = document.createElement('span');
    w.className = 'w';
    [...word].forEach((c) => chars.push(w.appendChild(makeChar(c))));
    el.appendChild(w);
  });
  lock(el, chars);
  return chars;
}

/** Guarda a letra final de cada span e deixa em branco (para o efeito começar do zero). */
export function blank(chars: HTMLElement[]) {
  chars.forEach((c) => { c.dataset.final = c.textContent ?? ''; c.textContent = ' '; });
}

/**
 * Efeito Matrix (o mesmo clima da chuva de código do fundo): uma letra de cada vez fica
 * trocando de caractere, "procurando", até travar na letra certa; aí passa pra próxima.
 */
export const SEEK_UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>/{}[]=+#$&';
export const SEEK_LOWER = 'abcdefghijklmnopqrstuvwxyz0123456789<>/{}[]=+#$&';
/**
 * Variação "onda": todas as letras embaralham AO MESMO TEMPO e vão travando da esquerda
 * para a direita (cada uma `step` ms depois da anterior). Bem mais rápido que o decode.
 */
export function decodeWave(chars: HTMLElement[], { tick = 32, first = 220, step = 55, glyphs = SEEK_UPPER } = {}) {
  const SEEK = [...glyphs];
  const t0 = performance.now();
  chars.forEach((c) => c.classList.add('is-seek'));
  return new Promise<void>((done) => {
    const frame = () => {
      const t = performance.now() - t0;
      let left = 0;
      chars.forEach((c, i) => {
        if (!c.classList.contains('is-seek')) return;
        if (t >= first + i * step) {
          c.textContent = c.dataset.final ?? '';
          c.classList.remove('is-seek');
          c.classList.add('is-lock');
        } else {
          left++;
          c.textContent = SEEK[(Math.random() * SEEK.length) | 0];
        }
      });
      left ? setTimeout(frame, tick) : done();
    };
    frame();
  });
}

export async function decode(chars: HTMLElement[], { tick = 45, min = 6, max = 11, glyphs = SEEK_UPPER } = {}) {
  const SEEK = [...glyphs];
  for (const c of chars) {
    const final = c.dataset.final ?? '';
    const n = min + Math.floor(Math.random() * (max - min + 1));
    c.classList.add('is-seek');
    for (let k = 0; k < n; k++) {
      c.textContent = SEEK[(Math.random() * SEEK.length) | 0];
      await wait(tick);
    }
    c.textContent = final;
    c.classList.remove('is-seek');
    c.classList.remove('is-lock'); void c.offsetWidth; c.classList.add('is-lock');
  }
}
