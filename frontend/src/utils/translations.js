export const TRANSLATIONS = {
  en: {
    // Navbar & Common
    home: "Home",
    login: "Login",
    register: "Register",
    admin: "Admin",
    dashboard: "Dashboard",
    logout: "Logout",
    back: "Back",
    openMenu: "Open navigation menu",
    closeMenu: "Close navigation menu",

    // Workspace header (FarmerPage)
    programsLabel: "Programs",
    smsAlertsLabel: "SMS Alerts",
    refresh: "Refresh",
    editProfile: "Edit Profile",
    farmerFallback: "Farmer",
    assignedVillageFallback: "Assigned Village",
    yourNumberFallback: "your number",
    partProfile: "profile",
    errLoadFarmerPrefix: "Could not load",
    errLoadFarmerSuffix: "Make sure the backend server is running.",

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
    badgeEvent: "Event",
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

    // HomePage
    heroTitle: "Verified village schemes, delivered straight to your phone.",
    heroSubtitle:
      "Government subsidies, free tools, training camps, and fair-profit NGO collaborations—verified by admins and sent directly via SMS to keypad and smartphones.",
    getStarted: "Get Started",
    explorerTitle: "Verified village programs",
    explorerSubtitle: "Direct updates for farmers—zero middleman charges.",
    filterByVillage: "Filter by village",
    allFeaturedVillages: "All Featured Villages",
    selectedVillage: "Selected Village",
    verifiedOfficial: "Verified Official",
    homeEmptyTitle: "No published programs in this category yet.",
    homeEmptyDesc:
      "Register your phone number to get notified as soon as new schemes are verified for your village.",
    ctaSmsTitle: "Receive these alerts directly by SMS",
    ctaSmsDesc:
      "Register your village phone number once to see all programs and receive direct updates.",
    registerFree: "Register Free",

    // AuthPage
    authCreateTitle: "Create your account",
    authSignInTitle: "Sign in to KisanSetu",
    authCreateSubtitle:
      "Register your mobile number once to receive verified village schemes and SMS alerts.",
    authSignInSubtitle:
      "Access verified schemes, tools, and alerts for your village.",
    accountCreatedTitle: "Account created",
    accountCreatedMessage:
      "Your mobile number is registered for village SMS alerts. Enter your password to sign in.",
    sessionExpiredTitle: "Session expired",
    sessionExpiredDesc: "Please sign in again to continue.",
    dismissNotice: "Dismiss notice",

    // Auth Form Fields
    identifierLabel: "Phone number or email",
    identifierPlaceholder: "9876543210 or name@example.com",
    passwordLabel: "Password",
    passwordPlaceholder: "Enter your password",
    createPasswordPlaceholder: "Create a password",
    showPassword: "Show password",
    hidePassword: "Hide password",
    signInBtn: "Sign in",
    signingInBtn: "Signing in...",
    fullNameLabel: "Full name",
    fullNamePlaceholder: "Ramesh Kumar",
    mobileLabel: "Mobile number",
    villageLabel: "Village",
    loadingVillages: "Loading villages...",
    noVillagesAvailable: "No villages available",
    selectVillage: "Select your village",
    smsLanguageLabel: "SMS Language",
    emailLabel: "Email",
    optionalLabel: "(optional)",
    minCharsHint: "8+ chars",
    createAccountBtn: "Create account",
    creatingAccountBtn: "Creating account...",

    // Auth Validation & Errors
    errNameInvalid: "Enter your full name (at least 2 characters).",
    errPhoneInvalid: "Enter a valid 10-digit mobile number for SMS alerts.",
    errVillageInvalid: "Select your village to receive local alerts.",
    errPasswordInvalidPrefix: "Use at least 8 characters",
    errInvalidCredentials: "Invalid phone/email or password.",
    errAlreadyRegistered: "This phone number or email is already registered.",
    errBadRequest:
      "Please check your details (10-digit phone and 8+ character password).",
    errLoadVillages:
      "Could not load villages. Make sure the backend server is running.",
    errUnexpectedServer: "Unexpected response from server. Please try again.",
    errMissingVillage:
      "Your farmer account is missing a linked village. Contact admin.",
    errUnableToSignIn: "Unable to sign in. Please try again.",
    errRegistrationFailed:
      "Registration failed. Please check your details.",

    // Auth Footer
    alreadyHaveAccount: "Already have an account?",
    newToKisanSetu: "New to KisanSetu?",
    createAnAccountLink: "Create an account",

    // AdminPage
    adminTitle: "Verification & Village Dispatch",
    adminSubtitle:
      "Review schemes, publish village programs, and broadcast SMS alerts to registered farmers.",
    kpiLive: "Live",
    kpiPending: "Pending",
    kpiVillages: "Villages",
    kpiReports: "Reports",
    addProgram: "Add Program",
    tabAdminPrograms: "Programs & Verification",
    tabAdminSms: "Send Village SMS",
    tabAdminVillages: "Villages & Farmers",
    tabAdminFeedback: "Feedback",
    statusDraft: "DRAFT",
    statusVerified: "VERIFIED",
    statusPublished: "PUBLISHED",
    colProgram: "Program",
    colVillage: "Village",
    colCategory: "Category",
    colStatus: "Status",
    colActions: "Actions",
    btnVerify: "Verify",
    btnPublish: "Publish",
    editProgram: "Edit program",
    deleteProgram: "Delete program",
    confirmDeleteProgram: "Delete this program permanently?",
    emptyAdminProgramsTitle: "No programs created yet",
    emptyAdminProgramsDesc:
      "Click Add Program to create your first scheme, tool, or training notice.",
    emptyAdminSmsTitle: "No published programs ready for SMS",
    emptyAdminSmsDesc:
      "Verify and publish a program first to broadcast village SMS alerts.",
    sendingSms: "Sending SMS...",
    sendSmsTo: "Send SMS to",
    villageFallback: "Village",
    addVillageTitle: "Add Village",
    addVillageSubtitle:
      "Farmers can choose from these villages when registering for SMS alerts.",
    villageNameLabel: "Village name",
    villageNamePlaceholder: "e.g., Mukteshwar",
    districtLabel: "District",
    districtPlaceholder: "e.g., Nainital",
    stateLabel: "State",
    pincodeLabel: "Pincode",
    addingBtn: "Adding...",
    addVillageBtn: "Add Village",
    registeredVillages: "Registered Villages",
    selectVillageHint: "Select a village to view registered farmers",
    confirmDeleteVillage: "Delete this village?",
    farmersIn: "Farmers in",
    farmersInSelected: "Farmers in Selected Village",
    loadingFarmers: "Loading farmers...",
    noFarmersInVillage: "No farmers registered in this village yet.",
    emptyFeedbackTitle: "No farmer feedback reports yet",
    emptyFeedbackDesc:
      "Fee complaints or program reports submitted by farmers will appear here for review.",
    farmerReport: "Farmer Report",
    btnResolve: "Resolve",
    noCommentProvided: "No additional comment provided.",
    farmerLabel: "Farmer",
    programLabel: "Program",
    msgVerified: "Program marked as verified.",
    msgPublished: "Program is now published and visible to farmers.",
    msgProgramDeleted: "Program deleted.",
    msgSmsSentPrefix: "SMS broadcast sent for",
    msgSmsSentLogged: "farmer notifications logged",
    msgVillageAdded: "Village added successfully.",
    msgVillageDeleted: "Village deleted.",
    msgFeedbackResolved: "Feedback report resolved and removed.",
    errLoadAdminPrefix: "Could not load",
    errLoadAdminSuffix: "Check backend server logs.",
    errActionProgram: "Could not update program status.",
    errDeleteProgram: "Could not delete program.",
    errDispatchSms:
      "Could not dispatch village SMS. Check backend notification service.",
    errAddVillage: "Could not add village.",
    errDeleteVillage:
      "Cannot delete village (it may still have linked farmers or programs).",
    errDeleteFeedback: "Could not delete feedback.",
    dismissStatus: "Dismiss status message",
    dismissError: "Dismiss error",

    // ProgramFormModal
    modalEditProgram: "Edit Program",
    modalNewProgram: "New Village Program",
    modalAddTitle: "Add scheme, tool, or training",
    closeModal: "Close modal",
    progTitleLabel: "Program title",
    progTitlePlaceholder: "e.g., Free Solar Pump & Borewell Subsidy",
    progCategoryLabel: "Category",
    progTargetVillageLabel: "Target village",
    progSelectVillage: "Select village",
    progDescLabel: "Description",
    progDescPlaceholder:
      "Clear summary of benefits and how farmers can apply directly...",
    progEligPlaceholder: "Smallholder farmers",
    progLocPlaceholder: "Panchayat Bhawan",
    progSourceLabel: "Official source URL / Dept",
    btnCancel: "Cancel",
    btnSaving: "Saving...",
    btnSaveChanges: "Save changes",
    btnCreateProgram: "Create program",
    msgProgramUpdated: "Program updated successfully.",
    msgProgramCreated:
      "New program created as DRAFT. Verify and publish it to go live.",
    errSaveProgram:
      "Could not save program. Please check all required fields.",
    smsPreviewTitle: "SMS Preview (1 Credit · ₹7)",
    smsPreviewAsciiWarn:
      "Non-English symbols will be stripped automatically in SMS to lock the ₹7 rate.",
  },
  hi: {
    // Navbar & Common
    home: "होम",
    login: "लॉगिन",
    register: "पंजीकरण",
    admin: "एडमिन",
    dashboard: "डैशबोर्ड",
    logout: "लॉगआउट",
    back: "वापस",
    openMenu: "नेविगेशन मेन्यू खोलें",
    closeMenu: "नेविगेशन मेन्यू बंद करें",

    // Workspace header (FarmerPage)
    programsLabel: "योजनाएं",
    smsAlertsLabel: "एसएमएस अलर्ट",
    refresh: "रिफ्रेश करें",
    editProfile: "प्रोफ़ाइल बदलें",
    farmerFallback: "किसान",
    assignedVillageFallback: "निर्धारित गाँव",
    yourNumberFallback: "आपके नंबर",
    partProfile: "प्रोफ़ाइल",
    errLoadFarmerPrefix: "लोड नहीं हो सका:",
    errLoadFarmerSuffix: "सुनिश्चित करें कि बैकएंड सर्वर चल रहा है।",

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
    badgeEvent: "आयोजन",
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

    // HomePage
    heroTitle: "सत्यापित ग्राम योजनाएं, सीधे आपके फ़ोन पर।",
    heroSubtitle:
      "सरकारी सब्सिडी, मुफ़्त उपकरण, प्रशिक्षण शिविर और निष्पक्ष एनजीओ सहयोग — एडमिन द्वारा सत्यापित और कीपैड व स्मार्टफोन पर सीधे एसएमएस से भेजे गए।",
    getStarted: "शुरू करें",
    explorerTitle: "सत्यापित ग्राम कार्यक्रम",
    explorerSubtitle: "किसानों के लिए सीधी जानकारी — कोई बिचौलिया शुल्क नहीं।",
    filterByVillage: "गाँव के अनुसार चुनें",
    allFeaturedVillages: "सभी प्रमुख गाँव",
    selectedVillage: "चयनित गाँव",
    verifiedOfficial: "सत्यापित आधिकारिक",
    homeEmptyTitle: "इस श्रेणी में अभी कोई प्रकाशित कार्यक्रम नहीं है।",
    homeEmptyDesc:
      "अपने गाँव के लिए नई योजनाएं सत्यापित होते ही सूचना पाने के लिए अपना मोबाइल नंबर पंजीकृत करें।",
    ctaSmsTitle: "ये अलर्ट सीधे एसएमएस पर पाएं",
    ctaSmsDesc:
      "सभी कार्यक्रम देखने और सीधे अपडेट पाने के लिए अपना गाँव का मोबाइल नंबर एक बार पंजीकृत करें।",
    registerFree: "मुफ़्त पंजीकरण करें",

    // AuthPage
    authCreateTitle: "अपना खाता बनाएं",
    authSignInTitle: "KisanSetu में साइन इन करें",
    authCreateSubtitle:
      "सत्यापित ग्राम योजनाएं और एसएमएस अलर्ट पाने के लिए अपना मोबाइल नंबर एक बार पंजीकृत करें।",
    authSignInSubtitle:
      "अपने गाँव की सत्यापित योजनाओं, उपकरणों और अलर्ट तक पहुँचें।",
    accountCreatedTitle: "खाता बन गया",
    accountCreatedMessage:
      "आपका मोबाइल नंबर ग्राम एसएमएस अलर्ट के लिए पंजीकृत हो गया है। साइन इन करने के लिए पासवर्ड दर्ज करें।",
    sessionExpiredTitle: "सत्र समाप्त हो गया",
    sessionExpiredDesc: "जारी रखने के लिए कृपया फिर से साइन इन करें।",
    dismissNotice: "सूचना बंद करें",

    // Auth Form Fields
    identifierLabel: "मोबाइल नंबर या ईमेल",
    identifierPlaceholder: "9876543210 या name@example.com",
    passwordLabel: "पासवर्ड",
    passwordPlaceholder: "अपना पासवर्ड दर्ज करें",
    createPasswordPlaceholder: "नया पासवर्ड बनाएं",
    showPassword: "पासवर्ड दिखाएं",
    hidePassword: "पासवर्ड छिपाएं",
    signInBtn: "साइन इन करें",
    signingInBtn: "साइन इन हो रहा है...",
    fullNameLabel: "पूरा नाम",
    fullNamePlaceholder: "रमेश कुमार",
    mobileLabel: "मोबाइल नंबर",
    villageLabel: "गाँव",
    loadingVillages: "गाँव लोड हो रहे हैं...",
    noVillagesAvailable: "कोई गाँव उपलब्ध नहीं है",
    selectVillage: "अपना गाँव चुनें",
    smsLanguageLabel: "एसएमएस भाषा",
    emailLabel: "ईमेल",
    optionalLabel: "(वैकल्पिक)",
    minCharsHint: "8+ अक्षर",
    createAccountBtn: "खाता बनाएं",
    creatingAccountBtn: "खाता बन रहा है...",

    // Auth Validation & Errors
    errNameInvalid: "कृपया अपना पूरा नाम दर्ज करें (कम से कम 2 अक्षर)।",
    errPhoneInvalid: "एसएमएस अलर्ट के लिए सही 10-अंकीय मोबाइल नंबर दर्ज करें।",
    errVillageInvalid: "स्थानीय अलर्ट पाने के लिए अपना गाँव चुनें।",
    errPasswordInvalidPrefix: "कम से कम 8 अक्षर उपयोग करें",
    errInvalidCredentials: "गलत मोबाइल नंबर/ईमेल या पासवर्ड।",
    errAlreadyRegistered: "यह मोबाइल नंबर या ईमेल पहले से पंजीकृत है।",
    errBadRequest:
      "कृपया विवरण जांचें (10-अंकीय मोबाइल नंबर और 8+ अक्षर का पासवर्ड)।",
    errLoadVillages:
      "गाँव लोड नहीं हो सके। सुनिश्चित करें कि बैकएंड सर्वर चल रहा है।",
    errUnexpectedServer: "सर्वर से अप्रत्याशित उत्तर मिला। कृपया पुनः प्रयास करें।",
    errMissingVillage:
      "आपके किसान खाते से कोई गाँव जुड़ा नहीं है। एडमिन से संपर्क करें।",
    errUnableToSignIn: "साइन इन नहीं हो सका। कृपया पुनः प्रयास करें।",
    errRegistrationFailed: "पंजीकरण विफल रहा। कृपया अपना विवरण जांचें।",

    // Auth Footer
    alreadyHaveAccount: "क्या आपका पहले से खाता है?",
    newToKisanSetu: "KisanSetu पर नए हैं?",
    createAnAccountLink: "नया खाता बनाएं",

    // AdminPage
    adminTitle: "सत्यापन एवं ग्राम प्रसारण",
    adminSubtitle:
      "योजनाओं की समीक्षा करें, ग्राम कार्यक्रम प्रकाशित करें और पंजीकृत किसानों को एसएमएस अलर्ट भेजें।",
    kpiLive: "लाइव",
    kpiPending: "लंबित",
    kpiVillages: "गाँव",
    kpiReports: "शिकायतें",
    addProgram: "कार्यक्रम जोड़ें",
    tabAdminPrograms: "कार्यक्रम व सत्यापन",
    tabAdminSms: "ग्राम एसएमएस भेजें",
    tabAdminVillages: "गाँव व किसान",
    tabAdminFeedback: "फ़ीडबैक",
    statusDraft: "ड्राफ्ट",
    statusVerified: "सत्यापित",
    statusPublished: "प्रकाशित",
    colProgram: "कार्यक्रम",
    colVillage: "गाँव",
    colCategory: "श्रेणी",
    colStatus: "स्थिति",
    colActions: "कार्रवाई",
    btnVerify: "सत्यापित करें",
    btnPublish: "प्रकाशित करें",
    editProgram: "कार्यक्रम संपादित करें",
    deleteProgram: "कार्यक्रम हटाएं",
    confirmDeleteProgram: "क्या आप इस कार्यक्रम को स्थायी रूप से हटाना चाहते हैं?",
    emptyAdminProgramsTitle: "अभी तक कोई कार्यक्रम नहीं बनाया गया",
    emptyAdminProgramsDesc:
      "अपनी पहली योजना, उपकरण या प्रशिक्षण सूचना बनाने के लिए 'कार्यक्रम जोड़ें' पर क्लिक करें।",
    emptyAdminSmsTitle: "एसएमएस के लिए कोई प्रकाशित कार्यक्रम तैयार नहीं है",
    emptyAdminSmsDesc:
      "ग्राम एसएमएस अलर्ट भेजने के लिए पहले किसी कार्यक्रम को सत्यापित और प्रकाशित करें।",
    sendingSms: "एसएमएस भेजा जा रहा है...",
    sendSmsTo: "एसएमएस भेजें:",
    villageFallback: "गाँव",
    addVillageTitle: "नया गाँव जोड़ें",
    addVillageSubtitle:
      "एसएमएस अलर्ट के लिए पंजीकरण करते समय किसान इन गाँवों में से चुन सकते हैं।",
    villageNameLabel: "गाँव का नाम",
    villageNamePlaceholder: "जैसे, मुक्तेश्वर",
    districtLabel: "ज़िला",
    districtPlaceholder: "जैसे, नैनीताल",
    stateLabel: "राज्य",
    pincodeLabel: "पिनकोड",
    addingBtn: "जोड़ा जा रहा है...",
    addVillageBtn: "गाँव जोड़ें",
    registeredVillages: "पंजीकृत गाँव",
    selectVillageHint: "पंजीकृत किसान देखने के लिए गाँव चुनें",
    confirmDeleteVillage: "क्या आप इस गाँव को हटाना चाहते हैं?",
    farmersIn: "किसान —",
    farmersInSelected: "चयनित गाँव के किसान",
    loadingFarmers: "किसान लोड हो रहे हैं...",
    noFarmersInVillage: "इस गाँव में अभी तक कोई किसान पंजीकृत नहीं है।",
    emptyFeedbackTitle: "अभी तक कोई किसान फ़ीडबैक नहीं है",
    emptyFeedbackDesc:
      "किसानों द्वारा भेजी गई शुल्क शिकायतें या कार्यक्रम रिपोर्ट यहाँ समीक्षा के लिए दिखेंगी।",
    farmerReport: "किसान रिपोर्ट",
    btnResolve: "हल करें",
    noCommentProvided: "कोई अतिरिक्त टिप्पणी नहीं दी गई।",
    farmerLabel: "किसान",
    programLabel: "कार्यक्रम",
    msgVerified: "कार्यक्रम सत्यापित कर दिया गया है।",
    msgPublished: "कार्यक्रम प्रकाशित हो गया है और अब किसानों को दिखेगा।",
    msgProgramDeleted: "कार्यक्रम हटा दिया गया।",
    msgSmsSentPrefix: "एसएमएस प्रसारण भेजा गया:",
    msgSmsSentLogged: "किसान सूचनाएं दर्ज की गईं",
    msgVillageAdded: "गाँव सफलतापूर्वक जोड़ा गया।",
    msgVillageDeleted: "गाँव हटा दिया गया।",
    msgFeedbackResolved: "फ़ीडबैक रिपोर्ट हल करके हटा दी गई।",
    errLoadAdminPrefix: "लोड नहीं हो सका:",
    errLoadAdminSuffix: "बैकएंड सर्वर लॉग जांचें।",
    errActionProgram: "कार्यक्रम की स्थिति अपडेट नहीं हो सकी।",
    errDeleteProgram: "कार्यक्रम हटाया नहीं जा सका।",
    errDispatchSms:
      "ग्राम एसएमएस नहीं भेजा जा सका। बैकएंड नोटिफ़िकेशन सेवा जांचें।",
    errAddVillage: "गाँव नहीं जोड़ा जा सका।",
    errDeleteVillage:
      "गाँव नहीं हटाया जा सकता (इससे किसान या कार्यक्रम जुड़े हो सकते हैं)।",
    errDeleteFeedback: "फ़ीडबैक हटाया नहीं जा सका।",
    dismissStatus: "स्थिति संदेश बंद करें",
    dismissError: "त्रुटि संदेश बंद करें",

    // ProgramFormModal
    modalEditProgram: "कार्यक्रम संपादित करें",
    modalNewProgram: "नया ग्राम कार्यक्रम",
    modalAddTitle: "योजना, उपकरण या प्रशिक्षण जोड़ें",
    closeModal: "बंद करें",
    progTitleLabel: "कार्यक्रम का शीर्षक",
    progTitlePlaceholder: "जैसे, Free Solar Pump & Borewell Subsidy",
    progCategoryLabel: "श्रेणी",
    progTargetVillageLabel: "लक्षित गाँव",
    progSelectVillage: "गाँव चुनें",
    progDescLabel: "विवरण",
    progDescPlaceholder:
      "लाभ और आवेदन प्रक्रिया का संक्षिप्त विवरण (एसएमएस के लिए अंग्रेजी में लिखें)...",
    progEligPlaceholder: "छोटे एवं सीमांत किसान",
    progLocPlaceholder: "Panchayat Bhawan",
    progSourceLabel: "आधिकारिक वेबसाइट / विभाग",
    btnCancel: "रद्द करें",
    btnSaving: "सहेजा जा रहा है...",
    btnSaveChanges: "बदलाव सहेजें",
    btnCreateProgram: "कार्यक्रम बनाएं",
    msgProgramUpdated: "कार्यक्रम सफलतापूर्वक अपडेट हो गया।",
    msgProgramCreated:
      "नया कार्यक्रम ड्राफ्ट के रूप में बन गया। लाइव करने के लिए सत्यापित और प्रकाशित करें।",
    errSaveProgram:
      "कार्यक्रम सहेजा नहीं जा सका। कृपया सभी आवश्यक फ़ील्ड जांचें।",
    smsPreviewTitle: "एसएमएस पूर्वावलोकन (1 क्रेडिट · ₹7)",
    smsPreviewAsciiWarn:
      "₹7 दर सुरक्षित रखने के लिए एसएमएस में गैर-अंग्रेज़ी अक्षर अपने आप हट जाएंगे।",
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