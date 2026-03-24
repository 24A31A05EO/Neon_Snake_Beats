import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Terminal } from 'lucide-react';

const TRACKS = [
  {
    id: 1,
    title: "AUDIO_LOG_01.WAV",
    artist: "SYS.ADMIN",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
  },
  {
    id: 2,
    title: "CORRUPTED_STREAM_BETA",
    artist: "UNKNOWN_ENTITY",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
  },
  {
    id: 3,
    title: "RAW_DATA_WAVE",
    artist: "SECTOR_7_NODE",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
  }
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [visualizerData, setVisualizerData] = useState<number[]>(Array(16).fill(5));
  
  const audioRef = useRef<HTMLAudioElement>(null);
  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        const playPromise = audioRef.current.play();
        if (playPromise !== undefined) {
          playPromise.catch(error => {
            if (error.name !== 'AbortError') {
              console.error("Playback failed:", error);
            }
          });
        }
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  useEffect(() => {
    if (!isPlaying) {
      setVisualizerData(Array(16).fill(5));
      return;
    }
    const interval = setInterval(() => {
      setVisualizerData(Array(16).fill(0).map(() => Math.max(10, Math.random() * 100)));
    }, 100);
    return () => clearInterval(interval);
  }, [isPlaying]);

  const togglePlay = () => setIsPlaying(!isPlaying);
  
  const nextTrack = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };
  
  const prevTrack = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  const toggleMute = () => {
    if (audioRef.current) {
      audioRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      if (duration) {
        setProgress((current / duration) * 100);
      }
    }
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (audioRef.current && isFinite(audioRef.current.duration) && audioRef.current.duration > 0) {
      const bounds = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - bounds.left;
      const percentage = Math.max(0, Math.min(1, x / bounds.width));
      audioRef.current.currentTime = percentage * audioRef.current.duration;
    }
  };

  return (
    <div className="w-full max-w-sm bg-[#050505] p-6 border-4 border-[#ff0055] shadow-[-8px_8px_0px_#00e5ff] flex flex-col relative">
      <div className="absolute bottom-0 right-0 w-full h-1 bg-[#00e5ff] shadow-[0_0_10px_#00e5ff]" />
      <audio 
        ref={audioRef} 
        src={currentTrack.url} 
        onEnded={nextTrack}
        onTimeUpdate={handleTimeUpdate}
      />
      
      <div className="flex items-center justify-between mb-6 border-b-2 border-[#00e5ff] pb-4">
        <div className="flex items-center gap-4">
          <div className="p-3 border-2 border-[#ff0055] bg-[#050505] shadow-[0_0_10px_#ff0055]">
            <Terminal className="text-[#ff0055]" size={32} />
          </div>
          <div>
            <h3 className="text-[#00e5ff] text-xl truncate w-48 uppercase">
              &gt; {currentTrack.title}
            </h3>
            <p className="text-[#ff0055] text-md truncate w-48">
              SRC: {currentTrack.artist}
            </p>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div 
        className="h-4 bg-[#050505] border-2 border-[#00e5ff] mb-6 cursor-pointer relative"
        onClick={handleProgressClick}
      >
        <div 
          className="absolute top-0 left-0 h-full bg-[#ff0055] transition-all duration-75"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between">
        <button 
          onClick={toggleMute}
          className="text-[#00e5ff] hover:text-[#ff0055] transition-colors p-2"
        >
          {isMuted ? <VolumeX size={28} /> : <Volume2 size={28} />}
        </button>

        <div className="flex items-center gap-6">
          <button 
            onClick={prevTrack}
            className="text-[#00e5ff] hover:text-[#ff0055] transition-colors"
          >
            <SkipBack size={32} fill="currentColor" />
          </button>
          
          <button 
            onClick={togglePlay}
            className="p-3 border-2 border-[#00e5ff] text-[#00e5ff] hover:bg-[#00e5ff] hover:text-[#050505] transition-colors"
          >
            {isPlaying ? (
              <Pause size={32} fill="currentColor" />
            ) : (
              <Play size={32} fill="currentColor" className="ml-1" />
            )}
          </button>
          
          <button 
            onClick={nextTrack}
            className="text-[#00e5ff] hover:text-[#ff0055] transition-colors"
          >
            <SkipForward size={32} fill="currentColor" />
          </button>
        </div>
        
        {/* Empty div for flex balance */}
        <div className="w-11" />
      </div>
      
      {/* Visualizer bars */}
      <div className="flex items-end justify-between h-16 mt-8 border-b-2 border-[#ff0055]">
        {visualizerData.map((height, i) => (
          <div 
            key={i}
            className="w-3 bg-[#00e5ff] transition-all duration-75"
            style={{ 
              height: `${height}%`,
              opacity: isPlaying ? 1 : 0.3
            }}
          />
        ))}
      </div>
    </div>
  );
}
