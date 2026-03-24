import React from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';

export default function App() {
  return (
    <div className="min-h-screen bg-[#050505] text-[#00e5ff] font-pixel flex flex-col items-center justify-center p-4 overflow-hidden selection:bg-[#ff0055] selection:text-[#00e5ff]">
      <div className="z-10 text-center mb-8 mt-4 border-b-4 border-[#ff0055] pb-4 w-full max-w-4xl shadow-[0_4px_15px_-3px_#ff0055]">
        <h1 className="neon-text-cyan text-6xl md:text-8xl lg:text-9xl uppercase tracking-tighter">
          NEON SNAKE BEATS
        </h1>
        <p className="text-[#ff0055] mt-4 tracking-widest text-xl neon-text-magenta">
          &gt; EXECUTING_PROTOCOL: SNAKE_AUDIO_SYNC...
        </p>
      </div>
      
      <div className="flex flex-col xl:flex-row gap-8 items-center xl:items-start justify-center w-full max-w-6xl z-10">
        <MusicPlayer />
        <SnakeGame />
      </div>
    </div>
  );
}
