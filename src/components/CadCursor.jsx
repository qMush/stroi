'use client';
import { useEffect, useRef } from 'react';
import { gsap, isFinePointer, prefersReducedMotion } from '@/lib/motion';

// Курсор-перекрестие как в CAD + магнитные кнопки ([data-magnetic], a, button)
export default function CadCursor() {
  const hRef = useRef(null);
  const vRef = useRef(null);
  const boxRef = useRef(null);
  const labelRef = useRef(null);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!isFinePointer()) return;
    const reduced = prefersReducedMotion();
    document.documentElement.classList.add('has-cad-cursor');
    gsap.set(wrapRef.current, { autoAlpha: 1 });

    const xH = gsap.quickTo(hRef.current, 'y', { duration: 0.12, ease: 'power3' });
    const yV = gsap.quickTo(vRef.current, 'x', { duration: 0.12, ease: 'power3' });
    const bx = gsap.quickTo(boxRef.current, 'x', { duration: 0.18, ease: 'power3' });
    const by = gsap.quickTo(boxRef.current, 'y', { duration: 0.18, ease: 'power3' });
    const lx = gsap.quickTo(labelRef.current, 'x', { duration: 0.22, ease: 'power3' });
    const ly = gsap.quickTo(labelRef.current, 'y', { duration: 0.22, ease: 'power3' });

    let magnet = null;
    let hovering = false;

    const release = () => {
      if (magnet) gsap.to(magnet, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.4)' });
      magnet = null;
    };

    const onMove = (e) => {
      const { clientX: x, clientY: y } = e;
      xH(y);
      yV(x);
      bx(x);
      by(y);
      lx(x + 16);
      ly(y + 14);
      labelRef.current.textContent = `X ${String(Math.round(x)).padStart(4, '0')}  Y ${String(Math.round(y + window.scrollY)).padStart(5, '0')}`;

      const target = e.target.closest?.('[data-magnetic], a, button, [role="button"], input, label, summary');
      const isHover = !!target;
      if (isHover !== hovering) {
        hovering = isHover;
        gsap.to(boxRef.current, { scale: isHover ? 2.6 : 1, borderColor: isHover ? '#F26B1D' : '#0F1F3D', duration: 0.3 });
        gsap.to([hRef.current, vRef.current], { opacity: isHover ? 0.25 : 1, duration: 0.3 });
      }

      const m = reduced ? null : e.target.closest?.('[data-magnetic]');
      if (m !== magnet) {
        release();
        magnet = m;
      }
      if (magnet) {
        const r = magnet.getBoundingClientRect();
        const dx = x - (r.left + r.width / 2);
        const dy = y - (r.top + r.height / 2);
        gsap.to(magnet, { x: dx * 0.3, y: dy * 0.35, duration: 0.4, ease: 'power3.out' });
      }
    };
    const onLeave = () => gsap.to(wrapRef.current, { autoAlpha: 0, duration: 0.2 });
    const onEnter = () => gsap.to(wrapRef.current, { autoAlpha: 1, duration: 0.2 });
    const onDown = () => gsap.to(boxRef.current, { scale: 0.6, duration: 0.15, yoyo: true, repeat: 1 });

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown);
    document.addEventListener('mouseleave', onLeave);
    document.addEventListener('mouseenter', onEnter);
    return () => {
      document.documentElement.classList.remove('has-cad-cursor');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      document.removeEventListener('mouseleave', onLeave);
      document.removeEventListener('mouseenter', onEnter);
    };
  }, []);

  return (
    <div ref={wrapRef} className="pointer-events-none fixed inset-0 z-[90] invisible opacity-0 mix-blend-multiply" aria-hidden="true">
      <div ref={hRef} className="absolute left-0 top-0 h-px w-full bg-ink/35" />
      <div ref={vRef} className="absolute left-0 top-0 h-full w-px bg-ink/35" />
      <div
        ref={boxRef}
        className="absolute left-0 top-0 -ml-[7px] -mt-[7px] h-[14px] w-[14px] border border-ink"
      />
      <div ref={labelRef} className="absolute left-0 top-0 whitespace-pre bg-white/80 px-1.5 py-0.5 font-mono text-[10px] tracking-wider text-ink" />
    </div>
  );
}
