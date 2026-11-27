'use client';

import React, {
  useRef,
  useEffect,
  useState,
  useCallback,
  memo,
} from 'react';

const DINO_WIDTH = 44;
const DINO_HEIGHT = 47;
const OBSTACLE_WIDTH = 20;
const OBSTACLE_HEIGHT = 40;
const BUILDING_WIDTH = 32;
const BUILDING_HEIGHT = 48;
const BIRD_WIDTH = 32;
const BIRD_HEIGHT = 20;
const GAME_HEIGHT = 160;
const GAME_WIDTH = 500;
const GRAVITY = 0.6;
const JUMP_VELOCITY = -10.5;
const INITIAL_SPEED = 6;
const SPEED_INCREMENT = 0.002;
const OBSTACLE_INTERVAL = 1300;

function getRandomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export interface NinjaRunnerProps {
  backgroundColor?: string;
  groundColor?: string;
  groundY?: number; // 0 - 1000, default 800 (80%)
  ninjaColor1?: string;
  ninjaColor2?: string;
  obstacleColor1?: string;
  obstacleColor2?: string;
  soundEnabled?: boolean;
  className?: string;
}

interface Obstacle {
  id: number;
  x: number;
  y: number;
  type: 'single' | 'double' | 'torii' | 'building' | 'bird' | 'kite';
}

