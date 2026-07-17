import React, { useState } from "react";
import { ChefHat, Apple, Sparkles, ShoppingBag, Plus, RefreshCw, CheckSquare, Square } from "lucide-react";
import { DailyMealPlan, MummaProfile } from "../types";

interface DietCompanionProps {
  profile: MummaProfile;
  mealPlan: DailyMealPlan;
  onUpdateMealPlan: (newPlan: DailyMealPlan) => void;
  onAddHealthPoint: (pts: number) => void;
}

// Hardcoded static grocery item map based on default meal plan so Mumma can instantly test grocery planner
const DEFAULT_GROCERY_ITEMS = [
  { name: "ओट्स (Oats)", checked: false, category: "अनाज (Grains)" },
  { name: "ताजा लौकी (Bottle Gourd)", checked: false, category: "सब्जियां (Vegetables)" },
  { name: "ताजा पपीता (Papaya)", checked: false, category: "फल (Fruits)" },
  { name: "मूंग दाल (Moong Dal)", checked: false, category: "दालें (Pulses)" },
  { name: "बिना मलाई का दही (Low-fat Curd)", checked: false, category: "डेयरी (Dairy)" },
  { name: "मखाने (Lotus Seeds)", checked: false, category: "स्नैक्स (Snacks)" },
  { name: "नींबू, हरा धनिया (Lemon & Coriander)", checked: false, category: "सब्जियां (Vegetables)" },
];

