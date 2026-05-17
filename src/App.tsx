import React, { useState } from "react";
import YoutubeThumb from "./components/YoutubeThumb";
import ImageEnhance from "./components/ImageEnhance";
import BgRemover from "./components/BgRemover";
import SimulatedTool from "./components/SimulatedTool";
import MemeMaker from "./components/MemeMaker";
import ChatWidget from "./components/ChatWidget";
import { MonitorPlay } from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState("youtube-thumb");

  const tabs = [
    { id: "youtube-thumb", label: "YT Thumbnail" },
    { id: "image-enhance", label: "Enhancer" },
    { id: "bg-remover", label: "BG Remover" },
    { id: "yt-saver", label: "YT Video" },
    { id: "insta-dl", label: "Instagram Feed" },
    { id: "fb-dl", label: "FB Video" },
    { id: "meme-maker", label: "Meme Maker" },
  ];

  return (
    <>
      <div className="particles"></div>

      <nav className="bg-[#0a0a0a]/80 backdrop-blur-md border-b border-white/10 px-[5%] py-[1.2rem] flex flex-col md:flex-row justify-between md:items-center sticky top-0 z-[100] gap-[15px] md:gap-0">
        <div className="flex items-center gap-2 font-display text-[1.8rem] font-black uppercase tracking-[2px]" style={{ textShadow: "0 0 20px rgba(250, 204, 21, 0.15)" }}>
          <MonitorPlay className="w-8 h-8 text-theme-yellow" />
          <div>
            <span className="bg-gradient-to-br from-theme-yellow to-theme-orange bg-clip-text text-transparent">MultiMedia</span>
            <span className="text-white">.app</span>
          </div>
        </div>
        <div className="flex gap-[10px] overflow-x-auto pb-[2px] md:pb-0 justify-start w-full md:w-auto scrollbar-hide snap-x snap-mandatory">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`snap-start px-5 py-2.5 rounded-lg cursor-pointer transition-all whitespace-nowrap border font-main tracking-[0.5px] text-[0.9rem] ${
                activeTab === tab.id
                  ? "nav-item-active"
                  : "text-[#9ca3af] border-transparent bg-transparent font-medium hover:text-white hover:bg-white/5 hover:border-white/10"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </nav>

      <main className="flex-1 py-[4rem] px-[1rem] md:py-[2rem] flex justify-center items-start min-h-[100vh] pb-[10rem] relative">
        {activeTab === "youtube-thumb" && <YoutubeThumb />}
        {activeTab === "image-enhance" && <ImageEnhance />}
        {activeTab === "bg-remover" && <BgRemover />}
        {activeTab === "yt-saver" && <SimulatedTool title="Video Saver" brand="YouTube" placeholder="Paste YouTube link here..." />}
        {activeTab === "insta-dl" && <SimulatedTool title="Downloader" brand="Instagram" placeholder="Paste Instagram Reel or Post link..." />}
        {activeTab === "fb-dl" && <SimulatedTool title="Video Saver" brand="Facebook" placeholder="Paste Facebook Video link..." />}
        {activeTab === "meme-maker" && <MemeMaker />}
      </main>

      <ChatWidget />

      <footer className="border-t border-white/10 bg-[#0a0a0a]/90 pt-[4rem] pb-[2rem] px-[5%] mt-20 relative z-10 w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-[1200px] mx-auto mb-12 text-center md:text-left">
          <div className="flex flex-col items-center md:items-start">
            <div className="flex items-center gap-2 mb-4">
              <MonitorPlay className="w-6 h-6 text-theme-yellow" />
              <h3 className="font-display text-white text-[1.2rem] m-0">MultiMedia.app</h3>
            </div>
            <p className="text-gray-400 text-[0.9rem] leading-[1.6] mb-2">The ultimate cyberpunk multimedia toolkit. Completely free and built for the modern edge.</p>
            <div className="inline-flex items-center gap-2 bg-theme-yellow/10 border border-theme-yellow/20 px-3 py-2 rounded-md text-theme-yellow text-[0.85rem] font-semibold mt-4">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
              256-Bit SSL Secured
            </div>
          </div>
          <div>
            <h3 className="font-display text-white mb-4 text-[1.2rem]">100% Secure</h3>
            <p className="text-gray-400 text-[0.9rem] leading-[1.6] mb-2"><svg className="inline-block mr-2 text-theme-yellow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg> Zero Data Tracking</p>
            <p className="text-gray-400 text-[0.9rem] leading-[1.6] mb-2"><svg className="inline-block mr-2 text-theme-yellow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg> Local Browser Processing</p>
            <p className="text-gray-400 text-[0.9rem] leading-[1.6] mb-2"><svg className="inline-block mr-2 text-theme-yellow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg> No files uploaded to servers</p>
          </div>
        </div>

        <div className="max-w-[1200px] mx-auto text-center md:text-left mb-8 border-t border-white/5 pt-8">
            <h3 className="font-display text-white mb-4 text-[1.1rem]">Claims & Usage</h3>
            <p className="text-gray-400 text-[0.9rem] leading-[1.6] mb-1"><svg className="inline-block mr-2 text-theme-yellow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg> For personal use only.</p>
            <p className="text-gray-400 text-[0.9rem] leading-[1.6] mb-1"><svg className="inline-block mr-2 text-theme-yellow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg> Do not use for copyrighted materials without permission.</p>
            <p className="text-gray-400 text-[0.9rem] leading-[1.6] mb-1"><svg className="inline-block mr-2 text-theme-yellow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg> Generated content is completely client-side.</p>
        </div>

        <div className="text-center pt-8 border-t border-white/5 font-display text-gray-500 text-[0.85rem] tracking-[1px]">
          <p>&copy; 2026 MultiMedia.app. Designed & Created by <span className="bg-gradient-to-br from-theme-yellow to-theme-orange bg-clip-text text-transparent font-bold">Mahad Uddin</span>.</p>
        </div>
      </footer>
    </>
  );
}
