/**
 * MANIFESTO — a entrada acompanha a rolagem (scrub): conforme a pessoa desce, as 3 linhas
 * saem do desfoque uma atrás da outra e, no fim, o grafite risca "realidades" e "visuais.".
 * Começa assim que o topo da seção aparece embaixo da tela e termina com a frase perto do centro.
 * Subindo a página, volta junto.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $ } from './textfx';

gsap.registerPlugin(ScrollTrigger);

export function initManifesto() {
  const sec = $('[data-manifesto]');
  if (!sec || !document.documentElement.classList.contains('js-anim')) return; // sem animação: já está tudo no lugar

  const lines = sec.querySelectorAll<HTMLElement>('[data-mf-in]');
  const title = $('.mf__title', sec);
  const strokes = sec.querySelectorAll('.mf__spray path:not(.drip)');
  const drips = sec.querySelectorAll('.mf__spray .drip');

  gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: title ?? sec,
      start: 'top 98%',     // topo da frase acabou de aparecer embaixo da tela
      // frase quase no centro → tudo pronto; mas nunca depois do fim da página
      // (enquanto ela for a última seção, a rolagem acaba antes disso e o grafite ficaria pela metade)
      end: () => {
        const r = (title ?? sec).getBoundingClientRect();
        const centerAt55 = scrollY + r.top + r.height / 2 - innerHeight * 0.55;
        return Math.min(centerAt55, ScrollTrigger.maxScroll(window) - 2);
      },
      invalidateOnRefresh: true,
      scrub: 0.5,           // segue a rolagem com uma suavizada
    },
  })
    .to(lines, {
      opacity: 1, y: 0, scale: 1, filter: 'blur(0px)', letterSpacing: '.005em',
      duration: 1, ease: 'power2.out', stagger: 0.35,
    })
    .to(strokes, { strokeDashoffset: 0, duration: 0.45, stagger: 0.15 }, '-=0.15')
    .to(drips, { strokeDashoffset: 0, duration: 0.4, stagger: 0.1 }, '-=0.2');
}
