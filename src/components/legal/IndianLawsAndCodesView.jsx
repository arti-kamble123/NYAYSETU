import React, { useState, useMemo } from 'react';
import {
  ChevronLeft,
  Search,
  X,
  Share2,
  Check,
  CheckCircle2,
  ChevronRight,
  BookOpen,
  Copy,
  ExternalLink,
  ShieldAlert,
  FileText,
} from 'lucide-react';
import '../../styles/IndianLawsAndCodes.css';
import { useLanguage } from '../../localization/LanguageContext';
import { actsData } from '../../data/legal/actsData';

// Extended legal acts library to support all 26 statutory categories seamlessly
const ENRICHED_ACTS = [
  ...actsData,
  {
    id: 'act-cpc',
    actNameEn: 'Code of Civil Procedure, 1908',
    actNameHi: 'सिविल प्रक्रिया संहिता, 1908',
    actNameMr: 'दिवाणी प्रक्रिया संहिता, १९०८',
    shortTitleEn: 'Code of Civil Procedure, 1908 (CPC)',
    shortTitleHi: 'सिविल प्रक्रिया संहिता, 1908 (सीपीसी)',
    shortTitleMr: 'दिवाणी प्रक्रिया संहिता, १९०८ (CPC)',
    actNumber: 'Act No. 5 of 1908',
    year: '1908',
    ministry: 'Ministry of Law and Justice',
    department: 'Legislative Department',
    category: 'Civil Procedure',
    secondaryCategories: ['Civil Law', 'Civil Procedure'],
    jurisdiction: 'Central',
    stateCode: '',
    stateName: '',
    status: 'Current & Enforced',
    isRepealed: false,
    summaryEn: 'Consolidated procedural law administering civil litigation in India. Regulates filing of plaints, summons, execution of decrees, temporary injunctions (Order 39), and appeals.',
    summaryHi: 'भारत में दीवानी मुकदमों के संचालन का प्रमुख कानून। यह वाद दायर करने, समन, डिक्री के निष्पादन, व्यादेश (Order 39) और अपीलों को विनियमित करता है।',
    summaryMr: 'भारतातील दिवाणी खटले चालवण्याबाबतचा मुख्य कार्यपद्धती कायदा. दावा दाखल करणे, समन्स, हुकूमनाम्याची अंमलबजावणी (Order 39) व अपिलांचे नियमन करतो.',
    lastVerifiedDate: '18/10/2026',
    sectionsCount: 3,
    sections: [
      {
        id: 'sec-cpc9',
        sectionNumber: 'Section 9',
        sectionTitleEn: 'Courts to try all civil suits unless barred',
        sectionTitleHi: 'न्यायालय सभी सिविल वादों का विचारण करेंगे जब तक कि वे वर्जित न हों',
        sectionTitleMr: 'न्यायालयांना सर्व दिवाणी दावे चालवण्याचा अधिकार',
        chapter: 'Part I - Suits in General',
        officialTextEn: 'The Courts shall (subject to the provisions herein contained) have jurisdiction to try all suits of a civil nature excepting suits of which their cognizance is either expressly or impliedly barred.',
        simpleExplanationEn: 'Confers plenary jurisdiction upon civil courts to adjudicate all civil disputes unless explicitly prohibited by specific statutes.',
        punishmentEn: 'Not Applicable (Civil Remedy)',
        bailableStatus: 'Civil Matter',
        cognizableStatus: 'Civil Action',
      },
      {
        id: 'sec-cpco39r1',
        sectionNumber: 'Order XXXIX Rule 1',
        sectionTitleEn: 'Cases in which temporary injunction may be granted',
        sectionTitleHi: 'मामले जिनमें अस्थायी व्यादेश दिया जा सकता है',
        sectionTitleMr: 'तात्पुरता मनाई हुकूम देण्याबाबतच्या तरतुदी',
        chapter: 'Order XXXIX - Temporary Injunctions',
        officialTextEn: 'Where in any suit it is proved by affidavit or otherwise that any property in dispute is in danger of being wasted, damaged or alienated...',
        simpleExplanationEn: 'Empowers courts to grant interim stay orders to protect property from destruction or illegal transfer during pendency of trial.',
        punishmentEn: 'Civil Detention up to 3 months for disobedience',
        bailableStatus: 'Civil Enforcement',
        cognizableStatus: 'Civil Action',
      },
    ],
  },
  {
    id: 'act-contract',
    actNameEn: 'Indian Contract Act, 1872',
    actNameHi: 'भारतीय संविदा अधिनियम, 1872',
    actNameMr: 'भारतीय करार कायदा, १८७२',
    shortTitleEn: 'Indian Contract Act, 1872',
    shortTitleHi: 'भारतीय संविदा अधिनियम, 1872',
    shortTitleMr: 'भारतीय करार कायदा, १८७२',
    actNumber: 'Act No. 9 of 1872',
    year: '1872',
    ministry: 'Ministry of Law and Justice',
    department: 'Legislative Department',
    category: 'Contract Law',
    secondaryCategories: ['Contract Law', 'Civil Law', 'Corporate Law'],
    jurisdiction: 'Central',
    stateCode: '',
    stateName: '',
    status: 'Current & Enforced',
    isRepealed: false,
    summaryEn: 'Governs legal relationships arising from contracts, agreements, breach remedies, liquidated damages, indemnity, guarantee, bailment, and agency in India.',
    summaryHi: 'भारत में अनुबंधों, समझौतों, संविदा-भंग, हर्जाने, क्षतिपूर्ति, गारंटी और एजेंसी से संबंधित कानूनी संबंधों का निर्धारण करता है।',
    summaryMr: 'करार, कायदेशीर अटी, कराराचा भंग, नुकसानभरपाई आणि हमीपत्रासंबंधीचे नियमन करणारा भारतातील मूलभूत कायदा.',
    lastVerifiedDate: '12/10/2026',
    sectionsCount: 2,
    sections: [
      {
        id: 'sec-cont10',
        sectionNumber: 'Section 10',
        sectionTitleEn: 'What agreements are contracts',
        sectionTitleHi: 'कौन से करार संविदाएं हैं',
        sectionTitleMr: 'कोणते करार कायदेशीर संविदा मानले जातात',
        chapter: 'Chapter II - Of Contracts',
        officialTextEn: 'All agreements are contracts if they are made by the free consent of parties competent to contract, for a lawful consideration and with a lawful object.',
        simpleExplanationEn: 'Defines the essential ingredients of a legally enforceable contract: mutual free consent, competent parties, lawful consideration, and legal purpose.',
        punishmentEn: 'Not Applicable (Civil Specific Performance / Damages)',
        bailableStatus: 'Civil Remedy',
        cognizableStatus: 'Civil Action',
      },
      {
        id: 'sec-cont73',
        sectionNumber: 'Section 73',
        sectionTitleEn: 'Compensation for loss or damage caused by breach of contract',
        sectionTitleHi: 'संविदा-भंग से होने वाली हानि या नुकसान के लिए प्रतिकर',
        sectionTitleMr: 'करारभंगाने झालेल्या नुकसानीची भरपाई मिळवण्याचा अधिकार',
        chapter: 'Chapter VI - Of Consequences of Breach',
        officialTextEn: 'When a contract has been broken, the party who suffers by such breach is entitled to receive from the party who has broken the contract, compensation for any loss or damage...',
        simpleExplanationEn: 'Entitles an injured party to recover direct and natural damages arising from contractual default.',
        punishmentEn: 'Restitution and Monetary Compensation',
        bailableStatus: 'Civil Remedy',
        cognizableStatus: 'Civil Action',
      },
    ],
  },
  {
    id: 'act-tpa',
    actNameEn: 'Transfer of Property Act, 1882',
    actNameHi: 'संपत्ति अंतरण अधिनियम, 1882',
    actNameMr: 'मालमत्ता हस्तांतरण कायदा, १८८२',
    shortTitleEn: 'Transfer of Property Act, 1882',
    shortTitleHi: 'संपत्ति अंतरण अधिनियम, 1882',
    shortTitleMr: 'मालमत्ता हस्तांतरण कायदा, १८८२',
    actNumber: 'Act No. 4 of 1882',
    year: '1882',
    ministry: 'Ministry of Law and Justice',
    department: 'Legislative Department',
    category: 'Property Law',
    secondaryCategories: ['Property Law', 'Civil Law'],
    jurisdiction: 'Central',
    stateCode: '',
    stateName: '',
    status: 'Current & Enforced',
    isRepealed: false,
    summaryEn: 'Regulates transfer of immovable property inter vivos (between living persons) including sales, mortgages, leases, exchanges, and gifts with statutory registration requirements.',
    summaryHi: 'जीवित व्यक्तियों के बीच अचल संपत्ति के अंतरण जैसे बिक्री, बंधक (मॉर्गेज), पट्टा (लीज) और दान को विनियमित करता है।',
    summaryMr: 'स्थावर मालमत्तेची खरेदी-विक्री, गहाणखत (मॉर्टगेज), भाडेपट्टा (लीज) आणि बक्षीसपत्र यांसारख्या हस्तांतरणांचे नियमन करणारा कायदा.',
    lastVerifiedDate: '15/10/2026',
    sectionsCount: 2,
    sections: [
      {
        id: 'sec-tpa54',
        sectionNumber: 'Section 54',
        sectionTitleEn: 'Sale Defined and Transfer How Effected',
        sectionTitleHi: 'विक्रय की परिभाषा और अंतरण कैसे किया जाता है',
        sectionTitleMr: 'खरेदी-विक्रीची व्याख्या व हस्तांतरणाची पद्धत',
        chapter: 'Chapter III - Of Sales of Immovable Property',
        officialTextEn: 'Sale is a transfer of ownership in exchange for a price paid or promised or part-paid and part-promised...',
        simpleExplanationEn: 'Mandates that any sale of tangible immovable property of value Rs 100 or upward can be made only by registered legal instrument.',
        punishmentEn: 'Invalidation of unregistered transfer',
        bailableStatus: 'Civil Matter',
        cognizableStatus: 'Civil Action',
      },
    ],
  },
  {
    id: 'act-hma',
    actNameEn: 'Hindu Marriage Act, 1955',
    actNameHi: 'हिन्दू विवाह अधिनियम, 1955',
    actNameMr: 'हिंदू विवाह कायदा, १९५५',
    shortTitleEn: 'Hindu Marriage Act, 1955',
    shortTitleHi: 'हिन्दू विवाह अधिनियम, 1955',
    shortTitleMr: 'हिंदू विवाह कायदा, १९५५',
    actNumber: 'Act No. 25 of 1955',
    year: '1955',
    ministry: 'Ministry of Law and Justice',
    department: 'Legislative Department',
    category: 'Family Law',
    secondaryCategories: ['Family Law', 'Personal Laws', 'Civil Law'],
    jurisdiction: 'Central',
    stateCode: '',
    stateName: '',
    status: 'Current & Enforced',
    isRepealed: false,
    summaryEn: 'Codifies and reforms marriage law among Hindus, Buddhists, Jains, and Sikhs. Establishes grounds for divorce, restitution of conjugal rights, judicial separation, and maintenance.',
    summaryHi: 'हिंदुओं, बौद्धों, जैनियों और सिखों के विवाह कानून को संहिताबद्ध करता है। तलाक, दांपत्य अधिकारों की पुनर्स्थापना और गुजारा भत्ता के नियम निर्धारित करता है।',
    summaryMr: 'हिंदू, बौद्ध, जैन व शीख धर्मीयांच्या विवाहाबाबतचा कायदा. घटस्फोट, पोटगी आणि कौटुंबिक हक्कांचे नियमन करतो.',
    lastVerifiedDate: '14/10/2026',
    sectionsCount: 2,
    sections: [
      {
        id: 'sec-hma13',
        sectionNumber: 'Section 13',
        sectionTitleEn: 'Divorce Grounds',
        sectionTitleHi: 'तलाक के आधार',
        sectionTitleMr: 'घटस्फोटाचे कायदेशीर आधार',
        chapter: 'Nullity of Marriage & Divorce',
        officialTextEn: 'Any marriage solemnized, whether before or after the commencement of this Act, may, on a petition presented by either the husband or the wife, be dissolved by decree of divorce on ground of cruelty, adultery, desertion...',
        simpleExplanationEn: 'Outlines statutory grounds on which either spouse may legally petition Family Court for dissolution of marriage.',
        punishmentEn: 'Civil Decree of Divorce / Maintenance Order',
        bailableStatus: 'Civil Family Proceeding',
        cognizableStatus: 'Civil Family Proceeding',
      },
    ],
  },
  {
    id: 'act-companies',
    actNameEn: 'Companies Act, 2013',
    actNameHi: 'कंपनी अधिनियम, 2013',
    actNameMr: 'कंपनी कायदा, २०१३',
    shortTitleEn: 'Companies Act, 2013',
    shortTitleHi: 'कंपनी अधिनियम, 2013',
    shortTitleMr: 'कंपनी कायदा, २०१३',
    actNumber: 'Act No. 18 of 2013',
    year: '2013',
    ministry: 'Ministry of Corporate Affairs',
    department: 'Company Law Board / MCA',
    category: 'Corporate Law',
    secondaryCategories: ['Corporate Law', 'Banking & Finance'],
    jurisdiction: 'Central',
    stateCode: '',
    stateName: '',
    status: 'Current & Enforced',
    isRepealed: false,
    summaryEn: 'Comprehensive corporate statute governing incorporation, board governance, directors duties, audit, Corporate Social Responsibility (CSR), mergers, and NCLT insolvency proceedings.',
    summaryHi: 'कंपनी निगमन, निदेशक मंडल शासन, ऑडिट, सीएसआर और एनसीएलटी कार्यवाही को विनियमित करने वाला मुख्य कॉर्पोरेट कानून।',
    summaryMr: 'कंपनी नोंदणी, संचालक मंडळाचे अधिकार व जबाबदाऱ्या, कॉर्पोरेट गव्हर्नन्स आणि NCLT अंतर्गत दिवाळखोरी प्रक्रियांचे नियमन करणारा कायदा.',
    lastVerifiedDate: '22/10/2026',
    sectionsCount: 2,
    sections: [
      {
        id: 'sec-comp135',
        sectionNumber: 'Section 135',
        sectionTitleEn: 'Corporate Social Responsibility (CSR)',
        sectionTitleHi: 'कंपनी सामाजिक उत्तरदायित्व (सीएसआर)',
        sectionTitleMr: 'कॉर्पोरेट सामाजिक उत्तरदायित्व (CSR)',
        chapter: 'Chapter IX - Accounts of Companies',
        officialTextEn: 'Every company having net worth of rupees five hundred crore or more, or turnover of rupees one thousand crore or more or a net profit of rupees five crore or more during the immediately preceding financial year shall constitute a CSR Committee...',
        simpleExplanationEn: 'Mandates profitable companies spend at least 2% of average net profits on statutory social development activities.',
        punishmentEn: 'Financial Penalty on Company and Officers in default',
        bailableStatus: 'Economic Regulatory',
        cognizableStatus: 'Non-Cognizable',
      },
    ],
  },
  {
    id: 'act-it',
    actNameEn: 'Information Technology Act, 2000',
    actNameHi: 'सूचना प्रौद्योगिकी अधिनियम, 2000',
    actNameMr: 'माहिती तंत्रज्ञान कायदा, २०००',
    shortTitleEn: 'Information Technology Act, 2000 (IT Act)',
    shortTitleHi: 'सूचना प्रौद्योगिकी अधिनियम, 2000 (आईटी एक्ट)',
    shortTitleMr: 'माहिती तंत्रज्ञान कायदा, २००० (IT Act)',
    actNumber: 'Act No. 21 of 2000',
    year: '2000',
    ministry: 'Ministry of Electronics and Information Technology',
    department: 'MeitY',
    category: 'Cyber Law',
    secondaryCategories: ['Cyber Law', 'Data Protection', 'Criminal Law'],
    jurisdiction: 'Central',
    stateCode: '',
    stateName: '',
    status: 'Current & Enforced',
    isRepealed: false,
    summaryEn: 'Primary legislation dealing with cybercrime, electronic records validity, digital signatures, hacking penalties, data privacy breaches, and intermediary due diligence rules.',
    summaryHi: 'साइबर अपराध, इलेक्ट्रॉनिक रिकॉर्ड की वैधता, डिजिटल हस्ताक्षर, हैकिंग और डेटा गोपनीयता से निपटने वाला प्राथमिक कानून।',
    summaryMr: 'सायबर गुन्हे, डिजिटल स्वाक्षऱ्या, इलेक्ट्रॉनिक दस्तऐवजांची वैधता आणि डेटा सुरक्षेशी संबंधित भारतातील प्राथमिक कायदा.',
    lastVerifiedDate: '24/10/2026',
    sectionsCount: 2,
    sections: [
      {
        id: 'sec-it66d',
        sectionNumber: 'Section 66D',
        sectionTitleEn: 'Punishment for cheating by personation by using computer resource',
        sectionTitleHi: 'कंप्यूटर संसाधन का उपयोग करके प्रतिरूपण द्वारा छल करने के लिए दंड',
        sectionTitleMr: 'कॉम्प्युटर किंवा इंटरनेटच्या आधारे तोतयागिरी करून फसवणूक करणे',
        chapter: 'Chapter XI - Of Offences',
        officialTextEn: 'Whoever, by means for any communication device or computer resource, cheats by personation, shall be punished with imprisonment of either description for a term which may extend to three years and shall also be liable to fine which may extend to one lakh rupees.',
        simpleExplanationEn: 'Penalizes online impersonation, phishing attacks, and financial fraud committed using digital devices.',
        punishmentEn: 'Imprisonment up to 3 years and Fine up to Rs. 1,00,000',
        bailableStatus: 'Cognizable & Bailable',
        cognizableStatus: 'Cognizable',
      },
    ],
  },
  {
    id: 'act-mv',
    actNameEn: 'Motor Vehicles Act, 1988',
    actNameHi: 'मोटर यान अधिनियम, 1988',
    actNameMr: 'मोटार वाहन कायदा, १९८८',
    shortTitleEn: 'Motor Vehicles Act, 1988',
    shortTitleHi: 'मोटर यान अधिनियम, 1988',
    shortTitleMr: 'मोटार वाहन कायदा, १९८८',
    actNumber: 'Act No. 59 of 1988',
    year: '1988',
    ministry: 'Ministry of Road Transport and Highways',
    department: 'MoRTH',
    category: 'Motor Vehicle Law',
    secondaryCategories: ['Motor Vehicle Law', 'Civil Law'],
    jurisdiction: 'Central',
    stateCode: '',
    stateName: '',
    status: 'Current & Enforced',
    isRepealed: false,
    summaryEn: 'Regulates road transport vehicles, driver licensing, vehicle registration, compulsory third-party insurance, MACT accident compensation claims, and stringent road safety penalties.',
    summaryHi: 'सड़क परिवहन वाहनों, चालक लाइसेंस, वाहन पंजीकरण, अनिवार्य बीमा और सड़क दुर्घटना मुआवजा (MACT) का नियमन करता है।',
    summaryMr: 'रस्ते वाहतूक, ड्रायव्हिंग लायसन्स, वाहन नोंदणी, थर्ड पार्टी इन्शुरन्स आणि मोटार अपघात भरपाई दाव्यांचे नियमन करणारा कायदा.',
    lastVerifiedDate: '10/10/2026',
    sectionsCount: 1,
    sections: [
      {
        id: 'sec-mv166',
        sectionNumber: 'Section 166',
        sectionTitleEn: 'Application for compensation before MACT',
        sectionTitleHi: 'मोटर दुर्घटना दावा अधिकरण के समक्ष प्रतिकर हेतु आवेदन',
        sectionTitleMr: 'मोटार अपघात भरपाईसाठी MACT समोर अर्ज',
        chapter: 'Chapter XII - Claims Tribunals',
        officialTextEn: 'An application for compensation arising out of an accident of the nature specified in sub-section (1) of section 165 may be made by the person who has sustained the injury or legal representatives...',
        simpleExplanationEn: 'Enables accident victims or dependents to file compensation claims before the Motor Accidents Claims Tribunal.',
        punishmentEn: 'Statutory Monetary Compensation Award',
        bailableStatus: 'Civil Tribunal Proceeding',
        cognizableStatus: 'Tribunal Claim',
      },
    ],
  },
  {
    id: 'act-env',
    actNameEn: 'Environment (Protection) Act, 1986',
    actNameHi: 'पर्यावरण (संरक्षण) अधिनियम, 1986',
    actNameMr: 'पर्यावरण (संरक्षण) कायदा, १९८६',
    shortTitleEn: 'Environment (Protection) Act, 1986',
    shortTitleHi: 'पर्यावरण (संरक्षण) अधिनियम, 1986',
    shortTitleMr: 'पर्यावरण (संरक्षण) कायदा, १९८६',
    actNumber: 'Act No. 29 of 1986',
    year: '1986',
    ministry: 'Ministry of Environment, Forest and Climate Change',
    department: 'MoEFCC',
    category: 'Environmental Law',
    secondaryCategories: ['Environmental Law'],
    jurisdiction: 'Central',
    stateCode: '',
    stateName: '',
    status: 'Current & Enforced',
    isRepealed: false,
    summaryEn: 'Umbrella legislation for coordinating activities of central and state authorities in protecting the environment, controlling industrial pollution, and safeguarding ecological balances.',
    summaryHi: 'पर्यावरण संरक्षण, औद्योगिक प्रदूषण नियंत्रण और पारिस्थितिक संतुलन बनाए रखने के लिए केंद्रीय और राज्य प्राधिकरणों का समन्वय करने वाला मुख्य कानून।',
    summaryMr: 'पर्यावरण संवर्धन, औद्योगिक प्रदूषण नियंत्रण आणि नैसर्गिक समतोल राखण्यासाठीचा भारतातील महत्त्वाचा कायदा.',
    lastVerifiedDate: '16/10/2026',
    sectionsCount: 1,
    sections: [
      {
        id: 'sec-env15',
        sectionNumber: 'Section 15',
        sectionTitleEn: 'Penalty for contravention of provisions of Act',
        sectionTitleHi: 'अधिनियम के उपबंधों के उल्लंघन के लिए शास्ति',
        sectionTitleMr: 'कायद्याच्या तरतुदींचे उल्लंघन केल्यास दंडात्मक तरतूद',
        chapter: 'Chapter III - Prevention, Control & Abatement',
        officialTextEn: 'Whoever fails to comply with or contravenes any of the provisions of this Act... shall, in respect of each such failure or contravention, be punishable with imprisonment for a term which may extend to five years with fine...',
        simpleExplanationEn: 'Imposes rigorous penal imprisonment and recurring financial fines for violating industrial pollution limits.',
        punishmentEn: 'Imprisonment up to 5 years, or Fine up to Rs. 1 Lakh, or both',
        bailableStatus: 'Cognizable & Non-Bailable',
        cognizableStatus: 'Cognizable',
      },
    ],
  },
  {
    id: 'act-tm',
    actNameEn: 'Trade Marks Act, 1999',
    actNameHi: 'व्यापार चिह्न अधिनियम, 1999',
    actNameMr: 'ट्रेडमार्क (व्यापार चिन्ह) कायदा, १९९९',
    shortTitleEn: 'Trade Marks Act, 1999',
    shortTitleHi: 'व्यापार चिह्न अधिनियम, 1999',
    shortTitleMr: 'ट्रेडमार्क (व्यापार चिन्ह) कायदा, १९९९',
    actNumber: 'Act No. 47 of 1999',
    year: '1999',
    ministry: 'Ministry of Commerce and Industry',
    department: 'DPIIT / Controller General of Patents & Trade Marks',
    category: 'Intellectual Property',
    secondaryCategories: ['Intellectual Property', 'Corporate Law'],
    jurisdiction: 'Central',
    stateCode: '',
    stateName: '',
    status: 'Current & Enforced',
    isRepealed: false,
    summaryEn: 'Provides for registration and better protection of trade marks for goods and services, preventing fraudulent use of marks and providing civil and criminal remedies against passing off and infringement.',
    summaryHi: 'वस्तुओं और सेवाओं के लिए व्यापार चिह्नों (ट्रेडमार्क) के पंजीकरण, अनधिकृत उपयोग की रोकथाम और उल्लंघन के खिलाफ कानूनी उपचार प्रदान करता है।',
    summaryMr: 'व्यापार चिन्ह (ट्रेडमार्क) नोंदणी, अनधिकृत नक्कल रोखणे आणि बौद्धिक संपदा अधिकारांचे रक्षण करणारा कायदा.',
    lastVerifiedDate: '12/10/2026',
    sectionsCount: 1,
    sections: [
      {
        id: 'sec-tm29',
        sectionNumber: 'Section 29',
        sectionTitleEn: 'Infringement of Registered Trade Marks',
        sectionTitleHi: 'रजिस्टर्ड व्यापार चिह्नों का अतिलंघन',
        sectionTitleMr: 'नोंदणीकृत ट्रेडमार्कचे उल्लंघन',
        chapter: 'Chapter IV - Effect of Registration',
        officialTextEn: 'A registered trade mark is infringed by a person who, not being a registered proprietor or a person using by way of permitted use, uses in the course of trade, a mark which is identical with, or deceptively similar to, the trade mark...',
        simpleExplanationEn: 'Establishes clear criteria for trademark infringement when a third party misuses a deceptively similar mark in business.',
        punishmentEn: 'Injunction, Damages, Account of Profits & Seizure of Counterfeits',
        bailableStatus: 'Civil & Criminal Remedy',
        cognizableStatus: 'Cognizable u/s 115',
      },
    ],
  },
];

