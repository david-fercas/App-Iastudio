import React, { useState, useRef, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Send, Sparkles, RefreshCw, ChevronLeft, Table, Grid, Star } from 'lucide-react';
import ChatMessageBubble from './components/ChatMessageBubble';
import RecommendationCard from './components/RecommendationCard';
import ComparisonTable from './components/ComparisonTable';
import { ChatMessage, RecommendationResult, AppState } from './types';
import { sendChatMessage, generateRecommendations } from './services/geminiService';

const App: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: '¡Hola! Soy **RecomiendaAPP**. Estoy aquí para ayudarte a encontrar exactamente lo que buscas, ya sean series, productos, música o restaurantes.\n\nPara empezar, cuéntame: **¿Qué tipo de recomendación estás buscando hoy?**',
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [appState, setAppState] = useState<AppState>('CHATTING');
  const [result, setResult] = useState<RecommendationResult | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  useEffect(() => {
    // Focus input on mount
    inputRef.current?.focus();
  }, []);

  // Automatically focus input when typing finishes or app state returns to CHATTING
  useEffect(() => {
    if (!isTyping && appState === 'CHATTING') {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [isTyping, appState]);

  const handleSendMessage = async () => {
    if (!inputText.trim() || isTyping) return;

    const userMsg: ChatMessage = {
      id: uuidv4(),
      role: 'user',
      text: inputText,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    try {
      // Regular chat flow
      const responseText = await sendChatMessage(messages, userMsg.text);
      
      const botMsg: ChatMessage = {
        id: uuidv4(),
        role: 'model',
        text: responseText,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsTyping(false);
    }
  };

  const handleGenerateRecommendations = async () => {
    setAppState('GENERATING');
    
    // Add a system message indicating start
    setMessages(prev => [...prev, {
        id: uuidv4(),
        role: 'model',
        text: '¡Entendido! Estoy analizando tus preferencias y buscando en la web las mejores opciones. Esto puede tomar unos segundos...',
        timestamp: new Date(),
        isThinking: true
    }]);

    try {
        const data = await generateRecommendations(messages);
        setResult(data);
        setAppState('RESULTS');
        // Remove the "thinking" message or update it? We'll just append the results view.
    } catch (error) {
        setAppState('CHATTING');
        setMessages(prev => [...prev, {
            id: uuidv4(),
            role: 'model',
            text: 'Lo siento, hubo un error al generar las recomendaciones. Por favor, intenta de nuevo o dame más detalles.',
            timestamp: new Date()
        }]);
    }
  };

  const resetSearch = () => {
    setAppState('CHATTING');
    setResult(null);
    setMessages([{
        id: uuidv4(),
        role: 'model',
        text: '¿Qué otra cosa te gustaría buscar hoy?',
        timestamp: new Date()
    }]);
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50 text-gray-800 font-sans overflow-hidden">
      
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shadow-sm z-10 sticky top-0">
        <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-teal-400 rounded-lg flex items-center justify-center text-white">
                <Sparkles size={18} />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-700 to-teal-600">
                RecomiendaAPP
            </h1>
        </div>
        {appState === 'RESULTS' && (
             <button onClick={resetSearch} className="text-gray-500 hover:text-indigo-600 transition-colors flex items-center gap-1 text-sm font-medium">
                <RefreshCw size={16} /> Nueva Búsqueda
             </button>
        )}
      </header>

      {/* Main Content Area */}
      <main className="flex-grow flex flex-col md:flex-row overflow-hidden relative">
        
        {/* Left Panel: Chat Interface */}
        {/* On mobile, hidden when results are shown. On desktop, side-by-side or collapsible. */}
        <div className={`flex flex-col transition-all duration-500 ease-in-out ${
            appState === 'RESULTS' ? 'hidden md:flex md:w-1/3 border-r border-gray-200' : 'w-full md:w-2/3 md:mx-auto lg:w-1/2'
        } h-full bg-white md:bg-transparent`}>
            
            {/* Chat History */}
            <div className="flex-grow overflow-y-auto p-4 md:p-6 space-y-4 scrollbar-hide bg-gray-50/50">
                {messages.map(msg => (
                    <ChatMessageBubble key={msg.id} message={msg} />
                ))}
                
                {isTyping && (
                    <div className="flex items-center gap-2 text-gray-400 text-sm ml-10">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0s'}}></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.4s'}}></div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 bg-white border-t border-gray-200">
                {appState === 'CHATTING' ? (
                     <div className="flex items-end gap-2 max-w-3xl mx-auto">
                        <div className="relative flex-grow">
                            <input
                                ref={inputRef}
                                type="text"
                                className="w-full pl-4 pr-4 py-3 bg-gray-100 border-transparent focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 rounded-xl transition-all outline-none text-gray-700"
                                placeholder="Escribe tu respuesta..."
                                value={inputText}
                                onChange={(e) => setInputText(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                                disabled={isTyping}
                            />
                        </div>
                        <button 
                            onClick={handleSendMessage}
                            disabled={!inputText.trim() || isTyping}
                            className="p-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-xl shadow-md transition-all transform active:scale-95"
                        >
                            <Send size={20} />
                        </button>
                    </div>
                ) : appState === 'GENERATING' ? (
                    <div className="text-center py-4 text-gray-500 flex flex-col items-center gap-2">
                        <div className="thinking-pulse w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
                            <Sparkles size={24} />
                        </div>
                        <p className="font-medium animate-pulse">Consultando fuentes expertas...</p>
                    </div>
                ) : (
                    <div className="text-center py-4">
                         <button onClick={resetSearch} className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition">
                            Reiniciar Conversación
                         </button>
                    </div>
                )}
               
               {/* Quick Action to Trigger Generation Manually if conversation gets long */}
               {appState === 'CHATTING' && messages.length > 3 && !isTyping && (
                   <div className="mt-2 text-center">
                       <button 
                         onClick={handleGenerateRecommendations}
                         className="text-xs text-indigo-600 font-medium hover:underline flex items-center justify-center gap-1 mx-auto"
                       >
                         <Sparkles size={12} /> Tengo suficiente información, ¡Recomiéndame ya!
                       </button>
                   </div>
               )}
            </div>
        </div>

        {/* Right Panel: Results Interface */}
        {appState === 'RESULTS' && result && (
             <div className="flex-grow w-full md:w-2/3 h-full overflow-y-auto bg-gray-100 p-4 md:p-8 animate-fade-in-up">
                 <div className="max-w-5xl mx-auto space-y-8">
                    
                    {/* Header Results */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <button onClick={() => setAppState('CHATTING')} className="md:hidden flex items-center text-gray-500 mb-2">
                                <ChevronLeft size={16} /> Volver al chat
                            </button>
                            <h2 className="text-2xl font-bold text-gray-900">Tus Recomendaciones</h2>
                            <p className="text-gray-500 text-sm">Basado en un análisis de fuentes confiables</p>
                        </div>
                        
                        <div className="flex bg-white p-1 rounded-lg border border-gray-200 shadow-sm self-start">
                            <button 
                                onClick={() => setViewMode('grid')}
                                className={`p-2 rounded ${viewMode === 'grid' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-500 hover:bg-gray-50'}`}
                            >
                                <Grid size={18} />
                            </button>
                            <button 
                                onClick={() => setViewMode('table')}
                                className={`p-2 rounded ${viewMode === 'table' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-500 hover:bg-gray-50'}`}
                            >
                                <Table size={18} />
                            </button>
                        </div>
                    </div>

                    {/* Top Pick Highlight */}
                    <div className="bg-gradient-to-r from-indigo-900 to-indigo-800 rounded-2xl p-6 md:p-8 text-white shadow-xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-8 opacity-10">
                            <Sparkles size={120} />
                        </div>
                        <div className="relative z-10 md:w-3/4">
                            <div className="inline-flex items-center gap-2 bg-teal-500/20 text-teal-300 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-4 border border-teal-500/30">
                                <Sparkles size={12} /> Recomendación Principal
                            </div>
                            <h3 className="text-3xl font-bold mb-3">{result.topPick.name}</h3>
                            <p className="text-indigo-100 text-lg mb-6 leading-relaxed">
                                {result.summaryReason}
                            </p>
                            
                            <div className="flex flex-wrap gap-4">
                                {result.topPick.url && (
                                    <a href={result.topPick.url} target="_blank" rel="noreferrer" className="bg-white text-indigo-900 px-6 py-2.5 rounded-lg font-bold hover:bg-indigo-50 transition shadow-lg">
                                        Ver Detalles
                                    </a>
                                )}
                                <div className="flex items-center gap-2 text-indigo-200 px-4 py-2 bg-indigo-800/50 rounded-lg">
                                    <span className="font-bold text-white text-xl">{result.topPick.rating}</span>
                                    <div className="flex text-yellow-400">
                                        {[...Array(5)].map((_, i) => (
                                            <Star key={i} size={14} fill={i < Math.round(result.topPick.rating) ? "currentColor" : "none"} />
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Content View */}
                    {viewMode === 'grid' ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {/* We don't render top pick again in grid to save space, or we can. Let's render rest of items. */}
                            {result.items.filter(i => i.id !== result.topPick.id).map((item) => (
                                <RecommendationCard key={item.id} item={item} />
                            ))}
                        </div>
                    ) : (
                        <ComparisonTable items={result.items} topPickId={result.topPick.id} />
                    )}

                    {/* Sources Footer */}
                    {result.sources.length > 0 && (
                        <div className="border-t border-gray-200 pt-6 mt-8">
                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Fuentes Consultadas</p>
                            <div className="flex flex-wrap gap-3">
                                {result.sources.map((source, idx) => (
                                    <a 
                                        key={idx} 
                                        href={source.url} 
                                        target="_blank" 
                                        rel="noreferrer"
                                        className="text-xs text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-full hover:bg-indigo-100 transition truncate max-w-[200px]"
                                    >
                                        {source.title}
                                    </a>
                                ))}
                            </div>
                        </div>
                    )}
                 </div>
             </div>
        )}

      </main>
    </div>
  );
};

export default App;