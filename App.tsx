
import React, { useState, useCallback } from 'react';
import { CampaignGenerator } from './components/CampaignGenerator';
import { CampaignDisplay } from './components/CampaignDisplay';
import { ChatBot } from './components/ChatBot';
import { Campaign } from './types';
import { PlusCircle, History, Layout, Mail, ChevronLeft, AlertCircle } from 'lucide-react';
import { Button } from './components/Button';

// Proper global declaration for window.aistudio to align with the environment's internal typings
declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }

  interface Window {
    readonly aistudio: AIStudio;
  }
}

const App: React.FC = () => {
  const [activeCampaign, setActiveCampaign] = useState<Campaign | null>(null);
  const [history, setHistory] = useState<Campaign[]>([]);
  const [view, setView] = useState<'create' | 'view' | 'history'>('create');

  const checkApiKey = async () => {
    try {
      if (typeof window.aistudio === 'undefined') {
        console.warn("AI Studio SDK not available in this environment.");
        return true; 
      }
      const hasKey = await window.aistudio.hasSelectedApiKey();
      if (!hasKey) {
        await window.aistudio.openSelectKey();
        // Assume key selection was successful after triggering the dialog to avoid race conditions
        return true;
      }
      return true;
    } catch (e) {
      console.error("API key selection failed", e);
      return false;
    }
  };

  const handleCampaignGenerated = useCallback((campaign: Campaign) => {
    setActiveCampaign(campaign);
    setHistory(prev => [campaign, ...prev]);
    setView('view');
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navigation Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setView('create')}>
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg">
              <Mail size={24} />
            </div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent hidden sm:block">
              CampaignFlow
            </h1>
          </div>
          
          <nav className="flex items-center gap-2">
            <Button 
              variant={view === 'create' ? 'primary' : 'ghost'} 
              size="sm" 
              onClick={() => setView('create')}
            >
              <PlusCircle size={18} /> <span className="hidden sm:inline">New</span>
            </Button>
            <Button 
              variant={view === 'history' ? 'primary' : 'ghost'} 
              size="sm" 
              onClick={() => setView('history')}
            >
              <History size={18} /> <span className="hidden sm:inline">History</span>
            </Button>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-12 pb-24">
        {view === 'create' && (
          <div className="space-y-12">
            <div className="text-center">
              <h2 className="text-4xl font-extrabold text-gray-900 mb-4">What are we marketing today?</h2>
              <p className="text-xl text-gray-500 max-w-lg mx-auto">
                Turn your ideas into professional email campaigns with high-impact copy and stunning visuals.
              </p>
            </div>
            <CampaignGenerator 
              onCampaignGenerated={handleCampaignGenerated} 
              checkApiKey={checkApiKey} 
            />
          </div>
        )}

        {view === 'view' && activeCampaign && (
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <button 
                onClick={() => setView('create')}
                className="flex items-center gap-2 text-indigo-600 font-semibold hover:underline"
              >
                <ChevronLeft size={20} /> Back to Editor
              </button>
              <div className="text-sm text-gray-400">
                Generated {new Date(activeCampaign.createdAt).toLocaleTimeString()}
              </div>
            </div>
            <CampaignDisplay campaign={activeCampaign} />
          </div>
        )}

        {view === 'history' && (
          <div className="space-y-8">
            <h2 className="text-2xl font-bold text-gray-900">Your Campaigns</h2>
            {history.length === 0 ? (
              <div className="text-center py-20 bg-gray-50 border-2 border-dashed border-gray-200 rounded-3xl">
                <AlertCircle size={48} className="mx-auto text-gray-300 mb-4" />
                <p className="text-gray-500 font-medium">No campaigns generated yet.</p>
                <Button variant="outline" className="mt-4" onClick={() => setView('create')}>
                  Start your first campaign
                </Button>
              </div>
            ) : (
              <div className="grid gap-4">
                {history.map(campaign => (
                  <div 
                    key={campaign.id} 
                    onClick={() => { setActiveCampaign(campaign); setView('view'); }}
                    className="p-5 bg-white border border-gray-200 rounded-2xl hover:border-indigo-500 hover:shadow-md transition-all cursor-pointer flex items-center justify-between"
                  >
                    <div className="flex items-center gap-4">
                      {campaign.imageUrl ? (
                        <img src={campaign.imageUrl} className="w-12 h-12 rounded-lg object-cover" alt="" />
                      ) : (
                        <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400">
                          <Layout size={20} />
                        </div>
                      )}
                      <div>
                        <h4 className="font-bold text-gray-900">{campaign.name}</h4>
                        <p className="text-xs text-gray-400">{new Date(campaign.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <ChevronLeft size={20} className="text-gray-300 rotate-180" />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      <ChatBot />

      <footer className="bg-white border-t border-gray-200 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-sm text-gray-500">
            Powered by Gemini Pro & Nano Banana Pro. Design your future with CampaignFlow AI.
          </p>
          <p className="text-xs text-gray-400 mt-2">
            For 2K/4K image generation, a paid GCP project with billing enabled is required.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
