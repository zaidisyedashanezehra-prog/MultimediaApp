import React, { useRef, useState, useEffect } from "react";
import { Download } from "lucide-react";

export default function ImageEnhance() {
  const [file, setFile] = useState<File | null>(null);
  const [originalImage, setOriginalImage] = useState<HTMLImageElement | null>(null);
  const [enhancedDataUrl, setEnhancedDataUrl] = useState<string | null>(null);
  
  const [brightness, setBrightness] = useState(105);
  const [contrast, setContrast] = useState(115);
  const [saturation, setSaturation] = useState(120);
  const [blur, setBlur] = useState(0);

  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showControls, setShowControls] = useState(false);

  const beforeCanvasRef = useRef<HTMLCanvasElement>(null);
  const afterCanvasRef = useRef<HTMLCanvasElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setShowControls(false);
    setEnhancedDataUrl(null);
    setBrightness(105);
    setContrast(115);
    setSaturation(120);
    setBlur(0);

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        setOriginalImage(img);
        
        // draw before
        if (beforeCanvasRef.current) {
          const bctx = beforeCanvasRef.current.getContext("2d");
          if (bctx) {
            beforeCanvasRef.current.width = img.width;
            beforeCanvasRef.current.height = img.height;
            bctx.drawImage(img, 0, 0);
          }
        }
      };
      if (event.target?.result) {
        img.src = event.target.result as string;
      }
    };
    reader.readAsDataURL(selectedFile);
  };

  const applyEnhancements = () => {
    if (!originalImage || !afterCanvasRef.current) return;
    const canvas = afterCanvasRef.current;
    const actx = canvas.getContext("2d");
    if (!actx) return;

    canvas.width = originalImage.width;
    canvas.height = originalImage.height;

    // Use standard percentage strings since they represent 0-N
    actx.filter = `contrast(${contrast}%) saturate(${saturation}%) brightness(${brightness}%) blur(${blur}px)`;
    actx.clearRect(0, 0, canvas.width, canvas.height);
    actx.drawImage(originalImage, 0, 0);

    setEnhancedDataUrl(canvas.toDataURL("image/png"));
  };

  useEffect(() => {
    if (showControls) applyEnhancements();
  }, [brightness, contrast, saturation, blur, showControls]);

  const handleEnhance = () => {
    if (!originalImage) return;
    setLoading(true);
    setProgress(0);

    const interval = setInterval(() => {
      setProgress((p) => {
        const next = p + Math.random() * 15;
        return next >= 90 ? 90 : next;
      });
    }, 200);

    setTimeout(() => {
      clearInterval(interval);
      setProgress(100);
      setTimeout(() => {
        setLoading(false);
        setShowControls(true);
      }, 300);
    }, 2000);
  };

  return (
    <div className="tool-container absolute top-16 left-1/2 -translate-x-1/2">
      <h1 className="font-display text-[2.5rem] mb-3 text-white" style={{ textShadow: "0 2px 10px rgba(0,0,0,0.5)" }}>
        AI <span className="bg-gradient-to-br from-theme-yellow to-theme-orange bg-clip-text text-transparent">Image</span> Enhancer
      </h1>
      <p className="text-gray-400 mb-10 text-[1.05rem] leading-[1.6] max-w-[80%]">
        Client-side simulated enhancement using advanced canvas filters.
      </p>

      <label className="upload-zone border-theme-yellow hover:bg-theme-yellow/5">
        <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} onClick={(e) => ((e.target as HTMLInputElement).value = "")} />
        <svg className="mx-auto w-10 h-10 mb-2.5 text-theme-yellow" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
        <div className="text-gray-400">
          {file ? `Loaded: ${file.name}` : "Drag & Drop or Click to Upload Image"}
        </div>
      </label>

      {showControls && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-[15px] mt-5">
          <div>
            <label className="text-gray-400 text-[0.85rem]">Brightness: <span>{brightness}</span>%</label>
            <input type="range" min="0" max="200" value={brightness} onChange={e => setBrightness(Number(e.target.value))} className="w-[100%]" />
          </div>
          <div>
            <label className="text-gray-400 text-[0.85rem]">Contrast: <span>{contrast}</span>%</label>
            <input type="range" min="0" max="200" value={contrast} onChange={e => setContrast(Number(e.target.value))} className="w-[100%]" />
          </div>
          <div>
            <label className="text-gray-400 text-[0.85rem]">Saturation: <span>{saturation}</span>%</label>
            <input type="range" min="0" max="300" value={saturation} onChange={e => setSaturation(Number(e.target.value))} className="w-[100%]" />
          </div>
          <div>
            <label className="text-gray-400 text-[0.85rem]">Blur: <span>{blur}</span>px</label>
            <input type="range" min="0" max="20" value={blur} onChange={e => setBlur(Number(e.target.value))} className="w-[100%]" />
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        <div className="bg-black/40 border border-white/10 rounded-xl p-6 text-center transition-transform hover:-translate-y-[5px]">
          <div className="w-[100%] h-[180px] bg-black rounded-lg mb-3 flex items-center justify-center text-gray-500 shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)] p-0 overflow-hidden relative">
            {originalImage && <span className="absolute z-[1] bg-black/50 px-1.5 py-0.5 top-1.5 left-1.5 rounded text-white text-xs">Original</span>}
            <canvas ref={beforeCanvasRef} className="w-[100%] h-[100%] object-cover"></canvas>
            {!originalImage && <span>Original</span>}
          </div>
          <div className="text-gray-400 text-[0.8rem]">Before</div>
        </div>
        <div className="bg-black/40 border border-theme-yellow rounded-xl p-6 text-center transition-transform hover:-translate-y-[5px] relative">
          <div className="w-[100%] h-[180px] bg-theme-yellow/10 rounded-lg mb-3 flex items-center justify-center text-gray-500 shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)] p-0 overflow-hidden relative">
            {enhancedDataUrl && <span className="absolute z-[1] bg-black/50 px-1.5 py-0.5 top-1.5 left-1.5 rounded text-theme-yellow text-xs">Enhanced</span>}
            <canvas ref={afterCanvasRef} className={`w-[100%] h-[100%] object-cover ${enhancedDataUrl ? 'block' : 'hidden'}`}></canvas>
            {!enhancedDataUrl && <span>Enhanced</span>}
          </div>
          <div className="text-theme-yellow text-[0.8rem]">After</div>
          
          {loading && (
            <div className="absolute inset-0 bg-black/75 backdrop-blur-[4px] flex flex-col items-center justify-center z-10 rounded-xl text-theme-yellow font-mono text-[0.9rem] uppercase tracking-[2px]">
              <div className="cyber-spinner"></div>
              <div className="mt-2.5">Enhancing Image...</div>
              <div className="cyber-progress-container w-4/5">
                <div className="cyber-progress-bar" style={{ width: `${progress}%` }}></div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="text-center mt-5 flex justify-center gap-2.5">
        {!showControls ? (
          <button
            className="cyber-btn-primary px-7 py-4 font-display text-[0.95rem] font-bold rounded-[10px] uppercase tracking-[1px] inline-flex items-center justify-center whitespace-nowrap"
            onClick={handleEnhance}
          >
            Start Enhancement
          </button>
        ) : (
          <button
            className="cyber-btn-orange px-7 py-4 font-display text-[0.95rem] font-bold rounded-[10px] uppercase tracking-[1px] inline-flex items-center justify-center whitespace-nowrap"
            onClick={() => {
              if (!enhancedDataUrl) return;
              const a = document.createElement("a");
              a.href = enhancedDataUrl;
              a.download = `nexus_enhanced_${Date.now()}.png`;
              a.click();
            }}
          >
            Download
          </button>
        )}
      </div>
    </div>
  );
}
