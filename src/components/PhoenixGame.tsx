import { useRef, useEffect, useCallback, useState } from 'react';
import { createGame, updateGame, renderGame, startGame, getGameDimensions, GameState } from '@/game/engine';
import { initAudio, setMuted, isMuted } from '@/game/audio';
import { Volume2, VolumeX } from 'lucide-react';

const PhoenixGame = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<GameState>(createGame());
  const animRef = useRef<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const [muted, setMutedState] = useState(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const playerStartXRef = useRef(0);

  const toggleMute = useCallback(() => {
    const newMuted = !isMuted();
    setMuted(newMuted);
    setMutedState(newMuted);
  }, []);

  // Resize canvas
  const resize = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = container.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;
  }, []);

  // Game loop
  useEffect(() => {
    resize();
    window.addEventListener('resize', resize);

    const loop = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      updateGame(gameRef.current);
      renderGame(ctx, gameRef.current, canvas.width, canvas.height);
      animRef.current = requestAnimationFrame(loop);
    };
    animRef.current = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener('resize', resize);
    };
  }, [resize]);

  // Keyboard input
  useEffect(() => {
    const keys = new Set<string>();
    const { w: GW } = getGameDimensions();

    const onDown = (e: KeyboardEvent) => {
      keys.add(e.key);
      if (e.key === 'm' || e.key === 'M') toggleMute();
      if (e.key === ' ') {
        e.preventDefault();
        initAudio();
        const g = gameRef.current;
        if (g.state === 'title' || g.state === 'gameover' || g.state === 'victory') {
          startGame(g);
        } else {
          g.shooting = true;
        }
      }
    };
    const onUp = (e: KeyboardEvent) => {
      keys.delete(e.key);
      if (e.key === ' ') gameRef.current.shooting = false;
    };

    const keyLoop = setInterval(() => {
      const g = gameRef.current;
      if (g.state !== 'playing') return;
      if (keys.has('ArrowLeft')) g.targetInputX = Math.max(0, g.targetInputX - 4);
      if (keys.has('ArrowRight')) g.targetInputX = Math.min(GW, g.targetInputX + 4);
    }, 16);

    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      clearInterval(keyLoop);
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, [toggleMute]);

  // Touch input
  const getGameX = useCallback((clientX: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return 0;
    const rect = canvas.getBoundingClientRect();
    const { w: GW, h: GH } = getGameDimensions();
    const scale = Math.min(rect.width / GW, rect.height / GH);
    const offsetX = (rect.width - GW * scale) / 2;
    return (clientX - rect.left - offsetX) / scale;
  }, []);

  const onTouchStart = useCallback((e: React.TouchEvent) => {
    e.preventDefault();
    initAudio();
    const g = gameRef.current;
    if (g.state === 'title' || g.state === 'gameover' || g.state === 'victory') {
      startGame(g);
      return;
    }
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
    playerStartXRef.current = g.targetInputX;
    g.shooting = true;
  }, []);

  const onTouchMove = useCallback((e: React.TouchEvent) => {
    e.preventDefault();
    if (!touchStartRef.current) return;
    const touch = e.touches[0];
    const { w: GW, h: GH } = getGameDimensions();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / GW, rect.height / GH);
    const dx = (touch.clientX - touchStartRef.current.x) / scale;
    gameRef.current.targetInputX = Math.max(0, Math.min(GW, playerStartXRef.current + dx));
  }, []);

  const onTouchEnd = useCallback((e: React.TouchEvent) => {
    e.preventDefault();
    touchStartRef.current = null;
    gameRef.current.shooting = false;
  }, []);

  // Mouse click for desktop start
  const onClick = useCallback(() => {
    initAudio();
    const g = gameRef.current;
    if (g.state === 'title' || g.state === 'gameover' || g.state === 'victory') {
      startGame(g);
    }
  }, []);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 bg-space-deep flex items-center justify-center"
    >
      <canvas
        ref={canvasRef}
        className="block touch-none"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onClick={onClick}
        style={{ imageRendering: 'pixelated' }}
      />
      {/* Scanline overlay */}
      <div className="scanlines fixed inset-0 pointer-events-none z-10" />
      {/* Mute button for mobile */}
      <button
        onClick={(e) => { e.stopPropagation(); initAudio(); toggleMute(); }}
        className="fixed top-3 right-3 z-20 p-2 bg-muted/80 rounded-sm border border-border text-foreground"
        aria-label={muted ? 'Unmute' : 'Mute'}
      >
        {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
      </button>
    </div>
  );
};

export default PhoenixGame;
