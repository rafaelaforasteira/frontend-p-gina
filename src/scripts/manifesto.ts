/**
 * MANIFESTO — entra quando a seção aparece na tela (uma vez só):
 *   linha 1 → linha 2 → linha 3 (cada uma surgindo do desfoque) → grafite em "realidades" e "visuais."
 */
import { wait, $ } from './textfx';

export function initManifesto() {
  const sec = $('[data-manifesto]');
  if (!sec || !document.documentElement.classList.contains('js-anim')) return; // sem animação: já está tudo no lugar

  const lines = [...sec.querySelectorAll<HTMLElement>('[data-mf-in]')];
  const vis = [...sec.querySelectorAll<HTMLElement>('.mf__vis')];

  const run = async () => {
    for (const l of lines) {
      l.classList.add('is-in');
      await wait(320);
    }
    await wait(800);
    for (const v of vis) {
      v.classList.add('is-drawn');
      await wait(220);
    }
  };

  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    run();
  }, { threshold: 0.4 });
  io.observe(sec);
}
