import React, { useState } from "react";
import { Shield, Bell, Heart, Plus, Save, Users, Settings, Award, Trash } from "lucide-react";
import { MummaProfile, Medicine, CaregiverAlert } from "../types";

interface CaregiverPortalProps {
  profile: MummaProfile;
  medicines: Medicine[];
  onAddMedicine: (newMed: Medicine) => void;
  onRemoveMedicine: (id: string) => void;
  onUpdateProfile: (updatedProfile: MummaProfile) => void;
  onAddHealthPoint: (pts: number) => void;
}

const INITIAL_ALERTS: CaregiverAlert[] = [
  {
    id: "alert_1",
    type: "low_stock",
    title: "Metformin दवा का स्टॉक कम है",
    description: "मम्मा के पास Glycomet मधुमेह की दवा केवल 8 गोलियां बची हैं। कृपया जल्द ऑर्डर करें।",
    timestamp: "आज दोपहर 12:30 बजे",
    resolved: false,
  },
  {
    id: "alert_2",
    type: "medicine_missed",
    title: "दोपहर की ताकत की गोली छूटी",
    description: "मम्मा ने दोपहर 2:00 बजे की Neurobion ताकत की गोली पर टिक नहीं किया है। कृपया फोन कर याद दिलाएं।",
    timestamp: "आज दोपहर 02:45 बजे",
    resolved: false,
  },
];

