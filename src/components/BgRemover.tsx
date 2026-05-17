import React, { useRef, useState } from "react";
// We need to dynamically import @imgly/background-removal inside the click handler to avoid breaking SSR/Vite dev if it relies on browser globals

export default function BgRemover() {
  const [file, setFile] = useState<File | null>(null);
  const [previewSrc, setPreviewSrc] = useState<string | null>(null);
  const [originalImage, setOriginalImage] = useState<HTMLImageElement | null>(null);
  const [transparentImage, setTransparentImage] = useState<HTMLImageElement | null>(null);

  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [mode, setMode] = useState<"transparent" | "white" | "blur" | "color" | "customImg">("transparent");
  const [customColor, setCustomColor] = useState("#ff0000");
  const [customBgImage, setCustomBgImage] = useState<HTMLImageElement | null>(null);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setTransparentImage(null);
    setMode("transparent");

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        setOriginalImage(img);
        setPreviewSrc(event.target?.result as string);
      };
      if (event.target?.result) {
        img.src = event.target.result as string;
      }
    };
    reader.readAsDataURL(selectedFile);
  };

  const handleCustomBgUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        setCustomBgImage(img);
        setMode("customImg");
      };
      if (event.target?.result) {
        img.src = event.target.result as string;
      }
    };
    reader.readAsDataURL(selectedFile);
  };

  const renderCanvas = () => {
    if (!originalImage || !transparentImage || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const maxWidth = 800;
    let width = originalImage.width;
    let height = originalImage.height;
    if (width > maxWidth) {
      height = height * (maxWidth / width);
      width = maxWidth;
    }

    canvas.width = width;
    canvas.height = height;
    ctx.clearRect(0, 0, width, height);

    if (mode === "white") {
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, width, height);
    } else if (mode === "blur") {
      ctx.filter = "blur(10px)";
      ctx.drawImage(originalImage, 0, 0, width, height);
      ctx.filter = "none";
    } else if (mode === "color") {
      ctx.fillStyle = customColor;
      ctx.fillRect(0, 0, width, height);
    } else if (mode === "customImg" && customBgImage) {
      const imgRatio = customBgImage.width / customBgImage.height;
      const canvasRatio = width / height;
      let drawWidth, drawHeight, offsetX = 0, offsetY = 0;

      if (imgRatio > canvasRatio) {
        drawHeight = height;
        drawWidth = customBgImage.width * (height / customBgImage.height);
        offsetX = (width - drawWidth) / 2;
      } else {
        drawWidth = width;
        drawHeight = customBgImage.height * (width / customBgImage.width);
        offsetY = (height - drawHeight) / 2;
      }
      ctx.drawImage(customBgImage, offsetX, offsetY, drawWidth, drawHeight);
    }

    // Draw AI extracted cutout on top
    ctx.drawImage(transparentImage, 0, 0, width, height);
  };

  React.useEffect(() => {
    if (transparentImage) {
      renderCanvas();
    }
  }, [mode, customColor, customBgImage, transparentImage]);

  const handleRemoveBg = async () => {
    if (!file && !originalImage) return;
    setLoading(true);
    setProgress(0);

    const interval = setInterval(() => {
      setProgress((p) => {
        const next = p + Math.random() * 15;
        return next >= 90 ? 90 : next;
      });
    }, 300);

    try {
      const { removeBackground } = await import("@imgly/background-removal");
      const config = {
        publicPath: "https://static.imgly.com/@imgly/background-removal/1.5.5/dist/"
      };
      // For local files we can pass it directly and use default blob
      const transparentBlob = await removeBackground(file || originalImage!.src, config);
      const url = URL.createObjectURL(transparentBlob);
      const newImg = new Image();
      newImg.onload = () => {
        setTransparentImage(newImg);
        clearInterval(interval);
        setProgress(100);
        setTimeout(() => setLoading(false), 300);
      };
      newImg.src = url;
    } catch (err: any) {
      console.error(err);
      alert("AI Background Removal failed: " + err.message);
      clearInterval(interval);
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!canvasRef.current) return;
    const a = document.createElement("a");
    a.href = canvasRef.current.toDataURL("image/png");
    a.download = `nexus_bg_removed_${Date.now()}.png`;
    a.click();
  };

  const btnClasses = "px-3 py-1.5 font-display text-[0.85rem] font-bold rounded-[8px] cursor-pointer transition-all border";

  return (
    <div className="tool-container absolute top-16 left-1/2 -translate-x-1/2">
      <h1 className="font-display text-[2.5rem] mb-3 text-white" style={{ textShadow: "0 2px 10px rgba(0,0,0,0.5)" }}>
        Background <span className="bg-gradient-to-br from-theme-yellow to-theme-orange bg-clip-text text-transparent">Remover</span>
      </h1>
      <p className="text-gray-400 mb-10 text-[1.05rem] leading-[1.6] max-w-[80%]">
        Uses cutting edge AI via @imgly/background-removal to achieve perfect cutouts right in your browser.
      </p>

      <label className="upload-zone border-theme-orange hover:bg-theme-orange/5">
        <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} onClick={(e) => ((e.target as HTMLInputElement).value = "")} />
        <div className="text-gray-400">
          {file ? (
            <>
              <span className="text-theme-yellow">Ready: {file.name}</span><br />
              <span className="text-[0.8rem]">Click to change</span>
            </>
          ) : (
            "Upload Image to Remove Background"
          )}
        </div>
      </label>

      <div className="flex flex-wrap justify-center gap-2.5 mt-4 items-center">
        <button onClick={() => setMode("transparent")} className={`${btnClasses} ${mode === "transparent" ? "border-theme-orange text-theme-orange" : "border-[#444] text-white"}`}>Transparent</button>
        <button onClick={() => setMode("white")} className={`${btnClasses} ${mode === "white" ? "border-theme-orange text-theme-orange" : "border-[#444] text-white"}`}>White</button>
        <button onClick={() => setMode("blur")} className={`${btnClasses} ${mode === "blur" ? "border-theme-orange text-theme-orange" : "border-[#444] text-white"}`}>Blur</button>
        
        <div className="flex items-center gap-1.5 border border-white/10 px-2 py-0.5 rounded-lg bg-white/5">
          <span className="text-[0.8rem] text-gray-400">Color</span>
          <input type="color" value={customColor} onChange={(e) => { setCustomColor(e.target.value); setMode("color"); }} className="w-[25px] h-[25px] cursor-pointer bg-transparent border-none p-0 outline-none shadow-none" />
        </div>

        <label className="relative inline-block m-0 cursor-pointer">
          <div className={`${btnClasses} ${mode === "customImg" ? "border-theme-orange text-theme-orange" : "border-[#444] text-white"}`}>
            {customBgImage ? "Img Loaded" : "Custom Img"}
          </div>
          <input type="file" accept="image/*" className="hidden" onChange={handleCustomBgUpload} onClick={(e) => ((e.target as HTMLInputElement).value = "")} />
        </label>
      </div>

      <div className="mt-8 border-2 border-dashed border-white/10 rounded-xl p-6 text-center min-h-[150px] flex flex-col justify-center items-center relative overflow-hidden transition-all" style={{ background: "repeating-conic-gradient(#222 0% 25%, transparent 0% 50%) 50% / 20px 20px" }}>
        
        {!transparentImage && !previewSrc && !loading && (
          <div className="text-gray-500 text-base flex flex-col items-center gap-3">
            Transparent Preview Will Appear Here
          </div>
        )}

        {previewSrc && !transparentImage && !loading && (
          <div className="flex flex-col items-center">
            <img src={previewSrc} className="max-h-[120px] rounded-lg mb-2.5 block" alt="Original" />
            <div className="text-white">Image Loaded. Click 'Remove Magic' to process using AI.</div>
          </div>
        )}

        <canvas ref={canvasRef} className={`max-w-full rounded-lg shadow-[0_10px_30px_rgba(0,0,0,0.5)] mx-auto ${transparentImage ? "block" : "hidden"}`}></canvas>

        {loading && (
          <div className="absolute inset-0 bg-black/75 backdrop-blur-[4px] flex flex-col items-center justify-center z-10 rounded-lg text-theme-yellow font-mono text-[0.9rem] uppercase tracking-[2px]">
            <div className="cyber-spinner"></div>
            <div className="mt-2.5">Initializing AI Models...</div>
            <div className="cyber-progress-container w-4/5">
              <div className="cyber-progress-bar" style={{ width: `${progress}%` }}></div>
            </div>
          </div>
        )}
      </div>

      <div className="mt-5 text-center flex justify-center gap-2.5">
        {!transparentImage ? (
          <button
            className="cyber-btn-orange px-7 py-4 font-display text-[0.95rem] font-bold rounded-[10px] uppercase tracking-[1px] inline-flex items-center justify-center whitespace-nowrap disabled:opacity-50"
            onClick={handleRemoveBg}
            disabled={!file || loading}
          >
            {loading ? "Processing AI..." : "Remove Magic"}
          </button>
        ) : (
          <button
            className="cyber-btn-primary px-7 py-4 font-display text-[0.95rem] font-bold rounded-[10px] uppercase tracking-[1px] inline-flex items-center justify-center whitespace-nowrap"
            onClick={handleDownload}
          >
            Download PNG
          </button>
        )}
      </div>
    </div>
  );
}
