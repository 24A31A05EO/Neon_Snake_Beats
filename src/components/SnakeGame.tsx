import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Database, RotateCcw, Play, AlertTriangle } from 'lucide-react';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const GAME_SPEED = 200;

const generateFood = (snake: {x: number, y: number}[]) => {
  let newFood;
  while (true) {
    newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
    if (!snake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
      break;
    }
  }
  return newFood;
};

export default function SnakeGame() {
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [food, setFood] = useState({ x: 5, y: 5 });
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [isPaused, setIsPaused] = useState(true);
  
  const lastProcessedDirection = useRef(INITIAL_DIRECTION);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    lastProcessedDirection.current = INITIAL_DIRECTION;
    setFood(generateFood(INITIAL_SNAKE));
    setGameOver(false);
    setScore(0);
    setIsPaused(false);
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd', ' '].includes(e.key)) {
      e.preventDefault();
    }
    
    if (e.key === ' ') {
      setIsPaused(p => !p);
      return;
    }

    if (gameOver || isPaused) return;

    const { x, y } = lastProcessedDirection.current;
    switch (e.key) {
      case 'ArrowUp':
      case 'w':
        if (y !== 1) setDirection({ x: 0, y: -1 });
        break;
      case 'ArrowDown':
      case 's':
        if (y !== -1) setDirection({ x: 0, y: 1 });
        break;
      case 'ArrowLeft':
      case 'a':
        if (x !== 1) setDirection({ x: -1, y: 0 });
        break;
      case 'ArrowRight':
      case 'd':
        if (x !== -1) setDirection({ x: 1, y: 0 });
        break;
    }
  }, [gameOver, isPaused]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  useEffect(() => {
    if (isPaused || gameOver) return;

    const moveSnake = () => {
      setSnake((prevSnake) => {
        const head = prevSnake[0];
        const newHead = {
          x: head.x + direction.x,
          y: head.y + direction.y,
        };

        lastProcessedDirection.current = direction;

        // Check collisions
        if (
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE ||
          prevSnake.some((segment) => segment.x === newHead.x && segment.y === newHead.y)
        ) {
          setGameOver(true);
          setHighScore(prev => Math.max(prev, score));
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Check food
        if (newHead.x === food.x && newHead.y === food.y) {
          setScore((s) => s + 10);
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const intervalId = setInterval(moveSnake, GAME_SPEED);
    return () => clearInterval(intervalId);
  }, [direction, food, gameOver, isPaused, score]);

  return (
    <div className="flex flex-col items-center bg-[#050505] p-6 border-4 border-[#00e5ff] shadow-[8px_8px_0px_#ff0055] relative">
      <div className="absolute top-0 left-0 w-full h-1 bg-[#ff0055] shadow-[0_0_10px_#ff0055]" />
      <div className="flex justify-between w-full mb-4 px-2">
        <div className="flex items-center gap-2 text-[#00e5ff] text-2xl">
          <span>DATA_YIELD:</span>
          <span>{score.toString().padStart(4, '0')}</span>
        </div>
        <div className="flex items-center gap-2 text-[#ff0055] text-2xl">
          <Database size={24} />
          <span>MAX_YIELD: {highScore.toString().padStart(4, '0')}</span>
        </div>
      </div>

      <div 
        className="relative bg-[#050505] border-2 border-[#ff0055] overflow-hidden"
        style={{
          width: GRID_SIZE * 20,
          height: GRID_SIZE * 20,
        }}
      >
        {/* Grid lines */}
        <div className="absolute inset-0 opacity-30" 
             style={{
               backgroundImage: 'linear-gradient(#00e5ff 1px, transparent 1px), linear-gradient(90deg, #00e5ff 1px, transparent 1px)',
               backgroundSize: '20px 20px'
             }} 
        />

        {!isPaused && !gameOver && snake.map((segment, index) => (
          <div
            key={`${segment.x}-${segment.y}-${index}`}
            className="absolute"
            style={{
              left: segment.x * 20,
              top: segment.y * 20,
              width: 20,
              height: 20,
              backgroundColor: index === 0 ? '#fff' : '#00e5ff',
              boxShadow: index === 0 ? '0 0 10px #fff' : 'none',
              border: '1px solid #050505'
            }}
          />
        ))}

        {!isPaused && !gameOver && (
          <div
            className="absolute"
            style={{
              left: food.x * 20,
              top: food.y * 20,
              width: 20,
              height: 20,
              backgroundColor: '#ff0055',
              boxShadow: '0 0 10px #ff0055',
              border: '1px solid #050505'
            }}
          />
        )}

        {(gameOver || isPaused) && (
          <div className="absolute inset-0 bg-[#050505]/90 flex flex-col items-center justify-center z-10 border-4 border-[#ff0055] m-2">
            {gameOver ? (
              <>
                <div className="flex items-center gap-4 mb-4">
                  <AlertTriangle size={40} className="text-[#ff0055] drop-shadow-[0_0_8px_#ff0055]" />
                  <h2 className="text-4xl text-[#ff0055] neon-text-magenta">SYSTEM_FAILURE</h2>
                  <AlertTriangle size={40} className="text-[#ff0055] drop-shadow-[0_0_8px_#ff0055]" />
                </div>
                <p className="text-[#00e5ff] text-2xl mb-8">&gt; YIELD_CAPTURED: {score}</p>
                <button 
                  onClick={resetGame}
                  className="flex items-center gap-2 px-6 py-3 bg-transparent border-2 border-[#00e5ff] text-[#00e5ff] text-xl hover:bg-[#00e5ff] hover:text-[#050505] transition-colors uppercase"
                >
                  <RotateCcw size={24} />
                  [ REBOOT_SEQUENCE ]
                </button>
              </>
            ) : (
              <button 
                onClick={() => setIsPaused(false)}
                className="flex items-center gap-2 px-8 py-4 bg-transparent border-2 border-[#ff0055] text-[#ff0055] text-2xl hover:bg-[#ff0055] hover:text-[#050505] transition-colors uppercase"
              >
                <Play size={28} fill="currentColor" />
                [ INITIALIZE_PROTOCOL ]
              </button>
            )}
          </div>
        )}
      </div>
      
      <div className="mt-6 text-[#00e5ff] text-lg text-center opacity-80">
        &gt; INPUT_REQ: [W,A,S,D] OR [ARROWS]<br/>
        &gt; INTERRUPT: [SPACE]
      </div>
    </div>
  );
}
