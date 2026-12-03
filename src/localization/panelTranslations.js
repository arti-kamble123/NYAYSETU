// Comprehensive multi-panel translation dictionary for NyaySetu Web Portal
// Supports Marathi ('mr'), Hindi ('hi'), and English ('en')

export const PANEL_TRANSLATIONS = {
  mr: {
    // --- Cases Panel ---
    allMatters: 'सर्व दावे',
    hearingScheduled: 'सुनावणी नियोजित',
    pending: 'प्रलंबित',
    judgmentDelivered: 'निकाल घोषित',
    filed: 'दाखल',
    disposed: 'निकाली निघाले',
    activeCases: 'सक्रिय दावे',
    closedCases: 'बंद केलेले दावे',
    myLegalCases: 'माझे न्यायालयीन दावे',
    activeOnly: '⚡ फक्त सक्रिय',
    closedOnly: '✓ फक्त बंद',
    searchCasesPlaceholder: 'केस क्र., सीएनआर क्रमांक, पक्षकार, न्यायालय किंवा दाव्याचा प्रकार शोधा...',
    addCase: '+ नवीन दावा',
    clientLabel: 'पक्षकार:',
    nextHearing: 'पुढील सुनावणी:',
    disposedConcluded: 'निकाली / समाप्त',
    details: 'तपशील >',
    noMattersFound: 'कोणतेही दावे आढळले नाहीत',
    noMattersDesc: 'निवडलेल्या फिल्टर किंवा शोधानुसार कोणताही दावा सापडला नाही.',
    resetFilters: 'फिल्टर रीसेट करा',
    casesSubtitleActive: 'सध्या प्रलंबित न्यायालयीन कामकाज, खटले व सुनावणी',
    casesSubtitleClosed: 'निकाली लागलेले, बंद केलेले व हुकूमनामा झालेले दावे',
    casesSubtitleAll: 'भारतीय न्यायालयांमधील पक्षकारांच्या दाव्यांची सर्वसमावेशक नोंदवही',
    stageLabel: 'टप्पा:',

    // --- Matter Types ---
    commercialSummarySuit: 'व्यापारी संक्षिप्त दावा',
    criminalRevisionApplication: 'फौजदारी फेरविचार अर्ज',
    negotiableInstrumentsMatter: 'धनादेश अनादर प्रकरण (NI Act 138)',
    reraExecutionPetition: 'रेरा अंमलबजावणी याचिका',
    companyPetitionInsolvency: 'कंपनी व दिवाळखोरी याचिका (NCLT)',
    arbitrationPetition: 'लवाद याचिका (Arbitration)',

    // --- Documents Panel ---
    encryptedLegalVault: 'सुरक्षित कायदेशीर तिजोरी (Legal Vault)',
    uploadDocument: '+ दस्तऐवज अपलोड करा',
    searchDocsPlaceholder: 'दस्तऐवज किंवा केस शोधा...',
    allFiles: 'सर्व फाइल्स',
    caseDocuments: 'केस दस्तऐवज',
    courtDocuments: 'न्यायालयीन कागदपत्रे',
    legalNotices: 'कायदेशीर नोटीस',
    identityDocuments: 'ओळखपत्रे',
    agreements: 'करार व दस्तऐवज',
    previewDoc: 'पूर्वावलोकन',
    downloadDoc: 'डाउनलोड करा',
    deleteDoc: 'हटवा',
    shareDoc: 'शेअर करा',
    noDocsFound: 'कोणतेही दस्तऐवज आढळले नाहीत',
    noDocsDesc: 'निवडलेल्या फोल्डरमध्ये किंवा शोध परिणामांमध्ये कोणतीही फाइल नाही.',

    // --- Calendar & Consultations ---
    appointmentsConsultation: 'भेटी आणि सल्लामसलत',
    appointmentsConsultations: 'भेटी आणि कायदेशीर सल्लामसलत',
    bookConsultation: '+ सल्लामसलत बुक करा',
    searchAppointmentsPlaceholder: 'वकील, केस किंवा पक्षकाराचे नाव शोधा...',
    upcomingAppointments: 'आगामी भेटी',
    bookNew: 'नवीन बुक करा',
    consultationHistory: 'सल्लामसलत इतिहास',
    inPersonConsultation: 'प्रत्यक्ष भेट सल्लामसलत',
    audioConsultation: 'ऑडिओ सल्लामसलत',
    joinRoom: 'सल्लामसलत सत्रात जा',
    completed: 'पूर्ण झाले',
    confirmed: 'निश्चित',
    scheduled: 'नियोजित',

    // --- Payments Panel ---
    paymentsInvoices: 'पेमेंट्स आणि देयके (Invoices)',
    membershipPlans: 'योजना व सदस्यत्व',
    totalInvoiced: 'एकूण देयक रक्कम',
    collectedReceived: 'प्राप्त रक्कम',
    pendingDues: 'प्रलंबित फी',
    allTransactions: 'सर्व व्यवहार',
    paidReceived: 'जमा / प्राप्त',
    viewReceipt: 'पावती पहा',
    downloadInvoice: 'चालान डाउनलोड करा',

    // --- Statutory Notice Generator ---
    noticeGenerator: 'वैधानिक कायदेशीर नोटीस जनरेटर',
    generateNotice: 'नोटीस तयार करा',
    exportPdf: 'पीडीएफ डाउनलोड',
    printNotice: 'नोटीस प्रिंट करा',
    copyNotice: 'मजकूर कॉपी करा',
    copiedNotice: 'क्लिपबोर्डवर कॉपी केले!',

    // --- Profile Redesigned View ---
    profileTitle: 'वकील प्रोफाइल',
    editProfile: 'प्रोफाइल संपादित करा',
    barCouncilVerified: 'बार कौन्सिल प्रमाणित',
    practiceOverview: 'वकिली सराव सारांश',
    ecourtsSynced: 'ई-कोर्ट सिंक',
    casesWon: 'जिंकलेले दावे',
    experience: 'अनुभव',
    rating: 'गुणांकन',
    inTrialHearings: 'कामकाज व सुनावणी सुरू',
    decreedDisposed: 'हुकूमनामा व निकाली',
    contactVerificationTitle: 'संपर्क आणि अधिकृत पडताळणी',
    activeCompliant: 'सक्रिय व अनुपालित',
    officialEmail: 'अधिकृत ईमेल पत्ता',
    registeredMobile: 'नोंदणीकृत मोबाइल क्रमांक',
    judicialDistrict: 'न्यायालयीन जिल्हा व राज्य',
    bciVerification: 'बार कौन्सिल ऑफ इंडिया पडताळणी',
    bciVerifiedText: 'डिजिलॉकर व बार कौन्सिलद्वारे पडताळणीकृत',
    proPracticeTitle: 'व्यावसायिक वकिली सराव तपशील',
    bioSummaryLabel: 'वकील परिचय व सराव सारांश',
    bioSummaryText: 'मुंबई उच्च न्यायालय, शहर दिवाणी व सत्र न्यायालयात १४+ वर्षांचा व्यावसायिक खटला चालवण्याचा दांडगा अनुभव; गुंतागुंतीचे व्यावसायिक विवाद, घटनात्मक याचिका व फौजदारी खटल्यांमध्ये विशेष प्रभुत्व.',
    corePracticeAreas: 'मुख्य कार्यक्षेत्रे',
    courtsRegularAppearance: 'नियमित उपस्थिती न्यायालये',
    switchRole: 'भूमिका बदला',
    switchRoleDesc: 'वकील, पक्षकार किंवा नागरिकांसाठी न्यायसेतूचा अनुभव',
    changeAppLanguage: 'अ‍ॅप भाषा बदला',
    notificationPreferences: 'सूचना प्राधान्ये',
    termsLegalDisclaimer: 'अटी आणि कायदेशीर अस्वीकरण',
    verifiedAdvocateProfile: 'प्रमाणित वकील प्रोफाइल',
    advocateRole: 'वकील (Advocate)',
    clientRole: 'पक्षकार (Client)',
    citizenRole: 'नागरिक (Citizen)',
    districtStateVal: 'मुंबई, महाराष्ट्र',

    // --- AI Assistant ---
    aiAssistantTitle: 'एआय कायदेशीर सहाय्यक',
    aiAssistantSubtitle: 'वैधानिक माहिती आणि कायदेशीर संदर्भ (न्याय मित्र)',
    aiDisclaimerBanner: 'प्रदान केलेली माहिती वैधानिक असून अधिकृत भारतीय कायद्यांवरून सत्यापित केलेली आहे. हा वकीलाच्या कायदेशीर सल्ल्याचा पर्याय नाही.',
    aiAskPlaceholder: 'कोणत्याही भारतीय कायद्याबद्दल विचारा...',
    aiViewOfficialSource: 'अधिकृत स्रोत पहा',
    aiStatutorySource: 'पडताळणीकृत वैधानिक स्रोत',

    // --- eCourts Services ---
    ecourtsServicesTitle: 'ई-कोर्ट सेवा (eCourts Services)',
    enter16DigitCnr: '१६-अंकी सीएनआर क्रमांक टाका',
    searchCaseBtn: 'केस शोधा',
    verifyOnGovPortal: 'अधिकृत शासकीय पोर्टलवर तपासा (services.ecourts.gov.in)',
    verifiedOfficialSource: 'प्रमाणित अधिकृत स्रोत',
    petitionerComplainant: 'याचिकाकर्ता / तक्रारदार',
    respondentAccused: 'प्रतिवादी / आरोपी',
    filingDateLabel: 'दाखल तारीख',
    nextHearingDateLabel: 'पुढील सुनावणी तारीख',
    courtBenchLabel: 'न्यायालय / खंडपीठ',
    purposeOfHearingLabel: 'सुनावणीचा उद्देश / टप्पा',
    // --- Judgments & Precedents (निवाडे) ---
    judgmentsAndCaseLaw: 'न्यायालयीन निवाडे आणि दाखले',
    notifications: 'सूचना आणि अलर्ट्स',
    markAllRead: 'सर्व वाचले म्हणून खूण करा',
    clearAll: 'सर्व हटवा',
    configureAlerts: 'अलर्ट प्राधान्ये',
    noNotifications: 'कोणत्याही नवीन सूचना नाहीत',
    judgmentsTitle: 'न्यायालयीन निवाडे आणि दाखले',
    searchJudgmentsPlaceholder: 'Search by Case Name, Citation (e.g. S...',
    allPrecedents: 'सर्व निवाडे',
    constitutionalLaw: 'संविधान व मूलभूत हक्क',
    criminalLaw: 'फौजदारी कायदा (BNSS / CrPC)',
    arrestAndBail: 'अटक व जामीन मार्गदर्शक',
    chequeBounce: 'धनादेश अनादर (NI Act)',
    ratioDecidendi: 'कायदेशीर तत्त्व (Ratio Decidendi)',
    copyCitation: 'सायटेशन कॉपी करा',
    close: 'बंद करा',
    // --- Legal Aid Form ---
    legalAidFormTitle: 'मोफत कायदेशीर मदतीसाठी अर्ज (NALSA / DLSA)',
    legalAidApplicantName: 'अर्जदाराचे पूर्ण नाव *',
    legalAidNamePlaceholder: 'उदा. आरव देशमुख / आपले पूर्ण नाव',
    legalAidMobileNumber: 'मोबाईल क्रमांक (१० अंकी) *',
    legalAidMobilePlaceholder: 'उदा. ९८२०७८९०१२',
    legalAidDistrictState: 'जिल्हा व राज्य *',
    legalAidDistrictPlaceholder: 'उदा. नाशिक, महाराष्ट्र',
    legalAidEligibilityCategory: 'पात्रता प्रवर्ग *',
    legalAidCatVictim: 'गुन्हा पीडित व्यक्ती विधी सहाय्य',
    legalAidCatWomanChild: 'महिला व बालके (कौटुंबिक हिंसाचार कायदा / BNSS अंतर्गत)',
    legalAidCatSenior: 'ज्येष्ठ नागरिक कल्याण (विनामूल्य विधी सहाय्य)',
    legalAidCatScSt: 'अनुसूचित जाती / जमाती विधी संरक्षण',
    legalAidCatLowIncome: 'अल्प उत्पन्न गट नागरिक (₹३ लाखांपेक्षा कमी)',
    legalAidAnnualIncome: 'वार्षिक कौटुंबिक उत्पन्न *',
    legalAidIncomeBelow15L: '₹१.५ लाखांपेक्षा कमी (१००% मोफत विधी सहाय्य)',
    legalAidIncome15Lto3L: '₹१.५ लाख ते ₹३.० लाख',
    legalAidDisputeSummary: 'कायदेशीर समस्येचा थोडक्यात तपशील *',
    legalAidSummaryPlaceholder: 'तुमची कायदेशीर समस्या, न्यायालय किंवा पोलीस ठाण्याबाबतचा तपशील येथे लिहा...',
    legalAidSubmitBtn: 'जिल्हा विधी सेवा प्राधिकरणाकडे अर्ज सादर करा',
    legalAidInvalidMobile: '⚠️ कृपया वैध १० अंकी मोबाईल क्रमांक प्रविष्ट करा (उदा. 9820789012)',
    legalAidSubmittedSuccess: '✅ मोफत विधी सहाय्य अर्ज यशस्वीरीत्या सादर केला गेला.',
    // --- Consultation Booking Form ---
    consultationModalTitle: '१-ऑन-१ कायदेशीर सल्लामसलत नियोजित करा',
    selectedAdvocateLabel: 'निवडलेले वकील *',
    consultationModeLabel: 'सल्लामसलत माध्यम *',
    modeAudioCall: 'ऑडिओ कॉल (३० मिनिटे • ₹१,५००)',
    modeInPerson: 'प्रत्यक्ष भेट (६० मिनिटे • ₹३,५००)',
    preferredDateLabel: 'इच्छित तारीख *',
    preferredTimeSlotLabel: 'इच्छित वेळ स्लॉट (१२-तास AM/PM) *',
    disputeMatterSummaryLabel: 'समस्येचा किंवा सल्ल्याचा विषय *',
    consultationSummaryPlaceholder: 'सल्लामसलतीसाठी समस्येचा संक्षिप्त तपशील...',
    attachDocOptionalLabel: 'दस्तऐवज किंवा नोटीस जोडा (ऐच्छिक)',
    browseFiles: 'ब्राउझ करा',
    noDocAttached: 'कोणताही दस्तऐवज जोडलेला नाही',
    confirmSendRequest: 'पुष्टी करा आणि विनंती पाठवा',
    cancel: 'रद्द करा',
    consultationSuccessTitle: 'कायदेशीर सल्लामसलत यशस्वीरीत्या बुक झाली!',
    consultationSuccessDesc: 'तुमची कायदेशीर सल्लामसलत विनंती यशस्वीरीत्या सादर केली गेली आहे आणि निवडलेल्या वकिलांशी जोडली गेली आहे.',
    viewMyAppointmentsBtn: 'माझ्या सल्लामसलत / भेटी पहा',
    backToDashboardBtn: 'डॅशबोर्डवर परत जा',
    statusSuccessfullyBooked: 'यशस्वीरीत्या बुक व सादर केले',
  },

  hi: {
    // --- Cases Panel ---
    allMatters: 'सभी मामले',
    hearingScheduled: 'सुनवाई निर्धारित',
    pending: 'लंबित',
    judgmentDelivered: 'फैसला सुनाया',
    filed: 'दाखिल',
    disposed: 'निपटाया गया',
    activeCases: 'सक्रिय मामले',
    closedCases: 'बंद / निपटाए गए मामले',
    myLegalCases: 'मेरे विधिक मामले',
    activeOnly: '⚡ केवल सक्रिय',
    closedOnly: '✓ केवल बंद',
    searchCasesPlaceholder: 'केस नं., सीएनआर, मुवक्किल, कोर्ट या मामले के प्रकार से खोजें...',
    addCase: '+ नया केस',
    clientLabel: 'मुवक्किल:',
    nextHearing: 'अगली सुनवाई:',
    disposedConcluded: 'निपटाया / समाप्त',
    details: 'विवरण >',
    noMattersFound: 'कोई मामला नहीं मिला',
    noMattersDesc: 'चयनित फ़िल्टर या खोज के अनुसार कोई केस नहीं मिला।',
    resetFilters: 'फ़िल्टर रीसेट करें',
    casesSubtitleActive: 'वर्तमान में लंबित अदालती कार्यवाही, सुनवाई एवं बहस',
    casesSubtitleClosed: 'निपटाए गए, बंद एवं डिक्री किए गए अदालती मामले',
    casesSubtitleAll: 'भारतीय अदालतों में मुवक्किलों के मामलों की व्यापक रजिस्ट्री',
    stageLabel: 'चरण:',

    // --- Matter Types ---
    commercialSummarySuit: 'व्यापारिक संक्षिप्त वाद',
    criminalRevisionApplication: 'आपराधिक पुनरीक्षण याचिका',
    negotiableInstrumentsMatter: 'चेक बाउंस प्रकरण (NI Act 138)',
    reraExecutionPetition: 'रेरा निष्पादन याचिका',
    companyPetitionInsolvency: 'कंपनी एवं दिवालियापन याचिका',
    arbitrationPetition: 'मध्यस्थता याचिका (Arbitration)',

    // --- Documents Panel ---
    encryptedLegalVault: 'सुरक्षित विधिक तिजोरी (Legal Vault)',
    uploadDocument: '+ दस्तावेज़ अपलोड करें',
    searchDocsPlaceholder: 'दस्तावेज़ या केस खोजें...',
    allFiles: 'सभी फ़ाइलें',
    caseDocuments: 'केस दस्तावेज़',
    courtDocuments: 'अदालती दस्तावेज़',
    legalNotices: 'विधिक नोटिस',
    identityDocuments: 'पहचान दस्तावेज़',
    agreements: 'करार एवं अनुबंध',
    previewDoc: 'पूर्वावलोकन',
    downloadDoc: 'डाउनलोड करें',
    deleteDoc: 'हटाएं',
    shareDoc: 'साझा करें',
    noDocsFound: 'कोई दस्तावेज़ नहीं मिला',
    noDocsDesc: 'चयनित फ़ोल्डर में कोई दस्तावेज़ उपलब्ध नहीं है।',

    // --- Calendar & Consultations ---
    appointmentsConsultation: 'अपॉइंटमेंट्स एवं परामर्श',
    appointmentsConsultations: 'अपॉइंटमेंट्स एवं विधिक परामर्श',
    bookConsultation: '+ परामर्श बुक करें',
    searchAppointmentsPlaceholder: 'अधिवक्ता, केस या मुवक्किल खोजें...',
    upcomingAppointments: 'आगामी अपॉइंटमेंट्स',
    bookNew: 'नया बुक करें',
    consultationHistory: 'परामर्श इतिहास',
    inPersonConsultation: 'व्यक्तिगत परामर्श',
    audioConsultation: 'ऑडियो परामर्श',
    joinRoom: 'परामर्श सत्र में जुड़ें',
    completed: 'पूर्ण हुआ',
    confirmed: 'पुष्ट',
    scheduled: 'निर्धारित',

    // --- Payments Panel ---
    paymentsInvoices: 'भुगतान एवं चालान (Invoices)',
    membershipPlans: 'योजनाएं एवं सदस्यता',
    totalInvoiced: 'कुल चालान राशि',
    collectedReceived: 'प्राप्त राशि',
    pendingDues: 'बकाया शुल्क',
    allTransactions: 'सभी लेनदेन',
    paidReceived: 'सफल / प्राप्त',
    viewReceipt: 'रसीद देखें',
    downloadInvoice: 'चालान डाउनलोड करें',

    // --- Statutory Notice Generator ---
    noticeGenerator: 'वैधानिक विधिक नोटिस जनरेटर',
    generateNotice: 'नोटिस तैयार करें',
    exportPdf: 'पीडीएफ डाउनलोड',
    printNotice: 'प्रिंट करें',
    copyNotice: 'प्रतिलिपि बनाएं',
    copiedNotice: 'क्लिपबोर्ड पर कॉपी किया गया!',

    // --- Profile Redesigned View ---
    profileTitle: 'अधिवक्ता प्रोफाइल',
    editProfile: 'प्रोफाइल संपादित करें',
    barCouncilVerified: 'बार काउंसिल प्रमाणित',
    practiceOverview: 'विधिक अभ्यास सारांश',
    ecourtsSynced: 'ई-कोर्ट सिंक',
    casesWon: 'जीते गए मामले',
    experience: 'अनुभव',
    rating: 'रेटिंग',
    inTrialHearings: 'कार्यवाही व सुनवाई जारी',
    decreedDisposed: 'डिक्री एवं निपटाया गया',
    contactVerificationTitle: 'संपर्क एवं आधिकारिक सत्यापन',
    activeCompliant: 'सक्रिय एवं अनुपालित',
    officialEmail: 'आधिकारिक ईमेल पता',
    registeredMobile: 'पंजीकृत मोबाइल नंबर',
    judicialDistrict: 'न्यायिक जिला एवं राज्य',
    bciVerification: 'बार काउंसिल ऑफ इंडिया सत्यापन',
    bciVerifiedText: 'डिजिलॉकर व बार काउंसिल द्वारा सत्यापित',
    proPracticeTitle: 'व्यावसायिक वकालत अभ्यास विवरण',
    bioSummaryLabel: 'अधिवक्ता परिचय एवं अभ्यास सारांश',
    bioSummaryText: 'बॉम्बे हाई कोर्ट एवं सिटी सिविल व सेशंस कोर्ट में 14+ वर्षों का विशेष वकालत अनुभव; जटिल वाणिज्यिक विवादों, संवैधानिक रिट एवं आपराधिक बचाव में विशेष विशेषज्ञता।',
    corePracticeAreas: 'प्रमुख कार्यक्षेत्र',
    courtsRegularAppearance: 'नियमित उपस्थिति न्यायालय',
    switchRole: 'भूमिका बदलें',
    switchRoleDesc: 'अधिवक्ता, मुवक्किल या नागरिकों के लिए न्यायसेतु का अनुभव',
    changeAppLanguage: 'ऐप भाषा बदलें',
    notificationPreferences: 'सूचना प्राथमिकताएं',
    termsLegalDisclaimer: 'नियम एवं कानूनी अस्वीकरण',
    verifiedAdvocateProfile: 'सत्यापित अधिवक्ता प्रोफाइल',
    advocateRole: 'अधिवक्ता (Advocate)',
    clientRole: 'मुवक्किल (Client)',
    citizenRole: 'नागरिक (Citizen)',
    districtStateVal: 'मुंबई, महाराष्ट्र',

    // --- AI Assistant ---
    aiAssistantTitle: 'एआई कानूनी सहायक',
    aiAssistantSubtitle: 'वैधानिक जानकारी एवं उद्धरण (न्याय मित्र)',
    aiDisclaimerBanner: 'प्रदान की गई जानकारी वैधानिक है और आधिकारिक भारतीय अधिनियमों से सत्यापित है। यह अधिवक्ता की कानूनी सलाह का विकल्प नहीं है।',
    aiAskPlaceholder: 'किसी भी भारतीय कानून के बारे में पूछें...',
    aiViewOfficialSource: 'आधिकारिक स्रोत देखें',
    aiStatutorySource: 'सत्यापित वैधानिक स्रोत',

    // --- eCourts Services ---
    ecourtsServicesTitle: 'ई-कोर्ट सेवाएं (eCourts Services)',
    enter16DigitCnr: '16-अंकीय सीएनआर नंबर दर्ज करें',
    searchCaseBtn: 'केस खोजें',
    verifyOnGovPortal: 'आधिकारिक सरकारी पोर्टल पर सत्यापित करें (services.ecourts.gov.in)',
    verifiedOfficialSource: 'सत्यापित आधिकारिक स्रोत',
    petitionerComplainant: 'याचिकाकर्ता / शिकायतकर्ता',
    respondentAccused: 'प्रतिवादी / आरोपी',
    filingDateLabel: 'दायर करने की तिथि',
    nextHearingDateLabel: 'अगली सुनवाई तिथि',
    courtBenchLabel: 'अदालत / खंडपीठ',
    purposeOfHearingLabel: 'सुनवाई का उद्देश्य / चरण',
    // --- Judgments & Precedents (निवाडे) ---
    judgmentsAndCaseLaw: 'न्यायिक निर्णय एवं दृष्टांत',
    notifications: 'सूचनाएं एवं अलर्ट',
    markAllRead: 'सभी पढ़ा हुआ मार्क करें',
    clearAll: 'सभी हटाएं',
    configureAlerts: 'अलर्ट प्राथमिकताएं',
    noNotifications: 'कोई नई सूचना नहीं है',
    judgmentsTitle: 'न्यायिक निर्णय एवं दृष्टांत',
    searchJudgmentsPlaceholder: 'Search by Case Name, Citation (e.g. S...',
    allPrecedents: 'सभी निर्णय',
    constitutionalLaw: 'संविधान एवं मौलिक अधिकार',
    criminalLaw: 'आपराधिक विधि (BNSS / CrPC)',
    arrestAndBail: 'गिरफ्तारी एवं जमानत',
    chequeBounce: 'चेक बाउंस (NI Act)',
    ratioDecidendi: 'विधिक सिद्धांत (Ratio Decidendi)',
    copyCitation: 'साइटेशन कॉपी करें',
    close: 'बंद करें',
    // --- Legal Aid Form ---
    legalAidFormTitle: 'मुफ्त कानूनी सहायता के लिए आवेदन (NALSA / DLSA)',
    legalAidApplicantName: 'आवेदक का पूरा नाम *',
    legalAidNamePlaceholder: 'उदा. आरव देशमुख / अपना पूरा नाम',
    legalAidMobileNumber: 'मोबाइल नंबर (१० अंक) *',
    legalAidMobilePlaceholder: 'उदा. ९८२०७८९०१२',
    legalAidDistrictState: 'जिला व राज्य *',
    legalAidDistrictPlaceholder: 'उदा. नाशिक, महाराष्ट्र',
    legalAidEligibilityCategory: 'पात्रता श्रेणी *',
    legalAidCatVictim: 'अपराध पीड़ित कानूनी सहायता',
    legalAidCatWomanChild: 'महिला एवं बच्चे (घरेलू हिंसा अधिनियम / BNSS के तहत)',
    legalAidCatSenior: 'वरिष्ठ नागरिक कल्याण (निःशुल्क कानूनी सहायता)',
    legalAidCatScSt: 'अनुसूचित जाति / जनजाति कानूनी संरक्षण',
    legalAidCatLowIncome: 'कम आय वाले नागरिक (₹३ लाख से कम)',
    legalAidAnnualIncome: 'वार्षिक पारिवारिक आय *',
    legalAidIncomeBelow15L: '₹१.५ लाख से कम (१००% मुफ्त कानूनी सहायता)',
    legalAidIncome15Lto3L: '₹१.५ लाख से ₹३.० लाख',
    legalAidDisputeSummary: 'कानूनी समस्या का संक्षिप्त विवरण *',
    legalAidSummaryPlaceholder: 'अपनी कानूनी समस्या, न्यायालय या पुलिस स्टेशन का विवरण संक्षेप में यहाँ लिखें...',
    legalAidSubmitBtn: 'जिला विधिक सेवा प्राधिकरण को आवेदन जमा करें',
    legalAidInvalidMobile: '⚠️ कृपया वैध १० अंकों का मोबाइल नंबर दर्ज करें (उदा. 9820789012)',
    legalAidSubmittedSuccess: '✅ मुफ्त कानूनी सहायता आवेदन सफलतापूर्वक जमा किया गया।',
    // --- Consultation Booking Form ---
    consultationModalTitle: '१-ऑन-१ कानूनी परामर्श निर्धारित करें',
    selectedAdvocateLabel: 'चयनित अधिवक्ता *',
    consultationModeLabel: 'परामर्श माध्यम *',
    modeAudioCall: 'ऑडियो कॉल (३० मिनट • ₹१,५००)',
    modeInPerson: 'व्यक्तिगत बैठक (६० मिनट • ₹३,५००)',
    preferredDateLabel: 'पसंदीदा तिथि *',
    preferredTimeSlotLabel: 'पसंदीदा समय स्लॉट (१२-घंटे AM/PM) *',
    disputeMatterSummaryLabel: 'विवाद या परामर्श का विषय *',
    consultationSummaryPlaceholder: 'परामर्श के लिए समस्या का संक्षिप्त विवरण...',
    attachDocOptionalLabel: 'दस्तावेज़ या नोटिस संलग्न करें (वैकल्पिक)',
    browseFiles: 'ब्राउज़ करें',
    noDocAttached: 'कोई दस्तावेज़ संलग्न नहीं है',
    confirmSendRequest: 'पुष्टि करें और अनुरोध भेजें',
    cancel: 'रद्द करें',
    consultationSuccessTitle: 'विधिक परामर्श सफलतापूर्वक बुक हुआ!',
    consultationSuccessDesc: 'आपका कानूनी परामर्श अनुरोध सुरक्षित रूप से जमा किया गया है और चयनित अधिवक्ता से जोड़ दिया गया है।',
    viewMyAppointmentsBtn: 'मेरी अपॉइंटमेंट्स देखें',
    backToDashboardBtn: 'डैशबोर्ड पर वापस जाएं',
    statusSuccessfullyBooked: 'सफलतापूर्वक बुक व जमा किया गया',
  },

  en: {
    // --- Cases Panel ---
    allMatters: 'All Matters',
    hearingScheduled: 'Hearing Scheduled',
    pending: 'Pending',
    judgmentDelivered: 'Judgment Delivered',
    filed: 'Filed',
    disposed: 'Disposed',
    activeCases: 'Active Cases',
    closedCases: 'Closed Cases',
    myLegalCases: 'My Legal Cases',
    activeOnly: '⚡ Active Only',
    closedOnly: '✓ Closed Only',
    searchCasesPlaceholder: 'Search by Case No, CNR Number, Client, Court or Matter Type...',
    addCase: '+ Add Case',
    clientLabel: 'Client:',
    nextHearing: 'Next Hearing:',
    disposedConcluded: 'Disposed / Concluded',
    details: 'Details >',
    noMattersFound: 'No Court Matters Found',
    noMattersDesc: 'No legal cases match the selected filter criteria or search query.',
    resetFilters: 'Reset Filters',
    casesSubtitleActive: 'Currently pending court proceedings, trials & hearings',
    casesSubtitleClosed: 'Concluded, decreed & disposed judicial matters',
    casesSubtitleAll: 'Comprehensive registry of client court matters across Indian judicial forums',
    stageLabel: 'Stage:',

    // --- Matter Types ---
    commercialSummarySuit: 'Commercial Summary Suit',
    criminalRevisionApplication: 'Criminal Revision Application',
    negotiableInstrumentsMatter: 'Negotiable Instruments Matter',
    reraExecutionPetition: 'RERA Execution Petition',
    companyPetitionInsolvency: 'Company Petition & Insolvency',
    arbitrationPetition: 'Arbitration Petition',

    // --- Documents Panel ---
    encryptedLegalVault: 'Encrypted Legal Vault',
    uploadDocument: '+ Upload Document',
    searchDocsPlaceholder: 'Search by title, category, court or party...',
    allFiles: 'All Files',
    caseDocuments: 'Case Documents',
    courtDocuments: 'Court Documents',
    legalNotices: 'Legal Notices',
    identityDocuments: 'Identity Documents',
    agreements: 'Agreements',
    previewDoc: 'Preview Document',
    downloadDoc: 'Download Document',
    deleteDoc: 'Delete Document',
    shareDoc: 'Share Document',
    noDocsFound: 'No Documents Found',
    noDocsDesc: 'No uploaded documents match your current filter or query.',

    // --- Calendar & Consultations ---
    appointmentsConsultation: 'Appointments & Consultation',
    appointmentsConsultations: 'Appointments & Consultations',
    bookConsultation: '+ Book Consultation',
    searchAppointmentsPlaceholder: 'Search by Advocate, Case or Client...',
    upcomingAppointments: 'Upcoming Appointments',
    bookNew: 'Book New',
    consultationHistory: 'Consultation History',
    inPersonConsultation: 'In-Person Consultation',
    audioConsultation: 'Audio Consultation',
    joinRoom: 'Join Consultation',
    completed: 'Completed',
    confirmed: 'Confirmed',
    scheduled: 'Scheduled',

    // --- Payments Panel ---
    paymentsInvoices: 'Payments & Invoices',
    membershipPlans: 'Membership & Plans',
    totalInvoiced: 'Total Invoiced',
    collectedReceived: 'Collected / Received',
    pendingDues: 'Pending Dues',
    allTransactions: 'All Transactions',
    paidReceived: 'Paid / Received',
    viewReceipt: 'View Receipt',
    downloadInvoice: 'Download Invoice',

    // --- Statutory Notice Generator ---
    noticeGenerator: 'Statutory Notice Generator',
    generateNotice: 'Generate Notice',
    exportPdf: 'Export PDF',
    printNotice: 'Print Notice',
    copyNotice: 'Copy Formal Notice',
    copiedNotice: 'Copied to Clipboard!',

    // --- Profile Redesigned View ---
    profileTitle: 'Advocate Profile',
    editProfile: 'Edit Profile',
    barCouncilVerified: 'Bar Council Verified',
    practiceOverview: 'Practice Overview',
    ecourtsSynced: 'eCourts Synced',
    casesWon: 'Cases Won',
    experience: 'Experience',
    rating: 'Rating',
    inTrialHearings: 'in trial & hearings',
    decreedDisposed: 'Decreed & disposed',
    contactVerificationTitle: 'Contact & Official Verification',
    activeCompliant: 'Active & Compliant',
    officialEmail: 'Official Email Address',
    registeredMobile: 'Registered Mobile Number',
    judicialDistrict: 'Judicial District & State',
    bciVerification: 'Bar Council of India Verification',
    bciVerifiedText: 'Verified via DigiLocker & Bar Council',
    proPracticeTitle: 'Professional Practice Details',
    bioSummaryLabel: 'Advocate Biography & Practice Summary',
    bioSummaryText: 'Senior Advocate with 14+ years of specialized litigation practice across the Bombay High Court and City Civil & Sessions Courts, handling complex commercial disputes, constitutional writs, and white-collar criminal defense.',
    corePracticeAreas: 'Core Practice Areas',
    courtsRegularAppearance: 'Courts of Regular Appearance',
    switchRole: 'Switch Role',
    switchRoleDesc: 'Experience NyaySetu tailored for Advocates, Clients, or Citizens',
    changeAppLanguage: 'Change App Language',
    notificationPreferences: 'Notification Preferences',
    termsLegalDisclaimer: 'Terms & Legal Disclaimer',
    verifiedAdvocateProfile: 'Verified Advocate Profile',
    advocateRole: 'Advocate',
    clientRole: 'Client',
    citizenRole: 'Citizen',
    districtStateVal: 'Mumbai, Maharashtra',

    // --- AI Assistant ---
    aiAssistantTitle: 'AI Legal Assistant',
    aiAssistantSubtitle: 'Statutory Information & Citations',
    aiDisclaimerBanner: 'Information provided is statutory and verified from official Indian Acts. It does not replace legal counsel by an Advocate.',
    aiAskPlaceholder: 'Ask any Indian law, ...',
    aiViewOfficialSource: 'View Official Source',
    aiStatutorySource: 'Verified Statutory Source',

    // --- eCourts Services ---
    ecourtsServicesTitle: 'eCourts Services',
    enter16DigitCnr: 'Enter 16-Digit CNR Number',
    searchCaseBtn: 'Search Case',
    verifyOnGovPortal: 'Verify on Official Government Portal (services.ecourts.gov.in)',
    verifiedOfficialSource: 'Verified Official Source',
    petitionerComplainant: 'Petitioner / Complainant',
    respondentAccused: 'Respondent / Accused',
    filingDateLabel: 'Filing Date',
    nextHearingDateLabel: 'Next Hearing Date',
    courtBenchLabel: 'Court / Bench',
    purposeOfHearingLabel: 'Purpose of Hearing',
    // --- Judgments & Precedents (निवाडे) ---
    judgmentsAndCaseLaw: 'Judgments & Precedents',
    notifications: 'Notifications & Alerts',
    markAllRead: 'Mark all as read',
    clearAll: 'Clear all',
    configureAlerts: 'Alert Preferences',
    noNotifications: 'No new notifications',
    judgmentsTitle: 'Judgments & Precedents',
    searchJudgmentsPlaceholder: 'Search by Case Name, Citation (e.g. S...',
    allPrecedents: 'All Precedents',
    constitutionalLaw: 'Constitutional Law',
    criminalLaw: 'Criminal Law (BNSS)',
    arrestAndBail: 'Arrest & Bail',
    chequeBounce: 'Cheque Bounce (NI Act)',
    ratioDecidendi: 'Ratio Decidendi (Key Legal Principle)',
    copyCitation: 'Copy Citation',
    close: 'Close',
    // --- Legal Aid Form ---
    legalAidFormTitle: 'Apply for Free Legal Aid (NALSA / DLSA)',
    legalAidApplicantName: 'Applicant Full Name *',
    legalAidNamePlaceholder: 'e.g. Aarav Deshmukh / Your Full Name',
    legalAidMobileNumber: 'Mobile Number (10 Digits) *',
    legalAidMobilePlaceholder: 'e.g. 9820789012',
    legalAidDistrictState: 'District & State *',
    legalAidDistrictPlaceholder: 'e.g. Nashik, Maharashtra',
    legalAidEligibilityCategory: 'Eligibility Category *',
    legalAidCatVictim: 'Victim Legal Assistance',
    legalAidCatWomanChild: 'Woman / Child (Under DV Act / BNSS)',
    legalAidCatSenior: 'Senior Citizen Welfare (Pro Bono)',
    legalAidCatScSt: 'SC / ST Legal Defense',
    legalAidCatLowIncome: 'Low Income Citizen (Below ₹3 Lakhs)',
    legalAidAnnualIncome: 'Annual Family Income *',
    legalAidIncomeBelow15L: 'Below ₹1.5 Lakhs (100% Free Legal Aid)',
    legalAidIncome15Lto3L: '₹1.5 Lakhs to ₹3.0 Lakhs',
    legalAidDisputeSummary: 'Brief Summary of Dispute / Legal Aid Required *',
    legalAidSummaryPlaceholder: 'Explain your legal matter, court or police station details in brief...',
    legalAidSubmitBtn: 'Submit to District Legal Services Authority',
    legalAidInvalidMobile: '⚠️ Please enter a valid 10-digit mobile number (e.g. 9820789012)',
    legalAidSubmittedSuccess: '✅ Legal aid request submitted successfully.',
    // --- Consultation Booking Form ---
    consultationModalTitle: 'Schedule 1-on-1 Legal Consultation',
    selectedAdvocateLabel: 'Selected Advocate *',
    consultationModeLabel: 'Consultation Mode *',
    modeAudioCall: 'Audio Call (30 Mins • ₹1,500)',
    modeInPerson: 'In-Person Meeting (60 Mins • ₹3,500)',
    preferredDateLabel: 'Preferred Date *',
    preferredTimeSlotLabel: 'Preferred Time Slot (12-Hour AM/PM) *',
    disputeMatterSummaryLabel: 'Dispute / Matter Summary *',
    consultationSummaryPlaceholder: 'Brief description of consultation request...',
    attachDocOptionalLabel: 'Attach Document / Notice (Optional)',
    browseFiles: 'Browse',
    noDocAttached: 'No document attached',
    confirmSendRequest: 'Confirm & Send Request',
    cancel: 'Cancel',
    consultationSuccessTitle: 'Consultation Booked Successfully!',
    consultationSuccessDesc: 'Your legal consultation request has been securely submitted and linked with your selected advocate.',
    viewMyAppointmentsBtn: 'View My Appointments',
    backToDashboardBtn: 'Back to Dashboard',
    statusSuccessfullyBooked: 'Successfully Booked & Submitted',
  },
};

