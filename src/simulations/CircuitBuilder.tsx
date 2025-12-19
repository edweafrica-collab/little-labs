import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Battery, Lightbulb, X, Play } from 'lucide-react';
// @ts-ignore
import { Button } from '../components/Button';

// Types
type TileType = 'wire' | 'battery' | 'bulb' | 'empty';

interface Cell {
    x: number;
    y: number;
    type: TileType;
    energized: boolean; // Part of a valid circuit
}

const GRID_SIZE = 6;

export default function CircuitBuilder() {
    const [grid, setGrid] = useState<Cell[][]>(() => {
        const g: Cell[][] = [];
        for (let y = 0; y < GRID_SIZE; y++) {
            const row: Cell[] = [];
            for (let x = 0; x < GRID_SIZE; x++) {
                row.push({ x, y, type: 'empty', energized: false });
            }
            g.push(row);
        }
        return g;
    });

    const [selectedTool, setSelectedTool] = useState<TileType | 'eraser'>('wire');

    const runSimulation = (currentGrid: Cell[][]) => {
        // Reset energy
        const newGrid = currentGrid.map(row => row.map(c => ({ ...c, energized: false })));

        // Find batteries
        const batteries: Cell[] = [];
        newGrid.forEach(row => row.forEach(c => { if (c.type === 'battery') batteries.push(c); }));

        if (batteries.length === 0) return newGrid;

        const getNeighbors = (c: Cell) => {
            const n = [];
            const dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]];
            for (const [dx, dy] of dirs) {
                const nx = c.x + dx;
                const ny = c.y + dy;
                if (nx >= 0 && nx < GRID_SIZE && ny >= 0 && ny < GRID_SIZE) {
                    const neighbor = newGrid[ny][nx];
                    if (neighbor.type !== 'empty') n.push(neighbor);
                }
            }
            return n;
        };

        // Connectivity check using DFS to find cycle containing battery
        const visited = new Set<string>();
        const stack: { cell: Cell, parent: Cell | null }[] = [];
        const connectedComponent = new Set<string>();
        let hasCycle = false;

        // We only check from the first battery for MVP simplicity
        const startNode = batteries[0];
        stack.push({ cell: startNode, parent: null });

        while (stack.length > 0) {
            const { cell, parent } = stack.pop()!;
            const id = `${cell.x},${cell.y}`;

            if (!visited.has(id)) {
                visited.add(id);
                connectedComponent.add(id);

                const neighbors = getNeighbors(cell);
                for (const n of neighbors) {
                    if (parent && n.x === parent.x && n.y === parent.y) continue;

                    if (visited.has(`${n.x},${n.y}`)) {
                        // Found a neighbor that is already visited and NOT parent -> Cycle!
                        hasCycle = true;
                    } else {
                        stack.push({ cell: n, parent: cell });
                    }
                }
            }
        }

        if (hasCycle) {
            newGrid.forEach(row => row.forEach(c => {
                if (connectedComponent.has(`${c.x},${c.y}`)) c.energized = true;
            }));
        }

        return newGrid;
    };

    const handleCellClick = (x: number, y: number) => {
        // 1. Update Grid with new tile
        const nextGrid = grid.map(row => row.map(cell => ({ ...cell })));

        if (selectedTool === 'eraser') {
            nextGrid[y][x].type = 'empty';
        } else {
            nextGrid[y][x].type = selectedTool;
        }

        // 2. Run Logic
        const finalGrid = runSimulation(nextGrid);
        setGrid(finalGrid);
    };

    return (
        <div className="flex flex-col md:flex-row gap-8 items-start h-full p-4">
            {/* Toolbox */}
            <div className="w-full md:w-auto glass-panel rounded-xl p-4 flex flex-row md:flex-col gap-4 overflow-x-auto shrink-0">
                <h3 className="text-lg font-bold text-slate-700 hidden md:block">Toolbox</h3>

                <ToolButton
                    active={selectedTool === 'wire'}
                    onClick={() => setSelectedTool('wire')}
                    icon={<div className="w-8 h-1 bg-slate-800 rounded-full" />}
                    label="Wire"
                />
                <ToolButton
                    active={selectedTool === 'battery'}
                    onClick={() => setSelectedTool('battery')}
                    icon={<Battery className="text-science-indigo" />}
                    label="Battery"
                />
                <ToolButton
                    active={selectedTool === 'bulb'}
                    onClick={() => setSelectedTool('bulb')}
                    icon={<Lightbulb className="text-science-amber" />}
                    label="Bulb"
                />
                <div className="border-t border-slate-200 my-2"></div>
                <ToolButton
                    active={selectedTool === 'eraser'}
                    onClick={() => setSelectedTool('eraser')}
                    icon={<X className="text-red-500" />}
                    label="Eraser"
                />
            </div>

            {/* Grid Workspace */}
            <div className="flex-grow flex justify-center items-center bg-slate-100/50 rounded-2xl p-8 border-2 border-dashed border-slate-300">
                <div
                    className="bg-white rounded-xl shadow-xl border-4 border-slate-200 p-4"
                    style={{
                        display: 'grid',
                        gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
                        gap: '8px'
                    }}
                >
                    {grid.map(row => row.map(cell => (
                        <CellComponent
                            key={`${cell.x}-${cell.y}`}
                            cell={cell}
                            onClick={() => handleCellClick(cell.x, cell.y)}
                        />
                    )))}
                </div>
            </div>

            <div className="w-full md:w-64 glass-panel rounded-xl p-6 shrink-0 text-sm">
                <h3 className="font-bold text-science-indigo mb-2 text-base">Instructions</h3>
                <ol className="text-slate-600 list-decimal list-inside space-y-2">
                    <li>Select <strong className="text-slate-800">Battery</strong> and place it.</li>
                    <li>Place a <strong className="text-slate-800">Bulb</strong>.</li>
                    <li>Use <strong className="text-slate-800">Wire</strong> to connect them in a loop.</li>
                    <li>If the circuit is complete, the bulb will glow!</li>
                </ol>
            </div>

        </div>
    );
}

