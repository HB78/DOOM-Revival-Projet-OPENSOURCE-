
import React, { useRef, useEffect, useState } from 'react';
import { renderFrame } from '../utils/raycaster';
import { GAME_DATA, SCREEN_WIDTH, SCREEN_HEIGHT, INITIAL_ENEMIES } from '../constants';
import { Player, Enemy, GameState } from '../types';
import { Weapon } from './Weapon';
import { Hud } from './Hud';
import { playSound } from '../services/audioService';
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight, Crosshair } from 'lucide-react';

interface GameEngineProps {
  onGameOver: (victory: boolean, kills: number) => void;
}

export const GameEngine: React.FC<GameEngineProps> = ({ onGameOver }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(0);
  
  // Game Engine Refs
  const playerRef = useRef<Player>({
    ...GAME_DATA.spawn,
    planeX: 0,
    planeY: 0.66,
    moveSpeed: 0.08,
    rotSpeed: 0.04
  });
  
  // Head bobbing state
  const bobbingRef = useRef({
    timer: 0,
    offset: 0
  });
  
  const keysPressed = useRef<{ [key: string]: boolean }>({});
  const enemiesRef = useRef<Enemy[]>(JSON.parse(JSON.stringify(INITIAL_ENEMIES)));
  const lastEnemyMoveRef = useRef<number>(0);
  
  const [gameState, setGameState] = useState<GameState>({
    health: 100,
    armor: 0,
    ammo: 50,
    kills: 0,
    totalEnemies: INITIAL_ENEMIES.length,
    hasKey: false,
    isGameOver: false,
    isVictory: false,
  });

  const [isFiring, setIsFiring] = useState(false);
  const [faceState, setFaceState] = useState<'normal' | 'shooting' | 'pain' | 'grin'>('normal');
  const [lastShotTime, setLastShotTime] = useState(0);

  // Input Handling
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysPressed.current[e.code] = true;
      
      // Shooting
      if (e.code === 'Space' || e.code === 'ControlLeft') {
        shoot();
      }
    };
    
    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressed.current[e.code] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameState.ammo]);

  const setKey = (code: string, pressed: boolean) => {
    keysPressed.current[code] = pressed;
  };

  const shoot = () => {
    const now = Date.now();
    if (now - lastShotTime < 500) return;
    
    setLastShotTime(now);
    setIsFiring(true);
    setFaceState('shooting');
    playSound('shoot'); // SFX

    setTimeout(() => {
        setIsFiring(false); 
        setFaceState('normal');
    }, 200);

    // Hitscan Logic
    const p = playerRef.current;
    let hitEnemy = false;
    
    enemiesRef.current.forEach(enemy => {
        if (!enemy.alive) return;
        
        const dx = enemy.x - p.x;
        const dy = enemy.y - p.y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        
        const dirToEnemyX = dx / dist;
        const dirToEnemyY = dy / dist;
        
        const dot = p.dirX * dirToEnemyX + p.dirY * dirToEnemyY;
        
        if (dot > 0.9 && dist < 8) {
            enemy.alive = false;
            hitEnemy = true;
            playSound('demon_death'); // Enemy Death SFX
        }
    });

    if (hitEnemy) {
        setGameState(prev => ({ ...prev, kills: prev.kills + 1 }));
        setFaceState('grin');
        setTimeout(() => setFaceState('normal'), 1000);
    }
  };

  // Update Enemy AI
  const updateEnemies = () => {
      const now = Date.now();
      if (now - lastEnemyMoveRef.current < 100) return; // 10 FPS AI
      lastEnemyMoveRef.current = now;

      const p = playerRef.current;
      const map = GAME_DATA.grid;

      enemiesRef.current.forEach(enemy => {
          if(!enemy.alive) return;

          const dx = p.x - enemy.x;
          const dy = p.y - enemy.y;
          const dist = Math.sqrt(dx*dx + dy*dy);

          // Simple Aggro logic
          if (dist < 10 && dist > 1.5) {
              const moveStep = 0.05;
              const moveX = (dx / dist) * moveStep;
              const moveY = (dy / dist) * moveStep;

              // Basic collision check for enemy
              if (map[Math.floor(enemy.y)][Math.floor(enemy.x + moveX * 2)] === 0) {
                  enemy.x += moveX;
              }
              if (map[Math.floor(enemy.y + moveY * 2)][Math.floor(enemy.x)] === 0) {
                  enemy.y += moveY;
              }
          }
      });
  };

  // Main Loop
  const update = () => {
    if (gameState.isGameOver) return;

    const player = playerRef.current;
    const map = GAME_DATA.grid;
    const moveStep = player.moveSpeed;
    let isMoving = false;

    // Rotation
    if (keysPressed.current['ArrowRight']) {
      const oldDirX = player.dirX;
      player.dirX = player.dirX * Math.cos(-player.rotSpeed) - player.dirY * Math.sin(-player.rotSpeed);
      player.dirY = oldDirX * Math.sin(-player.rotSpeed) + player.dirY * Math.cos(-player.rotSpeed);
      const oldPlaneX = player.planeX;
      player.planeX = player.planeX * Math.cos(-player.rotSpeed) - player.planeY * Math.sin(-player.rotSpeed);
      player.planeY = oldPlaneX * Math.sin(-player.rotSpeed) + player.planeY * Math.cos(player.rotSpeed);
    }
    if (keysPressed.current['ArrowLeft']) {
      const oldDirX = player.dirX;
      player.dirX = player.dirX * Math.cos(player.rotSpeed) - player.dirY * Math.sin(player.rotSpeed);
      player.dirY = oldDirX * Math.sin(player.rotSpeed) + player.dirY * Math.cos(player.rotSpeed);
      const oldPlaneX = player.planeX;
      player.planeX = player.planeX * Math.cos(player.rotSpeed) - player.planeY * Math.sin(player.rotSpeed);
      player.planeY = oldPlaneX * Math.sin(player.rotSpeed) + player.planeY * Math.cos(player.rotSpeed);
    }

    // Movement Vector Calculation
    let dx = 0;
    let dy = 0;

    // Forward/Backward
    if (keysPressed.current['ArrowUp'] || keysPressed.current['KeyW']) {
       dx += player.dirX * moveStep;
       dy += player.dirY * moveStep;
       isMoving = true;
    }
    if (keysPressed.current['ArrowDown'] || keysPressed.current['KeyS']) {
       dx -= player.dirX * moveStep;
       dy -= player.dirY * moveStep;
       isMoving = true;
    }

    // Strafing (Left/Right relative to direction)
    // Right vector is (dirY, -dirX) or similar depending on coordinate system
    // Here: dir = [dirX, dirY]. Perpendicular is [-dirY, dirX]
    if (keysPressed.current['KeyA'] || keysPressed.current['KeyQ']) { // Strafe Left
        dx += player.dirY * moveStep;
        dy += -player.dirX * moveStep;
        isMoving = true;
    }
    if (keysPressed.current['KeyD'] || keysPressed.current['KeyE']) { // Strafe Right
        dx -= player.dirY * moveStep;
        dy -= -player.dirX * moveStep;
        isMoving = true;
    }

    // Apply movement with collision
    if (dx !== 0 || dy !== 0) {
        if (map[Math.floor(player.y)][Math.floor(player.x + dx * 2)] === 0) {
            player.x += dx;
        }
        if (map[Math.floor(player.y + dy * 2)][Math.floor(player.x)] === 0) {
            player.y += dy;
        }
    }

    // Head Bobbing Logic
    if (isMoving) {
        bobbingRef.current.timer += 0.15;
        bobbingRef.current.offset = Math.sin(bobbingRef.current.timer) * 6; // 6 pixel vertical bounce
        
        // Randomly play step sound
        if (Math.sin(bobbingRef.current.timer) > 0.95) {
           // Very subtle step sound could go here
           // playSound('step'); // Optional: can get annoying if too frequent
        }
    } else {
        bobbingRef.current.timer = 0;
        bobbingRef.current.offset = bobbingRef.current.offset * 0.9; // return to center
    }

    // AI Update
    updateEnemies();

    // Collision with Exit (9)
    if (map[Math.floor(player.y)][Math.floor(player.x)] === 9) {
        onGameOver(true, gameState.kills);
        return; 
    }
  };

  const draw = () => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;

    // Clear
    ctx.clearRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);

    // Render 3D Scene
    const zBuffer = new Array(SCREEN_WIDTH).fill(0);
    renderFrame(ctx, playerRef.current, GAME_DATA, enemiesRef.current, zBuffer, bobbingRef.current.offset);
  };

  const loop = () => {
    update();
    draw();
    requestRef.current = requestAnimationFrame(loop);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(loop);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameState.kills]); 

  const btnClass = "bg-stone-800/80 border-2 border-stone-500 text-white active:bg-stone-600 active:border-stone-400 transition-colors select-none touch-none flex items-center justify-center backdrop-blur-sm";

  return (
    <div className="relative w-full h-full bg-black flex items-center justify-center overflow-hidden">
      <canvas 
        ref={canvasRef} 
        width={SCREEN_WIDTH} 
        height={SCREEN_HEIGHT}
        className="w-full h-full object-contain image-pixelated max-w-[120vh]"
      />
      <Weapon isFiring={isFiring} />
      <Hud gameState={gameState} faceState={faceState} />
      
      {/* Retro Scanline Overlay */}
      <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-30 bg-[length:100%_2px,3px_100%]"></div>

      {/* Mobile / On-screen Controls */}
      <div className="absolute bottom-[5.5rem] left-4 z-50 flex flex-col gap-2 opacity-80">
          <div className="flex justify-center">
             <button
                className={`${btnClass} w-14 h-14 rounded-t-xl`}
                onMouseDown={() => setKey('ArrowUp', true)}
                onMouseUp={() => setKey('ArrowUp', false)}
                onMouseLeave={() => setKey('ArrowUp', false)}
                onTouchStart={(e) => { e.preventDefault(); setKey('ArrowUp', true); }}
                onTouchEnd={(e) => { e.preventDefault(); setKey('ArrowUp', false); }}
             >
               <ChevronUp size={32} />
             </button>
          </div>
          <div className="flex gap-2">
             <button
                className={`${btnClass} w-14 h-14 rounded-l-xl`}
                onMouseDown={() => setKey('ArrowLeft', true)}
                onMouseUp={() => setKey('ArrowLeft', false)}
                onMouseLeave={() => setKey('ArrowLeft', false)}
                onTouchStart={(e) => { e.preventDefault(); setKey('ArrowLeft', true); }}
                onTouchEnd={(e) => { e.preventDefault(); setKey('ArrowLeft', false); }}
             >
               <ChevronLeft size={32} />
             </button>
             <button
                className={`${btnClass} w-14 h-14`}
                onMouseDown={() => setKey('ArrowDown', true)}
                onMouseUp={() => setKey('ArrowDown', false)}
                onMouseLeave={() => setKey('ArrowDown', false)}
                onTouchStart={(e) => { e.preventDefault(); setKey('ArrowDown', true); }}
                onTouchEnd={(e) => { e.preventDefault(); setKey('ArrowDown', false); }}
             >
               <ChevronDown size={32} />
             </button>
             <button
                className={`${btnClass} w-14 h-14 rounded-r-xl`}
                onMouseDown={() => setKey('ArrowRight', true)}
                onMouseUp={() => setKey('ArrowRight', false)}
                onMouseLeave={() => setKey('ArrowRight', false)}
                onTouchStart={(e) => { e.preventDefault(); setKey('ArrowRight', true); }}
                onTouchEnd={(e) => { e.preventDefault(); setKey('ArrowRight', false); }}
             >
               <ChevronRight size={32} />
             </button>
          </div>
      </div>

      <div className="absolute bottom-[6rem] right-4 z-50 opacity-80">
           <button
                className={`${btnClass} w-20 h-20 rounded-full border-4 border-red-800 bg-red-900/80 active:bg-red-700 shadow-[0_0_15px_rgba(220,38,38,0.5)]`}
                onMouseDown={() => shoot()}
                onTouchStart={(e) => { e.preventDefault(); shoot(); }}
             >
               <Crosshair size={36} />
             </button>
      </div>
      
      {/* Desktop Hints */}
      <div className="hidden sm:block absolute top-4 right-4 text-stone-500 text-sm font-vt323 bg-black/50 p-2 border border-stone-800 rounded">
          <p>WASD: Move/Strafe</p>
          <p>Arrows: Rotate</p>
          <p>SPACE: Fire</p>
      </div>
    </div>
  );
};