export const getPanelText = (key, locale = 'en') => {
  const dict = PANEL_TRANSLATIONS[locale] || PANEL_TRANSLATIONS.en;
  return dict[key] || PANEL_TRANSLATIONS.en[key] || key;
};

export const translateMatterType = (matterType, locale = 'en') => {
  if (!matterType) return '';
  if (locale === 'mr') {
    if (matterType.includes('Commercial')) return 'व्यापारी संक्षिप्त दावा';
    if (matterType.includes('Criminal')) return 'फौजदारी फेरविचार अर्ज';
    if (matterType.includes('Negotiable') || matterType.includes('Cheque')) return 'धनादेश अनादर प्रकरण (NI Act 138)';
    if (matterType.includes('RERA')) return 'रेरा अंमलबजावणी याचिका';
    if (matterType.includes('Company') || matterType.includes('Insolvency')) return 'कंपनी व दिवाळखोरी याचिका';
    if (matterType.includes('Arbitration')) return 'लवाद याचिका (Arbitration)';
    return matterType;
  }
  if (locale === 'hi') {
    if (matterType.includes('Commercial')) return 'व्यापारिक संक्षिप्त वाद';
    if (matterType.includes('Criminal')) return 'आपराधिक पुनरीक्षण याचिका';
    if (matterType.includes('Negotiable') || matterType.includes('Cheque')) return 'चेक बाउंस प्रकरण (NI Act 138)';
    if (matterType.includes('RERA')) return 'रेरा निष्पादन याचिका';
    if (matterType.includes('Company') || matterType.includes('Insolvency')) return 'कंपनी एवं दिवालियापन याचिका';
    if (matterType.includes('Arbitration')) return 'मध्यस्थता याचिका (Arbitration)';
    return matterType;
  }
  return matterType;
};

