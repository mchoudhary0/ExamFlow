import { useState, useEffect } from "react";
import Editor from "@monaco-editor/react";
import { Question } from "../types";
import { MD3Card } from "./ui/MD3Card";
import { MD3Button } from "./ui/MD3Button";
import { Play, FileCode, Terminal, Save, FolderOpen, AlertCircle } from "lucide-react";
import { cn } from "../lib/utils";

interface CodingEnvironmentProps {
  question: Question;
  code: string;
  onCodeChange: (code: string) => void;
  onRun: () => Promise<void>;
  output: string;
  isRunning: boolean;
}

export const CodingEnvironment = ({ 
  question, 
  code, 
  onCodeChange, 
  onRun, 
  output,
  isRunning 
}: CodingEnvironmentProps) => {
  const [activeFile, setActiveFile] = useState<string>("main.py");
  const [pyodideReady, setPyodideReady] = useState(false);

  useEffect(() => {
    // Check if pyodide is already on window
    const checkPyodide = () => {
      if ((window as any).loadPyodide) {
        setPyodideReady(true);
      } else {
        const script = document.createElement("script");
        script.id = "pyodide-loader";
        script.src = "https://cdn.jsdelivr.net/pyodide/v0.25.0/full/pyodide.js";
        script.onload = () => setPyodideReady(true);
        script.onerror = (e) => {
          console.error("Failed to load Pyodide script:", e);
          // Don't let the event bubble up as an generic error
          if (e instanceof Event) {
            e.stopPropagation();
          }
        };
        document.head.appendChild(script);
      }
    };
    checkPyodide();
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 h-[700px] rounded-[32px] overflow-hidden border border-md-outline/20 bg-md-surface-variant/10">
      {/* File Explorer Sidebar */}
      <div className="lg:col-span-2 bg-md-surface-variant/20 border-r border-md-outline/10 p-4">
        <div className="text-xs font-bold text-md-on-surface-variant uppercase mb-4 tracking-widest flex items-center gap-2">
          <FolderOpen size={14} /> Explorer
        </div>
        <div className="space-y-1">
          <button 
            onClick={() => setActiveFile("main.py")}
            className={cn(
              "w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2 transition-all",
              activeFile === "main.py" ? "bg-md-primary text-white" : "hover:bg-md-surface-variant/40"
            )}
          >
            <FileCode size={16} /> main.py
          </button>
          
          {question.dataFiles?.map(file => (
            <button 
              key={file.name}
              onClick={() => setActiveFile(file.name)}
              className={cn(
                "w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2 transition-all",
                activeFile === file.name ? "bg-md-primary text-white" : "hover:bg-md-surface-variant/40"
              )}
            >
              <FileCode size={16} className="text-md-secondary" /> {file.name}
            </button>
          ))}
        </div>

        <div className="mt-8">
           <div className="text-xs font-bold text-md-on-surface-variant uppercase mb-4 tracking-widest flex items-center gap-2">
            <AlertCircle size={14} /> Requirements
          </div>
          <div className="p-3 bg-white/50 rounded-xl text-[10px] leading-tight space-y-2">
             <div>• Python 3.11+</div>
             <div>• Standard Library only</div>
             <div>• I/O via input() and print()</div>
          </div>
        </div>
      </div>

      {/* Code Editor */}
      <div className="lg:col-span-6 flex flex-col bg-[#1e1e1e]">
        <div className="flex items-center justify-between px-4 py-2 bg-[#2d2d2d] border-b border-white/5">
          <span className="text-xs text-white/50 font-mono">{activeFile}</span>
          <div className="flex gap-2">
            <MD3Button 
              size="sm" 
              className="bg-green-600 hover:bg-green-700 h-8 px-4" 
              onClick={onRun}
              disabled={isRunning || !pyodideReady}
            >
              {isRunning ? "..." : <><Play size={14} className="mr-2" /> Run Code</>}
            </MD3Button>
          </div>
        </div>
        <div className="flex-1">
          <Editor
            height="100%"
            defaultLanguage="python"
            theme="vs-dark"
            value={activeFile === "main.py" ? code : question.dataFiles?.find(f => f.name === activeFile)?.content}
            onChange={(val) => activeFile === "main.py" && onCodeChange(val || "")}
            options={{
              fontSize: 14,
              minimap: { enabled: false },
              padding: { top: 20 },
              fontFamily: "JetBrains Mono, monospace"
            }}
          />
        </div>
      </div>

      {/* Terminal Output */}
      <div className="lg:col-span-4 flex flex-col bg-[#0d0d0d] border-l border-md-outline/10">
        <div className="px-4 py-2 bg-[#1a1a1a] text-xs text-white/50 font-mono flex items-center gap-2 border-b border-white/5">
          <Terminal size={14} /> Console Output
        </div>
        <div className="flex-1 p-4 font-mono text-sm text-green-400 overflow-y-auto whitespace-pre-wrap selection:bg-green-400/20">
          {output || "> Ready to execute..."}
          {isRunning && <span className="animate-pulse ml-1 italic opacity-50 block">Executing Python...</span>}
        </div>
        <div className="p-4 bg-[#1a1a1a] border-t border-white/5">
           <div className="text-[10px] text-white/30 uppercase tracking-widest mb-2">Runtime Status</div>
           <div className="flex items-center gap-2">
              <div className={cn("w-2 h-2 rounded-full", pyodideReady ? "bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]" : "bg-red-500 animate-pulse")} />
              <span className="text-xs text-white/60">{pyodideReady ? "Pyodide v0.25 Ready" : "Initializing Engine..."}</span>
           </div>
        </div>
      </div>
    </div>
  );
};
