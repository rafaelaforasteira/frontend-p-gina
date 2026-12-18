/**
 * MANIFESTO — entrada única: quando a frase aparece na tela, roda uma vez e acabou
 * (não acompanha a rolagem, não volta ao subir):
 *   linha 1 → linha 2 (cada uma surgindo do desfoque) → grafite em "realidades" e "visuais." → subheadline
 */
import { wait, $ } from './textfx';

export function initManifesto() {
  const sec = $('[data-manifesto]');
  if (!sec || !document.documentElement.classList.contains('js-anim')) return; // sem animação: já está tudo no lugar

  const title = $('.mf__title', sec) ?? sec;
  const lines = [...sec.querySelectorAll<HTMLElement>('[data-mf-in]')];
  const vis = [...sec.querySelectorAll<HTMLElement>('.mf__vis')];

  const run = async () => {
    for (const l of lines) {
      l.classList.add('is-in');
      await wait(220);
    }
    await wait(450);
    for (const v of vis) {
      v.classList.add('is-drawn');
      await wait(160);
    }
    // a subheadline só entra com a headline já completa (linhas assentadas e grafite riscado)
    await wait(550);
    $('[data-mf-sub]', sec)?.classList.add('is-in');
  };

  // dispara assim que a frase entra um pouco na tela (12% acima da borda de baixo)
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    run();
  }, { rootMargin: '0px 0px -12% 0px' });
  io.observe(title);
}
