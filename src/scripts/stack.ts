/**
 * STACK — entrada única: quando a seção aparece na tela, o título sobe, as pastas sobem
 * uma atrás da outra e os cartões saem de dentro delas. Roda uma vez e acabou.
 */
import { $ } from './textfx';

export function initStack() {
  const sec = $('[data-stack]');
  if (!sec || !document.documentElement.classList.contains('js-anim')) return; // sem animação: já está tudo no lugar

  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    sec.classList.add('is-in');
    // terminada a entrada, o hover dos cartões volta ao tempo normal (sem os atrasos da entrada)
    setTimeout(() => sec.classList.add('is-done'), 1800);
  }, { rootMargin: '0px 0px -15% 0px' });
  io.observe(sec);
}
