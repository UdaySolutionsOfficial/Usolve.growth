// @ts-nocheck
'use client';

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';

export const PUTTY_DEFAULTS = {
  color: '#00D2FE', // USolve brand electric cyan
  faceColor: '#FFFFFF',
  background: 'transparent',
  textColor: '#F8FAFC',
  eyebrow: 'USolve Companion',
  title: 'Somebody lives here now.',
  subtitle: 'It follows your cursor, squishes when you poke it, and naps when things go quiet.',
  label: 'Putty, the interactive USolve mascot. Click or tap to poke.',
};

// ─── Sprite (SVG user units, viewBox 400 × 400) ─────────────────────────────
const VB = 400;
const CX = 200;
const FLOOR = 282; // keeps the sprite optically centred in the stage
const U = 15; // one sprite cell
const P = U / 2; // expressions are drawn on a half-cell grid
const WALK = 70; // how far it will shuffle from home, in units
const G = 2400; // gravity, units per second²

const BODY = { x: -6, y: -10, w: 12, h: 8 };
const ARM_Y = -6; // arms span y -6 … -4
const LEGS = [-5, -3, 2, 4]; // left edge of each leg, in cells
const EYE_X = 3.5; // eye centres at ±3.5 cells
const EYE_Y = -7;
const MOUTH_Y = -4.6;

const clamp = (v: number, lo = -1, hi = 1) => Math.min(hi, Math.max(lo, v));
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const f2 = (n: number) => (Math.round(n * 100) / 100).toString();
const snap = (v: number, step: number) => Math.round(v / step) * step;

const FACES = [
  'neutral',
  'blink',
  'drowsy',
  'sleep',
  'happy',
  'squeeze',
  'surprised',
  'love',
  'dizzy',
  'grumpy',
];

// Half-cell bitmaps, "#" = filled. [left eye, right eye, mouth?]
const GLYPHS: Record<string, [string[], string[], string[] | null]> = {
  neutral: [
    ['.##.', '.##.', '.##.', '.##.'],
    ['.##.', '.##.', '.##.', '.##.'],
    null,
  ],
  blink: [
    ['....', '....', '####', '....'],
    ['....', '....', '####', '....'],
    null,
  ],
  drowsy: [
    ['....', '....', '.##.', '.##.'],
    ['....', '....', '.##.', '.##.'],
    null,
  ],
  sleep: [
    ['....', '....', '#..#', '.##.'],
    ['....', '....', '#..#', '.##.'],
    null,
  ],
  happy: [
    ['....', '.##.', '#..#', '....'],
    ['....', '.##.', '#..#', '....'],
    ['#...#', '.###.'],
  ],
  squeeze: [
    ['##..', '..##', '##..', '....'],
    ['..##', '##..', '..##', '....'],
    ['.##.', '#..#'],
  ],
  surprised: [
    ['####', '####', '####', '####'],
    ['####', '####', '####', '####'],
    ['##', '##'],
  ],
  love: [
    ['.#.#.', '#####', '#####', '.###.', '..#..'],
    ['.#.#.', '#####', '#####', '.###.', '..#..'],
    ['#..#', '.##.'],
  ],
  dizzy: [
    ['#...#', '.#.#.', '..#..', '.#.#.', '#...#'],
    ['#...#', '.#.#.', '..#..', '.#.#.', '#...#'],
    ['#.#.#', '.#.#.'],
  ],
  grumpy: [
    ['#...', '.#..', '.##.', '.##.'],
    ['...#', '..#.', '.##.', '.##.'],
    ['.##.', '#..#'],
  ],
};

const ARM_LIFT: Record<string, number> = {
  neutral: 0,
  blink: 0,
  drowsy: -0.5,
  sleep: -0.5,
  happy: 1,
  squeeze: -0.5,
  surprised: 0.5,
  love: 0.5,
  dizzy: 0,
  grumpy: -0.5,
};

function glyph(rows: string[] | null | undefined): string {
  if (!rows) return '';
  const h = rows.length;
  const w = rows[0].length;
  let d = '';
  rows.forEach((row, r) => {
    for (let c = 0; c < row.length; c++) {
      if (row[c] !== '#') continue;
      const x = (c - w / 2) * P;
      const y = (r - h / 2) * P;
      d += 'M' + f2(x) + ' ' + f2(y) + 'h' + P + 'v' + P + 'h' + -P + 'Z';
    }
  });
  return d;
}

