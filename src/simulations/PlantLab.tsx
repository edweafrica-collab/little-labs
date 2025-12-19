import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Sun, CloudRain, Droplets, Sprout, Leaf, AlertTriangle } from 'lucide-react';
// @ts-ignore
import { Button } from '../components/Button';
// @ts-ignore
import { Card } from '../components/Card';

export default function PlantLab() {
    const [light, setLight] = useState(50); // 0-100
    const [water, setWater] = useState(50); // 0-100
    const [days, setDays] = useState(0);
    const [plantState, setPlantState] = useState<'seed' | 'sprout' | 'healthy' | 'withered' | 'overwatered'>('seed');
    const [growth, setGrowth] = useState(0); // 0-100 progress

    // Simulation Tick
    useEffect(() => {
        const interval = setInterval(() => {
            setDays(d => d + 1);

            setGrowth(g => {
                // Growth logic
                // Optimal: Light 40-80, Water 40-80
                let growthRate = 0;

                if (plantState === 'withered' || plantState === 'overwatered') return g;

                if (light >= 40 && light <= 80 && water >= 40 && water <= 80) {
                    growthRate = 5; // Healthy growth
                } else if (Math.abs(light - 60) > 40 || Math.abs(water - 60) > 40) {
                    growthRate = -2; // Dying logic
                } else {
                    growthRate = 1; // Slow growth
                }

                const newGrowth = Math.min(100, Math.max(0, g + growthRate));
                return newGrowth;
            });

        }, 1000); // 1 day per second

        return () => clearInterval(interval);
    }, [light, water, plantState]);

    // State Evaluation
    useEffect(() => {
        if (days === 0) return;

        if (growth <= 0 && days > 5) {
            if (water > 90) setPlantState('overwatered');
            else setPlantState('withered');
        } else if (growth < 30) {
            setPlantState('sprout');
        } else if (growth >= 30 && growth < 100) {
            setPlantState('healthy');
        }

        // Recovery check?
        if (plantState === 'withered' && water > 40 && water < 80) setPlantState('sprout'); // Revive mechanism simplified

    }, [growth, days, water, plantState]);

    const resetSim = () => {
        setDays(0);
        setGrowth(0);
        setPlantState('seed');
        setLight(50);
        setWater(50);
    };

    return (
        <div className="flex flex-col md:flex-row gap-8 items-start h-full p-4">
            {/* Controls */}
            <div className="w-full md:w-80 glass-panel rounded-xl p-6 flex flex-col gap-8 shrink-0">
                <h3 className="text-xl font-bold text-science-indigo">Environment Control</h3>

                {/* Light Control */}
                <div className="space-y-4">
                    <div className="flex justify-between items-center text-slate-700">
                        <div className="flex items-center gap-2">
                            <Sun className="w-5 h-5 text-orange-400" />
                            <span className="font-medium">Sunlight</span>
                        </div>
                        <span className="bg-orange-100 text-orange-600 px-2 py-1 rounded text-sm">{light}%</span>
                    </div>
                    <input
                        type="range"
                        min="0"
                        max="100"
                        value={light}
                        onChange={(e) => setLight(Number(e.target.value))}
                        className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-orange-400"
                    />
                    <div className="flex justify-between text-xs text-slate-400">
                        <span>Dark</span>
                        <span>Bright</span>
                    </div>
                </div>

                {/* Water Control */}
                <div className="space-y-4">
                    <div className="flex justify-between items-center text-slate-700">
                        <div className="flex items-center gap-2">
                            <Droplets className="w-5 h-5 text-blue-400" />
                            <span className="font-medium">Water</span>
                        </div>
                        <span className="bg-blue-100 text-blue-600 px-2 py-1 rounded text-sm">{water}%</span>
                    </div>
                    <input
                        type="range"
                        min="0"
                        max="100"
                        value={water}
                        onChange={(e) => setWater(Number(e.target.value))}
                        className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-400"
                    />
                    <div className="flex justify-between text-xs text-slate-400">
                        <span>Dry</span>
                        <span>Flood</span>
                    </div>
                </div>

                <div className="pt-4 border-t border-slate-200">
                    <Button onClick={resetSim} variant="outline" className="w-full justify-center">
                        Reset Experiment
                    </Button>
                </div>
            </div>

            {/* Visual Workspace */}
            <div className="flex-grow flex flex-col items-center justify-center bg-gradient-to-b from-sky-100 to-green-50 rounded-2xl p-8 border-2 border-white shadow-inner relative overflow-hidden min-h-[500px] w-full">

                {/* Day Counter */}
                <div className="absolute top-4 right-4 bg-white/80 backdrop-blur px-4 py-2 rounded-lg font-mono text-slate-600 shadow-sm">
                    Day: {days}
                </div>

                {/* Environmental Effects (Visuals) */}
                <div className="absolute inset-0 pointer-events-none transition-opacity duration-1000" style={{ opacity: light / 100 }}>
                    <div className="absolute top-[-20%] right-[-20%] w-[600px] h-[600px] bg-yellow-400/20 rounded-full blur-3xl animate-pulse" />
                </div>
                {water > 70 && (
                    <div className="absolute top-0 left-0 w-full h-full bg-blue-500/10 pointer-events-none flex items-start justify-center pt-20">
                        <CloudRain className="w-24 h-24 text-blue-400/50" />
                    </div>
                )}

                {/* The Plant */}
                <div className="relative z-10 flex flex-col items-center justify-end h-64 w-64">
                    {plantState === 'seed' && (
                        <motion.div
                            layoutId="plant"
                            className="w-4 h-4 bg-amber-700 rounded-full translate-y-10"
                        />
                    )}

                    {plantState === 'sprout' && (
                        <motion.div layoutId="plant" className="flex flex-col items-center origin-bottom">
                            <Sprout className="w-16 h-16 text-green-500" />
                            <div className="w-1 h-8 bg-green-600" />
                        </motion.div>
                    )}

                    {plantState === 'healthy' && (
                        <motion.div
                            layoutId="plant"
                            className="flex flex-col items-center origin-bottom"
                            animate={{ scale: [1, 1.05, 1] }}
                            transition={{ repeat: Infinity, duration: 3 }}
                        >
                            <div className="relative">
                                <Leaf className="w-32 h-32 text-green-500 fill-green-400" />
                                {growth > 80 && <div className="absolute top-0 right-0 w-4 h-4 bg-red-400 rounded-full animate-bounce" />}
                            </div>
                            <div className="w-2 h-24 bg-green-700 rounded-full" />
                        </motion.div>
                    )}

                    {(plantState === 'withered' || plantState === 'overwatered') && (
                        <motion.div layoutId="plant" className="flex flex-col items-center opacity-70 grayscale origin-bottom rotate-12">
                            <Leaf className="w-24 h-24 text-amber-800" />
                            <div className="w-2 h-24 bg-amber-900 rounded-full" />
                        </motion.div>
                    )}

                    {/* Pot */}
                    <div className="w-32 h-24 bg-orange-700 rounded-b-xl rounded-t-sm shadow-xl relative z-20 flex items-center justify-center">
                        <div className="w-36 h-4 bg-orange-800 absolute -top-2 rounded-sm" />
                    </div>
                </div>

                {/* Feedback Message */}
                <div className="mt-8 h-12">
                    {plantState === 'healthy' && (
                        <span className="bg-green-100 text-green-700 px-4 py-2 rounded-full font-bold flex items-center gap-2">
                            <Sprout className="w-4 h-4" /> Thriving!
                        </span>
                    )}
                    {plantState === 'withered' && (
                        <span className="bg-amber-100 text-amber-700 px-4 py-2 rounded-full font-bold flex items-center gap-2">
                            <AlertTriangle className="w-4 h-4" /> Needs better conditions!
                        </span>
                    )}
                    {plantState === 'overwatered' && (
                        <span className="bg-blue-100 text-blue-700 px-4 py-2 rounded-full font-bold flex items-center gap-2">
                            <CloudRain className="w-4 h-4" /> Too much water!
                        </span>
                    )}
                </div>

            </div>
        </div>
    );
}