export const translateCaseStatus = (status, locale = 'en') => {
  if (!status) return '';
  if (locale === 'mr') {
    if (status === 'Draft / Preparation' || status === 'Draft' || status === 'Under Preparation') return 'मसुदा / पूर्वतयारी';
    if (status === 'Hearing Scheduled') return 'सुनावणी नियोजित';
    if (status === 'Pending' || status === 'Pending Scrutiny') return 'प्रलंबित / तपासणी';
    if (status === 'Disposed') return 'निकाली निघाले';
    if (status === 'Filed') return 'दाखल';
    if (status === 'Judgment Delivered') return 'निकाल घोषित';
    return status;
  }
  if (locale === 'hi') {
    if (status === 'Draft / Preparation' || status === 'Draft' || status === 'Under Preparation') return 'ड्राफ्ट / तैयारी';
    if (status === 'Hearing Scheduled') return 'सुनवाई निर्धारित';
    if (status === 'Pending' || status === 'Pending Scrutiny') return 'लंबित / जांच';
    if (status === 'Disposed') return 'निपटाया गया';
    if (status === 'Filed') return 'दाखिल';
    if (status === 'Judgment Delivered') return 'फैसला सुनाया';
    return status;
  }
  return status;
};

export const translateDocCategory = (cat, locale = 'en') => {
  if (!cat) return '';
  if (locale === 'mr') {
    if (cat === 'All Files') return 'सर्व फाइल्स';
    if (cat === 'Case Documents') return 'केस दस्तऐवज';
    if (cat === 'Court Documents') return 'न्यायालयीन कागदपत्रे';
    if (cat === 'Legal Notices') return 'कायदेशीर नोटीस';
    if (cat === 'Identity Documents') return 'ओळखपत्रे';
    if (cat === 'Agreements') return 'करार व दस्तऐवज';
    return cat;
  }
  if (locale === 'hi') {
    if (cat === 'All Files') return 'सभी फ़ाइलें';
    if (cat === 'Case Documents') return 'केस दस्तावेज़';
    if (cat === 'Court Documents') return 'अदालती दस्तावेज़';
    if (cat === 'Legal Notices') return 'विधिक नोटिस';
    if (cat === 'Identity Documents') return 'पहचान दस्तावेज़';
    if (cat === 'Agreements') return 'करार एवं अनुबंध';
    return cat;
  }
  return cat;
};

