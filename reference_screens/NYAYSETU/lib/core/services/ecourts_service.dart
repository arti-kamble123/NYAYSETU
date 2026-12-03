import 'package:url_launcher/url_launcher.dart';

class ECourtsService {
  ECourtsService._();

  static const String officialECourtsPortal = 'https://services.ecourts.gov.in/ecourtindia_v6/';

  /// Validates standard 16-character Indian Court CNR number
  /// Format: 2 chars State + 2 chars District + 2 chars Court complex + 6 digits Case + 4 digits Year
  static bool isValidCNR(String cnr) {
    final clean = cnr.trim().toUpperCase().replaceAll('-', '').replaceAll(' ', '');
    final regex = RegExp(r'^[A-Z]{4}\d{12}$');
    return regex.hasMatch(clean);
  }

  /// Launch official Indian eCourts services portal safely
  static Future<bool> openOfficialPortal({String? cnr}) async {
    final uri = Uri.parse(officialECourtsPortal);
    if (await canLaunchUrl(uri)) {
      return await launchUrl(uri, mode: LaunchMode.externalApplication);
    }
    return false;
  }
}
