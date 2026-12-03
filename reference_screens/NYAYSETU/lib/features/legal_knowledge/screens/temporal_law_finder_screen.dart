import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/localization/locale_provider.dart';
import '../../../core/theme/app_typography.dart';
import '../../../core/widgets/responsive_layout.dart';
import '../services/legal_temporal_engine.dart';

class TemporalLawFinderScreen extends ConsumerStatefulWidget {
  const TemporalLawFinderScreen({super.key});

  @override
  ConsumerState<TemporalLawFinderScreen> createState() => _TemporalLawFinderScreenState();
}

class _TemporalLawFinderScreenState extends ConsumerState<TemporalLawFinderScreen> {
  DateTime _selectedDate = DateTime.now();
  late TemporalApplicabilityResult _result;
  String _conversionSearch = '';

  @override
  void initState() {
    super.initState();
    _result = LegalTemporalEngine.evaluateIncidentDate(_selectedDate);
  }

  void _onDatePicked(DateTime date) {
    setState(() {
      _selectedDate = date;
      _result = LegalTemporalEngine.evaluateIncidentDate(date);
    });
  }

  Future<void> _showDatePicker() async {
    final picked = await showDatePicker(
      context: context,
      initialDate: _selectedDate,
      firstDate: DateTime(1950, 1, 1),
      lastDate: DateTime.now().add(const Duration(days: 365)),
      builder: (context, child) {
        return Theme(
          data: Theme.of(context).copyWith(
            colorScheme: const ColorScheme.light(
              primary: AppColors.primaryNavy,
              onPrimary: Colors.white,
              surface: Colors.white,
              onSurface: AppColors.primaryNavy,
            ),
          ),
          child: child!,
        );
      },
    );

    if (picked != null) {
      _onDatePicked(picked);
    }
  }

