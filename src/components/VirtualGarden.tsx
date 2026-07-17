import React, { useState } from "react";
import { Trees, Flower2, Droplet, Sun, Sparkles, Award } from "lucide-react";
import { GardenPlant } from "../types";

interface VirtualGardenProps {
  plants: GardenPlant[];
  healthPoints: number;
  onSpendPoints: (pts: number) => void;
  onWaterPlant: (id: string) => void;
  onAddHealthPoint: (pts: number) => void;
}

export default function VirtualGarden({ plants, healthPoints, onSpendPoints, onWaterPlant, onAddHealthPoint }: VirtualGardenProps) {
  const [successMsg, setSuccessMsg] = useState("");

  const handleWater = (plant: GardenPlant) => {
    if (healthPoints < 15) {
      setSuccessMsg("मम्मा, पौधों को सींचने के लिए 15 पॉइंट्स की जरूरत है। थोड़ा और टहलें या पानी पीकर पॉइंट्स कमाएं! ❤️");
      setTimeout(() => setSuccessMsg(""), 4000);
      return;
    }

    onSpendPoints(15);
    onWaterPlant(plant.id);
    
    // Play sweet success audio feedback in Hindi
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(`अरे वाह मम्मा! आपने अपने प्यारे ${plant.hindiName} को पानी दे दिया है। देखिए यह कितना खुश है और बढ़ रहा है!`);
      utterance.lang = "hi-IN";
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }

    setSuccessMsg(`🌱 शाबाश मम्मा! आपने ${plant.hindiName} को सींच दिया। वह और बड़ा और हरा-भरा हो रहा है!`);
    setTimeout(() => setSuccessMsg(""), 3500);
  };

  const handleSing = () => {
    if (healthPoints < 10) {
      setSuccessMsg("गाना सुनाने के लिए कम से कम 10 पॉइंट्स की आवश्यकता है मम्मा!");
      setTimeout(() => setSuccessMsg(""), 3000);
      return;
    }
    onSpendPoints(10);
    onAddHealthPoint(2); // small positive feedback
    
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance("मम्मा की मधुर आवाज़ सुनकर बगीचे के सारे फूल मुस्कुराने लगे हैं! आपकी सेहत भी सदा मुस्कुराती रहे।");
      utterance.lang = "hi-IN";
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
    setSuccessMsg("🎶 मम्मा ने बगीचे को मधुर गीत सुनाया! पौधे झूम रहे हैं।");
    setTimeout(() => setSuccessMsg(""), 3500);
  };

  const getStageLabelHindi = (stage: number) => {
    switch (stage) {
      case 1:
        return "बीज (Seed)";
      case 2:
        return "अंकुर (Sprout)";
      case 3:
        return "बढ़ रहा है (Growing)";
      default:
        return "फूलों से खिला (Blooming) 🌸";
    }
  };

  const getPlantGraphic = (plant: GardenPlant) => {
    // Return custom CSS based floral stages
    switch (plant.stage) {
      case 1:
        return (
          <div className="w-16 h-16 bg-amber-900/20 rounded-full flex items-center justify-center border border-dashed border-amber-800">
            <span className="text-amber-800 text-lg">🌱</span>
          </div>
        );
      case 2:
        return (
          <div className="relative w-20 h-24 flex items-end justify-center">
            {/* Sprout Stem */}
            <div className="w-2.5 h-12 bg-emerald-400 rounded-t-full relative">
              <div className="absolute top-1 -left-3.5 w-4 h-2 bg-emerald-500 rounded-full transform -rotate-45" />
            </div>
          </div>
        );
      case 3:
        return (
          <div className="relative w-24 h-28 flex items-end justify-center">
            {/* Growing Stem */}
            <div className="w-3.5 h-20 bg-emerald-500 rounded-t-full relative">
              <div className="absolute top-4 -left-4 w-5 h-3 bg-emerald-600 rounded-full transform -rotate-12" />
              <div className="absolute top-8 -right-4 w-5 h-3 bg-emerald-600 rounded-full transform rotate-12" />
            </div>
          </div>
        );
      default:
        return (
          <div className="relative w-28 h-32 flex items-end justify-center">
            {/* Blooming Plant with Genda / Tulsi flowers */}
            <div className="w-4.5 h-24 bg-emerald-600 rounded-t-full relative">
              {/* Leaves */}
              <div className="absolute top-8 -left-5.5 w-6 h-3.5 bg-emerald-700 rounded-full transform -rotate-12" />
              <div className="absolute top-12 -right-5.5 w-6 h-3.5 bg-emerald-700 rounded-full transform rotate-12" />
              
              {/* Flowers */}
              <div className="absolute -top-6 -left-2.5 w-9 h-9 bg-orange-500 rounded-full flex items-center justify-center animate-bounce shadow-md border-2 border-yellow-300">
                <span className="text-yellow-100 text-xs">🌸</span>
              </div>
              <div className="absolute top-4 -left-6 w-7 h-7 bg-yellow-500 rounded-full flex items-center justify-center border border-white">
                <span className="text-yellow-100 text-[10px]">🌸</span>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="flex flex-col h-full bg-transparent animate-fade-in" id="virtual-garden-tab">
      <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
        {/* Garden Score Banner */}
        <div className="bg-gradient-to-br from-emerald-600 to-teal-600 rounded-[32px] p-6 text-white shadow-md relative overflow-hidden border border-white/20">
          <div className="absolute right-0 bottom-0 opacity-10 transform translate-x-4 translate-y-4">
            <Trees className="w-32 h-32" />
          </div>
          
          <div className="relative z-10 text-center space-y-2.5">
            <span className="bg-white/25 text-xs font-bold px-3 py-1 rounded-full backdrop-blur-sm">
              मम्मा का बगीचा (Virtual Garden) 🌱
            </span>
            <div className="space-y-0.5">
              <span className="text-gray-100 text-sm block">आपके संचित पुण्य / सेहत पॉइंट्स:</span>
              <h3 className="text-4xl font-serif font-black text-yellow-300 tracking-tight flex items-center justify-center gap-1.5">
                <Sparkles className="w-7 h-7 text-yellow-300 animate-spin" style={{ animationDuration: "10s" }} />
                <span>{healthPoints}</span>
              </h3>
            </div>
            
            <p className="text-xs opacity-90 leading-relaxed max-w-xs mx-auto font-medium">
              मम्मा, जब आप समय पर दवा लेती हैं, पानी पीती हैं और टहलती हैं, तो आपको सेहत पॉइंट्स मिलते हैं। इनका उपयोग कर आप इन पौधों को सींच सकती हैं!
            </p>
          </div>
        </div>

        {successMsg && (
          <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 p-3.5 rounded-2xl text-xs font-semibold text-center shadow-sm animate-bounce">
            {successMsg}
          </div>
        )}

        {/* Plants Garden Bay Grid */}
        <div className="space-y-3">
          <h4 className="text-base font-serif font-bold text-[#2D241F] pl-1">मम्मा के गमले (Your Household Plants)</h4>
          
          <div className="grid grid-cols-1 gap-4">
            {plants.map((plant) => {
              return (
                <div
                  key={plant.id}
                  className="bg-white/50 backdrop-blur-md border border-white/60 rounded-[32px] p-5 shadow-sm flex items-center justify-between"
                >
                  {/* Left Graphic rendering sprout state */}
                  <div className="w-1/3 flex justify-center items-center bg-[#FAF7F2]/40 border border-white/40 p-2 rounded-2xl h-36">
                    {getPlantGraphic(plant)}
                  </div>

                  {/* Right Detail actions */}
                  <div className="w-2/3 pl-4 flex flex-col justify-between h-36">
                    <div className="space-y-1">
                      <h5 className="font-serif font-bold text-[#2D241F] text-lg leading-tight">
                        {plant.hindiName}
                      </h5>
                      <p className="text-xs text-brand-muted font-mono font-bold">English: {plant.name}</p>
                      
                      {/* Growth Bar */}
                      <div className="space-y-1 pt-1">
                        <div className="flex justify-between text-[11px] font-bold text-brand-text">
                          <span>विकास चरण: {getStageLabelHindi(plant.stage)}</span>
                          <span>{plant.healthPoints}/100</span>
                        </div>
                        <div className="w-full bg-[#FAF7F2]/60 rounded-full h-2 overflow-hidden border border-white/50">
                          <div
                            className="bg-emerald-500 h-full rounded-full transition-all"
                            style={{ width: `${plant.healthPoints}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Water action */}
                    <button
                      onClick={() => handleWater(plant)}
                      className="mt-2 w-full bg-blue-500 hover:bg-blue-600 active:scale-95 text-white text-xs font-bold py-2.5 px-3.5 rounded-2xl flex items-center justify-center gap-1.5 shadow-sm transition-all"
                    >
                      <Droplet className="w-4 h-4 text-blue-200 fill-blue-200 animate-bounce" />
                      <span>पानी दें (15 Points)</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Garden Extra Interaction */}
        <div className="bg-white/50 backdrop-blur-md border border-white/60 rounded-[32px] p-5 shadow-sm text-center space-y-2">
          <h5 className="font-bold text-brand-dark text-sm">बगीचे से बातचीत</h5>
          <p className="text-xs text-brand-muted font-semibold">पौधों को अपनी मधुर आवाज़ में भारतीय गीत या भजन सुनाएं।</p>
          <button
            onClick={handleSing}
            className="bg-orange-50 hover:bg-orange-100 text-brand-orange border border-orange-100 font-bold text-xs px-4 py-2.5 rounded-2xl inline-flex items-center gap-1.5 shadow-sm active:scale-95 transition-all"
          >
            <span>🎶 पौधों को भजन सुनाएं (10 Points)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
