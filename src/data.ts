import { MummaProfile, Medicine, DailyMealPlan, ExerciseItem, MedicalReport, GardenPlant } from "./types";

export const DEFAULT_MUMMA_PROFILE: MummaProfile = {
  name: "कृष्णा देवी (Mumma)",
  age: 68,
  weight: 62,
  height: 154,
  wakeUpTime: "06:00 AM",
  sleepTime: "09:30 PM",
  diseases: ["उच्च रक्तचाप (High BP)", "टाइप 2 मधुमेह (Type 2 Diabetes)"],
  allergies: ["मूंगफली (Peanuts)"],
  favouriteFoods: ["मूंग दाल खिचड़ी", "लौकी का सूप", "घर का बना दलिया", "ताजा पपीता"],
  dislikedFoods: ["ज्यादा तीखा खाना", "बाहर का जंक फूड", "ठंडा दूध"],
  doctorInstructions: [
    "नमक का सेवन कम रखें",
    "हर भोजन के बाद 10 मिनट टहलें",
    "खाली पेट शुगर की दवा लें",
  ],
  language: "Hindi",
};

export const INITIAL_MEDICINES: Medicine[] = [
  {
    id: "med_1",
    name: "Amlodipine (Amlo-5)",
    purpose: "रक्तचाप (High BP) के लिए",
    timing: { morning: true, afternoon: false, evening: false, night: false },
    dosage: "1 गोली (नाश्ते के बाद)",
    stock: 24,
    takenToday: {},
    explanationHindi: "यह दवा आपकी रक्त धमनियों को आराम देती है जिससे ब्लड प्रेशर सामान्य रहता है और दिल पर दबाव कम होता है।",
    interactionsHindi: "इसे केले या संतरे के रस के तुरंत बाद न लें, और नमक कम रखें।",
  },
  {
    id: "med_2",
    name: "Glycomet GP 1/500",
    purpose: "मधुमेह (Sugar) नियंत्रण के लिए",
    timing: { morning: true, afternoon: false, evening: false, night: true },
    dosage: "1 गोली (सुबह नाश्ते से पहले और रात के खाने के बाद)",
    stock: 8,
    takenToday: {},
    explanationHindi: "यह शरीर में इंसुलिन के असर को बढ़ाती है और खून में शुगर की मात्रा को नियंत्रित रखती है।",
    interactionsHindi: "खाली पेट इसे लेने से घबराहट हो सकती है। इसे समय पर ही लें।",
  },
  {
    id: "med_3",
    name: "Neurobion Forte",
    purpose: "नसों की कमजोरी और ताकत के लिए",
    timing: { morning: false, afternoon: true, evening: false, night: false },
    dosage: "1 गोली (दोपहर के भोजन के बाद)",
    stock: 35,
    takenToday: {},
    explanationHindi: "यह विटामिन बी-कॉम्प्लेक्स की गोली है, जो नसों में झनझनाहट और कमजोरी दूर कर ताकत देती है।",
    interactionsHindi: "सामान्य मल्टीविटामिन है, पानी के साथ लें।",
  },
];

