import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:nyaysetu/l10n/app_localizations.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/localization/locale_provider.dart';
import '../../../core/theme/app_typography.dart';
import '../../../core/widgets/luxury_cards.dart';
import '../../../core/widgets/nyaysetu_emblem.dart';
import '../../../core/widgets/responsive_layout.dart';

class CitizenDashboardScreen extends ConsumerStatefulWidget {
  const CitizenDashboardScreen({super.key});

  @override
  ConsumerState<CitizenDashboardScreen> createState() => _CitizenDashboardScreenState();
}

class _CitizenDashboardScreenState extends ConsumerState<CitizenDashboardScreen> {
  final TextEditingController _searchController = TextEditingController();

  final List<Map<String, dynamic>> _legalDomains = [
    {
      'title': 'Constitution of India',
      'mr': 'भारताचे संविधान',
      'hi': 'भारत का संविधान',
      'icon': Icons.account_balance,
      'route': '/constitution',
    },
    {
      'title': 'Criminal Law (BNS)',
      'mr': 'फौजदारी कायदा (BNS)',
      'hi': 'आपराधिक कानून (BNS)',
      'icon': Icons.gavel,
      'route': '/acts-browser',
    },
    {
      'title': 'Civil Rights & Courts',
      'mr': 'दिवाणी हक्क व न्यायालये',
      'hi': 'नागरिक अधिकार व न्यायालय',
      'icon': Icons.balance,
      'route': '/acts-browser',
    },
    {
      'title': 'Women & Child Rights',
      'mr': 'महिला व बाल हक्क',
      'hi': 'महिला एवं बाल अधिकार',
      'icon': Icons.family_restroom,
      'route': '/acts-browser',
    },
    {
      'title': 'Cyber & IT Crime',
      'mr': 'सायबर व माहिती तंत्रज्ञान',
      'hi': 'साइबर एवं आईटी कानून',
      'icon': Icons.security,
      'route': '/acts-browser',
    },
    {
      'title': 'Consumer Protection',
      'mr': 'ग्राहक संरक्षण हक्क',
      'hi': 'उपभोक्ता संरक्षण अधिकार',
      'icon': Icons.shopping_bag,
      'route': '/acts-browser',
    },
    {
      'title': 'Property & RERA',
      'mr': 'मालमत्ता व महसूल कायदा',
      'hi': 'संपत्ति एवं रेरा कानून',
      'icon': Icons.home_work,
      'route': '/acts-browser',
    },
    {
      'title': 'Labour & Employment',
      'mr': 'कामगार कल्याण व हक्क',
      'hi': 'श्रम एवं रोजगार अधिकार',
      'icon': Icons.engineering,
      'route': '/acts-browser',
    },
    {
      'title': 'Right to Information',
      'mr': 'माहितीचा अधिकार (RTI)',
      'hi': 'सूचना का अधिकार (RTI)',
      'icon': Icons.info_outline,
      'route': '/acts-browser',
    },
    {
      'title': 'Motor Vehicle & Traffic',
      'mr': 'वाहतूक व मोटार वाहन',
      'hi': 'मोटर वाहन एवं यातायात',
      'icon': Icons.directions_car,
      'route': '/acts-browser',
    },
    {
      'title': 'Senior Citizen Rights',
      'mr': 'ज्येष्ठ नागरिक हक्क',
      'hi': 'वरिष्ठ नागरिक अधिकार',
      'icon': Icons.elderly,
      'route': '/acts-browser',
    },
    {
      'title': 'Free Legal Aid (NALSA)',
      'mr': 'विनामूल्य विधी सहाय्य',
      'hi': 'निःशुल्क विधिक सहायता',
      'icon': Icons.handshake,
      'route': '/lawyer-directory',
    },
  ];

  void _callHelpline(String number) async {
    final uri = Uri.parse('tel:$number');
    if (await canLaunchUrl(uri)) {
      await launchUrl(uri);
    }
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context)!;
    final langCode = ref.watch(localeProvider).languageCode;

