import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchInteractions } from './store/crmSlice';
import InteractionForm from './components/InteractionForm';
import ChatInterface from './components/ChatInterface';
import { Activity, Bell, Settings, User } from 'lucide-react';

function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchInteractions());
  }, [dispatch]);

  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-900 flex flex-col">
      {/* Top Navbar */}
      <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between sticky top-0 z-50 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-brand-600 rounded-xl flex items-center justify-center shadow-lg shadow-brand-100">
            <Activity className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-800">HCP CRM</h1>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Enterprise AI</p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-emerald-50 rounded-full border border-emerald-100">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
            <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">Systems Live</span>
          </div>
          <div className="flex items-center gap-4 text-slate-400">
            <Bell className="w-5 h-5 cursor-pointer hover:text-brand-600 transition-colors" />
            <Settings className="w-5 h-5 cursor-pointer hover:text-brand-600 transition-colors" />
            <div className="w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center text-slate-500 cursor-pointer hover:bg-brand-100 hover:text-brand-600 transition-all border border-slate-300">
              <User className="w-4 h-4" />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Layout */}
      <main className="flex-1 p-8 grid grid-cols-1 xl:grid-cols-12 gap-8 max-w-[1600px] mx-auto w-full">
        {/* Left Column: The Form */}
        <div className="xl:col-span-8 h-[calc(100vh-140px)] min-h-[700px]">
          <InteractionForm />
        </div>

        {/* Right Column: The AI Assistant */}
        <div className="xl:col-span-4 h-[calc(100vh-140px)] min-h-[700px]">
          <ChatInterface />
        </div>
      </main>

      {/* Global CSS for scrollbars */}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e2e8f0;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #cbd5e1;
        }
      `}</style>
    </div>
  );
}

export default App;