export const INITIAL_MEAL_PLAN: DailyMealPlan = {
  breakfast: {
    title: "Oats Vegetable Upma",
    hindiTitle: "ओट्स और हरी सब्जियों का उपमा",
    time: "08:30 AM",
    descriptionHindi: "बारीक कटे गाजर, मटर और सूजी की जगह भुने हुए ओट्स से बना हल्का उपमा, जिसमें थोड़ा नींबू निचोड़ा गया है।",
    nutrients: {
      protein: "6g",
      fiber: "5.5g",
      iron: "2.5mg",
      calcium: "45mg",
      calories: "180 kcal",
    },
    whyChosenHindi: "ओट्स में बीटा-ग्लूकेन फाइबर होता है जो शुगर को धीरे-धीरे बढ़ाता है और ब्लड प्रेशर को काबू रखने में मदद करता है। इसमें नमक बहुत कम रखा गया है।",
  },
  lunch: {
    title: "Dalia, Lauki Sabzi & Curd",
    hindiTitle: "गेहूं का दलिया, लौकी की सब्जी और ताजा दही",
    time: "01:30 PM",
    descriptionHindi: "एक कटोरी बिना तेल-मसाले की लौकी की सब्जी, पतली दाल और एक कटोरी बिना मलाई वाला ताजा दही।",
    nutrients: {
      protein: "9g",
      fiber: "6g",
      iron: "3.2mg",
      calcium: "180mg",
      calories: "240 kcal",
    },
    whyChosenHindi: "दही से पाचन अच्छा रहता है और कैल्शियम मिलता है जो आपकी हड्डियों के लिए बहुत जरूरी है। लौकी आपके ब्लड प्रेशर को शांत और ठंडा रखती है।",
  },
  eveningSnack: {
    title: "Papaya & Roasted Makhana",
    hindiTitle: "ताजा पपीता और भुने हुए मखाने",
    time: "05:00 PM",
    descriptionHindi: "एक छोटी कटोरी कटा हुआ ताजा पपीता और मुट्ठी भर बिना तेल के सेंधा नमक वाले मखाने।",
    nutrients: {
      protein: "3g",
      fiber: "3.5g",
      iron: "1.1mg",
      calcium: "60mg",
      calories: "95 kcal",
    },
    whyChosenHindi: "शाम को भूख लगने पर मखाना कैल्शियम और मैग्नीशियम का शानदार स्रोत है, और पपीता पेट को साफ रखता है।",
  },
  dinner: {
    title: "Moong Dal Khichdi with Ghee",
    hindiTitle: "मूंग दाल की पतली खिचड़ी (आधा चम्मच घी)",
    time: "08:00 PM",
    descriptionHindi: "हल्दी और जीरा छौंक के साथ बनी हल्की मूंग दाल की खिचड़ी, आसानी से पचने वाली और पौष्टिक।",
    nutrients: {
      protein: "8g",
      fiber: "4g",
      iron: "2.2mg",
      calcium: "35mg",
      calories: "190 kcal",
    },
    whyChosenHindi: "रात का भोजन हल्का होना चाहिए ताकि नींद अच्छी आए और सुबह पेट साफ रहे। मूंग की दाल प्रोटीन से भरपूर और पचाने में सबसे आसान होती है।",
  },
  tipsHindi: [
    "मम्मा, भोजन हमेशा धीरे-धीरे चबाकर खाएं, जल्दबाजी न करें।",
    "खाने के तुरंत बाद लेटने की बजाय कम से कम 100 कदम धीरे-धीरे टहलें।",
    "शाम 6 बजे के बाद चाय या कॉफी का सेवन बिल्कुल न करें, इससे रात की नींद प्रभावित हो सकती है।",
  ],
};

export const INITIAL_EXERCISES: ExerciseItem[] = [
  {
    id: "ex_1",
    title: "Gentle Morning Walk",
    hindiTitle: "सुबह की शांत सैर",
    type: "walking",
    duration: "15 मिनट",
    descriptionHindi: "ताज़ी हवा में अपनी सहज गति से चलना। पैरों की ताकत बढ़ाता है और मन को खुश करता है।",
    stepsHindi: [
      "आरामदायक जूते या चप्पल पहनें।",
      "रीढ़ को सीधा रखें और सामने की ओर देखें।",
      "लंबी, गहरी सांसें लेते हुए धीरे-धीरे चलें।",
      "थकावट महसूस होने पर तुरंत बेंच पर बैठ जाएं।",
    ],
    iconName: "Footprints",
    completedToday: false,
  },
  {
    id: "ex_2",
    title: "Chair Joint Stretching",
    hindiTitle: "कुर्सी पर बैठकर जोड़ों की स्ट्रेचिंग",
    type: "joints",
    duration: "10 मिनट",
    descriptionHindi: "गठिया और जोड़ों के दर्द के लिए कुर्सी पर बैठकर की जाने वाली हल्की कसरत।",
    stepsHindi: [
      "एक मजबूत बिना पहियों वाली कुर्सी पर सीधे बैठ जाएं।",
      "धीरे से अपने दाहिने पैर को सामने की तरफ उठाएं और उंगलियों को अंदर-बाहर घुमाएं।",
      "फिर दोनों हाथों को सीधे फैलाकर कलाइयों को गोल-गोल घुमाएं।",
      "गर्दन को धीरे-धीरे एक बार बाईं ओर और एक बार दाईं ओर घुमाएं (झटका न दें)।",
    ],
    iconName: "Accessibility",
    completedToday: false,
  },
  {
    id: "ex_3",
    title: "Pranayama / Deep Breathing",
    hindiTitle: "प्राणायाम और फेफड़ों की कसरत",
    type: "breathing",
    duration: "8 मिनट",
    descriptionHindi: "रक्तचाप (BP) को तुरंत सामान्य करने और मानसिक तनाव को दूर करने की जादुई सांस प्रक्रिया।",
    stepsHindi: [
      "कमर सीधी करके सुखासन या कुर्सी पर बैठें।",
      "अपनी आंखें धीरे से बंद कर लें और पूरा ध्यान सांसों पर लाएं।",
      "अनुलोम-विलोम: दाहिने अंगूठे से दाहिनी नासिका बंद करें, बाईं से सांस लें। फिर दाईं से छोड़ें।",
      "इसे बिना जल्दबाजी के बहुत आराम से करें। चेहरे पर मुस्कान रखें।",
    ],
    iconName: "Wind",
    completedToday: false,
  },
];