export const translatePracticeArea = (area, locale = 'en') => {
  if (!area) return '';
  if (locale === 'mr') {
    if (area === 'Criminal') return 'फौजदारी';
    if (area === 'Civil') return 'दिवाणी';
    if (area === 'Family') return 'कौटुंबिक';
    if (area === 'Property') return 'मालमत्ता';
    if (area === 'Commercial Litigation') return 'व्यापारी खटले';
    return area;
  }
  if (locale === 'hi') {
    if (area === 'Criminal') return 'आपराधिक';
    if (area === 'Civil') return 'दीवानी';
    if (area === 'Family') return 'पारिवारिक';
    if (area === 'Property') return 'संपत्ति';
    if (area === 'Commercial Litigation') return 'व्यापारिक मुकदमे';
    return area;
  }
  return area;
};

export const translateCourtName = (court, locale = 'en') => {
  if (!court) return '';
  if (locale === 'mr') {
    if (court.includes('Bombay High Court')) return 'मुंबई उच्च न्यायालय';
    if (court.includes('Mumbai Sessions Court')) return 'मुंबई सत्र न्यायालय';
    if (court.includes('NCLT')) return 'एनसीएलटी मुंबई खंडपीठ';
    return court;
  }
  if (locale === 'hi') {
    if (court.includes('Bombay High Court')) return 'बॉम्बे हाई कोर्ट';
    if (court.includes('Mumbai Sessions Court')) return 'मुंबई सत्र न्यायालय';
    if (court.includes('NCLT')) return 'एनसीएलटी मुंबई खंडपीठ';
    return court;
  }
  return court;
};