  @override
  Widget build(BuildContext context) {
    final currentLocale = ref.watch(localeProvider);
    final langCode = currentLocale.languageCode;
    final dateFormatted = DateFormat('dd MMMM yyyy').format(_selectedDate);

    final filteredTransitions = _result.transitions.where((t) {
      final q = _conversionSearch.trim().toLowerCase();
      return q.isEmpty ||
          t.oldProvision.toLowerCase().contains(q) ||
          t.newProvision.toLowerCase().contains(q) ||
          t.subjectEn.toLowerCase().contains(q) ||
          t.subjectHi.toLowerCase().contains(q) ||
          t.subjectMr.toLowerCase().contains(q);
    }).toList();

    return Scaffold(
      backgroundColor: AppColors.warmIvory,
      appBar: AppBar(
        title: Text(langCode == 'mr'
            ? 'तारीख व कायद्याची लागूता'
            : (langCode == 'hi' ? 'तारीख एवं कानून प्रयोज्यता' : 'Applicable Law & Version Selector')),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_ios_new, size: 18),
          onPressed: () => context.pop(),
        ),
      ),
      body: ResponsiveContainer(
        maxWidth: 850,
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Header Card
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  gradient: AppColors.navyGradient,
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: AppColors.champagneGold, width: 0.8),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      langCode == 'mr'
                          ? 'घटनेच्या तारखेनुसार कोणता कायदा लागू होतो?'
                          : (langCode == 'hi'
                              ? 'घटना की तारीख के अनुसार कौन सा कानून लागू होगा?'
                              : 'WHICH LAW APPLIES TO YOUR CASE?'),
                      style: AppTypography.brandLatin(
                        fontSize: 13,
                        fontWeight: FontWeight.w800,
                        color: AppColors.champagneGold,
                        letterSpacing: 0.6,
                      ),
                    ),
                    const SizedBox(height: 6),
                    Text(
                      langCode == 'mr'
                          ? '१ जुलै २०२४ च्या आधी घडलेल्या गुन्ह्यांसाठी IPC १८६० व CrPC १९७३ च लागू राहील (कलम २०(१) घटनात्मक हमी). १ जुलै २०२४ नंतरच्या घटनांवर BNS २०२३ लागू होईल.'
                          : 'Offences committed on or before 30 June 2024 are strictly governed by IPC 1860 & CrPC 1973 (Article 20(1) safeguard). Incidents on or after 1 July 2024 fall under BNS 2023.',
                      style: AppTypography.poppins(fontSize: 11.5, color: Colors.white.withValues(alpha: 0.9), height: 1.4),
                    ),
                  ],
                ),
              ),

              const SizedBox(height: 16),

              // Interactive Date Selector Card
              Container(
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(14),
                  border: Border.all(color: AppColors.borderGold),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      langCode == 'mr' ? 'घटनेची तारीख निवडा (Date of Incident)' : 'Select Incident / Cause of Action Date',
                      style: AppTypography.poppins(fontSize: 12, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
                    ),
                    const SizedBox(height: 10),
                    Row(
                      children: [
                        Expanded(
                          child: InkWell(
                            onTap: _showDatePicker,
                            child: Container(
                              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
                              decoration: BoxDecoration(
                                color: AppColors.warmIvory,
                                borderRadius: BorderRadius.circular(10),
                                border: Border.all(color: AppColors.champagneGold),
                              ),
                              child: Row(
                                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                children: [
                                  Row(
                                    children: [
                                      const Icon(Icons.calendar_today, size: 16, color: AppColors.primaryNavy),
                                      const SizedBox(width: 10),
                                      Text(
                                        dateFormatted,
                                        style: AppTypography.poppins(fontSize: 13, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
                                      ),
                                    ],
                                  ),
                                  const Icon(Icons.arrow_drop_down, color: AppColors.primaryNavy),
                                ],
                              ),
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 10),

                    // Quick Preset Buttons
                    Row(
                      children: [
                        Expanded(
                          child: OutlinedButton(
                            style: OutlinedButton.styleFrom(
                              side: BorderSide(
                                color: !_result.isNewCriminalLawApplicable ? Colors.deepOrange : AppColors.borderGold,
                              ),
                              backgroundColor: !_result.isNewCriminalLawApplicable
                                  ? Colors.deepOrange.withValues(alpha: 0.08)
                                  : Colors.transparent,
                            ),
                            onPressed: () => _onDatePicked(DateTime(2023, 10, 15)),
                            child: Text(
                              langCode == 'mr' ? '१ जुलै २०२४ पूर्वी (उदा. २०२३)' : 'Pre-July 2024 (e.g. 2023)',
                              style: AppTypography.poppins(
                                fontSize: 10.5,
                                fontWeight: FontWeight.w600,
                                color: !_result.isNewCriminalLawApplicable ? Colors.deepOrange : AppColors.primaryNavy,
                              ),
                              textAlign: TextAlign.center,
                            ),
                          ),
                        ),
                        const SizedBox(width: 8),
                        Expanded(
                          child: OutlinedButton(
                            style: OutlinedButton.styleFrom(
                              side: BorderSide(
                                color: _result.isNewCriminalLawApplicable ? AppColors.statusSuccess : AppColors.borderGold,
                              ),
                              backgroundColor: _result.isNewCriminalLawApplicable
                                  ? AppColors.statusSuccess.withValues(alpha: 0.08)
                                  : Colors.transparent,
                            ),
                            onPressed: () => _onDatePicked(DateTime.now()),
                            child: Text(
                              langCode == 'mr' ? '१ जुलै २०२४ नंतर (सध्याचा)' : 'Post-July 2024 (Today)',
                              style: AppTypography.poppins(
                                fontSize: 10.5,
                                fontWeight: FontWeight.w600,
                                color: _result.isNewCriminalLawApplicable ? AppColors.statusSuccess : AppColors.primaryNavy,
                              ),
                              textAlign: TextAlign.center,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),

              const SizedBox(height: 16),

              // Evaluation Result Banner
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: _result.isNewCriminalLawApplicable
                      ? AppColors.statusSuccess.withValues(alpha: 0.1)
                      : Colors.deepOrange.withValues(alpha: 0.1),
                  borderRadius: BorderRadius.circular(14),
                  border: Border.all(
                    color: _result.isNewCriminalLawApplicable ? AppColors.statusSuccess : Colors.deepOrange,
                  ),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Icon(
                          _result.isNewCriminalLawApplicable ? Icons.check_circle : Icons.history,
                          color: _result.isNewCriminalLawApplicable ? AppColors.statusSuccess : Colors.deepOrange,
                          size: 20,
                        ),
                        const SizedBox(width: 8),
                        Expanded(
                          child: Text(
                            langCode == 'mr'
                                ? _result.statusLabelMr
                                : (langCode == 'hi' ? _result.statusLabelHi : _result.statusLabelEn),
                            style: AppTypography.poppins(
                              fontSize: 12.5,
                              fontWeight: FontWeight.w800,
                              color: _result.isNewCriminalLawApplicable ? AppColors.statusSuccess : Colors.deepOrange,
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 10),
                    Text(
                      '• Substantive Penal Code: ${_result.substantiveLawName}',
                      style: AppTypography.poppins(fontSize: 12, fontWeight: FontWeight.w600, color: AppColors.primaryNavy),
                    ),
                    const SizedBox(height: 3),
                    Text(
                      '• Criminal Procedure Code: ${_result.proceduralLawName}',
                      style: AppTypography.poppins(fontSize: 12, fontWeight: FontWeight.w600, color: AppColors.primaryNavy),
                    ),
                    const SizedBox(height: 3),
                    Text(
                      '• Law of Evidence: ${_result.evidenceLawName}',
                      style: AppTypography.poppins(fontSize: 12, fontWeight: FontWeight.w600, color: AppColors.primaryNavy),
                    ),
                    const SizedBox(height: 10),
                    Container(
                      padding: const EdgeInsets.all(10),
                      decoration: BoxDecoration(
                        color: Colors.white,
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: Text(
                        langCode == 'mr'
                            ? _result.constitutionalPrincipleMr
                            : (langCode == 'hi' ? _result.constitutionalPrincipleHi : _result.constitutionalPrincipleEn),
                        style: AppTypography.poppins(fontSize: 11, color: AppColors.textPrimary, height: 1.4),
                      ),
                    ),
                  ],
                ),
              ),

              const SizedBox(height: 20),

              // IPC vs BNS Section Conversion Table
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    langCode == 'mr' ? 'कलम रूपांतरण तक्ता (IPC ↔ BNS)' : 'SECTION TRANSITION DIRECTORY (IPC ↔ BNS)',
                    style: AppTypography.brandLatin(
                      fontSize: 12,
                      fontWeight: FontWeight.w800,
                      color: AppColors.primaryNavy,
                      letterSpacing: 0.6,
                    ),
                  ),
                  Text(
                    '${_result.transitions.length} Mappings',
                    style: AppTypography.poppins(fontSize: 11, color: AppColors.textMuted),
                  ),
                ],
              ),
              const SizedBox(height: 10),

              // Search Conversion
              TextField(
                onChanged: (val) => setState(() => _conversionSearch = val),
                decoration: InputDecoration(
                  hintText: langCode == 'mr'
                      ? 'शोधा: "302", "103", "Murder", "FIR"...'
                      : 'Search transitions (e.g. 302, 103, murder, FIR)...',
                  hintStyle: AppTypography.poppins(fontSize: 12, color: AppColors.textMuted),
                  prefixIcon: const Icon(Icons.search, size: 18),
                  filled: true,
                  fillColor: Colors.white,
                  border: OutlineInputBorder(borderRadius: BorderRadius.circular(10), borderSide: const BorderSide(color: AppColors.borderGold)),
                  contentPadding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                ),
              ),
              const SizedBox(height: 10),

              // Transitions List
              ListView.separated(
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                itemCount: filteredTransitions.length,
                separatorBuilder: (_, __) => const SizedBox(height: 8),
                itemBuilder: (context, idx) {
                  final t = filteredTransitions[idx];
                  return Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(color: AppColors.borderGold),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                              decoration: BoxDecoration(
                                color: Colors.deepOrange.withValues(alpha: 0.1),
                                borderRadius: BorderRadius.circular(6),
                              ),
                              child: Text(
                                t.oldProvision,
                                style: AppTypography.poppins(fontSize: 11, fontWeight: FontWeight.w700, color: Colors.deepOrange),
                              ),
                            ),
                            const Icon(Icons.arrow_forward, size: 16, color: AppColors.champagneGoldDark),
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                              decoration: BoxDecoration(
                                color: AppColors.statusSuccess.withValues(alpha: 0.1),
                                borderRadius: BorderRadius.circular(6),
                              ),
                              child: Text(
                                t.newProvision,
                                style: AppTypography.poppins(fontSize: 11, fontWeight: FontWeight.w700, color: AppColors.statusSuccess),
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 8),
                        Text(
                          langCode == 'mr'
                              ? t.subjectMr
                              : (langCode == 'hi' ? t.subjectHi : t.subjectEn),
                          style: AppTypography.poppins(fontSize: 12.5, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
                        ),
                        const SizedBox(height: 3),
                        Text(
                          t.notes,
                          style: AppTypography.poppins(fontSize: 11, color: AppColors.textMuted),
                        ),
                      ],
                    ),
                  );
                },
              ),
            ],
          ),
        ),
      ),
    );
  }
}
