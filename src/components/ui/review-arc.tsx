// @ts-nocheck
'use client';

import { jsx as _jsx, jsxs as _jsxs } from 'react/jsx-runtime';
import * as React from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';

const useIsStaticRenderer = () => false;

export interface ReviewItem {
  name: string;
  company?: string;
  role: string;
  rating: number;
  review: string;
  avatar?: {
    src?: string;
    srcSet?: string;
    alt?: string;
  };
}

const SAMPLE_REVIEWS: ReviewItem[] = [
  {
    name: 'Aakash Mehta',
    company: 'Independent Associate',
    role: 'Part-Time Associate, Hyderabad',
    rating: 5,
    review:
      'I introduced a local diagnostic chain that needed an online booking portal. USolve’s team handled the tech discussion and closing. My ₹2,000 commission landed on Friday exactly as promised.',
  },
  {
    name: 'Sneha Kulkarni',
    company: 'Student Partner',
    role: 'MBA Candidate, Pune',
    rating: 5,
    review:
      'No quotas or awkward cold calls. I just connected a family friend’s textile brand for their Shopify build. Hit my 5-client milestone last month and received ₹10,000 in one transfer.',
  },
  {
    name: 'Rohit Varma',
    company: 'Growth Partner',
    role: 'Operations Consultant, Bengaluru',
    rating: 5,
    review:
      'Most referral programs offer vague percentages that take months to calculate. With USolve, the ₹1,500 to ₹2,000 payout is clear up front and verified without friction.',
  },
  {
    name: 'Tanvi Sharma',
    company: 'Corporate Associate',
    role: 'Digital Strategist, Delhi NCR',
    rating: 5,
    review:
      'Referred two retail clients for Meta ad funnels. Even though ad retainers are smaller tickets, the ₹1,000 commission per closed lead was credited directly to my bank.',
  },
  {
    name: 'Karthik Raja',
    company: 'Commercial Partner',
    role: 'Agency Founder, Chennai',
    rating: 5,
    review:
      'We refer our web and custom software overflow to USolve. Their delivery is sharp, clients are happy, and the associate ledger is 100% transparent.',
  },
];

const BEHAVIOR = { autoplay: true, pauseOnHover: true, read: 6.5, speed: 1 };
const DISPLAY = { average: true, controls: true, timer: true, shadow: true, border: true };
const COLORS = {
  accent: '#3B82F6',
  onAccent: '#FFFFFF',
  star: '#F59E0B',
  surface: 'rgba(12, 14, 24, 0.92)',
  chip: '#181C2E',
  text: '#F8FAFC',
  muted: '#94A3B8',
  line: 'rgba(255, 255, 255, 0.08)',
};
const LABELS = {
  outOf: 'out of 5',
  reviews: 'reviews',
  view: 'View review from',
  previous: 'Previous review',
  next: 'Next review',
  pause: 'Pause',
  play: 'Play',
  group: 'Customer reviews',
  empty: 'No reviews found.',
};

const STACK_BREAKPOINT = 760;
const ANGLE = 18;
const RADIUS = 340;
const CENTER_X = -245;
const FACE = 60;
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const EASE_ARRAY = [0.22, 1, 0.36, 1];
const SMALL_SCALE = 44 / 72;

function makeMotion(speed: number) {
  return {
    quote: {
      hidden: {},
      show: {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        transition: { staggerChildren: 0.024 / speed, delayChildren: 0.08 / speed },
      },
      exit: {
        opacity: 0,
        y: -14,
        filter: 'blur(4px)',
        transition: { duration: 0.3 / speed, ease: EASE_ARRAY },
      },
    },
    word: {
      hidden: { opacity: 0, y: 18, filter: 'blur(6px)' },
      show: {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        transition: { duration: 0.6 / speed, ease: EASE_ARRAY },
      },
    },
    line: {
      hidden: { opacity: 0, y: 8 },
      show: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.5 / speed, delay: 0.35 / speed, ease: EASE_ARRAY },
      },
      exit: {
        opacity: 0,
        y: -6,
        transition: { duration: 0.25 / speed, ease: EASE_ARRAY },
      },
    },
  };
}

function initialsOf(name: string) {
  const words = (name ?? '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '?';
  const last = words.length > 1 ? words[words.length - 1][0] : '';
  return (words[0][0] + last).toUpperCase();
}

function Glyph({ d, fill = false, size = 16 }: { d: string; fill?: boolean; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill={fill ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={fill ? 0 : 2}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ display: 'block', flexShrink: 0 }}
    >
      <path d={d} />
    </svg>
  );
}

