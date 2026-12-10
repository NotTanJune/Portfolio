import React, { useEffect, useRef } from "react";
import { prefersReducedMotion } from "../../utils/motion";

export interface TimelineEntry {
  title: string;
  content: React.ReactNode;
}

interface TimelineColors {
  buttonPrimary: string;
  buttonHover: string;
  borderColor: string;
  cardBg: string;
  mainBg: string;
  [key: string]: string;
}

interface TimelineProps {
  data: TimelineEntry[];
  colors: TimelineColors;
  isMobile: boolean;
}

const DOT_SIZE = 40;
const DOT_INNER_SIZE = 16;
const DESKTOP_DOT_X = 260;
const MOBILE_DOT_X = 0;
const BASELINE_WIDTH = 1;
const ACTIVE_LINE_WIDTH = 3;

const clamp = (v: number, min: number, max: number) => (v < min ? min : v > max ? max : v);

export const Timeline: React.FC<TimelineProps> = ({ data, colors, isMobile }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const bar = barRef.current;
    if (!container || !bar) return;

    if (prefersReducedMotion()) {
      bar.style.transform = "scaleY(1)";
      bar.style.opacity = "1";
      return;
    }

    let raf = 0;
    let active = false;
    let lastProgress = -1;

    const update = () => {
      raf = 0;
      const vh = window.innerHeight || document.documentElement.clientHeight || 800;
      const rect = container.getBoundingClientRect();
      // Matches offset: ["start 10%", "end 50%"]
      const startTop = vh * 0.1;
      const endTop = vh * 0.5 - rect.height;
      const progress = clamp((startTop - rect.top) / Math.max(1, startTop - endTop), 0, 1);
      if (Math.abs(progress - lastProgress) < 0.001) return;
      lastProgress = progress;

      const opacity = clamp(progress / 0.1, 0, 1);
      bar.style.transform = `scaleY(${progress.toFixed(4)})`;
      bar.style.opacity = opacity.toFixed(3);
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    const attach = () => {
      if (active) return;
      active = true;
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", schedule, { passive: true });
      update();
    };

    const detach = () => {
      if (!active) return;
      active = false;
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    update();

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver === "function") {
      io = new IntersectionObserver(
        (entries) => {
          const intersecting = entries[entries.length - 1]?.isIntersecting ?? false;
          if (intersecting) attach();
          else {
            update();
            detach();
          }
        },
        { rootMargin: "200px 0px" }
      );
      io.observe(container);
    } else {
      attach();
    }

    return () => {
      if (io) io.disconnect();
      detach();
    };
  }, []);

  const dotX = isMobile ? MOBILE_DOT_X : DESKTOP_DOT_X;
  const lineCenter = dotX + DOT_SIZE / 2;

  return (
    <div
      ref={containerRef}
      style={{ width: "100%", backgroundColor: colors.mainBg, contain: "layout style" }}
    >
      <div
        style={{
          position: "relative",
          maxWidth: "1280px",
          margin: "0 auto",
          paddingBottom: isMobile ? 40 : 80,
        }}
      >
        {data.map((item, index) => (
          <div
            key={index}
            style={{
              display: "flex",
              flexDirection: isMobile ? "column" : "row",
              paddingTop: index === 0 ? 20 : (isMobile ? 40 : 100),
            }}
          >
            {/* Sticky title column with dot — date is LEFT of dot on desktop */}
            <div
              style={{
                position: isMobile ? "relative" : "sticky",
                top: isMobile ? undefined : 120,
                alignSelf: isMobile ? undefined : "flex-start",
                zIndex: 40,
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                width: isMobile ? undefined : dotX + DOT_SIZE + 20,
                flexShrink: 0,
              }}
            >
              {/* Title (date) — on desktop, positioned to the left of the dot */}
              {!isMobile && (
                <h3
                  style={{
                    margin: 0,
                    width: dotX - 12,
                    textAlign: "right",
                    fontSize: "1.1rem",
                    fontWeight: 600,
                    color: colors.secondaryText,
                  }}
                >
                  {item.title}
                </h3>
              )}

              {/* Dot */}
              <div
                style={{
                  position: isMobile ? "absolute" : "relative",
                  left: isMobile ? dotX : 12,
                  width: DOT_SIZE,
                  height: DOT_SIZE,
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: colors.mainBg,
                  flexShrink: 0,
                }}
              >
                <div
                  style={{
                    width: DOT_INNER_SIZE,
                    height: DOT_INNER_SIZE,
                    borderRadius: "50%",
                    backgroundColor: colors.cardBg,
                    border: `1px solid ${colors.borderColor}`,
                  }}
                />
              </div>

              {/* Title (date) — on mobile, to the right of the dot */}
              {isMobile && (
                <h3
                  style={{
                    margin: 0,
                    paddingLeft: dotX + DOT_SIZE + 12,
                    fontSize: "1.1rem",
                    fontWeight: 600,
                    color: colors.secondaryText,
                  }}
                >
                  {item.title}
                </h3>
              )}
            </div>

            {/* Content column */}
            <div
              style={{
                position: "relative",
                width: "100%",
                paddingLeft: isMobile ? dotX + DOT_SIZE + 8 : 0,
                paddingRight: 16,
                paddingTop: isMobile ? 16 : 0,
                paddingBottom: isMobile ? 0 : 160,
              }}
            >
              {item.content}
            </div>
          </div>
        ))}

        {/* Baseline — very faint */}
        <div
          style={{
            position: "absolute",
            left: lineCenter - BASELINE_WIDTH / 2,
            top: 0,
            bottom: 0,
            width: BASELINE_WIDTH,
            background: `linear-gradient(to bottom, transparent 0%, ${colors.accentText}33 10%, ${colors.accentText}33 90%, transparent 100%)`,
            pointerEvents: "none",
          }}
        />

        {/* Active progress line — GPU-composited scaleY instead of layout-thrashing height */}
        <div
          style={{
            position: "absolute",
            left: lineCenter - ACTIVE_LINE_WIDTH / 2,
            top: 0,
            bottom: 0,
            width: ACTIVE_LINE_WIDTH,
            overflow: "hidden",
            pointerEvents: "none",
          }}
        >
          <div
            ref={barRef}
            style={{
              position: "absolute",
              inset: 0,
              width: ACTIVE_LINE_WIDTH,
              height: "100%",
              transformOrigin: "top center",
              transform: "scaleY(0)",
              opacity: 0,
              willChange: "transform, opacity",
              background: `linear-gradient(to top, ${colors.buttonPrimary}, ${colors.buttonHover}, transparent)`,
              borderRadius: 9999,
            }}
          />
        </div>
      </div>
    </div>
  );
};
