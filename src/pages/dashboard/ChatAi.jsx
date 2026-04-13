import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, Upload, FileText, X, Bot, User, Paperclip, FolderOpen, 
  Sparkles, Brain, Loader2, CheckCircle, AlertCircle, 
  History, Settings, Trash2, ChevronRight, LayoutDashboard, Search, 
  MessageSquare, Plus, FilePlus, Zap, PanelLeftClose, PanelLeftOpen
} from 'lucide-react';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// --- Simple Flashcard Component ---
const Flashcard = ({ question, answer }) => {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div 
      className="group w-full h-44 cursor-pointer [perspective:1000px]"
      onClick={() => setIsFlipped(!isFlipped)}
    >
      <div className={`relative w-full h-full text-center transition-all duration-500 [transform-style:preserve-3d] ${isFlipped ? '[transform:rotateY(180deg)]' : ''}`}>
        {/* Front */}
        <div className="absolute inset-0 [backface-visibility:hidden] bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col items-center justify-center">
          <p className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest mb-2 opacity-60">Question</p>
          <p className="text-gray-800 dark:text-gray-100 font-semibold text-sm leading-relaxed line-clamp-3">{question}</p>
        </div>

        {/* Back */}
        <div className="absolute inset-0 [backface-visibility:hidden] bg-indigo-50 dark:bg-indigo-900/20 [transform:rotateY(180deg)] rounded-3xl p-6 shadow-md border border-indigo-100 dark:border-indigo-800 flex flex-col items-center justify-center">
          <p className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest mb-2">Answer</p>
          <p className="text-gray-700 dark:text-gray-300 text-xs leading-relaxed">{answer}</p>
        </div>
      </div>
    </div>
  );
};

