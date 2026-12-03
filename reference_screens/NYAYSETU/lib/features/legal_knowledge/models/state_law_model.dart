class StateProfileModel {
  final String stateCode; // e.g. "MH", "KA", "DL", "GJ", "GA", "TN", "UP", "WB"
  final String stateNameEn;
  final String stateNameHi;
  final String stateNameMr;
  final String capitalEn;
  final String capitalHi;
  final String capitalMr;
  final String highCourt;
  final int totalActs;
  final String officialGazetteName;
  final String officialPortalUrl;

  const StateProfileModel({
    required this.stateCode,
    required this.stateNameEn,
    required this.stateNameHi,
    required this.stateNameMr,
    required this.capitalEn,
    required this.capitalHi,
    required this.capitalMr,
    required this.highCourt,
    required this.totalActs,
    required this.officialGazetteName,
    required this.officialPortalUrl,
  });

  String getName(String langCode) {
    if (langCode == 'mr') return stateNameMr;
    if (langCode == 'hi') return stateNameHi;
    return stateNameEn;
  }

  String getCapital(String langCode) {
    if (langCode == 'mr') return capitalMr;
    if (langCode == 'hi') return capitalHi;
    return capitalEn;
  }

  static const List<StateProfileModel> supportedStates = [
    StateProfileModel(
      stateCode: 'MH',
      stateNameEn: 'Maharashtra',
      stateNameHi: 'महाराष्ट्र',
      stateNameMr: 'महाराष्ट्र',
      capitalEn: 'Mumbai',
      capitalHi: 'मुंबई',
      capitalMr: 'मुंबई',
      highCourt: 'Bombay High Court',
      totalActs: 184,
      officialGazetteName: 'Maharashtra Government Gazette (महाराष्ट्र शासन राजपत्र)',
      officialPortalUrl: 'https://mls.org.in',
    ),
    StateProfileModel(
      stateCode: 'KA',
      stateNameEn: 'Karnataka',
      stateNameHi: 'कर्नाटक',
      stateNameMr: 'कर्नाटक',
      capitalEn: 'Bengaluru',
      capitalHi: 'बेंगलुरु',
      capitalMr: 'बंगळुरू',
      highCourt: 'High Court of Karnataka',
      totalActs: 156,
      officialGazetteName: 'Karnataka Gazette',
      officialPortalUrl: 'https://dpar.karnataka.gov.in',
    ),
    StateProfileModel(
      stateCode: 'DL',
      stateNameEn: 'National Capital Territory of Delhi',
      stateNameHi: 'राष्ट्रीय राजधानी क्षेत्र दिल्ली',
      stateNameMr: 'राष्ट्रीय राजधानी क्षेत्र दिल्ली',
      capitalEn: 'New Delhi',
      capitalHi: 'नई दिल्ली',
      capitalMr: 'नवी दिल्ली',
      highCourt: 'Delhi High Court',
      totalActs: 92,
      officialGazetteName: 'Delhi Gazette',
      officialPortalUrl: 'https://delhi.gov.in',
    ),
    StateProfileModel(
      stateCode: 'GJ',
      stateNameEn: 'Gujarat',
      stateNameHi: 'गुजरात',
      stateNameMr: 'गुजरात',
      capitalEn: 'Gandhinagar',
      capitalHi: 'गांधीनगर',
      capitalMr: 'गांधीनगर',
      highCourt: 'Gujarat High Court',
      totalActs: 142,
      officialGazetteName: 'Gujarat Government Gazette',
      officialPortalUrl: 'https://guiarat.gov.in',
    ),
    StateProfileModel(
      stateCode: 'GA',
      stateNameEn: 'Goa',
      stateNameHi: 'गोवा',
      stateNameMr: 'गोवा',
      capitalEn: 'Panaji',
      capitalHi: 'पणजी',
      capitalMr: 'पणजी',
      highCourt: 'High Court of Bombay at Goa',
      totalActs: 78,
      officialGazetteName: 'Official Gazette, Government of Goa',
      officialPortalUrl: 'https://goaprintingpress.gov.in',
    ),
    StateProfileModel(
      stateCode: 'TN',
      stateNameEn: 'Tamil Nadu',
      stateNameHi: 'तमिलनाडु',
      stateNameMr: 'तमिळनाडू',
      capitalEn: 'Chennai',
      capitalHi: 'चेन्नई',
      capitalMr: 'चेन्नई',
      highCourt: 'Madras High Court',
      totalActs: 168,
      officialGazetteName: 'Tamil Nadu Government Gazette',
      officialPortalUrl: 'https://stationeryprinting.tn.gov.in',
    ),
    StateProfileModel(
      stateCode: 'UP',
      stateNameEn: 'Uttar Pradesh',
      stateNameHi: 'उत्तर प्रदेश',
      stateNameMr: 'उत्तर प्रदेश',
      capitalEn: 'Lucknow',
      capitalHi: 'लखनऊ',
      capitalMr: 'लखनौ',
      highCourt: 'Allahabad High Court',
      totalActs: 210,
      officialGazetteName: 'Uttar Pradesh Gazette',
      officialPortalUrl: 'https://up.gov.in',
    ),
    StateProfileModel(
      stateCode: 'WB',
      stateNameEn: 'West Bengal',
      stateNameHi: 'पश्चिम बंगाल',
      stateNameMr: 'पश्चिम बंगाल',
      capitalEn: 'Kolkata',
      capitalHi: 'कोलकाता',
      capitalMr: 'कोलकाता',
      highCourt: 'Calcutta High Court',
      totalActs: 149,
      officialGazetteName: 'Kolkata Gazette',
      officialPortalUrl: 'https://wb.gov.in',
    ),
  ];
}
