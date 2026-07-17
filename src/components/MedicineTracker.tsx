import React, { useState } from "react";
import { Pill, AlertCircle, RefreshCw, CheckCircle, Clock, Volume2, Plus, Trash2 } from "lucide-react";
import { Medicine } from "../types";

interface MedicineTrackerProps {
  medicines: Medicine[];
  onToggleTaken: (id: string, time: "morning" | "afternoon" | "evening" | "night") => void;
  onRefill: (id: string, amount: number) => void;
  onAddHealthPoint: (pts: number) => void;
}

export default function MedicineTracker({ medicines, onToggleTaken, onRefill, onAddHealthPoint }: MedicineTrackerProps) {
  const [refillLoadingId, setRefillLoadingId] = useState<string | null>(null);

  const handleRefillAction = (id: string) => {
    setRefillLoadingId(id);
    setTimeout(() => {
      onRefill(id, 30); // Add 30 tablets
      setRefillLoadingId(null);
      onAddHealthPoint(5);
    }, 1000);
  };

  const getTimingLabelHindi = (time: string) => {
    switch (time) {
      case "morning":
        return "सुबह (Morning)";
      case "afternoon":
        return "दोपहर (Afternoon)";
      case "evening":
        return "शाम (Evening)";
      default:
        return "रात (Night)";
    }
  };

  const speakExplanation = (medName: string, exp: string) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(`${medName} के बारे में: ${exp}`);
    utterance.lang = "hi-IN";
    utterance.rate = 0.85;
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="flex flex-col h-full bg-transparent" id="medicine-companion-tab">
      {/* Scrollable Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
        {/* Medicine Alert Header */}
        <div className="bg-white/50 backdrop-blur-md border border-white/60 rounded-[32px] p-5 shadow-sm space-y-3">
          <div className="flex items-center gap-2">
            <Pill className="w-5 h-5 text-brand-orange" />
            <h3 className="text-lg font-serif font-bold text-[#2D241F]">आज की दवाइयां (Medicine Tracker)</h3>
          </div>
          <p className="text-xs text-brand-muted leading-relaxed font-semibold">
            मम्मा, दवा लेने के बाद सही समय पर टिक (✔) लगाएं। इससे आपके बच्चे भी दूर रहकर निश्चिंत रह सकेंगे।
          </p>
        </div>

        {/* Medicines List */}
        <div className="space-y-4">
          {medicines.map((med) => {
            const lowStock = med.stock <= 10;
            const timings = Object.keys(med.timing).filter((key) => med.timing[key as keyof typeof med.timing]);

            return (
              <div
                key={med.id}
                className="bg-white/50 backdrop-blur-md border border-white/60 rounded-[32px] p-5 shadow-sm space-y-3"
              >
                {/* Medicine Title & Stock Indicator */}
                <div className="flex items-start justify-between border-b border-white/50 pb-2.5">
                  <div className="space-y-0.5">
                    <span className="text-[10px] bg-brand-orange text-white px-2.5 py-0.5 rounded-md font-bold uppercase tracking-wide">
                      {med.purpose}
                    </span>
                    <h4 className="font-serif font-bold text-[#2D241F] text-lg leading-tight pt-1">
                      {med.name}
                    </h4>
                    <p className="text-xs text-brand-muted font-mono font-bold">Dosage: {med.dosage}</p>
                  </div>

                  {/* Stock Status */}
                  <div className="text-right flex flex-col items-end gap-1.5">
                    <span
                      className={`text-xs font-mono font-bold px-2 py-1 rounded-md border ${
                        lowStock
                          ? "bg-amber-50 text-amber-700 border-amber-200 animate-pulse"
                          : "bg-white/40 text-brand-muted border-white/50"
                      }`}
                    >
                      स्टॉक: {med.stock} गोली
                    </span>
                    
                    {lowStock && (
                      <button
                        onClick={() => handleRefillAction(med.id)}
                        disabled={refillLoadingId !== null}
                        className="text-[10px] text-white bg-brand-orange hover:bg-orange-600 font-bold px-2.5 py-1 rounded shadow-sm transition-all active:scale-95"
                      >
                        {refillLoadingId === med.id ? "रिफिल..." : "रिफिल मंगाएं (+30)"}
                      </button>
                    )}
                  </div>
                </div>

                {/* Timing Checkboxes (HUGE Touch Targets) */}
                <div className="space-y-2">
                  <span className="text-xs font-bold text-brand-muted block uppercase tracking-wider">दवा लेने का समय</span>
                  
                  <div className="grid grid-cols-2 gap-2.5">
                    {timings.map((time) => {
                      const taken = med.takenToday[time as keyof typeof med.takenToday] || false;
                      return (
                        <button
                          key={time}
                          onClick={() => {
                            onToggleTaken(med.id, time as any);
                            onAddHealthPoint(taken ? -5 : 10); // Reward for compliance
                          }}
                          className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all text-left ${
                            taken
                              ? "bg-emerald-500/10 border-emerald-500 text-emerald-950"
                              : "bg-white/40 border-white/50 text-gray-600 hover:border-brand-orange"
                          }`}
                        >
                          <div className="space-y-0.5">
                            <span className="text-[10px] block text-[#8C7A70] font-semibold">{getTimingLabelHindi(time)}</span>
                            <span className={`text-xs font-bold ${taken ? "text-emerald-900" : "text-brand-dark"}`}>
                              {taken ? "ले ली (Done) ✔" : "बाकी है (Pending)"}
                            </span>
                          </div>
                          
                          <div
                            className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                              taken ? "bg-emerald-500 border-emerald-500 text-white" : "border-brand-orange/20 bg-white/30"
                            }`}
                          >
                            {taken && <CheckCircle className="w-4 h-4" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Explanation Card with Voice Read Aloud */}
                <div className="bg-[#FAF7F2]/60 backdrop-blur-sm rounded-2xl p-3 border border-white/50 flex gap-2.5 items-start">
                  <span className="text-lg">🌿</span>
                  <div className="space-y-1 flex-1">
                    <h5 className="text-xs font-bold text-brand-orange">बेटा की भाषा में दवा का काम:</h5>
                    <p className="text-xs text-brand-text leading-relaxed font-semibold">{med.explanationHindi}</p>
                    
                    {med.interactionsHindi && (
                      <p className="text-[10px] text-amber-700 font-bold mt-1">
                        ⚠️ परहेज: {med.interactionsHindi}
                      </p>
                    )}
                  </div>
                  
                  <button
                    onClick={() => speakExplanation(med.name, med.explanationHindi)}
                    className="p-1.5 rounded-full bg-[#FAF7F2] hover:bg-orange-100 text-brand-orange border border-white/40 transition-colors shadow-sm"
                    title="दवा के बारे में सुनें"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
