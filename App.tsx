
import React, { useState, useEffect } from 'react';
import { AppStatus, ProcessingResult, SavedSketch } from './types';
import { ColorPalette } from './components/ColorPalette';
import { ImageUploader } from './components/ImageUploader';
import { ResultView } from './components/ResultView';
import { processSketch } from './services/geminiService';

const App: React.FC = () => {
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [result, setResult] = useState<ProcessingResult | null>(null);
  const [currentFilters, setCurrentFilters] = useState<{brightness: number, contrast: number, saturation: number} | undefined>();
  const [currentDescription, setCurrentDescription] = useState<string | undefined>();
  const [currentTitle, setCurrentTitle] = useState<string | undefined>();
  const [error, setError] = useState<string | null>(null);
  const [savedSketches, setSavedSketches] = useState<SavedSketch[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('sketch_studio_gallery');
    if (saved) setSavedSketches(JSON.parse(saved));
  }, [status]);

  const handleImageSelected = async (base64: string) => {
    setOriginalImage(base64);
    setStatus(AppStatus.PROCESSING);
    setError(null);
    setCurrentFilters(undefined);
    setCurrentDescription(undefined);
    setCurrentTitle(undefined);

    try {
      const processingResult = await processSketch(base64);
      setResult(processingResult);
      setStatus(AppStatus.RESULT);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "The studio encountered an error. Please try another sketch.");
      setStatus(AppStatus.ERROR);
    }
  };

  const handleOpenSaved = (sketch: SavedSketch) => {
    setOriginalImage(sketch.originalImage);
    setResult(sketch.result);
    setCurrentFilters(sketch.filters);
    setCurrentDescription(sketch.userDescription);
    setCurrentTitle(sketch.title);
    setStatus(AppStatus.RESULT);
  };

  const handleDeleteSaved = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = savedSketches.filter(s => s.id !== id);
    localStorage.setItem('sketch_studio_gallery', JSON.stringify(updated));
    setSavedSketches(updated);
  };

  const handleReset = () => {
    setOriginalImage(null);
    setResult(null);
    setError(null);
    setStatus(AppStatus.IDLE);
  };

  return (
    <div className="min-h-screen pb-20">
      <header className="bg-white/90 border-b border-slate-200 sticky top-0 z-30 px-6 py-5 backdrop-blur-xl no-print">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4 cursor-pointer group" onClick={handleReset}>
            <div className="w-11 h-11 bg-slate-900 rounded-2xl flex items-center justify-center shadow-xl shadow-slate-200 group-hover:scale-105 transition-transform">
              <i className="fas fa-paintbrush text-white text-xl"></i>
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-900 leading-none tracking-tight">PINSELMALER <span className="text-indigo-600">Studio</span></h1>
              <p className="text-[9px] text-slate-400 font-black tracking-[0.2em] uppercase mt-1">Brushliner Pro 24</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4 text-slate-500 text-sm font-medium">
            <button 
              onClick={() => setStatus(status === AppStatus.GALLERY ? AppStatus.IDLE : AppStatus.GALLERY)}
              className={`px-5 py-2.5 rounded-2xl transition-all font-black text-[10px] uppercase tracking-widest ${status === AppStatus.GALLERY ? 'bg-slate-900 text-white shadow-xl shadow-slate-300' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'}`}
            >
              <i className="fas fa-layer-group mr-2"></i> My Studio
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 pt-12 space-y-12">
        {status === AppStatus.IDLE && (
          <div className="text-center space-y-6 py-10 animate-in fade-in duration-700">
            <div className="inline-block px-4 py-1.5 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-black uppercase tracking-[0.2em] mb-4">
              Premium Brushliner Technology
            </div>
            <h2 className="text-5xl md:text-6xl font-black text-slate-900 tracking-tighter leading-none">
              Transform sketches into <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-indigo-900">PINSELMALER Masterpieces.</span>
            </h2>
            <p className="text-slate-500 max-w-xl mx-auto text-lg font-medium leading-relaxed">
              Generate precise color-by-number assignments and pro blending tips for your 24-marker brush set.
            </p>
          </div>
        )}

        <div className="space-y-12">
          {status === AppStatus.IDLE || status === AppStatus.PROCESSING ? (
            <div className="grid grid-cols-1 gap-12">
              <ImageUploader onImageSelected={handleImageSelected} isLoading={status === AppStatus.PROCESSING} />
              <ColorPalette />
            </div>
          ) : status === AppStatus.GALLERY ? (
            <div className="space-y-8 animate-in fade-in slide-in-from-top-4 duration-500">
              <div className="flex justify-between items-center border-b border-slate-100 pb-6">
                <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Artist Archive</h2>
                <button onClick={handleReset} className="text-indigo-600 text-sm font-black uppercase tracking-widest hover:bg-indigo-50 px-4 py-2 rounded-xl transition-colors">← Start New Work</button>
              </div>
              {savedSketches.length === 0 ? (
                <div className="bg-slate-50 p-24 rounded-[3rem] text-center border-4 border-dashed border-slate-100">
                  <i className="fas fa-palette text-5xl text-slate-200 mb-6"></i>
                  <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">No projects in your studio yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
                  {savedSketches.map(sketch => (
                    <div 
                      key={sketch.id} 
                      onClick={() => handleOpenSaved(sketch)}
                      className="group bg-white rounded-[2rem] overflow-hidden border border-slate-200 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all cursor-pointer relative"
                    >
                      <div className="aspect-square bg-slate-50 relative overflow-hidden">
                         <img src={sketch.result.coloredImageUrl || sketch.originalImage} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                         <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <span className="text-white text-[10px] font-black uppercase tracking-[0.2em] bg-white/10 backdrop-blur-xl px-6 py-3 rounded-full border border-white/20">Resume Work</span>
                         </div>
                      </div>
                      <div className="p-5 space-y-2 bg-white border-t border-slate-50">
                        <div className="flex justify-between items-center">
                          <h4 className="text-xs font-black text-slate-800 uppercase truncate pr-4">{sketch.title || 'Untitled'}</h4>
                          <button 
                            onClick={(e) => handleDeleteSaved(sketch.id, e)}
                            className="w-7 h-7 rounded-xl hover:bg-red-50 text-slate-300 hover:text-red-500 transition-all flex items-center justify-center flex-shrink-0"
                          >
                            <i className="fas fa-trash-alt text-[10px]"></i>
                          </button>
                        </div>
                        <span className="text-[9px] text-slate-400 font-black uppercase tracking-widest block">{new Date(sketch.timestamp).toLocaleDateString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : status === AppStatus.RESULT && originalImage && result ? (
            <ResultView 
              originalImage={originalImage} 
              result={result} 
              onReset={handleReset} 
              initialFilters={currentFilters}
              initialDescription={currentDescription}
              initialTitle={currentTitle}
            />
          ) : status === AppStatus.ERROR ? (
            <div className="bg-red-50 border border-red-100 p-12 rounded-[3rem] text-center">
              <i className="fas fa-circle-exclamation text-3xl text-red-500 mb-6"></i>
              <h3 className="text-2xl font-black text-red-900 mb-2 uppercase tracking-tight">Studio Failure</h3>
              <p className="text-red-600 font-medium mb-8">{error}</p>
              <button onClick={handleReset} className="bg-red-600 text-white px-10 py-4 rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-red-100 hover:scale-105 transition-transform">Reset Workspace</button>
            </div>
          ) : null}
        </div>
      </main>

      <footer className="mt-24 border-t border-slate-100 pt-12 pb-24 text-center text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] no-print">
        <p>© 2024 PINSELMALER Studio. Optimized for Premium Brushliners.</p>
        <div className="flex justify-center gap-6 mt-6">
          <i className="fab fa-instagram hover:text-indigo-600 transition-colors cursor-pointer"></i>
          <i className="fab fa-behance hover:text-indigo-600 transition-colors cursor-pointer"></i>
          <i className="fab fa-dribbble hover:text-indigo-600 transition-colors cursor-pointer"></i>
        </div>
      </footer>
    </div>
  );
};

export default App;