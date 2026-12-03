import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/localization/locale_provider.dart';
import '../../../core/theme/app_typography.dart';
import '../../../core/widgets/nyaysetu_emblem.dart';
import '../../../core/widgets/responsive_layout.dart';
import '../providers/auth_provider.dart';

class LanguageSelectionScreen extends ConsumerStatefulWidget {
  final bool isFromSettings;

  const LanguageSelectionScreen({
    super.key,
    this.isFromSettings = false,
  });

  @override
  ConsumerState<LanguageSelectionScreen> createState() => _LanguageSelectionScreenState();
}

class _LanguageSelectionScreenState extends ConsumerState<LanguageSelectionScreen> {
  String _selectedLangCode = 'en';

  final List<Map<String, dynamic>> _languages = [
    {
      'code': 'mr',
      'scriptChar': 'म',
      'title': {'mr': 'मराठी', 'hi': 'मराठी', 'en': 'Marathi'},
      'sub': {
        'mr': 'न्यायालयीन व विधी तंत्रज्ञान',
        'hi': 'न्यायिक एवं विधिक प्रौद्योगिकी',
        'en': 'Judicial & Legal Technology',
      },
    },
    {
      'code': 'hi',
      'scriptChar': 'अ',
      'title': {'mr': 'हिंदी', 'hi': 'हिंदी', 'en': 'Hindi'},
      'sub': {
        'mr': 'विधिक तंत्रज्ञान मंच',
        'hi': 'विधिक प्रौद्योगिकी मंच',
        'en': 'Legal Technology Platform',
      },
    },
    {
      'code': 'en',
      'scriptChar': 'A',
      'title': {'mr': 'इंग्रजी', 'hi': 'अंग्रेज़ी', 'en': 'English'},
      'sub': {
        'mr': 'भारतीय विधी तंत्रज्ञान व्यवस्था',
        'hi': 'भारतीय विधिक प्रौद्योगिकी तंत्र',
        'en': 'Indian Legal Technology Ecosystem',
      },
    },
  ];

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      final currentLocale = ref.read(localeProvider);
      setState(() {
        _selectedLangCode = currentLocale.languageCode;
      });
    });
  }

  void _onLanguageTap(String code) {
    setState(() {
      _selectedLangCode = code;
    });
    ref.read(localeProvider.notifier).setLocale(Locale(code));
  }

  void _handleContinue() async {
    await ref.read(localeProvider.notifier).setLocale(Locale(_selectedLangCode));
    await ref.read(authProvider.notifier).markLanguageSelected();

    if (!mounted) return;

    if (widget.isFromSettings) {
      context.pop();
    } else {
      context.go('/onboarding');
    }
  }

  String _getTitle() {
    if (_selectedLangCode == 'mr') return 'न्यायसेतू';
    if (_selectedLangCode == 'hi') return 'न्यायसेतू';
    return 'NYAYSETU';
  }

  String _getSubtitle() {
    if (_selectedLangCode == 'mr') return 'विधी तंत्रज्ञान व्यासपीठ';
    if (_selectedLangCode == 'hi') return 'विधिक प्रौद्योगिकी मंच';
    return 'Legal Technology Platform';
  }

  String _getPrompt() {
    if (_selectedLangCode == 'mr') return 'आपली पसंतीची भाषा निवडा';
    if (_selectedLangCode == 'hi') return 'अपनी पसंदीदा भाषा चुनें';
    return 'Select Your Preferred Language';
  }

  String _getSubPrompt() {
    if (_selectedLangCode == 'mr') return 'तुम्ही हे नंतर सेटिंग्जमधून कधीही बदलू शकता';
    if (_selectedLangCode == 'hi') return 'आप इसे बाद में सेटिंग्स से कभी भी बदल सकते हैं';
    return 'You can change this anytime from Settings';
  }

  String _getContinueLabel() {
    if (_selectedLangCode == 'mr') return 'पुढे चला';
    if (_selectedLangCode == 'hi') return 'आगे बढ़ें';
    return 'Continue';
  }

  @override
  Widget build(BuildContext context) {
    final isDevanagari = _selectedLangCode == 'mr' || _selectedLangCode == 'hi';

    return Scaffold(
      backgroundColor: AppColors.primaryNavy,
      body: SafeArea(
        child: ResponsiveContainer(
          maxWidth: 600,
          padding: const EdgeInsets.symmetric(horizontal: 20),
          child: Column(
            children: [
              const SizedBox(height: 32),
              // Logo & Emblem
              const NyaySetuEmblem(
                size: 90,
                primaryColor: AppColors.primaryNavyLight,
                accentColor: AppColors.champagneGold,
              ),
              const SizedBox(height: 20),
              Text(
                _getTitle(),
                style: isDevanagari
                    ? AppTypography.devanagariTitle(
                        fontSize: 30,
                        fontWeight: FontWeight.w700,
                        color: AppColors.champagneGold,
                      )
                    : AppTypography.brandLatin(
                        fontSize: 26,
                        fontWeight: FontWeight.w800,
                        color: Colors.white,
                        letterSpacing: 2.0,
                      ),
              ),
              const SizedBox(height: 6),
              Text(
                _getSubtitle(),
                style: AppTypography.poppins(
                  fontSize: 13,
                  fontWeight: FontWeight.w500,
                  color: AppColors.champagneGoldLight.withOpacity(0.85),
                  letterSpacing: 0.5,
                ),
              ),
              const SizedBox(height: 36),

              // Title Prompt
              Text(
                _getPrompt(),
                textAlign: TextAlign.center,
                style: AppTypography.poppins(
                  fontSize: 16,
                  fontWeight: FontWeight.w600,
                  color: Colors.white,
                  height: 1.35,
                ),
              ),
              const SizedBox(height: 4),
              Text(
                _getSubPrompt(),
                textAlign: TextAlign.center,
                style: AppTypography.poppins(
                  fontSize: 12,
                  color: AppColors.textMuted,
                  height: 1.25,
                ),
              ),
              const SizedBox(height: 24),

              // Language Cards
              Expanded(
                child: ListView.separated(
                  physics: const BouncingScrollPhysics(),
                  itemCount: _languages.length,
                  separatorBuilder: (_, __) => const SizedBox(height: 14),
                  itemBuilder: (context, index) {
                    final item = _languages[index];
                    final isSelected = _selectedLangCode == item['code'];
                    final titleMap = item['title'] as Map<String, String>;
                    final subMap = item['sub'] as Map<String, String>;

                    final title = titleMap[_selectedLangCode] ?? titleMap['en']!;
                    final sub = subMap[_selectedLangCode] ?? subMap['en']!;

                    return InkWell(
                      onTap: () => _onLanguageTap(item['code'] as String),
                      borderRadius: BorderRadius.circular(16),
                      child: AnimatedContainer(
                        duration: const Duration(milliseconds: 250),
                        padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
                        decoration: BoxDecoration(
                          color: isSelected
                              ? AppColors.champagneGold.withOpacity(0.15)
                              : AppColors.primaryNavyLight.withOpacity(0.6),
                          borderRadius: BorderRadius.circular(16),
                          border: Border.all(
                            color: isSelected ? AppColors.champagneGold : AppColors.borderGold.withOpacity(0.2),
                            width: isSelected ? 1.8 : 0.8,
                          ),
                          boxShadow: isSelected
                              ? [
                                  BoxShadow(
                                    color: AppColors.champagneGold.withOpacity(0.2),
                                    blurRadius: 12,
                                    offset: const Offset(0, 3),
                                  ),
                                ]
                              : null,
                        ),
                        child: Row(
                          children: [
                            Container(
                              width: 44,
                              height: 44,
                              decoration: BoxDecoration(
                                color: isSelected
                                    ? AppColors.champagneGold.withOpacity(0.22)
                                    : Colors.white.withOpacity(0.06),
                                borderRadius: BorderRadius.circular(12),
                                border: Border.all(
                                  color: isSelected
                                      ? AppColors.champagneGold
                                      : AppColors.champagneGold.withOpacity(0.3),
                                  width: 1.2,
                                ),
                              ),
                              alignment: Alignment.center,
                              child: Text(
                                item['scriptChar'] as String,
                                style: AppTypography.poppins(
                                  fontSize: 19,
                                  fontWeight: FontWeight.w700,
                                  color: isSelected
                                      ? AppColors.champagneGoldLight
                                      : AppColors.champagneGold,
                                  height: 1.2,
                                ),
                              ),
                            ),
                            const SizedBox(width: 16),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    title,
                                    style: AppTypography.poppins(
                                      fontSize: 18,
                                      fontWeight: FontWeight.w700,
                                      color: isSelected ? AppColors.champagneGoldLight : Colors.white,
                                      height: 1.35,
                                    ),
                                  ),
                                  Text(
                                    sub,
                                    style: AppTypography.poppins(
                                      fontSize: 12,
                                      color: isSelected ? Colors.white70 : AppColors.textMuted,
                                      height: 1.3,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                            if (isSelected)
                              const Icon(
                                Icons.check_circle_rounded,
                                color: AppColors.champagneGold,
                                size: 24,
                              )
                            else
                              Icon(
                                Icons.circle_outlined,
                                color: Colors.white.withOpacity(0.3),
                                size: 22,
                              ),
                          ],
                        ),
                      ),
                    );
                  },
                ),
              ),

              // Continue Button
              Padding(
                padding: const EdgeInsets.symmetric(vertical: 20),
                child: SizedBox(
                  width: double.infinity,
                  height: 52,
                  child: ElevatedButton(
                    onPressed: _handleContinue,
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppColors.champagneGold,
                      foregroundColor: AppColors.primaryNavy,
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(14),
                      ),
                      elevation: 4,
                    ),
                    child: Text(
                      _getContinueLabel(),
                      style: AppTypography.poppins(
                        fontSize: 16,
                        fontWeight: FontWeight.w700,
                        height: 1.25,
                      ),
                    ),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
