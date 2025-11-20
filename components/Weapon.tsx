import React, { useEffect, useState } from 'react';

interface WeaponProps {
  isFiring: boolean;
}

export const Weapon: React.FC<WeaponProps> = ({ isFiring }) => {
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    if (isFiring) {
      // Simple animation sequence
      // 0: Idle, 1: Fire (Up), 2: Reload (Down), 0: Idle
      setFrame(1);
      const t1 = setTimeout(() => setFrame(2), 100);
      const t2 = setTimeout(() => setFrame(0), 500);
      return () => { clearTimeout(t1); clearTimeout(t2); };
    }
  }, [isFiring]);

  return (
    <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full max-w-lg h-64 flex items-end justify-center pointer-events-none z-10">
        {/* This is a CSS representation of the double barrel shotgun */}
        <div className={`relative transition-transform duration-100 ${frame === 1 ? '-translate-y-4 scale-105' : frame === 2 ? 'translate-y-10' : ''}`}>
             {/* Barrels */}
             <div className="flex gap-2">
                <div className="w-12 h-48 bg-gradient-to-b from-stone-600 to-black border-l-2 border-stone-500"></div>
                <div className="w-12 h-48 bg-gradient-to-b from-stone-600 to-black border-r-2 border-stone-500"></div>
             </div>
             {/* Muzzle Flash */}
             {frame === 1 && (
                <div className="absolute -top-20 -left-10 w-44 h-32 bg-yellow-400 rounded-full opacity-80 blur-xl animate-pulse"></div>
             )}
             {/* Stock/Hands */}
             <div className="absolute bottom-0 -left-10 w-64 h-20 bg-stone-800 rounded-t-3xl"></div>
        </div>
    </div>
  );
};