
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  GameStatus, Player, Food, Enemy, Position 
} from './types';
import { 
  CANVAS_WIDTH, CANVAS_HEIGHT, PLAYER_SIZE, FOOD_SIZE, ENEMY_SIZE, 
  JUMP_FORCE, GRAVITY, PLAYER_SPEED, 
  KrtekSVG, SweetPotatoSVG, HumanEnemySVG, StorybookBackground 
} from './constants';
import { getMoleWisdom } from './geminiService';

interface ExtendedEnemy extends Enemy {
  variant: number;
}

interface TrailPoint {
  id: number;
  x: number;
  y: number;
  opacity: number;
}

const App: React.FC = () => {
  const [status, setStatus] = useState<GameStatus>(GameStatus.START);
  const [isAnimatingStart, setIsAnimatingStart] = useState(false);
  const [score, setScore] = useState(0);
  const [wisdom, setWisdom] = useState<string>('');
  const [highScore, setHighScore] = useState(0);
  const [gameFrame, setGameFrame] = useState(0);
  const [trail, setTrail] = useState<TrailPoint[]>([]);
  
  const [player, setPlayer] = useState<Player>({
    id: 'player',
    position: { x: CANVAS_WIDTH / 2, y: CANVAS_HEIGHT / 2 },
    width: PLAYER_SIZE,
    height: PLAYER_SIZE,
    velocity: { x: 0, y: 0 },
    isJumping: false,
    jumpHeight: 0,
    z: 0
  });

  const [foods, setFoods] = useState<Food[]>([]);
  const [enemies, setEnemies] = useState<ExtendedEnemy[]>([]);
  
  const requestRef = useRef<number>();
  const keysPressed = useRef<{ [key: string]: boolean }>({});
  const lastScoreRef = useRef(0);

  const resetGameState = useCallback(() => {
    setScore(0);
    lastScoreRef.current = 0;
    setFoods([]);
    setEnemies([]);
    setTrail([]);
    setPlayer({
      id: 'player',
      position: { x: CANVAS_WIDTH / 2, y: CANVAS_HEIGHT / 2 + 100 },
      width: PLAYER_SIZE,
      height: PLAYER_SIZE,
      velocity: { x: 0, y: 0 },
      isJumping: false,
      jumpHeight: 0,
      z: 0
    });
  }, []);

  const spawnFood = useCallback(() => {
    const newFood: Food = {
      id: Math.random().toString(),
      position: {
        x: Math.random() * (CANVAS_WIDTH - FOOD_SIZE),
        y: 120 + Math.random() * (CANVAS_HEIGHT - 120 - FOOD_SIZE),
      },
      width: FOOD_SIZE,
      height: FOOD_SIZE,
      type: 'sweet-potato'
    };
    setFoods(prev => [...prev.slice(-8), newFood]);
  }, []);

  const spawnEnemy = useCallback(() => {
    // Only spawn from Left, Right, or Bottom. Never Top.
    const sideOptions = [0, 1, 3];
    const side = sideOptions[Math.floor(Math.random() * sideOptions.length)];
    let x = 0, y = 0, dir: Enemy['direction'] = 'right';

    if (side === 0) { 
      x = -ENEMY_SIZE; 
      y = 120 + Math.random() * (CANVAS_HEIGHT - 120 - ENEMY_SIZE); 
      dir = 'right'; 
    } else if (side === 1) { 
      x = CANVAS_WIDTH; 
      y = 120 + Math.random() * (CANVAS_HEIGHT - 120 - ENEMY_SIZE); 
      dir = 'left'; 
    } else if (side === 3) { 
      x = Math.random() * (CANVAS_WIDTH - ENEMY_SIZE); 
      y = CANVAS_HEIGHT; 
      dir = 'up'; 
    }

    let speedMult = 1.0;
    if (lastScoreRef.current >= 3) speedMult = 1.4;
    
    const countToSpawn = lastScoreRef.current >= 10 ? 3 : (lastScoreRef.current >= 5 ? 2 : 1);

    for (let i = 0; i < countToSpawn; i++) {
      const newEnemy: ExtendedEnemy = {
        id: Math.random().toString(),
        position: { x: x + (i * 50), y: y + (i * 30) },
        width: ENEMY_SIZE,
        height: ENEMY_SIZE,
        // Speed is reduced by 20% compared to original baseline
        speed: (2 + Math.random() * 1.5 + (lastScoreRef.current / 15)) * speedMult * 0.8,
        direction: dir,
        variant: (i + Math.floor(Math.random() * 3)) % 3
      };
      setEnemies(prev => [...prev, newEnemy]);
    }
  }, []);

  const handleGameOver = async (finalScore: number) => {
    setStatus(GameStatus.GAME_OVER);
    if (finalScore > highScore) setHighScore(finalScore);
    const msg = await getMoleWisdom(finalScore);
    setWisdom(msg);
  };

  const update = useCallback(() => {
    if (status !== GameStatus.PLAYING) return;

    setGameFrame(f => f + 1);

    setPlayer(prev => {
      let dx = 0;
      let dy = 0;
      if (keysPressed.current['ArrowLeft'] || keysPressed.current['a']) dx -= PLAYER_SPEED;
      if (keysPressed.current['ArrowRight'] || keysPressed.current['d']) dx += PLAYER_SPEED;
      if (keysPressed.current['ArrowUp'] || keysPressed.current['w']) dy -= PLAYER_SPEED;
      if (keysPressed.current['ArrowDown'] || keysPressed.current['s']) dy += PLAYER_SPEED;

      let newZ = prev.z;
      let newJumpHeight = prev.jumpHeight;
      let newIsJumping = prev.isJumping;

      if (keysPressed.current[' '] && !newIsJumping) {
        newIsJumping = true;
        newJumpHeight = JUMP_FORCE;
      }

      if (newIsJumping) {
        newZ += newJumpHeight;
        newJumpHeight -= GRAVITY;
        if (newZ <= 0) {
          newZ = 0;
          newJumpHeight = 0;
          newIsJumping = false;
        }
      }

      const newX = Math.max(0, Math.min(CANVAS_WIDTH - PLAYER_SIZE, prev.position.x + dx));
      const newY = Math.max(100, Math.min(CANVAS_HEIGHT - PLAYER_SIZE, prev.position.y + dy));

      return {
        ...prev,
        position: { x: newX, y: newY },
        z: newZ,
        jumpHeight: newJumpHeight,
        isJumping: newIsJumping,
        velocity: { x: dx, y: dy }
      };
    });

    setEnemies(prev => {
      return prev.map(e => {
        let { x, y } = e.position;
        if (e.direction === 'right') x += e.speed;
        if (e.direction === 'left') x -= e.speed;
        if (e.direction === 'up') y -= e.speed;
        return { ...e, position: { x, y } };
      }).filter(e => (
        e.position.x > -ENEMY_SIZE * 3 && 
        e.position.x < CANVAS_WIDTH + ENEMY_SIZE * 3 &&
        e.position.y > -ENEMY_SIZE * 3 && 
        e.position.y < CANVAS_HEIGHT + ENEMY_SIZE * 3
      ));
    });

    requestRef.current = requestAnimationFrame(update);
  }, [status]);

  useEffect(() => {
    if (status !== GameStatus.PLAYING) return;

    const isMoving = Math.abs(player.velocity.x) > 0 || Math.abs(player.velocity.y) > 0;
    if (isMoving && !player.isJumping) {
      setTrail(prev => [
        ...prev.map(p => ({ ...p, opacity: p.opacity - 0.05 })),
        { id: Date.now(), x: player.position.x, y: player.position.y, opacity: 0.6 }
      ].filter(p => p.opacity > 0));
    } else {
      setTrail(prev => prev.map(p => ({ ...p, opacity: p.opacity - 0.05 })).filter(p => p.opacity > 0));
    }

    foods.forEach(f => {
      const dist = Math.sqrt(
        Math.pow((player.position.x + PLAYER_SIZE/2) - (f.position.x + FOOD_SIZE/2), 2) +
        Math.pow((player.position.y + PLAYER_SIZE/2) - (f.position.y + FOOD_SIZE/2), 2)
      );
      if (dist < (PLAYER_SIZE + FOOD_SIZE) / 2) {
        setScore(s => {
          const newS = s + 1;
          lastScoreRef.current = newS;
          return newS;
        });
        setFoods(prev => prev.filter(item => item.id !== f.id));
      }
    });

    enemies.forEach(e => {
      const dist = Math.sqrt(
        Math.pow((player.position.x + PLAYER_SIZE/2) - (e.position.x + ENEMY_SIZE/2), 2) +
        Math.pow((player.position.y + PLAYER_SIZE/2) - (e.position.y + ENEMY_SIZE/2), 2)
      );
      const collisionThreshold = (score >= 5) ? (PLAYER_SIZE + ENEMY_SIZE) / 2.2 : (PLAYER_SIZE + ENEMY_SIZE) / 3;
      // Jumping over check (safe if player is high enough)
      if (dist < collisionThreshold && player.z < 30) {
        handleGameOver(score);
      }
    });
  }, [player.position, player.z, player.velocity, player.isJumping, foods, enemies, status, score]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => { keysPressed.current[e.key] = true; };
    const handleKeyUp = (e: KeyboardEvent) => { keysPressed.current[e.key] = false; };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  useEffect(() => {
    if (status === GameStatus.PLAYING) {
      requestRef.current = requestAnimationFrame(update);
      const foodTimer = setInterval(spawnFood, 2200);
      const enemyTimer = setInterval(spawnEnemy, 950 - Math.min(600, score * 40));
      return () => {
        if (requestRef.current) cancelAnimationFrame(requestRef.current);
        clearInterval(foodTimer);
        clearInterval(enemyTimer);
      };
    }
  }, [status, update, spawnFood, spawnEnemy, score]);

  const handleStartGameClick = () => {
    setIsAnimatingStart(true);
    setTimeout(() => {
      resetGameState();
      setIsAnimatingStart(false);
      setStatus(GameStatus.PLAYING);
    }, 1000);
  };

  const handleBackToMenu = () => {
    resetGameState();
    setStatus(GameStatus.START);
  };

  const isMoving = Math.abs(player.velocity.x) > 0 || Math.abs(player.velocity.y) > 0;
  const isBurrowed = isMoving && !player.isJumping;

  return (
    <div className="relative w-screen h-screen flex flex-col items-center justify-center bg-[#87CEEB] overflow-hidden p-4">
      {/* Game HUD */}
      {status === GameStatus.PLAYING && (
        <div className="absolute top-6 left-6 z-50 flex flex-col space-y-2">
          <div className="bg-white/90 backdrop-blur rounded-2xl px-6 py-2 shadow-lg border-b-4 border-amber-600 flex items-center space-x-3">
            <span className="text-amber-900 text-xl font-bold">🥔:</span>
            <span className="text-amber-800 text-3xl font-title">{score}</span>
          </div>
          <div className="flex flex-col gap-1">
            {score >= 3 && <span className="bg-blue-500 text-white text-[10px] px-2 py-0.5 rounded font-bold shadow-sm">FASTER!</span>}
            {score >= 5 && <span className="bg-orange-500 text-white text-[10px] px-2 py-0.5 rounded font-bold shadow-sm">LOOK OUT!</span>}
            {score >= 7 && <span className="bg-red-500 text-white text-[10px] px-2 py-0.5 rounded font-bold shadow-sm">ANGRY FACE!</span>}
            {score >= 10 && <span className="bg-purple-600 text-white text-[10px] px-2 py-0.5 rounded font-bold shadow-sm">FARMER ARMY!</span>}
          </div>
        </div>
      )}

      {/* Main Container */}
      <div 
        className="relative bg-white rounded-[40px] shadow-2xl overflow-hidden border-[12px] border-white/40"
        style={{ width: CANVAS_WIDTH, height: CANVAS_HEIGHT }}
      >
        <div className={status === GameStatus.GAME_OVER ? 'blur-xl grayscale' : ''}>
          <StorybookBackground />

          {/* Trail / Residue */}
          {trail.map(t => (
            <div 
              key={t.id} 
              className="absolute rounded-full bg-[#5D4037]" 
              style={{ 
                left: t.x + 10, 
                top: t.y + 50, 
                width: 40, 
                height: 15, 
                opacity: t.opacity,
                pointerEvents: 'none',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
              }}
            />
          ))}

          {/* Foods */}
          {foods.map(f => (
            <div key={f.id} className="absolute" style={{ left: f.position.x, top: f.position.y }}>
              <SweetPotatoSVG />
            </div>
          ))}
          
          {/* Enemies */}
          {enemies.map(e => (
            <div key={e.id} className="absolute" style={{ left: e.position.x, top: e.position.y, zIndex: Math.floor(e.position.y) }}>
              <HumanEnemySVG 
                isSwinging={score >= 5} 
                isAngry={score >= 7} 
                variant={e.variant} 
                frame={gameFrame} 
              />
            </div>
          ))}

          {/* Player - Character only visible while playing */}
          {status === GameStatus.PLAYING && !isAnimatingStart && (
            <div className="absolute z-20" style={{ left: player.position.x, top: player.position.y, zIndex: Math.floor(player.position.y + 50) }}>
              <KrtekSVG z={player.z} isBurrowed={isBurrowed} />
            </div>
          )}
        </div>

        {/* Start Screen */}
        {status === GameStatus.START && (
          <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/20 backdrop-blur-sm">
            {!isAnimatingStart ? (
              <div className="bg-white/95 p-10 rounded-[40px] shadow-2xl flex flex-col items-center max-w-md border-8 border-amber-100">
                <div className="flex items-center space-x-4 mb-8">
                  <KrtekSVG z={0} isBurrowed={false} />
                  <div className="text-4xl text-red-500 font-bold">←</div>
                  <HumanEnemySVG isSwinging={false} isAngry={true} variant={0} frame={0} />
                </div>
                <h1 className="text-4xl text-amber-900 mb-6 font-title text-center leading-tight">Krtek's Garden</h1>
                <p className="text-amber-800 mb-10 font-semibold italic text-center">The farmers are coming! <br/> Hide in the ground and eat!</p>
                <button 
                  onClick={handleStartGameClick}
                  className="bg-[#D22630] hover:bg-[#b01e26] text-white font-title px-12 py-5 rounded-full text-3xl shadow-[0_8px_0_#8B1A20] active:translate-y-2 active:shadow-none transition-all"
                >
                  START
                </button>
              </div>
            ) : (
              <div className="relative w-full h-full">
                <div className="absolute bottom-20 flex items-center space-x-10 animate-slide-right-out">
                  <KrtekSVG z={0} isBurrowed={false} />
                  <HumanEnemySVG isSwinging={true} isAngry={true} variant={0} frame={gameFrame} />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Game Over Screen */}
        {status === GameStatus.GAME_OVER && (
          <div className="absolute inset-0 z-50 flex flex-col items-center justify-center">
            <div className="bg-white/95 p-12 rounded-[50px] shadow-2xl flex flex-col items-center max-w-xl text-center border-8 border-red-300">
              <h2 className="text-7xl text-red-600 mb-4 font-title leading-tight">Oh... no!</h2>
              <div className="relative mb-8">
                 <p className="text-5xl text-amber-950 font-title tracking-tighter transform -rotate-2">Ah, I'm caught...</p>
                 <div className="absolute -bottom-2 right-0 w-24 h-1 bg-red-400 opacity-30"></div>
              </div>
              
              <div className="italic text-gray-700 mb-10 bg-amber-50 p-8 rounded-[40px] border-4 border-amber-100 shadow-inner">
                <p className="text-2xl mb-4 font-black text-amber-900 uppercase tracking-widest">Score: {score} 🥔</p>
                <p className="text-xl leading-relaxed text-amber-800/80 font-medium">{wisdom || "Keep digging, little friend!"}</p>
              </div>

              <button 
                onClick={handleBackToMenu}
                className="bg-[#D22630] text-white font-title px-12 py-5 rounded-full text-3xl shadow-lg hover:shadow-[0_0_20px_rgba(210,38,48,0.4)] transform hover:scale-110 active:scale-95 transition-all"
              >
                MENU
              </button>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes slide-right-out {
          0% { transform: translateX(100px); }
          100% { transform: translateX(900px); }
        }
        .animate-slide-right-out {
          animation: slide-right-out 1s forwards cubic-bezier(0.5, 0, 0.5, 1);
        }
      `}</style>
      
      <div className="mt-6 text-amber-950/80 font-bold bg-white/40 px-8 py-2 rounded-full border border-white/50 backdrop-blur-sm">
        Use Arrows to Move (Hide in Ground) • Space to Jump (Eat or Dodge)
      </div>
    </div>
  );
};

export default App;
