import React, { useEffect, useRef, useMemo } from 'react';
import { prefersReducedMotion } from '../utils/motion';
import './ScrollReveal.css';

interface ScrollRevealProps {
  children: React.ReactNode;
  scrollContainerRef?: React.RefObject<HTMLElement>;
  enableBlur?: boolean;
  baseOpacity?: number;
  baseRotation?: number;
  blurStrength?: number;
  /** Seconds between each word's reveal. Lower = snappier. */
  stagger?: number;
  containerClassName?: string;
  textClassName?: string;
  rotationEnd?: string;
  wordAnimationEnd?: string;
  style?: React.CSSProperties;
  textStyle?: React.CSSProperties;
  /** Element to render. Defaults to `h2`; use `p` when the text is body copy, not a heading. */
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'div';
}

const clamp = (v: number, min: number, max: number) => (v < min ? min : v > max ? max : v);

const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  scrollContainerRef,
  enableBlur = false,
  baseOpacity = 0.15,
  baseRotation = 3,
  blurStrength = 4,
  containerClassName = '',
  textClassName = '',
  style,
  textStyle,
  as: Tag = 'h2'
}) => {
  const containerRef = useRef<HTMLElement>(null);

  const splitText = useMemo(() => {
    const text = typeof children === 'string' ? children : '';
    return text.split(/(\s+)/).map((word, index) => {
      if (word.match(/^\s+$/)) return word;
      return (
        <span className="word" key={index}>
          {word}
        </span>
      );
    });
  }, [children]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const words = Array.from(el.querySelectorAll<HTMLElement>('.word'));
    if (words.length === 0) return;

    if (prefersReducedMotion()) {
      if (baseRotation !== 0) el.style.transform = '';
      for (let i = 0; i < words.length; i++) {
        words[i].style.opacity = '1';
        if (enableBlur) words[i].style.filter = 'none';
      }
      return;
    }

    const scroller: HTMLElement | Window =
      scrollContainerRef && scrollContainerRef.current ? scrollContainerRef.current : window;

    const count = words.length;
    const lastOpacities = new Array<string>(count).fill('');
    let lastProgress = -1;
    let raf = 0;
    let active = false;

    const applyProgress = (progress: number) => {
      if (Math.abs(progress - lastProgress) < 0.002) return;
      lastProgress = progress;

      if (baseRotation !== 0) {
        const deg = baseRotation * (1 - progress);
        el.style.transformOrigin = '0% 50%';
        el.style.transform = deg < 0.05 ? '' : `rotate(${deg.toFixed(2)}deg)`;
      }

      const spread = 0.65;
      const span = 1 - spread;
      for (let i = 0; i < count; i++) {
        const wordStart = count > 1 ? (i / (count - 1)) * spread : 0;
        const p = clamp((progress - wordStart) / span, 0, 1);
        const op = (baseOpacity + (1 - baseOpacity) * p).toFixed(2);
        if (op !== lastOpacities[i]) {
          lastOpacities[i] = op;
          words[i].style.opacity = op;
          if (enableBlur) {
            const blur = ((1 - p) * blurStrength).toFixed(1);
            words[i].style.filter = blur === '0.0' ? '' : `blur(${blur}px)`;
          }
        }
      }
    };

    const update = () => {
      raf = 0;
      const vh = window.innerHeight || document.documentElement.clientHeight || 800;
      const rect = el.getBoundingClientRect();
      // Match the previous ScrollTrigger range: top bottom-=15% -> top center
      const startY = vh * 0.85;
      const endY = vh * 0.5;
      const progress = clamp((startY - rect.top) / Math.max(1, startY - endY), 0, 1);
      applyProgress(progress);
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    const attach = () => {
      if (active) return;
      active = true;
      scroller.addEventListener('scroll', schedule, { passive: true });
      window.addEventListener('resize', schedule, { passive: true });
      update();
    };

    const detach = () => {
      if (!active) return;
      active = false;
      scroller.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    update();

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver === 'function') {
      io = new IntersectionObserver(
        (entries) => {
          const intersecting = entries[entries.length - 1]?.isIntersecting ?? false;
          if (intersecting) attach();
          else {
            update();
            detach();
          }
        },
        { rootMargin: '120px 0px' }
      );
      io.observe(el);
    } else {
      attach();
    }

    return () => {
      if (io) io.disconnect();
      detach();
    };
  }, [scrollContainerRef, enableBlur, baseRotation, baseOpacity, blurStrength]);

  return (
    <Tag
      ref={containerRef as React.Ref<any>}
      className={`scroll-reveal ${containerClassName}`}
      style={style}
    >
      <span className={`scroll-reveal-text ${textClassName}`} style={textStyle}>
        {splitText}
      </span>
    </Tag>
  );
};

export default ScrollReveal;
