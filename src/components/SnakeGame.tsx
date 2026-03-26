import React, { useEffect, useRef, useState } from 'react';

const GRID_SIZE = 20;
const TILE_COUNT = 20; // 20x20 grid

export default function SnakeGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameState, setGameState] = useState<'IDLE' | 'PLAYING' | 'CRASHED'>('IDLE');
  
  // Game state refs for requestAnimationFrame
  const snake = useRef([{ x: 10, y: 10 }]);
  const direction = useRef({ x: 0, y: -1 });
  const nextDirection = useRef({ x: 0, y: -1 });
  const food = useRef({ x: 5, y: 5 });
  const lastRenderTime = useRef(0);
  const requestRef = useRef<number>();

  const initGame = () => {
    snake.current = [{ x: 10, y: 10 }];
    direction.current = { x: 0, y: -1 };
    nextDirection.current = { x: 0, y: -1 };
    setScore(0);
    placeFood();
    setGameState('PLAYING');
  };

  const placeFood = () => {
    let newX, newY, collision;
    do {
      newX = Math.floor(Math.random() * TILE_COUNT);
      newY = Math.floor(Math.random() * TILE_COUNT);
      // eslint-disable-next-line no-loop-func
      collision = snake.current.some(s => s.x === newX && s.y === newY);
    } while (collision);
    food.current = { x: newX, y: newY };
  };

  const update = (time: number) => {
    if (gameState !== 'PLAYING') return;
    
    requestRef.current = requestAnimationFrame(update);
    
    const secondsSinceLastRender = (time - lastRenderTime.current) / 1000;
    if (secondsSinceLastRender < 0.1) return; // ~10 fps
    
    lastRenderTime.current = time;
    
    direction.current = nextDirection.current;
    const head = { ...snake.current[0] };
    head.x += direction.current.x;
    head.y += direction.current.y;
    
    // Wall collision
    if (head.x < 0 || head.x >= TILE_COUNT || head.y < 0 || head.y >= TILE_COUNT) {
      setGameState('CRASHED');
      return;
    }
    
    // Self collision
    if (snake.current.some(s => s.x === head.x && s.y === head.y)) {
      setGameState('CRASHED');
      return;
    }
    
    snake.current.unshift(head);
    
    // Food collision
    if (head.x === food.current.x && head.y === food.current.y) {
      setScore(s => {
        const newScore = s + 10;
        setHighScore(h => Math.max(h, newScore));
        return newScore;
      });
      placeFood();
    } else {
      snake.current.pop();
    }
    
    draw();
  };

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const w = canvas.width;
    const h = canvas.height;
    const tileW = w / TILE_COUNT;
    const tileH = h / TILE_COUNT;
    
    // Clear
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, h);
    
    // Grid lines (glitchy)
    ctx.strokeStyle = '#00ffff33';
    ctx.lineWidth = 1;
    for(let i=0; i<TILE_COUNT; i++) {
      ctx.beginPath();
      ctx.moveTo(i*tileW, 0);
      ctx.lineTo(i*tileW, h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i*tileH);
      ctx.lineTo(w, i*tileH);
      ctx.stroke();
    }
    
    // Draw Food
    ctx.fillStyle = '#ff00ff';
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#ff00ff';
    ctx.fillRect(food.current.x * tileW + 1, food.current.y * tileH + 1, tileW - 2, tileH - 2);
    
    // Draw Snake
    snake.current.forEach((segment, i) => {
      ctx.fillStyle = i === 0 ? '#ffffff' : '#00ffff';
      ctx.shadowBlur = i === 0 ? 15 : 5;
      ctx.shadowColor = '#00ffff';
      ctx.fillRect(segment.x * tileW + 1, segment.y * tileH + 1, tileW - 2, tileH - 2);
    });
    
    ctx.shadowBlur = 0; // reset
  };

  useEffect(() => {
    if (gameState === 'PLAYING') {
      requestRef.current = requestAnimationFrame(update);
    } else {
      draw(); // Draw initial or crashed state
    }
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [gameState]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }
      
      if (gameState !== 'PLAYING') {
        if (e.key === ' ' || e.key === 'Enter') initGame();
        return;
      }
      
      const { x, y } = direction.current;
      switch (e.key) {
        case 'ArrowUp': case 'w': if (y !== 1) nextDirection.current = { x: 0, y: -1 }; break;
        case 'ArrowDown': case 's': if (y !== -1) nextDirection.current = { x: 0, y: 1 }; break;
        case 'ArrowLeft': case 'a': if (x !== 1) nextDirection.current = { x: -1, y: 0 }; break;
        case 'ArrowRight': case 'd': if (x !== -1) nextDirection.current = { x: 1, y: 0 }; break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState]);

  return (
    <div className="flex flex-col items-center border-4 border-cyan-400 p-4 bg-black relative shadow-[0_0_20px_rgba(0,255,255,0.3)] w-full max-w-md">
      <div className="w-full flex justify-between mb-4 font-mono text-xl">
        <div className="text-cyan-400">DATA_MINED: {score}</div>
        <div className="text-fuchsia-500">MAX_YIELD: {highScore}</div>
      </div>
      
      <div className="relative w-full aspect-square">
        <canvas 
          ref={canvasRef}
          width={400}
          height={400}
          className="bg-black border-2 border-fuchsia-500 w-full h-full"
        />
        
        {gameState === 'IDLE' && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center text-cyan-400 font-mono text-center p-4">
            <div className="text-2xl mb-4 glitch-text" data-text="AWAITING_INPUT">AWAITING_INPUT</div>
            <div className="text-sm text-fuchsia-500 animate-pulse">PRESS [SPACE] TO INITIATE</div>
          </div>
        )}
        
        {gameState === 'CRASHED' && (
          <div className="absolute inset-0 bg-fuchsia-500/30 flex flex-col items-center justify-center text-white font-mono text-center p-4 backdrop-blur-sm mix-blend-screen">
            <div className="text-4xl mb-2 font-black text-black bg-fuchsia-500 px-2">FATAL_ERROR</div>
            <div className="text-xl mb-6 text-cyan-400 bg-black px-2">SECTOR_CORRUPTED</div>
            <div className="text-sm text-black bg-cyan-400 px-2 animate-pulse cursor-pointer" onClick={initGame}>
              [CLICK OR SPACE TO REBOOT]
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
