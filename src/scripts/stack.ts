/**
 * STACK
 *  - Recorte da frente de cada pasta (como na referência): topo alto à esquerda, desce numa
 *    curva suave e continua mais baixo à direita. Desenhado em px no tamanho real (cantos
 *    sempre redondos) e refeito quando a pasta muda de tamanho. O mesmo caminho vira o brilho
 *    da borda (svg .fd__edge). Sem JS: fica um retângulo arredondado.
 *  - Entrada única: quando a seção aparece, o título sobe, as pastas sobem uma atrás da outra
 *    e os cartões saem de dentro delas. Roda uma vez e acabou.
 */
import { $ } from './textfx';

function frontPath(w: number, h: number, r: number) {
  const dy = h * 0.2;          // quanto o lado direito é mais baixo
  const x1 = w * 0.5;          // onde começa a descida
  const cw = w * 0.16;         // largura da curva
  const rr = Math.min(r, dy);  // canto de cima à direita (no degrau de baixo)
  return [
    `M0 ${r}`, `A${r} ${r} 0 0 1 ${r} 0`,
    `H${x1}`,
    `C${x1 + cw * 0.55} 0 ${x1 + cw * 0.45} ${dy} ${x1 + cw} ${dy}`,
    `H${w - rr}`, `A${rr} ${rr} 0 0 1 ${w} ${dy + rr}`,
    `V${h - r}`, `A${r} ${r} 0 0 1 ${w - r} ${h}`,
    `H${r}`, `A${r} ${r} 0 0 1 0 ${h - r}`, 'Z',
  ].join(' ');
}

function shapeFronts(sec: HTMLElement) {
  const fronts = [...sec.querySelectorAll<HTMLElement>('[data-fd-front]')];
  const draw = (el: HTMLElement) => {
    const w = el.offsetWidth, h = el.offsetHeight;
    if (!w || !h) return;
    const r = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 24;
    const d = frontPath(w, h, r);
    el.style.clipPath = `path('${d}')`;
    const svg = el.querySelector('svg.fd__edge');
    svg?.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg?.querySelector('path')?.setAttribute('d', d);
  };
  const ro = new ResizeObserver((entries) => entries.forEach((e) => draw(e.target as HTMLElement)));
  fronts.forEach((el) => { draw(el); ro.observe(el); });
}

export function initStack() {
  const sec = $('[data-stack]');
  if (!sec) return;
  shapeFronts(sec);

  if (!document.documentElement.classList.contains('js-anim')) return; // sem animação: já está tudo no lugar
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    sec.classList.add('is-in');
    // terminada a entrada, o hover dos cartões volta ao tempo normal (sem os atrasos da entrada)
    setTimeout(() => sec.classList.add('is-done'), 1800);
  }, { rootMargin: '0px 0px -15% 0px' });
  io.observe(sec);
}
