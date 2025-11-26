import React, { useState, useEffect } from 'react';
import { searchTelegram } from './services/geminiService';
import { SearchState } from './types';
import SearchBar from './components/SearchBar';
import ResultCard from './components/ResultCard';
import { Send, Zap, Shield, SearchX, Globe, Link as LinkIcon, Copy, Check, AlertTriangle, KeyRound } from 'lucide-react';

const App: React.FC = () => {
  const [state, setState] = useState<SearchState>({
    isLoading: false,
    results: [],
    sources: [],
    error: null,
    rawError: null,
    hasSearched: false,
  });

  const [isTelegram, setIsTelegram] = useState(false);
  const [currentUrl, setCurrentUrl] = useState('');
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);

  useEffect(() => {
    // 1. Global Error Handler for Mobile Debugging
    const errorHandler = (event: ErrorEvent) => {
      setGlobalError(`Global Error: ${event.message}`);
    };
    window.addEventListener('error', errorHandler);

    // 2. Initialize Telegram Web App
    if (window.Telegram?.WebApp) {
      window.Telegram.WebApp.ready();
      window.Telegram.WebApp.expand(); // Force full screen height
      if (window.Telegram.WebApp.initData) {
        setIsTelegram(true);
      }
      
      // Fix background color to match Telegram theme
      if (window.Telegram.WebApp.themeParams.bg_color) {
        document.body.style.backgroundColor = window.Telegram.WebApp.themeParams.bg_color;
      }
    }
    
    // 3. Set current URL for user copy
    if (typeof window !== 'undefined') {
      setCurrentUrl(window.location.href);
    }

    return () => window.removeEventListener('error', errorHandler);
  }, []);

  const handleSearch = async (query: string) => {
    setState(prev => ({ 
      ...prev, 
      isLoading: true, 
      error: null, 
      rawError: null,
      hasSearched: true, 
      results: [],
      sources: []
    }));
    
    try {
      const { results, sources } = await searchTelegram(query);
      setState(prev => ({
        ...prev,
        isLoading: false,
        results: results,
        sources: sources
      }));
    } catch (error: any) {
      let errorMessage = error.message;
      
      // Provide user-friendly error messages for known issues
      if (errorMessage === "API_KEY_MISSING") {
        errorMessage = "مفتاح API غير موجود";
      } else if (errorMessage === "WRONG_KEY_TYPE_TELEGRAM") {
        errorMessage = "خطأ: لقد وضعت توكن تيليجرام بدلاً من مفتاح Gemini!";
      } else {
        errorMessage = "حدث خطأ غير متوقع في الاتصال.";
      }

      setState(prev => ({
        ...prev,
        isLoading: false,
        error: errorMessage,
        rawError: error.message // Keep raw error for conditional rendering below
      }));
    }
  };

  const copyUrlToClipboard = () => {
    navigator.clipboard.writeText(currentUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  // Render Global Error Overlay if something crashed the script
  if (globalError) {
    return (
      <div className="fixed inset-0 z-50 bg-red-900/90 text-white p-8 flex flex-col items-center justify-center text-center">
        <AlertTriangle className="w-16 h-16 mb-4 text-yellow-400" />
        <h2 className="text-2xl font-bold mb-2">System Error</h2>
        <p className="font-mono bg-black/50 p-4 rounded text-left overflow-auto max-w-full text-xs">
          {globalError}
        </p>
        <button 
          onClick={() => window.location.reload()}
          className="mt-6 bg-white text-red-900 px-6 py-2 rounded font-bold"
        >
          إعادة تحميل
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 selection:bg-blue-500/30 flex flex-col">
      {/* Background Effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl -translate-y-1/2"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-cyan-600/10 rounded-full blur-3xl translate-y-1/2"></div>
      </div>

      <main className={`container mx-auto px-4 ${isTelegram ? 'py-4' : 'py-8'} relative flex-grow`}>
        {/* Header Section */}
        <div className={`text-center ${isTelegram ? 'mb-6 pt-2' : 'mb-12 pt-10'}`}>
          {!isTelegram && (
            <div className="inline-flex items-center justify-center p-4 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-2xl shadow-xl shadow-blue-500/20 mb-6 transform rotate-3 hover:rotate-0 transition-transform duration-300">
              <Send className="w-10 h-10 text-white fill-current" />
            </div>
          )}
          <h1 className={`${isTelegram ? 'text-2xl' : 'text-4xl md:text-5xl'} font-bold text-white mb-2 tracking-tight`}>
            محرك بحث <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">تيليجرام</span> الذكي
          </h1>
          {!isTelegram && (
            <p className="text-slate-400 text-lg max-w-xl mx-auto leading-relaxed">
              اعثر على أفضل القنوات، الجروبات، والبوتات في تيليجرام بسهولة باستخدام قوة الذكاء الاصطناعي.
            </p>
          )}
        </div>

        {/* Search Section */}
        <div className="mb-8">
          <SearchBar onSearch={handleSearch} isLoading={state.isLoading} />
          
          {/* Quick Tags */}
          {!state.hasSearched && (
            <div className="flex flex-wrap justify-center gap-2 mt-4">
              {['أخبار تقنية', 'تعليم الإنجليزية', 'وظائف', 'عملات رقمية', 'أفلام', 'برمجة'].map((tag) => (
                <button
                  key={tag}
                  onClick={() => handleSearch(tag)}
                  className="px-3 py-1 bg-slate-800/60 hover:bg-slate-700 text-slate-400 hover:text-blue-300 rounded-lg text-xs border border-slate-700 transition-colors cursor-pointer"
                >
                  {tag}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Results Section */}
        <div className="max-w-6xl mx-auto">
          {/* Enhanced Error Display */}
          {state.error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-200 p-6 rounded-xl text-center mb-8 flex flex-col items-center justify-center gap-4">
              <div className="flex items-center gap-2 text-xl font-bold text-red-400">
                <AlertTriangle className="w-6 h-6" />
                <span>{state.error}</span>
              </div>
              
              {/* Guidance for API Key Missing */}
              {(state.rawError === "API_KEY_MISSING" || state.rawError === "WRONG_KEY_TYPE_TELEGRAM") && (
                <div className="bg-slate-900/50 p-4 rounded-lg text-sm text-left w-full max-w-lg border border-slate-700">
                  <p className="text-yellow-400 font-bold mb-2 text-right dir-rtl">كيف تصلح هذه المشكلة؟</p>
                  <ol className="list-decimal list-inside space-y-2 text-slate-300 text-right dir-rtl">
                    <li>أنت بحاجة إلى <b>Gemini API Key</b> وليس توكن تيليجرام.</li>
                    <li>احصل عليه مجاناً من: <a href="https://aistudio.google.com/app/apikey" target="_blank" className="text-blue-400 underline">Google AI Studio</a></li>
                    <li>اذهب إلى إعدادات الاستضافة (Vercel/Netlify).</li>
                    <li>أضف متغير جديد (Environment Variable) باسم: <code>API_KEY</code></li>
                    <li>ضع كود Gemini (الذي يبدأ بـ AIza...) كقيمة له.</li>
                  </ol>
                  {state.rawError === "WRONG_KEY_TYPE_TELEGRAM" && (
                     <p className="mt-3 text-red-400 text-center font-bold text-xs bg-red-900/20 p-2 rounded">
                       تنبيه: الكود الذي أدخلته (يبدأ بأرقام) هو توكن تيليجرام، وهو لا يعمل هنا.
                     </p>
                  )}
                </div>
              )}
            </div>
          )}

          {state.hasSearched && !state.isLoading && state.results.length === 0 && !state.error && (
            <div className="text-center py-12 bg-slate-800/30 rounded-3xl border border-slate-700/50">
              <SearchX className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-white mb-1">لم يتم العثور على نتائج</h3>
              <p className="text-sm text-slate-400">حاول البحث باستخدام كلمات مفتاحية مختلفة.</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            {state.results.map((result) => (
              <ResultCard key={result.id} result={result} />
            ))}
          </div>

          {/* Sources Section */}
          {state.sources.length > 0 && (
            <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4 mb-8 backdrop-blur-sm">
              <div className="flex items-center gap-2 mb-3 text-slate-300">
                <Globe className="w-3 h-3" />
                <h3 className="text-sm font-semibold">المصادر</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {state.sources.map((source, idx) => (
                  <a 
                    key={idx}
                    href={source.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[10px] bg-slate-900 hover:bg-slate-800 text-blue-400 hover:text-blue-300 px-2 py-1 rounded-md border border-slate-700 transition-colors truncate max-w-[150px]"
                    title={source.title}
                  >
                    {source.title}
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Loading Skeletons */}
          {state.isLoading && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-slate-800 border border-slate-700 rounded-xl p-5 animate-pulse">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-slate-700 rounded-lg"></div>
                    <div className="flex-1">
                      <div className="h-4 bg-slate-700 rounded w-3/4 mb-2"></div>
                      <div className="h-3 bg-slate-700 rounded w-1/4"></div>
                    </div>
                  </div>
                  <div className="space-y-2 mb-5">
                    <div className="h-3 bg-slate-700 rounded w-full"></div>
                    <div className="h-3 bg-slate-700 rounded w-5/6"></div>
                  </div>
                  <div className="h-10 bg-slate-700 rounded-lg w-full"></div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Features/Footer - Only show on initial load and if not in Telegram (to save space) */}
        {!state.hasSearched && !isTelegram && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12 max-w-5xl mx-auto">
            <div className="text-center p-6 rounded-2xl bg-slate-800/20 border border-slate-700/30">
              <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center mx-auto mb-3 text-blue-400">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-white text-sm mb-1">بحث فوري</h3>
              <p className="text-xs text-slate-400">نتائج سريعة ودقيقة.</p>
            </div>
            <div className="text-center p-6 rounded-2xl bg-slate-800/20 border border-slate-700/30">
              <div className="w-10 h-10 bg-purple-500/20 rounded-xl flex items-center justify-center mx-auto mb-3 text-purple-400">
                <Shield className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-white text-sm mb-1">نتائج متنوعة</h3>
              <p className="text-xs text-slate-400">قنوات، جروبات، وبوتات.</p>
            </div>
            <div className="text-center p-6 rounded-2xl bg-slate-800/20 border border-slate-700/30">
              <div className="w-10 h-10 bg-cyan-500/20 rounded-xl flex items-center justify-center mx-auto mb-3 text-cyan-400">
                <Send className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-white text-sm mb-1">وصول مباشر</h3>
              <p className="text-xs text-slate-400">انتقل مباشرة للتيليجرام.</p>
            </div>
          </div>
        )}
      </main>

      {/* Deployment Helper Footer - Only visible if NOT inside Telegram */}
      {!isTelegram && (
        <div className="bg-slate-900 border-t border-slate-800 py-4 px-4 relative z-50">
          <div className="container mx-auto flex flex-col gap-2">
            
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-slate-400 text-sm">
                <LinkIcon className="w-4 h-4" />
                <span>رابط البوت (Web App URL):</span>
              </div>
              <div className="flex-1 max-w-2xl w-full flex items-center gap-2">
                <code className="flex-1 bg-black/50 border border-slate-700 rounded-lg px-3 py-2 text-blue-300 font-mono text-sm truncate select-all">
                  {currentUrl}
                </code>
                <button
                  onClick={copyUrlToClipboard}
                  className="bg-blue-600 hover:bg-blue-500 text-white p-2 rounded-lg transition-colors flex-shrink-0"
                  title="نسخ الرابط"
                >
                  {copiedUrl ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-start gap-2 text-xs text-yellow-500/80 bg-yellow-500/10 p-2 rounded border border-yellow-500/20">
              <KeyRound className="w-4 h-4 mt-0.5 shrink-0" />
              <div className="flex-1 text-right dir-rtl">
                <b>تذكير هام للإعداد:</b>
                <br/>
                1. استخدم الرابط أعلاه في BotFather (أمر /newapp).
                <br/>
                2. في منصة الاستضافة (Vercel/Netlify)، أضف <code>API_KEY</code> من Google AI Studio (يبدأ بـ AIza).
                <br/>
                3. <b>لا تستخدم</b> توكن تيليجرام (8519...) كـ API_KEY.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;