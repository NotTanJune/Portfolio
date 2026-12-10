import React, { useRef, useEffect, PropsWithChildren } from 'react';
import { useInView, useReducedMotion } from '../utils/motion';

export interface AnimatedContentProps {
  distance?: number; // px
  direction?: 'horizontal' | 'vertical';
  reverse?: boolean;
  duration?: number; // seconds
  ease?: string;
  initialOpacity?: number;
  animateOpacity?: boolean;
  scale?: number;
  threshold?: number; // 0..1
  delay?: number; // seconds
  onComplete?: () => void;
  className?: string;
  style?: React.CSSProperties;
}

const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';

const AnimatedContent: React.FC<PropsWithChildren<AnimatedContentProps>> = ({
  children,
  distance = 100,
  direction = 'vertical',
  reverse = false,
  duration = 0.8,
  initialOpacity = 0,
  animateOpacity = true,
  scale = 1,
  threshold = 0.1,
  delay = 0,
  onComplete,
  className,
  style,
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();
  const isMobile = typeof window !== 'undefined' ? window.innerWidth <= 768 : false;
  const adjDistance = isMobile ? distance * 0.6 : distance;
  const adjDuration = prefersReduced ? 0 : isMobile ? Math.min(duration, 0.65) : duration;
  const offset = reverse ? -adjDistance : adjDistance;
  // Use threshold: 0 so tall containers (e.g. the 20-card Projects grid) trigger as soon as their
  // top enters the viewport rather than waiting for 10% of a 4,500px+ grid to be visible.
  // Expand the bottom margin by the initial vertical offset so the pre-reveal translateY doesn't
  // push the element outside the observer before it triggers.
  const bottomMargin = direction === 'vertical' && !reverse ? Math.ceil(adjDistance) : 0;
  const inView = useInView(ref, {
    threshold: 0,
    rootMargin: `0px 0px ${bottomMargin}px 0px`,
    once: true,
  });
  const visible = prefersReduced || inView;

  useEffect(() => {
    if (!visible || !onComplete) return;
    if (adjDuration <= 0) {
      onComplete();
      return;
    }
    const timer = window.setTimeout(onComplete, (adjDuration + delay) * 1000);
    return () => window.clearTimeout(timer);
  }, [visible, adjDuration, delay, onComplete]);

  const hiddenTransform =
    direction === 'horizontal'
      ? `translate3d(${offset}px, 0, 0)${scale !== 1 ? ` scale(${scale})` : ''}`
      : `translate3d(0, ${offset}px, 0)${scale !== 1 ? ` scale(${scale})` : ''}`;

  return (
    <div
      ref={ref}
      className={className}
      style={{
        ...style,
        opacity: visible || !animateOpacity ? 1 : initialOpacity,
        transform: visible ? 'none' : hiddenTransform,
        transition: prefersReduced
          ? 'none'
          : `opacity ${adjDuration}s ${EASE_OUT} ${delay}s, transform ${adjDuration}s ${EASE_OUT} ${delay}s`,
      }}
    >
      {children}
    </div>
  );
};

export default AnimatedContent;
