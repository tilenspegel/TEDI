
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { ProcessingResult, MarkerColor, SavedSketch } from '../types';
import { MARKER_PALETTE } from '../constants';
import { ColorPalette } from './ColorPalette';
import { generateVariant, generateLimitedPaletteVariant, generateFinalFiveVariations } from '../services/geminiService';
import { toPng } from 'html-to-image';

interface ResultViewProps {
  originalImage: string;
  result: ProcessingResult;
  onReset: () => void;
  initialFilters?: { brightness: number; contrast: number; saturation: number };
  initialDescription?: string;
  initialTitle?: string;
}

interface CapsuleVariant {
  id: string;
  name: string;
  paletteIds: number[];
  imageUrl: string | null;
  status: 'idle' | 'loading' | 'done' | 'error';
}

const getMarkerById = (id: number) => MARKER_PALETTE.find(m => m.id === id);

const VARIATION_STYLES = [
  "Vibrant Primary",
  "Soft Pastel",
  "Moody Earthy",
  "Neon Comic",
  "Vintage Mono"
];

export const ResultView: React.FC<ResultViewProps> = ({ 
  originalImage, 
  result, 
  onReset, 
  initialFilters, 
  initialDescription,
  initialTitle
}) => {
  const [coloredImage, setColoredImage] = useState(result.coloredImageUrl);
  const [brightness, setBrightness] = useState(initialFilters?.brightness || 100);
  const [contrast, setContrast] = useState(initialFilters?.contrast || 100);
  const [saturation, setSaturation] = useState(initialFilters?.saturation || 100);
  const [userDescription, setUserDescription] = useState(initialDescription || '');
  const [projectTitle, setProjectTitle] = useState(initialTitle || '');
  const [isSaved, setIsSaved] = useState(false);
  const [activeTutorialId, setActiveTutorialId] = useState<number>(1);
  const [isCapturingTable, setIsCapturingTable] = useState(false);
  const [isHighlighting, setIsHighlighting] = useState(false);
  const [pulseColor, setPulseColor] = useState<string | null>(null);

  const tableRef = useRef<HTMLDivElement>(null);
  const tutorialsRef = useRef<HTMLElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  // The Final Five - Master Interpretations
  const [finalFive, setFinalFive] = useState<string[]>(result.finalVariations || []);
  const [isGeneratingFinalFive, setIsGeneratingFinalFive] = useState(false);
  const [progress, setProgress] = useState(0);

  // Capsule Collections
  const [capsuleCollection, setCapsuleCollection] = useState<CapsuleVariant[]>([
    { id: '1', name: 'Midnight Neon', paletteIds: [4, 5, 16, 24], imageUrl: null, status: 'idle' },
    { id: '2', name: 'Desert Bloom', paletteIds: [3, 9, 13, 14], imageUrl: null, status: 'idle' },
    { id: '3', name: 'Arctic Mist', paletteIds: [22, 21, 1, 24], imageUrl: null, status: 'idle' },
    { id: '4', name: 'Forest Floor', paletteIds: [20, 18, 2, 3], imageUrl: null, status: 'idle' },
    { id: '5', name: 'Vintage Ink', paletteIds: [2, 1, 3, 24], imageUrl: null, status: 'idle' },
    { id: '6', name: 'Tropical Pulse', paletteIds: [21, 6, 12, 15], imageUrl: null, status: 'idle' },
    { id: '7', name: 'Royal Velvet', paletteIds: [4, 11, 14, 2], imageUrl: null, status: 'idle' },
    { id: '8', name: 'Spring Haze', paletteIds: [17, 8, 7, 22], imageUrl: null, status: 'idle' },
    { id: '9', name: 'Autumn Fire', paletteIds: [11, 12, 14, 2], imageUrl: null, status: 'idle' },
    { id: '10', name: 'Noir Highlight', paletteIds: [24, 1, 10, 15], imageUrl: null, status: 'idle' }
  ]);

  const activeMarker = useMemo(() => getMarkerById(activeTutorialId), [activeTutorialId]);

  const handleGenerateFinalFive = async () => {
    if (isGeneratingFinalFive) return;
    setIsGeneratingFinalFive(true);
    setProgress(10);
    try {
      const interval = setInterval(() => setProgress(p => p < 90 ? p + 2 : p), 2000);
      const variants = await generateFinalFiveVariations(originalImage);
      clearInterval(interval);
      setFinalFive(variants);
      setProgress(100);
      setTimeout(() => setProgress(0), 1000);
    } catch (err) {
      console.error(err);
      setProgress(0);
    } finally {
      setIsGeneratingFinalFive(false);
    }
  };

  const handleGenerateCapsule = async (index: number) => {
    const variant = capsuleCollection[index];
    if (variant.status === 'loading' || variant.status === 'done') return;
    setCapsuleCollection(prev => prev.map((v, i) => i === index ? { ...v, status: 'loading' } : v));
    try {
      const palette = variant.paletteIds.map(id => getMarkerById(id)!).filter(Boolean);
      const url = await generateLimitedPaletteVariant(originalImage, palette);
      setCapsuleCollection(prev => prev.map((v, i) => i === index ? { ...v, imageUrl: url, status: 'done' } : v));
    } catch (err) {
      console.error(err);
      setCapsuleCollection(prev => prev.map((v, i) => i === index ? { ...v, status: 'error' } : v));
    }
  };

  const handleGenerateAllCapsules = async () => {
    for (let i = 0; i < capsuleCollection.length; i++) {
      if (capsuleCollection[i].status === 'idle') {
        await handleGenerateCapsule(i);
      }
    }
  };

  const handleSelectImage = (url: string) => {
    setColoredImage(url);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExportFullPDF = () => window.print();

  const handleExportGuidePDF = () => {
    document.body.classList.add('print-table-only');
    window.print();
    document.body.classList.remove('print-table-only');
  };

  const handleDownloadImage = (url: string, name: string) => {
    if (!url) return;
    const link = document.createElement('a');
    link.download = `${projectTitle.replace(/\s+/g, '_') || 'pinselmaler'}_${name}.png`;
    link.href = url;
    link.click();
  };

  const handleDownloadTablePNG = async () => {
    if (tableRef.current) {
      setIsCapturingTable(true);
      try {
        const dataUrl = await toPng(tableRef.current, { 
          backgroundColor: '#ffffff', 
          quality: 1.0,
          pixelRatio: 3 
        });
        const link = document.createElement('a');
        link.download = `${projectTitle.replace(/\s+/g, '_') || 'pinselmaler'}_assignment_guide_highres.png`;
        link.href = dataUrl;
        link.click();
      } catch (error) {
        console.error('Failed to capture table:', error);
      } finally {
        setIsCapturingTable(false);
      }
    }
  };

  const handleSaveToStudio = () => {
    const saved: SavedSketch[] = JSON.parse(localStorage.getItem('sketch_studio_gallery') || '[]');
    const newSketch: SavedSketch = {
      id: Date.now().toString(),
      timestamp: Date.now(),
      originalImage,
      result: { 
        ...result, 
        coloredImageUrl: coloredImage,
        finalVariations: finalFive
      },
      filters: { brightness, contrast, saturation },
      userDescription,
      title: projectTitle || 'Untitled Masterpiece'
    };
    localStorage.setItem('sketch_studio_gallery', JSON.stringify([newSketch, ...saved].slice(0, 20)));
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const handleSwatchClick = (id: number) => {
    setActiveTutorialId(id);
    setIsHighlighting(true);
    tutorialsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => setIsHighlighting(false), 2000);
  };

  const handleIdentifyRegion = (id: number) => {
    const marker = getMarkerById(id);
    if (!marker) return;
    setPulseColor(marker.hex);
    previewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => setPulseColor(null), 2000);
  };

  const renderNumberBadge = (id: number, clickable = false) => {
    const marker = getMarkerById(id);
    if (!marker) return null;
    return (
      <span 
        key={id}
        onClick={clickable ? (e) => { e.stopPropagation(); handleSwatchClick(id); } : undefined}
        className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-[8px] font-black border border-white shadow-sm align-middle mx-1 transition-all ${clickable ? 'cursor-pointer hover:scale-150 hover:shadow-lg' : ''}`}
        style={{ backgroundColor: marker.hex, color: marker.textColor }}
        title={marker.name}
      >
        {marker.id}
      </span>
    );
  };

  const parseBlendingText = (text: string) => {
    const parts = text.split(/(#\d+)/g);
    return parts.map((part, i) => {
      if (part.startsWith('#')) {
        const id = parseInt(part.slice(1));
        return renderNumberBadge(id, true);
      }
      return part;
    });
  };

  const filterStyle = {
    filter: `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`
  };

  return (
    <div className="space-y-8 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Studio Header Controls */}
      <div className="flex flex-wrap gap-3 justify-between items-center bg-white p-4 rounded-2xl shadow-sm border border-slate-100 no-print sticky top-20 z-20">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <i className="fas fa-magic text-indigo-600"></i>
          PINSELMALER Studio
        </h2>
        <div className="flex flex-wrap gap-2">
          <button 
            onClick={handleSaveToStudio}
            className={`px-4 py-2 rounded-xl font-medium transition-all flex items-center gap-2 border shadow-sm ${isSaved ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 hover:bg-amber-100 text-amber-700 border-amber-100'}`}
          >
            <i className={`fas ${isSaved ? 'fa-check-circle animate-bounce' : 'fa-bookmark'}`}></i> {isSaved ? 'Project Archived!' : 'Save Progress'}
          </button>
          
          <div className="flex gap-1 items-stretch">
            <button 
              onClick={handleExportFullPDF} 
              className="px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-l-xl font-black text-[10px] uppercase tracking-widest transition-colors flex items-center gap-2 border border-indigo-100"
            >
              <i className="fas fa-file-pdf"></i> Artist PDF
            </button>
            <button 
              onClick={handleExportGuidePDF} 
              className="px-4 py-2 bg-indigo-100 hover:bg-indigo-200 text-indigo-800 font-black text-[10px] uppercase tracking-widest transition-colors flex items-center gap-2 border border-indigo-200"
            >
              <i className="fas fa-table-columns"></i> Guide PDF
            </button>
            <button 
              onClick={handleDownloadTablePNG} 
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-[10px] uppercase tracking-widest transition-colors flex items-center gap-2 border border-slate-200"
              disabled={isCapturingTable}
            >
              {isCapturingTable ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-table"></i>} Guide PNG
            </button>
            <button 
              onClick={() => handleDownloadImage(coloredImage!, 'preview')} 
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-r-xl font-black text-[10px] uppercase tracking-widest transition-colors flex items-center gap-2 border border-indigo-600"
            >
              <i className="fas fa-image"></i> Art PNG
            </button>
          </div>
          
          <button onClick={onReset} className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl font-medium transition-colors flex items-center gap-2 shadow-lg shadow-slate-200">
            <i className="fas fa-plus"></i> New Project
          </button>
        </div>
      </div>

      {/* Title & Philosophy Section */}
      <section className="bg-slate-900 text-white p-10 rounded-[3.5rem] shadow-2xl relative overflow-hidden group no-print">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-600/10 blur-[120px] -mr-64 -mt-64 rounded-full pointer-events-none"></div>
        <div className="relative z-10 space-y-10">
          <div className="max-w-xl">
            <label className="block text-[10px] font-black uppercase tracking-[0.3em] text-indigo-400 mb-2 ml-1">Project Identity</label>
            <div className="relative">
              <input 
                type="text"
                value={projectTitle}
                onChange={(e) => setProjectTitle(e.target.value)}
                placeholder="Name your masterpiece..."
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-2xl font-black placeholder:text-white/10 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
            <div className="space-y-6 bg-white/5 p-8 rounded-[2.5rem] border border-white/10 backdrop-blur-md">
              <h4 className="text-xl font-black text-white uppercase tracking-tight">Meaning of Drawing</h4>
              <p className="text-slate-300 text-sm leading-relaxed">Drawing is the skeleton of thought. Each line represents a decision—a boundary drawn in the void.</p>
            </div>
            <div className="space-y-6 bg-white/5 p-8 rounded-[2.5rem] border border-white/10 backdrop-blur-md">
              <h4 className="text-xl font-black text-white uppercase tracking-tight">Meaning of Painting</h4>
              <p className="text-slate-300 text-sm leading-relaxed">Color brings emotion, temperature, and atmosphere. Through pigments, you add life's vibrations.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Comparisons */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 print-container" ref={previewRef}>
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 flex flex-col items-center">
          <span className="mb-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Step 1: Original Sketch</span>
          <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-slate-50 border border-slate-100">
            <img src={originalImage} alt="Original" className="w-full h-full object-contain" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 flex flex-col items-center">
          <span className="mb-4 text-[10px] font-black uppercase tracking-widest text-indigo-600">Step 2: PINSELMALER Target</span>
          <div className={`relative aspect-square w-full rounded-2xl overflow-hidden bg-slate-50 border-4 transition-all duration-500 flex items-center justify-center ${pulseColor ? 'scale-105 border-[pulseColor]' : 'border-slate-100'}`} style={{ borderColor: pulseColor || '#f1f5f9', boxShadow: pulseColor ? `0 0 50px ${pulseColor}44` : 'none' }}>
            {coloredImage ? (
              <img src={coloredImage} alt="Colored" className={`w-full h-full object-contain transition-all duration-500`} style={filterStyle} />
            ) : (
              <div className="text-slate-400 italic text-sm">Preview Failed</div>
            )}
            {pulseColor && (
               <div className="absolute inset-0 pointer-events-none bg-white/10 animate-pulse"></div>
            )}
          </div>
        </div>
      </div>

      {/* THE STUDIO QUINTET */}
      <section className="bg-slate-900 p-12 rounded-[4rem] shadow-2xl space-y-12 no-print relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-white/5">
          <div className="h-full bg-indigo-500 transition-all duration-300" style={{ width: `${progress}%` }}></div>
        </div>
        
        <div className="flex flex-col lg:flex-row justify-between items-center gap-8 relative z-10">
          <div className="space-y-2 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-black uppercase tracking-[0.2em] mb-2 shadow-lg shadow-indigo-500/20">
              <i className="fas fa-gallery-thumbnails"></i> The Studio Quintet
            </div>
            <h2 className="text-4xl font-black text-white uppercase tracking-tighter leading-none">Exhibition Gallery</h2>
            <p className="text-slate-400 text-base font-medium">Generate 5 distinct flat-colored masterworks from your sketch.</p>
          </div>
          
          <button 
            onClick={handleGenerateFinalFive}
            disabled={isGeneratingFinalFive}
            className="group px-10 py-5 bg-white text-slate-900 rounded-[2rem] font-black uppercase text-[12px] tracking-[0.3em] shadow-2xl transition-all flex items-center gap-5 hover:scale-105 hover:bg-indigo-50 disabled:opacity-50 disabled:scale-100"
          >
            {isGeneratingFinalFive ? (
              <>
                <i className="fas fa-brush fa-spin text-indigo-600"></i> Painting Series...
              </>
            ) : (
              <>
                <i className="fas fa-wand-sparkles text-indigo-600 group-hover:rotate-12 transition-transform"></i> Curate 5 Flat Masterworks
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
          {(finalFive.length > 0 ? finalFive : Array(5).fill(null)).map((url, idx) => (
            <div key={idx} className="group relative space-y-5 animate-in fade-in zoom-in duration-700" style={{ animationDelay: `${idx * 150}ms` }}>
              <div className={`aspect-[4/5] rounded-[2.5rem] overflow-hidden border-2 transition-all duration-500 bg-white/5 backdrop-blur-md flex flex-col ${url ? 'border-white/10 hover:border-indigo-400 hover:shadow-[0_0_50px_rgba(99,102,241,0.2)] hover:-translate-y-3' : 'border-white/5 border-dashed items-center justify-center p-8'}`}>
                {url ? (
                  <>
                    <img 
                      src={url} 
                      alt={VARIATION_STYLES[idx]} 
                      className="w-full h-full object-cover cursor-pointer"
                      onClick={() => handleSelectImage(url)}
                    />
                    <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={(e) => { e.stopPropagation(); handleDownloadImage(url, VARIATION_STYLES[idx]); }}
                        className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center text-white hover:bg-white/40 transition-colors border border-white/10"
                      >
                        <i className="fas fa-download text-xs"></i>
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="text-center space-y-4">
                    <div className="w-16 h-16 rounded-full border-4 border-white/5 flex items-center justify-center mx-auto">
                      {isGeneratingFinalFive ? <i className="fas fa-spinner fa-spin text-white/40 text-2xl"></i> : <i className="fas fa-image text-white/10 text-2xl"></i>}
                    </div>
                    <p className="text-[9px] font-black uppercase tracking-widest text-white/20">Canvas #{idx + 1}</p>
                  </div>
                )}
              </div>
              
              <div className="px-4 text-center">
                <h4 className={`text-[11px] font-black uppercase tracking-[0.2em] transition-colors ${url ? 'text-indigo-400' : 'text-slate-600'}`}>
                  {VARIATION_STYLES[idx]}
                </h4>
                {url && <p className="text-[8px] text-slate-500 font-bold uppercase mt-1">Flat Color Style</p>}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* THE CAPSULE COLLECTION SECTION */}
      <section className="bg-white p-10 rounded-[3.5rem] shadow-sm border border-slate-100 space-y-8 no-print overflow-hidden">
        <div className="flex flex-wrap justify-between items-end gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-100 text-amber-700 rounded-full text-[9px] font-black uppercase tracking-widest">
              <i className="fas fa-layer-group"></i> Designer's Moodboard
            </div>
            <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tight">The Capsule Collection</h2>
            <p className="text-slate-500 text-sm font-medium">10 curated directions using strictly 3-5 flat color palettes.</p>
          </div>
          <button 
            onClick={handleGenerateAllCapsules}
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-lg shadow-indigo-100 transition-all flex items-center gap-3"
          >
            <i className="fas fa-wand-sparkles"></i> Curate Full Collection
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {capsuleCollection.map((v, i) => (
            <div key={v.id} className="group relative space-y-3">
              <div className={`relative aspect-square rounded-[2rem] overflow-hidden border-2 transition-all duration-500 ${v.status === 'done' ? 'border-slate-100 group-hover:border-indigo-400 group-hover:shadow-2xl' : 'border-slate-100 bg-slate-50'}`}>
                {v.status === 'done' && v.imageUrl ? (
                  <img 
                    src={v.imageUrl} 
                    alt={v.name} 
                    className="w-full h-full object-cover cursor-pointer" 
                    onClick={() => handleSelectImage(v.imageUrl!)}
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-4">
                    {v.status === 'loading' ? (
                      <i className="fas fa-spinner fa-spin text-indigo-500 text-2xl"></i>
                    ) : (
                      <button 
                        onClick={() => handleGenerateCapsule(i)}
                        className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center hover:bg-indigo-100 transition-colors"
                      >
                        <i className="fas fa-paint-roller text-xs"></i>
                      </button>
                    )}
                  </div>
                )}
              </div>
              <div className="px-2 space-y-1">
                <h4 className="text-[10px] font-black text-slate-800 uppercase tracking-tight">{v.name}</h4>
                <div className="flex gap-1">
                  {v.paletteIds.map(pid => {
                    const m = getMarkerById(pid);
                    return (
                      <div 
                        key={pid} 
                        className="w-3 h-3 rounded-full border border-white shadow-sm" 
                        style={{ backgroundColor: m?.hex }}
                        title={m?.name}
                      ></div>
                    );
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* PINSELMALER Mastery Tutorials */}
      <section 
        ref={tutorialsRef} 
        className={`no-print bg-slate-900 text-white p-10 rounded-[3.5rem] shadow-2xl space-y-10 transition-all duration-700 ${isHighlighting ? 'ring-8 ring-indigo-500/50 scale-[1.02]' : ''}`}
      >
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="space-y-1 text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-600 text-white rounded-full text-[9px] font-black uppercase tracking-widest mb-2">
               <i className="fas fa-graduation-cap"></i> Mastery Academy
            </div>
            <h2 className="text-3xl font-black uppercase tracking-tight">Technical Tutorials</h2>
          </div>
          <div className="flex flex-wrap justify-center gap-2 max-w-lg">
            {MARKER_PALETTE.map(marker => (
              <button
                key={marker.id}
                onClick={() => setActiveTutorialId(marker.id)}
                className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-black transition-all border ${activeTutorialId === marker.id ? 'scale-125 border-white shadow-lg shadow-indigo-500/20 ring-2 ring-white' : 'border-white/10 hover:border-white/40'}`}
                style={{ backgroundColor: marker.hex, color: marker.textColor }}
              >
                {marker.id}
              </button>
            ))}
          </div>
        </div>

        {activeMarker && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-stretch animate-in zoom-in-95 duration-500">
            <div className="bg-white/5 border border-white/10 p-8 rounded-[2.5rem] flex flex-col justify-between space-y-8 backdrop-blur-xl relative overflow-hidden">
               <div className="relative z-10 space-y-6">
                 <div className="flex items-center gap-6">
                    <div 
                      className="w-20 h-20 rounded-3xl flex items-center justify-center text-3xl font-black shadow-2xl border-4 border-white/10"
                      style={{ backgroundColor: activeMarker.hex, color: activeMarker.textColor }}
                    >
                      {activeMarker.id}
                    </div>
                    <div>
                      <h3 className="text-3xl font-black uppercase tracking-tighter">{activeMarker.name}</h3>
                      <p className="text-indigo-400 text-[10px] font-black uppercase tracking-[0.3em]">Brushliner Profile</p>
                    </div>
                 </div>
                 <div className="space-y-4">
                    <div className="space-y-2">
                      <span className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Master Technique</span>
                      <p className="text-lg text-slate-200 leading-relaxed font-medium italic">"{activeMarker.technique}"</p>
                    </div>
                    <div className="space-y-3">
                      <span className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Solid Application</span>
                      <div className="bg-indigo-600/20 border border-indigo-500/20 p-5 rounded-3xl text-sm font-bold leading-relaxed text-indigo-100">
                        {parseBlendingText(activeMarker.blending)}
                      </div>
                    </div>
                 </div>
               </div>
               <div className="relative z-10 pt-4">
                  <a 
                    href={activeMarker.tutorialLink} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="w-full block bg-white text-slate-900 py-4 rounded-2xl font-black uppercase text-[11px] tracking-widest text-center hover:bg-indigo-50 transition-colors shadow-xl"
                  >
                    Launch Video Masterclass <i className="fas fa-external-link-alt ml-2"></i>
                  </a>
               </div>
            </div>

            <div className="bg-indigo-600 p-8 rounded-[2.5rem] flex flex-col justify-center space-y-6 shadow-2xl shadow-indigo-500/10 relative overflow-hidden group">
               <div className="relative z-10 space-y-6">
                 <h4 className="text-sm font-black uppercase tracking-[0.2em] text-indigo-200 flex items-center gap-2">
                    <i className="fas fa-bullseye"></i> Targeted Applications
                 </h4>
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {activeMarker.primaryUses.map((use, i) => (
                      <div key={i} className="bg-white/10 border border-white/5 p-4 rounded-2xl flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full bg-white/40"></div>
                        <span className="text-xs font-bold text-white uppercase tracking-tight">{use}</span>
                      </div>
                    ))}
                 </div>
               </div>
               <div className="relative z-10 p-6 bg-slate-900/40 rounded-3xl border border-white/5 mt-auto">
                 <p className="text-[10px] text-indigo-300 font-bold uppercase tracking-widest mb-2">Pro Tip</p>
                 <p className="text-xs text-slate-300 leading-relaxed italic">
                   "When working with {activeMarker.name}, ensure your paper is heavy-weight (200gsm+) to prevent bleed-through."
                 </p>
               </div>
            </div>
          </div>
        )}
      </section>

      {/* MASTER MARKER LIBRARY */}
      <section className="no-print bg-white p-12 rounded-[4rem] shadow-sm border border-slate-100 space-y-12">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-black uppercase tracking-[0.2em] shadow-sm">
            <i className="fas fa-book-open"></i> Reference Library
          </div>
          <h2 className="text-4xl font-black text-slate-900 uppercase tracking-tighter">Master Marker Library</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {MARKER_PALETTE.map((marker) => (
            <div key={marker.id} className="group bg-slate-50 rounded-[2.5rem] p-6 border border-slate-100 hover:border-indigo-200 hover:bg-white transition-all hover:shadow-xl hover:-translate-y-2">
              <div className="flex items-center gap-4 mb-6">
                <div 
                  onClick={() => handleSwatchClick(marker.id)}
                  className="w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-black shadow-lg border-2 border-white cursor-pointer hover:scale-110 active:scale-95 transition-transform"
                  style={{ backgroundColor: marker.hex, color: marker.textColor }}
                >
                  {marker.id}
                </div>
                <div>
                  <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight">{marker.name}</h4>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Brushliner #{marker.id}</p>
                </div>
              </div>
              <div className="space-y-4 mb-6">
                <div>
                  <span className="text-[9px] font-black uppercase text-indigo-600 tracking-widest block mb-1">Top Applications</span>
                  <div className="flex flex-wrap gap-1.5">
                    {marker.primaryUses.slice(0, 3).map((use, i) => (
                      <span key={i} className="px-2.5 py-1 bg-white border border-slate-200 rounded-full text-[9px] font-bold text-slate-600 uppercase">
                        {use}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <span className="text-[9px] font-black uppercase text-indigo-600 tracking-widest block mb-1">Application Tip</span>
                  <p className="text-[10px] text-slate-400 font-medium leading-relaxed">
                    {parseBlendingText(marker.blending)}
                  </p>
                </div>
              </div>
              <a 
                href={marker.tutorialLink} 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-full py-3 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest text-center block group-hover:bg-indigo-600 transition-colors"
              >
                Watch Tutorial <i className="fas fa-arrow-up-right-from-square ml-1.5"></i>
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* Artist Reflection */}
      <section className="bg-white border-4 border-dashed border-indigo-100 p-8 rounded-[3rem] space-y-6 no-print">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-slate-900 rounded-full flex items-center justify-center text-white shadow-xl">
              <i className="fas fa-feather-pointed"></i>
            </div>
            <div>
              <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">Artist's Reflection</h3>
            </div>
          </div>
        </div>
        <textarea 
          value={userDescription}
          onChange={(e) => setUserDescription(e.target.value)}
          placeholder="Describe the soul of this drawing..."
          className="w-full h-40 bg-slate-50 rounded-[2rem] p-8 text-slate-700 font-medium placeholder:text-slate-300 focus:outline-none focus:ring-4 focus:ring-indigo-50 border border-slate-100 transition-all resize-none italic leading-relaxed"
        ></textarea>
      </section>

      {/* Assignment Guide */}
      <div className="bg-white rounded-3xl shadow-md border border-slate-200 overflow-hidden print-container assignment-table-container" ref={tableRef}>
        <div className="p-6 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
          <h3 className="text-lg font-black text-slate-800">PINSELMALER Assignment Guide</h3>
          <span className="px-3 py-1 bg-indigo-100 text-indigo-700 text-[10px] font-black uppercase rounded-full">24 Colors Optimized</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-100">
                <th className="px-6 py-4">Sketch Region</th>
                <th className="px-6 py-4">Marker Choice</th>
                <th className="px-6 py-4">Identify</th>
                <th className="px-6 py-4 hidden lg:table-cell print:table-cell">Technique</th>
                <th className="px-6 py-4">Blending Tip</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {result.coloringGuide.map((item, idx) => {
                const marker = getMarkerById(item.colorId);
                return (
                  <tr key={idx} className="group hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-black text-slate-800 text-sm capitalize">{item.region}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div 
                          onClick={() => handleSwatchClick(item.colorId)}
                          className="w-10 h-10 rounded-2xl flex items-center justify-center text-xs font-black shadow-md border border-white cursor-pointer hover:scale-125 active:scale-95 transition-all" 
                          style={{ backgroundColor: marker?.hex, color: marker?.textColor }}
                        >
                          {marker?.id}
                        </div>
                        <div className="flex flex-col">
                          <span className="text-slate-900 font-bold text-sm">{marker?.name}</span>
                          <span className="text-[10px] text-slate-400 no-print">{item.reason}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                       <button 
                         onClick={() => handleIdentifyRegion(item.colorId)}
                         className="w-8 h-8 rounded-lg shadow-sm border border-slate-200 transition-all hover:scale-110 active:scale-90 flex items-center justify-center group/btn"
                         style={{ backgroundColor: marker?.hex }}
                         title="Preview where this color is used"
                       >
                         <i className="fas fa-eye text-white text-[10px] opacity-0 group-hover/btn:opacity-100 transition-opacity" style={{ color: marker?.textColor }}></i>
                       </button>
                    </td>
                    <td className="px-6 py-4 text-[11px] text-slate-500 italic hidden lg:table-cell print:table-cell">{marker?.technique}</td>
                    <td className="px-6 py-4">
                      <div className="p-3 bg-indigo-50/30 rounded-2xl text-[11px] font-bold text-slate-700">
                        {marker ? parseBlendingText(marker.blending) : "N/A"}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Print-only Marker Reference */}
      <div className="hidden marker-ref mt-12 border-t pt-8">
        <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest mb-6">PINSELMALER 24-Marker Reference Palette</h3>
        <div className="grid grid-cols-4 gap-4">
          {MARKER_PALETTE.map(marker => (
            <div key={marker.id} className="flex items-center gap-3">
              <div 
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-black border border-slate-200 shadow-sm"
                style={{ backgroundColor: marker.hex, color: marker.textColor }}
              >
                {marker.id}
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-black text-slate-900 uppercase leading-none">{marker.name}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="no-print">
        <ColorPalette />
      </div>
    </div>
  );
};
