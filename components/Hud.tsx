import React from 'react';
import { GameState } from '../types';
import { Skull } from 'lucide-react';

interface HudProps {
  gameState: GameState;
  faceState: 'normal' | 'shooting' | 'pain' | 'grin';
}

export const Hud: React.FC<HudProps> = ({ gameState, faceState }) => {
  // Doom Face Logic
  let faceUrl = "https://picsum.photos/id/64/100/100"; // Placeholder
  // In a real app we'd use actual sprites. I'll use emoji/css for "face" simulation
  // or just simple colors to represent state.
  
  const getFaceExpression = () => {
      if (gameState.health <= 0) return "💀";
      if (faceState === 'shooting') return "😬";
      if (faceState === 'pain') return "😣";
      if (faceState === 'grin') return "😈";
      if (gameState.health < 30) return "🤕";
      return "😠";
  };

  return (
    <div className="absolute bottom-0 w-full h-16 sm:h-24 bg-stone-800 border-t-4 border-stone-600 flex items-center justify-between px-4 z-20 font-vt323 text-3xl sm:text-4xl text-red-500 select-none">
        <div className="flex items-center gap-4 w-1/4">
            <div className="flex flex-col items-center">
                <span className="text-stone-400 text-xs sm:text-sm uppercase tracking-widest">Ammo</span>
                <span className="text-2xl sm:text-5xl leading-none">{gameState.ammo}</span>
            </div>
            <div className="flex flex-col items-center">
                 <span className="text-stone-400 text-xs sm:text-sm uppercase tracking-widest">Health</span>
                 <span className="text-2xl sm:text-5xl leading-none">{Math.max(0, gameState.health)}%</span>
            </div>
        </div>

        <div className="w-16 h-16 sm:w-20 sm:h-20 bg-stone-900 border-2 border-stone-500 flex items-center justify-center text-4xl sm:text-6xl shadow-inner">
            {getFaceExpression()}
        </div>

        <div className="flex items-center gap-4 w-1/4 justify-end">
            <div className="flex flex-col items-center">
                <span className="text-stone-400 text-xs sm:text-sm uppercase tracking-widest">Armor</span>
                <span className="text-2xl sm:text-5xl leading-none">{gameState.armor}%</span>
            </div>
            <div className="flex flex-col items-center hidden sm:flex">
                 <span className="text-stone-400 text-xs sm:text-sm uppercase tracking-widest">Kills</span>
                 <span className="text-2xl sm:text-5xl leading-none">{gameState.kills}/{gameState.totalEnemies}</span>
            </div>
        </div>
    </div>
  );
};