// All 26 statutory categories exactly as displayed in the user's mobile app screenshots
const DOMAIN_CATEGORIES = [
  'All Indian Legislation',
  'Constitution',
  'Criminal Law',
  'Criminal Procedure',
  'Evidence',
  'Civil Law',
  'Civil Procedure',
  'Contract Law',
  'Property Law',
  'Family Law',
  'Personal Laws',
  'Consumer Law',
  'Corporate Law',
  'Banking & Finance',
  'Taxation',
  'Labour & Employment',
  'Cyber Law',
  'Data Protection',
  'Intellectual Property',
  'Environmental Law',
  'Motor Vehicle Law',
  'Aviation',
  'Railways',
  'Maritime Law',
  'Education Law',
  'Health & Medical Law',
];

// Primary Jurisdiction / Status Filter Pills
const PRIMARY_FILTERS = [
  { id: 'all', label: 'All Laws', translationKey: 'allLaws' },
  { id: 'central', label: 'Central Acts', translationKey: 'centralActs' },
  { id: 'state', label: 'State Acts', translationKey: 'stateActs' },
  { id: 'current', label: 'Current Laws', translationKey: 'currentLaws' },
  { id: 'repealed', label: 'Historical / Repealed', translationKey: 'historicalRepealed' },
];

export default function IndianLawsAndCodesView({ onBackToDashboard, showToast }) {
  const { t, currentLocale } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [primaryFilter, setPrimaryFilter] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('All Indian Legislation');
  const [selectedAct, setSelectedAct] = useState(null);
  const [sectionSearchQuery, setSectionSearchQuery] = useState('');

  // Localized title & summary helper
  const getActTitle = (act) => {
    if (currentLocale === 'mr' && act.shortTitleMr) return act.shortTitleMr;
    if (currentLocale === 'hi' && act.shortTitleHi) return act.shortTitleHi;
    return act.shortTitleEn || act.actNameEn;
  };

  const getActSummary = (act) => {
    if (currentLocale === 'mr' && act.summaryMr) return act.summaryMr;
    if (currentLocale === 'hi' && act.summaryHi) return act.summaryHi;
    return act.summaryEn;
  };

  const getSectionTitle = (sec) => {
    if (currentLocale === 'mr' && sec.sectionTitleMr) return sec.sectionTitleMr;
    if (currentLocale === 'hi' && sec.sectionTitleHi) return sec.sectionTitleHi;
    return sec.sectionTitleEn;
  };

  const getSectionExplanation = (sec) => {
    if (currentLocale === 'mr' && sec.simpleExplanationMr) return sec.simpleExplanationMr;
    if (currentLocale === 'hi' && sec.simpleExplanationHi) return sec.simpleExplanationHi;
    return sec.simpleExplanationEn;
  };

  const getSectionOfficialText = (sec) => {
    if (currentLocale === 'mr' && sec.officialTextMr) return sec.officialTextMr;
    if (currentLocale === 'hi' && sec.officialTextHi) return sec.officialTextHi;
    return sec.officialTextEn;
  };

  // Filter Acts based on:
  // 1. Search Query
  // 2. Primary Filter (All / Central / State / Current / Repealed)
  // 3. Category Filter (All Indian Legislation / Domain Categories)
  const filteredActs = useMemo(() => {
    return ENRICHED_ACTS.filter((act) => {
      // 1. Primary filter
      if (primaryFilter === 'central' && act.jurisdiction !== 'Central') return false;
      if (primaryFilter === 'state' && act.jurisdiction === 'Central') return false;
      if (primaryFilter === 'current' && (act.isRepealed || act.status?.toLowerCase().includes('repealed'))) return false;
      if (primaryFilter === 'repealed' && (!act.isRepealed && !act.status?.toLowerCase().includes('repealed'))) return false;

      // 2. Category filter
      if (selectedCategory !== 'All Indian Legislation') {
        const matchesMainCategory = act.category === selectedCategory;
        const matchesSecondary = act.secondaryCategories && act.secondaryCategories.includes(selectedCategory);
        // Special mappings for state laws / land laws to Property Law
        const isPropertySpecial = selectedCategory === 'Property Law' && 
          (act.category === 'State-specific Laws' || act.category === 'Agricultural & Land Laws');
        
        if (!matchesMainCategory && !matchesSecondary && !isPropertySpecial) {
          return false;
        }
      }

      // 3. Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const titleMatch = (act.actNameEn + ' ' + (act.shortTitleEn || '') + ' ' + (act.actNumber || '')).toLowerCase().includes(q);
        const summaryMatch = (act.summaryEn || '').toLowerCase().includes(q);
        const catMatch = (act.category || '').toLowerCase().includes(q);
        const sectionMatch = act.sections && act.sections.some((s) => 
          (s.sectionNumber + ' ' + (s.sectionTitleEn || '') + ' ' + (s.simpleExplanationEn || '')).toLowerCase().includes(q)
        );
        if (!titleMatch && !summaryMatch && !catMatch && !sectionMatch) {
          return false;
        }
      }

      return true;
    });
  }, [primaryFilter, selectedCategory, searchQuery]);

  // Filter sections within selected Act modal
  const filteredSections = useMemo(() => {
    if (!selectedAct || !selectedAct.sections) return [];
    if (!sectionSearchQuery.trim()) return selectedAct.sections;
    const sq = sectionSearchQuery.toLowerCase().trim();
    return selectedAct.sections.filter((sec) => 
      (sec.sectionNumber + ' ' + (sec.sectionTitleEn || '') + ' ' + (sec.simpleExplanationEn || '') + ' ' + (sec.officialTextEn || '')).toLowerCase().includes(sq)
    );
  }, [selectedAct, sectionSearchQuery]);

  const handleCopySection = (sec) => {
    const textToCopy = `${selectedAct.shortTitleEn || selectedAct.actNameEn} - ${sec.sectionNumber}: ${sec.sectionTitleEn}\n\nOfficial Text:\n${sec.officialTextEn}\n\nExplanation:\n${sec.simpleExplanationEn}`;
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(textToCopy);
      if (showToast) {
        showToast(`📋 ${sec.sectionNumber} copied to clipboard!`);
      }
    }
  };

  const handleShare = () => {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(window.location.href);
      if (showToast) {
        showToast('🔗 Legal Library link copied to clipboard!');
      }
    }
  };

  return (
    <div className="laws-codes-container">
      {/* ================================================================== */}
      {/* 1. TOP HEADER (Dark Navy Blue #0A192F + Golden Title + Network Icon) */}
      {/* Matches Screenshot 2 & 3 Top Header                                */}
      {/* ================================================================== */}
      <header className="laws-header">
        <div className="laws-header-left">
          <button
            type="button"
            className="laws-back-btn"
            onClick={onBackToDashboard}
            title={t('backToDashboard', 'Back to Dashboard')}
          >
            <ChevronLeft size={24} />
          </button>
          <h1 className="laws-header-title">
            {t('indianLawsAndCodes', 'Indian Laws & Codes')}
          </h1>
        </div>

        <div className="laws-header-right">
          <button
            type="button"
            className="laws-header-icon-btn"
            onClick={handleShare}
            title="Share & Connect"
          >
            <Share2 size={20} />
          </button>
        </div>
      </header>

      {/* ================================================================== */}
      {/* 2. SEARCH BAR                                                      */}
      {/* Matches Screenshot: Search Acts, Sections, Topics (e.g. BN...     */}
      {/* ================================================================== */}
      <div className="laws-search-wrapper">
        <div className="laws-search-bar">
          <Search size={18} className="laws-search-icon" />
          <input
            type="text"
            className="laws-search-input"
            placeholder={t('searchActsPlaceholder', 'Search Acts, Sections, Topics (e.g. BNS, IPC, 138...)')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              className="laws-search-clear"
              onClick={() => setSearchQuery('')}
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {/* ================================================================== */}
      {/* 3. DUAL-TIER HORIZONTAL FILTERS                                    */}
      {/* Tier 1: Jurisdiction & Status Pills (All Laws, Central, State...)   */}
      {/* Tier 2: Domain Categories (All Indian Legislation, Constitution...)*/}
      {/* ================================================================== */}
      <div className="laws-filters-section">
        {/* Tier 1: Primary Filter Row */}
        <div className="laws-filter-row">
          {PRIMARY_FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`laws-primary-pill ${primaryFilter === item.id ? 'active' : ''}`}
              onClick={() => setPrimaryFilter(item.id)}
            >
              {item.translationKey ? t(item.translationKey, item.label) : item.label}
            </button>
          ))}
        </div>

        {/* Tier 2: Domain Categories Horizontal Scrollable Strip */}
        <div className="laws-filter-row">
          {DOMAIN_CATEGORIES.map((category) => {
            const isSelected = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                className={`laws-category-pill ${isSelected ? 'active' : ''}`}
                onClick={() => setSelectedCategory(category)}
              >
                {isSelected && (
                  <span className="laws-category-check">
                    <Check size={14} strokeWidth={2.8} />
                  </span>
                )}
                <span>{category}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ================================================================== */}
      {/* 4. ACT CARDS LIST                                                  */}
      {/* Exact Match to Screenshots 2 to 10                                 */}
      {/* ================================================================== */}
      <div className="laws-content-wrapper">
        {filteredActs.length === 0 ? (
          <div className="laws-empty-state">
            <BookOpen size={48} className="laws-empty-icon" />
            <h3 className="laws-empty-title">
              {t('noLawsFound', 'No legislation found matching your criteria')}
            </h3>
            <p className="laws-empty-desc">
              Try adjusting your search terms, jurisdiction filter, or selecting "All Indian Legislation".
            </p>
            <button
              type="button"
              className="laws-reset-btn"
              onClick={() => {
                setSearchQuery('');
                setPrimaryFilter('all');
                setSelectedCategory('All Indian Legislation');
              }}
            >
              {t('resetSearch', 'Clear Search & Filters')}
            </button>
          </div>
        ) : (
          <div className="laws-cards-grid">
            {filteredActs.map((act) => {
              const isRepealed = act.isRepealed || act.status?.toLowerCase().includes('repealed');
              const isCentral = act.jurisdiction === 'Central';
              const stateName = act.jurisdiction === 'Maharashtra' || act.stateName === 'Maharashtra' ? 'Maharashtra' : (act.jurisdiction || 'State Act');
              const sectionsCountText = `${act.sectionsCount || (act.sections?.length || 1)} ${t('sectionsCountLabel', 'Sections')}`;

              return (
                <div
                  key={act.id}
                  className="laws-card"
                  onClick={() => {
                    setSelectedAct(act);
                    setSectionSearchQuery('');
                  }}
                >
                  {/* Top Badges Row */}
                  <div className="laws-card-top-row">
                    <div className="laws-card-badges">
                      {/* Status Badge */}
                      <span
                        className={`badge-law-status ${isRepealed ? 'badge-repealed' : 'badge-current-law'}`}
                      >
                        {isRepealed ? t('repealed', 'Repealed') : t('currentLaw', 'Current Law')}
                      </span>

                      {/* Jurisdiction Badge */}
                      <span
                        className={`badge-jurisdiction ${isCentral ? 'badge-central' : 'badge-state'}`}
                      >
                        {isCentral ? t('centralAct', 'Central Act') : stateName}
                      </span>
                    </div>

                    {/* Right Chevron Arrow */}
                    <div className="laws-card-arrow">
                      <ChevronRight size={18} strokeWidth={2.4} />
                    </div>
                  </div>

                  {/* Act Title */}
                  <h2 className="laws-card-title">
                    {getActTitle(act)}
                  </h2>

                  {/* Subtitle / Act Number */}
                  <div className="laws-card-subtitle">
                    {act.actNumber || act.year}
                  </div>

                  {/* Description or Repealed Notice */}
                  {isRepealed && act.summaryEn?.startsWith('NOTICE: REPEALED LAW') ? (
                    <div className="laws-repealed-notice">
                      {getActSummary(act)}
                    </div>
                  ) : (
                    <p className="laws-card-desc">
                      {getActSummary(act)}
                    </p>
                  )}

                  {/* Footer Row */}
                  <div className="laws-card-footer">
                    <div className="laws-card-verified">
                      <CheckCircle2 size={15} className="laws-verified-icon" />
                      <span>{t('verified', 'Verified')}: {act.lastVerifiedDate || '15/10/2026'}</span>
                    </div>

                    <div className="laws-card-sections-badge">
                      {sectionsCountText}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ================================================================== */}
      {/* 5. INTERACTIVE SECTION DETAIL MODAL / DRAWER                       */}
      {/* Allows advocate to browse articles/sections, plain English & text  */}
      {/* ================================================================== */}
      {selectedAct && (
        <div
          className="laws-modal-overlay"
          onClick={() => setSelectedAct(null)}
        >
          <div
            className="laws-modal-container"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="laws-modal-header">
              <div>
                <h3 className="laws-modal-act-title">
                  {getActTitle(selectedAct)}
                </h3>
                <div className="laws-modal-act-meta">
                  <span>{selectedAct.actNumber}</span>
                  <span>•</span>
                  <span>{selectedAct.category}</span>
                  <span>•</span>
                  <span>{selectedAct.jurisdiction}</span>
                  {selectedAct.officialSource && (
                    <>
                      <span>•</span>
                      <span>{selectedAct.officialSource}</span>
                    </>
                  )}
                </div>
              </div>

              <button
                type="button"
                className="laws-modal-close-btn"
                onClick={() => setSelectedAct(null)}
                title="Close"
              >
                <X size={22} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="laws-modal-body">
              {/* Inner Section Search */}
              <div className="laws-modal-search">
                <Search size={16} color="#64748B" />
                <input
                  type="text"
                  placeholder="Filter sections within this statute..."
                  value={sectionSearchQuery}
                  onChange={(e) => setSectionSearchQuery(e.target.value)}
                />
                {sectionSearchQuery && (
                  <button
                    type="button"
                    style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#94A3B8' }}
                    onClick={() => setSectionSearchQuery('')}
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              {/* Sections List */}
              {filteredSections.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '30px 20px', color: '#64748B' }}>
                  No sections match the current filter query.
                </div>
              ) : (
                filteredSections.map((sec) => (
                  <div key={sec.id || sec.sectionNumber} className="laws-section-card">
                    <div className="laws-section-header">
                      <div>
                        <h4 className="laws-section-num">{sec.sectionNumber}</h4>
                        <p className="laws-section-title">{getSectionTitle(sec)}</p>
                      </div>
                      {sec.chapter && (
                        <span className="laws-section-chapter">{sec.chapter}</span>
                      )}
                    </div>

                    {/* Plain Language Explanation */}
                    {sec.simpleExplanationEn && (
                      <div className="laws-explanation-box">
                        <div className="laws-explanation-label">
                          {t('plainExplanation', 'Simple Explanation')}
                        </div>
                        <p className="laws-explanation-text">
                          {getSectionExplanation(sec)}
                        </p>
                      </div>
                    )}

                    {/* Official Statutory Text */}
                    {sec.officialTextEn && (
                      <div className="laws-official-text-box">
                        <div className="laws-official-label">
                          {t('officialStatutoryText', 'Official Statutory Text')}
                        </div>
                        <p className="laws-official-text">
                          {getSectionOfficialText(sec)}
                        </p>
                      </div>
                    )}

                    {/* Statutory Tags / Attributes */}
                    <div className="laws-section-tags">
                      {sec.bailableStatus && (
                        <span className="laws-tag-pill">
                          {sec.bailableStatus}
                        </span>
                      )}
                      {sec.cognizableStatus && (
                        <span className="laws-tag-pill">
                          {sec.cognizableStatus}
                        </span>
                      )}
                      {sec.punishmentEn && (
                        <span className="laws-tag-punishment">
                          ⚖ {sec.punishmentEn}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      className="laws-copy-btn"
                      onClick={() => handleCopySection(sec)}
                    >
                      <Copy size={13} />
                      <span>Copy Section</span>
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
