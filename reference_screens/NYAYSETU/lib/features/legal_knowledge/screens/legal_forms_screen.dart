import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:share_plus/share_plus.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/localization/locale_provider.dart';
import '../../../core/theme/app_typography.dart';
import '../../../core/widgets/responsive_layout.dart';
import '../models/legal_form_model.dart';
import '../providers/legal_knowledge_provider.dart';

class LegalFormsScreen extends ConsumerWidget {
  const LegalFormsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final currentLocale = ref.watch(localeProvider);
    final langCode = currentLocale.languageCode;
    final forms = ref.watch(statutoryFormsProvider);
    final definitions = ref.watch(legalDefinitionsProvider);

    return Scaffold(
      backgroundColor: AppColors.warmIvory,
      appBar: AppBar(
        title: Text(langCode == 'mr'
            ? 'अधिकृत कायदेशीर नमुने व संज्ञा'
            : (langCode == 'hi' ? 'वैधानिक प्रारूप एवं शब्दावली' : 'Statutory Forms & Legal Terms')),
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
              // Header Banner
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  gradient: AppColors.navyGradient,
                  borderRadius: BorderRadius.circular(14),
                  border: Border.all(color: AppColors.champagneGold, width: 0.8),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      langCode == 'mr'
                          ? 'अधिकृत वैधानिक नमुने (STATUTORY FORMS)'
                          : 'OFFICIAL STATUTORY LEGAL FORMATS',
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
                          ? 'संसदेने व शासकीय नियमांन्वये विहित केलेले अधिकृत अर्ज नमुने (Zero FIR, e-Daakhil, RTI, Sec 138 Notice).'
                          : 'Government-notified legal templates prescribed under BNSS, COPRA, RTI, and Negotiable Instruments Act.',
                      style: AppTypography.poppins(fontSize: 11.5, color: Colors.white70, height: 1.35),
                    ),
                  ],
                ),
              ),

              const SizedBox(height: 18),

              // Forms List
              ...forms.map((f) => _buildFormCard(context, f, langCode)),

              const SizedBox(height: 20),

              // Legal Definitions / Statutory Glossary Section
              Text(
                langCode == 'mr'
                    ? 'महत्त्वाच्या कायदेशीर संज्ञा (STATUTORY DEFINITIONS)'
                    : 'CORE STATUTORY LEGAL DEFINITIONS',
                style: AppTypography.brandLatin(
                  fontSize: 12,
                  fontWeight: FontWeight.w800,
                  color: AppColors.primaryNavy,
                  letterSpacing: 0.6,
                ),
              ),
              const SizedBox(height: 10),

              ...definitions.map((d) => Container(
                    margin: const EdgeInsets.only(bottom: 10),
                    padding: const EdgeInsets.all(14),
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
                            Text(
                              d.getTerm(langCode),
                              style: AppTypography.poppins(
                                fontSize: 13.5,
                                fontWeight: FontWeight.w700,
                                color: AppColors.primaryNavy,
                              ),
                            ),
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2.5),
                              decoration: BoxDecoration(
                                color: AppColors.primaryNavy.withValues(alpha: 0.08),
                                borderRadius: BorderRadius.circular(6),
                              ),
                              child: Text(
                                d.sectionNumber,
                                style: AppTypography.poppins(
                                  fontSize: 10,
                                  fontWeight: FontWeight.w700,
                                  color: AppColors.primaryNavy,
                                ),
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 4),
                        Text(
                          'Act: ${d.actName}',
                          style: AppTypography.poppins(fontSize: 10.5, color: AppColors.textMuted),
                        ),
                        const SizedBox(height: 6),
                        Text(
                          d.getExplanation(langCode),
                          style: AppTypography.poppins(
                            fontSize: 12,
                            color: AppColors.textPrimary,
                            height: 1.4,
                          ),
                        ),
                      ],
                    ),
                  )),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildFormCard(BuildContext context, LegalFormModel form, String langCode) {
    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: AppColors.borderGold),
        boxShadow: [
          BoxShadow(
            color: AppColors.primaryNavy.withValues(alpha: 0.04),
            blurRadius: 8,
            offset: const Offset(0, 2),
          ),
        ],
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
                  color: AppColors.champagneGold.withValues(alpha: 0.2),
                  borderRadius: BorderRadius.circular(6),
                ),
                child: Text(
                  form.formNumber,
                  style: AppTypography.poppins(fontSize: 10.5, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
                ),
              ),
              Text(
                form.statutoryProvision,
                style: AppTypography.poppins(fontSize: 10.5, color: AppColors.textMuted),
              ),
            ],
          ),
          const SizedBox(height: 8),
          Text(
            form.getTitle(langCode),
            style: AppTypography.poppins(fontSize: 14, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
          ),
          const SizedBox(height: 4),
          Text(
            form.getPurpose(langCode),
            style: AppTypography.poppins(fontSize: 11.5, color: AppColors.textSecondary, height: 1.35),
          ),
          const SizedBox(height: 10),

          // Mandatory fields chips
          if (form.mandatoryFields.isNotEmpty) ...[
            Text(
              langCode == 'mr' ? 'आवश्यक तपशील:' : 'Mandatory Details Required:',
              style: AppTypography.poppins(fontSize: 10.5, fontWeight: FontWeight.w600, color: AppColors.primaryNavy),
            ),
            const SizedBox(height: 4),
            Wrap(
              spacing: 6,
              runSpacing: 4,
              children: form.mandatoryFields
                  .map((f) => Container(
                        padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2),
                        decoration: BoxDecoration(
                          color: AppColors.warmIvory,
                          borderRadius: BorderRadius.circular(5),
                          border: Border.all(color: AppColors.borderGold),
                        ),
                        child: Text(f, style: AppTypography.poppins(fontSize: 10, color: AppColors.textSecondary)),
                      ))
                  .toList(),
            ),
            const SizedBox(height: 10),
          ],

          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                'Source: ${form.officialSource}',
                style: AppTypography.poppins(fontSize: 10, color: AppColors.textMuted),
              ),
              Row(
                children: [
                  IconButton(
                    icon: const Icon(Icons.share, size: 18, color: AppColors.primaryNavy),
                    tooltip: 'Share Template',
                    onPressed: () {
                      Share.share(
                        'NYAYSETU OFFICIAL FORM TEMPLATE\n'
                        '${form.titleEn} (${form.formNumber})\n'
                        'Statutory Reference: ${form.statutoryProvision}\n'
                        'Purpose: ${form.purposeEn}\n'
                        'Official Portal: ${form.officialDownloadUrl}',
                      );
                    },
                  ),
                  IconButton(
                    icon: const Icon(Icons.download, size: 18, color: AppColors.champagneGoldDark),
                    tooltip: 'Download Official Format',
                    onPressed: () async {
                      final uri = Uri.parse(form.officialDownloadUrl);
                      if (await canLaunchUrl(uri)) launchUrl(uri);
                    },
                  ),
                ],
              ),
            ],
          ),
        ],
      ),
    );
  }
}