const rect = (x: number, y: number, w: number, h: number) =>
  'M' + x * U + ' ' + y * U + 'h' + w * U + 'v' + h * U + 'h' + -w * U + 'Z';

function parseColor(input?: string): [number, number, number] | null {
  if (!input) return null;
  let s = input.trim();
  const v = s.match(/^var\([^,]+,\s*(.+)\)$/);
  if (v) s = v[1].trim();
  if (s[0] === '#') {
    let h = s.slice(1);
    if (h.length === 3 || h.length === 4) h = h.split('').map((c) => c + c).join('');
    if (h.length !== 6 && h.length !== 8) return null;
    const n = parseInt(h.slice(0, 6), 16);
    if (Number.isNaN(n)) return null;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const m = s.match(/rgba?\(([^)]+)\)/i);
  if (m) {
    const p = m[1].split(/[\s,/]+/).filter(Boolean).map(parseFloat);
    if (p.length >= 3 && p.slice(0, 3).every((x) => !Number.isNaN(x))) {
      return [p[0], p[1], p[2]];
    }
  }
  return null;
}

const mix = (a: [number, number, number], b: [number, number, number], t: number): [number, number, number] => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

const rgb = (c: [number, number, number], a = 1) =>
  `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a})`;

const luminance = (c: [number, number, number]) => {
  const ch = c.map((v) => {
    const x = v / 255;
    return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
};

const contrast = (a: [number, number, number], b: [number, number, number]) => {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
};

const WHITE: [number, number, number] = [255, 255, 255];
const BLACK: [number, number, number] = [0, 0, 0];
const WARM_SHADOW: [number, number, number] = [10, 15, 30];

// ─── Springs ────────────────────────────────────────────────────────────────
class Spring {
  x: number;
  v = 0;
  target: number;
  k: number;
  c: number;

  constructor(x: number, k: number, c: number) {
    this.x = x;
    this.target = x;
    this.k = k;
    this.c = c;
  }

  step(dt: number) {
    const h = dt / 2;
    for (let i = 0; i < 2; i++) {
      const a = this.k * (this.target - this.x) - this.c * this.v;
      this.v += a * h;
      this.x += this.v * h;
    }
  }
}

function createSim(visible: boolean) {
  return {
    gazeX: new Spring(0, 150, 21),
    gazeY: new Spring(0, 150, 21),
    walk: new Spring(0, 24, 9),
    squash: new Spring(1, 280, 10),
    armL: new Spring(0, 260, 20),
    armR: new Spring(0, 260, 20),
    appear: new Spring(visible ? 1 : 0, 220, 30),
    dizzy: new Spring(0, 40, 10),
    phase: 0,
    lift: 0,
    vy: 0,
    state: 'awake' as 'awake' | 'drowsy' | 'asleep',
    pointer: null as { x: number; y: number } | null,
    lastActivity: 0,
    lastMove: -10,
    drowsySince: 0,
    wander: { x: 0, y: 0 },
    nextWander: 1.8,
    nextBlink: 2.5,
    blinkUntil: -10,
    happyUntil: -10,
    surprisedUntil: -10,
    dizzyUntil: -10,
    grumpyUntil: -10,
    pokes: [] as number[],
    pressed: false,
    hover: false,
    hoverSince: 0,
    enteredAt: visible ? -10 : Infinity,
    face: 'neutral',
    time: 0,
  };
}

function hop(s: ReturnType<typeof createSim>, v: number) {
  if (s.lift <= 0.01) s.vy = v;
}

function pickFace(s: ReturnType<typeof createSim>, t: number, mood: string) {
  if (mood !== 'auto') {
    if (mood === 'sleepy') return 'sleep';
    if (mood === 'neutral') return t < s.blinkUntil ? 'blink' : 'neutral';
    return mood;
  }
  if (t < s.dizzyUntil) return 'dizzy';
  if (s.pressed) return 'squeeze';
  if (t < s.grumpyUntil) return 'grumpy';
  if (t < s.happyUntil) return 'happy';
  if (s.state === 'asleep') return 'sleep';
  if (t < s.surprisedUntil) return 'surprised';
  if (s.hover && t - s.hoverSince > 1.4) return 'love';
  if (t < s.blinkUntil) return 'blink';
  if (s.state === 'drowsy') return 'drowsy';
  return 'neutral';
}

function stepSim(s: ReturnType<typeof createSim>, dt: number, t: number, o: any) {
  s.time = t;
  const idle = t - s.lastActivity;
  if (o.live && o.dozeAfter > 0 && !s.pressed && !s.hover) {
    if (s.state === 'awake' && idle > o.dozeAfter) {
      s.state = 'drowsy';
      s.drowsySince = t;
    } else if (s.state === 'drowsy' && t - s.drowsySince > 2.4) {
      s.state = 'asleep';
    }
  }
  const asleep = s.state === 'asleep';
  if (t >= s.enteredAt) s.appear.target = 1;

  if (s.dizzyUntil > 0 && t >= s.dizzyUntil && s.grumpyUntil < s.dizzyUntil) {
    s.grumpyUntil = t + 1.8;
  }

  if (!asleep && t >= s.enteredAt && t >= s.nextBlink) {
    s.blinkUntil = t + (s.state === 'drowsy' ? 0.45 : 0.13);
    s.nextBlink =
      s.state === 'drowsy'
        ? t + rand(1.2, 2.2)
        : Math.random() < 0.18
        ? t + 0.26
        : t + rand(2.4, 5.6);
  }

  let gx = 0;
  let gy = 0;
  const recent = s.pointer && t - s.lastMove < 3;
  if (asleep) {
    gx = 0;
    gy = 0.4;
  } else if (recent && s.pointer) {
    gx = s.pointer.x;
    gy = s.pointer.y;
  } else if (o.reduced) {
    gx = s.pointer ? s.pointer.x : 0;
    gy = s.pointer ? s.pointer.y : 0;
  } else {
    if (t >= s.nextWander) {
      s.wander = { x: rand(-0.8, 0.8), y: rand(-0.5, 0.35) };
      s.nextWander = t + rand(1.4, 3.6);
    }
    gx = s.pointer ? s.pointer.x * 0.3 + s.wander.x * 0.7 : s.wander.x;
    gy = s.pointer ? s.pointer.y * 0.3 + s.wander.y * 0.7 : s.wander.y;
  }

  const reach = 0.35 + 0.65 * o.curiosity;
  s.gazeX.target = gx * reach;
  s.gazeY.target = gy * reach;

  const home = !o.live || o.reduced || asleep || s.pressed || s.hover;
  s.walk.target = home
    ? s.walk.target
    : recent && s.pointer
    ? clamp(s.pointer.x) * WALK * reach
    : s.wander.x * WALK * 0.35;
  s.phase += Math.abs(s.walk.v) * dt * 0.085;

  s.face = pickFace(s, t, o.mood);
  const pose = ARM_LIFT[s.face] ?? 0;
  const wave =
    s.hover && !o.reduced && (s.face === 'surprised' || s.face === 'love')
      ? Math.sin(t * 9) > 0
        ? 0.5
        : 0
      : 0;
  s.armL.target = pose + wave;
  s.armR.target = pose + (wave ? 0.5 - wave : 0);

  const breath = o.reduced ? 0 : Math.sin(t * (asleep ? 1.25 : 1.9)) * (asleep ? 0.018 : 0.01);
  s.squash.target = (s.pressed ? 0.84 : 1) * (asleep ? 0.95 : 1) + breath;
  s.dizzy.target = s.face === 'dizzy' && !o.reduced ? 1 : 0;

  if (s.lift > 0 || s.vy > 0) {
    s.vy -= G * dt;
    s.lift += s.vy * dt;
    if (s.lift <= 0) {
      const impact = -s.vy;
      s.lift = 0;
      s.vy = 0;
      if (!o.reduced) s.squash.v -= impact * 0.0018;
    }
  }

  for (const sp of [s.gazeX, s.gazeY, s.walk, s.squash, s.armL, s.armR, s.appear, s.dizzy]) {
    sp.step(dt);
  }
}

function wake(s: ReturnType<typeof createSim>, t: number, reduced?: boolean) {
  s.lastActivity = t;
  if (s.state === 'asleep') {
    s.state = 'awake';
    s.surprisedUntil = t + 0.8;
    if (!reduced) hop(s, 420);
    s.nextBlink = t + 1.2;
  } else if (s.state === 'drowsy') {
    s.state = 'awake';
  }
}

function computeFrame(s: ReturnType<typeof createSim>, t: number, reduced?: boolean) {
  const sy = s.squash.x;
  const sx = 1 + (1 - sy) * 0.8;
  const x = CX + s.walk.x;
  const lift = s.lift;
  const wobble = Math.sin(t * 13) * 6 * clamp(s.dizzy.x, 0, 1);
  const sprite = `translate(${f2(x)} ${f2(FLOOR - lift)}) rotate(${f2(wobble)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`;

  const armL = `translate(0 ${f2(-snap(s.armL.x, 0.5) * U)})`;
  const armR = `translate(0 ${f2(-snap(s.armR.x, 0.5) * U)})`;
  const walking = Math.abs(s.walk.v) > 8 && lift <= 0.01;
  const step = Math.sin(s.phase * Math.PI * 2) > 0;
  const legs = [0, 1, 2, 3].map((i) => {
    const up = walking && (i % 2 === 0 ? step : !step);
    return `translate(0 ${up ? -P : 0})`;
  });

  const ex = snap(s.gazeX.x * 0.8 * U, P / 2);
  const ey = snap(s.gazeY.x * 0.6 * U, P / 2);
  const eyeL = `translate(${f2(-EYE_X * U + ex)} ${f2(EYE_Y * U + ey)})`;
  const eyeR = `translate(${f2(EYE_X * U + ex)} ${f2(EYE_Y * U + ey)})`;
  const mouth = `translate(${f2(ex * 0.6)} ${f2(MOUTH_Y * U + ey * 0.5)})`;

  const air = clamp(lift / 60, 0, 1);
  const appear = clamp(s.appear.x, 0, 1);
  const sleep = s.face === 'sleep' ? 1 : 0;
  const zs = [0, 1, 2].map((i) => {
    const p = (t * 0.3 + i / 3) % 1;
    return {
      x: f2(x + 70 + i * 13 + Math.sin(p * Math.PI * 2) * 4),
      y: f2(FLOOR + BODY.y * U * sy + 4 - p * 44),
      opacity: f2(reduced ? sleep * 0.6 : Math.sin(p * Math.PI) * sleep * 0.75),
    };
  });

  return {
    sprite,
    spriteOpacity: f2(appear),
    armL,
    armR,
    legs,
    eyeL,
    eyeR,
    mouth,
    face: s.face,
    core: `translate(${f2(x)} ${f2(FLOOR)}) scale(${f2(sx * (1 - air * 0.35))} 1)`,
    coreOpacity: f2(appear * (1 - air * 0.7)),
    cast: `translate(${f2(x + 26)} ${f2(FLOOR + 3)}) scale(${f2(sx * (1 + air * 0.15))} 1)`,
    castOpacity: f2(appear * (1 - air * 0.5)),
    z: zs,
  };
}

export interface PuttyProps {
  color?: string;
  faceColor?: string;
  background?: string;
  grain?: boolean;
  mood?: string;
  tracking?: 'page' | 'frame';
  curiosity?: number;
  dozeAfter?: number;
  showCaption?: boolean;
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  textColor?: string;
  label?: string;
  onPoke?: () => void;
  style?: React.CSSProperties;
  className?: string;
}

export default function Putty({
  color = PUTTY_DEFAULTS.color,
  faceColor = PUTTY_DEFAULTS.faceColor,
  background = PUTTY_DEFAULTS.background,
  grain = false,
  mood = 'auto',
  tracking = 'page',
  curiosity = 70,
  dozeAfter = 14,
  showCaption = false,
  eyebrow = PUTTY_DEFAULTS.eyebrow,
  title = PUTTY_DEFAULTS.title,
  subtitle = PUTTY_DEFAULTS.subtitle,
  textColor = PUTTY_DEFAULTS.textColor,
  label = PUTTY_DEFAULTS.label,
  onPoke,
  style,
  className,
}: PuttyProps) {
  const isStatic = false;
  const live = !isStatic;
  const reduced = !!useReducedMotion();

  const rawId = useId();
  const uid = 'pt' + rawId.replace(/[^a-zA-Z0-9]/g, '');
  const idOf = (name: string) => uid + '-' + name;
  const url = (name: string) => `url(#${idOf(name)})`;

  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const inView = useInView(rootRef, { once: true, amount: 0.2 });

  const simRef = useRef<ReturnType<typeof createSim> | null>(null);
  if (!simRef.current) simRef.current = createSim(isStatic);

  const optsRef = useRef({ curiosity: 0.7, dozeAfter: 14, reduced, live, mood });
  optsRef.current = {
    curiosity: clamp(curiosity / 100, 0, 1),
    dozeAfter: Math.max(0, dozeAfter),
    reduced,
    live,
    mood,
  };

  const pokeRef = useRef(onPoke);
  pokeRef.current = onPoke;

  const initial = useMemo(() => {
    const s = simRef.current!;
    s.face = pickFace(s, 0, mood);
    return computeFrame(s, 0, reduced);
  }, []);

  const [focusRing, setFocusRing] = useState(false);
  const [wide, setWide] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setWide(width >= 720 && width / Math.max(height, 1) >= 1.15);
    });
    ro.observe(root);
    return () => ro.disconnect();
  }, []);

  const body = parseColor(color) ?? parseColor(PUTTY_DEFAULTS.color)!;
  const paper = parseColor(background);
  const ink = parseColor(faceColor) ?? parseColor(PUTTY_DEFAULTS.faceColor)!;
  const faceInk =
    contrast(ink, body) < 1.8
      ? luminance(body) > 0.35
        ? rgb(mix(body, BLACK, 0.8))
        : rgb(mix(body, WHITE, 0.9))
      : rgb(ink);

  const pal = {
    shadow: rgb(mix(paper ?? [10, 15, 30], WARM_SHADOW, 0.85), 0.6),
    shadowSoft: rgb(mix(paper ?? [10, 15, 30], WARM_SHADOW, 0.85), 0.25),
    shadowEdge: 'rgba(0,0,0,0)',
  };

  const torso = rect(BODY.x, BODY.y, BODY.w, BODY.h);
  const glyphs = useMemo(
    () =>
      FACES.map((f) => ({
        face: f,
        l: glyph(GLYPHS[f][0]),
        r: glyph(GLYPHS[f][1]),
        m: glyph(GLYPHS[f][2]),
      })),
    []
  );

  // ── Animation loop ─────────────────────────────────────────────────────
  useEffect(() => {
    if (isStatic) return;
    const svg = svgRef.current;
    const root = rootRef.current;
    if (!svg || !root) return;
    const s = simRef.current!;

    const q = (sel: string) => svg.querySelector(`[data-pt='${sel}']`);
    const el = {
      sprite: q('sprite') as SVGElement,
      armL: q('arm-l') as SVGElement,
      armR: q('arm-r') as SVGElement,
      legs: svg.querySelectorAll("[data-pt='leg']"),
      eyeL: q('eye-l') as SVGElement,
      eyeR: q('eye-r') as SVGElement,
      mouth: q('mouth') as SVGElement,
      faces: svg.querySelectorAll('[data-face]'),
      core: q('core') as SVGElement,
      cast: q('cast') as SVGElement,
      zs: svg.querySelectorAll("[data-pt='z']"),
    };

    const set = (n: Element | null, a: string, v: string) => {
      if (n && n.getAttribute(a) !== v) n.setAttribute(a, v);
    };

    let shown: string | null = null;
    const draw = (f: ReturnType<typeof computeFrame>) => {
      set(el.sprite, 'transform', f.sprite);
      set(el.sprite, 'opacity', f.spriteOpacity);
      set(el.armL, 'transform', f.armL);
      set(el.armR, 'transform', f.armR);
      el.legs.forEach((n, i) => set(n, 'transform', f.legs[i]));
      set(el.eyeL, 'transform', f.eyeL);
      set(el.eyeR, 'transform', f.eyeR);
      set(el.mouth, 'transform', f.mouth);
      if (f.face !== shown) {
        shown = f.face;
        el.faces.forEach((n) =>
          set(n, 'display', n.getAttribute('data-face') === f.face ? 'inline' : 'none')
        );
      }
      set(el.core, 'transform', f.core);
      set(el.core, 'opacity', f.coreOpacity);
      set(el.cast, 'transform', f.cast);
      set(el.cast, 'opacity', f.castOpacity);
      el.zs.forEach((n, i) => {
        set(n, 'x', f.z[i].x);
        set(n, 'y', f.z[i].y);
        set(n, 'opacity', f.z[i].opacity);
      });
    };

    let raf = 0;
    let last = 0;
    let clock = 0;
    let visible = false;
    let pageVisible = typeof document !== 'undefined' ? !document.hidden : true;

    const tick = (now: number) => {
      const dt = Math.min(0.034, Math.max(0, (now - last) / 1000));
      last = now;
      clock += dt;
      stepSim(s, dt, clock, optsRef.current);
      draw(computeFrame(s, clock, optsRef.current.reduced));
      raf = requestAnimationFrame(tick);
    };

    const update = () => {
      const run = visible && pageVisible;
      if (run && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      } else if (!run && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && s.enteredAt === Infinity) {
          s.enteredAt = clock + 0.06;
          s.lastActivity = clock;
          s.nextBlink = clock + 1.4;
          if (!optsRef.current.reduced) {
            s.lift = 90;
            s.vy = 0;
          }
        }
        update();
      },
      { threshold: 0.15 }
    );
    io.observe(root);

    const onVisibility = () => {
      pageVisible = !document.hidden;
      update();
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      cancelAnimationFrame(raf);
      raf = 0;
    };
  }, [isStatic]);

  // ── Pointer tracking ───────────────────────────────────────────────────
  useEffect(() => {
    if (!live || typeof window === 'undefined') return;
    const root = rootRef.current;
    const stage = stageRef.current;
    if (!root || !stage) return;
    const s = simRef.current!;

    const onMove = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return;
      const size = Math.min(r.width, r.height);
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2 + size * 0.02;
      const reachX =
        tracking === 'page'
          ? Math.max(window.innerWidth * 0.34, size * 0.55)
          : Math.max(r.width * 0.5, 1);
      const reachY =
        tracking === 'page'
          ? Math.max(window.innerHeight * 0.36, size * 0.55)
          : Math.max(r.height * 0.5, 1);
      s.pointer = { x: clamp((e.clientX - cx) / reachX), y: clamp((e.clientY - cy) / reachY) };
      s.lastMove = s.time;
      wake(s, s.time, optsRef.current.reduced);
    };

    const onLeave = () => {
      s.pointer = null;
    };

    const target = tracking === 'page' ? window : root;
    const leaveTarget = tracking === 'page' ? document.documentElement : root;
    target.addEventListener('pointermove', onMove as any, { passive: true });
    leaveTarget.addEventListener('pointerleave', onLeave as any);

    return () => {
      target.removeEventListener('pointermove', onMove as any);
      leaveTarget.removeEventListener('pointerleave', onLeave as any);
    };
  }, [tracking, live]);

  // ── Poking (pointer + keyboard) ────────────────────────────────────────
  const press = () => {
    const s = simRef.current!;
    if (isStatic || s.pressed) return;
    wake(s, s.time, reduced);
    s.pressed = true;
  };

  const release = (commit?: boolean) => {
    const s = simRef.current!;
    if (!s.pressed) return;
    s.pressed = false;
    s.lastActivity = s.time;
    if (!commit) return;

    s.pokes = s.pokes.filter((p) => s.time - p < 2.2).concat(s.time);
    if (s.pokes.length >= 4) {
      s.pokes = [];
      s.dizzyUntil = s.time + 1.6;
      s.happyUntil = -10;
    } else {
      s.happyUntil = s.time + 1.3;
      s.grumpyUntil = -10;
    }

    if (!reduced) {
      s.squash.v += 2.2;
      hop(s, 300);
    }
    s.nextBlink = s.time + 1.6;
    pokeRef.current?.();
  };

  const words = title.trim() ? title.trim().split(/\s+/) : [];
  const showText = showCaption && (words.length > 0 || !!subtitle.trim() || !!eyebrow.trim());
  const animateText = live && !reduced;
  const ease = [0.22, 1, 0.36, 1];
  const at = (i: number) => 0.62 + i * 0.055;
  const textState = !live || inView ? 'shown' : 'hidden';
  const side = wide && showText;

  const faceGroup = (part: 'l' | 'r' | 'm') =>
    glyphs.map((g) => (
      <path
        key={g.face}
        data-face={g.face}
        d={g[part]}
        fill={faceInk}
        display={g.face === initial.face ? 'inline' : 'none'}
      />
    ));

  return (
    <div
      ref={rootRef}
      className={className}
      style={{
        position: 'relative',
        width: '100%',
        minWidth: 120,
        display: 'flex',
        flexDirection: side ? 'row' : 'column',
        alignItems: side ? 'center' : 'stretch',
        justifyContent: 'center',
        gap: side ? 'clamp(24px, 4vw, 64px)' : 12,
        padding: showCaption ? 'clamp(20px, 5vmin, 64px)' : 0,
        boxSizing: 'border-box',
        overflow: 'hidden',
        background,
        color: textColor,
        ...style,
      }}
    >
      <div
        ref={stageRef}
        role="button"
        tabIndex={0}
        aria-label={label}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            if (!e.repeat) press();
          }
        }}
        onKeyUp={(e) => {
          if (e.key === 'Enter' || e.key === ' ') release(true);
        }}
        onFocus={(e) => {
          let visibleFocus = true;
          try {
            visibleFocus = e.currentTarget.matches(':focus-visible');
          } catch {
            visibleFocus = true;
          }
          setFocusRing(visibleFocus);
        }}
        onBlur={() => {
          setFocusRing(false);
          release(false);
        }}
        style={{
          position: 'relative',
          order: 2,
          flex: side ? '0 1 360px' : '0 1 auto',
          alignSelf: 'center',
          width: '100%',
          maxWidth: 320,
          aspectRatio: '1 / 1',
          minWidth: 0,
          minHeight: 0,
          outline: 'none',
          WebkitTapHighlightColor: 'transparent',
          cursor: 'pointer',
        }}
      >
        <svg
          ref={svgRef}
          viewBox={`0 0 ${VB} ${VB}`}
          preserveAspectRatio="xMidYMid meet"
          aria-hidden="true"
          focusable="false"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            overflow: 'visible',
            userSelect: 'none',
            WebkitUserSelect: 'none',
            touchAction: 'manipulation',
          }}
        >
          <defs>
            <radialGradient id={idOf('core')} cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor={pal.shadow} />
              <stop offset="1" stopColor={pal.shadowEdge} />
            </radialGradient>
            <radialGradient id={idOf('cast')} cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor={pal.shadowSoft} />
              <stop offset="1" stopColor={pal.shadowEdge} />
            </radialGradient>
          </defs>

          {/* Cast Shadow */}
          <ellipse
            data-pt="cast"
            cx={0}
            cy={0}
            rx={U * 9}
            ry={13}
            fill={url('cast')}
            transform={initial.cast}
            opacity={initial.castOpacity}
          />
          {/* Core Shadow */}
          <ellipse
            data-pt="core"
            cx={0}
            cy={0}
            rx={U * 7}
            ry={7}
            fill={url('core')}
            transform={initial.core}
            opacity={initial.coreOpacity}
          />

          {/* Sprite Body, Limbs & Face */}
          <g
            data-pt="sprite"
            transform={initial.sprite}
            opacity={initial.spriteOpacity}
            shapeRendering="crispEdges"
          >
            {LEGS.map((lx, i) => (
              <g key={i} data-pt="leg" transform={initial.legs[i]}>
                <path d={rect(lx, -2.05, 1, 2.05)} fill={color} />
              </g>
            ))}
            <g data-pt="arm-l" transform={initial.armL}>
              <path d={rect(-8, ARM_Y, 2.05, 2)} fill={color} />
            </g>
            <g data-pt="arm-r" transform={initial.armR}>
              <path d={rect(5.95, ARM_Y, 2.05, 2)} fill={color} />
            </g>
            <path d={torso} fill={color} />
            <g data-pt="eye-l" transform={initial.eyeL}>
              {faceGroup('l')}
            </g>
            <g data-pt="eye-r" transform={initial.eyeR}>
              {faceGroup('r')}
            </g>
            <g data-pt="mouth" transform={initial.mouth}>
              {faceGroup('m')}
            </g>

            {/* Interaction Hit Area */}
            <rect
              x={-9 * U}
              y={-11.5 * U}
              width={18 * U}
              height={12.5 * U}
              fill="transparent"
              style={{ cursor: 'pointer', pointerEvents: 'all' }}
              onPointerDown={(e) => {
                if (e.button !== 0) return;
                try {
                  e.currentTarget.setPointerCapture?.(e.pointerId);
                } catch {}
                press();
              }}
              onPointerUp={() => release(true)}
              onPointerCancel={() => release(false)}
              onPointerEnter={() => {
                const s = simRef.current;
                if (s && !s.hover) {
                  s.hover = true;
                  s.hoverSince = s.time;
                  if (s.state === 'awake') s.surprisedUntil = s.time + 0.45;
                }
              }}
              onPointerLeave={() => {
                const s = simRef.current;
                if (s) s.hover = false;
              }}
            />

            {focusRing && (
              <rect
                x={-9 * U}
                y={-11.5 * U}
                width={18 * U}
                height={12.5 * U}
                fill="none"
                stroke={textColor}
                strokeOpacity={0.55}
                strokeWidth={1.5}
                strokeDasharray="3 6"
                pointerEvents="none"
              />
            )}
          </g>

          {/* Sleeping 'Z' Floating Particles */}
          {initial.z.map((z, i) => (
            <text
              key={i}
              data-pt="z"
              x={z.x}
              y={z.y}
              opacity={z.opacity}
              fill={textColor}
              fontSize={24 - i * 4}
              fontStyle="italic"
              fontFamily="monospace, sans-serif"
            >
              z
            </text>
          ))}
        </svg>
      </div>

      {showText && (
        <div
          style={{
            order: side ? 1 : 3,
            display: 'flex',
            flexDirection: 'column',
            alignItems: side ? 'flex-start' : 'center',
            alignSelf: 'center',
            flex: side ? '0 1 420px' : '0 0 auto',
            maxWidth: side ? 420 : 520,
            textAlign: side ? 'left' : 'center',
            pointerEvents: 'none',
          }}
        >
          {eyebrow.trim() && (
            <motion.p
              initial={live ? 'hidden' : false}
              animate={textState}
              variants={{
                hidden: { opacity: 0 },
                shown: { opacity: 0.8, transition: { duration: 0.5, ease, delay: 0.5 } },
              }}
              style={{
                margin: '0 0 12px',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontSize: 12,
                fontWeight: 600,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: color,
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: 999,
                  background: color,
                  boxShadow: `0 0 8px ${color}`,
                  flex: 'none',
                }}
              />
              {eyebrow}
            </motion.p>
          )}

          {words.length > 0 && (
            <p
              aria-label={title}
              style={{
                margin: 0,
                fontSize: 'clamp(22px, 3vw, 32px)',
                fontWeight: 700,
                letterSpacing: '-0.02em',
                lineHeight: 1.15,
                color: textColor,
              }}
            >
              {words.map((wd, i) => (
                <React.Fragment key={i}>
                  <span
                    aria-hidden="true"
                    style={{
                      display: 'inline-block',
                      overflow: 'hidden',
                      verticalAlign: 'top',
                    }}
                  >
                    <motion.span
                      style={{ display: 'inline-block' }}
                      initial={live ? 'hidden' : false}
                      animate={textState}
                      variants={{
                        hidden: animateText ? { y: '110%' } : { opacity: 0 },
                        shown: {
                          y: '0%',
                          opacity: 1,
                          transition: { duration: 0.8, ease, delay: at(i) },
                        },
                      }}
                    >
                      {wd}
                    </motion.span>
                  </span>
                  {i < words.length - 1 ? ' ' : null}
                </React.Fragment>
              ))}
            </p>
          )}

          {subtitle.trim() && (
            <motion.p
              initial={live ? 'hidden' : false}
              animate={textState}
              variants={{
                hidden: { opacity: 0, y: animateText ? 6 : 0 },
                shown: {
                  opacity: 0.65,
                  y: 0,
                  transition: { duration: 0.7, ease, delay: at(words.length) + 0.12 },
                },
              }}
              style={{
                margin: '12px 0 0',
                maxWidth: 360,
                fontSize: 13,
                lineHeight: 1.5,
                color: '#94A3B8',
              }}
            >
              {subtitle}
            </motion.p>
          )}
        </div>
      )}
    </div>
  );
}

Putty.displayName = 'Putty';