export default function CaregiverPortal({
  profile,
  medicines,
  onAddMedicine,
  onRemoveMedicine,
  onUpdateProfile,
  onAddHealthPoint,
}: CaregiverPortalProps) {
  const [alerts, setAlerts] = useState<CaregiverAlert[]>(INITIAL_ALERTS);
  const [showAddForm, setShowAddForm] = useState(false);

  // Form states for kids to add new medicine remotely
  const [newMedName, setNewMedName] = useState("");
  const [newMedPurpose, setNewMedPurpose] = useState("");
  const [newMedDosage, setNewMedDosage] = useState("");
  const [newMedStock, setNewMedStock] = useState(30);
  const [newMedExp, setNewMedExp] = useState("");
  const [timingMorning, setTimingMorning] = useState(true);
  const [timingAfternoon, setTimingAfternoon] = useState(false);
  const [timingEvening, setTimingEvening] = useState(false);
  const [timingNight, setTimingNight] = useState(false);

  // Edit profile states
  const [editDiseases, setEditDiseases] = useState(profile.diseases.join(", "));
  const [editAllergies, setEditAllergies] = useState(profile.allergies.join(", "));

  const handleResolveAlert = (id: string) => {
    setAlerts(alerts.map((a) => (a.id === id ? { ...a, resolved: true } : a)));
    onAddHealthPoint(5);
  };

  const handleAddMedicineSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMedName.trim() || !newMedPurpose.trim()) return;

    const newMed: Medicine = {
      id: "med_" + Date.now(),
      name: newMedName,
      purpose: newMedPurpose,
      dosage: newMedDosage || "1 गोली",
      stock: Number(newMedStock) || 30,
      timing: {
        morning: timingMorning,
        afternoon: timingAfternoon,
        evening: timingEvening,
        night: timingNight,
      },
      takenToday: {},
      explanationHindi: newMedExp || "यह दवा आपके स्वस्थ शरीर और पोषण संवर्धन के लिए बच्चों द्वारा जोड़ी गई है।",
    };

    onAddMedicine(newMed);
    setShowAddForm(false);
    
    // Clear fields
    setNewMedName("");
    setNewMedPurpose("");
    setNewMedDosage("");
    setNewMedStock(30);
    setNewMedExp("");
    
    onAddHealthPoint(10);
  };

  const handleSaveProfileSettings = () => {
    const updated: MummaProfile = {
      ...profile,
      diseases: editDiseases.split(",").map((s) => s.trim()).filter(Boolean),
      allergies: editAllergies.split(",").map((s) => s.trim()).filter(Boolean),
    };
    onUpdateProfile(updated);
    alert("मम्मा की स्वास्थ्य प्रोफाइल सफलतापूर्वक अपडेट कर दी गई है! AI तदनुसार परामर्श देगा।");
  };

  // Compute stats for children
  const totalMeds = medicines.length;
  const takenCount = medicines.reduce((acc, med) => {
    const morningCount = med.takenToday.morning ? 1 : 0;
    const afternoonCount = med.takenToday.afternoon ? 1 : 0;
    const eveningCount = med.takenToday.evening ? 1 : 0;
    const nightCount = med.takenToday.night ? 1 : 0;
    return acc + morningCount + afternoonCount + eveningCount + nightCount;
  }, 0);

  return (
    <div className="flex flex-col h-full bg-transparent" id="caregiver-portal-tab">
      {/* Top Header Controls */}
      <div className="bg-[#2D241F] px-4 py-3 border-b border-[#2D241F]/40 flex items-center justify-between shadow-md text-white rounded-t-[40px]">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-emerald-400" />
          <span className="font-serif font-bold text-sm">केयरगिवर पोर्टल (Caregiver sync)</span>
        </div>
        <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-bold px-3 py-1 rounded-full border border-emerald-500/30 animate-pulse">
          दूरस्थ लाइव सिंक सक्रिय 🟢
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
        {/* Child Alert Box */}
        <div className="bg-white/50 backdrop-blur-md border border-white/60 rounded-[32px] p-5 shadow-sm space-y-2">
          <h4 className="font-serif font-bold text-[#2D241F] text-base flex items-center gap-1.5">
            <Bell className="w-4 h-4 text-brand-orange fill-brand-orange animate-bounce" />
            <span>लाइव सुरक्षा अलर्ट्स ({alerts.filter((a) => !a.resolved).length})</span>
          </h4>
          
          <div className="space-y-2">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className={`p-3 rounded-2xl border flex items-start justify-between gap-3 ${
                  alert.resolved
                    ? "bg-slate-50/50 border-slate-100 text-slate-400"
                    : "bg-orange-50/40 border-orange-200 text-[#2D241F]"
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs">{alert.title}</span>
                    <span className="text-[9px] text-gray-400 font-mono font-bold">{alert.timestamp}</span>
                  </div>
                  <p className="text-[11px] leading-relaxed text-[#8C7A70] font-semibold">{alert.description}</p>
                </div>
                
                {!alert.resolved && (
                  <button
                    onClick={() => handleResolveAlert(alert.id)}
                    className="flex-shrink-0 text-[10px] bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-2.5 py-1 rounded-xl shadow-sm transition-all active:scale-95"
                  >
                    सुलझाएं
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Parent Compliance Dashboard */}
        <div className="bg-white/50 backdrop-blur-md border border-white/60 rounded-[32px] p-5 shadow-sm space-y-3">
          <h4 className="font-serif font-bold text-[#2D241F] text-base">कृष्णा देवी (मम्मा) की आज की स्थिति</h4>
          
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[#FAF7F2]/60 border border-white/50 p-3.5 rounded-2xl space-y-1 text-center">
              <span className="text-[10px] text-[#8C7A70] uppercase font-bold">दवाइयों का सेवन</span>
              <span className="text-2xl font-serif font-black text-brand-dark block">{takenCount} खुराक</span>
              <span className="text-[10px] text-brand-muted font-semibold">आज ली गई दवाइयां</span>
            </div>
            
            <div className="bg-[#FAF7F2]/60 border border-white/50 p-3.5 rounded-2xl space-y-1 text-center">
              <span className="text-[10px] text-[#8C7A70] uppercase font-bold">संपादित स्वास्थ्य स्कोर</span>
              <span className="text-2xl font-serif font-black text-emerald-600 block flex items-center justify-center gap-1">
                🏆 {takenCount * 10 > 100 ? 100 : takenCount * 10}%
              </span>
              <span className="text-[10px] text-brand-muted font-semibold">दिन की कुल स्वस्थता</span>
            </div>
          </div>
        </div>

        {/* Remote Medicine Manager */}
        <div className="bg-white/50 backdrop-blur-md border border-white/60 rounded-[32px] p-5 shadow-sm space-y-3">
          <div className="flex justify-between items-center">
            <h4 className="font-serif font-bold text-[#2D241F] text-base">मम्मा की दवाइयां प्रबंधित करें</h4>
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="bg-[#2D241F] hover:bg-black text-white font-bold text-xs px-3 py-1.5 rounded-xl flex items-center gap-1 shadow transition-all active:scale-95"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>दवा जोड़ें</span>
            </button>
          </div>

          {showAddForm && (
            <form onSubmit={handleAddMedicineSubmit} className="bg-[#FAF7F2]/60 border border-white/50 p-4 rounded-2xl space-y-3">
              <h5 className="font-bold text-brand-dark text-xs">नई दवा की जानकारी लिखें</h5>
              
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] text-[#8C7A70] block font-bold">दवा का नाम (अंग्रेजी)</label>
                  <input
                    type="text"
                    required
                    value={newMedName}
                    onChange={(e) => setNewMedName(e.target.value)}
                    placeholder="e.g. Calcium-D3"
                    className="w-full bg-white border border-white rounded-lg px-3 py-1.5 text-xs focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-[#8C7A70] block font-bold">उपयोग (Hindi Purpose)</label>
                  <input
                    type="text"
                    required
                    value={newMedPurpose}
                    onChange={(e) => setNewMedPurpose(e.target.value)}
                    placeholder="e.g. हड्डियों की मजबूती"
                    className="w-full bg-white border border-white rounded-lg px-3 py-1.5 text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] text-[#8C7A70] block font-bold">मात्रा (Dosage)</label>
                  <input
                    type="text"
                    value={newMedDosage}
                    onChange={(e) => setNewMedDosage(e.target.value)}
                    placeholder="e.g. 1 गोली"
                    className="w-full bg-white border border-white rounded-lg px-3 py-1.5 text-xs focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-[#8C7A70] block font-bold">स्टॉक संख्या</label>
                  <input
                    type="number"
                    value={newMedStock}
                    onChange={(e) => setNewMedStock(Number(e.target.value))}
                    className="w-full bg-white border border-white rounded-lg px-3 py-1.5 text-xs focus:outline-none"
                  />
                </div>
              </div>

              {/* Timing Selection */}
              <div className="space-y-1">
                <label className="text-[10px] text-[#8C7A70] block font-bold">लेने का समय चुनें (Multiple allowed)</label>
                <div className="flex flex-wrap gap-2.5">
                  <label className="flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                    <input type="checkbox" checked={timingMorning} onChange={(e) => setTimingMorning(e.target.checked)} />
                    <span>सुबह</span>
                  </label>
                  <label className="flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                    <input type="checkbox" checked={timingAfternoon} onChange={(e) => setTimingAfternoon(e.target.checked)} />
                    <span>दोपहर</span>
                  </label>
                  <label className="flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                    <input type="checkbox" checked={timingEvening} onChange={(e) => setTimingEvening(e.target.checked)} />
                    <span>शाम</span>
                  </label>
                  <label className="flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                    <input type="checkbox" checked={timingNight} onChange={(e) => setTimingNight(e.target.checked)} />
                    <span>रात</span>
                  </label>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-[#8C7A70] block font-bold">सरल हिंदी विवरण (Mumma can read/hear)</label>
                <textarea
                  value={newMedExp}
                  onChange={(e) => setNewMedExp(e.target.value)}
                  placeholder="e.g. यह गोली हड्डियों को मजबूती देती है और जोड़ों के दर्द को शांत करती है।"
                  className="w-full bg-white border border-white rounded-lg px-3 py-1.5 text-xs h-16 resize-none focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="text-xs text-[#8C7A70] hover:bg-gray-200 px-3 py-1.5 rounded-lg"
                >
                  रद्द करें
                </button>
                <button
                  type="submit"
                  className="text-xs bg-[#2D241F] hover:bg-black text-white font-bold px-4 py-1.5 rounded-lg flex items-center gap-1 shadow transition-all active:scale-95"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>दवा सहेजें</span>
                </button>
              </div>
            </form>
          )}

          {/* Current Medicines Grid with Delete option */}
          <div className="divide-y divide-white/40 border border-white/50 rounded-2xl overflow-hidden bg-white/30">
            {medicines.map((med) => (
              <div key={med.id} className="p-3 flex items-center justify-between text-xs">
                <div>
                  <h5 className="font-bold text-[#2D241F]">{med.name}</h5>
                  <p className="text-[#8C7A70] font-medium">{med.dosage} | {med.purpose}</p>
                </div>
                
                <button
                  onClick={() => onRemoveMedicine(med.id)}
                  className="p-1.5 rounded-xl hover:bg-red-50 text-red-500 hover:text-red-700 transition-colors"
                  title="दवा हटाएं"
                >
                  <Trash className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Remote Profile & Fasting restrictions */}
        <div className="bg-white/50 backdrop-blur-md border border-white/60 rounded-[32px] p-5 shadow-sm space-y-3">
          <h4 className="font-serif font-bold text-[#2D241F] text-base">मम्मा के रोग एवं एलर्जी प्रबंधित करें</h4>
          
          <div className="space-y-3 text-xs">
            <div className="space-y-1">
              <label className="text-[#8C7A70] block font-bold">बीमारियाँ / चिकित्सकीय स्थितियां (अल्पविराम , से अलग करें)</label>
              <input
                type="text"
                value={editDiseases}
                onChange={(e) => setEditDiseases(e.target.value)}
                className="w-full bg-white/40 border border-white/50 rounded-lg px-3 py-2 focus:bg-white focus:outline-none font-medium text-[#2D241F]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[#8C7A70] block font-bold">एलर्जी (Allergies)</label>
              <input
                type="text"
                value={editAllergies}
                onChange={(e) => setEditAllergies(e.target.value)}
                className="w-full bg-white/40 border border-white/50 rounded-lg px-3 py-2 focus:bg-white focus:outline-none font-medium text-[#2D241F]"
              />
            </div>

            <button
              onClick={handleSaveProfileSettings}
              className="w-full bg-[#2D241F] hover:bg-black text-white font-bold py-2.5 rounded-xl shadow flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
            >
              <Save className="w-4 h-4" />
              <span>चिकित्सकीय प्रोफाइल अपडेट करें</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
