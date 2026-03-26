/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';
import { Terminal } from 'lucide-react';

export default function App() {
  return (
    <div className="min-h-screen bg-black text-cyan-400 flex flex-col relative overflow-hidden font-sans selection:bg-fuchsia-500 selection:text-black">
      {/* Static Noise Overlay */}
      <div className="absolute inset-0 static-noise z-50 mix-blend-difference" />
      
      {/* Header */}
      <header className="w-full p-6 flex items-center justify-center relative z-10 border-b-4 border-fuchsia-500 bg-black">
        <div className="flex items-center gap-4">
          <Terminal className="w-10 h-10 text-fuchsia-500 animate-pulse" />
          <h1 
            className="text-3xl md:text-5xl font-black uppercase tracking-widest glitch-text text-cyan-400" 
            data-text="SYS.PROTOCOL_SNAKE"
          >
            SYS.PROTOCOL_SNAKE
          </h1>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center gap-8 p-6 relative z-10 w-full max-w-5xl mx-auto">
        
        {/* Center: Snake Game */}
        <div className="w-full flex justify-center">
          <SnakeGame />
        </div>

        {/* Bottom: Music Player */}
        <div className="w-full flex justify-center">
          <MusicPlayer />
        </div>

      </main>
    </div>
  );
}
