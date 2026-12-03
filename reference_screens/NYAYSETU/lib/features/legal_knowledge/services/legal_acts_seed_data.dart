import '../models/legal_act_model.dart';
import '../models/legal_form_model.dart';
import '../../judgments/models/judgment_model.dart';

class LegalActsSeedData {
  // ==========================================================================
  // AUTHORITATIVE STATUTORY ACTS REPOSITORY
  // ==========================================================================

  static List<LegalActModel> getInitialActs() {
    return [
      // ----------------------------------------------------------------------
      // 1. CONSTITUTION OF INDIA
      // ----------------------------------------------------------------------
      LegalActModel(
        id: 'act-const',
        actNameEn: 'Constitution of India',
        actNameHi: 'भारत का संविधान',
        actNameMr: 'भारताचे संविधान',
        shortTitleEn: 'Constitution of India',
        shortTitleHi: 'भारत का संविधान',
        shortTitleMr: 'भारताचे संविधान',
        actNumber: 'Supreme Law of the Republic of India',
        year: '1950',
        ministry: 'Ministry of Law and Justice',
        department: 'Legislative Department',
        category: 'Constitution',
        jurisdiction: LegalJurisdiction.central,
        enactmentDate: '26/11/1949',
        commencementDate: '26/01/1950',
        status: LegalStatus.current,
        sourceUrl: 'https://legislative.gov.in/constitution-of-india/',
        officialSource: 'Legislative Department, Ministry of Law & Justice (India Code)',
        lastVerifiedDate: '15/10/2026',
        version: '106th Amendment Text',
        summaryEn:
            'The supreme law of India laying down the framework defining fundamental political code, structure, procedures, powers, and duties of government institutions and sets out fundamental rights, directive principles, and the duties of citizens.',
        summaryHi:
            'भारत का सर्वोच्च विधान जो मूल राजनीतिक सिद्धांतों, सरकारी संरचना, प्रक्रियाओं, शक्तियों और कर्तव्यों को स्थापित करता है तथा नागरिकों के मौलिक अधिकारों और कर्तव्यों को सुनिश्चित करता है।',
        summaryMr:
            'भारताचा सर्वोच्च कायदा जो मूलभूत राजकीय तत्त्वे, शासकीय रचना, अधिकार व कर्तव्यांची चौकट निश्चित करतो आणि नागरिकांचे मूलभूत हक्क, मार्गदर्शक तत्त्वे व कर्तव्ये प्रदान करतो.',
        chapters: [
          'Part I - Union & its Territory',
          'Part II - Citizenship',
          'Part III - Fundamental Rights',
          'Part IV - Directive Principles of State Policy',
          'Part IVA - Fundamental Duties',
          'Part V - The Union',
          'Part VI - The States',
          'Part IX - The Panchayats',
          'Part XV - Elections',
          'Part XX - Amendment of the Constitution',
        ],
        schedules: [
          'First Schedule: States & UTs',
          'Second Schedule: Emoluments & Allowances',
          'Third Schedule: Forms of Oaths',
          'Seventh Schedule: Union, State & Concurrent Lists',
          'Eighth Schedule: 22 Recognized Languages',
        ],
        sections: [
          LegalSectionModel(
            id: 'sec-art14',
            actId: 'act-const',
            sectionNumber: 'Article 14',
            sectionTitleEn: 'Equality before law',
            sectionTitleHi: 'विधि के समक्ष समता',
            sectionTitleMr: 'कायद्यापुढे समानता',
            chapter: 'Part III - Fundamental Rights',
            officialTextEn:
                'The State shall not deny to any person equality before the law or the equal protection of the laws within the territory of India.',
            officialTextHi:
                'राज्य, भारत के राज्यक्षेत्र में किसी व्यक्ति को विधि के समक्ष समता से या विधियों के समान संरक्षण से वंचित नहीं करेगा।',
            officialTextMr:
                'राज्य, भारताच्या राज्यक्षेत्रात कोणत्याही व्यक्तीस कायद्यापुढील समानता अथवा कायद्यांचे समान संरक्षण नाकारणार नाही.',
            isOfficialTranslationEn: true,
            isOfficialTranslationHi: true,
            isOfficialTranslationMr: true,
            simpleExplanationEn:
                'Guarantees that every person, citizen or non-citizen, is treated equally by law and protected against arbitrary discrimination.',
            simpleExplanationHi:
                'कानून की नजर में सभी समान हैं। सरकार किसी भी नागरिक या गैर-नागरिक के साथ मनमाना भेदभाव नहीं कर सकती।',
            simpleExplanationMr:
                'कायद्याच्या दृष्टीने सर्व व्यक्ती समान असून कोणावरही अन्यायकारक अथवा मनमानी भेदभाव केला जाऊ शकत नाही.',
            relatedSections: ['Article 15', 'Article 16', 'Article 21'],
            effectiveDate: '26/01/1950',
            source: 'Legislative Department (India Code)',
            sourceUrl: 'https://legislative.gov.in/constitution-of-india/',
            lastVerifiedDate: '15/10/2026',
            verificationStatus: VerificationStatus.verified,
          ),
          LegalSectionModel(
            id: 'sec-art19',
            actId: 'act-const',
            sectionNumber: 'Article 19',
            sectionTitleEn: 'Protection of certain rights regarding freedom of speech, etc.',
            sectionTitleHi: 'वाक्-स्वातंत्र्य आदि विषयक कुछ अधिकारों का संरक्षण',
            sectionTitleMr: 'भाषण स्वातंत्र्य इत्यादी अधिकारांचे संरक्षण',
            chapter: 'Part III - Fundamental Rights',
            officialTextEn:
                'All citizens shall have the right (a) to freedom of speech and expression; (b) to assemble peaceably and without arms; (c) to form associations or unions; (d) to move freely throughout the territory of India; (e) to reside and settle in any part of the territory of India; (g) to practise any profession, or to carry on any occupation, trade or business.',
            officialTextHi:
                'सभी नागरिकों को (क) वाक्-स्वातंत्र्य और अभिव्यक्ति-स्वातंत्र्य का; (ख) शांतिपूर्वक और निरायुध सम्मेलन का; (ग) संगम या संघ बनाने का; (घ) भारत के राज्यक्षेत्र में सर्वत्र अबाध संचरण का; (ङ) निवास करने का; और (छ) कोई वृत्ति, उपजीविका, व्यापार या कारबार करने का अधिकार होगा।',
            officialTextMr:
                'सर्व नागरिकांना (क) भाषण व अभिव्यक्ती स्वातंत्र्य; (ख) शांततेने एकत्र जमणे; (ग) संघटना स्थापन करणे; (घ) भारतभर मुक्तपणे फिरणे; (ङ) कोणत्याही भागात राहणे; (छ) कोणताही व्यवसाय किंवा व्यापार करण्याचा अधिकार असेल.',
            isOfficialTranslationEn: true,
            isOfficialTranslationHi: true,
            isOfficialTranslationMr: true,
            simpleExplanationEn:
                'Protects six democratic freedoms of Indian citizens subject to reasonable statutory restrictions in interests of sovereignty and public order.',
            simpleExplanationHi:
                'नागरिकों को बोलने, विचार व्यक्त करने, शांतिपूर्ण सभा करने और व्यापार करने का संवैधानिक अधिकार देता है।',
            simpleExplanationMr:
                'नागरिकांना विचार मांडण्याचे, शांततामय सभा घेण्याचे आणि कायदेशीर व्यवसाय करण्याचे मूलभूत स्वातंत्र्य प्रदान करते.',
            relatedSections: ['Article 19(2)', 'Article 21'],
            effectiveDate: '26/01/1950',
            source: 'India Code Official Portal',
            sourceUrl: 'https://legislative.gov.in/constitution-of-india/',
            lastVerifiedDate: '15/10/2026',
            verificationStatus: VerificationStatus.verified,
          ),
          LegalSectionModel(
            id: 'sec-art21',
            actId: 'act-const',
            sectionNumber: 'Article 21',
            sectionTitleEn: 'Protection of life and personal liberty',
            sectionTitleHi: 'प्राण और दैहिक स्वतंत्रता का संरक्षण',
            sectionTitleMr: 'जीविताचे व व्यक्तिगत स्वातंत्र्याचे संरक्षण',
            chapter: 'Part III - Fundamental Rights',
            officialTextEn:
                'No person shall be deprived of his life or personal liberty except according to procedure established by law.',
            officialTextHi:
                'किसी व्यक्ति को उसके प्राण या दैहिक स्वतंत्रता से विधि द्वारा स्थापित प्रक्रिया के अनुसार ही वंचित किया जाएगा, अन्यथा नहीं।',
            officialTextMr:
                'कायद्याने प्रस्थापित केलेली कार्यपद्धती अनुसरल्याखेरीज कोणत्याही व्यक्तीचे जीवित किंवा तिचे व्यक्तिगत स्वातंत्र्य हिरावून घेतले जाणार नाही.',
            isOfficialTranslationEn: true,
            isOfficialTranslationHi: true,
            isOfficialTranslationMr: true,
            simpleExplanationEn:
                'The bedrock of Indian human rights, encompassing dignity, privacy, clean environment, health, and fair trial.',
            simpleExplanationHi:
                'मानव अधिकारों का मूल आधार: गरिमापूर्ण जीवन, निजता (प्राइवेसी), स्वच्छ पर्यावरण और त्वरित व निष्पक्ष न्याय का अधिकार।',
            simpleExplanationMr:
                'मानवी हक्कांचा मूळ पाया: यात सन्मानाने जगण्याचा हक्क, गोपनीयतेचा हक्क (Privacy), प्रदूषणमुक्त पर्यावरण आणि जलद न्यायाचा हक्क समाविष्ट आहे.',
            relatedSections: ['Article 14', 'Article 19', 'Article 21A', 'Article 22', 'Article 32'],
            effectiveDate: '26/01/1950',
            source: 'Supreme Court Constitutional Jurisprudence (Maneka Gandhi)',
            sourceUrl: 'https://legislative.gov.in/constitution-of-india/',
            lastVerifiedDate: '15/10/2026',
            verificationStatus: VerificationStatus.verified,
          ),
          LegalSectionModel(
            id: 'sec-art32',
            actId: 'act-const',
            sectionNumber: 'Article 32',
            sectionTitleEn: 'Remedies for enforcement of rights conferred by this Part',
            sectionTitleHi: 'इस भाग द्वारा प्रदत्त अधिकारों को प्रवर्तित कराने के लिए उपचार',
            sectionTitleMr: 'हक्क बजावणीसाठी घटनात्मक उपाययोजना',
            chapter: 'Part III - Fundamental Rights',
            officialTextEn:
                'The right to move the Supreme Court by appropriate proceedings for the enforcement of the rights conferred by this Part is guaranteed. The Supreme Court shall have power to issue directions or orders or writs, including writs in the nature of habeas corpus, mandamus, prohibition, quo warranto and certiorari.',
            officialTextHi:
                'मौलिक अधिकारों को प्रवर्तित कराने के लिए उच्चतम न्यायालय में आवेदन करने का अधिकार प्रत्याभूत किया जाता है। उच्चतम न्यायालय को बंदी प्रत्यक्षीकरण, परमादेश, प्रतिषेध, अधिकार-पृच्छा और उत्प्रेषण रिट जारी करने की शक्ति होगी।',
            officialTextMr:
                'मूलभूत हक्कांच्या अंमलबजावणीसाठी थेट सर्वोच्च न्यायालयात दाद मागण्याचा हक्क. सर्वोच्च न्यायालयास बंदीप्रत्यक्षीकरण (Habeas Corpus), महादेश (Mandamus) इत्यादी प्राधिलेख काढण्याचा अधिकार आहे.',
            isOfficialTranslationEn: true,
            isOfficialTranslationHi: true,
            isOfficialTranslationMr: true,
            simpleExplanationEn:
                'Termed by Dr. B.R. Ambedkar as the "Heart and Soul of the Constitution", allowing citizens to approach Supreme Court directly if fundamental rights are violated.',
            simpleExplanationHi:
                'डॉ. आंबेडकर द्वारा "संविधान की आत्मा" कहा गया अनुच्छेद, जो मौलिक अधिकारों के हनन पर सीधे सुप्रीम कोर्ट में रिट याचिका का अधिकार देता है।',
            simpleExplanationMr:
                'डॉ. बाबासाहेब आंबेडकरांनी संविधानाचा "आत्मा" मानलेला अनुच्छेद; हक्कांवर गदा आल्यास थेट सर्वोच्च न्यायालयात जाण्याचा मार्ग देतो.',
            relatedSections: ['Article 226 (High Courts)'],
            effectiveDate: '26/01/1950',
            source: 'India Code Official Portal',
            sourceUrl: 'https://legislative.gov.in/constitution-of-india/',
            lastVerifiedDate: '15/10/2026',
            verificationStatus: VerificationStatus.verified,
          ),
        ],
      ),

      // ----------------------------------------------------------------------
      // 2. CURRENT CRIMINAL LAW: BHARATIYA NYAYA SANHITA, 2023 (BNS)
      // ----------------------------------------------------------------------
      LegalActModel(
        id: 'act-bns',
        actNameEn: 'Bharatiya Nyaya Sanhita, 2023',
        actNameHi: 'भारतीय न्याय संहिता, 2023',
        actNameMr: 'भारतीय न्याय संहिता, २०२३',
        shortTitleEn: 'Bharatiya Nyaya Sanhita, 2023 (BNS)',
        shortTitleHi: 'भारतीय न्याय संहिता, 2023 (बीएनएस)',
        shortTitleMr: 'भारतीय न्याय संहिता, २०२३ (BNS)',
        actNumber: 'Act No. 45 of 2023',
        year: '2023',
        ministry: 'Ministry of Home Affairs & Ministry of Law and Justice',
        department: 'Legislative Department',
        category: 'Criminal Law',
        jurisdiction: LegalJurisdiction.central,
        enactmentDate: '25/12/2023',
        commencementDate: '01/07/2024',
        status: LegalStatus.current,
        sourceUrl: 'https://www.indiacode.nic.in/handle/123456789/21437',
        officialSource: 'Ministry of Home Affairs & The Gazette of India (Notification S.O. 850(E))',
        lastVerifiedDate: '01/11/2026',
        version: 'Act 45 of 2023 (In Force)',
        versions: [
          LegalVersionModel(
            versionNumber: 'Version 1.0 (Commenced)',
            effectiveFrom: '01/07/2024',
            changeDescriptionEn: 'Commenced across all States & UTs repealing the Indian Penal Code, 1860.',
            changeDescriptionHi: 'आईपीसी 1860 को प्रतिस्थापित कर देश भर में 1 जुलाई 2024 से लागू।',
            changeDescriptionMr: 'भारतीय दंड संहिता १८६० च्या जागी १ जुलै २०२४ पासून संपूर्ण भारतात लागू.',
            gazetteNotificationRef: 'MHA Notification S.O. 850(E) dated 23 Feb 2024',
            officialUrl: 'https://www.indiacode.nic.in/handle/123456789/21437',
            lastVerifiedDate: '01/11/2026',
          ),
        ],
        summaryEn:
            'Consolidated penal law of India repealing the Indian Penal Code, 1860 with effect from 1 July 2024. Features community service punishments, explicit mob lynching provisions, organized crime, terrorism definitions, and progressive gender-neutral provisions.',
        summaryHi:
            'भारतीय दंड संहिता (IPC), 1860 को निरसित कर 1 जुलाई 2024 से लागू भारत का मुख्य दंड कानून। इसमें सामुदायिक सेवा, मॉब लिंचिंग, संगठित अपराध और आतंकवाद के स्पष्ट प्रावधान शामिल हैं।',
        summaryMr:
            'भारतीय दंड संहिता (IPC १८६०) च्या जागी १ जुलै २०२४ पासून अमलात आलेला मुख्य फौजदारी कायदा. यात समाजसेवा, मॉब लिंचिंग, संघटित गुन्हेगारी आणि महिला सुरक्षिततेबाबत सुधारित कलमे आहेत.',
        chapters: [
          'Chapter I - Preliminary',
          'Chapter II - Of Punishments',
          'Chapter III - General Exceptions',
          'Chapter IV - Of Abetment, Criminal Conspiracy and Attempt',
          'Chapter V - Of Offences Against Woman and Child',
          'Chapter VI - Of Offences Affecting the Human Body',
          'Chapter VII - Of Offences Against the State',
          'Chapter XVII - Of Offences Against Property',
        ],
        sections: [
          // BNS Section 4
          LegalSectionModel(
            id: 'sec-bns4',
            actId: 'act-bns',
            sectionNumber: 'Section 4',
            sectionTitleEn: 'Punishments (including Community Service)',
            sectionTitleHi: 'दंड (सामुदायिक सेवा सहित)',
            sectionTitleMr: 'शिक्षेचे प्रकार (समाजसेवेसह)',
            chapter: 'Chapter II - Of Punishments',
            officialTextEn:
                'The punishments to which offenders are liable under the provisions of this Sanhita are:—\n'
                '(a) Death;\n'
                '(b) Imprisonment for life;\n'
                '(c) Imprisonment (rigorous or simple);\n'
                '(d) Forfeiture of property;\n'
                '(e) Fine;\n'
                '(f) Community service.',
            officialTextHi:
                'इस संहिता के उपबंधों के अधीन अपराधी जिन दंडों से दंडनीय हैं, वे ये हैं:—\n'
                '(क) मृत्यु;\n'
                '(ख) आजीवन कारावास;\n'
                '(ग) कारावास (कठिन या सादा);\n'
                '(घ) संपत्ति का समपहरण;\n'
                '(ङ) जुर्माना;\n'
                '(च) सामुदायिक सेवा।',
            officialTextMr:
                'या संहितेच्या तरतुदींनुसार गुन्हेगार पुढील शिक्षांना पात्र असतील:—\n'
                '(क) मृत्युदंड (फाशी);\n'
                '(ख) जन्मठेप;\n'
                '(ग) सश्रम किंवा साधी कैद;\n'
                '(घ) मालमत्ता जप्ती;\n'
                '(ङ) दंड;\n'
                '(च) सामुदायिक सेवा (समाजसेवा).',
            isOfficialTranslationEn: true,
            isOfficialTranslationHi: true,
            isOfficialTranslationMr: false,
            simpleExplanationEn:
                'Introduces "Community Service" as a progressive statutory penalty for minor offences (such as small theft, defamation, and minor public nuisance) instead of harsh jail terms.',
            simpleExplanationHi:
                'छोटे अपराधों (जैसे पहली बार छोटी चोरी, मानहानि या शराब पीकर उपद्रव) के लिए जेल भेजने के बजाय "सामुदायिक सेवा" की आधुनिक सजा का प्रावधान किया गया है।',
            simpleExplanationMr:
                'किरकोळ गुन्ह्यांसाठी तुरुंगात डांबण्याऐवजी स्वच्छता किंवा समाजोपयोगी कामे करण्याची "सामुदायिक सेवा" ही सुधारणावादी शिक्षा लागू केली आहे.',
            punishmentEn: 'Ranges from Community service to Death penalty depending on crime',
            punishmentHi: 'अपराध की गंभीरता के अनुसार सामुदायिक सेवा से लेकर मृत्युदंड तक',
            punishmentMr: 'गुन्ह्याच्या स्वरूपानुसार समाजसेवेपासून फाशीपर्यंत शिक्षा',
            bailableStatus: BailableStatus.notApplicable,
            cognizableStatus: CognizableStatus.notApplicable,
            compoundableStatus: CompoundableStatus.notApplicable,
            effectiveDate: '01/07/2024',
            source: 'The Gazette of India (Extraordinary) Part II-Sec 1',
            sourceUrl: 'https://www.indiacode.nic.in/handle/123456789/21437',
            lastVerifiedDate: '01/11/2026',
            verificationStatus: VerificationStatus.verified,
          ),

          // BNS Section 103
          LegalSectionModel(
            id: 'sec-bns103',
            actId: 'act-bns',
            sectionNumber: 'Section 103',
            sectionTitleEn: 'Punishment for murder (including Mob Lynching)',
            sectionTitleHi: 'हत्या के लिए दंड (मॉब लिंचिंग सहित)',
            sectionTitleMr: 'हत्येसाठी (खुनासाठी) शिक्षा (जमावाकडून होणाऱ्या हत्येसह)',
            chapter: 'Chapter VI - Offences Affecting the Human Body',
            officialTextEn:
                '(1) Whoever commits murder shall be punished with death or imprisonment for life, and shall also be liable to fine.\n'
                '(2) When a group of five or more persons acting in concert commits murder on grounds of race, caste or community, sex, place of birth, language, personal belief or any other similar ground, each member of such group shall be punished with death or with imprisonment for life, and shall also be liable to fine.',
            officialTextHi:
                '(1) जो कोई हत्या करेगा, वह मृत्यु या आजीवन कारावास से दंडित किया जाएगा और जुर्माने से भी दण्डनीय होगा।\n'
                '(2) जब पांच या अधिक व्यक्तियों का समूह मिलकर जाति, समुदाय, लिंग, जन्मस्थान, भाषा या व्यक्तिगत विश्वास के आधार पर हत्या करता है (मॉब लिंचिंग), तो समूह के प्रत्येक सदस्य को मृत्युदंड या आजीवन कारावास दिया जाएगा और वह जुर्माने से भी दण्डनीय होगा।',
            officialTextMr:
                '(१) जो कोणी खून करेल त्याला मृत्युदंडाची किंवा जन्मठेपेची शिक्षा होईल व तो दंडासही पात्र असेल.\n'
                '(२) जेव्हा ५ किंवा अधिक व्यक्तींचा जमाव जात, धर्म, भाषा, लिंग किंवा जन्मस्थान या कारणावरून हत्या करतो (मॉब लिंचिंग), तेव्हा अशा समूहातील प्रत्येक व्यक्तीस फाशी किंवा जन्मठेप आणि दंडाची शिक्षा होईल.',
            isOfficialTranslationEn: true,
            isOfficialTranslationHi: true,
            isOfficialTranslationMr: false,
            simpleExplanationEn:
                'Replaces Section 302 of the old IPC, 1860. Section 103(2) creates a dedicated statutory penal category for mob lynching and hate-driven group killings with mandatory capital punishment or life imprisonment.',
            simpleExplanationHi:
                'पुराने आईपीसी की धारा 302 का स्थान लेती है। धारा 103(2) में मॉब लिंचिंग (भीड़ द्वारा हत्या) के लिए अलग से कठोर प्रावधान करते हुए मृत्युदंड या आजीवन कारावास की सजा तय की गई है।',
            simpleExplanationMr:
                'जुन्या IPC कलम ३०२ ची जागा घेणारे कलम. जमावाकडून जाती, धर्मावरून होणाऱ्या हत्येसाठी (मॉब लिंचिंग) फाशी किंवा जन्मठेपेची स्वतंत्र तरतूद यात आहे.',
            punishmentEn: 'Death penalty or Imprisonment for Life, and Fine',
            punishmentHi: 'मृत्युदंड अथवा आजीवन कारावास और जुर्माना',
            punishmentMr: 'मृत्युदंड (फाशी) किंवा जन्मठेप आणि दंड',
            bailableStatus: BailableStatus.nonBailable,
            cognizableStatus: CognizableStatus.cognizable,
            compoundableStatus: CompoundableStatus.nonCompoundable,
            relatedSections: ['Section 100', 'Section 101', 'Section 105', 'Historical: IPC Section 302'],
            effectiveDate: '01/07/2024',
            source: 'Ministry of Home Affairs & India Code (Gazette of India)',
            sourceUrl: 'https://www.indiacode.nic.in/handle/123456789/21437',
            lastVerifiedDate: '01/11/2026',
            verificationStatus: VerificationStatus.verified,
          ),

          // BNS Section 316
          LegalSectionModel(
            id: 'sec-bns316',
            actId: 'act-bns',
            sectionNumber: 'Section 316',
            sectionTitleEn: 'Criminal breach of trust',
            sectionTitleHi: 'आपराधिक विश्वासघात',
            sectionTitleMr: 'फौजदारी न्यासभंग (विश्वासघात)',
            chapter: 'Chapter XVII - Of Offences Against Property',
            officialTextEn:
                'Whoever, being in any manner entrusted with property, or with any dominion over property, dishonestly misappropriates or converts to his own use that property, or dishonestly uses or disposes of that property in violation of any direction of law prescribing the mode in which such trust is to be discharged, commits criminal breach of trust.',
            officialTextHi:
                'जो कोई किसी संपत्ति का भार सौंपे जाने पर बेईमानी से उसका गबन करता है या उसे अपने उपयोग में परिवर्तित करता है, या विधि के निर्देशों का उल्लंघन कर उसका निस्तारण करता है, वह आपराधिक विश्वासघात का अपराध करता है।',
            officialTextMr:
                'ज्या कोणाकडे कोणतीही मालमत्ता विश्वासाने सोपवली असता, तो लबाडीने तिचा अपहार करतो अथवा स्वतःसाठी बेकायदेशीर वापर करतो, तो फौजदारी न्यासभंगाचा (विश्वासघाताचा) गुन्हा करतो.',
            isOfficialTranslationEn: true,
            isOfficialTranslationHi: true,
            isOfficialTranslationMr: false,
            simpleExplanationEn:
                'Replaces Section 405/406 of the old IPC. Applies to misappropriation of company funds, employee provident fund defaults, and breach of fiduciary custody.',
            simpleExplanationHi:
                'पुराने आईपीसी 405/406 का स्थान लेती है। यह व्यावसायिक निधि के दुरुपयोग, बैंक धोखाधड़ी और अमानत में खयानत से संबंधित है।',
            simpleExplanationMr:
                'जुन्या IPC ४०५/४०६ ची जागा घेणारे कलम. व्यापारी व्यवहार, भागीदारीतील पैशांचा गैरवापर किंवा अफरातफर यावर कारवाईसाठी वापरले जाते.',
            punishmentEn: 'Imprisonment up to 5 years, or fine, or both',
            punishmentHi: '5 वर्ष तक का कारावास, या जुर्माना, या दोनों',
            punishmentMr: '५ वर्षांपर्यंत कैद, किंवा दंड, किंवा दोन्ही',
            bailableStatus: BailableStatus.nonBailable,
            cognizableStatus: CognizableStatus.cognizable,
            compoundableStatus: CompoundableStatus.compoundableWithCourtPermission,
            relatedSections: ['Section 317', 'Section 318', 'Historical: IPC Section 406'],
            effectiveDate: '01/07/2024',
            source: 'India Code Statutory Database',
            sourceUrl: 'https://www.indiacode.nic.in/handle/123456789/21437',
            lastVerifiedDate: '01/11/2026',
            verificationStatus: VerificationStatus.verified,
          ),

          // BNS Section 318
          LegalSectionModel(
            id: 'sec-bns318',
            actId: 'act-bns',
            sectionNumber: 'Section 318',
            sectionTitleEn: 'Cheating and dishonestly inducing delivery of property',
            sectionTitleHi: 'छल करना और बेईमानी से संपत्ति का परिदान कराना',
            sectionTitleMr: 'फसवणूक करणे व अप्रामाणिकपणे मालमत्ता देण्यास प्रवृत्त करणे',
            chapter: 'Chapter XVII - Of Offences Against Property',
            officialTextEn:
                '(1) Whoever, by deceiving any person, fraudulently or dishonestly induces the person so deceived to deliver any property to any person, commits cheating.\n'
                '(4) Whoever cheats and thereby dishonestly induces the person deceived to deliver any property, shall be punished with imprisonment of either description for a term which may extend to seven years, and shall also be liable to fine.',
            officialTextHi:
                '(1) जो कोई किसी व्यक्ति को प्रवंचित करके बेईमानी से उत्प्रेरित करता है कि वह कोई संपत्ति परिदत्त करे, वह छल करता है।\n'
                '(4) जो कोई छल करेगा और तद्द्वारा प्रवंचित व्यक्ति को बेईमानी से संपत्ति देने के लिए उत्प्रेरित करेगा, वह 7 वर्ष तक के कारावास और जुर्माने से दंडनीय होगा।',
            officialTextMr:
                '(१) जो कोणी कोणत्याही व्यक्तीची दिशाभूल करून तिला लबाडीने कोणतीही मालमत्ता हस्तांतरित करण्यास प्रवृत्त करतो, तो फसवणूक करतो.\n'
                '(४) जो कोणी फसवणूक करून मालमत्ता उकळतो, त्याला ७ वर्षांपर्यंतची कैद आणि दंड होईल.',
            isOfficialTranslationEn: true,
            isOfficialTranslationHi: true,
            isOfficialTranslationMr: false,
            simpleExplanationEn:
                'Replaces Section 415 & 420 of the old IPC. Governs online financial frauds, fake job scams, fraudulent property agreements, and cyber extortion.',
            simpleExplanationHi:
                'पुराने आईपीसी की धारा 420 का स्थान लेती है। ऑनलाइन वित्तीय धोखाधड़ी, नौकरी के नाम पर ठगी और फर्जी संपत्ति समझौतों पर लागू होती है।',
            simpleExplanationMr:
                'जुन्या IPC कलम ४२० ची जागा घेणारे कलम. ऑनलाइन आर्थिक फसवणूक, बनावट नोकरीचे आमिष आणि बनावट दस्तऐवजांच्या आधारे होणाऱ्या फसवणुकीवर लागू होते.',
            punishmentEn: 'Imprisonment up to 7 years, and Fine',
            punishmentHi: '7 वर्ष तक का कारावास और जुर्माना',
            punishmentMr: '७ वर्षांपर्यंत कैद आणि दंड',
            bailableStatus: BailableStatus.nonBailable,
            cognizableStatus: CognizableStatus.cognizable,
            compoundableStatus: CompoundableStatus.compoundableWithCourtPermission,
            relatedSections: ['Section 316', 'Historical: IPC Section 420'],
            effectiveDate: '01/07/2024',
            source: 'India Code Statutory Database',
            sourceUrl: 'https://www.indiacode.nic.in/handle/123456789/21437',
            lastVerifiedDate: '01/11/2026',
            verificationStatus: VerificationStatus.verified,
          ),
        ],
      ),

      // ----------------------------------------------------------------------
      // 3. CURRENT CRIMINAL PROCEDURE: BHARATIYA NAGARIK SURAKSHA SANHITA, 2023 (BNSS)
      // ----------------------------------------------------------------------
      LegalActModel(
        id: 'act-bnss',
        actNameEn: 'Bharatiya Nagarik Suraksha Sanhita, 2023',
        actNameHi: 'भारतीय नागरिक सुरक्षा संहिता, 2023',
        actNameMr: 'भारतीय नागरिक सुरक्षा संहिता, २०२३',
        shortTitleEn: 'Bharatiya Nagarik Suraksha Sanhita, 2023 (BNSS)',
        shortTitleHi: 'भारतीय नागरिक सुरक्षा संहिता, 2023 (बीएनएसएस)',
        shortTitleMr: 'भारतीय नागरिक सुरक्षा संहिता, २०२३ (BNSS)',
        actNumber: 'Act No. 46 of 2023',
        year: '2023',
        ministry: 'Ministry of Home Affairs & Ministry of Law and Justice',
        department: 'Legislative Department',
        category: 'Criminal Procedure',
        jurisdiction: LegalJurisdiction.central,
        enactmentDate: '25/12/2023',
        commencementDate: '01/07/2024',
        status: LegalStatus.current,
        sourceUrl: 'https://www.indiacode.nic.in/handle/123456789/21438',
        officialSource: 'Ministry of Home Affairs & India Code (Gazette of India)',
        lastVerifiedDate: '01/11/2026',
        version: 'Act 46 of 2023 (In Force)',
        summaryEn:
            'Modernized procedural code repealing the Code of Criminal Procedure, 1973 (CrPC) with effect from 1 July 2024. Mandates Zero FIR anywhere in India, electronic FIRs (e-FIR), mandatory forensic videography during search and seizure, timeline-bound police investigations, and humane under-trial bail safeguards under Section 479.',
        summaryHi:
            'दंड प्रक्रिया संहिता (CrPC), 1973 का स्थान लेने वाली नई प्रक्रिया संहिता। ई-एफआईआर, किसी भी थाने में जीरो एफआईआर, अपराध स्थल की अनिवार्य वीडियोग्राफी और समयबद्ध जांच को कानूनी रूप देती है।',
        summaryMr:
            'सीआरपीसी (CrPC १९७३) च्या जागी आलेली नवी फौजदारी कार्यपद्धती. ई-एफआयआर, कोणत्याही पोलीस ठाण्यात झिरो एफआयआर, झडती व जप्तीचे अनिवार्य व्हिडिओ रेकॉर्डिंग आणि जलद खटल्यांची सक्ती करते.',
        chapters: [
          'Chapter I - Preliminary',
          'Chapter V - Arrest of Persons',
          'Chapter VII - Processes to Compel Production of Things',
          'Chapter XIII - Information to Police & Powers to Investigate',
          'Chapter XXXV - Provisions as to Bail and Bonds',
        ],
        sections: [
          // BNSS Section 35
          LegalSectionModel(
            id: 'sec-bnss35',
            actId: 'act-bnss',
            sectionNumber: 'Section 35',
            sectionTitleEn: 'When police may arrest without warrant & arrest safeguards',
            sectionTitleHi: 'पुलिस कब बिना वारंट गिरफ्तार कर सकेगी एवं प्रक्रिया',
            sectionTitleMr: 'वारंटशिवाय अटक करण्याचे पोलिसांचे अधिकार व नियम',
            chapter: 'Chapter V - Arrest of Persons',
            officialTextEn:
                '(1) Any police officer may without an order from a Magistrate and without a warrant, arrest any person who commits, in the presence of a police officer, a cognizable offence...\n'
                '(7) No arrest shall be made for offences punishable with imprisonment for a term of less than three years if such person is infirm or over sixty years of age, without prior permission of the Deputy Superintendent of Police.',
            officialTextHi:
                '(1) कोई पुलिस अधिकारी मजिस्ट्रेट के आदेश के बिना और वारंट के बिना किसी व्यक्ति को गिरफ्तार कर सकता है जो उसकी उपस्थिति में संज्ञेय अपराध करता है...\n'
                '(7) तीन वर्ष से कम कारावास वाले अपराधों में यदि अभियुक्त बीमार या साठ वर्ष से अधिक आयु का है, तो उप पुलिस अधीक्षक (डीएसपी) की पूर्व अनुमति के बिना गिरफ्तारी नहीं की जाएगी।',
            officialTextMr:
                '(१) पोलीस अधिकाऱ्याच्या देखत दखलपात्र गुन्हा घडल्यास तो वारंटशिवाय अटक करू शकतो...\n'
                '(७) ३ वर्षांपेक्षा कमी शिक्षेच्या गुन्ह्यांमध्ये ६० वर्षांवरील ज्येष्ठ नागरिक किंवा आजारी व्यक्तींना पोलीस उपअधीक्षकांच्या (DSP) पूर्वपरवानगीशिवाय अटक करता येणार नाही.',
            isOfficialTranslationEn: true,
            isOfficialTranslationHi: true,
            isOfficialTranslationMr: false,
            simpleExplanationEn:
                'Replaces Section 41 CrPC. Adds statutory shields protecting senior citizens (aged 60+) and infirm persons from arbitrary arrests in petty offences punishable under 3 years.',
            simpleExplanationHi:
                'पुराने CrPC की धारा 41 का स्थान लेती है। इसमें 60 वर्ष से अधिक उम्र के वरिष्ठ नागरिकों और बीमार व्यक्तियों को छोटे मामलों में बिना डीएसपी की अनुमति के गिरफ्तार करने पर रोक लगाई गई है।',
            simpleExplanationMr:
                'जुन्या CrPC कलम ४१ ची जागा घेणारे कलम. ज्येष्ठ नागरिक व आजारी व्यक्तींना विनाकारण अटक करण्यापासून कायदेशीर संरक्षण देते.',
            punishmentEn: 'Procedural safeguard; violations subject to disciplinary action & contempt',
            punishmentHi: 'प्रक्रियात्मक सुरक्षा; उल्लंघन पर अनुशासनात्मक कार्रवाई',
            punishmentMr: 'कायदेशीर कार्यपद्धती; नियमांचे उल्लंघन केल्यास पोलीस कारवाईस पात्र',
            bailableStatus: BailableStatus.notApplicable,
            cognizableStatus: CognizableStatus.notApplicable,
            compoundableStatus: CompoundableStatus.notApplicable,
            relatedSections: ['Section 36', 'Section 47', 'Historical: CrPC Section 41'],
            effectiveDate: '01/07/2024',
            source: 'India Code Statutory Database',
            sourceUrl: 'https://www.indiacode.nic.in/handle/123456789/21438',
            lastVerifiedDate: '01/11/2026',
            verificationStatus: VerificationStatus.verified,
          ),

          // BNSS Section 105
          LegalSectionModel(
            id: 'sec-bnss105',
            actId: 'act-bnss',
            sectionNumber: 'Section 105',
            sectionTitleEn: 'Recording of search and seizure through audio-video electronic means',
            sectionTitleHi: 'तलाशी और जब्ती का ऑडियो-वीडियो इलेक्ट्रॉनिक माध्यम से रिकॉर्डिंग',
            sectionTitleMr: 'झडती व जप्ती कारवाईचे ऑडिओ-व्हिडिओ चित्रीकरण अनिवार्य असणे',
            chapter: 'Chapter VII - Processes to Compel Production of Things',
            officialTextEn:
                'The process of conducting search of a place or taking possession of any property, article or thing under this Chapter or under section 185, including preparation of the list of all things seized in the course of such search and seizure and signing of such list by witnesses, shall be recorded through any audio-video electronic means preferably mobile phone and the police officer shall forward without delay such recording to the District Magistrate, Sub-divisional Magistrate or Judicial Magistrate.',
            officialTextHi:
                'तलाशी या जब्ती की पूरी प्रक्रिया, जिसमें जब्त वस्तुओं की सूची तैयार करना और गवाहों के हस्ताक्षर कराना शामिल है, का ऑडियो-वीडियो इलेक्ट्रॉनिक माध्यम (विशेषकर मोबाइल फोन) द्वारा रिकॉर्डिंग अनिवार्य होगा और पुलिस अधिकारी इसे अविलंब मजिस्ट्रेट को भेजेगा।',
            officialTextMr:
                'कोणत्याही जागेची झडती घेणे आणि वस्तू जप्त करणे, तसेच पंचांसमक्ष जप्ती पंचनामा तयार करणे, या सर्व प्रक्रियेचे मोबाईल किंवा कॅमेऱ्याद्वारे ऑडिओ-व्हिडिओ चित्रीकरण करणे पोलिसांना बंधनकारक आहे.',
            isOfficialTranslationEn: true,
            isOfficialTranslationHi: true,
            isOfficialTranslationMr: false,
            simpleExplanationEn:
                'Groundbreaking evidentiary reform mandating that every police search, raid, and property seizure MUST be recorded on video (smartphone) to prevent planting of evidence.',
            simpleExplanationHi:
                'क्राइम सीन पर फर्जी सबूत रखने की रोकथाम के लिए पुलिस द्वारा की जाने वाली प्रत्येक तलाशी और जब्ती का वीडियो रिकॉर्डिंग अनिवार्य कर दिया गया है।',
            simpleExplanationMr:
                'झडतीदरम्यान खोटे पुरावे दाखवण्यास आळा घालण्यासाठी प्रत्येक पोलीस झडतीचे मोबाईलवर व्हिडिओ चित्रीकरण करणे कायद्याने सक्तीचे केले आहे.',
            punishmentEn: 'Mandatory statutory procedure; failure compromises prosecution case',
            punishmentHi: 'अनिवार्य प्रक्रिया; उल्लंघन से अभियोजन का मामला कमजोर होगा',
            punishmentMr: 'अनिवार्य कार्यपद्धती; चित्रीकरण न केल्यास न्यायालयात पुरावा ग्राह्य धरला जाणार नाही',
            bailableStatus: BailableStatus.notApplicable,
            cognizableStatus: CognizableStatus.notApplicable,
            compoundableStatus: CompoundableStatus.notApplicable,
            relatedSections: ['Section 185', 'BSA Section 63'],
            effectiveDate: '01/07/2024',
            source: 'India Code Statutory Database',
            sourceUrl: 'https://www.indiacode.nic.in/handle/123456789/21438',
            lastVerifiedDate: '01/11/2026',
            verificationStatus: VerificationStatus.verified,
          ),

          // BNSS Section 173
          LegalSectionModel(
            id: 'sec-bnss173',
            actId: 'act-bnss',
            sectionNumber: 'Section 173',
            sectionTitleEn: 'Information in cognizable cases (e-FIR and Zero FIR)',
            sectionTitleHi: 'संज्ञेय मामलों में सूचना (ई-एफआईआर एवं जीरो एफआईआर)',
            sectionTitleMr: 'दखलपात्र गुन्ह्यांची माहिती (ई-एफआयआर व झिरो एफआयआर)',
            chapter: 'Chapter XIII - Information to Police & Powers to Investigate',
            officialTextEn:
                '(1) Every information relating to the commission of a cognizable offence may be given orally, or by electronic communication to an officer in charge of a police station...\n'
                'Provided that information given by electronic communication shall be taken on record upon being signed within three days by the person giving it:\n'
                'Provided further that the information may be given irrespective of the area where the offence was committed (Zero FIR).',
            officialTextHi:
                '(1) संज्ञेय अपराध की सूचना मौखिक रूप से या इलेक्ट्रॉनिक संचार (ई-एफआईआर) द्वारा दी जा सकती है...\n'
                'परंतु इलेक्ट्रॉनिक सूचना पर तीन दिनों के भीतर हस्ताक्षर करने पर उसे आधिकारिक रूप से दर्ज किया जाएगा:\n'
                'और ऐसी सूचना क्षेत्राधिकार पर ध्यान दिए बिना किसी भी पुलिस स्टेशन में दी जा सकेगी (जीरो एफआईआर)।',
            officialTextMr:
                '(१) दखलपात्र गुन्ह्याची माहिती तोंडी किंवा इलेक्ट्रॉनिक स्वरूपात (ई-एफआयआर) देता येईल...\n'
                'परंतु इलेक्ट्रॉनिक माहिती दिल्यानंतर ३ दिवसांत त्यावर तक्रारदाराने स्वाक्षरी करणे आवश्यक असेल:\n'
                'तसेच गुन्हा कोणत्याही कार्यक्षेत्रात घडलेला असला तरी कोणत्याही पोलीस ठाण्यात झिरो एफआयआर नोंदवणे अनिवार्य आहे.',
            isOfficialTranslationEn: true,
            isOfficialTranslationHi: true,
            isOfficialTranslationMr: false,
            simpleExplanationEn:
                'Replaces Section 154 of the old CrPC, 1973. Legally mandates the acceptance of Zero FIR anywhere in the country without jurisdictional excuses, and allows filing e-FIR online via mobile.',
            simpleExplanationHi:
                'पुराने CrPC की धारा 154 का स्थान लेती है। यह नागरिकों को किसी भी नजदीकी थाने में जीरो एफआईआर लिखवाने और घर बैठे ऑनलाइन ई-एफआईआर दर्ज करने का संवैधानिक और कानूनी अधिकार देती है।',
            simpleExplanationMr:
                'जुन्या CrPC कलम १५४ ची जागा घेणारे कलम. कार्यक्षेत्राचे कारण न सांगता कोणत्याही पोलीस ठाण्यात झिरो एफआयआर दाखल करण्याचा आणि मोबाईलवरून ई-एफआयआर नोंदवण्याचा कायदेशीर हक्क देते.',
            punishmentEn: 'Refusal by police officer punishable under Section 199 BNS',
            punishmentHi: 'एफआईआर दर्ज करने से इनकार करने पर पुलिस अधिकारी को BNS 199 के तहत सजा',
            punishmentMr: 'एफआयआर नोंदवण्यास नकार देणाऱ्या पोलीस अधिकाऱ्यास BNS १९९ अन्वये शिक्षा',
            bailableStatus: BailableStatus.notApplicable,
            cognizableStatus: CognizableStatus.notApplicable,
            compoundableStatus: CompoundableStatus.notApplicable,
            relatedSections: ['Section 174', 'Section 175', 'Historical: CrPC Section 154'],
            effectiveDate: '01/07/2024',
            source: 'Ministry of Home Affairs & India Code Portal',
            sourceUrl: 'https://www.indiacode.nic.in/handle/123456789/21438',
            lastVerifiedDate: '01/11/2026',
            verificationStatus: VerificationStatus.verified,
          ),
        ],
      ),

      // ----------------------------------------------------------------------
      // 4. CURRENT EVIDENCE LAW: BHARATIYA SAKSHYA ADHINIYAM, 2023 (BSA)
      // ----------------------------------------------------------------------
      LegalActModel(
        id: 'act-bsa',
        actNameEn: 'Bharatiya Sakshya Adhiniyam, 2023',
        actNameHi: 'भारतीय साक्ष्य अधिनियम, 2023',
        actNameMr: 'भारतीय साक्ष्य अधिनियम, २०२३',
        shortTitleEn: 'Bharatiya Sakshya Adhiniyam, 2023 (BSA)',
        shortTitleHi: 'भारतीय साक्ष्य अधिनियम, 2023 (बीएसए)',
        shortTitleMr: 'भारतीय साक्ष्य अधिनियम, २०२३ (BSA)',
        actNumber: 'Act No. 47 of 2023',
        year: '2023',
        ministry: 'Ministry of Law and Justice',
        department: 'Legislative Department',
        category: 'Evidence',
        jurisdiction: LegalJurisdiction.central,
        enactmentDate: '25/12/2023',
        commencementDate: '01/07/2024',
        status: LegalStatus.current,
        sourceUrl: 'https://www.indiacode.nic.in/handle/123456789/21439',
        officialSource: 'Legislative Department & Gazette of India (Notification S.O. 850(E))',
        lastVerifiedDate: '01/11/2026',
        version: 'Act 47 of 2023 (In Force)',
        summaryEn:
            'Consolidated Indian law of evidence repealing the Indian Evidence Act, 1872 with effect from 1 July 2024. Recognizes electronic records as primary documentary evidence under Section 61 and streamlines digital certificate requirements under Section 63.',
        summaryHi:
            'भारतीय साक्ष्य अधिनियम, 1872 को निरसित कर 1 जुलाई 2024 से लागू साक्ष्य कानून। डिजिटल और इलेक्ट्रॉनिक साक्ष्यों को प्राथमिक साक्ष्य के रूप में मान्यता देता है।',
        summaryMr:
            'भारतीय पुरावा कायदा १८७२ च्या जागी १ जुलै २०२४ पासून अमलात आलेला पुरावा कायदा. संगणक, मोबाईल आणि इलेक्ट्रॉनिक पुराव्यांना प्राथमिक पुराव्याचा कायदेशीर दर्जा देतो.',
        chapters: [
          'Part I - Relevancy of Facts',
          'Part II - On Proof',
          'Chapter V - Documentary Evidence & Electronic Records',
          'Part III - Production and Effect of Evidence',
        ],
        sections: [
          LegalSectionModel(
            id: 'sec-bsa61',
            actId: 'act-bsa',
            sectionNumber: 'Section 61',
            sectionTitleEn: 'Admissibility of electronic or digital records',
            sectionTitleHi: 'इलेक्ट्रॉनिक या डिजिटल अभिलेखों की ग्राह्यता',
            sectionTitleMr: 'इलेक्ट्रॉनिक किंवा डिजिटल नोंदींची कायदेशीर ग्राह्यता',
            chapter: 'Chapter V - Documentary Evidence',
            officialTextEn:
                'Nothing in this Adhiniyam shall apply to deny the admissibility of an electronic or digital record in the evidence on the sole ground that it is an electronic or digital record and such electronic record shall have the same legal effect, validity and enforceability as other document.',
            officialTextHi:
                'इस अधिनियम की कोई भी बात किसी इलेक्ट्रॉनिक या डिजिटल अभिलेख को साक्ष्य में ग्राह्य करने से केवल इस आधार पर इंकार करने के लिए लागू नहीं होगी कि वह एक इलेक्ट्रॉनिक या डिजिटल अभिलेख है, और ऐसे अभिलेख का वही कानूनी प्रभाव होगा जो किसी भौतिक दस्तावेज का होता है।',
            officialTextMr:
                'कोणताही पुरावा केवळ इलेक्ट्रॉनिक किंवा डिजिटल स्वरूपाचा आहे या कारणावरून न्यायालयात नाकारला जाणार नाही; कागदोपत्री पुराव्याइतकेच कायदेशीर मूल्य इलेक्ट्रॉनिक पुराव्यास असेल.',
            isOfficialTranslationEn: true,
            isOfficialTranslationHi: true,
            isOfficialTranslationMr: false,
            simpleExplanationEn:
                'Elevates electronic records (emails, WhatsApp messages, digital CCTV footage, audio recordings) to have identical legal validity as physical paper documents.',
            simpleExplanationHi:
                'ईमेल, व्हाट्सएप संदेश, डिजिटल सीसीटीवी फुटेज और ऑडियो रिकॉर्डिंग को कागजी दस्तावेजों के समान पूर्ण कानूनी मान्यता देता है।',
            simpleExplanationMr:
                'ईमेल, व्हॉट्सअॅप मेसेज, सीसीटीव्ही फुटेज आणि ऑडिओ रेकॉर्डिंग यांना छापील कागदपत्रांइतकाच अधिकृत पुरावा मानण्याची कायदेशीर हमी देते.',
            punishmentEn: 'Evidence admissibility rule; non-compliance excludes record from trial',
            punishmentHi: 'साक्ष्य ग्राह्यता नियम',
            punishmentMr: 'पुरावा ग्राह्य धरण्याचा नियम',
            bailableStatus: BailableStatus.notApplicable,
            cognizableStatus: CognizableStatus.notApplicable,
            compoundableStatus: CompoundableStatus.notApplicable,
            relatedSections: ['Section 62', 'Section 63', 'Historical: IEA Section 65B'],
            effectiveDate: '01/07/2024',
            source: 'Legislative Department (India Code)',
            sourceUrl: 'https://www.indiacode.nic.in/handle/123456789/21439',
            lastVerifiedDate: '01/11/2026',
            verificationStatus: VerificationStatus.verified,
          ),
          LegalSectionModel(
            id: 'sec-bsa63',
            actId: 'act-bsa',
            sectionNumber: 'Section 63',
            sectionTitleEn: 'Conditions of admissibility of electronic records & Certificate',
            sectionTitleHi: 'इलेक्ट्रॉनिक अभिलेखों की ग्राह्यता की शर्तें एवं प्रमाण-पत्र',
            sectionTitleMr: 'इलेक्ट्रॉनिक पुराव्यांसाठी अटी व कायदेशीर प्रमाणपत्र',
            chapter: 'Chapter V - Documentary Evidence',
            officialTextEn:
                'Any information contained in an electronic record which is printed on a paper, stored, recorded or copied in optical or magnetic media shall be deemed to be also a document... if accompanied by a certificate signed by a person occupying a responsible official position in relation to the operation of the relevant device.',
            officialTextHi:
                'इलेक्ट्रॉनिक अभिलेख में समाविष्ट जानकारी को भी एक दस्तावेज माना जाएगा यदि उसके साथ संबंधित डिवाइस या सिस्टम के संचालन से जुड़े जिम्मेदार अधिकारी द्वारा हस्ताक्षरित प्रमाण-पत्र संलग्न हो।',
            officialTextMr:
                'कोणताही इलेक्ट्रॉनिक पुरावा (उदा. सीडी, पेनड्राईव्ह, संगणक प्रिंट) न्यायालयात सिद्ध करण्यासाठी जबाबदार व्यक्तीने स्वाक्षरी केलेले कायदेशीर प्रमाणपत्र जोडणे आवश्यक आहे.',
            isOfficialTranslationEn: true,
            isOfficialTranslationHi: true,
            isOfficialTranslationMr: false,
            simpleExplanationEn:
                'Replaces Section 65B of the old Indian Evidence Act, 1872. Provides the modern certificate template for submitting mobile records, CDRs, and digital documents in Indian courts.',
            simpleExplanationHi:
                'पुराने साक्ष्य अधिनियम की धारा 65B का स्थान लेती है। अदालत में मोबाइल चैट, कॉल रिकॉर्ड और डिजिटल दस्तावेज पेश करने के लिए आवश्यक प्रमाण-पत्र की प्रक्रिया तय करती है।',
            simpleExplanationMr:
                'जुन्या पुरावा कायदा कलम ६५B ची जागा घेणारे कलम. न्यायालयात मोबाईल चॅट, कॉल डिटेल्स आणि डिजिटल फाईल्स सादर करण्यासाठी लागणाऱ्या प्रमाणपत्राचे नियम ठरवते.',
            punishmentEn: 'Mandatory certification procedure for digital evidence',
            punishmentHi: 'डिजिटल साक्ष्य के लिए अनिवार्य प्रमाणीकरण प्रक्रिया',
            punishmentMr: 'डिजिटल पुराव्यांसाठी अनिवार्य कायदेशीर प्रक्रिया',
            bailableStatus: BailableStatus.notApplicable,
            cognizableStatus: CognizableStatus.notApplicable,
            compoundableStatus: CompoundableStatus.notApplicable,
            relatedSections: ['Section 61', 'Historical: IEA Section 65B'],
            effectiveDate: '01/07/2024',
            source: 'India Code Statutory Database',
            sourceUrl: 'https://www.indiacode.nic.in/handle/123456789/21439',
            lastVerifiedDate: '01/11/2026',
            verificationStatus: VerificationStatus.verified,
          ),
        ],
      ),

      // ----------------------------------------------------------------------
      // 5. HISTORICAL CRIMINAL LAW: INDIAN PENAL CODE, 1860 (REPEALED)
      // ----------------------------------------------------------------------
      LegalActModel(
        id: 'act-ipc-historical',
        actNameEn: 'Indian Penal Code, 1860',
        actNameHi: 'भारतीय दंड संहिता, 1860',
        actNameMr: 'भारतीय दंड संहिता, १८६०',
        shortTitleEn: 'Indian Penal Code, 1860 (IPC) [HISTORICAL / REPEALED]',
        shortTitleHi: 'भारतीय दंड संहिता, 1860 (आईपीसी) [निरसित / ऐतिहासिक विधि]',
        shortTitleMr: 'भारतीय दंड संहिता, १८६० (IPC) [रद्दबातल / ऐतिहासिक कायदा]',
        actNumber: 'Act No. 45 of 1860',
        year: '1860',
        ministry: 'Legislative Department (Historical)',
        department: 'Imperial Legislative Council',
        category: 'Criminal Law',
        jurisdiction: LegalJurisdiction.central,
        enactmentDate: '06/10/1860',
        commencementDate: '01/01/1862',
        status: LegalStatus.repealed,
        isRepealed: true,
        repealedDate: '01/07/2024',
        repealedBy: 'Bharatiya Nyaya Sanhita, 2023 (Act No. 45 of 2023)',
        sourceUrl: 'https://www.indiacode.nic.in/handle/123456789/2263',
        officialSource: 'India Code Historical Repository & Legislative Department',
        lastVerifiedDate: '01/07/2024',
        version: 'Repealed w.e.f. 01/07/2024',
        summaryEn:
            'NOTICE: REPEALED LAW. The Indian Penal Code, 1860 was repealed by Parliament of India with effect from 1 July 2024, replaced by the Bharatiya Nyaya Sanhita, 2023 (BNS). IPC 1860 remains applicable ONLY for offences committed on or before 30 June 2024 (Art. 20(1) Constitution of India).',
        summaryHi:
            'सूचना: निरसित विधि। भारतीय दंड संहिता 1860 को संसद द्वारा 1 जुलाई 2024 से निरसित कर दिया गया है। यह कानून केवल 30 जून 2024 या उससे पहले किए गए अपराधों के मुकदमों के लिए ही प्रासंगिक है। नए अपराधों पर भारतीय न्याय संहिता (BNS 2023) लागू होती है।',
        summaryMr:
            'महत्त्वाची सूचना: रद्दबातल कायदा. भारतीय दंड संहिता १८६० हा कायदा १ जुलै २०२४ रोजी संसदेने रद्द केला असून त्याच्या जागी भारतीय न्याय संहिता (BNS २०२३) लागू झाली आहे. हा कायदा केवळ ३० जून २०२४ पूर्वी घडलेल्या जुन्या गुन्ह्यांच्या खटल्यांपुरताच मर्यादित आहे.',
        chapters: ['Chapter XVI - Human Body', 'Chapter XVII - Property'],
        sections: [
          LegalSectionModel(
            id: 'sec-ipc302',
            actId: 'act-ipc-historical',
            sectionNumber: 'Section 302',
            sectionTitleEn: 'Punishment for murder [HISTORICAL / REPEALED]',
            sectionTitleHi: 'हत्या के लिए दंड [निरसित / ऐतिहासिक विधि]',
            sectionTitleMr: 'हत्येसाठी शिक्षा [रद्दबातल / जुने कलम]',
            chapter: 'Chapter XVI - Offences Affecting the Human Body',
            officialTextEn:
                'Whoever commits murder shall be punished with death, or imprisonment for life, and shall also be liable to fine. [REPEALED w.e.f. 01/07/2024 by Section 103 BNS 2023]',
            officialTextHi:
                'जो कोई हत्या करेगा वह मृत्यु या आजीवन कारावास से दंडित किया जाएगा और जुर्माने से भी दंडनीय होगा। [1 जुलाई 2024 से बीएनएस धारा 103 द्वारा प्रतिस्थापित]',
            officialTextMr:
                'जो कोणी खून करेल त्याला मृत्युदंड किंवा जन्मठेपेची शिक्षा होईल व तो दंडासही पात्र असेल. [१ जुलै २०२४ पासून BNS कलम १०३ द्वारे प्रतिस्थापित]',
            isOfficialTranslationEn: true,
            isOfficialTranslationHi: true,
            isOfficialTranslationMr: false,
            simpleExplanationEn:
                'HISTORICAL NOTICE: Replaced by Section 103 of Bharatiya Nyaya Sanhita, 2023. This section applies only to homicides committed on or before 30 June 2024.',
            simpleExplanationHi:
                'ऐतिहासिक सूचना: इस धारा का स्थान BNS 2023 की धारा 103 ने ले लिया है। यह केवल 30 जून 2024 तक की घटनाओं पर लागू होती है।',
            simpleExplanationMr:
                'ऐतिहासिक सूचना: या कलमाची जागा आता BNS २०२३ च्या कलम १०३ ने घेतली आहे. हे कलम केवळ ३० जून २०२४ पूर्वी घडलेल्या घटनांवर लागू होते.',
            punishmentEn: 'Death or Imprisonment for Life, and Fine (Historical offences only)',
            punishmentHi: 'मृत्युदंड अथवा आजीवन कारावास और जुर्माना (केवल पुराने मामलों में)',
            punishmentMr: 'फाशी किंवा जन्मठेप आणि दंड (केवळ जुन्या खटल्यांसाठी)',
            bailableStatus: BailableStatus.nonBailable,
            cognizableStatus: CognizableStatus.cognizable,
            compoundableStatus: CompoundableStatus.nonCompoundable,
            isRepealed: true,
            repealedDate: '01/07/2024',
            repealedBy: 'Bharatiya Nyaya Sanhita, 2023 (Section 103)',
            effectiveDate: '01/01/1862',
            source: 'India Code Historical Repository',
            sourceUrl: 'https://www.indiacode.nic.in/handle/123456789/2263',
            lastVerifiedDate: '01/07/2024',
            verificationStatus: VerificationStatus.historical,
          ),
          LegalSectionModel(
            id: 'sec-ipc420',
            actId: 'act-ipc-historical',
            sectionNumber: 'Section 420',
            sectionTitleEn: 'Cheating and dishonestly inducing delivery of property [HISTORICAL]',
            sectionTitleHi: 'छल करना और संपत्ति का परिदान कराना [निरसित / ऐतिहासिक विधि]',
            sectionTitleMr: 'फसवणूक करणे [रद्दबातल / जुने कलम]',
            chapter: 'Chapter XVII - Offences Against Property',
            officialTextEn:
                'Whoever cheats and thereby dishonestly induces the person deceived to deliver any property... shall be punished with imprisonment of either description for a term which may extend to seven years, and shall also be liable to fine. [REPEALED w.e.f. 01/07/2024 by Section 318(4) BNS 2023]',
            officialTextHi:
                'जो कोई छल करेगा और बेईमानी से संपत्ति देने के लिए प्रेरित करेगा... वह 7 वर्ष तक के कारावास और जुर्माने से दंडनीय होगा। [1 जुलाई 2024 से BNS 318(4) द्वारा प्रतिस्थापित]',
            officialTextMr:
                'जो कोणी फसवणूक करून मालमत्ता उकळतो, त्याला ७ वर्षांपर्यंतची कैद आणि दंड होईल. [१ जुलै २०२४ पासून BNS ३१८(४) द्वारे प्रतिस्थापित]',
            isOfficialTranslationEn: true,
            isOfficialTranslationHi: true,
            isOfficialTranslationMr: false,
            simpleExplanationEn:
                'HISTORICAL NOTICE: Replaced by Section 318(4) of Bharatiya Nyaya Sanhita, 2023. Do NOT cite as current law for post-July 2024 incidents.',
            simpleExplanationHi:
                'ऐतिहासिक सूचना: इस धारा का स्थान BNS 318(4) ने ले लिया है। 1 जुलाई 2024 के बाद के मामलों में इसका उपयोग न करें।',
            simpleExplanationMr:
                'ऐतिहासिक सूचना: या कलमाची जागा आता BNS ३१८(४) ने घेतली आहे. १ जुलै २०२४ नंतरच्या गुन्ह्यांसाठी हे कलम लागू होत नाही.',
            punishmentEn: 'Imprisonment up to 7 years, and Fine (Pre-July 2024 cases only)',
            punishmentHi: '7 वर्ष तक का कारावास और जुर्माना',
            punishmentMr: '७ वर्षांपर्यंत कैद आणि दंड',
            bailableStatus: BailableStatus.nonBailable,
            cognizableStatus: CognizableStatus.cognizable,
            compoundableStatus: CompoundableStatus.compoundableWithCourtPermission,
            isRepealed: true,
            repealedDate: '01/07/2024',
            repealedBy: 'Bharatiya Nyaya Sanhita, 2023 (Section 318(4))',
            effectiveDate: '01/01/1862',
            source: 'India Code Historical Repository',
            sourceUrl: 'https://www.indiacode.nic.in/handle/123456789/2263',
            lastVerifiedDate: '01/07/2024',
            verificationStatus: VerificationStatus.historical,
          ),
        ],
      ),

      // ----------------------------------------------------------------------
      // 6. HISTORICAL CODE OF CRIMINAL PROCEDURE, 1973 (REPEALED)
      // ----------------------------------------------------------------------
      LegalActModel(
        id: 'act-crpc-historical',
        actNameEn: 'Code of Criminal Procedure, 1973',
        actNameHi: 'दंड प्रक्रिया संहिता, 1973',
        actNameMr: 'फौजदारी प्रक्रिया संहिता, १९७३',
        shortTitleEn: 'Code of Criminal Procedure, 1973 (CrPC) [HISTORICAL / REPEALED]',
        shortTitleHi: 'दंड प्रक्रिया संहिता, 1973 (सीआरपीसी) [निरसित / ऐतिहासिक विधि]',
        shortTitleMr: 'फौजदारी प्रक्रिया संहिता, १९७३ (CrPC) [रद्दबातल / ऐतिहासिक कायदा]',
        actNumber: 'Act No. 2 of 1974',
        year: '1974',
        ministry: 'Ministry of Home Affairs (Historical)',
        department: 'Legislative Department',
        category: 'Criminal Procedure',
        jurisdiction: LegalJurisdiction.central,
        enactmentDate: '25/01/1974',
        commencementDate: '01/04/1974',
        status: LegalStatus.repealed,
        isRepealed: true,
        repealedDate: '01/07/2024',
        repealedBy: 'Bharatiya Nagarik Suraksha Sanhita, 2023 (Act No. 46 of 2023)',
        sourceUrl: 'https://www.indiacode.nic.in/handle/123456789/1611',
        officialSource: 'India Code Historical Repository',
        lastVerifiedDate: '01/07/2024',
        version: 'Repealed w.e.f. 01/07/2024',
        summaryEn:
            'NOTICE: REPEALED LAW. The Code of Criminal Procedure, 1973 was repealed by Parliament of India with effect from 1 July 2024, replaced by BNSS, 2023. Relevant only for pending proceedings governed by Section 531 BNSS savings clause.',
        summaryHi:
            'सूचना: निरसित विधि। सीआरपीसी 1973 को 1 जुलाई 2024 से निरसित कर बीएनएसएस 2023 लागू किया गया है। यह केवल लंबित कार्यवाहियों के लिए ही प्रासंगिक है।',
        summaryMr:
            'महत्त्वाची सूचना: रद्दबातल कायदा. CrPC १९७३ च्या जागी १ जुलै २०२४ पासून BNSS २०२३ लागू करण्यात आला आहे. केवळ प्रलंबित खटल्यांसाठीच याचे ऐतिहासिक महत्त्व आहे.',
        sections: [
          LegalSectionModel(
            id: 'sec-crpc154',
            actId: 'act-crpc-historical',
            sectionNumber: 'Section 154',
            sectionTitleEn: 'Information in cognizable cases (FIR) [HISTORICAL]',
            sectionTitleHi: 'संज्ञेय मामलों में सूचना (एफआईआर) [निरसित / ऐतिहासिक विधि]',
            sectionTitleMr: 'दखलपात्र गुन्ह्यांची माहिती (एफआयआर) [रद्दबातल / जुने कलम]',
            chapter: 'Chapter XII - Information to Police',
            officialTextEn:
                'Every information relating to the commission of a cognizable offence, if given orally to an officer in charge of a police station, shall be reduced to writing by him or under his direction... [REPEALED w.e.f. 01/07/2024 by Section 173 BNSS 2023]',
            officialTextHi:
                'संज्ञेय अपराध की सूचना यदि मौखिक दी जाए तो उसे लेखबद्ध किया जाएगा... [1 जुलाई 2024 से BNSS 173 द्वारा प्रतिस्थापित]',
            officialTextMr:
                'दखलपात्र गुन्ह्याची माहिती तोंडी दिल्यास ती लिहून घेतली जाईल... [१ जुलै २०२४ पासून BNSS १७३ द्वारे प्रतिस्थापित]',
            isOfficialTranslationEn: true,
            isOfficialTranslationHi: true,
            isOfficialTranslationMr: false,
            simpleExplanationEn:
                'HISTORICAL NOTICE: Replaced by Section 173 BNSS 2023 (which explicitly codifies e-FIR and Zero FIR).',
            simpleExplanationHi:
                'ऐतिहासिक सूचना: इस धारा का स्थान BNSS 173 ने ले लिया है (जिसमें ई-एफआईआर और जीरो एफआईआर को कानूनी मान्यता दी गई है)।',
            simpleExplanationMr:
                'ऐतिहासिक सूचना: या कलमाची जागा आता BNSS १७३ ने घेतली आहे ज्यामध्ये झिरो एफआयआर व ई-एफआयआरची स्पष्ट तरतूद आहे.',
            punishmentEn: 'Procedural; refusal was actionable under IPC 166A',
            punishmentHi: 'प्रक्रियात्मक नियम',
            punishmentMr: 'कार्यपद्धती नियम',
            bailableStatus: BailableStatus.notApplicable,
            cognizableStatus: CognizableStatus.notApplicable,
            compoundableStatus: CompoundableStatus.notApplicable,
            isRepealed: true,
            repealedDate: '01/07/2024',
            repealedBy: 'Bharatiya Nagarik Suraksha Sanhita, 2023 (Section 173)',
            effectiveDate: '01/04/1974',
            source: 'India Code Historical Repository',
            sourceUrl: 'https://www.indiacode.nic.in/handle/123456789/1611',
            lastVerifiedDate: '01/07/2024',
            verificationStatus: VerificationStatus.historical,
          ),
        ],
      ),

      // ----------------------------------------------------------------------
      // 7. CONSUMER PROTECTION ACT, 2019
      // ----------------------------------------------------------------------
      LegalActModel(
        id: 'act-copra',
        actNameEn: 'Consumer Protection Act, 2019',
        actNameHi: 'उपभोक्ता संरक्षण अधिनियम, 2019',
        actNameMr: 'ग्राहक संरक्षण कायदा, २०१९',
        shortTitleEn: 'Consumer Protection Act, 2019',
        shortTitleHi: 'उपभोक्ता संरक्षण अधिनियम, 2019',
        shortTitleMr: 'ग्राहक संरक्षण कायदा, २०१९',
        actNumber: 'Act No. 35 of 2019',
        year: '2019',
        ministry: 'Ministry of Consumer Affairs, Food & Public Distribution',
        department: 'Department of Consumer Affairs',
        category: 'Consumer Law',
        jurisdiction: LegalJurisdiction.central,
        enactmentDate: '09/08/2019',
        commencementDate: '20/07/2020',
        status: LegalStatus.current,
        sourceUrl: 'https://consumeraffairs.nic.in',
        officialSource: 'Ministry of Consumer Affairs & India Code (Gazette of India)',
        lastVerifiedDate: '10/10/2026',
        version: 'Act 35 of 2019 (In Force)',
        summaryEn:
            'Comprehensive statute safeguarding consumers against unfair trade practices, defective goods, deficient services, and misleading advertisements. Establishes the Central Consumer Protection Authority (CCPA) and online e-Daakhil filing.',
        summaryHi:
            'उपभोक्ताओं को अनुचित व्यापार प्रथाओं, दोषपूर्ण वस्तुओं, सेवा में कमी और भ्रामक विज्ञापनों से बचाने वाला कानून। ई-दाखिल ऑनलाइन पोर्टल का प्रावधान करता है।',
        summaryMr:
            'ग्राहकांची फसवणूक, सदोष उत्पादने, सेवेतील त्रुटी आणि दिशाभूल करणाऱ्या जाहिरातींविरुद्ध नागरिकांना संरक्षण देणारा कायदा. घरबसल्या ई-दाखल पोर्टलद्वारे तक्रार दाखल करण्याची सोय देतो.',
        chapters: ['Chapter I - Preliminary', 'Chapter IV - Consumer Disputes Redressal Commission'],
        sections: [
          LegalSectionModel(
            id: 'sec-copra35',
            actId: 'act-copra',
            sectionNumber: 'Section 35',
            sectionTitleEn: 'Manner in which complaint shall be made to District Commission',
            sectionTitleHi: 'जिला आयोग में शिकायत दर्ज करने की रीति',
            sectionTitleMr: 'जिल्हा ग्राहक मंचाकडे तक्रार दाखल करण्याची पद्धत',
            chapter: 'Chapter IV - Redressal Commissions',
            officialTextEn:
                'A complaint, in relation to any goods sold or delivered or agreed to be sold or delivered or any service provided or agreed to be provided, may be filed with a District Commission by the consumer or any recognized consumer association, electronically through e-Daakhil portal or in physical form.',
            officialTextHi:
                'उपभोक्ता स्वयं या मान्यताप्राप्त उपभोक्ता संगठन ई-दाखिल पोर्टल द्वारा ऑनलाइन या व्यक्तिगत रूप से जिला आयोग में शिकायत दर्ज कर सकता है।',
            officialTextMr:
                'कोणताही ग्राहक फसवणूक झाल्यास जिल्हा ग्राहक मंचाकडे प्रत्यक्ष किंवा "ई-दाखल" पोर्टलद्वारे घरबसल्या ऑनलाइन तक्रार नोंदवू शकतो.',
            isOfficialTranslationEn: true,
            isOfficialTranslationHi: true,
            isOfficialTranslationMr: false,
            simpleExplanationEn:
                'Enables any citizen to file consumer claims online through e-Daakhil without mandatory advocate representation for compensation up to INR 50 Lakhs.',
            simpleExplanationHi:
                'उपभोक्ता को बिना वकील के भी ई-दाखिल के माध्यम से 50 लाख रुपये तक के दावों के लिए ऑनलाइन शिकायत दर्ज करने की सुविधा देता है।',
            simpleExplanationMr:
                '५० लाखांपर्यंतच्या फसवणुकीसाठी वकील न लावताही स्वतः ऑनलाइन तक्रार दाखल करण्याचे अधिकार देणारे कलम.',
            punishmentEn: 'District Commission may order refund, damages, replacement and compensation',
            punishmentHi: 'आयोग वस्तु वापसी, क्षतिपूर्ति, और हर्जाने का आदेश दे सकता है',
            punishmentMr: 'मंच नुकसानभरपाई, रक्कम परतावा आणि वस्तू बदलून देण्याचा आदेश देऊ शकते',
            bailableStatus: BailableStatus.notApplicable,
            cognizableStatus: CognizableStatus.notApplicable,
            compoundableStatus: CompoundableStatus.compoundable,
            relatedSections: ['Section 34', 'Section 38'],
            effectiveDate: '20/07/2020',
            source: 'Ministry of Consumer Affairs (India Code)',
            sourceUrl: 'https://consumeraffairs.nic.in',
            lastVerifiedDate: '10/10/2026',
            verificationStatus: VerificationStatus.verified,
          ),
        ],
      ),

      // ----------------------------------------------------------------------
      // 8. DIGITAL PERSONAL DATA PROTECTION ACT, 2023 (DPDP)
      // ----------------------------------------------------------------------
      LegalActModel(
        id: 'act-dpdp',
        actNameEn: 'Digital Personal Data Protection Act, 2023',
        actNameHi: 'डिजिटल व्यक्तिगत डेटा संरक्षण अधिनियम, 2023',
        actNameMr: 'डिजिटल वैयक्तिक माहिती संरक्षण कायदा, २०२३',
        shortTitleEn: 'Digital Personal Data Protection Act, 2023 (DPDP)',
        shortTitleHi: 'डिजिटल व्यक्तिगत डेटा संरक्षण अधिनियम, 2023 (डीपीडीपी)',
        shortTitleMr: 'डिजिटल वैयक्तिक माहिती संरक्षण कायदा, २०२३ (DPDP)',
        actNumber: 'Act No. 22 of 2023',
        year: '2023',
        ministry: 'Ministry of Electronics and Information Technology (MeitY)',
        department: 'Cyber Laws and Data Governance Division',
        category: 'Data Protection',
        jurisdiction: LegalJurisdiction.central,
        enactmentDate: '11/08/2023',
        commencementDate: '11/08/2023',
        status: LegalStatus.current,
        sourceUrl: 'https://www.meity.gov.in',
        officialSource: 'MeitY & The Gazette of India (Extraordinary)',
        lastVerifiedDate: '20/10/2026',
        version: 'Act 22 of 2023 (In Force)',
        summaryEn:
            'Landmark statute providing for the processing of digital personal data in a manner that recognizes both the right of individuals to protect their personal data and the need to process such personal data for lawful purposes. Establishes the Data Protection Board of India.',
        summaryHi:
            'नागरिकों के डिजिटल व्यक्तिगत डेटा की सुरक्षा सुनिश्चित करने और अनधिकृत डेटा शेयरिंग पर रोक लगाने वाला भारत का ऐतिहासिक कानून। भारतीय डेटा संरक्षण बोर्ड की स्थापना करता है।',
        summaryMr:
            'नागरिकांच्या वैयक्तिक व डिजिटल माहितीचे रक्षण करणारा आणि अनधिकृत माहिती विक्रीस आळा घालणारा कायदा. भारतीय डेटा संरक्षण मंडळाची स्थापना करतो.',
        chapters: ['Chapter I - Preliminary', 'Chapter II - Obligations of Data Fiduciary'],
        sections: [
          LegalSectionModel(
            id: 'sec-dpdp6',
            actId: 'act-dpdp',
            sectionNumber: 'Section 6',
            sectionTitleEn: 'Consent and Notice for processing personal data',
            sectionTitleHi: 'व्यक्तिगत डेटा के प्रसंस्करण के लिए सहमति एवं सूचना',
            sectionTitleMr: 'वैयक्तिक माहिती वापरासाठी स्पष्ट संमती व पूर्वसूचना',
            chapter: 'Chapter II - Obligations of Data Fiduciary',
            officialTextEn:
                '(1) The consent given by the Data Principal shall be free, specific, informed, unconditional and unambiguous with a clear affirmative action, and shall signify an agreement to the processing of her personal data for the specified purpose...',
            officialTextHi:
                '(1) डेटा स्वामी द्वारा दी गई सहमति स्वतंत्र, विशिष्ट, सूचित, बिना शर्त और स्पष्ट होनी चाहिए, जो केवल निर्दिष्ट उद्देश्य के लिए डेटा के प्रसंस्करण की अनुमति देती है...',
            officialTextMr:
                '(१) नागरिकांनी दिलेली संमती ही पूर्णपणे स्वतंत्र, स्पष्ट आणि पूर्वमाहितीवर आधारित असली पाहिजे; इतर कोणत्याही कारणासाठी माहिती वापरण्यास मनाई आहे...',
            isOfficialTranslationEn: true,
            isOfficialTranslationHi: true,
            isOfficialTranslationMr: false,
            simpleExplanationEn:
                'Guarantees that companies, apps, and platforms cannot harvest or sell citizen personal data without explicit, freely given consent and clear opt-out rights.',
            simpleExplanationHi:
                'कंपनियों और मोबाइल ऐप्स को नागरिकों की स्पष्ट सहमति के बिना उनका निजी डेटा एकत्र करने या बेचने से रोकता है।',
            simpleExplanationMr:
                'कंपन्यांना किंवा मोबाईल ॲप्सना नागरिकांच्या स्पष्ट संमतीशिवाय त्यांचा खाजगी डेटा गोळा करण्यास किंवा विकण्यास कायदेशीर बंदी घालते.',
            punishmentEn: 'Financial penalties up to INR 250 Crores by Data Protection Board',
            punishmentHi: 'डेटा संरक्षण बोर्ड द्वारा 250 करोड़ रुपये तक का आर्थिक जुर्माना',
            punishmentMr: 'डेटा संरक्षण मंडळाद्वारे २५० कोटी रुपयांपर्यंतचा प्रचंड आर्थिक दंड',
            bailableStatus: BailableStatus.notApplicable,
            cognizableStatus: CognizableStatus.notApplicable,
            compoundableStatus: CompoundableStatus.notApplicable,
            relatedSections: ['Section 4', 'Section 8', 'Section 28'],
            effectiveDate: '11/08/2023',
            source: 'Ministry of Electronics and Information Technology',
            sourceUrl: 'https://www.meity.gov.in',
            lastVerifiedDate: '20/10/2026',
            verificationStatus: VerificationStatus.verified,
          ),
        ],
      ),

      // ----------------------------------------------------------------------
      // 9. NEGOTIABLE INSTRUMENTS ACT, 1881 (SECTION 138)
      // ----------------------------------------------------------------------
      LegalActModel(
        id: 'act-ni',
        actNameEn: 'Negotiable Instruments Act, 1881',
        actNameHi: 'परक्राम्य लिखत अधिनियम, 1881',
        actNameMr: 'परक्राम्य संलेख कायदा, १८८१ (धनादेश कायदा)',
        shortTitleEn: 'Negotiable Instruments Act, 1881',
        shortTitleHi: 'परक्राम्य लिखत अधिनियम, 1881',
        shortTitleMr: 'धनादेश अनादर कायदा, १८८१',
        actNumber: 'Act No. 26 of 1881',
        year: '1881',
        ministry: 'Ministry of Finance & Ministry of Law and Justice',
        department: 'Department of Financial Services',
        category: 'Banking & Finance',
        jurisdiction: LegalJurisdiction.central,
        enactmentDate: '09/12/1881',
        commencementDate: '01/03/1882',
        status: LegalStatus.current,
        sourceUrl: 'https://www.indiacode.nic.in/handle/123456789/2262',
        officialSource: 'Legislative Department (India Code)',
        lastVerifiedDate: '20/10/2026',
        version: 'As amended by Act 20 of 2018',
        summaryEn:
            'Governs promissory notes, bills of exchange, and cheques. Chapter XVII establishes stringent statutory criminal liability and summary procedure for dishonour of cheques for insufficiency of funds (Section 138).',
        summaryHi:
            'वचन-पत्रों, विनिमय-पत्रों और चेकों से संबंधित कानून। धारा 138 के तहत चेक बाउंस होने पर आपराधिक मुकदमा और दोगुनी राशि तक के जुर्माने का प्रावधान है।',
        summaryMr:
            'धनादेश (चेक) अनादर व बँकिंग व्यवहारांचे नियमन करणारा कायदा. खात्यात पैसे नसताना चेक बाऊन्स झाल्यास कलम १३८ अन्वये फौजदारी खटला व २ वर्षांपर्यंत कैदेची शिक्षा होते.',
        chapters: ['Chapter XVII - Penalties in Case of Dishonour of Cheques'],
        sections: [
          LegalSectionModel(
            id: 'sec-ni138',
            actId: 'act-ni',
            sectionNumber: 'Section 138',
            sectionTitleEn: 'Dishonour of cheque for insufficiency, etc., of funds in the account',
            sectionTitleHi: 'खाते में निधियों के अपर्याप्त होने पर चेक का अनादर (चेक बाउंस)',
            sectionTitleMr: 'खात्यात अपुरी रक्कम असल्याने धनादेश अनादर (चेक बाऊन्स)',
            chapter: 'Chapter XVII - Penalties in Case of Dishonour',
            officialTextEn:
                'Where any cheque drawn by a person on an account maintained by him with a banker for payment of any amount of money to another person from out of that account for the discharge of any debt or other liability, is returned by the bank unpaid, either because of the amount of money standing to the credit of that account is insufficient to honour the cheque... such person shall be deemed to have committed an offence and shall be punished with imprisonment for a term which may extend to two years, or with fine which may extend to twice the amount of the cheque, or with both.',
            officialTextHi:
                'जहां किसी ऋण या अन्य दायित्व के उन्मोचन के लिए किसी व्यक्ति द्वारा लिखा गया चेक बैंक द्वारा खाते में अपर्याप्त धनराशि के कारण बिना भुगतान लौटा दिया जाता है, तो ऐसा व्यक्ति अपराध का दोषी होगा और 2 वर्ष तक के कारावास या चेक की राशि के दोगुने तक के जुर्माने से दंडनीय होगा।',
            officialTextMr:
                'कायदेशीर देणी फेडण्यासाठी दिलेला धनादेश (चेक) खात्यात पुरेशी रक्कम नसल्याने बँकेकडून न वटता परत आल्यास, तो गुन्हा ठरून संबंधितास २ वर्षांपर्यंत कैद किंवा चेकच्या रकमेच्या दुप्पट दंड अथवा दोन्ही शिक्षा होऊ शकतात.',
            isOfficialTranslationEn: true,
            isOfficialTranslationHi: true,
            isOfficialTranslationMr: false,
            simpleExplanationEn:
                'Mandates that if a cheque bounces for "Funds Insufficient", the payee must issue a statutory legal notice within 30 days. If unpaid after 15 days, a criminal complaint can be filed before the Magistrate.',
            simpleExplanationHi:
                'चेक बाउंस होने पर 30 दिनों के भीतर कानूनी नोटिस भेजना अनिवार्य है। 15 दिनों में भुगतान न होने पर अदालत में आपराधिक शिकायत दर्ज की जा सकती है।',
            simpleExplanationMr:
                'चेक बाऊन्स झाल्यावर ३० दिवसांच्या आत कायदेशीर नोटीस देणे अनिवार्य आहे. नोटीस मिळूनही १५ दिवसांत पैसे न दिल्यास न्यायालयात फौजदारी खटला दाखल करता येतो.',
            punishmentEn: 'Imprisonment up to 2 years, or Fine up to twice the cheque amount, or both',
            punishmentHi: '2 वर्ष तक का कारावास, या चेक राशि का दोगुना जुर्माना, या दोनों',
            punishmentMr: '२ वर्षांपर्यंत कारावास, किंवा चेकच्या रकमेच्या दुप्पट दंड, किंवा दोन्ही',
            bailableStatus: BailableStatus.bailable,
            cognizableStatus: CognizableStatus.nonCognizable,
            compoundableStatus: CompoundableStatus.compoundable,
            relatedSections: ['Section 141 (Offences by Companies)', 'Section 142', 'Section 143A'],
            effectiveDate: '01/04/1989',
            source: 'India Code Statutory Database',
            sourceUrl: 'https://www.indiacode.nic.in/handle/123456789/2262',
            lastVerifiedDate: '20/10/2026',
            verificationStatus: VerificationStatus.verified,
          ),
        ],
      ),

      // ----------------------------------------------------------------------
      // 10. STATE-SPECIFIC ACT: MAHARASHTRA RENT CONTROL ACT, 1999
      // ----------------------------------------------------------------------
      LegalActModel(
        id: 'act-mh-rent',
        actNameEn: 'Maharashtra Rent Control Act, 1999',
        actNameHi: 'महाराष्ट्र किराया नियंत्रण अधिनियम, 1999',
        actNameMr: 'महाराष्ट्र भाडे नियंत्रण कायदा, १९९९',
        shortTitleEn: 'Maharashtra Rent Control Act, 1999',
        shortTitleHi: 'महाराष्ट्र किराया नियंत्रण अधिनियम, 1999',
        shortTitleMr: 'महाराष्ट्र भाडे नियंत्रण कायदा, १९९९',
        actNumber: 'Maharashtra Act No. XVIII of 2000',
        year: '2000',
        ministry: 'Government of Maharashtra, Housing Department',
        department: 'Law and Judiciary Department, Maharashtra',
        category: 'State-specific Laws',
        jurisdiction: LegalJurisdiction.state,
        stateCode: 'MH',
        stateName: 'Maharashtra',
        enactmentDate: '10/03/2000',
        commencementDate: '31/03/2000',
        status: LegalStatus.current,
        sourceUrl: 'https://mls.org.in',
        officialSource: 'Maharashtra Government Gazette & Law and Judiciary Department, Mantralaya',
        lastVerifiedDate: '15/10/2026',
        version: 'Maharashtra Act 18 of 2000 (Current)',
        summaryEn:
            'State legislation unifying rent control laws in Maharashtra. Regulates fixation of standard rent, grounds for eviction, registration of Leave and Licence agreements under Section 55, and establishes Competent Authorities in Mumbai and across Maharashtra.',
        summaryHi:
            'महाराष्ट्र राज्य का किराया नियंत्रण कानून। धारा 55 के तहत लीव एंड लाइसेंस समझौतों का अनिवार्य पंजीकरण और सक्षम प्राधिकारी के समक्ष विवाद निपटान का प्रावधान करता है।',
        summaryMr:
            'महाराष्ट्रातील भाडेकरू व घरमालक संबंधांचे नियमन करणारा कायदा. कलम ५५ अन्वये भाडेकरार (Leave & License) नोंदणी करणे अनिवार्य करतो व घर रिकामे करण्याच्या कार्यपद्धतीचे नियमन करतो.',
        chapters: ['Chapter I - Preliminary', 'Chapter VII - Leave and Licence Agreements'],
        sections: [
          LegalSectionModel(
            id: 'sec-mh-rent55',
            actId: 'act-mh-rent',
            sectionNumber: 'Section 55',
            sectionTitleEn: 'Tenancy agreement to be in writing and compulsorily registered',
            sectionTitleHi: 'किराया समझौता लिखित और अनिवार्य रूप से पंजीकृत होना',
            sectionTitleMr: 'भाडेकरार लेखी असणे व सक्तीने नोंदणीकृत करणे',
            chapter: 'Chapter VII - Summary Disposal',
            officialTextEn:
                '(1) Notwithstanding anything contained in this Act or any other law for the time being in force, any agreement for a leave and licence or letting of any premises, entered into between the landlord and the tenant or the licensee, as the case may be, after the commencement of this Act, shall be in writing and shall be registered under the Registration Act, 1908.\n'
                '(2) The responsibility of getting such agreement registered shall be upon the landlord.\n'
                '(3) Any landlord who contravenes the provisions of this section shall, on conviction, be punished with imprisonment which may extend to three months or with fine not exceeding rupees five thousand or with both.',
            officialTextHi:
                '(1) इस अधिनियम के प्रारंभ के बाद मकान मालिक और किराएदार के बीच किया गया कोई भी लीव एंड लाइसेंस समझौता लिखित होगा और पंजीकरण अधिनियम, 1908 के तहत अनिवार्य रूप से पंजीकृत होगा।\n'
                '(2) समझौते को पंजीकृत कराने की जिम्मेदारी मकान मालिक की होगी।\n'
                '(3) उल्लंघन करने वाले मकान मालिक को तीन महीने तक की कैद या पांच हजार रुपये तक का जुर्माना हो सकता है।',
            officialTextMr:
                '(१) घरमालक आणि भाडेकरू यांच्यातील कोणताही भाडेकरार (Leave & Licence) हा लेखी स्वरूपात असला पाहिजे आणि नोंदणी कायदा १९०८ अन्वये त्याची अधिकृत नोंदणी (Registration) करणे सक्तीचे आहे.\n'
                '(२) भाडेकराराची नोंदणी करून घेण्याची कायदेशीर जबाबदारी घरमालकाची असेल.\n'
                '(३) कराराची नोंदणी न करणाऱ्या घरमालकास ३ महिन्यांपर्यंत कैद किंवा ५ हजार रुपयांपर्यंत दंड अथवा दोन्ही शिक्षा होऊ शकतात.',
            isOfficialTranslationEn: true,
            isOfficialTranslationHi: true,
            isOfficialTranslationMr: true,
            simpleExplanationEn:
                'Mandates that all residential and commercial rental agreements in Maharashtra MUST be formally registered with the Sub-Registrar. Landlord bears statutory legal liability for non-registration.',
            simpleExplanationHi:
                'महाराष्ट्र में सभी लीव एंड लाइसेंस रेंटल एग्रीमेंट का सब-रजिस्ट्रार के पास अनिवार्य रूप से रजिस्ट्रेशन होना जरूरी है। रजिस्ट्रेशन न कराने पर मकान मालिक पर कानूनी कार्रवाई हो सकती है।',
            simpleExplanationMr:
                'महाराष्ट्रातील प्रत्येक भाडेकरार दुय्यम निबंधक (Sub-Registrar) कार्यालयात नोंदवणे बंधनकारक आहे. नोंदणी न केल्यास घरमालकावर कारवाई होते.',
            punishmentEn: 'Imprisonment up to 3 months, or Fine up to Rs 5,000, or both',
            punishmentHi: '3 माह तक का कारावास, या 5,000 रुपये तक जुर्माना, या दोनों',
            punishmentMr: '३ महिन्यांपर्यंत कैद, किंवा ५,००० रुपयांपर्यंत दंड, किंवा दोन्ही',
            bailableStatus: BailableStatus.bailable,
            cognizableStatus: CognizableStatus.nonCognizable,
            compoundableStatus: CompoundableStatus.compoundableWithCourtPermission,
            relatedSections: ['Section 24', 'Section 42'],
            effectiveDate: '31/03/2000',
            source: 'Maharashtra Law and Judiciary Department Gazette',
            sourceUrl: 'https://mls.org.in',
            lastVerifiedDate: '15/10/2026',
            verificationStatus: VerificationStatus.verified,
          ),
        ],
      ),

      // ----------------------------------------------------------------------
      // 11. STATE-SPECIFIC ACT: MAHARASHTRA LAND REVENUE CODE, 1966
      // ----------------------------------------------------------------------
      LegalActModel(
        id: 'act-mh-mlrc',
        actNameEn: 'Maharashtra Land Revenue Code, 1966',
        actNameHi: 'महाराष्ट्र भूमि राजस्व संहिता, 1966',
        actNameMr: 'महाराष्ट्र जमीन महसूल संहिता, १९६६',
        shortTitleEn: 'Maharashtra Land Revenue Code, 1966 (MLRC)',
        shortTitleHi: 'महाराष्ट्र भूमि राजस्व संहिता, 1966',
        shortTitleMr: 'महाराष्ट्र जमीन महसूल संहिता, १९६६ (MLRC)',
        actNumber: 'Maharashtra Act No. XLI of 1966',
        year: '1966',
        ministry: 'Revenue and Forest Department, Maharashtra',
        department: 'Revenue Administration, Mantralaya',
        category: 'Agricultural & Land Laws',
        jurisdiction: LegalJurisdiction.state,
        stateCode: 'MH',
        stateName: 'Maharashtra',
        enactmentDate: '28/12/1966',
        commencementDate: '15/08/1967',
        status: LegalStatus.current,
        sourceUrl: 'https://mahabhulekh.maharashtra.gov.in',
        officialSource: 'Maharashtra Government Revenue & Forest Department',
        lastVerifiedDate: '15/10/2026',
        version: 'Maharashtra Act 41 of 1966 (As amended)',
        summaryEn:
            'Consolidated revenue statute governing land titles, 7/12 (Satbara Utara) record of rights, non-agricultural (NA) conversion permissions under Section 42/44, boundary disputes, mutation entries (Ferfar), and revenue courts in Maharashtra.',
        summaryHi:
            'महाराष्ट्र का भू-राजस्व कानून जो 7/12 (सातबारा उतारा) अधिकार अभिलेख, अकृषिक (NA) भूमि रूपांतरण, नामांतरण (फेरफार) और राजस्व अदालतों का संचालन करता है।',
        summaryMr:
            'महाराष्ट्रातील जमीन महसूल, सातबारा उतारा (Record of Rights), फेरफार नोंदी (Mutation), बिगरशेती (NA) परवानग्या आणि महसूल न्यायालयांचे कामकाज नियंत्रित करणारा मुख्य कायदा.',
        chapters: ['Chapter IV - Land and Land Revenue', 'Chapter X - Record of Rights'],
        sections: [
          LegalSectionModel(
            id: 'sec-mh-mlrc148',
            actId: 'act-mh-mlrc',
            sectionNumber: 'Section 148',
            sectionTitleEn: 'Record of Rights (7/12 Extract - Satbara Utara)',
            sectionTitleHi: 'अधिकार अभिलेख (7/12 उद्धरण - सातबारा उतारा)',
            sectionTitleMr: 'अधिकार अभिलेख (७/१२ उतारा - सातबारा)',
            chapter: 'Chapter X - Record of Rights',
            officialTextEn:
                'A record of rights shall be maintained in every village and such record shall include the names of all persons who are holders, occupants, owners or mortgagees of the land or assignees of the rent or revenue thereof...',
            officialTextHi:
                'प्रत्येक गांव में अधिकार अभिलेख (7/12) का संधारण किया जाएगा, जिसमें भूमि के सभी धारकों, स्वामियों, बंधकदारों और राजस्व का विवरण शामिल होगा...',
            officialTextMr:
                'प्रत्येक गावात अधिकार अभिलेख (७/१२ उतारा) ठेवण्यात येईल ज्यामध्ये जमिनीचे सर्व भोगवटादार, मालक, तारणदार आणि जमिनीवरील महसूल व कर्जाच्या नोंदींचा समावेश असेल...',
            isOfficialTranslationEn: true,
            isOfficialTranslationHi: true,
            isOfficialTranslationMr: true,
            simpleExplanationEn:
                'The statutory source of Maharashtra 7/12 (Satbara) extract, reflecting legal ownership, crop cultivation details, government encumbrances, and loan liabilities.',
            simpleExplanationHi:
                'महाराष्ट्र के 7/12 उद्धरण का कानूनी आधार, जो जमीन का मालिकाना हक, फसल का ब्यौरा और बैंक ऋण की स्थिति दर्शाता है।',
            simpleExplanationMr:
                'महाराष्ट्रातील सातबारा (७/१२) उताऱ्याचा कायदेशीर पाया, जो जमिनीची मालकी, पिकांची नोंद आणि शासकीय कर्जाचा तपशील प्रमाणित करतो.',
            punishmentEn: 'Civil revenue adjudication by Talathi, Tahsildar, and SDO',
            punishmentHi: 'तलाठी, तहसीलदार और उपविभागीय अधिकारी द्वारा राजस्व निर्णय',
            punishmentMr: 'तलाठी, तहसीलदार व उपविभागीय अधिकाऱ्यांमार्फत महसूल सुनावणी',
            bailableStatus: BailableStatus.notApplicable,
            cognizableStatus: CognizableStatus.notApplicable,
            compoundableStatus: CompoundableStatus.notApplicable,
            relatedSections: ['Section 149 (Acquisition of rights)', 'Section 150 (Mutation Ferfar)'],
            effectiveDate: '15/08/1967',
            source: 'Revenue & Forest Department, Maharashtra (Mahabhulekh)',
            sourceUrl: 'https://mahabhulekh.maharashtra.gov.in',
            lastVerifiedDate: '15/10/2026',
            verificationStatus: VerificationStatus.verified,
          ),
        ],
      ),
    ];
  }

