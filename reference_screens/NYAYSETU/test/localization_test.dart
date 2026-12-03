import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:nyaysetu/l10n/app_localizations.dart';

void main() {
  group('NyaySetu Pure Localization Tests', () {
    testWidgets('Marathi Localization has 100% pure Marathi strings without mixed English', (WidgetTester tester) async {
      late AppLocalizations l10n;

      await tester.pumpWidget(
        MaterialApp(
          localizationsDelegates: AppLocalizations.localizationsDelegates,
          supportedLocales: AppLocalizations.supportedLocales,
          locale: const Locale('mr'),
          home: Builder(
            builder: (context) {
              l10n = AppLocalizations.of(context)!;
              return Container();
            },
          ),
        ),
      );

      // Verify Marathi strings
      expect(l10n.localeName, equals('mr'));
      expect(l10n.marathi, equals('मराठी'));
      expect(l10n.hindi, equals('हिंदी'));
      expect(l10n.english, equals('इंग्रजी'));
      expect(l10n.continueButton, equals('पुढे चला'));
      expect(l10n.skip, equals('वगळा'));
      expect(l10n.next, equals('पुढे'));
      expect(l10n.getStarted, equals('सुरू करा'));
      expect(l10n.chooseRole, equals('आपली भूमिका निवडा'));
      expect(l10n.roleAdvocate, equals('वकील'));
      expect(l10n.roleCitizen, equals('नागरिक'));
      expect(l10n.constitutionOfIndia, equals('भारताचे संविधान'));
      expect(l10n.preamble, equals('उद्देशिका'));
      expect(l10n.fundamentalRights, equals('मूलभूत हक्क'));
      expect(l10n.emergencyHelpline, equals('२४x७ मोफत विधी सहाय्य हेल्पलाइन'));
      expect(l10n.findLawyers, equals('वकील शोधा'));
      expect(l10n.documentVault, equals('सुरक्षित कायदेशीर तिजोरी'));
      expect(l10n.ecourtsServices, equals('ई-कोर्ट सेवा'));

      // Ensure NO mixed English words or parentheses exist in these core strings
      expect(l10n.continueButton.contains('Continue'), isFalse);
      expect(l10n.continueButton.contains('('), isFalse);
      expect(l10n.marathi.contains('Marathi'), isFalse);
      expect(l10n.english.contains('English'), isFalse);
      expect(l10n.constitutionOfIndia.contains('Constitution'), isFalse);
    });

    testWidgets('Hindi Localization has 100% pure Hindi strings without mixed English', (WidgetTester tester) async {
      late AppLocalizations l10n;

      await tester.pumpWidget(
        MaterialApp(
          localizationsDelegates: AppLocalizations.localizationsDelegates,
          supportedLocales: AppLocalizations.supportedLocales,
          locale: const Locale('hi'),
          home: Builder(
            builder: (context) {
              l10n = AppLocalizations.of(context)!;
              return Container();
            },
          ),
        ),
      );

      // Verify Hindi strings
      expect(l10n.localeName, equals('hi'));
      expect(l10n.marathi, equals('मराठी'));
      expect(l10n.hindi, equals('हिंदी'));
      expect(l10n.english, equals('अंग्रेज़ी'));
      expect(l10n.continueButton, equals('आगे बढ़ें'));
      expect(l10n.skip, equals('छोड़ें'));
      expect(l10n.next, equals('आगे'));
      expect(l10n.getStarted, equals('प्रारंभ करें'));
      expect(l10n.chooseRole, equals('अपनी भूमिका चुनें'));
      expect(l10n.roleAdvocate, equals('अधिवक्ता'));
      expect(l10n.roleCitizen, equals('नागरिक'));
      expect(l10n.constitutionOfIndia, equals('भारत का संविधान'));
      expect(l10n.preamble, equals('उद्देशिका'));
      expect(l10n.fundamentalRights, equals('मौलिक अधिकार'));
      expect(l10n.emergencyHelpline, equals('24x7 निःशुल्क कानूनी सहायता हेल्पलाइन'));
      expect(l10n.findLawyers, equals('वकील खोजें'));
      expect(l10n.documentVault, equals('सुरक्षित विधिक वॉल्ट'));
      expect(l10n.ecourtsServices, equals('ई-कोर्ट सेवाएं'));

      // Ensure NO mixed English words or parentheses exist in these core strings
      expect(l10n.continueButton.contains('Continue'), isFalse);
      expect(l10n.continueButton.contains('('), isFalse);
      expect(l10n.hindi.contains('Hindi'), isFalse);
      expect(l10n.english.contains('English'), isFalse);
      expect(l10n.constitutionOfIndia.contains('Constitution'), isFalse);
    });

    testWidgets('English Localization has 100% pure English strings without mixed Devanagari', (WidgetTester tester) async {
      late AppLocalizations l10n;

      await tester.pumpWidget(
        MaterialApp(
          localizationsDelegates: AppLocalizations.localizationsDelegates,
          supportedLocales: AppLocalizations.supportedLocales,
          locale: const Locale('en'),
          home: Builder(
            builder: (context) {
              l10n = AppLocalizations.of(context)!;
              return Container();
            },
          ),
        ),
      );

      // Verify English strings
      expect(l10n.localeName, equals('en'));
      expect(l10n.continueButton, equals('Continue'));
      expect(l10n.chooseRole, equals('Choose Your Role'));
      expect(l10n.roleAdvocate, equals('Advocate'));
      expect(l10n.roleClient, equals('Client'));
      expect(l10n.roleCitizen, equals('Citizen'));
      expect(l10n.knowYourRights, equals('Know Your Rights'));
      expect(l10n.constitutionOfIndia, equals('Constitution of India'));
      expect(l10n.preamble, equals('Preamble'));
      expect(l10n.fundamentalRights, equals('Fundamental Rights'));

      // Ensure NO mixed Devanagari words exist in English strings
      expect(l10n.continueButton.contains('पुढे'), isFalse);
      expect(l10n.continueButton.contains('आगे'), isFalse);
      expect(l10n.chooseRole.contains('भूमिका'), isFalse);
      expect(l10n.constitutionOfIndia.contains('संविधान'), isFalse);
    });
  });
}
