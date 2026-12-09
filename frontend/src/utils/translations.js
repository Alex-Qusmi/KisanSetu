export const TRANSLATIONS = {
  en: {
    // Workspace header
    programsLabel: "Programs",
    smsAlertsLabel: "SMS Alerts",
    refresh: "Refresh",
    editProfile: "Edit Profile",

    // Tabs
    tabPrograms: "Village Programs",
    tabSms: "SMS Alerts",

    // Categories
    catAll: "All",
    catScheme: "Schemes",
    catTool: "Tools",
    catTraining: "Training",
    catCollaboration: "Collaborations",

    // Category badges
    badgeScheme: "Scheme",
    badgeTool: "Tool",
    badgeTraining: "Training",
    badgeCollaboration: "Collaboration",
    badgeProgram: "Program",

    // Program card
    verified: "Verified",
    eligibility: "Eligibility",
    location: "Location",
    deadline: "Deadline",
    reportFeedback: "Report fee / Feedback",
    source: "Source",

    // Empty states
    emptyProgramsTitle: "No published programs in this category for",
    emptyProgramsDesc:
      "When an admin verifies and publishes a new scheme, tool, training, or NGO collaboration, it will appear here and arrive by SMS.",
    emptySmsTitle: "No SMS alerts received yet",
    emptySmsDescPrefix: "Verified alerts sent to +91",
    emptySmsDescSuffix: "will be logged here automatically.",

    // SMS card
    smsSent: "SMS Sent",
    smsPending: "Pending",
    awaitingDelivery: "Awaiting delivery",
    officialNotice: "Official Notice",
    officialSource: "Official Source",
    villageAlert: "Village Alert",

    // Status & errors
    profileUpdated: "Profile updated successfully.",
    tryAgain: "Try again",
    logout: "Logout",
  },
  hi: {
    // Workspace header
    programsLabel: "योजनाएं",
    smsAlertsLabel: "एसएमएस अलर्ट",
    refresh: "रिफ्रेश करें",
    editProfile: "प्रोफ़ाइल बदलें",

    // Tabs
    tabPrograms: "ग्राम योजनाएं",
    tabSms: "एसएमएस अलर्ट",

    // Categories
    catAll: "सभी",
    catScheme: "योजनाएं",
    catTool: "उपकरण",
    catTraining: "प्रशिक्षण",
    catCollaboration: "सहयोग",

    // Category badges
    badgeScheme: "योजना",
    badgeTool: "उपकरण",
    badgeTraining: "प्रशिक्षण",
    badgeCollaboration: "सहयोग",
    badgeProgram: "कार्यक्रम",

    // Program card
    verified: "सत्यापित",
    eligibility: "पात्रता",
    location: "स्थान",
    deadline: "अंतिम तिथि",
    reportFeedback: "शुल्क शिकायत / फ़ीडबैक",
    source: "आधिकारिक स्रोत",

    // Empty states
    emptyProgramsTitle: "इस श्रेणी में अभी कोई प्रकाशित योजना नहीं है —",
    emptyProgramsDesc:
      "जब एडमिन किसी नई योजना, उपकरण, प्रशिक्षण या एनजीओ सहयोग को सत्यापित और प्रकाशित करेगा, तो वह यहाँ दिखेगी और एसएमएस द्वारा मिलेगी।",
    emptySmsTitle: "अभी तक कोई एसएमएस अलर्ट नहीं मिला",
    emptySmsDescPrefix: "+91",
    emptySmsDescSuffix: "पर भेजे गए सत्यापित अलर्ट यहाँ अपने आप दर्ज होंगे।",

    // SMS card
    smsSent: "एसएमएस भेजा गया",
    smsPending: "प्रतीक्षारत",
    awaitingDelivery: "डिलीवरी की प्रतीक्षा",
    officialNotice: "आधिकारिक सूचना",
    officialSource: "आधिकारिक स्रोत",
    villageAlert: "ग्राम अलर्ट",

    // Status & errors
    profileUpdated: "प्रोफ़ाइल सफलतापूर्वक अपडेट हो गई।",
    tryAgain: "पुनः प्रयास करें",
    logout: "लॉगआउट",
  },
};

export function resolveUiLang(farmerLanguage) {
  const saved = localStorage.getItem("kisansetu_ui_lang");
  if (saved === "en" || saved === "hi") return saved;
  const normalized = (farmerLanguage || "").toLowerCase();
  if (
    normalized.includes("hindi") ||
    normalized.includes("garhwali") ||
    normalized.includes("kumaoni")
  ) {
    return "hi";
  }
  return "en";
}

export function setUiLang(lang) {
  if (lang === "en" || lang === "hi") {
    localStorage.setItem("kisansetu_ui_lang", lang);
  }
}