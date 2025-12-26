
import React, { useState } from 'react';
import { GeminiService } from '../services/geminiService';
import { Campaign, ImageSize, AspectRatio } from '../types';
import { Button } from './Button';
import { Sparkles, Image as ImageIcon, Layout, Settings2 } from 'lucide-react';

interface CampaignGeneratorProps {
  onCampaignGenerated: (campaign: Campaign) => void;
  checkApiKey: () => Promise<boolean>;
}

export const CampaignGenerator: React.FC<CampaignGeneratorProps> = ({ onCampaignGenerated, checkApiKey }) => {
  const [prompt, setPrompt] = useState('');
  const [tone, setTone] = useState('Professional');
  const [imageSize, setImageSize] = useState<ImageSize>(ImageSize.ONE_K);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(AspectRatio.LANDSCAPE_16_9);
  const [generateImage, setGenerateImage] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    
    setIsGenerating(true);
    setError(null);

    try {
      // Step 1: Handle API Key if needed for image gen
      if (generateImage) {
        const hasKey = await checkApiKey();
        if (!hasKey) {
          setIsGenerating(false);
          return;
        }
      }

      // Step 2: Generate Content
      const content = await GeminiService.generateCampaignText(prompt, tone);
      
      let imageUrl: string | undefined;
      if (generateImage) {
        imageUrl = await GeminiService.generateCampaignImage(prompt, imageSize, aspectRatio);
      }

      const newCampaign: Campaign = {
        id: Math.random().toString(36).substr(2, 9),
        name: prompt.split(' ').slice(0, 3).join(' '),
        content,
        imageUrl,
        createdAt: Date.now()
      };

      onCampaignGenerated(newCampaign);
    } catch (err: any) {
      console.error(err);
      if (err.message?.includes("Requested entity was not found")) {
        setError("API Key verification failed. Please try selecting your key again.");
      } else {
        setError("Something went base while generating your campaign. Please try again.");
      }
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-3xl p-6 sm:p-8 shadow-sm">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-indigo-100 text-indigo-600 rounded-2xl">
          <Sparkles size={24} />
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-900">New Campaign</h2>
          <p className="text-gray-500 text-sm">Design a complete email marketing flow in seconds.</p>
        </div>
      </div>

      <div className="space-y-6">
        {/* Main Prompt */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Campaign Goal or Theme</label>
          <textarea 
            className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-4 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all min-h-[120px]"
            placeholder="e.g., A summer clearance sale for eco-friendly sneakers..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Tone Selector */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
              <Settings2 size={16} /> Tone of Voice
            </label>
            <select 
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-gray-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option>Professional</option>
              <option>Witty & Casual</option>
              <option>Urgent & Direct</option>
              <option>Luxury & Elegant</option>
              <option>Warm & Friendly</option>
            </select>
          </div>

          {/* Image Config Toggle */}
          <div className="flex flex-col justify-end">
            <label className="flex items-center gap-3 cursor-pointer p-2 bg-gray-50 border border-gray-200 rounded-xl hover:bg-gray-100 transition-colors">
              <input 
                type="checkbox" 
                checked={generateImage} 
                onChange={(e) => setGenerateImage(e.target.checked)}
                className="w-5 h-5 text-indigo-600 rounded focus:ring-indigo-500"
              />
              <span className="text-sm font-medium text-gray-700 flex items-center gap-2">
                <ImageIcon size={16} /> Include AI-Generated Visual
              </span>
            </label>
          </div>
        </div>

        {generateImage && (
          <div className="p-5 bg-indigo-50 border border-indigo-100 rounded-2xl space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
            <h4 className="text-indigo-900 text-xs font-bold uppercase tracking-wider flex items-center gap-2">
              <Layout size={14} /> Nano Banana Pro Settings
            </h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-indigo-700 mb-1.5">Image Size</label>
                <div className="flex gap-2">
                  {[ImageSize.ONE_K, ImageSize.TWO_K, ImageSize.FOUR_K].map((size) => (
                    <button
                      key={size}
                      onClick={() => setImageSize(size)}
                      className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold border-2 transition-all ${
                        imageSize === size 
                          ? 'bg-indigo-600 border-indigo-600 text-white' 
                          : 'bg-white border-indigo-200 text-indigo-600 hover:border-indigo-400'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-indigo-700 mb-1.5">Aspect Ratio</label>
                <select
                  value={aspectRatio}
                  onChange={(e) => setAspectRatio(e.target.value as AspectRatio)}
                  className="w-full bg-white border border-indigo-200 rounded-lg px-3 py-1.5 text-xs text-indigo-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  <option value={AspectRatio.SQUARE}>1:1 (Square)</option>
                  <option value={AspectRatio.LANDSCAPE_16_9}>16:9 (Landscape)</option>
                  <option value={AspectRatio.PORTRAIT_9_16}>9:16 (Portrait)</option>
                  <option value={AspectRatio.LANDSCAPE_4_3}>4:3 (Desktop)</option>
                  <option value={AspectRatio.PORTRAIT_3_4}>3:4 (Mobile)</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm flex items-center gap-2">
            <span className="font-bold">Error:</span> {error}
          </div>
        )}

        <Button 
          onClick={handleGenerate} 
          isLoading={isGenerating} 
          className="w-full py-4 text-lg rounded-2xl"
          disabled={!prompt.trim() || isGenerating}
        >
          {isGenerating ? 'Generating Campaign...' : 'Generate Campaign'}
        </Button>
      </div>
    </div>
  );
};