const STAR = 'M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5L2.5 9.5l6.6-.9z';
const UP = 'm18 15-6-6-6 6';
const DOWN = 'm6 9 6 6 6-6';
const PAUSE = 'M7 5h4v14H7zM13 5h4v14h-4z';
const PLAY = 'M7 4.5v15l12-7.5z';

export default function ReviewArc(props: any) {
  const items = props.items?.length ? props.items : SAMPLE_REVIEWS;
  const behavior = { ...BEHAVIOR, ...props.behavior };
  const display = { ...DISPLAY, ...props.display };
  const colors = { ...COLORS, ...props.colors };
  const labels = { ...LABELS, ...props.labels };
  const { radius = 24, font, style } = props;

  const speed = Math.max(0.25, Number(behavior.speed) || 1);
  const motions = React.useMemo(() => makeMotion(speed), [speed]);
  const isStatic = useIsStaticRenderer();
  const reduce = useReducedMotion();
  const root = React.useRef<HTMLDivElement>(null);
  const inView = useInView(root, { once: true, margin: '-80px' });
  const hovering = React.useRef(false);
  const elapsed = React.useRef(0);
  const ring = React.useRef<SVGCircleElement>(null);
  const previous = React.useRef([]);
  const [width, setWidth] = React.useState(1040);
  const [activeRaw, setActive] = React.useState(0);
  const [stopped, setStopped] = React.useState(false);
  const [announce, setAnnounce] = React.useState(false);

  const total = items.length;
  const active = total ? Math.min(activeRaw, total - 1) : 0;
  const item = items[active];
  const stacked = width < STACK_BREAKPOINT;
  const animated = !isStatic && !reduce;
  const dialHeight = stacked ? 300 : 460;
  const dialWidth = stacked ? width : 400;
  const centerY = dialHeight / 2;

  React.useEffect(() => {
    const node = root.current;
    if (!node || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) setWidth(Math.round(entry.contentRect.width));
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const go = (index: number, manual: boolean) => {
    elapsed.current = 0;
    setAnnounce(manual);
    setActive(index);
  };

  React.useEffect(() => {
    if (!animated || !inView || !behavior.autoplay || stopped || total < 2) return;
    let frame = 0;
    let last = 0;
    const readMs = behavior.read * 1e3;
    const tick = (now: number) => {
      const delta = last ? now - last : 0;
      last = now;
      if (!(behavior.pauseOnHover && hovering.current)) elapsed.current += delta;
      const node = ring.current;
      if (node) node.style.strokeDashoffset = String(100 - Math.min(elapsed.current / readMs, 1) * 100);
      if (elapsed.current >= readMs) {
        go((active + 1) % total, false);
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, animated, inView, stopped, total, behavior.autoplay, behavior.pauseOnHover, behavior.read]);

  const offsets = items.map((_, index) => {
    let offset = (((index - active) % total) + total) % total;
    if (offset > total / 2) offset -= total;
    return offset;
  });

  React.useEffect(() => {
    previous.current = offsets;
  });

  const fontFamily = font?.fontFamily ? font.fontFamily + ', system-ui, sans-serif' : 'inherit';
  const shell = {
    width: '100%',
    ...style,
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: stacked ? 'column' : 'row',
    alignItems: stacked ? 'stretch' : 'center',
    overflow: 'hidden',
    fontFamily,
    color: colors.text,
    background: colors.surface,
    border: display.border ? '1px solid ' + colors.line : 'none',
    borderRadius: radius,
    boxShadow: display.shadow
      ? '0 1px 2px rgba(0, 0, 0, 0.2), 0 16px 40px -12px rgba(0, 0, 0, 0.5)'
      : undefined,
  };

  if (!item) {
    return (
      <div
        ref={root}
        style={{
          ...shell,
          justifyContent: 'center',
          alignItems: 'center',
          padding: 48,
          color: colors.muted,
          fontSize: 15,
          textAlign: 'center',
        }}
      >
        {labels.empty}
      </div>
    );
  }

  const average = items.reduce((sum: number, entry: any) => sum + (Number(entry.rating) || 0), 0) / total;
  const showTimer = display.timer && behavior.autoplay && animated && total > 1;
  const roundButton = {
    width: 40,
    height: 40,
    padding: 0,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '1px solid ' + colors.line,
    borderRadius: '50%',
    background: 'rgba(255, 255, 255, 0.03)',
    color: colors.text,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  };

  return (
    <div
      ref={root}
      role="group"
      aria-label={labels.group}
      onPointerEnter={() => (hovering.current = true)}
      onPointerLeave={() => (hovering.current = false)}
      style={shell}
      className="backdrop-blur-xl"
    >
      <div
        style={{
          position: 'relative',
          width: stacked ? '100%' : 400,
          height: dialHeight,
          flexShrink: 0,
          overflow: 'hidden',
          borderBottom: stacked ? '1px solid ' + colors.line : undefined,
        }}
      >
        <svg
          width={dialWidth}
          height={dialHeight}
          viewBox={'0 0 ' + dialWidth + ' ' + dialHeight}
          aria-hidden="true"
          style={{ position: 'absolute', left: 0, top: 0 }}
        >
          <circle
            cx={CENTER_X}
            cy={centerY}
            r={RADIUS}
            fill="none"
            stroke={colors.muted}
            strokeOpacity={0.25}
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeDasharray="0.5 8"
          />
        </svg>

        {items.map((entry: any, index: number) => {
          const offset = offsets[index];
          const distance = Math.abs(offset);
          const current = offset === 0;
          const hidden = distance > (stacked ? 1 : 2);
          const prior = previous.current[index];
          const jump = prior === undefined || Math.abs(offset - prior) > 2;
          const angle = offset * ANGLE;

          return (
            <div
              key={index}
              style={{
                position: 'absolute',
                left: CENTER_X,
                top: centerY,
                width: 0,
                height: 0,
                opacity: hidden ? 0 : 1,
                pointerEvents: hidden ? 'none' : undefined,
                transform: 'rotate(' + angle + 'deg) translateX(' + RADIUS + 'px) rotate(' + -angle + 'deg)',
                transition: isStatic
                  ? undefined
                  : (jump || reduce ? '' : 'transform ' + 800 / speed + 'ms ' + EASE + ', ') +
                    'opacity 300ms ease',
              }}
            >
              <button
                type="button"
                aria-label={labels.view + ' ' + entry.name}
                aria-current={current ? 'true' : undefined}
                tabIndex={hidden ? -1 : undefined}
                onClick={() => go(index, true)}
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  transform: 'translate(-' + FACE / 2 + 'px, -50%)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  width: Math.max(dialWidth - 115, 170),
                  padding: 0,
                  border: 0,
                  background: 'none',
                  color: 'inherit',
                  font: 'inherit',
                  textAlign: 'left',
                  cursor: 'pointer',
                }}
              >
                <span
                  style={{
                    position: 'relative',
                    flexShrink: 0,
                    width: FACE,
                    height: FACE,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {current && showTimer ? (
                    <svg
                      viewBox="0 0 36 36"
                      aria-hidden="true"
                      style={{
                        position: 'absolute',
                        left: '50%',
                        top: '50%',
                        width: 88,
                        height: 88,
                        margin: -44,
                        transform: 'rotate(-90deg)',
                      }}
                    >
                      <circle
                        ref={ring}
                        cx={18}
                        cy={18}
                        r={17}
                        pathLength={100}
                        fill="none"
                        stroke={colors.accent}
                        strokeWidth={1.5}
                        strokeLinecap="round"
                        strokeDasharray={100}
                        strokeDashoffset={
                          isStatic ? 40 : 100 - Math.min(elapsed.current / (behavior.read * 1e3), 1) * 100
                        }
                      />
                    </svg>
                  ) : null}

                  <span
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      left: '50%',
                      top: '50%',
                      width: 72,
                      height: 72,
                      margin: -36,
                      borderRadius: '50%',
                      background: colors.surface,
                      transform: 'scale(' + (current ? 1 : SMALL_SCALE) + ')',
                      transition: reduce ? undefined : 'transform ' + 600 / speed + 'ms ' + EASE,
                    }}
                  />

                  <span
                    style={{
                      position: 'relative',
                      opacity: distance === 2 ? 0.45 : 1,
                      width: 72,
                      height: 72,
                      flexShrink: 0,
                      borderRadius: '50%',
                      overflow: 'hidden',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: current ? colors.accent : colors.chip,
                      color: current ? colors.onAccent : colors.text,
                      fontSize: 22,
                      fontWeight: 600,
                      transform: 'scale(' + (current ? 1 : SMALL_SCALE) + ')',
                      transition: reduce
                        ? undefined
                        : 'transform ' +
                          600 / speed +
                          'ms ' +
                          EASE +
                          ', background-color 300ms ease, color 300ms ease, opacity 300ms ease',
                      border: current ? '2px solid rgba(255,255,255,0.4)' : '1px solid ' + colors.line,
                      boxShadow: current ? '0 0 20px rgba(59, 130, 246, 0.4)' : undefined,
                    }}
                  >
                    {entry.avatar?.src ? (
                      <img
                        src={entry.avatar.src}
                        srcSet={entry.avatar.srcSet}
                        alt={entry.avatar.alt ?? ''}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                      />
                    ) : (
                      initialsOf(entry.name)
                    )}
                  </span>
                </span>

                <span
                  style={{
                    minWidth: 0,
                    display: 'grid',
                    opacity: distance === 2 ? 0.45 : 1,
                    transform: current ? 'translateX(20px)' : 'none',
                    transition: reduce ? undefined : 'transform ' + 600 / speed + 'ms ' + EASE + ', opacity 300ms ease',
                  }}
                >
                  <span
                    style={{
                      fontSize: current ? 18 : 15,
                      fontWeight: 600,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      color: current ? '#FFFFFF' : colors.text,
                      transition: reduce ? undefined : 'font-size 300ms ease',
                    }}
                  >
                    {entry.name}
                  </span>
                  <span
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 5,
                      fontSize: 12,
                      color: colors.muted,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                    }}
                  >
                    <span style={{ color: colors.star, display: 'flex' }}>
                      <Glyph d={STAR} fill={true} size={13} />
                    </span>
                    {(Number(entry.rating) || 0).toFixed(1)}
                    {entry.company ? ' · ' + entry.company : ''}
                  </span>
                </span>
              </button>
            </div>
          );
        })}
      </div>

      <div
        style={{
          minWidth: 0,
          flex: 1,
          boxSizing: 'border-box',
          display: 'grid',
          gap: 24,
          padding: stacked ? 24 : '40px 56px 40px 32px',
        }}
      >
        {display.average ? (
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, fontSize: 13, color: colors.muted }}>
            <span style={{ fontSize: 14, fontWeight: 700, color: colors.text }}>
              {average.toFixed(1)} {labels.outOf}
            </span>
            <span>
              · {total} {labels.reviews}
            </span>
          </div>
        ) : null}

        <div aria-live={announce ? 'polite' : 'off'}>
          <div style={{ minHeight: '5.2em', fontSize: stacked ? 20 : 26, lineHeight: 1.35 }}>
            {animated ? (
              <AnimatePresence mode="wait" initial={false}>
                <motion.blockquote
                  key={active}
                  variants={motions.quote}
                  initial="hidden"
                  animate="show"
                  exit="exit"
                  style={{ margin: 0, letterSpacing: '-0.02em', fontWeight: 500, color: '#FFFFFF' }}
                >
                  <span
                    style={{
                      position: 'absolute',
                      width: 1,
                      height: 1,
                      margin: -1,
                      overflow: 'hidden',
                      clipPath: 'inset(50%)',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {item.review}
                  </span>
                  <span aria-hidden="true">
                    {('“' + item.review + '”').split(/\s+/).map((word: string, idx: number) => (
                      <React.Fragment key={idx}>
                        <motion.span variants={motions.word} style={{ display: 'inline-block' }}>
                          {word}
                        </motion.span>{' '}
                      </React.Fragment>
                    ))}
                  </span>
                </motion.blockquote>
              </AnimatePresence>
            ) : (
              <blockquote style={{ margin: 0, letterSpacing: '-0.02em', fontWeight: 500, color: '#FFFFFF' }}>
                “{item.review}”
              </blockquote>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
          {animated ? (
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={active}
                variants={motions.line}
                initial="hidden"
                animate="show"
                exit="exit"
                style={{ fontSize: 13, color: colors.muted, fontWeight: 500 }}
              >
                {item.role}
              </motion.span>
            </AnimatePresence>
          ) : (
            <span style={{ fontSize: 13, color: colors.muted, fontWeight: 500 }}>{item.role}</span>
          )}

          {display.controls && total > 1 ? (
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                aria-label={labels.previous}
                onClick={() => go((active - 1 + total) % total, true)}
                style={roundButton}
                className="hover:border-blue-500 hover:text-white"
              >
                <Glyph d={UP} />
              </button>
              <button
                type="button"
                aria-label={labels.next}
                onClick={() => go((active + 1) % total, true)}
                style={roundButton}
                className="hover:border-blue-500 hover:text-white"
              >
                <Glyph d={DOWN} />
              </button>
              {behavior.autoplay && !reduce ? (
                <button
                  type="button"
                  aria-label={stopped ? labels.play : labels.pause}
                  onClick={() => setStopped((v) => !v)}
                  style={roundButton}
                  className="hover:border-blue-500 hover:text-white"
                >
                  <Glyph d={stopped ? PLAY : PAUSE} fill={true} />
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
