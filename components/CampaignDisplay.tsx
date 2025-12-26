
import React from 'react';
import { Campaign, CampaignContent } from '../types';
import { Mail, Copy, Check } from 'lucide-react';
import { Button } from './Button';

interface CampaignDisplayProps {
  campaign: Campaign;
}

export const CampaignDisplay: React.FC<CampaignDisplayProps> = ({ campaign }) => {
  const [copied, setCopied] = React.useState<string | null>(null);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Subject Lines */}
      <section>
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Mail size={20} className="text-indigo-600" />
          Generated Subject Lines
        </h3>
        <div className="grid gap-3">
          {campaign.content.subjectLines.map((line, idx) => (
            <div key={idx} className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-xl hover:border-indigo-300 transition-colors group">
              <p className="text-gray-700 font-medium">{line}</p>
              <Button 
                variant="ghost" 
                className="opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => handleCopy(line, `subject-${idx}`)}
              >
                {copied === `subject-${idx}` ? <Check size={16} className="text-green-600" /> : <Copy size={16} />}
              </Button>
            </div>
          ))}
        </div>
      </section>

      {/* Email Body Preview */}
      <section>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Email Preview</h3>
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="p-4 border-b border-gray-100 bg-gray-50 flex items-center gap-2">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-400"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
              <div className="w-3 h-3 rounded-full bg-green-400"></div>
            </div>
            <div className="ml-4 text-xs text-gray-500 font-mono flex-1">
              New Message • {campaign.content.subjectLines[0]}
            </div>
          </div>
          
          <div className="p-8">
            {campaign.imageUrl && (
              <img 
                src={campaign.imageUrl} 
                alt="Campaign Visual" 
                className="w-full h-auto rounded-xl mb-8 object-cover shadow-lg border border-gray-100"
              />
            )}
            
            <div className="prose prose-indigo max-w-none text-gray-800 whitespace-pre-wrap">
              {campaign.content.body}
            </div>

            <div className="mt-10 flex justify-center">
              <Button size="lg" className="px-10 py-4 text-lg">
                {campaign.content.ctaText}
              </Button>
            </div>
            
            <div className="mt-12 pt-8 border-t border-gray-100 text-center text-xs text-gray-400">
              © {new Date().getFullYear()} Your Company • Unsubscribe
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
