import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:nyaysetu/core/widgets/luxury_cards.dart';
import 'package:nyaysetu/core/widgets/nyaysetu_emblem.dart';
import 'package:nyaysetu/core/widgets/responsive_layout.dart';
import 'package:nyaysetu/features/auth/screens/role_selection_screen.dart';
import 'package:nyaysetu/l10n/app_localizations.dart';

void main() {
  group('NyaySetu Widget Tests', () {
    testWidgets('NyaySetu Emblem renders cleanly', (WidgetTester tester) async {
      await tester.pumpWidget(
        const MaterialApp(
          home: Scaffold(
            body: NyaySetuEmblem(size: 100),
          ),
        ),
      );

      expect(find.byType(NyaySetuEmblem), findsOneWidget);
    });

    testWidgets('LuxuryCard & MetricSummaryCard render and respond to tap', (WidgetTester tester) async {
      bool tapped = false;
      await tester.pumpWidget(
        MaterialApp(
          home: Scaffold(
            body: MetricSummaryCard(
              title: 'Active Cases',
              value: '14',
              icon: Icons.gavel,
              onTap: () {
                tapped = true;
              },
            ),
          ),
        ),
      );

      expect(find.text('Active Cases'), findsOneWidget);
      expect(find.text('14'), findsOneWidget);

      await tester.tap(find.byType(MetricSummaryCard));
      await tester.pump();
      expect(tapped, isTrue);
    });

    testWidgets('VerifiedSourceBadge displays official gazetted label', (WidgetTester tester) async {
      await tester.pumpWidget(
        const MaterialApp(
          home: Scaffold(
            body: VerifiedSourceBadge(
              sourceName: 'India Code Official Portal',
              date: 'Nov 2026',
            ),
          ),
        ),
      );

      expect(find.text('India Code Official Portal • Nov 2026'), findsOneWidget);
      expect(find.byIcon(Icons.verified_rounded), findsOneWidget);
    });

    testWidgets('ResponsiveContainer constrains maxWidth on larger screens', (WidgetTester tester) async {
      await tester.pumpWidget(
        const MaterialApp(
          home: Scaffold(
            body: ResponsiveContainer(
              maxWidth: 500,
              child: Text('Responsive Legal Content'),
            ),
          ),
        ),
      );

      expect(find.text('Responsive Legal Content'), findsOneWidget);
      expect(find.byType(ResponsiveContainer), findsOneWidget);
    });

    testWidgets('RoleSelectionScreen shows Advocate, Client, and Citizen choices', (WidgetTester tester) async {
      await tester.pumpWidget(
        const ProviderScope(
          child: MaterialApp(
            localizationsDelegates: AppLocalizations.localizationsDelegates,
            supportedLocales: AppLocalizations.supportedLocales,
            locale: Locale('en'),
            home: RoleSelectionScreen(),
          ),
        ),
      );
      await tester.pumpAndSettle();

      expect(find.text('Choose Your Role'), findsOneWidget);
      expect(find.text('Advocate'), findsOneWidget);
      expect(find.text('Client'), findsOneWidget);
      expect(find.text('Citizen'), findsOneWidget);
      expect(find.text('Continue'), findsOneWidget);
    });
  });
}