export default function ChatAi() {
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'bot',
      content: "Hello! I'm your AI assistant. Upload a PDF and I'll help you summarize it, answer questions, or create flashcards.",
      timestamp: new Date()
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentDocument, setCurrentDocument] = useState(null);
  const [uploadedDocuments, setUploadedDocuments] = useState([]);
  const [serviceStatus, setServiceStatus] = useState('checking');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    checkServiceHealth();
    loadUploadedDocuments();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const checkServiceHealth = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/ai/health`, { timeout: 5000 });
      setServiceStatus(response.data.groq_connected ? 'connected' : 'offline');
    } catch { setServiceStatus('offline'); }
  };

  const loadUploadedDocuments = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/ai/documents`);
      if (response.data.success) setUploadedDocuments(response.data.documents);
    } catch (error) { console.error('Error loading documents:', error); }
  };

  const parseFlashcards = (text) => {
    const cards = [];
    const cardRegex = /\*\*Card \d+:\*\*\s*(?:\n)?Front:\s*(.*?)\s*(?:\n)?Back:\s*(.*?)(?=\s*\*\*Card|$)/gs;
    let match;
    while ((match = cardRegex.exec(text)) !== null) {
      cards.push({ question: match[1].trim(), answer: match[2].trim() });
    }
    return cards;
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;
    if (!currentDocument) {
      addBotMessage('Please upload or select a document first.');
      return;
    }

    const userMessage = { id: Date.now(), type: 'user', content: inputMessage, timestamp: new Date() };
    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsProcessing(true);

    try {
      const response = await axios.post(`${API_BASE_URL}/ai/ask`, {
        document_id: currentDocument.document_id,
        question: inputMessage
      });
      if (response.data.success) addBotMessage(response.data.answer);
      else addBotMessage('Sorry, I couldn\'t process that question.');
    } catch (error) { addBotMessage('An error occurred. Please try again.'); }
    finally { setIsProcessing(false); }
  };

  const addBotMessage = (content, isFlashcards = false) => {
    setMessages(prev => [...prev, {
      id: Date.now() + 1,
      type: 'bot',
      content,
      flashcards: isFlashcards ? parseFlashcards(content) : null,
      timestamp: new Date()
    }]);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !file.name.toLowerCase().endsWith('.pdf')) {
      addBotMessage('Please upload a PDF file.');
      return;
    }

    setIsProcessing(true);
    addBotMessage(`Processing "${file.name}"...`);

    try {
      const formData = new FormData();
      formData.append('file', file);
      const response = await axios.post(`${API_BASE_URL}/ai/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 120000 
      });
      if (response.data.success) {
        const newDoc = { document_id: response.data.document_id, filename: response.data.filename, num_chunks: response.data.num_chunks };
        setCurrentDocument(newDoc);
        setUploadedDocuments(prev => [newDoc, ...prev]);
        addBotMessage(`Ready! I've analyzed "${file.name}". What would you like to know?`);
      }
    } catch (error) { addBotMessage('Failed to upload document.'); }
    finally { 
      setIsProcessing(false);
      e.target.value = '';
    }
  };

  const handleGenerateSummary = async () => {
    if (!currentDocument) return;
    setIsProcessing(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/ai/summary`, { document_id: currentDocument.document_id });
      if (response.data.success) addBotMessage(`Summary:\n\n${response.data.summary}`);
    } catch { addBotMessage('Failed to generate summary.'); }
    finally { setIsProcessing(false); }
  };

  const handleGenerateFlashcards = async () => {
    if (!currentDocument) return;
    setIsProcessing(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/ai/flashcards`, { document_id: currentDocument.document_id });
      if (response.data.success) addBotMessage(response.data.flashcards, true);
    } catch { addBotMessage('Failed to generate flashcards.'); }
    finally { setIsProcessing(false); }
  };

  const handleDeleteDocument = async (e, docId) => {
    e.stopPropagation();
    try {
      await axios.delete(`${API_BASE_URL}/ai/documents/${docId}`);
      setUploadedDocuments(prev => prev.filter(doc => doc.document_id !== docId));
      if (currentDocument?.document_id === docId) setCurrentDocument(null);
    } catch {}
  };

  return (
    <div className="flex h-[calc(100vh-73px)] bg-gray-50 dark:bg-gray-950 font-sans">
      
      {/* Sidebar Overlay (Mobile) */}
      <div 
        className={`fixed inset-0 bg-black/10 backdrop-blur-sm z-40 lg:hidden transition-opacity ${isSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setIsSidebarOpen(false)}
      />

      {/* --- Sidebar --- */}
      <aside 
        className={`
          flex-shrink-0 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800
          transition-all duration-300 ease-in-out
          fixed lg:static z-50 h-full
          ${isSidebarOpen ? 'w-72 translate-x-0' : 'w-0 -translate-x-full lg:translate-x-0'}
          flex flex-col shadow-xl lg:shadow-none overflow-hidden
        `}
      >
        <div className="p-6 flex flex-col h-full w-72">
          <div className="flex items-center justify-between mb-8">
            <h2 className="font-bold text-gray-900 dark:text-white text-sm flex items-center gap-2">
              <History className="w-4 h-4 text-indigo-500" />
              Chat History
            </h2>
            <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden p-1.5 hover:bg-gray-100 rounded-lg">
              <X className="w-4 h-4 text-gray-400" />
            </button>
          </div>

          <button 
            onClick={() => fileInputRef.current.click()}
            className="w-full mb-6 flex items-center justify-center gap-2 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" /> New Document
          </button>

          <div className="flex-1 overflow-y-auto space-y-1 pr-2">
            {uploadedDocuments.map((doc) => (
              <div
                key={doc.document_id}
                onClick={() => setCurrentDocument(doc)}
                className={`group flex items-center justify-between p-3 rounded-xl cursor-pointer transition-colors ${
                  currentDocument?.document_id === doc.document_id 
                    ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300' 
                    : 'hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <FileText className={`w-4 h-4 flex-shrink-0 ${currentDocument?.document_id === doc.document_id ? 'text-indigo-500' : 'text-gray-400'}`} />
                  <span className="text-xs font-medium truncate">{doc.filename}</span>
                </div>
                <button onClick={(e) => handleDeleteDocument(e, doc.document_id)} className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all">
                  <Trash2 className="w-3.5 h-3.5 text-red-400" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </aside>

      {/* --- Main Chat --- */}
      <main className="flex-1 flex flex-col min-w-0 bg-transparent">
        
        {/* Header */}
        <header className="h-16 flex items-center justify-between px-6 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
            >
              {isSidebarOpen ? <PanelLeftClose className="w-5 h-5 text-gray-500" /> : <PanelLeftOpen className="w-5 h-5 text-gray-500" />}
            </button>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white shadow-sm">
                <Bot className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-sm font-bold text-gray-900 dark:text-white truncate">
                  {currentDocument ? currentDocument.filename : 'Document Assistant'}
                </h1>
                <div className="flex items-center gap-1.5">
                  <span className={`w-1.5 h-1.5 rounded-full ${serviceStatus === 'connected' ? 'bg-green-500' : 'bg-red-500'}`} />
                  <span className="text-[10px] text-gray-400 font-medium uppercase tracking-tight">AI Ready</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {currentDocument && !isProcessing && (
              <div className="flex gap-2">
                <button onClick={handleGenerateSummary} className="px-3 py-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg text-xs font-semibold text-gray-600 dark:text-gray-300 flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-500" /> Summary
                </button>
                <button onClick={handleGenerateFlashcards} className="px-3 py-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg text-xs font-semibold text-gray-600 dark:text-gray-300 flex items-center gap-2">
                  <Zap className="w-3.5 h-3.5 text-yellow-500" /> Flashcards
                </button>
              </div>
            )}
            <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
              <User className="w-4 h-4 text-gray-500" />
            </div>
          </div>
        </header>

        {/* Chat Feed */}
        <div className="flex-1 overflow-y-auto px-6 py-8 space-y-6 scroll-smooth">
          {messages.map((message) => (
            <div key={message.id} className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`flex gap-4 max-w-[85%] lg:max-w-3xl ${message.type === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                  message.type === 'user' ? 'bg-gray-900 text-white' : 'bg-indigo-600 text-white'
                }`}>
                  {message.type === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>
                <div className="space-y-3">
                  <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                    message.type === 'user' 
                      ? 'bg-gray-900 text-white rounded-tr-none' 
                      : 'bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 text-gray-800 dark:text-gray-200 shadow-sm rounded-tl-none'
                  }`}>
                    {message.content}
                  </div>

                  {message.flashcards && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                      {message.flashcards.map((card, idx) => (
                        <Flashcard key={idx} question={card.question} answer={card.answer} />
                      ))}
                    </div>
                  )}
                  
                  <p className="text-[10px] text-gray-400 px-1">
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            </div>
          ))}
          {isProcessing && (
            <div className="flex justify-start">
              <div className="flex gap-4">
                <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center animate-pulse">
                  <Loader2 className="w-4 h-4 text-white animate-spin" />
                </div>
                <div className="px-4 py-3 bg-gray-100 dark:bg-gray-800 rounded-2xl rounded-tl-none text-xs text-gray-400 italic">
                  Analyzing document...
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-6 bg-white dark:bg-gray-950 border-t border-gray-200 dark:border-gray-800">
          <div className="max-w-3xl mx-auto flex items-end gap-3 p-2 bg-gray-50 dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 transition-all focus-within:border-indigo-300 dark:focus-within:border-indigo-800 ring-0 focus-within:ring-4 focus-within:ring-indigo-500/5">
            <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept=".pdf" />
            <button onClick={() => fileInputRef.current.click()} className="p-2.5 hover:bg-white dark:hover:bg-gray-800 rounded-xl transition-colors">
              <Paperclip className="w-5 h-5 text-gray-400" />
            </button>
            <textarea
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSendMessage())}
              placeholder={currentDocument ? "Type a message..." : "Upload a PDF to start"}
              disabled={isProcessing || !currentDocument}
              className="flex-1 px-2 py-3 bg-transparent border-none focus:ring-0 text-sm text-gray-800 dark:text-white placeholder-gray-400 resize-none min-h-[44px] max-h-40"
              rows="1"
            />
            <button 
              onClick={handleSendMessage}
              disabled={!inputMessage.trim() || isProcessing}
              className="p-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-200 dark:disabled:bg-gray-800 text-white rounded-xl transition-all shadow-sm active:scale-95"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
          <p className="text-center text-[10px] text-gray-400 mt-4">
            AI can make mistakes. Please verify important information.
          </p>
        </div>
      </main>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e5e7eb; border-radius: 10px; }
        .dark .custom-scrollbar::-webkit-scrollbar-thumb { background: #1f2937; }
      `}</style>
    </div>
  );
}
