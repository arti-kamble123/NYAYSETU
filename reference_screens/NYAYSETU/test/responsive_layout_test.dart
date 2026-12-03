import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:nyaysetu/features/auth/screens/language_selection_screen.dart';
import 'package:nyaysetu/features/chat/screens/chat_list_screen.dart';
import 'package:nyaysetu/features/consultation/screens/consultation_history_screen.dart';
import 'package:nyaysetu/features/dashboard/screens/advocate_dashboard_screen.dart';
import 'package:nyaysetu/features/dashboard/screens/citizen_dashboard_screen.dart';
import 'package:nyaysetu/features/legal_knowledge/providers/legal_knowledge_provider.dart';
import 'package:nyaysetu/features/legal_knowledge/screens/constitution_screen.dart';
import 'package:nyaysetu/features/legal_knowledge/screens/section_detail_screen.dart';
import 'package:nyaysetu/features/news_education/screens/legal_education_screen.dart';
import 'package:nyaysetu/l10n/app_localizations.dart';

void main() {
  const List<Size> testViewports = [
    Size(320, 568),  // Small/legacy mobile (iPhone SE 1st gen)
    Size(360, 780),  // Standard Android mobile (Galaxy S series)
    Size(412, 915),  // Large mobile (Pixel 7 Pro)
    Size(768, 1024), // Tablet / iPad Mini portrait
  ];

  Widget buildTestHost(Widget child, Size size) {
    return ProviderScope(
      child: MaterialApp(
        localizationsDelegates: AppLocalizations.localizationsDelegates,
        supportedLocales: AppLocalizations.supportedLocales,
        locale: const Locale('en'),
        home: MediaQuery(
          data: MediaQueryData(
            size: size,
            textScaler: const TextScaler.linear(1.0),
          ),
          child: child,
        ),
      ),
    );
  }

  group('NyaySetu Zero-Overflow Responsive Multi-Screen Tests', () {
    for (final size in testViewports) {
      testWidgets('CitizenDashboardScreen renders with zero overflow on ${size.width}x${size.height}', (tester) async {
        tester.view.physicalSize = size;
        tester.view.devicePixelRatio = 1.0;
        addTearDown(() => tester.view.resetPhysicalSize());

        await tester.pumpWidget(buildTestHost(const CitizenDashboardScreen(), size));
        await tester.pumpAndSettle();

        expect(find.byType(CitizenDashboardScreen), findsOneWidget);
        expect(tester.takeException(), isNull);
      });

      testWidgets('AdvocateDashboardScreen renders with zero overflow on ${size.width}x${size.height}', (tester) async {
        tester.view.physicalSize = size;
        tester.view.devicePixelRatio = 1.0;
        addTearDown(() => tester.view.resetPhysicalSize());

        await tester.pumpWidget(buildTestHost(const AdvocateDashboardScreen(), size));
        await tester.pumpAndSettle();

        expect(find.byType(AdvocateDashboardScreen), findsOneWidget);
        expect(tester.takeException(), isNull);
      });

      testWidgets('LanguageSelectionScreen renders with zero overflow on ${size.width}x${size.height}', (tester) async {
        tester.view.physicalSize = size;
        tester.view.devicePixelRatio = 1.0;
        addTearDown(() => tester.view.resetPhysicalSize());

        await tester.pumpWidget(buildTestHost(const LanguageSelectionScreen(), size));
        await tester.pumpAndSettle();

        expect(find.byType(LanguageSelectionScreen), findsOneWidget);
        expect(tester.takeException(), isNull);
      });

      testWidgets('ChatListScreen renders with zero overflow on ${size.width}x${size.height}', (tester) async {
        tester.view.physicalSize = size;
        tester.view.devicePixelRatio = 1.0;
        addTearDown(() => tester.view.resetPhysicalSize());

        await tester.pumpWidget(buildTestHost(const ChatListScreen(), size));
        await tester.pumpAndSettle();

        expect(find.byType(ChatListScreen), findsOneWidget);
        expect(tester.takeException(), isNull);
      });

      testWidgets('ConsultationHistoryScreen renders with zero overflow on ${size.width}x${size.height}', (tester) async {
        tester.view.physicalSize = size;
        tester.view.devicePixelRatio = 1.0;
        addTearDown(() => tester.view.resetPhysicalSize());

        await tester.pumpWidget(buildTestHost(const ConsultationHistoryScreen(), size));
        await tester.pumpAndSettle();

        expect(find.byType(ConsultationHistoryScreen), findsOneWidget);
        expect(tester.takeException(), isNull);
      });

      testWidgets('ConstitutionScreen renders all tabs with zero overflow on ${size.width}x${size.height}', (tester) async {
        tester.view.physicalSize = size;
        tester.view.devicePixelRatio = 1.0;
        addTearDown(() => tester.view.resetPhysicalSize());

        await tester.pumpWidget(buildTestHost(const ConstitutionScreen(), size));
        await tester.pumpAndSettle();
        expect(find.byType(ConstitutionScreen), findsOneWidget);
        expect(tester.takeException(), isNull);

        // Switch to Fundamental Rights tab
        await tester.tap(find.text('Fundamental Rights'));
        await tester.pumpAndSettle();
        expect(tester.takeException(), isNull);

        // Switch to All Articles tab
        await tester.tap(find.text('All Articles'));
        await tester.pumpAndSettle();
        expect(tester.takeException(), isNull);
      });

      testWidgets('SectionDetailScreen renders bare act and explanation with zero overflow on ${size.width}x${size.height}', (tester) async {
        tester.view.physicalSize = size;
        tester.view.devicePixelRatio = 1.0;
        addTearDown(() => tester.view.resetPhysicalSize());

        final testSection = LegalKnowledgeNotifier().state.first.sections.first;
        await tester.pumpWidget(buildTestHost(SectionDetailScreen(section: testSection), size));
        await tester.pumpAndSettle();
        expect(find.byType(SectionDetailScreen), findsOneWidget);
        expect(tester.takeException(), isNull);

        // Switch to Official Bare Act Text tab
        await tester.tap(find.text('Official Bare Act Text'));
        await tester.pumpAndSettle();
        expect(tester.takeException(), isNull);
      });

      testWidgets('LegalEducationScreen renders all modules with zero overflow on ${size.width}x${size.height}', (tester) async {
        tester.view.physicalSize = size;
        tester.view.devicePixelRatio = 1.0;
        addTearDown(() => tester.view.resetPhysicalSize());

        await tester.pumpWidget(buildTestHost(const LegalEducationScreen(), size));
        await tester.pumpAndSettle();
        expect(find.byType(LegalEducationScreen), findsOneWidget);
        expect(tester.takeException(), isNull);
      });
    }
  });
}
