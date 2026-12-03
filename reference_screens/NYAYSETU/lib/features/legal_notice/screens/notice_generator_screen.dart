import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:uuid/uuid.dart';
import 'package:nyaysetu/l10n/app_localizations.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_constants.dart';
import '../../../core/localization/locale_provider.dart';
import '../../../core/theme/app_typography.dart';
import '../../../core/widgets/responsive_layout.dart';
import '../models/legal_notice_model.dart';
import '../providers/legal_notice_provider.dart';

class NoticeGeneratorScreen extends ConsumerStatefulWidget {
  const NoticeGeneratorScreen({super.key});

  @override
  ConsumerState<NoticeGeneratorScreen> createState() => _NoticeGeneratorScreenState();
}

class _NoticeGeneratorScreenState extends ConsumerState<NoticeGeneratorScreen> {
  final _formKey = GlobalKey<FormState>();

  String _selectedNoticeType = AppConstants.noticeTypes.first;
  final _senderNameController = TextEditingController(text: 'Sunil Patil');
  final _senderAddressController = TextEditingController(text: 'Flat 402, Shivneri CHS, Kothrud, Pune 411038');
  final _senderMobileController = TextEditingController(text: '+91 98200 12345');

  final _recipientNameController = TextEditingController();
  final _recipientAddressController = TextEditingController();

  final _advocateNameController = TextEditingController(text: 'Adv. Rajeshwar Rao');
  final _barEnrollmentController = TextEditingController(text: 'MAH/4829/2012');

  final _factsController = TextEditingController();
  final _claimAmountController = TextEditingController();
  int _curePeriodDays = 15;

  @override
  void dispose() {
    _senderNameController.dispose();
    _senderAddressController.dispose();
    _senderMobileController.dispose();
    _recipientNameController.dispose();
    _recipientAddressController.dispose();
    _advocateNameController.dispose();
    _barEnrollmentController.dispose();
    _factsController.dispose();
    _claimAmountController.dispose();
    super.dispose();
  }

  void _generateDraft() {
    if (!_formKey.currentState!.validate()) return;

    final notice = LegalNoticeModel(
      id: const Uuid().v4(),
      noticeType: _selectedNoticeType,
      senderName: _senderNameController.text.trim(),
      senderAddress: _senderAddressController.text.trim(),
      senderMobile: _senderMobileController.text.trim(),
      recipientName: _recipientNameController.text.trim(),
      recipientAddress: _recipientAddressController.text.trim(),
      advocateName: _advocateNameController.text.trim(),
      barEnrollment: _barEnrollmentController.text.trim(),
      facts: _factsController.text.trim(),
      claimAmount: _claimAmountController.text.trim(),
      curePeriodDays: _curePeriodDays,
      createdDate: DateTime.now(),
      status: 'Draft',
    );

    ref.read(legalNoticeProvider.notifier).addNotice(notice);
    context.push('/notice-preview', extra: notice);
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context)!;
    final langCode = ref.watch(localeProvider).languageCode;

