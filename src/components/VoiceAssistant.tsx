import React, { useState, useEffect, useRef } from "react";
import { Mic, MicOff, Volume2, VolumeX, RefreshCw, Send, ArrowRight } from "lucide-react";
import { AIConversationMessage, MummaProfile } from "../types";

interface VoiceAssistantProps {
  profile: MummaProfile;
  onAddHealthPoint: (pts: number) => void;
}

// Preset common questions for elderly Mumma who prefers not to type
const PRESET_QUERIES = [
  { text: "मम्मा, नाश्ता करने का टाइम हो गया है।", category: "remind" },
  { text: "आज मुझे खाने में क्या खाना चाहिए?", category: "diet" },
  { text: "मेरी शुगर की दवा कब लेनी है?", category: "medicine" },
  { text: "क्या मैं पका हुआ आम खा सकती हूँ?", category: "diet" },
  { text: "क्या मेरी थायराइड रिपोर्ट ठीक है?", category: "report" },
  { text: "मुझे घुटनों में थोड़ा दर्द हो रहा है, क्या करूँ?", category: "exercise" },
];

export default function VoiceAssistant({ profile, onAddHealthPoint }: VoiceAssistantProps) {
  const [messages, setMessages] = useState<AIConversationMessage[]>([
    {
      id: "init",
      sender: "ai",
      text: `प्रणाम मम्मा! ❤️ मैं आपका Companion सहायक हूँ। आज आप कैसा महसूस कर रही हैं? मुझसे बात करने के लिए नीचे बड़े बटन को दबाएं या किसी भी सवाल पर उंगली रखें।`,
      timestamp: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [ttsEnabled, setTtsEnabled] = useState(true);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const currentUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Stop TTS when component unmounts
  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
    };
  }, []);

  // Web Speech API - Text-to-Speech (Hindi TTS helper)
  const speakHindi = (text: string) => {
    if (!ttsEnabled || !window.speechSynthesis) return;

    window.speechSynthesis.cancel(); // Stop current speech

    // Clean text of markdown before reading
    const cleanText = text
      .replace(/[\*\_]/g, "")
      .replace(/[\#]/g, "")
      .replace(/Companion beta/gi, "कंपैनियन बेटा");

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = "hi-IN";

    // Attempt to locate a Hindi voice
    const voices = window.speechSynthesis.getVoices();
    const hindiVoice = voices.find((v) => v.lang.includes("hi") || v.name.includes("Hindi") || v.name.includes("Google हिन्दी"));
    if (hindiVoice) {
      utterance.voice = hindiVoice;
    }
    
    // Set friendly, slow speed for elderly listeners
    utterance.rate = 0.85; 
    utterance.pitch = 1.0;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    currentUtteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  // Web Speech API - Speech-to-Text (Hindi Speech Recognition)
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.lang = "hi-IN"; // Set primary language to Hindi
      rec.interimResults = false;
      rec.maxAlternatives = 1;

      rec.onstart = () => {
        setIsListening(true);
        setErrorMessage("");
      };

      rec.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          handleSendMessage(transcript);
        }
      };

      rec.onerror = (event: any) => {
        console.error("Speech Recognition error:", event.error);
        if (event.error === "not-allowed") {
          setErrorMessage("माइक की अनुमति नहीं है। आप नीचे लिखे विकल्पों को छूकर या टाइप करके बात कर सकती हैं।");
        } else {
          setErrorMessage("माफ कीजिये मम्मा, मैं सुन नहीं पाई। कृपया दोबारा बोलें या नीचे से चुनें।");
        }
        setIsListening(false);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
    }
  }, []);

  // Toggle voice recognition listening
  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      window.speechSynthesis?.cancel(); // Stop speaking while listening
      setIsSpeaking(false);
      
      if (recognitionRef.current) {
        try {
          recognitionRef.current.start();
        } catch (e) {
          console.error(e);
        }
      } else {
        setErrorMessage("आपके ब्राउज़र में आवाज़ रिकॉर्डिंग की सुविधा सीमित है। कृपया नीचे दिए गए बटनों का उपयोग करें।");
        // Simulate standard quick select helper
      }
    }
  };

  // Speak the last AI response
  const repeatSpeech = (text: string) => {
    speakHindi(text);
  };

  // Send message to Express Gemini API
  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMessage: AIConversationMessage = {
      id: "msg_" + Date.now() + "_user",
      sender: "mumma",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText("");
    setIsLoading(true);
    setErrorMessage("");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend,
          profile,
          history: messages.slice(-6), // Send last 6 messages as context
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to call backend");
      }

      const aiMessage: AIConversationMessage = {
        id: "msg_" + Date.now() + "_ai",
        sender: "ai",
        text: data.text,
        timestamp: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, aiMessage]);
      speakHindi(data.text);
      onAddHealthPoint(5); // Add points for interacting with companion!
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "संपर्क स्थापित नहीं हो सका। कृपया जांचें कि एपीआई कुंजी सही है।");
      
      // Caring offline fallback response so Mumma always gets an answer!
      let fallbackText = "मम्मा, इंटरनेट कनेक्शन या सर्वर में थोड़ी दिक्कत है, लेकिन चिंता मत करिये। मैं आपके साथ हूँ। अपनी दवा समय पर लीजियेगा और एक गिलास गुनगुना पानी पी लीजिये!";
      if (textToSend.includes("दवा") || textToSend.includes("dawai")) {
        fallbackText = "मम्मा, आपकी शुगर की दवा सुबह नाश्ते से आधा घंटा पहले और रात के खाने के बाद लेनी है। कृपया समय न भूलें और गोली खाकर एक घूंट पानी पी लें!";
      } else if (textToSend.includes("खाना") || textToSend.includes("khana") || textToSend.includes("भूख")) {
        fallbackText = "मम्मा, आज दोपहर में लौकी की सब्जी, चोकरयुक्त रोटी और ताजा दही खाइये। यह आपके शुगर और बीपी दोनों के लिए अमृत समान है!";
      }

      const aiMessage: AIConversationMessage = {
        id: "msg_" + Date.now() + "_ai_fallback",
        sender: "ai",
        text: fallbackText,
        timestamp: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, aiMessage]);
      speakHindi(fallbackText);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-transparent" id="voice-assistant-tab">
      {/* Top Header Controls */}
      <div className="bg-white/50 backdrop-blur-md px-4 py-3 border-b border-white/60 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
          <span className="font-serif font-bold text-[#2D241F] text-sm">आवाज़ सहायक (Hindi Voice)</span>
        </div>
        <button
          onClick={() => {
            const newState = !ttsEnabled;
            setTtsEnabled(newState);
            if (!newState) window.speechSynthesis?.cancel();
          }}
          className={`p-2 rounded-full transition-colors ${
            ttsEnabled ? "bg-[#2D241F] text-white" : "bg-white/40 text-gray-400 border border-white"
          }`}
          title={ttsEnabled ? "आवाज़ चालू है" : "आवाज़ बंद है"}
        >
          {ttsEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
        </button>
      </div>

      {/* Conversation Thread */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.sender === "mumma" ? "items-end" : "items-start"}`}
          >
            <div
              className={`max-w-[85%] rounded-[28px] px-5 py-4 shadow-sm text-base leading-relaxed font-semibold ${
                msg.sender === "mumma"
                  ? "bg-gradient-to-br from-orange-500 to-amber-600 text-white rounded-br-none"
                  : "bg-white/60 backdrop-blur-md text-brand-dark border border-white/80 rounded-bl-none"
              }`}
            >
              <p className="whitespace-pre-line">{msg.text}</p>
              
              {msg.sender === "ai" && (
                <button
                  onClick={() => repeatSpeech(msg.text)}
                  className="mt-2.5 flex items-center gap-1.5 text-xs font-bold text-brand-orange bg-[#FAF7F2]/80 border border-orange-100/60 hover:bg-orange-50 px-3 py-1.5 rounded-full transition-colors"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>आवाज़ फिर सुनें</span>
                </button>
              )}
            </div>
            <span className="text-[10px] text-brand-muted mt-1 px-1 font-mono font-bold">{msg.timestamp}</span>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center gap-2 text-brand-orange font-bold pl-2">
            <RefreshCw className="w-5 h-5 animate-spin" />
            <span className="text-sm">बेटा सोच रहा है...</span>
          </div>
        )}

        {errorMessage && (
          <div className="bg-red-50/70 backdrop-blur-sm border border-red-100 text-red-700 px-3.5 py-2.5 rounded-2xl text-xs font-semibold leading-relaxed">
            {errorMessage}
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Simulated Pulsating Voice Wave during Listening / Speaking */}
      {(isListening || isSpeaking) && (
        <div className="bg-orange-500/10 backdrop-blur-sm py-3 px-4 flex items-center justify-center gap-1.5 border-t border-white/40">
          <span className="text-xs font-bold text-[#2D241F] mr-2">
            {isListening ? "मम्मा, बोलिए, मैं सुन रहा हूँ..." : "प्यारा Companion बोल रहा है..."}
          </span>
          <div className="flex items-end gap-1 h-5">
            <span className="w-1 bg-brand-orange rounded-full animate-bounce h-3" style={{ animationDelay: "0.1s" }} />
            <span className="w-1 bg-amber-600 rounded-full animate-bounce h-5" style={{ animationDelay: "0.3s" }} />
            <span className="w-1 bg-[#2D241F] rounded-full animate-bounce h-2" style={{ animationDelay: "0.5s" }} />
            <span className="w-1 bg-brand-orange rounded-full animate-bounce h-4" style={{ animationDelay: "0.2s" }} />
          </div>
        </div>
      )}

      {/* Preset loving prompt selection for Elderly */}
      <div className="px-4 py-3 bg-white/40 backdrop-blur-md border-t border-white/60">
        <p className="text-[10px] font-bold text-[#8C7A70] uppercase tracking-wide mb-2 flex items-center gap-1">
          <span>मम्मा के पसंदीदा सवाल (मददगार बटन)</span>
        </p>
        <div className="flex gap-2 overflow-x-auto pb-1.5 no-scrollbar scroll-smooth">
          {PRESET_QUERIES.map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(q.text)}
              className="flex-shrink-0 bg-white/50 backdrop-blur-md border border-white/60 text-[#2D241F] rounded-2xl px-3.5 py-2.5 text-xs font-bold transition-all shadow-sm active:scale-95 hover:bg-white"
            >
              {q.text}
            </button>
          ))}
        </div>
      </div>

      {/* Core Voice Button Area */}
      <div className="bg-white/60 backdrop-blur-md p-4 border-t border-white/60 flex flex-col items-center gap-3">
        {/* HUGE Microphone Touch Target */}
        <button
          id="huge-voice-trigger"
          onClick={toggleListening}
          className={`w-20 h-20 rounded-full flex items-center justify-center shadow-lg transition-all transform active:scale-90 ${
            isListening
              ? "bg-red-500 text-white animate-pulse ring-8 ring-red-100"
              : "bg-brand-orange text-white hover:bg-[#D45B12] ring-8 ring-orange-50/50"
          }`}
        >
          {isListening ? <MicOff className="w-10 h-10" /> : <Mic className="w-10 h-10 animate-pulse" />}
        </button>
        <span className="text-xs font-bold text-brand-dark">
          {isListening ? "सुनना बंद करने के लिए छुएं" : "बोलने के लिए दबाएं (Tap to Speak)"}
        </span>

        {/* Traditional Input fall-back for children/caregiver */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage(inputText);
          }}
          className="w-full flex items-center gap-2 mt-1"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="यहाँ टाइप करें (लिखकर पूछें)..."
            className="flex-1 bg-white/50 border border-white/60 rounded-2xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:border-brand-orange focus:bg-white transition-all text-[#2D241F]"
          />
          <button
            type="submit"
            className="bg-[#2D241F] hover:bg-black text-white p-3 rounded-2xl transition-colors shadow-sm active:scale-95"
          >
            <Send className="w-4 h-4 text-white" />
          </button>
        </form>
      </div>
    </div>
  );
}
