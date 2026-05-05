import { useState, useEffect } from "react";
import { ExamStepSelector } from "./components/ExamStepSelector";
import { PaperEnvironment } from "./components/PaperEnvironment";
import { generatePracticePaper } from "./services/geminiService";
import { ExamLevel, ExamBoard, Subject, Paper } from "./types";
import { MD3Button } from "./components/ui/MD3Button";
import { MD3Card } from "./components/ui/MD3Card";
import { BookMarked, Sparkles, History, Search, ArrowRight, BrainCircuit, Zap } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const [view, setView] = useState<"home" | "selector" | "practice" | "loading">("home");
  const [paper, setPaper] = useState<Paper | null>(null);
  const [config, setConfig] = useState<any>(null);

  const startSelection = () => setView("selector");

  const handleConfigComplete = async (userConfig: {
    level: ExamLevel;
    board: ExamBoard;
    subject: Subject;
    difficulty: string;
    mode: "timed" | "untimed";
    paperName?: string;
    selectedTopics?: string[];
    difficultyDist?: any;
    fontFamily?: string;
  }) => {
    setConfig(userConfig);
    setView("loading");
    try {
      const generatedPaper = await generatePracticePaper(
        userConfig.level,
        userConfig.board,
        userConfig.subject.name,
        userConfig.difficulty,
        userConfig.paperName,
        userConfig.selectedTopics,
        userConfig.difficultyDist
      );
      setPaper(generatedPaper);
      setView("practice");
    } catch (error) {
      console.error("Gen Error:", error);
      setView("selector");
      alert("Failed to generate paper. Please try again.");
    }
  };

  const loadingProcesses = [
    "Analysing Board Specifications...",
    "Scanning Syllabus Archives...",
    "Calibrating Question Difficulty...",
    "Generating Mark Schemes...",
    "Finalising Document Structure...",
    "Assembling Interactive Assets..."
  ];

  const [loadingIndex, setLoadingIndex] = useState(0);
  useEffect(() => {
    if (view === "loading") {
      const interval = setInterval(() => {
        setLoadingIndex(prev => (prev + 1) % loadingProcesses.length);
      }, 3500);
      return () => clearInterval(interval);
    } else {
      setLoadingIndex(0);
    }
  }, [view]);

  return (
    <div className="min-h-screen bg-md-surface selection:bg-md-primary-container selection:text-md-on-primary-container">
      {view === "home" && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="max-w-7xl mx-auto px-6 pt-20 pb-32"
        >
          {/* Hero Section */}
          <div className="flex flex-col lg:flex-row items-center gap-16 mb-24">
            <div className="flex-1 space-y-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-md-primary-container text-md-on-primary-container rounded-full text-sm font-bold tracking-tight">
                <Sparkles size={16} />
                <span>AI-Powered Exam Preparation</span>
              </div>
              <h1 className="text-6xl md:text-8xl font-black tracking-tighter leading-[0.9] text-md-on-surface">
                Generate your <br />
                <span className="text-md-primary italic">Perfect Paper.</span>
              </h1>
              <p className="text-xl text-md-on-surface-variant max-w-lg leading-relaxed font-medium">
                ExamFlow AI creates authentic practice papers for GCSE, A Level, and IB. 
                Experience interactive marking, timed trials, and official-standard PDF exports.
              </p>
              <div className="flex flex-wrap gap-4 pt-4">
                <MD3Button size="lg" onClick={startSelection}>
                  Get Started <ArrowRight className="ml-2" />
                </MD3Button>
                <MD3Button variant="outline" size="lg">
                  Browse Subjects
                </MD3Button>
              </div>
            </div>

            <div className="flex-1 grid grid-cols-2 gap-4 w-full">
              <MD3Card variant="filled" className="bg-md-primary-container p-8 flex flex-col justify-between aspect-square">
                 <BrainCircuit size={32} className="text-md-primary" />
                 <div className="font-bold text-2xl text-md-on-primary-container">Relational Mark Schemes</div>
              </MD3Card>
              <MD3Card className="bg-white p-8 border border-md-outline/10 flex flex-col justify-between aspect-square">
                 <Zap size={32} className="text-orange-500" />
                 <div className="font-bold text-2xl">Board-Ready Structure</div>
              </MD3Card>
              <div className="col-span-2">
                 <MD3Card variant="elevated" className="bg-md-secondary text-white p-8 flex items-center justify-between">
                    <div>
                      <div className="text-5xl font-black mb-2 tracking-tighter">1M+</div>
                      <div className="opacity-80 font-bold uppercase text-[10px] tracking-widest">Papers curated monthly</div>
                    </div>
                    <BookMarked size={48} className="opacity-20" />
                 </MD3Card>
              </div>
            </div>
          </div>

          {/* Quick Steps */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
             <div className="space-y-4">
                <div className="w-12 h-12 rounded-full bg-md-primary/10 flex items-center justify-center text-md-primary font-bold text-xl">1</div>
                <h3 className="text-xl font-bold">Pick your Exam</h3>
                <p className="text-md-on-surface-variant leading-relaxed">Choose from AQA, Edexcel, OCR, CIE, and more. Select your subject and level.</p>
             </div>
             <div className="space-y-4">
                <div className="w-12 h-12 rounded-full bg-md-primary/10 flex items-center justify-center text-md-primary font-bold text-xl">2</div>
                <h3 className="text-xl font-bold">Customise Flow</h3>
                <p className="text-md-on-surface-variant leading-relaxed">Select difficulty distribution and choose between a timed exam or a practice run.</p>
             </div>
             <div className="space-y-4">
                <div className="w-12 h-12 rounded-full bg-md-primary/10 flex items-center justify-center text-md-primary font-bold text-xl">3</div>
                <h3 className="text-xl font-bold">Excel & Reflect</h3>
                <p className="text-md-on-surface-variant leading-relaxed">Get instant AI coaching on your extended answers and download your marks.</p>
             </div>
          </div>
        </motion.div>
      )}

      {view === "selector" && (
        <div className="py-20 px-6">
          <div className="max-w-4xl mx-auto mb-12 text-center">
            <h2 className="text-4xl font-black mb-4 tracking-tighter">Setup your session</h2>
            <p className="text-md-on-surface-variant text-lg font-medium opacity-60 uppercase tracking-widest text-[10px]">Configure your board-authentic practice experience</p>
          </div>
          <ExamStepSelector onComplete={handleConfigComplete} />
        </div>
      )}

      {view === "loading" && (
        <div className="fixed inset-0 z-[100] bg-md-surface flex flex-col items-center justify-center p-8 text-center">
          <div className="relative w-64 h-64 mb-12">
             <motion.div 
               animate={{ rotate: 360 }}
               transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
               className="absolute inset-0 rounded-[48px] border-4 border-dashed border-md-primary/20"
             />
             <motion.div 
               animate={{ rotate: -360 }}
               transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
               className="absolute inset-8 rounded-[40px] border-2 border-md-secondary/20"
             />
             <motion.div 
               animate={{ 
                 scale: [1, 1.1, 1],
                 borderRadius: ["32px", "48px", "32px"]
               }}
               transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
               className="absolute inset-16 bg-md-primary flex items-center justify-center md-shadow-3"
             >
                <BrainCircuit size={48} className="text-white" />
             </motion.div>
          </div>
          
          <div className="space-y-6 max-w-lg">
            <h2 className="text-4xl font-black tracking-tighter text-md-on-surface">Curating Your Exam</h2>
            <div className="flex flex-wrap justify-center gap-2">
               <span className="bg-md-primary-container text-md-on-primary-container px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest">{config?.level}</span>
               <span className="bg-md-secondary-container text-md-on-secondary-container px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest">{config?.board}</span>
               <span className="bg-md-tertiary-container text-md-on-tertiary-container px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest">{config?.subject?.name}</span>
            </div>
            
            <div className="h-12 overflow-hidden">
               <AnimatePresence mode="wait">
                  <motion.p 
                    key={loadingIndex}
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -20, opacity: 0 }}
                    className="text-md-on-surface-variant font-bold leading-relaxed italic opacity-70"
                  >
                     "{loadingProcesses[loadingIndex]}"
                  </motion.p>
               </AnimatePresence>
            </div>
          </div>

          <div className="absolute bottom-12 left-0 right-0 flex justify-center">
             <div className="flex items-center gap-2 text-[10px] font-bold text-md-outline uppercase tracking-[4px]">
                Powered by Gemini 2.0
             </div>
          </div>
        </div>
      )}

      {view === "practice" && paper && (
        <PaperEnvironment 
          paper={paper} 
          mode={config?.mode || "timed"} 
          fontFamily={config?.fontFamily}
          onFinish={() => setView("home")} 
        />
      )}

      {/* Navigation for non-exam screens */}
      {(view === "home" || view === "selector") && (
        <nav className="fixed bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-2 p-2 bg-white/80 backdrop-blur-xl md-shadow-3 rounded-full border border-md-outline/10 px-6 py-3 z-50">
           <button onClick={() => setView("home")} className={`p-3 rounded-full transition-all ${view === "home" ? 'bg-md-primary text-white' : 'hover:bg-md-primary-container text-md-on-surface-variant'}`}><History size={20} /></button>
           <div className="w-[1px] h-6 bg-md-outline/20 mx-2" />
           <button onClick={() => setView("selector")} className={`p-3 rounded-full transition-all ${view === "selector" ? 'bg-md-primary text-white' : 'hover:bg-md-primary-container text-md-on-surface-variant'}`}><Search size={20} /></button>
           <MD3Button size="sm" onClick={startSelection} className="ml-4">Start New Session</MD3Button>
        </nav>
      )}
    </div>
  );
}
