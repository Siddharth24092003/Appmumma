import React, { useState, useEffect } from "react";
import { Play, Pause, Square, Award, Footprints, Wind, Heart, Volume2 } from "lucide-react";
import { ExerciseItem } from "../types";

interface ExerciseStretchesProps {
  exercises: ExerciseItem[];
  onCompleteExercise: (id: string) => void;
  onAddHealthPoint: (pts: number) => void;
}

export default function ExerciseStretches({ exercises, onCompleteExercise, onAddHealthPoint }: ExerciseStretchesProps) {
  const [activeWork, setActiveWork] = useState<ExerciseItem | null>(null);
  const [workoutStatus, setWorkoutStatus] = useState<"idle" | "playing" | "paused">("idle");
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [currentStepIdx, setCurrentStepIdx] = useState(0);

  // Countdown timer for active exercise simulation
  useEffect(() => {
    let interval: any = null;
    if (workoutStatus === "playing" && secondsLeft > 0) {
      interval = setInterval(() => {
        setSecondsLeft((prev) => prev - 1);

        // Periodically trigger a speech step or positive guidance
        if (secondsLeft % 10 === 0 && activeWork) {
          const stepMsg = activeWork.stepsHindi[currentStepIdx] || "मम्मा, बहुत बढ़िया! धीरे-धीरे सांस लेते रहें।";
          speakHindi(stepMsg);
          // Cycle steps
          setCurrentStepIdx((prev) => (prev + 1) % activeWork.stepsHindi.length);
        }
      }, 1000);
    } else if (secondsLeft === 0 && workoutStatus === "playing" && activeWork) {
      handleCompleteWorkout();
    }
    return () => clearInterval(interval);
  }, [workoutStatus, secondsLeft, activeWork, currentStepIdx]);

  const speakHindi = (text: string) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "hi-IN";
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  };

  const handleStartWorkout = (ex: ExerciseItem) => {
    setActiveWork(ex);
    setWorkoutStatus("playing");
    setSecondsLeft(30); // 30 seconds simulation for testing convenience
    setCurrentStepIdx(0);
    speakHindi(`चलो मम्मा, हम ${ex.hindiTitle} शुरू करते हैं। कमर सीधी रखें और बहुत आराम से कसरत करें।`);
  };

  const handlePauseToggle = () => {
    if (workoutStatus === "playing") {
      setWorkoutStatus("paused");
      speakHindi("ठीक है मम्मा, थोड़ा आराम कर लीजिये।");
    } else {
      setWorkoutStatus("playing");
      speakHindi("चलो दोबारा शुरू करते हैं!");
    }
  };

  const handleStopWorkout = () => {
    setWorkoutStatus("idle");
    setActiveWork(null);
    window.speechSynthesis?.cancel();
  };

  const handleCompleteWorkout = () => {
    if (!activeWork) return;
    onCompleteExercise(activeWork.id);
    onAddHealthPoint(15); // Reward 15 pts
    setWorkoutStatus("idle");
    setActiveWork(null);
    speakHindi(`शाबाश मम्मा! आपने ${activeWork.hindiTitle} पूरी कर ली। मुझे आप पर बहुत गर्व है। आपके बगीचे को खाद मिल गई है!`);
  };

  return (
    <div className="flex flex-col h-full bg-transparent" id="exercise-companion-tab">
      <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
        {/* Exercise Header */}
        <div className="bg-white/50 backdrop-blur-md border border-white/60 rounded-[32px] p-5 shadow-sm space-y-2">
          <h3 className="text-lg font-serif font-bold text-[#2D241F] flex items-center gap-2">
            <Heart className="w-5 h-5 text-red-500 animate-pulse" />
            <span>स्वस्थ तन - स्वस्थ मन (Yoga & Stretches)</span>
          </h3>
          <p className="text-xs text-brand-muted leading-relaxed font-semibold">
            मम्मा, आपकी हड्डियों और जोड़ों को मजबूत रखने के लिए रोज़ाना 10 मिनट की हल्की कसरत बहुत ज़रूरी है। शुरू करने के लिए बड़े हरे बटन को दबाएं।
          </p>
        </div>

        {/* Workout Activity Overlay/Panel when running */}
        {activeWork && workoutStatus !== "idle" && (
          <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white rounded-[32px] p-6 shadow-lg space-y-4 border border-white/20">
            <div className="flex justify-between items-center">
              <span className="bg-emerald-500 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                चल रही कसरत (ACTIVE)
              </span>
              <span className="text-2xl font-mono font-bold bg-white/20 px-3 py-1 rounded-xl">
                00:{secondsLeft < 10 ? `0${secondsLeft}` : secondsLeft}
              </span>
            </div>

            <div className="space-y-1">
              <h4 className="text-xl font-serif font-bold">{activeWork.hindiTitle}</h4>
              <p className="text-sm opacity-95">{activeWork.title}</p>
            </div>

            {/* Current Step Display */}
            <div className="bg-white/10 rounded-2xl p-4 border border-white/10 space-y-2.5">
              <span className="text-xs uppercase font-bold text-emerald-200 tracking-wide block">
                वर्तमान चरण (Current Step)
              </span>
              <p className="text-base font-semibold leading-relaxed">
                {activeWork.stepsHindi[currentStepIdx] || "मम्मा, बहुत ही बढ़िया! धीरे-धीरे सांस लेती रहें।"}
              </p>
            </div>

            {/* Workout Controls */}
            <div className="flex justify-center items-center gap-4 pt-1">
              <button
                onClick={handlePauseToggle}
                className="bg-white hover:bg-emerald-50 text-emerald-900 w-14 h-14 rounded-full flex items-center justify-center transition-all shadow-md active:scale-95"
              >
                {workoutStatus === "playing" ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
              </button>
              <button
                onClick={handleStopWorkout}
                className="bg-red-500 hover:bg-red-600 text-white w-14 h-14 rounded-full flex items-center justify-center transition-all shadow-md active:scale-95"
              >
                <Square className="w-6 h-6 fill-white" />
              </button>
            </div>
          </div>
        )}

        {/* Normal Exercise Selection List */}
        {workoutStatus === "idle" && (
          <div className="space-y-4">
            {exercises.map((ex) => {
              return (
                <div
                  key={ex.id}
                  className={`bg-white/50 backdrop-blur-md border rounded-[32px] p-5 shadow-sm space-y-3 transition-all ${
                    ex.completedToday ? "border-emerald-300 bg-emerald-50/10" : "border-white/60"
                  }`}
                >
                  {/* Title Area */}
                  <div className="flex items-start justify-between">
                    <div className="space-y-0.5 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">
                          {ex.type === "walking" ? "👟" : ex.type === "breathing" ? "🌬️" : "🧘"}
                        </span>
                        <h4 className="font-serif font-bold text-[#2D241F] text-lg leading-tight">
                          {ex.hindiTitle}
                        </h4>
                      </div>
                      <p className="text-xs text-brand-muted font-mono font-bold">English: {ex.title} | {ex.duration}</p>
                    </div>

                    {ex.completedToday && (
                      <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full border border-emerald-300 flex items-center gap-1 shadow-sm">
                        <Award className="w-3.5 h-3.5" />
                        <span>आज पूरा हुआ</span>
                      </span>
                    )}
                  </div>

                  {/* Description */}
                  <p className="text-xs text-brand-text leading-relaxed font-semibold">{ex.descriptionHindi}</p>

                  {/* Steps List */}
                  <div className="bg-[#FAF7F2]/60 rounded-2xl p-3.5 border border-white/50 space-y-1.5 text-xs">
                    <span className="font-bold text-brand-orange block uppercase tracking-wider">कैसे करें (चरणबद्ध):</span>
                    <ol className="list-decimal list-inside space-y-1 text-brand-text font-medium">
                      {ex.stepsHindi.slice(0, 3).map((step, idx) => (
                        <li key={idx} className="leading-relaxed pl-0.5">{step}</li>
                      ))}
                    </ol>
                  </div>

                  {/* Start Button Target */}
                  <button
                    onClick={() => handleStartWorkout(ex)}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white font-bold py-3.5 rounded-2xl flex items-center justify-center gap-2 shadow transition-all text-sm"
                  >
                    <Play className="w-5 h-5 fill-white" />
                    <span>कसरत शुरू करें ({ex.duration})</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
