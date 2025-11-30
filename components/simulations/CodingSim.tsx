
import React, { useState, useEffect, useRef } from 'react';
import { Button } from '../Button';
import { SimulationGuide } from '../../types';

interface CodingSimProps {
  guide: SimulationGuide;
  onSuccess: () => void;
}

type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
type BlockType = 'MOVE' | 'ROTATE_L' | 'ROTATE_R' | 'LOOP_3' | 'IF_WALL' | 'FUNC_1';

interface Block {
    id: string;
    type: BlockType;
    label: string;
    icon: string;
    color: string;
}

interface GridCell {
    x: number;
    y: number;
    type: 'empty' | 'wall' | 'goal' | 'start' | 'hazard';
}

export const CodingSim: React.FC<CodingSimProps> = ({ guide, onSuccess }) => {
    const [showGuide, setShowGuide] = useState(true);
    const [script, setScript] = useState<Block[]>([]);
    const [isRunning, setIsRunning] = useState(false);
    const [grid, setGrid] = useState<GridCell[]>([]);
    const [playerPos, setPlayerPos] = useState({ x: 0, y: 0 });
    const [playerDir, setPlayerDir] = useState<Direction>('RIGHT');
    const [status, setStatus] = useState<'idle' | 'running' | 'win' | 'crash'>('idle');
    const [availableBlocks, setAvailableBlocks] = useState<BlockType[]>(['MOVE', 'ROTATE_L', 'ROTATE_R']);

    // Level Configs
    const GRID_SIZE = 6;
    
    const LEVEL_CONFIGS: Record<number, { 
        start: {x:number, y:number, dir: Direction}, 
        goal: {x:number, y:number}, 
        walls: {x:number, y:number}[], 
        hazards: {x:number, y:number}[],
        blocks: BlockType[],
        maxBlocks: number
    }> = {
        1: { // Sequence
            start: {x: 1, y: 1, dir: 'RIGHT'},
            goal: {x: 4, y: 1},
            walls: [{x: 2, y: 0}, {x:2, y:2}],
            hazards: [],
            blocks: ['MOVE', 'ROTATE_L', 'ROTATE_R'],
            maxBlocks: 10
        },
        2: { // Debug/Simple
            start: {x: 0, y: 0, dir: 'RIGHT'},
            goal: {x: 2, y: 2},
            walls: [{x: 1, y: 0}, {x:1, y:1}, {x:3, y:2}],
            hazards: [],
            blocks: ['MOVE', 'ROTATE_R'],
            maxBlocks: 10
        },
        3: { // Loops
            start: {x: 0, y: 4, dir: 'RIGHT'},
            goal: {x: 5, y: 4},
            walls: [],
            hazards: [{x:1, y:3}, {x:2, y:3}, {x:3, y:3}],
            blocks: ['MOVE', 'LOOP_3'],
            maxBlocks: 5 // Force loop use
        },
        4: { // Conditionals
            start: {x: 0, y: 2, dir: 'RIGHT'},
            goal: {x: 4, y: 2},
            walls: [{x: 2, y: 2}], // Invisible block for IF test
            hazards: [{x: 2, y: 1}, {x:2, y:3}],
            blocks: ['MOVE', 'IF_WALL', 'ROTATE_L', 'ROTATE_R'],
            maxBlocks: 15
        },
        5: { // Functions
            start: {x: 0, y: 0, dir: 'RIGHT'},
            goal: {x: 4, y: 4},
            walls: [{x:1, y:1}, {x:2, y:2}, {x:3, y:3}],
            hazards: [],
            blocks: ['MOVE', 'ROTATE_R', 'FUNC_1'],
            maxBlocks: 15
        }
    };

    const currentLevel = LEVEL_CONFIGS[guide.config.level || 1] || LEVEL_CONFIGS[1];

    useEffect(() => {
        // Init Grid
        const newGrid: GridCell[] = [];
        for(let y=0; y<GRID_SIZE; y++) {
            for(let x=0; x<GRID_SIZE; x++) {
                let type: GridCell['type'] = 'empty';
                if (x === currentLevel.start.x && y === currentLevel.start.y) type = 'start';
                if (x === currentLevel.goal.x && y === currentLevel.goal.y) type = 'goal';
                if (currentLevel.walls.some(w => w.x === x && w.y === y)) type = 'wall';
                if (currentLevel.hazards.some(h => h.x === x && h.y === y)) type = 'hazard';
                newGrid.push({x, y, type});
            }
        }
        setGrid(newGrid);
        setPlayerPos({x: currentLevel.start.x, y: currentLevel.start.y});
        setPlayerDir(currentLevel.start.dir);
        setAvailableBlocks(currentLevel.blocks);
        
        // Pre-fill bad script for Debug level
        if (guide.config.type === 'debug') {
             setScript([
                 { id: '1', type: 'MOVE', label: 'Avanzar', icon: '⬆️', color: 'bg-blue-600' },
                 { id: '2', type: 'MOVE', label: 'Avanzar', icon: '⬆️', color: 'bg-blue-600' },
                 { id: '3', type: 'ROTATE_L', label: 'Girar Izq', icon: '⬅️', color: 'bg-purple-600' }, // Bug here
                 { id: '4', type: 'MOVE', label: 'Avanzar', icon: '⬆️', color: 'bg-blue-600' }
             ]);
        }
    }, [guide]);

    const BLOCKS_DB: Record<BlockType, Omit<Block, 'id'>> = {
        'MOVE': { type: 'MOVE', label: 'Avanzar', icon: '⬆️', color: 'bg-blue-600' },
        'ROTATE_L': { type: 'ROTATE_L', label: 'Girar Izq', icon: '↺', color: 'bg-purple-600' },
        'ROTATE_R': { type: 'ROTATE_R', label: 'Girar Der', icon: '↻', color: 'bg-purple-600' },
        'LOOP_3': { type: 'LOOP_3', label: 'Repetir 3 (Avanzar)', icon: '🔁', color: 'bg-orange-600' },
        'IF_WALL': { type: 'IF_WALL', label: 'Si Pared -> Saltar', icon: '❓', color: 'bg-yellow-600' },
        'FUNC_1': { type: 'FUNC_1', label: 'Patrón ZigZag', icon: '⚡', color: 'bg-green-600' },
    };

    const addBlock = (type: BlockType) => {
        if (script.length >= currentLevel.maxBlocks || isRunning) return;
        setScript([...script, { ...BLOCKS_DB[type], id: Math.random().toString(36).substr(2, 9) }]);
    };

    const removeBlock = (index: number) => {
        if (isRunning) return;
        const newScript = [...script];
        newScript.splice(index, 1);
        setScript(newScript);
    };

    const resetSim = () => {
        setIsRunning(false);
        setStatus('idle');
        setPlayerPos({x: currentLevel.start.x, y: currentLevel.start.y});
        setPlayerDir(currentLevel.start.dir);
    };

    const runScript = async () => {
        if (script.length === 0) return;
        setIsRunning(true);
        setStatus('running');
        resetSim(); // Reset pos first
        setIsRunning(true);
        setStatus('running');

        // Allow UI to update reset
        await new Promise(r => setTimeout(r, 500));

        let currentPos = {x: currentLevel.start.x, y: currentLevel.start.y};
        let currentDir = currentLevel.start.dir;

        const moveForward = (pos: {x:number, y:number}, dir: Direction) => {
            let nextX = pos.x;
            let nextY = pos.y;
            if (dir === 'UP') nextY--;
            if (dir === 'DOWN') nextY++;
            if (dir === 'LEFT') nextX--;
            if (dir === 'RIGHT') nextX++;
            return {x: nextX, y: nextY};
        };

        const checkCollision = (pos: {x:number, y:number}) => {
             // Bounds
             if (pos.x < 0 || pos.x >= GRID_SIZE || pos.y < 0 || pos.y >= GRID_SIZE) return 'wall';
             // Objects
             const cell = grid.find(c => c.x === pos.x && c.y === pos.y);
             if (cell?.type === 'wall') return 'wall';
             if (cell?.type === 'hazard') return 'hazard';
             return 'ok';
        };

        // Execution Loop
        for (const block of script) {
            let steps: {action: 'move'|'rotate', val?: any}[] = [];

            if (block.type === 'MOVE') steps.push({action: 'move'});
            else if (block.type === 'ROTATE_L') steps.push({action: 'rotate', val: 'L'});
            else if (block.type === 'ROTATE_R') steps.push({action: 'rotate', val: 'R'});
            else if (block.type === 'LOOP_3') {
                steps.push({action: 'move'}, {action: 'move'}, {action: 'move'});
            }
            else if (block.type === 'FUNC_1') {
                // ZigZag Pattern: Move, Rotate R, Move, Rotate L
                steps.push({action: 'move'}, {action: 'rotate', val: 'R'}, {action: 'move'}, {action: 'rotate', val: 'L'});
            }
            else if (block.type === 'IF_WALL') {
                // Check in front
                const next = moveForward(currentPos, currentDir);
                if (checkCollision(next) === 'wall') {
                    // Logic: Jump over wall (move 2 spaces)
                    // Visualizing jump as 2 moves for simplicity in this engine
                     steps.push({action: 'rotate', val: 'R'}, {action: 'move'}, {action: 'rotate', val: 'L'}, {action: 'move'}, {action: 'move'}, {action: 'rotate', val: 'L'}, {action: 'move'}, {action: 'rotate', val: 'R'});
                } else {
                    steps.push({action: 'move'});
                }
            }

            // Execute sub-steps
            for (const step of steps) {
                if (step.action === 'rotate') {
                    const dirs: Direction[] = ['UP', 'RIGHT', 'DOWN', 'LEFT'];
                    let idx = dirs.indexOf(currentDir);
                    if (step.val === 'R') idx = (idx + 1) % 4;
                    else idx = (idx - 1 + 4) % 4;
                    currentDir = dirs[idx];
                    setPlayerDir(currentDir);
                } else {
                    const next = moveForward(currentPos, currentDir);
                    const col = checkCollision(next);
                    
                    if (col === 'wall' || col === 'hazard') {
                        setStatus('crash');
                        setIsRunning(false);
                        return;
                    }
                    
                    currentPos = next;
                    setPlayerPos(currentPos);
                }
                await new Promise(r => setTimeout(r, 400));
            }
        }

        // Check Win
        if (currentPos.x === currentLevel.goal.x && currentPos.y === currentLevel.goal.y) {
            setStatus('win');
            setTimeout(onSuccess, 1000);
        } else {
            setStatus('idle'); // Finished but not at goal
            setIsRunning(false);
        }
    };

    // Render Helpers
    const getRotation = (dir: Direction) => {
        if (dir === 'UP') return '0deg';
        if (dir === 'RIGHT') return '90deg';
        if (dir === 'DOWN') return '180deg';
        return '270deg';
    };

    return (
        <div className="flex flex-col md:flex-row items-stretch w-full h-full bg-[#050505] text-white overflow-hidden rounded-xl">
             {showGuide && (
                <div className="absolute inset-0 z-50 bg-black/95 backdrop-blur-xl flex items-center justify-center p-4">
                    <div className="text-center max-w-md w-full border border-neon-purple/50 p-8 rounded-2xl">
                        <h3 className="text-neon-purple font-black text-2xl mb-2">{guide.title}</h3>
                        <p className="text-gray-300 mb-6">{guide.objective}</p>
                        <Button onClick={() => setShowGuide(false)} variant="primary" fullWidth>INICIAR SISTEMA</Button>
                    </div>
                </div>
            )}

            {/* LEFT: WORKSPACE */}
            <div className="w-full md:w-1/3 bg-gray-900 border-r border-gray-800 p-4 flex flex-col">
                <div className="mb-4">
                    <h4 className="text-xs font-bold text-gray-400 uppercase mb-2 tracking-widest">Bloques Disponibles</h4>
                    <div className="grid grid-cols-2 gap-2">
                        {availableBlocks.map(b => (
                            <button 
                                key={b} 
                                onClick={() => addBlock(b)}
                                disabled={isRunning}
                                className={`${BLOCKS_DB[b].color} p-2 rounded text-xs font-bold text-white hover:opacity-80 transition active:scale-95 disabled:opacity-50 flex items-center gap-2`}
                            >
                                <span>{BLOCKS_DB[b].icon}</span> {BLOCKS_DB[b].label}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="flex-1 flex flex-col min-h-0 bg-black/50 rounded-xl border border-gray-800 relative">
                    <div className="absolute top-0 right-0 p-2 text-[10px] text-gray-500 font-mono">
                        {script.length} / {currentLevel.maxBlocks} BLOCKS
                    </div>
                    <div className="p-2 overflow-y-auto flex-1 space-y-1">
                        {script.length === 0 && <p className="text-gray-600 text-center text-xs mt-10">Arrastra bloques aquí...</p>}
                        {script.map((block, i) => (
                            <div key={block.id} className={`${block.color} p-2 rounded text-sm font-bold flex justify-between items-center group animate-slide-up`}>
                                <div className="flex items-center gap-2">
                                    <span className="bg-black/20 w-5 h-5 flex items-center justify-center rounded text-xs">{i+1}</span>
                                    <span>{block.label}</span>
                                </div>
                                <button onClick={() => removeBlock(i)} className="text-white/50 hover:text-white px-2">×</button>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2">
                     <Button onClick={resetSim} variant="secondary" size="sm" disabled={isRunning}>REINICIAR</Button>
                     <Button onClick={runScript} variant="primary" size="sm" disabled={isRunning || script.length===0}>
                         {isRunning ? 'EJECUTANDO...' : '▶ EJECUTAR'}
                     </Button>
                </div>
            </div>

            {/* RIGHT: SIMULATION */}
            <div className="flex-1 bg-black relative flex items-center justify-center p-4">
                <div 
                    className="relative bg-gray-900 shadow-2xl border-2 border-gray-700 rounded-xl overflow-hidden"
                    style={{ 
                        width: 'min(100%, 400px)', 
                        aspectRatio: '1/1',
                        display: 'grid',
                        gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
                        gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)`
                    }}
                >
                    {/* Grid Cells */}
                    {grid.map((cell) => (
                        <div key={`${cell.x}-${cell.y}`} className={`border border-white/5 relative flex items-center justify-center
                            ${cell.type === 'wall' ? 'bg-gray-700' : 
                              cell.type === 'hazard' ? 'bg-red-900/30' : 
                              cell.type === 'goal' ? 'bg-neon-green/20' : ''}
                        `}>
                            {cell.type === 'wall' && <div className="w-full h-full bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-50"></div>}
                            {cell.type === 'hazard' && <span className="text-xl animate-pulse">🔥</span>}
                            {cell.type === 'goal' && <span className="text-2xl animate-bounce">🚩</span>}
                        </div>
                    ))}

                    {/* Player */}
                    <div 
                        className="absolute w-[16.66%] h-[16.66%] transition-all duration-300 flex items-center justify-center z-10"
                        style={{ 
                            left: `${(playerPos.x / GRID_SIZE) * 100}%`, 
                            top: `${(playerPos.y / GRID_SIZE) * 100}%`,
                        }}
                    >
                         <div 
                            className="text-3xl transition-transform duration-300 filter drop-shadow-[0_0_10px_rgba(0,255,148,0.5)]"
                            style={{ transform: `rotate(${getRotation(playerDir)})` }}
                         >
                             🤖
                         </div>
                    </div>

                    {/* Overlay Feedback */}
                    {status === 'crash' && (
                        <div className="absolute inset-0 bg-red-900/80 flex items-center justify-center z-20 backdrop-blur-sm animate-fade-in">
                            <div className="text-center">
                                <div className="text-5xl mb-2">💥</div>
                                <h3 className="text-xl font-black text-white">ERROR DE SISTEMA</h3>
                                <Button onClick={resetSim} variant="outline" className="mt-4 border-white text-white">REINTENTAR</Button>
                            </div>
                        </div>
                    )}
                    {status === 'win' && (
                        <div className="absolute inset-0 bg-neon-green/80 flex items-center justify-center z-20 backdrop-blur-sm animate-fade-in">
                             <div className="text-center">
                                <div className="text-5xl mb-2 animate-bounce">🏆</div>
                                <h3 className="text-xl font-black text-black">¡CÓDIGO CORRECTO!</h3>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};