import React, { useRef, useState, useEffect } from "react";
import { Download } from "lucide-react";

export default function MemeMaker() {
  const [file, setFile] = useState<File | null>(null);
  const [customImage, setCustomImage] = useState<HTMLImageElement | null>(null);
  const [topText, setTopText] = useState("");
  const [bottomText, setBottomText] = useState("");
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    handleFile(selectedFile);
  };

  const handleFile = (selectedFile?: File) => {
    if (!selectedFile) return;

    if (!selectedFile.type.startsWith("image/")) {
      alert("Please upload a valid image file.");
      return;
    }

    setFile(selectedFile);

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        setCustomImage(img);
      };
      if (event.target?.result) {
        img.src = event.target.result as string;
      }
    };
    reader.readAsDataURL(selectedFile);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const drawMeme = () => {
    if (!customImage || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const maxWidth = 800;
    let width = customImage.width;
    let height = customImage.height;

    if (width > maxWidth) {
      const ratio = maxWidth / width;
      width = maxWidth;
      height = height * ratio;
    }

    canvas.width = width;
    canvas.height = height;

    ctx.drawImage(customImage, 0, 0, width, height);

    const topT = topText.toUpperCase();
    const botT = bottomText.toUpperCase();

    const maxTextLength = Math.max(topT.length, botT.length, 10);
    // Base size is width/10, but scale down if text is very long
    let fontSize = Math.floor(width / Math.max(10, maxTextLength * 0.5));
    if (fontSize > 100) fontSize = 100;

    ctx.font = `900 ${fontSize}px Impact, 'Orbitron', sans-serif`;
    ctx.fillStyle = "white";
    ctx.strokeStyle = "black";
    ctx.lineWidth = Math.floor(fontSize / 15);
    ctx.textAlign = "center";
    ctx.textBaseline = "top";

    if (topT) {
      ctx.strokeText(topT, width / 2, 10);
      ctx.fillText(topT, width / 2, 10);
    }

    if (botT) {
      ctx.textBaseline = "bottom";
      ctx.strokeText(botT, width / 2, height - 10);
      ctx.fillText(botT, width / 2, height - 10);
    }
  };

  useEffect(() => {
    drawMeme();
  }, [customImage, topText, bottomText]);

  const handleAiGenerate = async () => {
    if (!customImage) {
      alert("Please upload an image first!");
      return;
    }
    setLoading(true);
    setProgress(0);

    const interval = setInterval(() => {
      setProgress((p) => {
        const next = p + Math.random() * 15;
        return next >= 90 ? 90 : next;
      });
    }, 200);

    try {
      const response = await fetch("/api/meme-generate", { method: "POST" });
      const data = await response.json();
      if (data.topText !== undefined || data.bottomText !== undefined) {
        setTopText(data.topText || "");
        setBottomText(data.bottomText || "");
      }
    } catch (err) {
      console.error("Failed to generate meme:", err);
      alert("AI generation failed. Please try again.");
    } finally {
      clearInterval(interval);
      setProgress(100);
      setTimeout(() => setLoading(false), 300);
    }
  };

  const handleDownload = () => {
    if (!canvasRef.current) return;
    const dataUrl = canvasRef.current.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = `cyber_meme_${Date.now()}.png`;
    a.click();
  };

  return (
    <div className="tool-container absolute top-16 left-1/2 -translate-x-1/2">
      <h1 className="font-display text-[2.5rem] mb-3 text-white" style={{ textShadow: "0 2px 10px rgba(0,0,0,0.5)" }}>
        Cyber <span className="bg-gradient-to-br from-theme-yellow to-theme-orange bg-clip-text text-transparent">Meme</span> Maker
      </h1>
      <p className="text-gray-400 mb-10 text-[1.05rem] leading-[1.6] max-w-[80%]">
        Upload an image and add text to generate custom memes, or use AI.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-[1fr_1.5fr] gap-8 mt-8">
        <div>
          <label 
            className="upload-zone p-8 mb-5 border-theme-yellow hover:bg-theme-yellow/5"
            onDrop={handleDrop}
            onDragOver={handleDragOver}
          >
            <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} onClick={(e) => ((e.target as HTMLInputElement).value = "")} />
            <svg className="mx-auto w-10 h-10 mb-2.5 text-theme-yellow" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
            <div className="text-gray-400">
              {file ? (
                <span>Loaded: <span className="text-theme-yellow">{file.name}</span></span>
              ) : "Drag & Drop or Click to Upload Image"}
            </div>
          </label>

          {customImage && (
            <div className="flex flex-col gap-4">
              <div>
                <label className="text-gray-400 text-[0.85rem] mb-1 block">Top Text</label>
                <input type="text" placeholder="Enter top text..." value={topText} onChange={(e) => setTopText(e.target.value)} className="w-[100%] bg-black/40 border border-white/10 text-gray-200 px-5 py-3 font-main text-sm rounded-[10px] outline-none focus:border-theme-yellow focus:bg-black/60 shadow-[inset_0_2px_4px_rgba(0,0,0,0.3)] transition-all" />
              </div>
              <div>
                <label className="text-gray-400 text-[0.85rem] mb-1 block">Bottom Text</label>
                <input type="text" placeholder="Enter bottom text..." value={bottomText} onChange={(e) => setBottomText(e.target.value)} className="w-[100%] bg-black/40 border border-white/10 text-gray-200 px-5 py-3 font-main text-sm rounded-[10px] outline-none focus:border-theme-yellow focus:bg-black/60 shadow-[inset_0_2px_4px_rgba(0,0,0,0.3)] transition-all" />
              </div>
              <button 
                className="bg-transparent border border-theme-accent text-theme-accent px-5 py-3 font-display text-[0.95rem] font-bold rounded-[8px] uppercase tracking-[1px] hover:bg-theme-accent/10 transition-all flex justify-center items-center gap-2"
                onClick={handleAiGenerate}
                disabled={loading}
              >
                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>
                {loading ? "Generating..." : "Auto-Generate Random"}
              </button>

              <button 
                className="cyber-btn-primary px-7 py-3 mt-2 font-display text-[0.95rem] font-bold rounded-[8px] uppercase tracking-[1px]"
                onClick={handleDownload}
              >
                Download Meme
              </button>
            </div>
          )}
        </div>

        <div>
           <div className="min-h-[400px] p-0 rounded-xl flex items-center justify-center overflow-hidden border border-white/10 relative" style={{ background: "repeating-conic-gradient(#1a1a1a 0% 25%, transparent 0% 50%) 50% / 20px 20px" }}>
              <canvas ref={canvasRef} className={`max-w-full max-h-[500px] object-contain shadow-[0_10px_40px_rgba(0,0,0,0.8)] ${customImage ? 'block' : 'hidden'}`}></canvas>
              {!customImage && <div className="text-[#666] text-center absolute">Your meme will appear here</div>}

              {loading && (
                <div className="absolute inset-0 bg-black/75 backdrop-blur-[4px] flex flex-col items-center justify-center z-10 rounded-xl text-theme-yellow font-mono text-[0.9rem] uppercase tracking-[2px]">
                  <div className="cyber-spinner"></div>
                  <div className="mt-2.5">Generating Meme AI...</div>
                  <div className="cyber-progress-container w-4/5">
                    <div className="cyber-progress-bar" style={{ width: `${progress}%` }}></div>
                  </div>
                </div>
              )}
           </div>
        </div>
      </div>
    </div>
  );
}
