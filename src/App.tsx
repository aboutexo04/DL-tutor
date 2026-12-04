import React, { useState, useCallback } from 'react';
import { AlertCircle, X } from 'lucide-react';
import TopicSelector from './components/TopicSelector';
import ProblemView from './components/ProblemView';
import CodeEditor from './components/CodeEditor';
import { Topic, Difficulty, Problem, LoadingState } from './types';
import * as GeminiService from './services/geminiService';

const App: React.FC = () => {
  const [topic, setTopic] = useState<Topic>(Topic.BASICS);
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.JUNIOR);
  const [currentProblem, setCurrentProblem] = useState<Problem | null>(null);
  const [problemMeta, setProblemMeta] = useState<{ topic: Topic; difficulty: Difficulty } | null>(null);
  const [userCode, setUserCode] = useState<string>('');
  const [loadingState, setLoadingState] = useState<LoadingState>('idle');
  const [evaluation, setEvaluation] = useState<{ feedback: string; score: number; isCorrect: boolean } | null>(null);
  const [hintsRevealed, setHintsRevealed] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateProblem = async () => {
    const targetTopic = topic;
    const targetDifficulty = difficulty;
    setLoadingState('generating_problem');
    setError(null);
    setEvaluation(null);
    setHintsRevealed(0);
    
    try {
      const problem = await GeminiService.generateProblem(targetTopic, targetDifficulty);
      setCurrentProblem(problem);
      setProblemMeta({ topic: targetTopic, difficulty: targetDifficulty });
      setUserCode(problem.starterCode);
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : "문제 생성에 실패했습니다. 다시 시도해주세요.");
      console.error(err);
    } finally {
      setLoadingState('idle');
    }
  };

  const handleSubmit = async () => {
    if (!currentProblem || !userCode.trim()) return;
    
    setLoadingState('evaluating');
    setError(null);

    try {
      const result = await GeminiService.evaluateSubmission(currentProblem, userCode);
      setEvaluation(result);
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : "채점에 실패했습니다.");
      console.error(err);
    } finally {
      setLoadingState('idle');
    }
  };

  const handleRevealHint = useCallback(() => {
    if (currentProblem && hintsRevealed < currentProblem.hints.length) {
      setHintsRevealed(prev => prev + 1);
    }
  }, [currentProblem, hintsRevealed]);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-950 text-slate-200 font-sans">
      {/* Mobile Alert: This app is best viewed on desktop */}
      <div className="md:hidden fixed inset-0 z-50 bg-slate-900 flex items-center justify-center p-8 text-center">
         <p>최적의 코딩 경험을 위해 데스크탑이나 태블릿을 사용해주세요.</p>
      </div>

      {/* Sidebar */}
      <TopicSelector 
        selectedTopic={topic}
        selectedDifficulty={difficulty}
        onSelectTopic={setTopic}
        onSelectDifficulty={setDifficulty}
        onGenerate={handleGenerateProblem}
        disabled={loadingState !== 'idle'}
        isGenerating={loadingState === 'generating_problem'}
      />

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 flex flex-col md:flex-row h-full relative">
        {error && (
           <div
             role="alert"
             className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-md w-[calc(100%-2rem)] bg-red-600/95 backdrop-blur text-white px-4 py-3 rounded-lg shadow-xl border border-red-400/40 flex items-center gap-3 text-sm"
           >
             <AlertCircle size={18} className="shrink-0" />
             <span className="flex-1">{error}</span>
             <button
               onClick={() => setError(null)}
               aria-label="오류 닫기"
               className="p-1 rounded hover:bg-red-700/80 transition-colors shrink-0"
             >
               <X size={16} />
             </button>
           </div>
        )}

        {/* Left Panel: Problem Description & Feedback */}
        <div className="w-full md:w-1/2 min-w-0 h-1/2 md:h-full flex flex-col bg-slate-900 border-r border-slate-800">
          <ProblemView 
            problem={currentProblem}
            topic={problemMeta?.topic ?? null}
            difficulty={problemMeta?.difficulty ?? null}
            loadingState={loadingState}
            hintsRevealed={hintsRevealed}
            onRevealHint={handleRevealHint}
            evaluation={evaluation}
          />
        </div>

        {/* Right Panel: Code Editor */}
        <div className="w-full md:w-1/2 min-w-0 h-1/2 md:h-full">
          <CodeEditor 
            code={userCode}
            onChange={setUserCode}
            onSubmit={handleSubmit}
            isSubmitting={loadingState === 'evaluating'}
            disabled={!currentProblem || loadingState === 'generating_problem'}
          />
        </div>
      </main>
    </div>
  );
};

export default App;