export const INITIAL_GARDEN: GardenPlant[] = [
  { id: "plant_1", name: "Tulsi (Basil)", hindiName: "पवित्र तुलसी", stage: 3, healthPoints: 85, flowers: 1 },
  { id: "plant_2", name: "Marigold (Genda)", hindiName: "गेंदे का पौधा", stage: 2, healthPoints: 60, flowers: 0 },
  { id: "plant_3", name: "Aloe Vera", hindiName: "एलोवेरा", stage: 4, healthPoints: 95, flowers: 0 },
];

export const SAMPLE_REPORTS = [
  {
    name: "Thyroid Profile (TSH)",
    fileName: "thyroid_report.pdf",
    title: "थायराइड जांच रिपोर्ट (Thyroid Profile)",
    summaryHindi: "मम्मा, इस रिपोर्ट में आपका थायराइड हार्मोन (TSH) थोड़ा बढ़ा हुआ है। इसका मतलब है कि थायराइड ग्रंथि थोड़ी धीमी काम कर रही है (Hypothyroidism)। चिंता की कोई बात नहीं है, बस डॉक्टर की सलाह पर दवा की खुराक सही करनी होगी।",
    abnormalValues: [
      {
        parameter: "TSH (Thyroid Stimulating Hormone)",
        value: "6.8 uIU/mL",
        referenceRange: "0.4 - 4.5 uIU/mL",
        severity: "high" as const,
        simpleExplanationHindi: "यह थोड़ा सामान्य से ऊपर है। इसके कारण थोड़ा आलस या जोड़ों में दर्द महसूस हो सकता है।",
      },
      {
        parameter: "Free T3",
        value: "2.9 pg/mL",
        referenceRange: "2.0 - 4.4 pg/mL",
        severity: "normal" as const,
        simpleExplanationHindi: "यह बिल्कुल सामान्य है, जो कि अच्छी खबर है!",
      }
    ],
    dietaryAdviceHindi: "आयोडीन युक्त नमक खाएं। बंदगोभी, फूलगोभी और सोयाबीन का सेवन कम करें क्योंकि ये थायराइड के काम में बाधा डाल सकते हैं। भीगे हुए बादाम और अखरोट खाएं।",
    preparedQuestionsHindi: [
      "डॉक्टर साहब, क्या मुझे थायरोक्सिन दवा की खुराक बदलने की जरूरत है?",
      "मुझे अपने जोड़ों के दर्द के लिए क्या कोई अलग टेस्ट करवाना चाहिए?",
      "क्या मैं सुबह खाली पेट दूध पी सकती हूँ या दवा के कितने समय बाद कुछ खाऊँ?",
    ],
    trendAnalysis: "पिछले 3 महीनों की तुलना में TSH 7.4 से घटकर 6.8 हुआ है। दवा अच्छा काम कर रही है!",
  },
  {
    name: "Blood Sugar (HbA1c)",
    fileName: "sugar_report.png",
    title: "मधुमेह जांच रिपोर्ट (HbA1c & Blood Glucose)",
    summaryHindi: "मम्मा, आपकी खाली पेट की शुगर बहुत अच्छी है, लेकिन HbA1c (3 महीने की औसत शुगर) थोड़ी अधिक है। इसका मतलब है कि पिछले कुछ हफ्तों में शाम के समय या भोजन के बाद शुगर बढ़ी हुई थी। घबराएं नहीं, हम भोजन में थोड़ा फाइबर बढ़ाकर इसे ठीक कर लेंगे।",
    abnormalValues: [
      {
        parameter: "HbA1c (Glycated Haemoglobin)",
        value: "7.8 %",
        referenceRange: "< 5.7% (Normal), 5.7-6.4% (Prediabetes), >6.5% (Diabetes)",
        severity: "high" as const,
        simpleExplanationHindi: "यह बताता है कि पिछले 3 महीनों की औसत शुगर बढ़ी हुई है। इसे 7.0% के नीचे लाना हमारा लक्ष्य है।",
      },
      {
        parameter: "Fasting Blood Glucose",
        value: "105 mg/dL",
        referenceRange: "70 - 100 mg/dL",
        severity: "low" as const, // borderline normal
        simpleExplanationHindi: "सुबह खाली पेट की शुगर लगभग सामान्य है, यह बहुत बढ़िया है मम्मा!",
      }
    ],
    dietaryAdviceHindi: "सफेद चावल, मैदा और मीठे फलों (जैसे पका आम, चीकू) से परहेज करें। भोजन में चोकरयुक्त आटे की रोटी, मूंग की दाल और हरी पत्तेदार सब्जियां शामिल करें। करेले का जूस या मेथी दाना पानी सुबह ले सकती हैं।",
    preparedQuestionsHindi: [
      "डॉक्टर साहब, क्या मेरी रात की शुगर की दवा बदलने की जरूरत है?",
      "क्या मैं दोपहर में थोड़ा जामुन या अमरूद खा सकती हूँ?",
      "मेरी सुबह की खाली पेट शुगर तो ठीक है, फिर HbA1c क्यों ज्यादा आया?",
    ],
    trendAnalysis: "पिछली बार का HbA1c 8.2% था, इस बार 7.8% है। मम्मा, आपकी मेहनत रंग ला रही है! शाबाश!",
  }
];

