
import React, { useState, useEffect, useCallback } from 'react';
import { Task, QuadrantType } from './types';
import { QUADRANTS } from './constants';
import QuadrantBox from './components/QuadrantBox';
import { analyzeTasks } from './services/geminiService';

const App: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<QuadrantType>('Q1');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [aiTip, setAiTip] = useState<string>('작업을 분석하는 중...');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Load from local storage
  useEffect(() => {
    const saved = localStorage.getItem('eisenhower-tasks');
    if (saved) {
      try {
        setTasks(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse tasks", e);
      }
    }
  }, []);

  // Save to local storage
  useEffect(() => {
    localStorage.setItem('eisenhower-tasks', JSON.stringify(tasks));
  }, [tasks]);

  // AI Analysis Trigger
  const runAiAnalysis = useCallback(async () => {
    if (tasks.length === 0) {
      setAiTip("할 일을 추가하여 AI 매니저의 도움을 받아보세요.");
      return;
    }
    setIsAnalyzing(true);
    const result = await analyzeTasks(tasks);
    setAiTip(result);
    setIsAnalyzing(false);
  }, [tasks]);

  useEffect(() => {
    const timer = setTimeout(() => {
      runAiAnalysis();
    }, 1500); // Debounce AI analysis
    return () => clearTimeout(timer);
  }, [runAiAnalysis]);

  const handleAddTaskClick = (q: QuadrantType) => {
    setModalType(q);
    setNewTaskTitle('');
    setIsModalOpen(true);
  };

  const saveTask = () => {
    if (!newTaskTitle.trim()) return;
    const newTask: Task = {
      id: crypto.randomUUID(),
      title: newTaskTitle.trim(),
      quadrant: modalType,
      completed: false,
      createdAt: Date.now(),
    };
    setTasks(prev => [...prev, newTask]);
    setIsModalOpen(false);
    setNewTaskTitle('');
  };

  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const SparkleIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={isAnalyzing ? 'animate-pulse' : ''}>
      <path d="M12 3c1.667 4.667 6 7 6 7s-4.333 2.333-6 7c-1.667-4.667-6-7-6-7s4.333-2.333 6-7Z"/><path d="m5 3 3 3"/><path d="m5 21 3-3"/><path d="m21 3-3 3"/><path d="m21 21-3-3"/>
    </svg>
  );

  return (
    <div className="flex flex-col h-screen bg-slate-50 overflow-hidden">
      {/* Header */}
      <header className="px-4 py-3 flex items-center justify-between bg-white border-b border-slate-200">
        <div>
          <h1 className="text-lg font-bold text-slate-900 tracking-tight">Eisenhower Matrix</h1>
          <div className="flex items-center gap-1 text-[10px] text-indigo-600 font-medium bg-indigo-50 px-2 py-0.5 rounded-full inline-block">
            <SparkleIcon />
            <span>AI Manager Active</span>
          </div>
        </div>
        <button 
          onClick={runAiAnalysis}
          className="text-slate-400 p-2 hover:bg-slate-100 rounded-full transition-colors"
          title="분석 새로고침"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M3 21v-5h5"/></svg>
        </button>
      </header>

      {/* AI Intelligence Banner */}
      <div className="px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-md">
        <div className="flex items-start gap-2">
          <div className="mt-1 flex-shrink-0 opacity-80"><SparkleIcon /></div>
          <p className="text-[11px] font-medium leading-relaxed italic">
            {aiTip}
          </p>
        </div>
      </div>

      {/* Matrix Grid */}
      <main className="flex-1 p-1 grid grid-cols-2 grid-rows-2 gap-0 overflow-hidden">
        {QUADRANTS.map(q => (
          <QuadrantBox
            key={q.id}
            config={q}
            tasks={tasks.filter(t => t.quadrant === q.id)}
            onAddTask={() => handleAddTaskClick(q.id)}
            onToggleTask={toggleTask}
            onDeleteTask={deleteTask}
          />
        ))}
      </main>

      {/* Footer / Status */}
      <footer className="px-4 py-2 text-[10px] text-slate-400 text-center border-t border-slate-200 bg-white">
        총 {tasks.length}개 작업 · {tasks.filter(t => t.completed).length}개 완료
      </footer>

      {/* Add Task Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-sm bg-white rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className={`h-1.5 w-full ${QUADRANTS.find(q => q.id === modalType)?.color}`} />
            <div className="p-5">
              <h3 className="text-sm font-bold text-slate-800 mb-4">
                [{QUADRANTS.find(q => q.id === modalType)?.title}] 새로운 할 일
              </h3>
              <input
                autoFocus
                type="text"
                placeholder="어떤 일을 해야 하나요?"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all mb-4"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && saveTask()}
              />
              <div className="flex gap-2">
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-2.5 bg-slate-100 text-slate-600 text-sm font-semibold rounded-xl active:bg-slate-200 transition-colors"
                >
                  취소
                </button>
                <button 
                  onClick={saveTask}
                  className="flex-1 px-4 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-xl active:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200"
                >
                  추가하기
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