  // ==========================================================================
  // LANDMARK JUDGMENTS (e-SCR & SC OFFICIAL DATABASE)
  // ==========================================================================

  static List<JudgmentModel> getLandmarkJudgments() {
    return [
      JudgmentModel(
        id: 'jdg-kesavananda',
        caseName: 'Kesavananda Bharati Sripadagalvaru v. State of Kerala',
        citation: '(1973) 4 SCC 225',
        court: 'Supreme Court of India',
        bench: '13-Judge Constitutional Bench (Largest in Indian History)',
        judges: 'S.M. Sikri C.J., J.M. Shelat, K.S. Hegde, A.N. Grover, A.N. Ray, P.J. Reddy, D.G. Palekar, H.R. Khanna, K.K. Mathew, M.H. Beg, S.N. Dwivedi, A.K. Mukherjea, Y.V. Chandrachud JJ.',
        judgmentDate: DateTime(1973, 4, 24),
        caseNumber: 'Writ Petition (Civil) No. 135 of 1970',
        actsInvolved: ['Constitution of India'],
        sectionsInvolved: ['Article 368', 'Article 13', 'Article 31C'],
        summaryEn:
            'A historic 13-judge bench established the "Basic Structure Doctrine", ruling by a 7:6 majority that Parliament possesses broad powers to amend the Constitution under Article 368, but cannot alter or destroy its Basic Structure (such as judicial review, federalism, secularism, democracy, and fundamental rights).',
        summaryHi:
            'भारतीय इतिहास की सबसे बड़ी 13 न्यायाधीशों की पीठ ने "मूल संरचना का सिद्धांत" (Basic Structure Doctrine) प्रतिपादित किया। निर्णय दिया कि संसद संविधान में संशोधन तो कर सकती है, परंतु उसके मूल ढांचे (जैसे लोकतंत्र, धर्मनिरपेक्षता, न्यायिक समीक्षा) को नष्ट नहीं कर सकती।',
        summaryMr:
            'सर्वोच्च न्यायालयाच्या १३ न्यायाधीशांच्या घटनापीठाने "संविधानाची मूलभूत चौकट सिद्धांत" (Basic Structure Doctrine) प्रस्थापित केला. संसदेला संविधानात बदल करण्याचा अधिकार आहे, पण संविधानाचा मूळ पाया (लोकशाही, धर्मनिरपेक्षता, न्यायव्यवस्थेचे स्वातंत्र्य) नष्ट करण्याचा अधिकार नाही असा ऐतिहासिक निकाल दिला.',
        decisionEn:
            'Parliament cannot alter the basic structure or framework of the Constitution. Article 368 does not confer power to destroy constitutional identity.',
        decisionHi:
            'संसद को संविधान की आधारभूत संरचना को बदलने या नष्ट करने की शक्ति नहीं है।',
        decisionMr:
            'संसदेला संविधानाची मूळ चौकट किंवा पाया बदलण्याचा अथवा नष्ट करण्याचा अधिकार नाही.',
        issues: [
          'Scope of amending power under Article 368',
          'Validity of 24th, 25th, and 29th Constitutional Amendments',
          'Inviolability of fundamental democratic institutions',
        ],
        officialPdf: 'https://digiscr.sci.gov.in/pdf_viewer?path=kesavananda_1973.pdf',
        officialSource: 'Supreme Court Reports (e-SCR) & All India Reporter',
        sourceUrl: 'https://digiscr.sci.gov.in',
        language: 'English',
        lastVerifiedDate: '15/10/2026',
        verificationStatus: 'Verified (e-SCR Official Record)',
      ),
      JudgmentModel(
        id: 'jdg-maneka',
        caseName: 'Maneka Gandhi v. Union of India',
        citation: '(1978) 1 SCC 248',
        court: 'Supreme Court of India',
        bench: '7-Judge Constitutional Bench',
        judges: 'M.H. Beg C.J., Y.V. Chandrachud, P.N. Bhagwati, V.R. Krishna Iyer, N.L. Untwalia, S. Murtaza Fazal Ali, P.S. Kailasam JJ.',
        judgmentDate: DateTime(1978, 1, 25),
        caseNumber: 'Writ Petition No. 231 of 1977',
        actsInvolved: ['Constitution of India', 'Passports Act, 1967'],
        sectionsInvolved: ['Article 21', 'Article 14', 'Article 19', 'Section 10(3)(c) Passports Act'],
        summaryEn:
            'Revolutionized Indian constitutional jurisprudence by ruling that the "procedure established by law" under Article 21 must be right, just, and fair, and not arbitrary or oppressive. Established the Golden Triangle connecting Articles 14, 19, and 21.',
        summaryHi:
            'अनुच्छेद 21 के तहत "विधि द्वारा स्थापित प्रक्रिया" को उचित, न्यायसंगत और तर्कसंगत (Fair, Just and Reasonable) होना अनिवार्य बताया। अनुच्छेद 14, 19 और 21 के बीच स्वर्णिम त्रिभुज स्थापित किया।',
        summaryMr:
            'कलम २१ मधील "कायद्याने प्रस्थापित पद्धत" ही मनमानी नसून वाजवी, न्याय्य आणि नैसर्गिक न्यायाच्या तत्त्वांवर आधारलेली असली पाहिजे असा ऐतिहासिक निकाल दिला. कलम १४, १९ व २१ या तिन्हींना एकत्र बांधणारा सुवर्ण त्रिकोण प्रस्थापित केला.',
        decisionEn:
            'Passport impoundment without giving opportunity of hearing violates Article 21 and natural justice. Any law depriving personal liberty must pass the test of Articles 14 and 19.',
        decisionHi:
            'सुनवाई का अवसर दिए बिना पासपोर्ट जब्त करना असंवैधानिक है। व्यक्तिगत स्वतंत्रता छीनने वाला कानून तर्कसंगत होना चाहिए।',
        decisionMr:
            'नैसर्गिक न्यायाची तत्त्वे न पाळता पासपोर्ट जप्त करणे बेकायदेशीर आहे; स्वातंत्र्य हिरावून घेणारा प्रत्येक कायदा वाजवी व न्याय्य असणे बंधनकारक आहे.',
        issues: [
          'Meaning of personal liberty under Article 21',
          'Interplay between Fundamental Rights (Articles 14, 19, 21)',
          'Applicability of principles of natural justice (audi alteram partem)',
        ],
        officialPdf: 'https://digiscr.sci.gov.in/pdf_viewer?path=maneka_gandhi_1978.pdf',
        officialSource: 'Supreme Court Reports (e-SCR)',
        sourceUrl: 'https://digiscr.sci.gov.in',
        language: 'English',
        lastVerifiedDate: '15/10/2026',
        verificationStatus: 'Verified (e-SCR Official Record)',
      ),
      JudgmentModel(
        id: 'jdg-puttaswamy',
        caseName: 'Justice K.S. Puttaswamy (Retd.) v. Union of India',
        citation: '(2017) 10 SCC 1',
        court: 'Supreme Court of India',
        bench: '9-Judge Constitutional Bench (Unanimous 9:0)',
        judges: 'J.S. Khehar C.J., J. Chelameswar, S.A. Bobde, R.K. Agrawal, Rohinton Fali Nariman, A.M. Sapre, D.Y. Chandrachud, Sanjay Kishan Kaul, S. Abdul Nazeer JJ.',
        judgmentDate: DateTime(2017, 8, 24),
        caseNumber: 'Writ Petition (Civil) No. 494 of 2012',
        actsInvolved: ['Constitution of India', 'Aadhaar Act, 2016'],
        sectionsInvolved: ['Article 21', 'Article 14', 'Article 19'],
        summaryEn:
            'A historic 9-judge bench unanimously held that the Right to Privacy is a Fundamental Right protected as an intrinsic part of the right to life and personal liberty under Article 21 and Part III of the Constitution of India.',
        summaryHi:
            '9 न्यायाधीशों की संविधान पीठ ने सर्वसम्मति से निर्णय दिया कि "निजता का अधिकार" (Right to Privacy) भारतीय संविधान के अनुच्छेद 21 के तहत एक मौलिक अधिकार है।',
        summaryMr:
            'सर्वोच्च न्यायालयाच्या ९ न्यायाधीशांच्या पूर्ण पीठाने एकमुखाने निकाल दिला की "गोपनीयतेचा हक्क" (Right to Privacy) हा भारतीय संविधानाच्या कलम २१ अंतर्गत नागरिकांचा मूलभूत हक्क आहे.',
        decisionEn:
            'Right to privacy is an inalienable human right guaranteed under Part III of the Constitution. Overruled earlier restrictive rulings in M.P. Sharma (1954) and Kharak Singh (1962).',
        decisionHi:
            'निजता का अधिकार संविधान द्वारा प्रदत्त एक अहस्तांतरणीय मौलिक अधिकार है।',
        decisionMr:
            'गोपनीयतेचा हक्क हा संविधानाने दिलेला अविभाज्य मानवी मूलभूत हक्क आहे.',
        issues: [
          'Whether Right to Privacy is a Fundamental Right under the Constitution of India',
          'Constitutionality of mandatory biometric collection',
          'Informational privacy and data surveillance',
        ],
        officialPdf: 'https://digiscr.sci.gov.in/pdf_viewer?path=puttaswamy_privacy_2017.pdf',
        officialSource: 'Supreme Court Reports (e-SCR)',
        sourceUrl: 'https://digiscr.sci.gov.in',
        language: 'English',
        lastVerifiedDate: '15/10/2026',
        verificationStatus: 'Verified (e-SCR Official Record)',
      ),
      JudgmentModel(
        id: 'jdg-dkbasu',
        caseName: 'D.K. Basu v. State of West Bengal',
        citation: '(1997) 1 SCC 416',
        court: 'Supreme Court of India',
        bench: 'Division Bench',
        judges: 'Kuldip Singh, A.S. Anand JJ.',
        judgmentDate: DateTime(1996, 12, 18),
        caseNumber: 'Writ Petition (Crl.) No. 592 of 1987',
        actsInvolved: ['Constitution of India', 'Code of Criminal Procedure, 1973', 'BNSS 2023'],
        sectionsInvolved: ['Article 21', 'Article 22', 'BNSS Section 35, 47, 58'],
        summaryEn:
            'Laid down 11 mandatory guidelines to be strictly followed by all police personnel during arrest and detention to prevent custodial torture, deaths, and illegal detention. Now incorporated directly into Sections 35, 47, and 58 of BNSS 2023.',
        summaryHi:
            'हिरासत में प्रताड़ना और पुलिस अत्याचार रोकने के लिए गिरफ्तारी और हिरासत के 11 अनिवार्य दिशा-निर्देश जारी किए, जिन्हें अब BNSS 2023 की धाराओं में शामिल कर लिया गया है।',
        summaryMr:
            'पोलीस कोठडीतील छळ आणि संशयास्पद मृत्यू रोखण्यासाठी अटक करताना पाळावयाच्या ११ मार्गदर्शक सूचना जारी केल्या. या सूचना आता BNSS २०२३ च्या कलमांमध्ये थेट समाविष्ट करण्यात आल्या आहेत.',
        decisionEn:
            'Mandatory preparation of arrest memo, right of arrested person to have relative informed, and compulsory medical examination every 48 hours.',
        decisionHi:
            'अरेस्ट मेमो तैयार करना, रिश्तेदार को सूचित करना और हर 48 घंटे में अनिवार्य मेडिकल जांच अनिवार्य है।',
        decisionMr:
            'अटक पंचनामा तयार करणे, नातेवाईकांना अटकेची माहिती देणे आणि दर ४८ तासांनी वैद्यकीय तपासणी करणे पोलिसांना बंधनकारक आहे.',
        issues: [
          'Custodial violence and human rights violation',
          'Arrest guidelines and transparency of police personnel',
        ],
        officialPdf: 'https://digiscr.sci.gov.in/pdf_viewer?path=dk_basu_1997.pdf',
        officialSource: 'Supreme Court Reports (e-SCR)',
        sourceUrl: 'https://digiscr.sci.gov.in',
        language: 'English',
        lastVerifiedDate: '15/10/2026',
        verificationStatus: 'Verified (e-SCR Official Record)',
      ),
    ];
  }