export function NinjaRunner({
  backgroundColor = 'transparent',
  groundColor = 'rgba(56, 189, 248, 0.4)',
  groundY = 780,
  ninjaColor1 = '#00d2ff',
  ninjaColor2 = '#3847ff',
  obstacleColor1 = '#3847ff',
  obstacleColor2 = '#00d2ff',
  soundEnabled = true,
  className = '',
}: NinjaRunnerProps) {
  const [dinoY, setDinoY] = useState(0);
  const [obstacles, setObstacles] = useState<Obstacle[]>([]);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [running, setRunning] = useState(false);

  const state = useRef({
    dinoY: 0,
    dinoV: 0,
    jumping: false,
    running: false,
    gameOver: false,
    obstacles: [] as Obstacle[],
    score: 0,
    speed: INITIAL_SPEED,
    gameWidth: GAME_WIDTH,
    gameHeight: GAME_HEIGHT,
  });

  const gameRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!gameRef.current) return;
    const obs = new ResizeObserver((entries) => {
      if (entries[0]) {
        state.current.gameWidth = entries[0].contentRect.width;
        state.current.gameHeight = entries[0].contentRect.height;
      }
    });
    obs.observe(gameRef.current);
    return () => obs.disconnect();
  }, []);

  const lastObstacle = useRef(Date.now());
  const audioCtxRef = useRef<AudioContext | null>(null);
  const lastScoreSound = useRef(0);

  const ninjaBg = `linear-gradient(135deg, ${ninjaColor1}, ${ninjaColor2})`;
  const obstacleBg = `linear-gradient(135deg, ${obstacleColor1}, ${obstacleColor2})`;

  const initAudio = () => {
    if (!audioCtxRef.current && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        audioCtxRef.current = new AudioCtx();
      }
    }
  };

  const playSound = useCallback(
    (freq: number, type: OscillatorType, duration: number) => {
      if (!soundEnabled || !audioCtxRef.current) return;
      try {
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') {
          ctx.resume();
        }
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + duration);
      } catch {}
    },
    [soundEnabled]
  );

  const reset = useCallback(() => {
    const s = state.current;
    s.running = true;
    s.dinoY = 0;
    s.dinoV = JUMP_VELOCITY;
    s.obstacles = [];
    s.score = 0;
    s.speed = INITIAL_SPEED;
    s.gameOver = false;
    s.jumping = true;
    setRunning(true);
    setGameOver(false);
    setDinoY(0);
    setObstacles([]);
    setScore(0);
    lastObstacle.current = Date.now();
    lastScoreSound.current = 0;
    playSound(440, 'square', 0.1);
  }, [playSound]);

  const jump = useCallback(() => {
    const s = state.current;
    if (!s.jumping && !s.gameOver && s.running) {
      s.jumping = true;
      s.dinoV = JUMP_VELOCITY;
      playSound(440, 'square', 0.1);
    }
  }, [playSound]);

  const handleAction = useCallback(() => {
    initAudio();
    const s = state.current;
    if (s.gameOver) {
      reset();
    } else if (!s.running) {
      reset();
    } else {
      jump();
    }
  }, [jump, reset]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'ArrowUp') {
        e.preventDefault();
        handleAction();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleAction]);

  useEffect(() => {
    let anim: number;
    let lastTime = performance.now();

    function loop(now: number) {
      const dt = Math.min(1, (now - lastTime) / 16.67);
      lastTime = now;
      const s = state.current;

      if (!s.running) {
        anim = requestAnimationFrame(loop);
        return;
      }

      let newY = s.dinoY + s.dinoV * dt;
      let newV = s.dinoV + GRAVITY * dt;
      if (newY >= 0 && newV > 0) {
        newY = 0;
        newV = 0;
        s.jumping = false;
      }
      s.dinoY = newY;
      s.dinoV = newV;

      s.obstacles = s.obstacles
        .filter((o) => o.x + OBSTACLE_WIDTH > -60)
        .map((o) => {
          let currentSpeed = s.speed;
          if (o.type === 'bird') {
            currentSpeed = s.speed * 1.55;
          }
          return {
            ...o,
            x: o.x - currentSpeed * dt,
          };
        });

      if (Date.now() - lastObstacle.current > OBSTACLE_INTERVAL + getRandomInt(-400, 400)) {
        const r = Math.random();
        let type: Obstacle['type'] = 'double';
        if (r < 0.2) type = 'torii';
        else if (r < 0.4) type = 'kite';
        else if (r < 0.6) type = 'bird';
        else if (r < 0.8) type = 'single';

        let y = 0;
        if (type === 'bird') y = getRandomInt(12, 48);
        if (type === 'kite') y = getRandomInt(75, 95);

        const currentWidth = s.gameWidth || GAME_WIDTH;
        s.obstacles.push({
          id: Math.random(),
          x: currentWidth,
          y,
          type,
        });
        lastObstacle.current = Date.now();
      }

      s.score += s.speed * dt * 0.1;
      s.speed += SPEED_INCREMENT * dt;

      if (Math.floor(s.score / 100) > lastScoreSound.current && Math.floor(s.score) > 0) {
        lastScoreSound.current = Math.floor(s.score / 100);
        playSound(620, 'sine', 0.12);
      }

      const groundY_px = (s.gameHeight || GAME_HEIGHT) * (groundY / 1000);
      const dinoContainerY = groundY_px + 13 - DINO_HEIGHT + s.dinoY;

      let dinoBoxes = [
        { x: 20 + 16, y: dinoContainerY + 3, w: 14, h: 12 },
        { x: 20 + 10, y: dinoContainerY + 15, w: 24, h: 27 },
      ];

      if (s.jumping) {
        dinoBoxes = [
          { x: 20 + 16, y: dinoContainerY, w: 14, h: 14 },
          { x: 20 + 12, y: dinoContainerY + 14, w: 22, h: 22 },
        ];
      }

      let hit = false;
      for (const o of s.obstacles) {
        let oBox = {
          x: o.x + 4,
          y: groundY_px - 2 - OBSTACLE_HEIGHT + 4,
          w: 12,
          h: OBSTACLE_HEIGHT - 8,
        };

        if (o.type === 'single') {
          oBox = { x: o.x + 4, y: groundY_px - 2 - OBSTACLE_HEIGHT + 4, w: 12, h: OBSTACLE_HEIGHT - 8 };
        } else if (o.type === 'double') {
          const baseY = groundY_px - 2 - OBSTACLE_HEIGHT;
          oBox = { x: o.x + 6, y: baseY + 4, w: 24, h: OBSTACLE_HEIGHT - 8 };
        } else if (o.type === 'torii' || o.type === 'building') {
          oBox = { x: o.x + 4, y: groundY_px - 2 - 24 + 4, w: 24, h: 16 };
        } else if (o.type === 'bird') {
          const containerY = groundY_px - 2 - (o.y || 0) - BIRD_HEIGHT;
          const isSpinning = Math.floor((o.id || 1) * 10) % 2 !== 0;
          oBox = isSpinning
            ? { x: o.x + 8, y: containerY + 2, w: 16, h: 16 }
            : { x: o.x + 6, y: containerY + 6, w: 20, h: 8 };
        } else if (o.type === 'kite') {
          const containerY = groundY_px - 2 - (o.y || 0) - BIRD_HEIGHT;
          oBox = { x: o.x + 8, y: containerY - 2, w: 16, h: 18 };
        }

        for (const dBox of dinoBoxes) {
          if (
            dBox.x < oBox.x + oBox.w &&
            dBox.x + dBox.w > oBox.x &&
            dBox.y < oBox.y + oBox.h &&
            dBox.y + dBox.h > oBox.y
          ) {
            hit = true;
            break;
          }
        }
        if (hit) break;
      }

      setDinoY(s.dinoY);
      setObstacles([...s.obstacles]);
      setScore(s.score);

      if (hit && !s.gameOver) {
        s.gameOver = true;
        s.running = false;
        setGameOver(true);
        setRunning(false);
        playSound(140, 'sawtooth', 0.28);
      }

      anim = requestAnimationFrame(loop);
    }

    anim = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(anim);
  }, [groundY, playSound]);

  const displayScore = Math.floor(score);

  return (
    <div
      ref={gameRef}
      className={`relative w-full h-full overflow-hidden select-none touch-manipulation cursor-pointer ${className}`}
      style={{ background: backgroundColor }}
      tabIndex={0}
      onClick={handleAction}
    >
      {/* Obstacles */}
      {obstacles.map((o) => {
        const isSpinning = o.type === 'bird' && Math.floor((o.id || 1) * 10) % 2 !== 0;
        const isBobbing = o.type === 'kite';
        const animClass = isSpinning ? 'ninja-spin' : isBobbing ? 'ninja-bob' : '';

        return (
          <div
            key={o.id}
            style={{
              position: 'absolute',
              left: 0,
              top: `calc(${groundY / 10}% - ${2 + (o.y || 0)}px)`,
              transform: `translate3d(${o.x}px, 0, 0)`,
            }}
          >
            <div style={{ position: 'absolute', bottom: 0, left: 0 }}>
              {(o.type === 'torii' || o.type === 'building') && <ToriiGate bgCss={obstacleBg} />}
              {(o.type === 'bird' || o.type === 'kite') && (
                <KunaiOrShuriken bgCss={obstacleBg} type={o.type} id={o.id} animClass={animClass} />
              )}
              {(o.type === 'single' || o.type === 'double') && (
                <LanternObstacle bgCss={obstacleBg} type={o.type} />
              )}
            </div>
          </div>
        );
      })}

      {/* Running Ninja */}
      <div
        style={{
          position: 'absolute',
          left: 24,
          top: `calc(${groundY / 10}% + 13px)`,
          transform: `translate3d(0, ${dinoY}px, 0)`,
          zIndex: 10,
        }}
      >
        <div style={{ position: 'absolute', bottom: 0, left: 0 }}>
          <NinjaSprite bgCss={ninjaBg} jumping={state.current.jumping} gameOver={gameOver} />
        </div>
      </div>

      {/* Ground Line */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: `${groundY / 10}%`,
          height: 2,
          background: groundColor,
          boxShadow: '0 0 10px rgba(56, 189, 248, 0.5)',
        }}
      />

      {/* Ground Floor Fill */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: `${groundY / 10}%`,
          width: '100%',
          bottom: 0,
          background: backgroundColor,
          zIndex: 15,
        }}
      />

      {/* Score Header */}
      <div className="absolute top-3 right-4 z-20 pointer-events-none font-mono text-xs sm:text-sm font-bold tracking-wider text-cyan-400 drop-shadow-[0_0_8px_rgba(6,182,212,0.6)]">
        SCORE {displayScore.toString().padStart(5, '0')}
      </div>

      {/* Start Overlay Screen */}
      {!running && !gameOver && score === 0 && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center pointer-events-none text-center px-4">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs sm:text-sm font-semibold backdrop-blur-md animate-pulse">
            <span>Tap or Press Space to Jump</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">Dodge obstacles and jump over lanterns & kunai</p>
        </div>
      )}

      {/* Game Over Screen */}
      {gameOver && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center pointer-events-none text-center px-4">
          <span className="text-xl sm:text-2xl font-extrabold tracking-wider text-rose-500 drop-shadow-[0_0_12px_rgba(244,63,94,0.6)]">
            GAME OVER
          </span>
          <span className="text-xs sm:text-sm text-cyan-300 font-medium mt-1">
            Score: {displayScore} • Click or Space to Restart
          </span>
        </div>
      )}

      {/* Keyframe animations */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
            @keyframes ninjaSpin { 100% { transform: rotate(360deg); } }
            .ninja-spin { animation: ninjaSpin 0.55s linear infinite; transform-origin: center; }
            @keyframes ninjaBob { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-4px); } }
            .ninja-bob { animation: ninjaBob 2s ease-in-out infinite; }
          `,
        }}
      />
    </div>
  );
}

/**
 * Animated SVG Ninja Sprite
 */
const NinjaSprite = memo(function NinjaSprite({
  bgCss,
  jumping,
  gameOver,
}: {
  bgCss: string;
  jumping: boolean;
  gameOver: boolean;
}) {
  const stateClass = gameOver ? 'paused' : jumping ? 'jumping' : 'running';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <style>
    @keyframes runThigh { 0% { transform: rotate(50deg); } 50% { transform: rotate(-50deg); } 100% { transform: rotate(50deg); } }
    @keyframes runCalf { 0% { transform: rotate(80deg); } 25% { transform: rotate(0deg); } 50% { transform: rotate(10deg); } 75% { transform: rotate(90deg); } 100% { transform: rotate(80deg); } }
    @keyframes flap { 0%, 100% { transform: rotate(0deg); } 50% { transform: rotate(-10deg) scaleX(0.9); } }
    @keyframes bounce { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-3px); } }
    .thigh { transform-origin: 45px 55px; }
    .calf { transform-origin: 50px 70px; }
    .headband { transform-origin: 60px 15px; }
    .running .thigh1 { animation: runThigh 0.4s infinite; }
    .running .calf1 { animation: runCalf 0.4s infinite; }
    .running .thigh2 { animation: runThigh 0.4s infinite; animation-delay: -0.2s; }
    .running .calf2 { animation: runCalf 0.4s infinite; animation-delay: -0.2s; }
    .running .headband { animation: flap 0.15s infinite; }
    .running .body-group { animation: bounce 0.2s infinite; }
    .jumping .thigh1 { transform: rotate(-20deg); }
    .jumping .calf1 { transform: rotate(10deg); }
    .jumping .thigh2 { transform: rotate(50deg); }
    .jumping .calf2 { transform: rotate(80deg); }
    .jumping .headband { transform: rotate(-20deg); }
    .jumping .body-group { transform: translateY(-10px) rotate(15deg); transform-origin: 50px 50px; }
  </style>
  <g class="${stateClass}">
    <g class="body-group">
      <path d="M 55 35 Q 25 30 10 15" stroke="black" stroke-width="7" stroke-linecap="round" fill="none" />
    </g>
    <g class="thigh thigh2">
       <path d="M 45 55 L 50 70" stroke="black" stroke-width="9" stroke-linecap="round" />
       <g class="calf calf2">
          <path d="M 50 70 L 45 85 L 55 85" stroke="black" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none" />
       </g>
    </g>
    <g class="body-group">
        <path d="M 60 30 L 45 55" stroke="black" stroke-width="14" stroke-linecap="round" />
        <path fill-rule="evenodd" fill="black" d="M 55 15 A 10 10 0 1 0 75 15 A 10 10 0 1 0 55 15 Z M 63 12 L 75 12 L 73 16 L 61 16 Z" />
        <g class="headband">
           <path d="M 60 15 Q 30 10 15 20 Q 35 25 60 19 Z" fill="black" />
        </g>
        <path d="M 55 35 L 75 40" stroke="black" stroke-width="8" stroke-linecap="round" />
    </g>
    <g class="thigh thigh1">
       <path d="M 45 55 L 50 70" stroke="black" stroke-width="9" stroke-linecap="round" />
       <g class="calf calf1">
          <path d="M 50 70 L 45 85 L 55 85" stroke="black" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none" />
       </g>
    </g>
  </g>
</svg>`;

  return (
    <div
      style={{
        width: DINO_WIDTH,
        height: DINO_HEIGHT,
        background: bgCss,
        WebkitMaskImage: `url('data:image/svg+xml;utf8,${encodeURIComponent(svg)}')`,
        WebkitMaskSize: 'contain',
        WebkitMaskRepeat: 'no-repeat',
      }}
    />
  );
});

