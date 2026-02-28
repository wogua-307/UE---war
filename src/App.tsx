import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, Shield, Globe, Cpu, Radio, RefreshCw, ExternalLink, Play, Info } from 'lucide-react';
import { fetchTimelineEvents, TimelineEvent, GroundingChunk } from './services/gemini';

function CategoryLabel({ category }: { category: string }) {
  switch (category) {
    case 'military': return <span className="text-red-500 border-red-500/30 bg-red-500/10 px-2 py-0.5 rounded border text-[10px] uppercase tracking-wider">军事行动</span>;
    case 'diplomacy': return <span className="text-blue-400 border-blue-400/30 bg-blue-400/10 px-2 py-0.5 rounded border text-[10px] uppercase tracking-wider">外交斡旋</span>;
    case 'cyber': return <span className="text-green-400 border-green-400/30 bg-green-400/10 px-2 py-0.5 rounded border text-[10px] uppercase tracking-wider">网络战</span>;
    default: return <span className="text-gray-400 border-gray-400/30 bg-gray-400/10 px-2 py-0.5 rounded border text-[10px] uppercase tracking-wider">综合情报</span>;
  }
}

export default function App() {
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [sources, setSources] = useState<GroundingChunk[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchTimelineEvents();
      setEvents(data.events);
      setSources(data.sources);
    } catch (err) {
      setError("无法获取最新战况，请稍后重试。");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="min-h-screen bg-[#050505] text-gray-200 font-sans selection:bg-red-500/30">
      {/* Header */}
      <header className="border-b border-white/10 bg-[#050505]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <span className="font-mono text-xs text-red-500 tracking-widest uppercase">Live</span>
            </div>
            <h1 className="font-serif text-xl md:text-2xl font-bold tracking-wide text-white">前线快报：美伊局势追踪</h1>
          </div>
          <button 
            onClick={loadData}
            disabled={loading}
            className="flex items-center gap-2 px-3 py-1.5 border border-white/20 rounded-full text-xs font-mono hover:bg-white/10 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">刷新战况</span>
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-lg flex items-center gap-3 mb-8">
            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
            <p className="text-sm">{error}</p>
          </div>
        )}

        {loading && events.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 space-y-4">
            <RefreshCw className="w-8 h-8 text-red-500 animate-spin" />
            <p className="font-mono text-sm text-gray-400 animate-pulse">正在接入全球情报网络，获取最新战况...</p>
          </div>
        ) : (
          <div className="relative">
            {/* Vertical Timeline Line */}
            <div className="absolute left-[27px] md:left-[120px] top-0 bottom-0 w-px bg-gradient-to-b from-red-500/50 via-white/10 to-transparent" />

            <div className="space-y-12">
              <AnimatePresence>
                {events.map((event, index) => (
                  <motion.div 
                    key={event.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="relative flex flex-col md:flex-row gap-6 md:gap-12"
                  >
                    {/* Timestamp (Desktop) */}
                    <div className="hidden md:block w-[80px] flex-shrink-0 text-right pt-1">
                      <span className="font-mono text-xs text-gray-400 block">{event.timestamp}</span>
                    </div>

                    {/* Timeline Node */}
                    <div className="absolute left-[18px] md:left-[111px] top-1 w-5 h-5 rounded-full bg-[#050505] border-2 border-red-500 flex items-center justify-center z-10">
                      <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
                    </div>

                    {/* Content Card */}
                    <div className="ml-[60px] md:ml-0 flex-1">
                      <div className="md:hidden mb-2">
                        <span className="font-mono text-xs text-red-400">{event.timestamp}</span>
                      </div>
                      
                      <div className="bg-[#111] border border-white/5 rounded-xl overflow-hidden hover:border-white/10 transition-colors group">
                        {/* Media Area */}
                        <div className="relative h-48 sm:h-64 overflow-hidden bg-black">
                          <div className="scanlines" />
                          <img 
                            src={`https://picsum.photos/seed/${event.imageKeyword}-${index}/800/450`} 
                            alt={event.headline}
                            className="w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity duration-500 filter grayscale-[60%] contrast-125"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#111] via-transparent to-transparent" />
                          
                          {event.hasVideo && (
                            <div className="absolute inset-0 flex items-center justify-center">
                              <div className="w-12 h-12 rounded-full bg-red-500/80 backdrop-blur flex items-center justify-center cursor-pointer hover:bg-red-500 transition-colors shadow-[0_0_20px_rgba(239,68,68,0.4)]">
                                <Play className="w-5 h-5 text-white ml-1" />
                              </div>
                            </div>
                          )}

                          <div className="absolute top-4 left-4 flex gap-2">
                            <CategoryLabel category={event.category} />
                            {event.hasVideo && (
                              <span className="text-white border-white/30 bg-black/50 backdrop-blur px-2 py-0.5 rounded border text-[10px] uppercase tracking-wider flex items-center gap-1">
                                <Radio className="w-3 h-3" /> 现场视频
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Text Content */}
                        <div className="p-5 sm:p-6">
                          <h3 className="font-serif text-xl sm:text-2xl font-bold text-white mb-3 leading-snug">
                            {event.headline}
                          </h3>
                          <p className="text-gray-400 text-sm sm:text-base leading-relaxed">
                            {event.details}
                          </p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        )}

        {/* Sources Section */}
        {!loading && sources.length > 0 && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-16 pt-8 border-t border-white/10"
          >
            <div className="flex items-center gap-2 mb-4 text-gray-400">
              <Info className="w-4 h-4" />
              <h4 className="font-mono text-xs uppercase tracking-widest">情报来源 (Google Search Grounding)</h4>
            </div>
            <ul className="space-y-2">
              {sources.map((source, idx) => source.web && (
                <li key={idx}>
                  <a 
                    href={source.web.uri} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-xs text-gray-500 hover:text-blue-400 flex items-center gap-1 transition-colors"
                  >
                    <ExternalLink className="w-3 h-3" />
                    {source.web.title}
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </main>
    </div>
  );
}