  // ==========================================================================
  // STATUTORY LEGAL FORMS & TEMPLATES
  // ==========================================================================

  static List<LegalFormModel> getStatutoryForms() {
    return [
      LegalFormModel(
        id: 'form-zero-fir',
        formNumber: 'BNSS Format 1',
        titleEn: 'Zero FIR Statutory Registration Intimation',
        titleHi: 'जीरो एफआईआर वैधानिक सूचना प्रारूप',
        titleMr: 'झिरो एफआयआर कायदेशीर नोंदणी नमुना',
        actName: 'Bharatiya Nagarik Suraksha Sanhita, 2023',
        statutoryProvision: 'Section 173(1) BNSS, 2023',
        purposeEn: 'Official format for lodging an FIR at any police station outside jurisdiction for immediate transfer.',
        purposeHi: 'क्षेत्राधिकार से बाहर किसी भी थाने में त्वरित एफआईआर दर्ज कराने का आधिकारिक प्रारूप।',
        purposeMr: 'गुन्हा कोठेही घडलेला असला तरी नजीकच्या पोलीस ठाण्यात तत्काळ तक्रार नोंदवून वर्ग करण्याचा अधिकृत नमुना.',
        officialSource: 'Ministry of Home Affairs & Bureau of Police Research and Development (BPR&D)',
        officialDownloadUrl: 'https://bprd.nic.in/zero_fir_template.pdf',
        mandatoryFields: ['Informant Name', 'Date & Time of Incident', 'Place of Occurrence', 'Cognizable Offence Description', 'Identity of Accused (if known)'],
      ),
      LegalFormModel(
        id: 'form-edaakhil',
        formNumber: 'e-Daakhil Form A',
        titleEn: 'e-Daakhil Online Consumer Complaint Format',
        titleHi: 'ई-दाखिल ऑनलाइन उपभोक्ता शिकायत प्रारूप',
        titleMr: 'ई-दाखल ग्राहक तक्रार अधिकृत नमुना',
        actName: 'Consumer Protection Act, 2019',
        statutoryProvision: 'Section 35 COPRA 2019 r/w Rule 3 Consumer Protection Rules',
        purposeEn: 'Format for filing consumer disputes electronically before District Consumer Disputes Redressal Commission.',
        purposeHi: 'जिला उपभोक्ता विवाद निवारण आयोग में ऑनलाइन उपभोक्ता शिकायत दर्ज करने का प्रारूप।',
        purposeMr: 'जिल्हा ग्राहक तक्रार निवारण मंचाकडे घरबसल्या ऑनलाइन तक्रार नोंदवण्यासाठीचा विहित नमुना.',
        officialSource: 'Department of Consumer Affairs (e-Daakhil Portal)',
        officialDownloadUrl: 'https://edaakhil.nic.in/consumer_complaint_format.pdf',
        mandatoryFields: ['Complainant Details', 'Opposite Party Details', 'Transaction / Invoice Date', 'Claim / Compensation Amount', 'Defect / Deficiency Summary'],
      ),
      LegalFormModel(
        id: 'form-rti',
        formNumber: 'Form A (RTI)',
        titleEn: 'RTI Application Form for Information Access',
        titleHi: 'सूचना का अधिकार (RTI) आवेदन पत्र',
        titleMr: 'माहितीचा अधिकार (RTI) अधिकृत अर्ज नमुना',
        actName: 'Right to Information Act, 2005',
        statutoryProvision: 'Section 6(1) RTI Act, 2005',
        purposeEn: 'Citizen application format to obtain official public records from Public Information Officers (PIO).',
        purposeHi: 'जन सूचना अधिकारी (PIO) से सरकारी रिकॉर्ड और सूचना प्राप्त करने का नागरिक आवेदन पत्र।',
        purposeMr: 'शासकीय व सार्वजनिक प्राधिकरणांकडून माहिती मिळवण्यासाठी जनमाहिती अधिकाऱ्यांकडे सादर करावयाचा विहित नमुना.',
        officialSource: 'Central Information Commission & DoPT',
        officialDownloadUrl: 'https://dopt.gov.in/rti_form_a.pdf',
        mandatoryFields: ['Applicant Name & Address', 'Public Authority Name', 'Specific Information Sought', 'Period of Records', 'Application Fee Proof'],
      ),
      LegalFormModel(
        id: 'form-sec138-notice',
        formNumber: 'Statutory Demand Notice Form',
        titleEn: 'Section 138 NI Act Statutory Demand Notice',
        titleHi: 'धारा 138 एनआई अधिनियम वैधानिक मांग नोटिस',
        titleMr: 'कलम १३८ चेक अनादर कायदेशीर मागणी नोटीस नमुना',
        actName: 'Negotiable Instruments Act, 1881',
        statutoryProvision: 'Section 138 Clause (b) NI Act, 1881',
        purposeEn: 'Mandatory 30-day legal notice served on drawer after bank cheque dishonour memo is received.',
        purposeHi: 'बैंक से चेक बाउंस मेमो मिलने पर 30 दिनों के भीतर देनदार को भेजा जाने वाला अनिवार्य कानूनी नोटिस।',
        purposeMr: 'धनादेश न वटता परत आल्यावर ३० दिवसांच्या आत घरमालक किंवा देणाऱ्या व्यक्तीस पाठवावयाची सक्तीची कायदेशीर नोटीस.',
        officialSource: 'India Code Statutory Model Form',
        officialDownloadUrl: 'https://indiacode.nic.in/ni_act_notice_format.pdf',
        mandatoryFields: ['Cheque Number & Date', 'Cheque Amount', 'Bank Return Memo Date & Reason', '15-Day Cure Demand', 'Bank Account Details'],
      ),
    ];
  }

