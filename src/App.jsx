import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Atom, Zap, Sprout, FlaskConical } from 'lucide-react';
import { Card } from './components/Card';
import { Button } from './components/Button';
import logo from './assets/logo.png';

// Placeholder imports for simulations
const SimulationPlaceholder = ({ title }) => (
    <div className="h-96 flex items-center justify-center bg-slate-50/50 rounded-xl border-2 border-dashed border-slate-300">
        <p className="text-slate-500 text-lg">Simulation: {title} (Coming Soon)</p>
    </div>
);

function App() {
    const [activeSimulation, setActiveSimulation] = useState(null);

    const modules = [
        { id: 'circuits', title: 'Circuit Builder', icon: Zap, color: 'text-yellow-500', desc: 'Build and test electrical circuits.' },
        { id: 'plants', title: 'Plant Lab', icon: Sprout, color: 'text-green-500', desc: 'Experiment with plant growth conditions.' },
        { id: 'matter', title: 'Matter Scope', icon: FlaskConical, color: 'text-blue-500', desc: 'Explore states of matter with particles.' },
    ];

    return (
        <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-science-indigo selection:text-white overflow-x-hidden">
            {/* Background Decor */}
            <div className="fixed inset-0 pointer-events-none overflow-hidden">
                <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-science-indigo/10 rounded-full blur-3xl" />
                <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-science-teal/10 rounded-full blur-3xl" />
            </div>

            <div className="relative z-10 container mx-auto px-4 py-8">
                {/* Header */}
                <header className="flex items-center justify-between mb-12 glass-panel p-4 rounded-xl">
                    <div className="flex items-center gap-4 cursor-pointer" onClick={() => setActiveSimulation(null)}>
                        <img src={logo} alt="Little Labs Logo" className="w-12 h-12 object-contain" />
                        <h1 className="text-2xl font-bold bg-gradient-to-r from-science-indigo to-science-teal bg-clip-text text-transparent">
                            Little Labs
                        </h1>
                    </div>
                    <nav className="flex gap-4">
                        <Button variant="ghost" onClick={() => setActiveSimulation(null)}>Home</Button>
                        <Button variant="primary">For Teachers</Button>
                    </nav>
                </header>

                {/* Content */}
                <AnimatePresence mode="wait">
                    {!activeSimulation ? (
                        <motion.div
                            key="landing"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
                        >
                            <div className="col-span-full text-center mb-12">
                                <h2 className="text-4xl md:text-5xl font-bold mb-6 text-slate-900">
                                    Discover Science <br />
                                    <span className="text-science-indigo">Through Play</span>
                                </h2>
                                <p className="text-lg text-slate-600 max-w-2xl mx-auto">
                                    Interactive simulations for curious minds. Experiment with circuits, grow virtual plants, and explore the building blocks of matter.
                                </p>
                            </div>

                            {modules.map((mod) => (
                                <Card key={mod.id} className="cursor-pointer hover:border-science-indigo/50 transition-colors" >
                                    <div className="flex flex-col h-full bg-white/50 rounded-xl p-4">
                                        <mod.icon className={`w-12 h-12 ${mod.color} mb-4`} />
                                        <h3 className="text-xl font-bold mb-2">{mod.title}</h3>
                                        <p className="text-slate-600 mb-6 flex-grow">{mod.desc}</p>
                                        <Button onClick={() => setActiveSimulation(mod.id)} variant="secondary" className="w-full justify-center">
                                            Start Experiment
                                        </Button>
                                    </div>
                                </Card>
                            ))}
                        </motion.div>
                    ) : (
                        <motion.div
                            key="simulation"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                        >
                            <Button variant="ghost" onClick={() => setActiveSimulation(null)} className="mb-6">
                                ← Back to Lab
                            </Button>
                            <Card title={modules.find(m => m.id === activeSimulation)?.title} className="min-h-[600px]">
                                <SimulationPlaceholder title={modules.find(m => m.id === activeSimulation)?.title} />
                            </Card>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}

export default App;
