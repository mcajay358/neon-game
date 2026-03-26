import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, TerminalSquare } from 'lucide-react';

const TRACKS = [
  { id: 1, title: 'SYS.AUDIO.01', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
  { id: 2, title: 'SYS.AUDIO.02', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
  { id: 3, title: 'SYS.AUDIO.03', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' },
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (isPlaying && audioRef.current) {
      audioRef.current.play().catch((e) => console.error("Audio play failed:", e));
    } else if (!isPlaying && audioRef.current) {
      audioRef.current.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const nextTrack = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const prevTrack = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  const handleEnded = () => {
    nextTrack();
  };

  return (
    <div className="border-4 border-fuchsia-500 bg-black p-4 w-full max-w-md mx-auto font-mono text-cyan-400 relative shadow-[0_0_20px_rgba(255,0,255,0.3)]">
      <div className="absolute top-0 left-0 w-full h-1 bg-cyan-400 animate-pulse" />
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onEnded={handleEnded}
      />
      
      <div className="flex items-center gap-4 border-b-2 border-cyan-400/30 pb-4 mb-4">
        <div className="w-12 h-12 bg-fuchsia-500 text-black flex items-center justify-center shadow-[0_0_10px_#ff00ff]">
          <TerminalSquare className="w-8 h-8" />
        </div>
        <div className="flex-1 overflow-hidden">
          <h3 className="text-xl font-bold truncate uppercase">{currentTrack.title}</h3>
          <p className="text-fuchsia-500 text-sm">STATUS: {isPlaying ? 'STREAMING' : 'HALTED'}</p>
        </div>
        {isPlaying && (
          <div className="flex gap-1 h-6 items-end">
            <div className="w-2 bg-cyan-400 animate-[bounce_0.5s_infinite]" style={{ animationDelay: '0ms' }} />
            <div className="w-2 bg-fuchsia-500 animate-[bounce_0.7s_infinite]" style={{ animationDelay: '100ms' }} />
            <div className="w-2 bg-cyan-400 animate-[bounce_0.6s_infinite]" style={{ animationDelay: '200ms' }} />
          </div>
        )}
      </div>

      <div className="flex items-center justify-between">
        <button 
          onClick={prevTrack}
          className="p-2 hover:bg-cyan-400 hover:text-black transition-colors border-2 border-transparent hover:border-cyan-400"
        >
          <SkipBack className="w-6 h-6" />
        </button>
        
        <button 
          onClick={togglePlay}
          className="px-6 py-2 bg-cyan-400 text-black font-bold hover:bg-fuchsia-500 transition-colors uppercase flex items-center gap-2 shadow-[0_0_10px_#00ffff]"
        >
          {isPlaying ? <><Pause className="w-5 h-5" /> PAUSE</> : <><Play className="w-5 h-5" /> EXECUTE</>}
        </button>
        
        <button 
          onClick={nextTrack}
          className="p-2 hover:bg-cyan-400 hover:text-black transition-colors border-2 border-transparent hover:border-cyan-400"
        >
          <SkipForward className="w-6 h-6" />
        </button>
      </div>

      <div className="flex items-center gap-3 mt-4 pt-4 border-t-2 border-cyan-400/30">
        <button onClick={() => setIsMuted(!isMuted)} className="text-fuchsia-500 hover:text-cyan-400">
          {isMuted || volume === 0 ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={isMuted ? 0 : volume}
          onChange={(e) => {
            setVolume(parseFloat(e.target.value));
            setIsMuted(false);
          }}
          className="w-full h-2 bg-black border-2 border-cyan-400 appearance-none cursor-pointer accent-fuchsia-500"
        />
      </div>
    </div>
  );
}