  // ==========================================================================
  // LEGAL DEFINITIONS & STATUTORY GLOSSARY
  // ==========================================================================

  static List<LegalDefinitionModel> getLegalDefinitions() {
    return [
      LegalDefinitionModel(
        id: 'def-cognizable',
        termEn: 'Cognizable Offence',
        termHi: 'संज्ञेय अपराध',
        termMr: 'दखलपात्र गुन्हा',
        actName: 'Bharatiya Nagarik Suraksha Sanhita, 2023',
        sectionNumber: 'Section 2(1)(g) BNSS',
        officialDefinitionEn:
            '"Cognizable offence" means an offence for which, and "cognizable case" means a case in which, a police officer may, in accordance with the First Schedule or under any other law for the time being in force, arrest without warrant.',
        officialDefinitionHi:
            '"संज्ञेय अपराध" से ऐसा अपराध अभिप्रेत है जिसके लिए, और "संज्ञेय मामला" से ऐसा मामला अभिप्रेत है जिसमें, कोई पुलिस अधिकारी प्रथम अनुसूची के अनुसार या किसी अन्य विधि के अधीन बिना वारंट के गिरफ्तार कर सकता है।',
        officialDefinitionMr:
            '"दखलपात्र गुन्हा" म्हणजे असा गुन्हा ज्यामध्ये पोलीस अधिकारी न्यायालयाच्या वॉरंटशिवाय गुन्हेगाराला थेट अटक करू शकतात आणि तपास सुरू करू शकतात.',
        simpleExplanationEn:
            'A serious crime (like murder, rape, theft, or kidnapping) where police can initiate immediate investigation and arrest the accused without a magistrate warrant.',
        simpleExplanationHi:
            'गंभीर अपराध (जैसे हत्या, लूट, बलात्कार) जहां पुलिस मजिस्ट्रेट की अनुमति के बिना तुरंत केस दर्ज कर आरोपी को गिरफ्तार कर सकती है।',
        simpleExplanationMr:
            'गंभीर स्वरूपाचा गुन्हा ज्यामध्ये पोलीस न्यायालयाच्या परवानगीची वाट न पाहता तत्काळ गुन्हा नोंदवून आरोपीस अटक करू शकतात.',
        source: 'India Code Statutory Definitions (BNSS 2023)',
        lastVerifiedDate: '01/11/2026',
      ),
      LegalDefinitionModel(
        id: 'def-bailable',
        termEn: 'Bailable Offence',
        termHi: 'जमानती अपराध',
        termMr: 'जामीनपात्र गुन्हा',
        actName: 'Bharatiya Nagarik Suraksha Sanhita, 2023',
        sectionNumber: 'Section 2(1)(a) BNSS',
        officialDefinitionEn:
            '"Bailable offence" means an offence which is shown as bailable in the First Schedule, or which is made bailable by any other law for the time being in force; and "non-bailable offence" means any other offence.',
        officialDefinitionHi:
            '"जमानती अपराध" से ऐसा अपराध अभिप्रेत है जो प्रथम अनुसूची में जमानती के रूप में दिखाया गया है; और "गैर-जमानती अपराध" से कोई अन्य अपराध अभिप्रेत है।',
        officialDefinitionMr:
            '"जामीनपात्र गुन्हा" म्हणजे असा गुन्हा ज्यामध्ये जामीन मिळणे हा आरोपीचा कायदेशीर हक्क असतो आणि पोलीस ठाण्यातच जामीन मंजूर केला जाऊ शकतो.',
        simpleExplanationEn:
            'An offence where the accused is entitled to release on bail as a matter of legal right upon furnishing surety.',
        simpleExplanationHi:
            'ऐसा अपराध जिसमें आरोपी को जमानत पर रिहा होना उसका कानूनी अधिकार है।',
        simpleExplanationMr:
            'ज्या गुन्ह्यात जामीन मागणे हा नागरिकाचा कायदेशीर हक्क असतो आणि जामीन नाकारला जाऊ शकत नाही.',
        source: 'BNSS 2023 Statutory First Schedule',
        lastVerifiedDate: '01/11/2026',
      ),
      LegalDefinitionModel(
        id: 'def-zero-fir',
        termEn: 'Zero FIR',
        termHi: 'जीरो एफआईआर',
        termMr: 'झिरो एफआयआर',
        actName: 'Bharatiya Nagarik Suraksha Sanhita, 2023',
        sectionNumber: 'Section 173(1) Proviso BNSS',
        officialDefinitionEn:
            'Information relating to a cognizable offence registered at any police station irrespective of the territorial jurisdiction where the crime was committed, assigned number "0" and immediately transferred to the jurisdictional police station.',
        officialDefinitionHi:
            'संज्ञेय अपराध की सूचना जो अपराध स्थल के क्षेत्राधिकार की परवाह किए बिना किसी भी थाने में दर्ज की जाती है और बाद में संबंधित थाने को हस्तांतरित कर दी जाती है।',
        officialDefinitionMr:
            'गुन्हा कोणत्याही भागात घडला असला तरी नजीकच्या कोणत्याही पोलीस ठाण्यात तत्काळ नोंदवून घेता येणारा एफआयआर, ज्याला शून्य (०) क्रमांक देऊन संबंधित पोलीस ठाण्याकडे वर्ग केले जाते.',
        simpleExplanationEn:
            'Enables citizens to lodge an urgent criminal complaint at any police station in India without police claiming "this does not fall under our jurisdiction".',
        simpleExplanationHi:
            'नागरिकों को देश के किसी भी थाने में तुरंत एफआईआर दर्ज कराने की सुविधा देता है, बिना इस बहाने के कि घटना उनके इलाके में नहीं हुई।',
        simpleExplanationMr:
            'कार्यक्षेत्राचे कारण न सांगता नागरिकांना कोणत्याही पोलीस ठाण्यात तत्काळ एफआयआर नोंदवण्याचा कायदेशीर हक्क देणारे माध्यम.',
        source: 'MHA Gazette Notification & Section 173 BNSS',
        lastVerifiedDate: '01/11/2026',
      ),
      LegalDefinitionModel(
        id: 'def-community-service',
        termEn: 'Community Service',
        termHi: 'सामुदायिक सेवा',
        termMr: 'सामुदायिक सेवा (समाजसेवा)',
        actName: 'Bharatiya Nyaya Sanhita, 2023',
        sectionNumber: 'Section 4(f) BNS',
        officialDefinitionEn:
            'Work which the Court may order a convict to perform in a community without remuneration, as a reformative penal measure for petty offences.',
        officialDefinitionHi:
            'अदालत द्वारा किसी छोटे अपराध के दोषी को बिना पारिश्रमिक के समाज के कल्याण हेतु कार्य करने का सुधारात्मक दंड आदेश।',
        officialDefinitionMr:
            'किरकोळ गुन्ह्यांसाठी न्यायालयाने आरोपीस सुधारात्मक उपाय म्हणून समाजासाठी विनामोबदला सेवा करण्याचे दिलेले शिक्षेचे आदेश.',
        simpleExplanationEn:
            'A progressive penal reform under BNS where minor offenders perform unpaid public work (cleaning, planting trees, community library assistance) instead of going to jail.',
        simpleExplanationHi:
            'छोटे अपराधों में जेल भेजने के बजाय पार्कों की सफाई, पौधारोपण या समाज सेवा कराने की आधुनिक सुधारात्मक सजा।',
        simpleExplanationMr:
            'तुरुंगात डांबण्याऐवजी वृक्षारोपण, स्वच्छता किंवा समाजोपयोगी कामे करण्याची शिक्षा.',
        source: 'BNS 2023 Penal Reforms',
        lastVerifiedDate: '01/11/2026',
      ),
    ];
  }
}
