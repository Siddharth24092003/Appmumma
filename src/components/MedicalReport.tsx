import React, { useState } from "react";
import { FileText, Upload, Plus, AlertTriangle, Check, RefreshCw, ChevronRight, HelpCircle } from "lucide-react";
import { MedicalReport } from "../types";
import { SAMPLE_REPORTS } from "../data";

interface MedicalReportProps {
  reports: MedicalReport[];
  onAddReport: (newReport: MedicalReport) => void;
  onAddHealthPoint: (pts: number) => void;
}

export default function MedicalReportView({ reports, onAddReport, onAddHealthPoint }: MedicalReportProps) {
  const [selectedReport, setSelectedReport] = useState<MedicalReport | null>(SAMPLE_REPORTS[0] as any);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  // Handle actual file upload and trigger Express Gemini API OCR
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadError("");

    try {
      // Step 1: Read file and convert to base64
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve, reject) => {
        reader.onload = () => {
          const result = reader.result as string;
          // Extract the raw base64 string from the Data URL
          const base64Data = result.split(",")[1];
          resolve(base64Data);
        };
        reader.onerror = (err) => reject(err);
      });

      reader.readAsDataURL(file);
      const base64Data = await base64Promise;

      // Step 2: Post to our Express proxy backend
      const response = await fetch("/api/analyze-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: base64Data,
          mimeType: file.type,
          fileName: file.name,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to analyze medical report");
      }

      onAddReport(data);
      setSelectedReport(data);
      onAddHealthPoint(20); // Add substantial health points for medical check!
    } catch (err: any) {
      console.error(err);
      setUploadError(err.message || "रिपोर्ट का विश्लेषण नहीं हो सका। कृपया जांचें कि एपीआई कुंजी मौजूद है।");
    } finally {
      setIsUploading(false);
    }
  };

  const getSeverityBadgeColor = (severity: string) => {
    switch (severity) {
      case "high":
        return "bg-amber-100 text-amber-800 border-amber-300";
      case "critical":
        return "bg-red-100 text-red-800 border-red-300 animate-pulse";
      case "low":
        return "bg-blue-100 text-blue-800 border-blue-300";
      default:
        return "bg-emerald-100 text-emerald-800 border-emerald-300";
    }
  };

  const getSeverityIcon = (severity: string) => {
    if (severity === "high" || severity === "critical") {
      return <AlertTriangle className="w-4 h-4" />;
    }
    return <Check className="w-4 h-4" />;
  };

  return (
    <div className="flex flex-col h-full bg-amber-50/20" id="medical-report-tab">
      {/* Scrollable Report Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
        {/* Instructions Banner */}
        <div className="bg-white border border-amber-100 rounded-2xl p-4 shadow-sm space-y-3">
          <h3 className="text-lg font-display font-bold text-amber-900 flex items-center gap-2">
            <FileText className="w-5 h-5 text-amber-600" />
            <span>मम्मा की जांच रिपोर्ट गाइड (OCR)</span>
          </h3>
          <p className="text-sm text-gray-500 leading-relaxed">
            पर्चे या खून की जांच रिपोर्ट की तस्वीर अपलोड करें। हमारी कृत्रिम बुद्धिमत्ता (AI) मम्मा को समझाएगी कि रिपोर्ट में लिखे अंकों का क्या मतलब है।
          </p>

          {/* Upload Button Touch Target */}
          <div className="pt-1.5 flex flex-wrap gap-2.5">
            <label className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white font-bold px-4 py-3 rounded-xl shadow-sm transition-colors cursor-pointer text-sm">
              <Upload className="w-4 h-4" />
              <span>कैमरा / फोटो अपलोड करें</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
                disabled={isUploading}
              />
            </label>

            {/* Simulated Demo Reports */}
            <div className="w-full flex flex-col gap-1.5 pt-2">
              <span className="text-xs font-bold text-amber-800">लाइव डेमो रिपोर्ट्स चुनें (टैप करें)</span>
              <div className="flex gap-2">
                {SAMPLE_REPORTS.map((rep, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setSelectedReport(rep as any);
                      onAddHealthPoint(2);
                    }}
                    className={`text-xs px-3 py-2 border rounded-lg font-medium transition-colors ${
                      selectedReport?.title === rep.title
                        ? "bg-amber-100 text-amber-900 border-amber-400 font-bold"
                        : "bg-white text-gray-600 border-gray-200"
                    }`}
                  >
                    {rep.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {uploadError && (
          <div className="bg-red-50 border border-red-100 text-red-700 p-3 rounded-xl text-xs">
            {uploadError}
          </div>
        )}

        {isUploading && (
          <div className="bg-white border border-amber-100 p-8 rounded-2xl text-center space-y-4 shadow-sm animate-pulse">
            <RefreshCw className="w-10 h-10 animate-spin text-amber-500 mx-auto" />
            <h4 className="text-lg font-bold text-amber-900">रिपोर्ट पढ़ी जा रही है...</h4>
            <p className="text-sm text-gray-500 max-w-xs mx-auto">
              हम रिपोर्ट में लिखे हर एक मूल्य को बहुत बारीकी से स्कैन कर रहे हैं ताकि मम्मा को सरल भाषा में समझा सकें।
            </p>
          </div>
        )}

        {/* Selected Report Output View */}
        {!isUploading && selectedReport ? (
          <div className="space-y-4">
            {/* Header Detail Card */}
            <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white p-5 rounded-2xl shadow-sm space-y-2">
              <span className="bg-white/20 text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                {selectedReport.date}
              </span>
              <h3 className="text-xl font-display font-bold">{selectedReport.title}</h3>
              <p className="text-sm opacity-90 leading-relaxed pt-1">
                {selectedReport.summaryHindi}
              </p>
            </div>

            {/* Warning Note */}
            <div className="bg-amber-50 border border-amber-200 text-amber-800 text-xs px-3.5 py-2.5 rounded-xl leading-relaxed">
              ⚠️ <b>मददगार चेतावनी:</b> यह विश्लेषण केवल मम्मा की समझ बढ़ाने के लिए है। बीमारी के इलाज के लिए अपने डॉक्टर की सलाह का ही पालन करें।
            </div>

            {/* Abnormal Values Segment */}
            <div className="space-y-3.5">
              <h4 className="text-base font-display font-bold text-amber-900 flex items-center gap-1.5 pl-1">
                <span>जांच का सरल अर्थ (Parameters)</span>
              </h4>

              <div className="space-y-3">
                {selectedReport.abnormalValues.map((val, idx) => (
                  <div key={idx} className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm space-y-2.5">
                    {/* Title Row */}
                    <div className="flex items-start justify-between">
                      <div className="space-y-0.5">
                        <span className="text-xs text-gray-400 block uppercase font-bold tracking-wider font-mono">जांच का नाम</span>
                        <h5 className="font-bold text-gray-800 text-base leading-tight">{val.parameter}</h5>
                      </div>
                      
                      {/* Severity Pill */}
                      <span className={`flex items-center gap-1.5 px-2.5 py-1 border text-xs font-bold rounded-lg ${getSeverityBadgeColor(val.severity)}`}>
                        {getSeverityIcon(val.severity)}
                        <span className="uppercase">{val.severity}</span>
                      </span>
                    </div>

                    {/* Value Metrics Row */}
                    <div className="grid grid-cols-2 gap-4 bg-gray-50/50 p-2.5 rounded-xl text-xs font-mono">
                      <div>
                        <span className="text-gray-400 block">मम्मा की वैल्यू</span>
                        <span className="text-sm font-bold text-gray-800">{val.value}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block">सही पैमाना (Ref Range)</span>
                        <span className="text-sm font-bold text-gray-600">{val.referenceRange}</span>
                      </div>
                    </div>

                    {/* Hindi Simple Explanation */}
                    <div className="border-t border-amber-50/50 pt-2 flex gap-2">
                      <span className="text-amber-500">👵</span>
                      <div className="space-y-0.5">
                        <span className="text-[11px] font-bold text-amber-800 uppercase block tracking-wide">सरल शब्दों में:</span>
                        <p className="text-sm text-gray-600 leading-relaxed font-medium">
                          {val.simpleExplanationHindi}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Dietary Advice Box */}
            <div className="bg-white border border-amber-100 rounded-2xl p-4 shadow-sm space-y-2">
              <h4 className="font-display font-bold text-amber-900 text-base">आज से खाने में सुधार (Dietary Advice)</h4>
              <p className="text-sm text-gray-600 leading-relaxed bg-emerald-50/30 p-3 rounded-xl border border-emerald-100/30 font-medium">
                {selectedReport.dietaryAdviceHindi}
              </p>
            </div>

            {/* Question Cards for Doctor Visit */}
            <div className="space-y-2.5">
              <h4 className="text-base font-display font-bold text-amber-900 flex items-center gap-1 pl-1">
                <HelpCircle className="w-5 h-5 text-amber-600" />
                <span>डॉक्टर साहब से पूछने वाले सवाल 🩺</span>
              </h4>
              <p className="text-xs text-gray-500 leading-relaxed pl-1 mb-1">
                अगली बार डॉक्टर के पास जाने पर मम्मा या उनके बच्चे इन सवालों को सीधे डॉक्टर से पूछ सकते हैं:
              </p>
              
              <div className="space-y-2">
                {selectedReport.preparedQuestionsHindi.map((q, idx) => (
                  <div key={idx} className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-100/50 rounded-xl p-3.5 flex items-start gap-3 shadow-sm">
                    <span className="bg-amber-200/60 text-amber-900 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <p className="text-sm text-amber-950 font-semibold leading-relaxed">
                      {q}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          !isUploading && (
            <div className="bg-white border border-amber-100 p-8 rounded-2xl text-center space-y-3 shadow-sm">
              <FileText className="w-12 h-12 text-gray-300 mx-auto" />
              <h4 className="text-lg font-bold text-amber-900">कोई रिपोर्ट लोड नहीं है</h4>
              <p className="text-sm text-gray-500">
                कृपया ऊपर दिए गए बटनों में से कोई एक डेमो रिपोर्ट चुनें या नई तस्वीर अपलोड करें।
              </p>
            </div>
          )
        )}
      </div>
    </div>
  );
}