/**
 * Japanese Lantern Obstacle
 */
const LanternObstacle = memo(function LanternObstacle({
  bgCss,
  type,
}: {
  bgCss: string;
  type: 'single' | 'double';
}) {
  const w = OBSTACLE_WIDTH * (type === 'double' ? 2 : 1);
  const isDouble = type === 'double';
  const svg = isDouble
    ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 33"><rect fill="black" x="2" y="28" width="11" height="5"/><rect fill="black" x="5" y="20" width="5" height="8"/><rect fill="black" x="1" y="17" width="13" height="3"/><rect fill="black" x="3" y="9" width="9" height="8"/><rect fill="black" x="0" y="5" width="15" height="4"/><rect fill="black" x="4" y="2" width="7" height="3"/><rect fill="black" x="6" y="0" width="3" height="2"/><rect fill="black" x="17" y="28" width="11" height="5"/><rect fill="black" x="20" y="20" width="5" height="8"/><rect fill="black" x="16" y="17" width="13" height="3"/><rect fill="black" x="18" y="9" width="9" height="8"/><rect fill="black" x="15" y="5" width="15" height="4"/><rect fill="black" x="19" y="2" width="7" height="3"/><rect fill="black" x="21" y="0" width="3" height="2"/></svg>`
    : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 15 33"><rect fill="black" x="2" y="28" width="11" height="5"/><rect fill="black" x="5" y="20" width="5" height="8"/><rect fill="black" x="1" y="17" width="13" height="3"/><rect fill="black" x="3" y="9" width="9" height="8"/><rect fill="black" x="0" y="5" width="15" height="4"/><rect fill="black" x="4" y="2" width="7" height="3"/><rect fill="black" x="6" y="0" width="3" height="2"/></svg>`;

  return (
    <div
      style={{
        width: w,
        height: OBSTACLE_HEIGHT,
        background: bgCss,
        WebkitMaskImage: `url('data:image/svg+xml;utf8,${encodeURIComponent(svg)}')`,
        WebkitMaskSize: 'contain',
        WebkitMaskRepeat: 'no-repeat',
        WebkitMaskPosition: 'bottom',
      }}
    />
  );
});

