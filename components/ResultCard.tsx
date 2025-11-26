import React from 'react';
import { TelegramResult } from '../types';
import { ExternalLink, Copy, Users, Megaphone, Bot } from 'lucide-react';

interface ResultCardProps {
  result: TelegramResult;
}

const ResultCard: React.FC<ResultCardProps> = ({ result }) => {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(result.link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleOpenLink = (e: React.MouseEvent) => {
    e.preventDefault();
    if (window.Telegram?.WebApp) {
      // Use native Telegram navigation method if inside the bot
      window.Telegram.WebApp.openTelegramLink(result.link);
    } else {
      window.open(result.link, '_blank');
    }
  };

  const getIcon = () => {
    switch (result.type) {
      case 'group': return <Users className="w-5 h-5 text-green-400" />;
      case 'bot': return <Bot className="w-5 h-5 text-purple-400" />;
      default: return <Megaphone className="w-5 h-5 text-blue-400" />;
    }
  };

  const getLabel = () => {
    switch (result.type) {
      case 'group': return 'مجموعة';
      case 'bot': return 'بوت';
      default: return 'قناة';
    }
  };

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 hover:border-blue-500/50 transition-all duration-300 shadow-lg group relative overflow-hidden">
      {/* Decorative gradient */}
      <div className="absolute top-0 right-0 w-20 h-20 bg-blue-500/10 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none"></div>

      <div className="flex items-start justify-between mb-3 relative z-10">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="p-2.5 bg-slate-900 rounded-lg border border-slate-700 shrink-0">
            {getIcon()}
          </div>
          <div className="min-w-0">
            <h3 className="font-bold text-base text-white leading-tight truncate">{result.name}</h3>
            <span className="text-[10px] font-medium text-slate-400 bg-slate-900/50 px-2 py-0.5 rounded-full mt-1 inline-block border border-slate-700/50">
              {getLabel()}
            </span>
          </div>
        </div>
      </div>
      
      <p className="text-slate-300 text-xs mb-4 leading-relaxed relative z-10 line-clamp-2 min-h-[32px]">
        {result.description}
      </p>

      <div className="flex gap-2 relative z-10">
        <button 
          onClick={handleOpenLink}
          className="flex-1 bg-blue-600 hover:bg-blue-500 text-white py-2 rounded-lg font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          فتح
        </button>
        <button 
          onClick={handleCopy}
          className="bg-slate-700 hover:bg-slate-600 text-slate-200 px-3 rounded-lg transition-colors border border-slate-600"
          title="نسخ الرابط"
        >
          {copied ? <span className="text-green-400 font-bold">✓</span> : <Copy className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
};

export default ResultCard;