export default function DietCompanion({ profile, mealPlan, onUpdateMealPlan, onAddHealthPoint }: DietCompanionProps) {
  const [activeTab, setActiveTab] = useState<"meals" | "grocery">("meals");
  const [isGenerating, setIsGenerating] = useState(false);
  const [groceries, setGroceries] = useState(DEFAULT_GROCERY_ITEMS);
  const [errorMessage, setErrorMessage] = useState("");

  // Post to Express backend to generate a fresh Gemini meal plan
  const handleGenerateFreshPlan = async () => {
    setIsGenerating(true);
    setErrorMessage("");
    try {
      const response = await fetch("/api/generate-diet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to generate diet plan");
      }

      onUpdateMealPlan(data);
      onAddHealthPoint(15); // Celebrate growth with garden points

      // Extract new groceries from plan if possible, or reset checked state
      setGroceries((prev) => prev.map((item) => ({ ...item, checked: false })));
    } catch (err: any) {
      console.error(err);
      setErrorMessage("ताजा आहार योजना बनाने में थोड़ी असमर्थता रही। कृपया एपीआई कुंजी की जांच करें या थोड़ी देर बाद प्रयास करें।");
    } finally {
      setIsGenerating(false);
    }
  };

  const toggleGroceryItem = (idx: number) => {
    const updated = [...groceries];
    updated[idx].checked = !updated[idx].checked;
    setGroceries(updated);
    if (updated[idx].checked) {
      onAddHealthPoint(2);
    }
  };

  const mealTimes = [
    { key: "breakfast" as const, label: "सुबह का नाश्ता (Breakfast)", icon: "🥣" },
    { key: "lunch" as const, label: "दोपहर का भोजन (Lunch)", icon: "🍱" },
    { key: "eveningSnack" as const, label: "शाम का नाश्ता (Snack)", icon: "☕" },
    { key: "dinner" as const, label: "रात का भोजन (Dinner)", icon: "🍲" },
  ];

  return (
    <div className="flex flex-col h-full bg-transparent" id="diet-companion-tab">
      {/* Tab Switcher Header */}
      <div className="bg-white/40 backdrop-blur-md border-b border-white/50 flex shadow-sm">
        <button
          onClick={() => setActiveTab("meals")}
          className={`flex-1 py-4 text-center font-serif font-bold text-sm flex items-center justify-center gap-2 border-b-2 transition-all ${
            activeTab === "meals"
              ? "border-brand-orange text-brand-dark bg-white/30"
              : "border-transparent text-[#8C7A70] hover:text-[#2D241F]"
          }`}
        >
          <ChefHat className="w-5 h-5 text-brand-orange" />
          <span>आज की थाली</span>
        </button>
        <button
          onClick={() => setActiveTab("grocery")}
          className={`flex-1 py-4 text-center font-serif font-bold text-sm flex items-center justify-center gap-2 border-b-2 transition-all ${
            activeTab === "grocery"
              ? "border-brand-orange text-brand-dark bg-white/30"
              : "border-transparent text-[#8C7A70] hover:text-[#2D241F]"
          }`}
        >
          <ShoppingBag className="w-5 h-5 text-brand-orange" />
          <span>रसोई का सामान</span>
        </button>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
        {activeTab === "meals" ? (
          <>
            {/* Top Prompt Section */}
            <div className="bg-gradient-to-r from-amber-500 to-orange-500 rounded-[32px] p-6 text-white border border-white/20 shadow-md relative overflow-hidden">
              <div className="absolute right-0 bottom-0 opacity-10 transform translate-x-3 translate-y-3">
                <Apple className="w-32 h-32" />
              </div>
              <div className="relative z-10 space-y-2">
                <span className="bg-white/20 text-xs font-bold px-3 py-1 rounded-full backdrop-blur-sm">
                  AI डायट एक्सपर्ट ✨
                </span>
                <h3 className="text-xl font-serif font-bold">मम्मा का खास पोषण प्लान</h3>
                <p className="text-xs opacity-90 leading-relaxed font-medium">
                  यह योजना आपके <b>बीपी और शुगर लेवल</b> को ध्यान में रखकर तैयार की गई है। इसमें नमक बहुत कम और प्रोटीन व फाइबर पर्याप्त रखा गया है।
                </p>
                
                <button
                  onClick={handleGenerateFreshPlan}
                  disabled={isGenerating}
                  className="mt-3 bg-white text-[#2D241F] hover:bg-amber-50 active:scale-95 text-xs font-bold px-4 py-2.5 rounded-2xl flex items-center gap-2 shadow transition-all disabled:opacity-50"
                >
                  {isGenerating ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4 text-amber-500 animate-spin" style={{ animationDuration: "12s" }} />
                  )}
                  <span>नया स्पेशल डाइट प्लान बनाएं</span>
                </button>
              </div>
            </div>

            {errorMessage && (
              <div className="bg-red-50 border border-red-100 text-red-700 p-3 rounded-2xl text-xs font-semibold">
                {errorMessage}
              </div>
            )}

            {isGenerating && (
              <div className="bg-white/50 backdrop-blur-md border border-white/60 p-8 rounded-[32px] text-center space-y-4 shadow-sm animate-pulse">
                <RefreshCw className="w-10 h-10 animate-spin text-brand-orange mx-auto" />
                <h4 className="text-lg font-serif font-bold text-[#2D241F]">नया स्वस्थ डाइट चार्ट बन रहा है...</h4>
                <p className="text-xs text-[#8C7A70] font-semibold max-w-xs mx-auto leading-relaxed">
                  मम्मा की शुगर, बीपी, और पसंदीदा स्वादों को मिलाकर संतुलित पोषण की गणना हो रही है। कृपया एक पल प्रतीक्षा करें।
                </p>
              </div>
            )}

            {/* Meals List */}
            {!isGenerating &&
              mealTimes.map(({ key, label, icon }) => {
                const meal = mealPlan[key];
                if (!meal) return null;
                return (
                  <div key={key} className="bg-white/50 backdrop-blur-md border border-white/60 rounded-[32px] p-5 shadow-sm space-y-3.5 animate-fade-in">
                    {/* Meal Title & Time */}
                    <div className="flex items-center justify-between border-b border-white/40 pb-2.5">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{icon}</span>
                        <h4 className="font-serif font-bold text-[#2D241F] text-lg leading-tight">{label}</h4>
                      </div>
                      <span className="bg-[#FAF7F2]/60 border border-white/50 text-brand-orange text-xs font-bold px-2.5 py-1 rounded-xl">
                        {meal.time}
                      </span>
                    </div>

                    {/* Meal Description */}
                    <div>
                      <h5 className="font-serif font-bold text-[#2D241F] text-base">{meal.hindiTitle}</h5>
                      <p className="text-xs text-brand-text font-semibold leading-relaxed mt-1">{meal.descriptionHindi}</p>
                    </div>

                    {/* Rationale - Why Chosen */}
                    <div className="bg-[#FAF7F2]/60 border border-white/50 rounded-2xl p-4 flex gap-2.5">
                      <span className="text-emerald-700 text-lg">💡</span>
                      <div className="space-y-1">
                        <h6 className="text-xs font-bold text-emerald-800 uppercase tracking-wider">बेटा की सलाह (मम्मा के लिए क्यों फायदेमंद है)</h6>
                        <p className="text-xs text-emerald-700 leading-relaxed font-semibold">{meal.whyChosenHindi}</p>
                      </div>
                    </div>

                    {/* Nutrients Pills */}
                    <div className="pt-1.5 flex flex-wrap gap-2 text-[10px] font-mono font-bold">
                      {meal.nutrients.protein && (
                        <span className="bg-blue-50/60 text-blue-700 border border-blue-100 px-2.5 py-1 rounded-lg font-bold">
                          प्रोटीन: {meal.nutrients.protein}
                        </span>
                      )}
                      {meal.nutrients.fiber && (
                        <span className="bg-emerald-50/60 text-emerald-700 border border-emerald-100 px-2.5 py-1 rounded-lg font-bold">
                          फाइबर: {meal.nutrients.fiber}
                        </span>
                      )}
                      {meal.nutrients.iron && (
                        <span className="bg-red-50/60 text-red-700 border border-red-100 px-2.5 py-1 rounded-lg font-bold">
                          आयरन: {meal.nutrients.iron}
                        </span>
                      )}
                      {meal.nutrients.calcium && (
                        <span className="bg-purple-50/60 text-purple-700 border border-purple-100 px-2.5 py-1 rounded-lg font-bold">
                          कैल्शियम: {meal.nutrients.calcium}
                        </span>
                      )}
                      {meal.nutrients.calories && (
                        <span className="bg-amber-50/60 text-amber-700 border border-amber-100 px-2.5 py-1 rounded-lg font-bold">
                          ऊर्जा: {meal.nutrients.calories}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}

            {/* Daily Wisdom Tips */}
            {!isGenerating && mealPlan.tipsHindi && (
              <div className="bg-white/50 backdrop-blur-md border border-white/60 rounded-[32px] p-5 shadow-sm">
                <h4 className="font-serif font-bold text-[#2D241F] text-base mb-2 flex items-center gap-1.5">
                  <span>मम्मा के लिए आज की स्वस्थ आदतें ❤️</span>
                </h4>
                <ul className="space-y-2 text-xs text-[#2D241F] leading-relaxed list-disc list-inside font-semibold">
                  {mealPlan.tipsHindi.map((tip, idx) => (
                    <li key={idx} className="marker:text-brand-orange pl-1">{tip}</li>
                  ))}
                </ul>
              </div>
            )}
          </>
        ) : (
          /* Grocery Tab */
          <div className="space-y-4 animate-fade-in">
            <div className="bg-white/50 backdrop-blur-md border border-white/60 rounded-[32px] p-5 shadow-sm space-y-2">
              <h3 className="text-lg font-serif font-bold text-[#2D241F]">रसोई की खरीददारी सूची (Grocery)</h3>
              <p className="text-xs text-brand-muted leading-relaxed font-semibold">
                ऊपर दिए गए स्वस्थ आहार के आधार पर आपके रसोईघर के लिए ज़रूरी भारतीय किराने का सामान तैयार किया गया है। बाज़ार से मंगाने पर टिक करें।
              </p>
            </div>

            <div className="bg-white/30 backdrop-blur-md border border-white/50 rounded-[32px] overflow-hidden shadow-sm">
              <div className="divide-y divide-white/40">
                {groceries.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => toggleGroceryItem(idx)}
                    className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-white/40 active:bg-white/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      {item.checked ? (
                        <CheckSquare className="w-5.5 h-5.5 text-emerald-600" />
                      ) : (
                        <Square className="w-5.5 h-5.5 text-brand-orange/50" />
                      )}
                      <span className={`text-sm font-bold ${item.checked ? "line-through text-brand-muted font-semibold" : "text-[#2D241F]"}`}>
                        {item.name}
                      </span>
                    </div>
                    <span className="text-[10px] bg-[#FAF7F2]/60 border border-white/50 text-brand-orange px-2.5 py-0.5 rounded-full font-bold">
                      {item.category}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3.5 text-center bg-emerald-50/70 border border-emerald-100/40 text-emerald-800 text-xs font-semibold rounded-2xl">
              सामान बाज़ार से खरीद कर घर लाने पर मम्मा के बगीचे को पोषण मिलता है! 🌱
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