    return Scaffold(
      backgroundColor: AppColors.warmIvory,
      appBar: AppBar(
        title: Text(l10n.legalNoticeGenerator),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_ios_new, size: 18),
          onPressed: () => context.pop(),
        ),
      ),
      body: ResponsiveContainer(
        maxWidth: 750,
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(16),
          child: Form(
            key: _formKey,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Statutory Verification Warning Banner
                Container(
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: AppColors.champagneGold.withValues(alpha: 0.12),
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: AppColors.champagneGoldDark, width: 1),
                  ),
                  child: Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Icon(Icons.gavel_rounded, color: AppColors.champagneGoldDark, size: 24),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              langCode == 'mr'
                                  ? 'वकील पडताळणी आवश्यक'
                                  : (langCode == 'hi' ? 'अधिवक्ता समीक्षा आवश्यक' : 'Mandatory Advocate Review Notice'),
                              style: AppTypography.poppins(
                                fontSize: 13,
                                fontWeight: FontWeight.w700,
                                color: AppColors.primaryNavy,
                                height: 1.25,
                              ),
                            ),
                            const SizedBox(height: 2),
                            Text(
                              langCode == 'mr'
                                  ? 'कायदेशीर नोटीस हे न्यायालयात पुरावा म्हणून ग्राह्य मानले जाते. पाठवण्यापूर्वी नोंदणीकृत वकिलांकडून तपासणी करणे आवश्यक आहे.'
                                  : (langCode == 'hi'
                                      ? 'कानूनी नोटिस न्यायालय में साक्ष्य माना जाता है। प्रेषण से पूर्व पंजीकृत अधिवक्ता द्वारा समीक्षा अनिवार्य है।'
                                      : 'Draft notices generated on NyaySetu are template-driven assistance. An Indian legal notice carries evidentiary consequences and must be verified by an Advocate.'),
                              style: AppTypography.poppins(
                                fontSize: 11.5,
                                color: AppColors.textSecondary,
                                height: 1.4,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 20),

                _buildHeading(l10n.category),
                const SizedBox(height: 8),
                DropdownButtonFormField<String>(
                  initialValue: _selectedNoticeType,
                  decoration: InputDecoration(labelText: l10n.category),
                  items: AppConstants.noticeTypes
                      .map((t) => DropdownMenuItem(value: t, child: Text(t, style: AppTypography.poppins(fontSize: 13))))
                      .toList(),
                  onChanged: (val) => setState(() => _selectedNoticeType = val!),
                ),
                const SizedBox(height: 20),

                _buildHeading(l10n.senderDetails),
                const SizedBox(height: 8),
                TextFormField(
                  controller: _senderNameController,
                  decoration: InputDecoration(labelText: '${l10n.petitioner} *'),
                  validator: (v) => v == null || v.isEmpty ? l10n.petitioner : null,
                ),
                const SizedBox(height: 10),
                TextFormField(
                  controller: _senderAddressController,
                  decoration: InputDecoration(labelText: '${l10n.district} / Address *'),
                  validator: (v) => v == null || v.isEmpty ? l10n.district : null,
                ),
                const SizedBox(height: 10),
                TextFormField(
                  controller: _senderMobileController,
                  keyboardType: TextInputType.phone,
                  decoration: InputDecoration(labelText: l10n.mobileNumber),
                ),
                const SizedBox(height: 20),

                _buildHeading(l10n.recipientDetails),
                const SizedBox(height: 8),
                TextFormField(
                  controller: _recipientNameController,
                  decoration: InputDecoration(
                    labelText: '${l10n.respondent} *',
                    hintText: 'e.g. Acme Tech Solutions Pvt. Ltd.',
                  ),
                  validator: (v) => v == null || v.isEmpty ? l10n.respondent : null,
                ),
                const SizedBox(height: 10),
                TextFormField(
                  controller: _recipientAddressController,
                  decoration: InputDecoration(
                    labelText: '${l10n.opponent} Address *',
                  ),
                  validator: (v) => v == null || v.isEmpty ? l10n.opponent : null,
                ),
                const SizedBox(height: 20),

                _buildHeading(l10n.advocate),
                const SizedBox(height: 8),
                LayoutBuilder(
                  builder: (context, constraints) {
                    final isNarrow = constraints.maxWidth < 450;
                    final advocateInput = TextFormField(
                      controller: _advocateNameController,
                      decoration: InputDecoration(labelText: '${l10n.advocate} *'),
                      validator: (v) => v == null || v.isEmpty ? l10n.advocate : null,
                    );
                    final barInput = TextFormField(
                      controller: _barEnrollmentController,
                      decoration: InputDecoration(labelText: '${l10n.enrolmentNo} *'),
                      validator: (v) => v == null || v.isEmpty ? l10n.enrolmentNo : null,
                    );

                    if (isNarrow) {
                      return Column(
                        children: [
                          advocateInput,
                          const SizedBox(height: 10),
                          barInput,
                        ],
                      );
                    }
                    return Row(
                      children: [
                        Expanded(flex: 3, child: advocateInput),
                        const SizedBox(width: 10),
                        Expanded(flex: 2, child: barInput),
                      ],
                    );
                  },
                ),
                const SizedBox(height: 20),

                _buildHeading(l10n.description),
                const SizedBox(height: 8),
                TextFormField(
                  controller: _factsController,
                  maxLines: 4,
                  decoration: InputDecoration(
                    labelText: '${l10n.description} *',
                  ),
                  validator: (v) => v == null || v.isEmpty ? l10n.description : null,
                ),
                const SizedBox(height: 14),

                LayoutBuilder(
                  builder: (context, constraints) {
                    final isNarrow = constraints.maxWidth < 450;
                    final claimInput = TextFormField(
                      controller: _claimAmountController,
                      keyboardType: TextInputType.number,
                      decoration: InputDecoration(
                        labelText: '${l10n.claimAmount} (₹)',
                        prefixText: '₹ ',
                      ),
                    );
                    final demandInput = DropdownButtonFormField<int>(
                      initialValue: _curePeriodDays,
                      decoration: InputDecoration(labelText: langCode == 'mr' ? 'मुदत (दिवस)' : (langCode == 'hi' ? 'अवधि (दिन)' : 'Demand Period')),
                      items: [
                        DropdownMenuItem(value: 15, child: Text(langCode == 'mr' ? '१५ दिवस' : (langCode == 'hi' ? '१५ दिन' : '15 Days'))),
                        DropdownMenuItem(value: 30, child: Text(langCode == 'mr' ? '३० दिवस' : (langCode == 'hi' ? '३० दिन' : '30 Days'))),
                        DropdownMenuItem(value: 7, child: Text(langCode == 'mr' ? '७ दिवस' : (langCode == 'hi' ? '७ दिन' : '7 Days'))),
                      ],
                      onChanged: (val) => setState(() => _curePeriodDays = val!),
                    );

                    if (isNarrow) {
                      return Column(
                        children: [
                          claimInput,
                          const SizedBox(height: 10),
                          demandInput,
                        ],
                      );
                    }
                    return Row(
                      children: [
                        Expanded(flex: 3, child: claimInput),
                        const SizedBox(width: 12),
                        Expanded(flex: 2, child: demandInput),
                      ],
                    );
                  },
                ),
                const SizedBox(height: 30),

                // Submit Button
                SizedBox(
                  width: double.infinity,
                  height: 52,
                  child: ElevatedButton.icon(
                    onPressed: _generateDraft,
                    icon: const Icon(Icons.picture_as_pdf_rounded, size: 20),
                    label: Text(
                      l10n.generateNotice,
                      style: AppTypography.poppins(fontSize: 15, fontWeight: FontWeight.w600, color: Colors.white, height: 1.2),
                    ),
                  ),
                ),
                const SizedBox(height: 30),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildHeading(String title) {
    return Text(
      title,
      style: AppTypography.poppins(
        fontSize: 14,
        fontWeight: FontWeight.w700,
        color: AppColors.primaryNavy,
        height: 1.3,
      ),
    );
  }
}
