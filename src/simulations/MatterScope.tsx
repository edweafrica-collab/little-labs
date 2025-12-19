import React, { useRef, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Thermometer, Flame, Snowflake, RefreshCw } from 'lucide-react';
// @ts-ignore
import { Button } from '../components/Button';

export default function MatterScope() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [temperature, setTemperature] = useState(0); // 0 (Solid) to 100 (Gas)
  const [pressure, setPressure] = useState(1);
  const animationRef = useRef<number>();
  
  // Particle System State
  const particles = useRef<{x: number, y: number, vx: number, vy: number, color: string}[]>([]);

  // Init Particles
  useEffect(() => {
    const p = [];
    const rows = 10;
    const cols = 10;
    // Initial Grid (Solid-like)
    for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
            p.push({
                x: 100 + j * 30,
                y: 100 + i * 30,
                vx: 0,
                vy: 0,
                ox: 100 + j * 30, // Original Pos for Solid
                oy: 100 + i * 30,
                color: '#3B82F6'
            });
        }
    }
    particles.current = p as any;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    const animate = () => {
      ctx.fillStyle = '#f8fafc'; // light slate bg
      ctx.fillRect(0, 0, width, height);

      // Physics Parameters based on Temperature
      let speedFactor = 0;
      let jitter = 0;
      let color = '#3B82F6'; // Solid Blue
      let state = 'solid';

      if (temperature < 33) {
          // SOLID
          speedFactor = 0.5; // High attraction/return to origin
          jitter = temperature * 0.05;
          color = '#3B82F6';
          state = 'solid';
      } else if (temperature < 66) {
          // LIQUID
          speedFactor = 0.02; // Flowing, weak return
          jitter = (temperature - 30) * 0.1;
          color = '#0EA5E9';
          state = 'liquid';
      } else {
          // GAS
          speedFactor = 0; // Free movement
          jitter = (temperature - 60) * 0.5;
          color = '#F59E0B'; // Amber/Hot
          state = 'gas';
      }

      particles.current.forEach((p: any) => {
        // 1. Apply Jitter/Velocity based on Temp
        p.vx += (Math.random() - 0.5) * jitter;
        p.vy += (Math.random() - 0.5) * jitter;

        // 2. Physics Constraints
        if (state === 'solid') {
             // Spring force to origin
             p.vx += (p.ox - p.x) * 0.1;
             p.vy += (p.oy - p.y) * 0.1;
             p.vx *= 0.8; // Damping
             p.vy *= 0.8;
        } else if (state === 'liquid') {
             // Gravity / Bottom pooling logic? 
             // Simple bounds and loose cohesion
             p.vy += 0.1; // Gravity
             
             // Check Floor
             if (p.y > height - 20) {
                 p.y = height - 20;
                 p.vy *= -0.5;
             }
             p.vx *= 0.95; // Friction
        } else {
             // GAS - Fly everywhere
             p.vx = Math.max(Math.min(p.vx, 5), -5);
             p.vy = Math.max(Math.min(p.vy, 5), -5);
        }

        // 3. Move
        p.x += p.vx;
        p.y += p.vy;

        // 4. Boundaries
        if (p.x < 10) { p.x = 10; p.vx *= -1; }
        if (p.x > width - 10) { p.x = width - 10; p.vx *= -1; }
        if (p.y < 10) { p.y = 10; p.vy *= -1; }
        if (p.y > height - 10) { p.y = height - 10; p.vy *= -1; }

        // Draw
        ctx.beginPath();
        ctx.arc(p.x, p.y, 8, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = 'white';
        ctx.stroke();
      });

      // Overlay Info
      ctx.fillStyle = '#64748b';
      ctx.font = '16px Inter sans-serif';
      ctx.fillText(`State: ${state.toUpperCase()}`, 20, 30);
      ctx.fillText(`Temp: ${Math.round(temperature)}°C`, 20, 55);

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [temperature]);


  return (
    <div className="flex flex-col md:flex-row gap-8 items-start h-full p-4">
       {/* Controls */}
       <div className="w-full md:w-64 glass-panel rounded-xl p-6 flex flex-col gap-6 shrink-0 h-full">
         <h3 className="text-xl font-bold text-science-indigo flex items-center gap-2">
            <Thermometer className="w-6 h-6" /> Control
         </h3>
         
         <div className="flex flex-col h-full justify-center gap-4">
             <div className="text-center font-bold text-slate-500 mb-2">Heat Level</div>
             <div className="h-64 flex justify-center relative">
                {/* Vertical Slider Track custom */}
                <div className="w-4 h-full bg-gradient-to-t from-blue-500 via-green-400 to-red-500 rounded-full opacity-30 absolute top-0 left-1/2 -translate-x-1/2" />
                <input 
                  type="range" 
                  min="-20" 
                  max="120" 
                  orient="vertical"
                  value={temperature}
                  onChange={(e) => setTemperature(Number(e.target.value))}
                  className="h-full z-10 w-12 cursor-pointer opacity-0"
                  style={{ writingMode: 'vertical-lr', direction: 'rtl'}} // Hack for vertical
                />
                
                {/* Visual Indicator of handle since default is hidden */}
                 <motion.div 
                    className="absolute left-1/2 -translate-x-1/2 w-8 h-8 rounded-full border-4 border-white shadow-lg flex items-center justify-center pointer-events-none transition-colors"
                    style={{ 
                        bottom: `${((temperature + 20) / 140) * 100}%`,
                        backgroundColor: temperature > 60 ? '#EF4444' : temperature > 30 ? '#10B981' : '#3B82F6'
                    }}
                >
                    <div className="w-2 h-2 bg-white rounded-full" />
                </motion.div>
             </div>
             <div className="flex justify-between text-sm font-bold mt-4">
                 <span className="text-blue-500 flex items-center gap-1"><Snowflake size={16}/> Cold</span>
                 <span className="text-red-500 flex items-center gap-1"><Flame size={16}/> Hot</span>
             </div>
         </div>

         <div className="mt-auto">
             <Button variant="outline" className="w-full justify-center" onClick={() => setTemperature(0)}>
                 <RefreshCw size={16} className="mr-2"/> Reset
             </Button>
         </div>
       </div>

       {/* Canvas */}
       <div className="flex-grow bg-slate-50 rounded-2xl border-4 border-slate-200 overflow-hidden shadow-inner flex items-center justify-center">
            <canvas 
                ref={canvasRef} 
                width={600} 
                height={500} 
                className="w-full h-full object-contain"
            />
       </div>
    </div>
  );
}
