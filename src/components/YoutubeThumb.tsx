import React, { useState } from "react";
import { Download } from "lucide-react";

export default function YoutubeThumb() {
  const [url, setUrl] = useState("");
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);

  function getYouTubeId(url: string) {
    const regExp = /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|shorts\/))([\w-]{11})/;
    const match = url.match(regExp);
    return match ? match[1] : null;
  }

  const handleExtract = () => {
    const videoId = getYouTubeId(url);
    if (!videoId) {
      setError(true);
      setThumbnailUrl(null);
      return;
    }
    setError(false);
    setLoading(true);
    setProgress(0);
    setThumbnailUrl(null);

    // Simulate progress
    const interval = setInterval(() => {
      setProgress((p) => {
        const next = p + Math.random() * 15;
        return next >= 90 ? 90 : next;
      });
    }, 150);

    setTimeout(() => {
      clearInterval(interval);
      setProgress(100);
      setTimeout(() => {
        setLoading(false);
        setThumbnailUrl(`https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`);
      }, 300);
    }, 1500);
  };

  const handleDownload = async () => {
    if (!thumbnailUrl) return;
    try {
      const response = await fetch(thumbnailUrl);
      const blob = await response.blob();
      const objectUrl = window.URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.style.display = "none";
      a.href = objectUrl;
      a.download = `yt_thumbnail_${Date.now()}.jpg`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(objectUrl);
      document.body.removeChild(a);
    } catch (err) {
      const a = document.createElement("a");
      a.style.display = "none";
      a.href = thumbnailUrl;
      a.target = "_blank";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  return (
    <div className="tool-container absolute top-16 left-1/2 -translate-x-1/2">
      <h1 className="font-display text-[2.5rem] mb-3 text-white" style={{ textShadow: "0 2px 10px rgba(0,0,0,0.5)" }}>
        YouTube <span className="bg-gradient-to-br from-theme-yellow to-theme-orange bg-clip-text text-transparent">Thumbnail</span> Downloader
      </h1>
      <p className="text-gray-400 mb-10 text-[1.05rem] leading-[1.6] max-w-[80%]">
        Paste any YouTube URL to instantly extract and download its HD thumbnail.
      </p>

      <div className="relative mb-8 flex flex-col md:flex-row gap-3">
        <input
          type="text"
          className="w-full bg-black/40 border border-white/10 text-gray-200 px-5 py-4 font-main text-base rounded-[10px] transition-all outline-none focus:border-theme-yellow focus:bg-black/60 shadow-[inset_0_2px_4px_rgba(0,0,0,0.3)] focus:shadow-[inset_0_2px_4px_rgba(0,0,0,0.3),0_0_0_3px_rgba(250, 204, 21,0.1)]"
          placeholder="https://www.youtube.com/watch?v=..."
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
        <button
          className="cyber-btn-primary px-7 py-4 font-display text-[0.95rem] font-bold rounded-[10px] uppercase tracking-[1px] inline-flex items-center justify-center whitespace-nowrap transition-all"
          onClick={handleExtract}
        >
          Extract
        </button>
      </div>

      {error && (
        <div className="text-rose-500 mt-2 text-[0.9rem] text-center bg-rose-500/10 p-2.5 rounded-md border border-rose-500/20 mb-4 animate-[slideUpFade_0.3s_ease]">
          Invalid YouTube URL. Please try again.
        </div>
      )}

      <div className="mt-8 border-2 border-dashed border-white/10 rounded-xl p-6 text-center min-h-[280px] flex flex-col justify-center items-center bg-black/30 relative overflow-hidden transition-all shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
        {!thumbnailUrl && !loading && (
          <div className="text-gray-500 text-base flex flex-col items-center gap-3">
            <svg className="w-12 h-12 opacity-60 mb-2" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z" />
            </svg>
            Awaiting Video URL...
          </div>
        )}

        {thumbnailUrl && !loading && (
          <img
            src={thumbnailUrl}
            alt="Thumbnail Preview"
            className="max-w-full rounded-lg animate-[slideUpFade_0.5s_ease] shadow-[0_10px_30px_rgba(0,0,0,0.5)]"
            onError={(e) => {
              const prevUrl = (e.target as HTMLImageElement).src;
              if (prevUrl.includes("maxresdefault")) {
                (e.target as HTMLImageElement).src = prevUrl.replace("maxresdefault", "hqdefault");
              }
            }}
          />
        )}

        {loading && (
          <div className="absolute inset-0 bg-black/75 backdrop-blur-[4px] flex flex-col items-center justify-center z-10 rounded-lg text-theme-yellow font-mono text-[0.9rem] uppercase tracking-[2px]">
            <div className="cyber-spinner"></div>
            <div className="mt-2.5">Extracting Frame...</div>
            <div className="cyber-progress-container w-4/5">
              <div className="cyber-progress-bar" style={{ width: `${progress}%` }}></div>
            </div>
          </div>
        )}
      </div>

      {thumbnailUrl && !loading && (
        <div className="mt-8 flex justify-center gap-4 animate-[slideUpFade_0.5s_ease]">
          <button
            className="cyber-btn-orange px-7 py-4 font-display text-[0.95rem] font-bold rounded-[10px] uppercase tracking-[1px] inline-flex items-center justify-center gap-2 whitespace-nowrap transition-all"
            onClick={handleDownload}
          >
            <Download className="w-[18px] h-[18px]" />
            Download HD Image
          </button>
        </div>
      )}
    </div>
  );
}