    return Scaffold(
      backgroundColor: AppColors.warmIvory,
      body: SafeArea(
        child: ResponsiveContainer(
          maxWidth: 900,
          child: SingleChildScrollView(
            padding: const EdgeInsets.only(bottom: 90),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Header Banner
                Container(
                  padding: const EdgeInsets.fromLTRB(20, 20, 20, 24),
                  decoration: const BoxDecoration(
                    color: AppColors.primaryNavy,
                    borderRadius: BorderRadius.only(
                      bottomLeft: Radius.circular(24),
                      bottomRight: Radius.circular(24),
                    ),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Wrap(
                        alignment: WrapAlignment.spaceBetween,
                        crossAxisAlignment: WrapCrossAlignment.center,
                        spacing: 8,
                        runSpacing: 6,
                        children: [
                          Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              const NyaySetuEmblem(size: 36, showHalo: false),
                              const SizedBox(width: 8),
                              Text(
                                l10n.appTitle,
                                style: AppTypography.brandLatin(
                                  fontSize: 18,
                                  fontWeight: FontWeight.w700,
                                  color: AppColors.champagneGold,
                                ),
                              ),
                            ],
                          ),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                            decoration: BoxDecoration(
                              color: AppColors.champagneGold.withValues(alpha: 0.18),
                              borderRadius: BorderRadius.circular(16),
                            ),
                            child: Text(
                              l10n.citizenPortalTitle,
                              style: AppTypography.poppins(
                                fontSize: 10.5,
                                fontWeight: FontWeight.w700,
                                color: AppColors.champagneGoldLight,
                                height: 1.2,
                              ),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 18),
                      Text(
                        l10n.knowYourRights,
                        style: AppTypography.poppins(
                          fontSize: 20,
                          fontWeight: FontWeight.w700,
                          color: Colors.white,
                        ),
                      ),
                      const SizedBox(height: 6),
                      Text(
                        langCode == 'mr'
                            ? 'सोप्या भाषेत कायदे, नागरिकांचे हक्क आणि प्रमाणित वकील निर्देशिका'
                            : (langCode == 'hi'
                                ? 'सरल भाषा में कानून, नागरिक अधिकार और सत्यापित अधिवक्ता निर्देशिका'
                                : 'Simplified statutory guidance, citizen rights, and verified legal directory'),
                        style: AppTypography.poppins(
                          fontSize: 12.5,
                          color: AppColors.champagneGoldLight.withValues(alpha: 0.9),
                        ),
                      ),
                      const SizedBox(height: 16),

                      // Global Search Input
                      TextField(
                        controller: _searchController,
                        style: const TextStyle(color: Colors.black87),
                        decoration: InputDecoration(
                          filled: true,
                          fillColor: Colors.white,
                          hintText: l10n.searchLawsHint,
                          prefixIcon: const Icon(Icons.search, color: AppColors.primaryNavy),
                          suffixIcon: IconButton(
                            icon: const Icon(Icons.arrow_forward_rounded, color: AppColors.primaryNavy),
                            onPressed: () {
                              if (_searchController.text.trim().isNotEmpty) {
                                context.push('/acts-browser?q=${Uri.encodeComponent(_searchController.text.trim())}');
                              }
                            },
                          ),
                        ),
                        onSubmitted: (query) {
                          if (query.trim().isNotEmpty) {
                            context.push('/acts-browser?q=${Uri.encodeComponent(query.trim())}');
                          }
                        },
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 16),

                // Emergency Legal Helplines Bar
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                  child: Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: AppColors.statusError.withValues(alpha: 0.08),
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(color: AppColors.statusError.withValues(alpha: 0.3)),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            const Icon(Icons.emergency_rounded, size: 18, color: AppColors.statusError),
                            const SizedBox(width: 6),
                            Expanded(
                              child: Text(
                                l10n.emergencyHelpline,
                                style: AppTypography.poppins(
                                  fontSize: 12.5,
                                  fontWeight: FontWeight.w700,
                                  color: AppColors.statusError,
                                ),
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 10),
                        Wrap(
                          spacing: 8,
                          runSpacing: 8,
                          children: [
                            _buildHelplineButton(
                              langCode == 'mr'
                                  ? 'नालसा विधी सहाय्य'
                                  : (langCode == 'hi' ? 'नालसा विधिक सहायता' : 'NALSA Legal Aid'),
                              '15100',
                            ),
                            _buildHelplineButton(
                              langCode == 'mr'
                                  ? 'महिला हेल्पलाइन'
                                  : (langCode == 'hi' ? 'महिला हेल्पलाइन' : 'Women Helpline'),
                              '1091',
                            ),
                            _buildHelplineButton(
                              langCode == 'mr'
                                  ? 'सायबर गुन्हे'
                                  : (langCode == 'hi' ? 'साइबर अपराध' : 'Cybercrime'),
                              '1930',
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
                ),
                const SizedBox(height: 20),

                // Featured AI Assistant Callout
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                  child: LuxuryCard(
                    backgroundColor: AppColors.primaryNavy,
                    onTap: () => context.push('/ai-assistant'),
                    child: Row(
                      children: [
                        Container(
                          padding: const EdgeInsets.all(12),
                          decoration: BoxDecoration(
                            color: AppColors.champagneGold.withValues(alpha: 0.2),
                            shape: BoxShape.circle,
                          ),
                          child: const Icon(Icons.psychology_rounded, color: AppColors.champagneGold, size: 28),
                        ),
                        const SizedBox(width: 14),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                l10n.aiAssistant,
                                style: AppTypography.poppins(
                                  fontSize: 14.5,
                                  fontWeight: FontWeight.w700,
                                  color: Colors.white,
                                ),
                              ),
                              const SizedBox(height: 2),
                              Text(
                                langCode == 'mr'
                                    ? 'कायद्यांचे संदर्भ, तक्रार मार्गदर्शक व नागरिकांचे हक्क'
                                    : (langCode == 'hi'
                                        ? 'कानूनी संदर्भ, प्राथमिकी (FIR) मार्गदर्शिका व अधिकार'
                                        : 'Instant statutory citations, FIR checklist & rights guide'),
                                style: AppTypography.poppins(
                                  fontSize: 11.5,
                                  color: AppColors.champagneGoldLight,
                                ),
                              ),
                            ],
                          ),
                        ),
                        const Icon(Icons.arrow_forward_ios, size: 14, color: AppColors.champagneGold),
                      ],
                    ),
                  ),
                ),
                const SizedBox(height: 20),

                // Legal Categories Grid
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Expanded(
                            child: Text(
                              langCode == 'mr'
                                  ? 'कायदेशीर क्षेत्रे व वैधानिक हक्क'
                                  : (langCode == 'hi'
                                      ? 'कानूनी क्षेत्र और वैधानिक अधिकार'
                                      : 'Legal Domains & Statutory Rights'),
                              style: AppTypography.poppins(
                                fontSize: 14.5,
                                fontWeight: FontWeight.w700,
                                color: AppColors.primaryNavy,
                              ),
                            ),
                          ),
                          InkWell(
                            onTap: () => context.push('/legal-hub'),
                            child: Padding(
                              padding: const EdgeInsets.symmetric(horizontal: 4, vertical: 2),
                              child: Text(
                                langCode == 'mr' ? 'विधी केंद्र →' : (langCode == 'hi' ? 'विधिक केंद्र →' : 'Legal Hub →'),
                                style: AppTypography.poppins(
                                  fontSize: 12,
                                  fontWeight: FontWeight.w700,
                                  color: AppColors.royalBlue,
                                ),
                              ),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 12),
                      LayoutBuilder(
                        builder: (context, constraints) {
                          final crossAxisCount = constraints.maxWidth > 550 ? 4 : 3;
                          return GridView.builder(
                            shrinkWrap: true,
                            physics: const NeverScrollableScrollPhysics(),
                            itemCount: _legalDomains.length,
                            gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
                              crossAxisCount: crossAxisCount,
                              crossAxisSpacing: 8,
                              mainAxisSpacing: 8,
                              childAspectRatio: 0.82,
                            ),
                            itemBuilder: (context, index) {
                              final item = _legalDomains[index];
                              final domainTitle = langCode == 'mr'
                                  ? (item['mr'] as String)
                                  : (langCode == 'hi' ? (item['hi'] as String) : (item['title'] as String));

                              return InkWell(
                                onTap: () => context.push(item['route'] as String),
                                borderRadius: BorderRadius.circular(14),
                                child: Container(
                                  padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 8),
                                  decoration: BoxDecoration(
                                    color: Colors.white,
                                    borderRadius: BorderRadius.circular(14),
                                    border: Border.all(color: AppColors.borderGold.withValues(alpha: 0.4)),
                                    boxShadow: [
                                      BoxShadow(
                                        color: AppColors.primaryNavy.withValues(alpha: 0.04),
                                        blurRadius: 6,
                                        offset: const Offset(0, 2),
                                      ),
                                    ],
                                  ),
                                  child: Column(
                                    mainAxisAlignment: MainAxisAlignment.center,
                                    children: [
                                      Container(
                                        padding: const EdgeInsets.all(6),
                                        decoration: BoxDecoration(
                                          color: AppColors.primaryNavy.withValues(alpha: 0.08),
                                          shape: BoxShape.circle,
                                        ),
                                        child: Icon(item['icon'] as IconData, color: AppColors.primaryNavy, size: 20),
                                      ),
                                      const SizedBox(height: 6),
                                      Expanded(
                                        child: Center(
                                          child: Text(
                                            domainTitle,
                                            textAlign: TextAlign.center,
                                            maxLines: 2,
                                            overflow: TextOverflow.ellipsis,
                                            style: AppTypography.poppins(
                                              fontSize: 10.5,
                                              fontWeight: FontWeight.w600,
                                              color: AppColors.textPrimary,
                                              height: 1.2,
                                            ),
                                          ),
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                              );
                            },
                          );
                        },
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 24),

                // Legal Education & Awareness
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                  child: Row(
                    children: [
                      Expanded(
                        child: LuxuryCard(
                          onTap: () => context.push('/legal-education'),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              const Icon(Icons.school_rounded, color: AppColors.primaryNavy, size: 24),
                              const SizedBox(height: 8),
                              Text(
                                l10n.legalEducation,
                                style: AppTypography.poppins(fontWeight: FontWeight.w700, fontSize: 13),
                              ),
                              Text(
                                langCode == 'mr'
                                    ? 'मोफत अभ्यासक्रम व हक्क'
                                    : (langCode == 'hi' ? 'मुफ्त पाठ्यक्रम व अधिकार' : 'Free courses & rights'),
                                style: AppTypography.poppins(fontSize: 11, color: AppColors.textMuted),
                              ),
                            ],
                          ),
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: LuxuryCard(
                          onTap: () => context.push('/legal-news'),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              const Icon(Icons.newspaper_rounded, color: AppColors.champagneGoldDark, size: 24),
                              const SizedBox(height: 8),
                              Text(
                                l10n.legalNews,
                                style: AppTypography.poppins(fontWeight: FontWeight.w700, fontSize: 13),
                              ),
                              Text(
                                langCode == 'mr'
                                    ? 'सर्वोच्च न्यायालय निर्णय व कायदे'
                                    : (langCode == 'hi' ? 'न्यायालयीन निर्णय व कानून' : 'Court rulings & Acts'),
                                style: AppTypography.poppins(fontSize: 11, color: AppColors.textMuted),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildHelplineButton(String label, String number) {
    return InkWell(
      onTap: () => _callHelpline(number),
      borderRadius: BorderRadius.circular(8),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 5),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(8),
          border: Border.all(color: AppColors.statusError.withValues(alpha: 0.4)),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Icon(Icons.call, size: 12, color: AppColors.statusError),
            const SizedBox(width: 4),
            Flexible(
              child: Text(
                '$label: $number',
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: AppTypography.poppins(
                  fontSize: 10.5,
                  fontWeight: FontWeight.w700,
                  color: AppColors.statusError,
                  height: 1.2,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
