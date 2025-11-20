import React, { useState, useEffect } from 'react';
import { Screen } from './types';
import { GameEngine } from './components/GameEngine';
import { generateMissionBriefing, generateMissionDebrief } from './services/geminiService';
import { Skull, Play, RotateCcw } from 'lucide-react';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>(Screen.BOOT);
  const [briefingText, setBriefingText] = useState<string>('');
  const [debriefText, setDebriefText] = useState<string>('');
  const [finalStats, setFinalStats] = useState({ kills: 0, victory: false });

  // Initial Boot Sequence
  useEffect(() => {
    const boot = async () => {
      await new Promise(r => setTimeout(r, 1500));
      setCurrentScreen(Screen.BRIEFING);
      const text = await generateMissionBriefing();
      setBriefingText(text);
    };
    boot();
  }, []);

  const startGame = () => {
    setCurrentScreen(Screen.GAME);
  };

  const handleGameOver = async (victory: boolean, kills: number) => {
    setFinalStats({ kills, victory });
    setCurrentScreen(victory ? Screen.VICTORY : Screen.DEATH);
    const text = await generateMissionDebrief(victory, kills);
    setDebriefText(text);
  };

  const resetGame = () => {
    // Hard reload to reset all refs and state cleanly for this simplified engine
    window.location.reload();
  };

  return (
    <div className="w-full h-screen bg-black text-green-500 font-vt323 flex flex-col relative overflow-hidden">
      
      {/* BOOT SCREEN */}
      {currentScreen === Screen.BOOT && (
        <div className="flex-1 flex flex-col items-center justify-center animate-pulse">
          <h1 className="text-6xl mb-4 text-red-600 tracking-tighter">REACT DOOM II</h1>
          <p className="text-xl text-stone-400">INITIALIZING UAC SYSTEMS...</p>
          <div className="mt-8 w-64 h-2 bg-stone-800 rounded">
             <div className="h-full bg-red-600 animate-[width_1.5s_ease-in-out_forwards]" style={{width: '100%'}}></div>
          </div>
        </div>
      )}

      {/* BRIEFING SCREEN */}
      {currentScreen === Screen.BRIEFING && (
        <div className="flex-1 flex flex-col items-center justify-center p-8 max-w-2xl mx-auto">
          <div className="border-2 border-green-800 bg-black p-6 w-full shadow-[0_0_20px_rgba(0,255,0,0.2)]">
            <h2 className="text-3xl mb-4 border-b border-green-800 pb-2 text-green-400">INCOMING TRANSMISSION...</h2>
            <p className="text-2xl leading-relaxed whitespace-pre-line typing-effect text-white">
              {briefingText || "DECODING..."}
            </p>
          </div>
          <button 
            onClick={startGame}
            className="mt-8 px-8 py-4 bg-red-900 hover:bg-red-700 text-white text-3xl border-2 border-red-500 flex items-center gap-2 transition-all hover:scale-105"
          >
            <Play size={32} /> ENTER SECTOR 7
          </button>
        </div>
      )}

      {/* GAME SCREEN */}
      {currentScreen === Screen.GAME && (
        <GameEngine onGameOver={handleGameOver} />
      )}

      {/* GAME OVER / VICTORY */}
      {(currentScreen === Screen.VICTORY || currentScreen === Screen.DEATH) && (
        <div className="flex-1 flex flex-col items-center justify-center z-50 bg-black/90 absolute inset-0">
          <h1 className={`text-8xl mb-2 ${currentScreen === Screen.VICTORY ? 'text-yellow-400' : 'text-red-700'}`}>
            {currentScreen === Screen.VICTORY ? 'VICTORY' : 'KIA'}
          </h1>
          
          <div className="text-center mb-8">
             <p className="text-3xl text-stone-300 mb-4">STATS</p>
             <div className="flex gap-8 text-2xl text-stone-500">
                <div>KILLS: <span className="text-white">{finalStats.kills}</span></div>
                <div>RESULT: <span className="text-white">{currentScreen === Screen.VICTORY ? 'EXTRACTED' : 'LOST'}</span></div>
             </div>
          </div>

          <div className="max-w-xl border-l-4 border-stone-700 pl-6 py-2 mb-12">
             <p className="text-stone-400 text-xl italic">"{debriefText || "..."}"</p>
             <p className="text-stone-600 text-sm mt-2">- UAC COMMAND</p>
          </div>

          <button 
            onClick={resetGame}
            className="px-8 py-3 bg-stone-800 hover:bg-stone-700 text-white text-2xl border border-stone-500 flex items-center gap-2"
          >
            <RotateCcw size={24} /> RESPAWN
          </button>
        </div>
      )}
    </div>
  );
}