export const SAMPLE_FOODS = [
  {
    name: "Aloo Paratha with Butter",
    hindiName: "आलू पराठा और मक्खन",
    image: "https://images.unsplash.com/photo-1626132647523-66f5bf380027?auto=format&fit=crop&w=600&q=80",
    result: {
      foodName: "Aloo Paratha with Butter",
      foodNameHindi: "आलू पराठा और मक्खन",
      nutrients: {
        protein: "5.2g",
        fiber: "2.1g",
        iron: "1.4mg",
        calcium: "25mg",
        calories: "380 kcal",
      },
      lovingSuggestionsHindi: [
        "मम्मा, आलू पराठा स्वादिष्ट है, लेकिन इसमें मक्खन की जगह सिर्फ आधा चम्मच शुद्ध घी लगाएं।",
        "पराठे के साथ एक कटोरी प्रोटीन और कैल्शियम से भरपूर ताजा दही जरूर खाएं, इससे पाचन भी अच्छा होगा और शुगर भी काबू में रहेगी!"
      ]
    }
  },
  {
    name: "Oats Khichdi",
    hindiName: "ओट्स खिचड़ी",
    image: "https://images.unsplash.com/photo-1601050690597-df056fb4ce78?auto=format&fit=crop&w=600&q=80",
    result: {
      foodName: "Oats Vegetable Khichdi",
      foodNameHindi: "सब्जियों वाली ओट्स खिचड़ी",
      nutrients: {
        protein: "7.5g",
        fiber: "6.2g",
        iron: "3.1mg",
        calcium: "55mg",
        calories: "185 kcal",
      },
      lovingSuggestionsHindi: [
        "अरे वाह मम्मा! यह तो बहुत ही शानदार और सेहतमंद भोजन चुना है आपने! शाबाश!",
        "इसमें फाइबर बहुत अच्छी मात्रा में है जो आपके शुगर लेवल को बिल्कुल बढ़ने नहीं देगा। इसमें थोड़ा धनिया पत्ती और नींबू का रस निचोड़ें, स्वाद और आयरन दोनों बढ़ जाएंगे!"
      ]
    }
  }
];
