import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ExamLevel, ExamBoard, Subject, DifficultyDist } from "../types";
import { SUBJECTS } from "../constants";
import { MD3Card } from "./ui/MD3Card";
import { MD3Button } from "./ui/MD3Button";
import { 
  Check, ChevronRight, ChevronLeft, GraduationCap, School, 
  BookOpen, Settings2, FileText, Timer, Sparkles, Search, 
  BookMarked, Zap, Palette, Type, Sliders
} from "lucide-react";
import { cn } from "../lib/utils";

interface SelectorProps {
  onComplete: (config: {
    level: ExamLevel;
    board: ExamBoard;
    subject: Subject;
    difficulty: string;
    mode: "timed" | "untimed";
    paperName?: string;
    selectedTopics?: string[];
    difficultyDist?: DifficultyDist;
    fontFamily?: string;
  }) => void;
}

export const ExamStepSelector = ({ onComplete }: SelectorProps) => {
  const [step, setStep] = useState(1);
  const [level, setLevel] = useState<ExamLevel | null>(null);
  const [board, setBoard] = useState<ExamBoard | null>(null);
  const [subject, setSubject] = useState<Subject | null>(null);
  const [difficulty, setDifficulty] = useState("Mixed");
  const [diffDist, setDiffDist] = useState<DifficultyDist>({ easy: 30, medium: 40, hard: 30 });
  const [mode, setMode] = useState<"timed" | "untimed">("timed");
  const [paperName, setPaperName] = useState<string>("");
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [strategy, setStrategy] = useState<"paper" | "topic">("paper");
  const [fontFamily, setFontFamily] = useState("Google Sans");

  const steps = [
    { title: "Level", icon: <GraduationCap /> },
    { title: "Board", icon: <School /> },
    { title: "Subject", icon: <BookOpen /> },
    { title: "Focus", icon: <FileText /> },
    { title: "Style", icon: <Palette /> },
    { title: "Mode", icon: <Settings2 /> },
  ];

  const handleNext = () => {
    if (step < 6) {
      setStep(prev => prev + 1);
    } else {
      if (level && board && subject) {
        onComplete({ 
          level, 
          board, 
          subject, 
          difficulty, 
          mode, 
          paperName: strategy === "paper" ? paperName : undefined, 
          selectedTopics: strategy === "topic" ? selectedTopics : undefined,
          difficultyDist: difficulty === "Mixed" ? diffDist : undefined,
          fontFamily
        });
      }
    }
  };

  const isStepValid = () => {
    if (step === 1) return !!level;
    if (step === 2) return !!board;
    if (step === 3) return !!subject;
    if (step === 4) {
      if (strategy === "topic") return selectedTopics.length > 0;
      return true; // paperName is optional (Full Set)
    }
    return true;
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const toggleTopic = (topic: string) => {
    setSelectedTopics(prev => 
      prev.includes(topic) ? prev.filter(t => t !== topic) : [...prev, topic]
    );
  };

  const handleDistChange = (key: keyof DifficultyDist, val: number) => {
    // Adjust others to maintain 100%
    const remaining = 100 - val;
    const currentOthers = 100 - diffDist[key];
    
    const nextDist = { ...diffDist, [key]: val };
    
    if (currentOthers === 0) {
      // If we were at 100% and moving away, split the remaining equally
      const others = (Object.keys(diffDist) as (keyof DifficultyDist)[]).filter(k => k !== key);
      const half = Math.floor(remaining / others.length);
      others.forEach((k, i) => {
        nextDist[k] = i === others.length - 1 ? remaining - half * (others.length - 1) : half;
      });
    } else {
      const factor = remaining / currentOthers;
      (Object.keys(diffDist) as (keyof DifficultyDist)[]).forEach(k => {
        if (k !== key) {
          nextDist[k] = Math.max(0, Math.round(diffDist[k] * factor));
        }
      });
    }

    // Final sanity check for rounding errors
    const sum = nextDist.easy + nextDist.medium + nextDist.hard;
    if (sum !== 100) {
      const otherKey = (Object.keys(diffDist) as (keyof DifficultyDist)[]).find(k => k !== key && nextDist[k] + (100-sum) >= 0);
      if (otherKey) nextDist[otherKey] += (100 - sum);
    }
    
    setDiffDist(nextDist);
  };

  return (
    <div className="max-w-4xl mx-auto w-full px-4">
      {/* Stepper Header */}
      <div className="flex justify-between items-center mb-12 overflow-x-auto pb-4 sm:pb-0">
        {steps.map((s, idx) => {
          const isCompleted = step > idx + 1;
          const isActive = step === idx + 1;
          return (
            <div key={idx} className="flex items-center group">
              <div className="flex flex-col items-center text-center w-16">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                    isCompleted
                      ? "bg-md-primary text-white"
                      : isActive
                      ? "bg-md-primary-container text-md-on-primary-container ring-4 ring-md-primary-container/30"
                      : "bg-md-surface-variant text-md-on-surface-variant"
                  }`}
                >
                  {isCompleted ? <Check size={20} /> : s.icon}
                </div>
                <span
                  className={`mt-2 text-[10px] font-bold uppercase tracking-tighter ${
                    isActive ? "text-md-primary" : "text-md-on-surface-variant"
                  }`}
                >
                  {s.title}
                </span>
              </div>
              {idx < steps.length - 1 && (
                <div
                  className={`flex-1 h-[2px] mx-2 mb-6 ${
                    isCompleted ? "bg-md-primary" : "bg-md-surface-variant"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Step Content */}
      <div className="min-h-[450px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {step === 1 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {Object.values(ExamLevel).map((l) => (
                  <MD3Card
                    key={l}
                    variant={level === l ? "elevated" : "outlined"}
                    className={level === l ? "bg-md-primary-container/20 border-md-primary" : ""}
                    onClick={() => { setLevel(l); handleNext(); }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xl font-bold">{l}</span>
                      {level === l && <Check className="text-md-primary" />}
                    </div>
                    <p className="text-sm text-md-on-surface-variant mt-2">
                       {l === ExamLevel.GCSE ? 'National curriculum for 14-16 year olds.' : 'Advanced level study leading to university.'}
                    </p>
                  </MD3Card>
                ))}
              </div>
            )}

            {step === 2 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {Object.values(ExamBoard).map((b) => (
                  <MD3Card
                    key={b}
                    variant={board === b ? "elevated" : "outlined"}
                    className={board === b ? "bg-md-primary-container/20 border-md-primary" : ""}
                    onClick={() => { setBoard(b); handleNext(); }}
                  >
                    <span className="text-lg font-bold">{b}</span>
                  </MD3Card>
                ))}
              </div>
            )}

            {step === 3 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {SUBJECTS.map((s) => (
                  <MD3Card
                    key={s.id}
                    variant={subject?.id === s.id ? "elevated" : "outlined"}
                    className={`py-6 px-4 flex flex-col items-center gap-3 ${subject?.id === s.id ? "bg-md-primary-container/20 border-md-primary" : ""}`}
                    onClick={() => { setSubject(s); handleNext(); }}
                  >
                    <div className="w-10 h-10 rounded-full bg-md-surface-variant/30 flex items-center justify-center">
                       <BookOpen size={20} className="text-md-primary" />
                    </div>
                    <span className="text-sm font-bold text-center block leading-tight">{s.name}</span>
                  </MD3Card>
                ))}
              </div>
            )}

            {step === 4 && (
               <div className="space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <MD3Card 
                       variant={strategy === "paper" ? "elevated" : "outlined"}
                       className={cn(
                         "p-6 flex flex-col items-center gap-4 text-center transition-all border-2", 
                         strategy === "paper" ? "border-md-primary bg-md-primary-container/20 ring-1 ring-md-primary" : "border-transparent"
                       )}
                       onClick={() => setStrategy("paper")}
                     >
                        <div className={cn("p-4 rounded-3xl transition-colors", strategy === "paper" ? "bg-md-primary text-white" : "bg-md-surface-variant")}>
                           <FileText size={32} />
                        </div>
                        <div>
                           <div className="font-bold text-lg">Full Past Paper</div>
                           <div className="text-xs text-md-on-surface-variant max-w-[200px] leading-tight mt-1">Generate a board-authentic exam covering all topics</div>
                        </div>
                     </MD3Card>

                     <MD3Card 
                       variant={strategy === "topic" ? "elevated" : "outlined"}
                       className={cn(
                         "p-6 flex flex-col items-center gap-4 text-center transition-all border-2", 
                         strategy === "topic" ? "border-md-primary bg-md-primary-container/20 ring-1 ring-md-primary" : "border-transparent"
                       )}
                       onClick={() => setStrategy("topic")}
                     >
                        <div className={cn("p-4 rounded-3xl transition-colors", strategy === "topic" ? "bg-md-primary text-white" : "bg-md-surface-variant")}>
                           <Sparkles size={32} />
                        </div>
                        <div>
                           <div className="font-bold text-lg">Custom Topic Quiz</div>
                           <div className="text-xs text-md-on-surface-variant max-w-[200px] leading-tight mt-1">Focus on specific syllabus areas for targeted revision</div>
                        </div>
                     </MD3Card>
                  </div>

                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="bg-white p-8 rounded-[32px] md-shadow-1 overflow-hidden"
                  >
                    {strategy === "paper" ? (
                       <div className="space-y-6">
                          <label className="text-xs font-black uppercase tracking-widest text-md-on-surface-variant opacity-60">Available Papers</label>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                             <button 
                               onClick={() => setPaperName("")}
                               className={cn(
                                 "p-5 rounded-2xl text-left border-2 transition-all flex justify-between items-center",
                                 !paperName ? "border-md-primary bg-md-primary-container/20 ring-1 ring-md-primary" : "border-md-surface-variant hover:bg-md-surface-variant"
                               )}
                             >
                                <span className={cn("text-sm", !paperName ? "font-bold" : "font-medium")}>Standard Practice Set (Latest)</span>
                                {!paperName && <Check size={16} className="text-md-primary" />}
                             </button>
                             {subject?.papers?.map(p => (
                               <button 
                                 key={p}
                                 onClick={() => setPaperName(p)}
                                 className={cn(
                                   "p-5 rounded-2xl text-left border-2 transition-all flex justify-between items-center",
                                   paperName === p ? "border-md-primary bg-md-primary-container/20 ring-1 ring-md-primary" : "border-md-surface-variant hover:bg-md-surface-variant"
                                 )}
                               >
                                  <span className={cn("text-sm", paperName === p ? "font-bold" : "font-medium")}>{p}</span>
                                  {paperName === p && <Check size={16} className="text-md-primary" />}
                               </button>
                             ))}
                          </div>
                       </div>
                    ) : (
                       <div className="space-y-6">
                          <label className="text-xs font-black uppercase tracking-widest text-md-on-surface-variant opacity-60">Syllabus Topics</label>
                          <div className="flex flex-wrap gap-2">
                             {subject?.topics ? (
                               subject.topics.map(t => (
                                 <button 
                                   key={t}
                                   onClick={() => toggleTopic(t)}
                                   className={cn(
                                     "px-5 py-2.5 rounded-2xl text-xs font-bold transition-all border-2",
                                     selectedTopics.includes(t) ? "bg-md-primary text-white border-md-primary md-shadow-1" : "bg-md-surface-variant text-md-on-surface-variant border-transparent hover:border-md-primary/20"
                                   )}
                                 >
                                   {t}
                                 </button>
                               ))
                             ) : (
                               <div className="text-sm text-md-on-surface-variant italic py-4">Detailed topic list not available for this subject. Full syllabus will be used.</div>
                             )}
                          </div>
                          {strategy === "topic" && selectedTopics.length === 0 && (
                             <motion.p 
                               initial={{ opacity: 0 }}
                               animate={{ opacity: 1 }}
                               className="text-[10px] text-red-500 font-bold uppercase tracking-widest"
                             >
                                * Selection required to proceed
                             </motion.p>
                          )}
                       </div>
                    )}
                  </motion.div>
               </div>
            )}

            {step === 5 && (
              <div className="space-y-6">
                 <div className="bg-white p-8 rounded-[32px] md-shadow-1">
                    <h3 className="text-lg font-bold mb-6 flex items-center gap-2"><Type className="text-md-primary" /> Visual Customisation</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                       <div>
                          <label className="block text-xs font-black uppercase tracking-widest text-md-outline mb-4">Display Font</label>
                          <div className="space-y-2">
                             {["Google Sans", "Outfit", "Inter", "JetBrains Mono"].map(font => (
                               <button 
                                 key={font} 
                                 onClick={() => setFontFamily(font)}
                                 className={cn(
                                   "w-full text-left p-4 rounded-2xl border transition-all",
                                   fontFamily === font ? "border-md-primary bg-md-primary-container/20 font-bold" : "border-md-outline/10 hover:bg-md-surface-variant"
                                 )}
                                 style={{ fontFamily: font }}
                               >
                                  {font}
                               </button>
                             ))}
                          </div>
                       </div>
                       <div className="bg-md-surface p-6 rounded-3xl border border-md-outline/10">
                          <div className="text-xs font-bold uppercase mb-4 text-md-outline">Live Preview</div>
                          <div className="space-y-3" style={{ fontFamily: fontFamily }}>
                             <div className="h-4 w-3/4 bg-md-primary/20 rounded" />
                             <div className="h-4 w-1/2 bg-md-secondary/20 rounded" />
                             <p className="text-sm leading-relaxed">
                                The quick brown fox jumps over the lazy dog. 
                                <strong> marks [3]</strong>
                             </p>
                          </div>
                       </div>
                    </div>
                 </div>
              </div>
            )}

            {step === 6 && (
              <div className="space-y-8 text-md-on-surface">
                <div className="bg-white p-8 rounded-[32px] md-shadow-1">
                  <h3 className="text-xl font-bold mb-6 flex items-center gap-2"><Sliders className="text-md-primary" /> Difficulty Balancer</h3>
                  
                  <div className="space-y-10">
                    <div>
                       <div className="flex justify-between items-end mb-4">
                          <label className="text-xs font-black uppercase tracking-widest text-md-outline">Strategy</label>
                          <div className="flex bg-md-surface-variant p-1 rounded-xl">
                             {["Easy", "Medium", "Hard", "Mixed"].map(d => (
                               <button 
                                 key={d} 
                                 onClick={() => setDifficulty(d)}
                                 className={cn("px-4 py-1 text-xs font-bold rounded-lg transition-all", difficulty === d ? "bg-white text-md-primary shadow-sm" : "text-md-on-surface-variant opacity-60")}
                               >
                                  {d}
                               </button>
                             ))}
                          </div>
                       </div>

                       {difficulty === "Mixed" && (
                         <div className="space-y-8 pt-4">
                            {(Object.keys(diffDist) as (keyof DifficultyDist)[]).map(k => (
                              <div key={k} className="space-y-4">
                                 <div className="flex justify-between text-xs font-bold">
                                    <span className="capitalize">{k} Questions</span>
                                    <span className="text-md-primary">{diffDist[k]}%</span>
                                 </div>
                                 <input 
                                   type="range" 
                                   min="0" 
                                   max="100" 
                                   value={diffDist[k]}
                                   onChange={(e) => handleDistChange(k, parseInt(e.target.value))}
                                   className="w-full h-2 bg-md-surface-variant rounded-full appearance-none cursor-pointer accent-md-primary"
                                 />
                              </div>
                            ))}
                         </div>
                       )}
                    </div>

                    <div className="pt-6 border-t border-md-outline/10">
                      <label className="block text-xs font-black uppercase tracking-widest text-md-outline mb-4">Session Mode</label>
                      <div className="flex gap-4">
                         <MD3Card 
                           variant={mode === "timed" ? "elevated" : "outlined"} 
                           className={cn("p-6 flex-1 flex flex-col items-center text-center", mode === "timed" ? "border-md-primary ring-1 ring-md-primary" : "")}
                           onClick={() => setMode("timed")}
                         >
                            <Timer size={32} className="mb-4 text-md-primary" />
                            <div className="font-bold">Full Exam</div>
                         </MD3Card>
                         <MD3Card 
                            variant={mode === "untimed" ? "elevated" : "outlined"} 
                            className={cn("p-6 flex-1 flex flex-col items-center text-center", mode === "untimed" ? "border-md-primary ring-1 ring-md-primary" : "")}
                            onClick={() => setMode("untimed")}
                         >
                            <Sparkles size={32} className="mb-4 text-md-secondary" />
                            <div className="font-bold">AI Coach</div>
                         </MD3Card>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation Buttons */}
      <div className="mt-12 flex justify-between items-center">
        <MD3Button variant="text" onClick={handleBack} disabled={step === 1}>
          <ChevronLeft className="mr-2" size={18} /> Back
        </MD3Button>
        <MD3Button 
          onClick={handleNext} 
          disabled={!isStepValid()}
          className={cn("min-w-[220px]", isStepValid() ? "bg-md-primary" : "bg-md-outline/10")}
        >
          {step === 6 ? "Assemble Final Paper" : "Continue"} <ChevronRight className="ml-2" size={18} />
        </MD3Button>
      </div>
    </div>
  );
};