// Sub-components

function ToolButton({ active, onClick, icon, label }: any) {
    return (
        <button
            onClick={onClick}
            className={`flex flex-col items-center justify-center p-3 rounded-lg w-20 h-20 transition-all ${active ? 'bg-indigo-100 border-2 border-science-indigo' : 'bg-white hover:bg-slate-50 border-2 border-transparent'
                }`}
        >
            <div className="mb-2 scale-110">{icon}</div>
            <span className="text-xs font-bold text-slate-600">{label}</span>
        </button>
    );
}

function CellComponent({ cell, onClick }: { cell: Cell, onClick: () => void }) {
    const { type, energized } = cell;

    return (
        <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onClick}
            className={`w-14 h-14 md:w-16 md:h-16 rounded-lg cursor-pointer flex items-center justify-center transition-all duration-300 relative
        ${type === 'empty' ? 'bg-slate-100 hover:bg-slate-200' : 'bg-white shadow-md border-2 border-slate-200'}
        ${energized && (type === 'wire') ? '!bg-yellow-50 !border-yellow-400' : ''}
        ${type === 'battery' ? 'border-science-indigo/30' : ''}
      `}
        >
            {type === 'wire' && (
                <div className={`w-[80%] h-2 rounded-full transition-all duration-500 ${energized ? 'bg-yellow-400 shadow-[0_0_10px_rgba(250,204,21,0.8)]' : 'bg-slate-400'}`} />
            )}

            {type === 'battery' && (
                <Battery className={`w-8 h-8 transition-colors duration-500 ${energized ? 'text-science-indigo drop-shadow-[0_0_8px_rgba(79,70,229,0.9)]' : 'text-slate-600'}`} />
            )}

            {type === 'bulb' && (
                <div className="relative">
                    <Lightbulb
                        className={`w-8 h-8 transition-all duration-500 ${energized
                                ? 'text-yellow-500 fill-yellow-400 drop-shadow-[0_0_20px_rgba(234,179,8,1)] scale-110'
                                : 'text-slate-400 fill-slate-200'
                            }`}
                    />
                </div>
            )}

            {/* Grid Guide Dots for empty cells */}
            {type === 'empty' && <div className="w-1.5 h-1.5 bg-slate-300 rounded-full" />}

        </motion.div>
    );
}
