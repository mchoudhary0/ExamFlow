import { useState, useEffect, useRef } from "react";
import { motion } from "motion/react";
import { Paper, Question, UserResponse } from "../types";
import { MD3Card } from "./ui/MD3Card";
import { MD3Button } from "./ui/MD3Button";
import { CodingEnvironment } from "./CodingEnvironment";
import { downloadPaperAsPDF } from "../services/pdfService";
import { gradeAnswer } from "../services/geminiService";
import { Timer, FileText, CheckCircle2, Download, Printer, BrainCircuit, ChevronRight, ChevronLeft, Code2 } from "lucide-react";
import ReactMarkdown from "react-markdown";
import ReactConfetti from "react-confetti";
import { cn } from "../lib/utils";

interface EnvironmentProps {
  paper: Paper;
  mode: "timed" | "untimed";
  fontFamily?: string;
  onFinish: () => void;
}

export const PaperEnvironment = ({ paper, mode, onFinish, fontFamily = "Google Sans" }: EnvironmentProps) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [grades, setGrades] = useState<Record<string, { score: number; feedback: string }>>({});
  const [isGrading, setIsGrading] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(paper.durationMinutes * 60);
  const [showSummary, setShowSummary] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  
  // Coding specific state
  const [codingOutput, setCodingOutput] = useState<Record<string, string>>({});
  const [isExecuting, setIsExecuting] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initialise answers with starter code for coding questions
    const initialAnswers: Record<string, string> = { ...answers };
    paper.questions.forEach(q => {
      if (q.type === "coding" && !initialAnswers[q.id]) {
        initialAnswers[q.id] = q.starterCode || "# Write your Python code here\n";
      }
    });
    setAnswers(initialAnswers);
  }, [paper]);

  useEffect(() => {
    if (mode === "timed" && !isFinished) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            handleFinishPaper();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [mode, isFinished]);

  const handleRunPython = async (question: Question) => {
    const code = answers[question.id];
    if (!code) return;
    
    setIsExecuting(true);
    setCodingOutput(prev => ({ ...prev, [question.id]: "> Starting execution...\n" }));

    try {
      const pyodide = (window as any).pyodide || await (window as any).loadPyodide();
      (window as any).pyodide = pyodide;
      
      // Setup data files in pyodide filesystem
      question.dataFiles?.forEach(file => {
        pyodide.FS.writeFile(file.name, file.content);
      });

      // Capture stdout
      pyodide.setStdout({
        batched: (text: string) => {
          setCodingOutput(prev => ({ ...prev, [question.id]: (prev[question.id] || "") + text + "\n" }));
        }
      });

      await pyodide.runPythonAsync(code);
    } catch (err: any) {
      setCodingOutput(prev => ({ ...prev, [question.id]: (prev[question.id] || "") + "\nError: " + err.message }));
    } finally {
      setIsExecuting(false);
    }
  };

  const handleAnswerChange = (qId: string, val: string) => {
    setAnswers(prev => ({ ...prev, [qId]: val }));
  };

  const handleGradeQuestion = async (question: Question) => {
    if (!answers[question.id]) return;
    setIsGrading(question.id);
    try {
      const result = await gradeAnswer(question, answers[question.id]);
      setGrades(prev => ({ ...prev, [question.id]: result }));
    } catch (error) {
      console.error(error);
    } finally {
      setIsGrading(null);
    }
  };

  const handleFinishPaper = () => {
    setIsFinished(true);
    setShowSummary(true);
  };

  const currentQuestion = paper.questions[currentQuestionIndex];
  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h > 0 ? h + ':' : ''}${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (showSummary) {
    const totalScore = Object.values(grades).reduce((acc, curr) => acc + curr.score, 0);
    return (
      <div className="max-w-4xl mx-auto py-12 px-4 text-center">
        <ReactConfetti recycle={false} numberOfPieces={500} />
        <MD3Card variant="elevated" className="p-12">
          <CheckCircle2 size={80} className="mx-auto text-green-500 mb-6" />
          <h2 className="text-3xl font-bold mb-2">Practice Complete!</h2>
          <p className="text-md-on-surface-variant mb-8">You've successfully completed the {paper.board} {paper.subject} paper.</p>
          
          <div className="bg-md-primary-container p-6 rounded-[24px] mb-8">
            <div className="text-sm text-md-on-primary-container font-medium uppercase tracking-wider">Estimated Score</div>
            <div className="text-5xl font-bold text-md-primary">{totalScore} / {paper.totalMarks}</div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 mb-8">
             <MD3Button 
               className="flex-1" 
               onClick={() => downloadPaperAsPDF(paper, false, fontFamily)}
             >
                <Download className="mr-2" /> Download Paper
             </MD3Button>
             <MD3Button 
               variant="tonal"
               className="flex-1" 
               onClick={() => downloadPaperAsPDF(paper, true, fontFamily)}
             >
                <Printer className="mr-2" /> Mark Scheme
             </MD3Button>
          </div>

          <div className="space-y-4">
             <MD3Button variant="outline" className="w-full" onClick={() => setShowSummary(false)}>Review Answers</MD3Button>
             <MD3Button variant="text" className="w-full" onClick={onFinish}>Return to Dashboard</MD3Button>
          </div>
        </MD3Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-md-surface pb-24" ref={containerRef} style={{ fontFamily }}>
      {/* Top Bar */}
      <div className="sticky top-0 z-30 bg-white/90 backdrop-blur-xl border-b border-md-outline/10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="p-3 bg-md-primary text-white rounded-2xl md-shadow-1">
              {paper.paperType === "Practical" ? <Code2 size={24} /> : <FileText size={24} />}
            </div>
            <div>
              <h1 className="font-black text-xl tracking-tighter leading-none">{paper.title}</h1>
              <div className="flex items-center gap-2 mt-1">
                 <span className="text-[10px] font-black uppercase tracking-widest text-md-primary bg-md-primary-container px-2 py-0.5 rounded-md">{paper.board}</span>
                 <span className="text-[10px] font-black uppercase tracking-widest text-md-on-surface-variant opacity-60">{paper.level} • {paper.subject}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-8">
            <div className="hidden md:block text-right">
               <div className="text-[10px] font-black uppercase tracking-widest text-md-outline mb-1">Paper Progress</div>
               <div className="flex items-center gap-3">
                  <div className="w-32 h-2 bg-md-surface-variant rounded-full overflow-hidden">
                     <motion.div 
                       initial={{ width: 0 }}
                       animate={{ width: `${((currentQuestionIndex + 1) / paper.questions.length) * 100}%` }}
                       className="h-full bg-md-primary"
                     />
                  </div>
                  <span className="text-xs font-bold font-mono">{currentQuestionIndex + 1}/{paper.questions.length}</span>
               </div>
            </div>

            <div className={cn(
              "flex items-center font-mono font-black text-2xl px-6 py-3 rounded-2xl transition-colors",
              timeLeft < 300 ? "bg-red-500 text-white animate-pulse" : "bg-md-primary-container text-md-primary"
            )}>
              <Timer className="mr-3" size={24} />
              {formatTime(timeLeft)}
            </div>
          </div>
        </div>
      </div>

      <div className={cn("max-w-7xl mx-auto mt-8 px-4 grid grid-cols-1 gap-8", paper.paperType !== "Practical" && "lg:grid-cols-12")}>
        {/* Sidebar Nav - for Theory/Multi-question */}
        {paper.paperType !== "Practical" && (
          <div className="lg:col-span-3 space-y-2 hidden lg:block">
            <h3 className="text-sm font-bold text-md-on-surface-variant uppercase px-4 mb-4 tracking-tighter">Questions</h3>
            {paper.questions.map((q, idx) => (
              <button
                key={q.id}
                onClick={() => setCurrentQuestionIndex(idx)}
                className={`w-full text-left p-3 rounded-xl text-sm font-medium transition-all flex items-center justify-between ${
                  currentQuestionIndex === idx 
                  ? "bg-md-primary text-white" 
                  : answers[q.id] ? "bg-md-secondary-container text-md-on-secondary-container" : "hover:bg-md-surface-variant"
                }`}
              >
                <span>Q{idx + 1}</span>
                {grades[q.id] && <CheckCircle2 size={14} />}
              </button>
            ))}
            <div className="pt-8">
              <MD3Button variant="primary" className="w-full" onClick={handleFinishPaper}>
                  Submit Paper
              </MD3Button>
            </div>
          </div>
        )}

        {/* Question Area */}
        <div className={cn(paper.paperType === "Practical" ? "w-full" : "lg:col-span-9", "space-y-6")}>
          {currentQuestion.type === "coding" ? (
            <div className="space-y-6">
               <MD3Card className="p-8">
                 <div className="flex justify-between items-start mb-4">
                    <h2 className="text-2xl font-bold flex items-center gap-2">
                       <Code2 className="text-md-primary" /> Question {currentQuestionIndex + 1}
                    </h2>
                    <span className="text-md-on-surface-variant font-medium">({currentQuestion.marks} Marks)</span>
                 </div>
                 <div className="prose prose-lg max-w-none mb-4">
                    <ReactMarkdown>{currentQuestion.text}</ReactMarkdown>
                 </div>
               </MD3Card>

               <CodingEnvironment 
                 question={currentQuestion}
                 code={answers[currentQuestion.id] || ""}
                 onCodeChange={(code) => handleAnswerChange(currentQuestion.id, code)}
                 onRun={() => handleRunPython(currentQuestion)}
                 output={codingOutput[currentQuestion.id] || ""}
                 isRunning={isExecuting}
               />
               
               <div className="flex justify-between mt-8">
                  <MD3Button 
                    variant="tonal" 
                    onClick={() => setCurrentQuestionIndex(Math.max(0, currentQuestionIndex - 1))}
                    disabled={currentQuestionIndex === 0}
                  >
                    Previous
                  </MD3Button>
                  <div className="flex gap-4">
                    {mode === "untimed" && (
                      <MD3Button onClick={() => handleGradeQuestion(currentQuestion)} disabled={!!isGrading}>
                        AI Marking
                      </MD3Button>
                    )}
                    <MD3Button 
                      onClick={() => {
                        if (currentQuestionIndex === paper.questions.length - 1) handleFinishPaper();
                        else setCurrentQuestionIndex(currentQuestionIndex + 1);
                      }}
                    >
                      {currentQuestionIndex === paper.questions.length - 1 ? "Finish Paper" : "Next Question"}
                    </MD3Button>
                  </div>
               </div>
            </div>
          ) : (
            <MD3Card variant="elevated" className="p-8 min-h-[500px] flex flex-col">
              <div className="flex justify-between items-start mb-6">
                <span className="bg-md-secondary-container text-md-on-secondary-container px-3 py-1 rounded-full text-xs font-bold">
                  Question {currentQuestionIndex + 1} of {paper.questions.length}
                </span>
                <span className="text-md-on-surface-variant font-medium">({currentQuestion.marks} Marks)</span>
              </div>

              <div className="prose prose-md max-w-none mb-8 text-xl font-medium leading-relaxed">
                 <ReactMarkdown>{currentQuestion.text}</ReactMarkdown>
              </div>

              <textarea
                value={answers[currentQuestion.id] || ""}
                onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value)}
                placeholder="Type your answer here..."
                className="flex-1 w-full bg-md-surface-variant/30 rounded-2xl p-6 focus:ring-2 focus:ring-md-primary outline-none transition-all resize-none border border-md-outline/10 text-lg scrollbar-hide"
              />

              <div className="mt-8 flex justify-between items-center">
                <MD3Button 
                  variant="tonal" 
                  onClick={() => setCurrentQuestionIndex(Math.max(0, currentQuestionIndex - 1))}
                  disabled={currentQuestionIndex === 0}
                >
                  <ChevronLeft className="mr-2" /> Previous
                </MD3Button>

                {mode === "untimed" && (
                  <MD3Button 
                    className={grades[currentQuestion.id] ? "bg-green-600" : ""}
                    onClick={() => handleGradeQuestion(currentQuestion)}
                    disabled={!!isGrading || !answers[currentQuestion.id]}
                  >
                    {isGrading === currentQuestion.id ? (
                      <div className="flex items-center"> Marking...</div>
                    ) : grades[currentQuestion.id] ? (
                      <><CheckCircle2 className="mr-2" /> Marked</>
                    ) : (
                      <><BrainCircuit className="mr-2" /> AI Marking</>
                    )}
                  </MD3Button>
                )}

                <MD3Button 
                  variant="primary" 
                  onClick={() => setCurrentQuestionIndex(Math.min(paper.questions.length - 1, currentQuestionIndex + 1))}
                  disabled={currentQuestionIndex === paper.questions.length - 1}
                >
                  Next <ChevronRight className="ml-2" />
                </MD3Button>
              </div>
            </MD3Card>
          )}

          {/* AI Feedback View */}
          {grades[currentQuestion.id] && (
            <motion.div 
               initial={{ opacity: 0, y: 20 }}
               animate={{ opacity: 1, y: 0 }}
            >
              <MD3Card variant="filled" className="bg-green-50 border border-green-100 p-8">
                <div className="flex items-center gap-4 mb-4">
                   <div className="bg-green-600 text-white p-2 rounded-lg">
                      <BrainCircuit size={24} />
                   </div>
                   <h3 className="font-bold text-green-900 text-xl">AI Examiner Feedback</h3>
                   <div className="ml-auto text-2xl font-black text-green-700">
                     {grades[currentQuestion.id].score} / {currentQuestion.marks}
                   </div>
                </div>
                <div className="text-green-800 leading-relaxed text-lg italic">
                   "{grades[currentQuestion.id].feedback}"
                </div>
                <div className="mt-6 pt-6 border-t border-green-200">
                   <h4 className="font-bold mb-2 text-green-900 uppercase text-xs tracking-widest">Official Mark Scheme Guidance:</h4>
                   <div className="text-sm text-green-700 opacity-80 whitespace-pre-wrap">
                      {currentQuestion.markScheme}
                   </div>
                </div>
              </MD3Card>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};