/**
 * Torii Gate
 */
const ToriiGate = memo(function ToriiGate({ bgCss }: { bgCss: string }) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 45"><rect fill="black" x="0" y="5" width="60" height="5"/><rect fill="black" x="5" y="0" width="50" height="5"/><rect fill="black" x="5" y="15" width="50" height="4"/><rect fill="black" x="12" y="5" width="6" height="40"/><rect fill="black" x="42" y="5" width="6" height="40"/><rect fill="black" x="28" y="10" width="4" height="5"/></svg>`;
  return (
    <div
      style={{
        width: BUILDING_WIDTH,
        height: BUILDING_HEIGHT,
        background: bgCss,
        WebkitMaskImage: `url('data:image/svg+xml;utf8,${encodeURIComponent(svg)}')`,
        WebkitMaskSize: 'contain',
        WebkitMaskRepeat: 'no-repeat',
        WebkitMaskPosition: 'bottom',
      }}
    />
  );
});

/**
 * Kunai, Shuriken, or Kite
 */
const KunaiOrShuriken = memo(function KunaiOrShuriken({
  bgCss,
  type,
  id,
  animClass,
}: {
  bgCss: string;
  type: string;
  id?: number;
  animClass?: string;
}) {
  const isKunai = Math.floor((id || 1) * 10) % 2 === 0;
  let svg = '';
  if (type === 'kite') {
    svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 42 32"><polygon fill="black" points="20,2 6,16 20,30 34,16" /><path d="M 34 16 Q 38 10 40 16 T 42 20" stroke="black" stroke-width="2" fill="none"/><path d="M 20 30 Q 25 32 25 28 T 30 30" stroke="black" stroke-width="2" fill="none"/></svg>`;
  } else {
    svg = isKunai
      ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 42 32"><path fill="black" fill-rule="evenodd" d="M 36 12 A 4 4 0 1 0 36 20 A 4 4 0 1 0 36 12 Z M 36 14 A 2 2 0 1 1 36 18 A 2 2 0 1 1 36 14 Z"/><rect fill="black" x="24" y="14" width="8" height="4"/><rect fill="black" x="22" y="10" width="2" height="12"/><polygon fill="black" points="22,12 2,16 22,20"/></svg>`
      : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 42 32"><path fill="black" fill-rule="evenodd" d="M 21 6 L 24 16 L 34 19 L 24 22 L 21 32 L 18 22 L 8 19 L 18 16 Z M 21 16 A 3 3 0 1 0 21 22 A 3 3 0 1 0 21 16 Z"/></svg>`;
  }

  return (
    <div
      className={animClass || ''}
      style={{
        width: BIRD_WIDTH,
        height: BIRD_HEIGHT,
        background: bgCss,
        WebkitMaskImage: `url('data:image/svg+xml;utf8,${encodeURIComponent(svg)}')`,
        WebkitMaskSize: 'contain',
        WebkitMaskRepeat: 'no-repeat',
        WebkitMaskPosition: 'center',
      }}
    />
  );
});

export default NinjaRunner;
