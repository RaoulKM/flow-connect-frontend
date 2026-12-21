import { createContext, useContext, useEffect, useRef } from 'react';
import { useLocation } from 'react-router';
import { motion, useReducedMotion } from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, useGSAP);
export { gsap, ScrollTrigger, useGSAP };

const MotionOn = createContext(true);
export const useMotionOn = () => useContext(MotionOn);
/** Mouvement actif, sauf si l'appareil demande de réduire les animations. */
export function MotionPreference({ children }) {
  const on = !useReducedMotion();
  const { pathname } = useLocation();
  useEffect(() => {
    if (!on) return;
    const lenis = new Lenis({ autoRaf: false });
    const frame = (time) => lenis.raf(time * 1000); // GSAP compte en secondes, Lenis en millisecondes.
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(frame);
    gsap.ticker.lagSmoothing(0);
    return () => { gsap.ticker.remove(frame); lenis.destroy(); };
  }, [on, pathname]);
  // Un seul écouteur : la lumière suit le pointeur sur l'élément .glow survolé.
  const light = (e) => {
    const el = e.target.closest('.glow');
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', e.clientX - r.left + 'px');
    el.style.setProperty('--my', e.clientY - r.top + 'px');
  };
  return <MotionOn.Provider value={on}><div className={on ? 'motion-on' : 'motion-off'} onPointerMove={on ? light : undefined}>{children}</div></MotionOn.Provider>;
}

/** Apparition au défilement : le contenu sort du flou, comme mis au point par la lumière. */
export function Reveal({ children, delay = 0, className = '', amount = 0.2 }) {
  if (!useMotionOn()) return <div className={className}>{children}</div>;
  return <motion.div className={className} initial={{ opacity: 0, y: 46, filter: 'blur(14px)' }} whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }} viewport={{ once: true, amount }} transition={{ duration: 0.9, delay, ease: [0.2, 0.7, 0.2, 1] }}>{children}</motion.div>;
}

/** Titre révélé mot à mot derrière un masque ; lu d'un bloc par les lecteurs d'écran. */
export function Headline({ lines, delay = 0.15 }) {
  const on = useMotionOn();
  let n = 0;
  return (
    <h1 aria-label={lines.join(' ')}>
      {lines.map((line) => <span key={line} className="headline-line" aria-hidden="true">{line.split(' ').map((w) => <span key={w + n} className="mask"><motion.span initial={on ? { y: '115%' } : false} animate={{ y: 0 }} transition={{ duration: 0.9, delay: delay + n++ * 0.07, ease: [0.2, 0.8, 0.2, 1] }}>{w}&nbsp;</motion.span></span>)}</span>)}
    </h1>
  );
}

/** Deux rubans de lignes convergent vers l'anneau ; chaque point lumineux est un pointage qui rejoint le registre. */
export function FlowField() {
  const ref = useRef();
  const on = useMotionOn();
  useEffect(() => {
    const canvas = ref.current, ctx = canvas.getContext('2d');
    const small = innerWidth < 800, LINES = small ? 34 : 84, STEPS = small ? 30 : 46;
    const dots = Array.from({ length: small ? 60 : 190 }, () => ({ side: Math.random() < 0.5 ? 0 : 1, u: Math.random(), s: Math.random(), v: 0.0005 + Math.random() * 0.0011, r: 0.8 + Math.random() * 1.5 }));
    let W, H, frame, visible = true;
    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    // s : avancée du bord (0) vers l'anneau (1). u : place de la ligne dans le ruban.
    const point = (side, u, s, time) => {
      const open = (1 - s) ** 0.85, p = side * 1.9;
      const twist = Math.cos(s * 4.3 + p + time * 0.22);
      const y = Math.sin(s * 5.1 + p + u * 1.5 + time * 0.16) * 0.2 + (u - 0.5) * 0.85 * twist;
      const x = (s * 1.08 - 0.08) * 0.5;
      return [(side ? 1 - x : x) * W, H * 0.5 + y * open * H * 0.72 + (side ? -1 : 1) * open * H * 0.12];
    };
    function draw(now) {
      const time = on ? now / 1000 : 8;
      ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = ctx.fillStyle = '#fff';
      ctx.lineWidth = 0.7;
      for (const side of [0, 1]) for (let i = 0; i < LINES; i++) {
        const u = i / (LINES - 1);
        ctx.globalAlpha = 0.07 + 0.2 * Math.abs(Math.sin(u * 7 + side)) ** 2;
        ctx.beginPath();
        for (let k = 0; k <= STEPS; k++) ctx.lineTo(...point(side, u, k / STEPS, time));
        ctx.stroke();
      }
      for (const d of dots) {
        if (on) { d.s += d.v * (0.6 + d.s * 2.4); if (d.s > 1) { d.s = 0; d.u = Math.random(); } }
        const [x, y] = point(d.side, d.u, d.s, time);
        ctx.globalAlpha = Math.min(1, d.s * 6) * (1 - d.s ** 5);
        ctx.beginPath(); ctx.arc(x, y, d.r, 0, 7); ctx.fill();
      }
      if (on && visible) frame = requestAnimationFrame(draw);
    }
    const restart = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(draw); };
    const ro = new ResizeObserver(() => { size(); restart(); });
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) restart(); });
    size(); ro.observe(canvas); io.observe(canvas);
    return () => { visible = false; cancelAnimationFrame(frame); ro.disconnect(); io.disconnect(); };
  }, [on]);
  return <canvas ref={ref} className="flow-field" aria-hidden="true" />;
}
