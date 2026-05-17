import React, { useState } from "react";
import clsx from "clsx";

export default function SimulatedTool({ title, brand, placeholder }: { title: string, brand: string, placeholder: string }) {
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [complete, setComplete] = useState(false);
  const [val, setVal] = useState("");
  const [info, setInfo] = useState<{title?: string, duration?: number, thumbnail?: string} | null>(null);

  const handleFetch = async () => {
    if (!val) return;
    setLoading(true);
    setProgress(0);
    setComplete(false);
    setInfo(null);

    const interval = setInterval(() => {
      setProgress((p) => {
        const next = p + Math.random() * 15;
        return next >= 90 ? 90 : next;
      });
    }, 200);

    if (brand === "YouTube") {
      try {
        const res = await fetch("/api/yt/info", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: val })
        });
        const data = await res.json();
        clearInterval(interval);
        setProgress(100);
        if (data.error) {
          alert("Error: " + data.error);
        } else {
          setInfo(data);
          setComplete(true);
        }
      } catch (e: any) {
        clearInterval(interval);
        alert("API Error: " + e.message);
      } finally {
        setTimeout(() => setLoading(false), 300);
      }
    } else {
      // Mock for Insta / FB
      setTimeout(() => {
        clearInterval(interval);
        setProgress(100);
        setTimeout(() => {
          setLoading(false);
          setComplete(true);
        }, 300);
      }, 2000);
    }
  };

  const handleDownload = () => {
    if (brand === "YouTube") {
      window.location.href = `/api/yt/download?url=${encodeURIComponent(val)}`;
    } else {
      alert(`Due to Meta's strict anti-scraping policies, ${brand} downloads require extensive backend residential proxy setups. This feature is restricted in the preview environment.`);
    }
  };

  return (
    <div className="tool-container absolute top-16 left-1/2 -translate-x-1/2 w-[90%] max-w-[800px]">
      <h1 className="font-display text-[2.5rem] mb-3 text-white" style={{ textShadow: "0 2px 10px rgba(0,0,0,0.5)" }}>
        {brand} <span className="bg-gradient-to-br from-theme-yellow to-theme-orange bg-clip-text text-transparent">{title}</span>
      </h1>
      <p className="text-gray-400 mb-10 text-[1.05rem] leading-[1.6]">
        {brand === "YouTube" ? "Download high quality video straight to your device." : `Simulated pipeline for saving ${brand} media.`}
      </p>

      <div className="relative mb-8 flex flex-col md:flex-row gap-3">
        <input
          type="text"
          className="w-full bg-black/40 border border-white/10 text-gray-200 px-5 py-4 font-main text-base rounded-[10px] transition-all outline-none focus:border-theme-yellow focus:bg-black/60 shadow-[inset_0_2px_4px_rgba(0,0,0,0.3)] focus:shadow-[inset_0_2px_4px_rgba(0,0,0,0.3),0_0_0_3px_rgba(250, 204, 21,0.1)]"
          placeholder={placeholder}
          value={val}
          onChange={(e) => setVal(e.target.value)}
        />
        <button
          className="cyber-btn-primary px-7 py-4 font-display text-[0.95rem] font-bold rounded-[10px] uppercase tracking-[1px] inline-flex items-center justify-center whitespace-nowrap transition-all"
          onClick={handleFetch}
        >
          {loading ? "Fetching..." : "Fetch"}
        </button>
      </div>

      <div className="mt-8 border-2 border-dashed border-white/10 rounded-xl p-6 text-center min-h-[150px] flex flex-col justify-center items-center bg-black/30 relative overflow-hidden transition-all shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
        
        {!loading && !complete && (
          <div className="text-gray-500 text-base">{brand} Media Preview Awaiting URL...</div>
        )}

        {complete && info && brand === "YouTube" && (
          <div className="flex flex-col items-center">
            {info.thumbnail && <img src={info.thumbnail} className="max-h-[120px] rounded-lg mb-3 shadow-lg" alt="Thumbnail" />}
            <h3 className="text-white mb-1.5 text-lg truncate max-w-full px-4">{info.title}</h3>
            <p className="text-[#aaa]">Duration: {Math.floor(info.duration! / 60)}:{(info.duration! % 60).toString().padStart(2, '0')}</p>
          </div>
        )}

        {complete && !info && (
           <div>
             <h3 className="text-white mb-2.5 text-lg">Media Found: {val.substring(0, 30)}...</h3>
             <p className="text-[#aaa]">Mock Preview (Meta Blocked)</p>
           </div>
        )}

        {loading && (
          <div className="absolute inset-0 bg-black/75 backdrop-blur-[4px] flex flex-col items-center justify-center z-10 rounded-lg text-theme-yellow font-mono text-[0.9rem] uppercase tracking-[2px]">
            <div className="cyber-spinner"></div>
            <div className="mt-2.5">Connecting to API...</div>
            <div className="cyber-progress-container w-4/5">
              <div className="cyber-progress-bar" style={{ width: `${progress}%` }}></div>
            </div>
          </div>
        )}
      </div>

      {complete && (
        <div className="text-center mt-5 flex justify-center gap-2.5 animate-[slideUpFade_0.5s_ease]">
          {brand !== "YouTube" && <button className="bg-white/5 text-white border border-white/10 px-7 py-4 font-display text-[0.95rem] font-bold rounded-[10px] uppercase tracking-[1px] hover:bg-white/10 transition-all" onClick={handleDownload}>360p</button>}
          {brand !== "YouTube" && <button className="cyber-btn-primary px-7 py-4 font-display text-[0.95rem] font-bold rounded-[10px] uppercase tracking-[1px]" onClick={handleDownload}>720p</button>}
          <button className="cyber-btn-orange px-7 py-4 font-display text-[0.95rem] font-bold rounded-[10px] uppercase tracking-[1px]" onClick={handleDownload}>{brand === "YouTube" ? "Download Now (Highest)" : "1080p"}</button>
        </div>
      )}

    </div>
  );
}
