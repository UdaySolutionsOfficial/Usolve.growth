'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState, startTransition } from 'react';

const TOP_PATH_D = 'M5 10 L27 10 C29.5 10 30.4 7.2 27.9 5.2 C25.6 3.4 20.2 3.6 16 6 L16 26';
const BOTTOM_PATH_D = 'M5 22 L27 22 C29.7 22 30.2 24.8 27.8 26.8 C24.6 29.4 13.2 29.2 6 16 L26 16';
const MIDDLE_PATH_D = 'M5 16 L27 16';
const RING_PATH_D = 'M16 1.5 A14.5 14.5 0 1 1 15.999 1.5';

const CLOSED_RUN_LENGTH = 21.9;
const OPEN_TOP_RUN_LENGTH = 20;
const OPEN_BOTTOM_RUN_LENGTH = 20;

export interface MotionHamburgerProps {
  strokeColor?: string;
  ringColor?: string;
  showRing?: boolean;
  ringWidth?: number;
  strokeWidth?: number;
  size?: number;
  defaultOpen?: boolean;
  isOpen?: boolean;
  hoverGrow?: boolean;
  onToggle?: (isOpen: boolean) => void;
  style?: React.CSSProperties;
  className?: string;
}

export default function MotionHamburger({
  strokeColor = '#FFFFFF',
  ringColor = 'rgba(255,255,255,0.35)',
  showRing = false,
  ringWidth = 1.25,
  strokeWidth = 2.2,
  size = 40,
  defaultOpen = false,
  isOpen: controlledOpen,
  hoverGrow = true,
  onToggle,
  style,
  className,
}: MotionHamburgerProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;

  const [isHovered, setIsHovered] = useState(false);
  const [transitionsReady, setTransitionsReady] = useState(false);
  const [metrics, setMetrics] = useState({ topLength: 52, bottomLength: 58, ringLength: 91.1 });

  const topPathRef = useRef<SVGPathElement>(null);
  const bottomPathRef = useRef<SVGPathElement>(null);
  const middlePathRef = useRef<SVGPathElement>(null);
  const ringPathRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const nextMetrics = {
      topLength: topPathRef.current?.getTotalLength() ?? 52,
      bottomLength: bottomPathRef.current?.getTotalLength() ?? 58,
      ringLength: ringPathRef.current?.getTotalLength() ?? 91.1,
    };

    startTransition(() => {
      setMetrics(nextMetrics);
    });

    let secondFrame: number | undefined;
    const firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(() => {
        startTransition(() => {
          setTransitionsReady(true);
        });
      });
    });

    return () => {
      window.cancelAnimationFrame(firstFrame);
      if (secondFrame !== undefined) {
        window.cancelAnimationFrame(secondFrame);
      }
    };
  }, []);

  const toggle = useCallback(() => {
    const next = !isOpen;
    if (controlledOpen === undefined) {
      startTransition(() => {
        setInternalOpen(next);
      });
    }
    if (onToggle) onToggle(next);
  }, [isOpen, controlledOpen, onToggle]);

  const setHover = useCallback((hovered: boolean) => {
    startTransition(() => {
      setIsHovered(hovered);
    });
  }, []);

  const iconTransform = useMemo(() => {
    const baseRotation = isOpen ? 45 : 0;
    const hoverScale = hoverGrow && isHovered ? 1.08 : 1;
    return `rotate(${baseRotation}deg) scale(${hoverScale})`;
  }, [hoverGrow, isHovered, isOpen]);

  const topSegmentLength = isOpen ? OPEN_TOP_RUN_LENGTH : CLOSED_RUN_LENGTH;
  const bottomSegmentLength = isOpen ? OPEN_BOTTOM_RUN_LENGTH : CLOSED_RUN_LENGTH;
  const topClosedOffset = 0;
  const bottomClosedOffset = 0;
  const topOpenOffset = useMemo(() => -(metrics.topLength - OPEN_TOP_RUN_LENGTH), [metrics.topLength]);
  const bottomOpenOffset = useMemo(
    () => -(metrics.bottomLength - OPEN_BOTTOM_RUN_LENGTH),
    [metrics.bottomLength]
  );

  const dashEase = 'cubic-bezier(0.33, 1, 0.68, 1)';
  const springyEase = 'cubic-bezier(0.68, -0.2, 0.265, 1.25)';
  const ringEaseOut = 'cubic-bezier(0.16, 1, 0.3, 1)';
  const motionDuration = 620;
  const transitionEnabled = transitionsReady;

  return (
    <button
      type="button"
      onClick={toggle}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
      aria-label={isOpen ? 'Close menu' : 'Open menu'}
      aria-expanded={isOpen}
      className={className}
      style={{
        position: 'relative',
        cursor: 'pointer',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
        border: 'none',
        background: 'transparent',
        padding: 0,
        margin: 0,
        appearance: 'none',
        WebkitAppearance: 'none',
        ...style,
      }}
    >
      <svg
        viewBox="0 0 32 32"
        style={{
          width: '100%',
          height: '100%',
          overflow: 'visible',
          transform: iconTransform,
          transformOrigin: '50% 50%',
          transition: transitionEnabled ? `transform ${motionDuration}ms ${springyEase}` : 'none',
        }}
      >
        {showRing && (
          <path
            ref={ringPathRef}
            d={RING_PATH_D}
            fill="none"
            stroke={ringColor}
            strokeWidth={ringWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={`${metrics.ringLength} ${metrics.ringLength}`}
            strokeDashoffset={isOpen ? 0 : metrics.ringLength}
            style={{
              transition: transitionEnabled
                ? isOpen
                  ? `stroke-dashoffset 700ms ${ringEaseOut} 80ms, transform 700ms ${ringEaseOut} 80ms, opacity 220ms ${ringEaseOut} 80ms`
                  : `stroke-dashoffset 350ms ${ringEaseOut}, transform 350ms ${ringEaseOut}, opacity 180ms ease-out`
                : 'none',
              transformBox: 'fill-box',
              transformOrigin: '50% 50%',
              transform: isOpen ? 'rotate(0deg)' : 'rotate(-90deg)',
              opacity: isOpen ? 1 : 0,
            }}
          />
        )}
        <path
          ref={topPathRef}
          d={TOP_PATH_D}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={`${topSegmentLength} ${metrics.topLength}`}
          strokeDashoffset={isOpen ? topOpenOffset : topClosedOffset}
          style={{
            transition: transitionEnabled
              ? `stroke-dashoffset ${motionDuration}ms ${dashEase}, stroke-dasharray ${motionDuration}ms ${dashEase}`
              : 'none',
          }}
        />
        <path
          ref={bottomPathRef}
          d={BOTTOM_PATH_D}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={`${bottomSegmentLength} ${metrics.bottomLength}`}
          strokeDashoffset={isOpen ? bottomOpenOffset : bottomClosedOffset}
          style={{
            transition: transitionEnabled
              ? `stroke-dashoffset ${motionDuration}ms ${dashEase}, stroke-dasharray ${motionDuration}ms ${dashEase}`
              : 'none',
          }}
        />
        <path
          ref={middlePathRef}
          d={MIDDLE_PATH_D}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{
            transformBox: 'fill-box',
            transformOrigin: '50% 50%',
            transform: isOpen ? 'scaleX(0)' : 'scaleX(1)',
            transition: transitionEnabled
              ? `transform 520ms ${dashEase}, opacity 420ms ease`
              : 'none',
            opacity: isOpen ? 0 : 1,
          }}
        />
      </svg>
    </button>
  );
}
