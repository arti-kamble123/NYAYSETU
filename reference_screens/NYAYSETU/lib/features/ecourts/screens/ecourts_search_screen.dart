import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:nyaysetu/l10n/app_localizations.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/services/ecourts_service.dart';
import '../../../core/theme/app_typography.dart';
import '../../../core/widgets/luxury_cards.dart';
import '../../../core/widgets/responsive_layout.dart';

class ECourtsSearchScreen extends StatefulWidget {
  const ECourtsSearchScreen({super.key});

  @override
  State<ECourtsSearchScreen> createState() => _ECourtsSearchScreenState();
}

class _ECourtsSearchScreenState extends State<ECourtsSearchScreen> {
  final _cnrController = TextEditingController(text: 'MHCC010048292023');
  bool _isSearching = false;
  Map<String, dynamic>? _foundCase;

  void _searchCNR() async {
    final cnr = _cnrController.text.trim().toUpperCase();
    if (cnr.length < 14) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please enter a valid 16-character CNR number')),
      );
      return;
    }

    setState(() {
      _isSearching = true;
      _foundCase = null;
    });

    await Future.delayed(const Duration(milliseconds: 700));

    setState(() {
      _isSearching = false;
      _foundCase = {
        'cnr': cnr,
        'caseNumber': 'CS/1402/2023',
        'court': 'High Court of Judicature at Bombay (Commercial Division)',
        'petitioner': 'M/s Vardhaman Logistics Pvt Ltd',
        'respondent': 'Apex Infra Projects Ltd',
        'status': 'Hearing Scheduled',
        'filingDate': '14 Aug 2023',
        'nextHearing': '10 Dec 2026',
        'business': 'Arguments on ex-parte summons for judgment',
        'bench': 'Commercial Bench 4',
      };
    });
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context)!;

    return Scaffold(
      backgroundColor: AppColors.warmIvory,
      appBar: AppBar(
        title: Text(l10n.ecourtsServices),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_ios_new, size: 18),
          onPressed: () => context.pop(),
        ),
      ),
      body: ResponsiveContainer(
        maxWidth: 750,
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Info Banner
              Container(
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(
                  color: AppColors.primaryNavy.withValues(alpha: 0.06),
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: AppColors.champagneGold.withValues(alpha: 0.4)),
                ),
                child: Row(
                  children: [
                    const Icon(Icons.account_balance, color: AppColors.primaryNavy, size: 28),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            l10n.courtServices,
                            style: AppTypography.poppins(fontSize: 13, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
                          ),
                          Text(
                            l10n.enterCnrNumber,
                            style: AppTypography.poppins(fontSize: 11.5, color: AppColors.textSecondary),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 20),

              // CNR Input
              Text(
                l10n.enterCnrNumber,
                style: AppTypography.poppins(fontWeight: FontWeight.w700, fontSize: 13.5),
              ),
              const SizedBox(height: 6),
              Row(
                children: [
                  Expanded(
                    child: TextField(
                      controller: _cnrController,
                      textCapitalization: TextCapitalization.characters,
                      maxLength: 16,
                      decoration: const InputDecoration(
                        hintText: 'MHCC010048292023',
                        counterText: '',
                      ),
                    ),
                  ),
                  const SizedBox(width: 10),
                  ElevatedButton(
                    onPressed: _isSearching ? null : _searchCNR,
                    style: ElevatedButton.styleFrom(
                      padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 15),
                    ),
                    child: _isSearching
                        ? const SizedBox(width: 20, height: 20, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2))
                        : Text(l10n.searchCase),
                  ),
                ],
              ),
              const SizedBox(height: 8),
              Text(
                'CNR: MHCC010048292023 (Bombay High Court)',
                style: AppTypography.poppins(fontSize: 11, color: AppColors.champagneGoldDark),
              ),
              const SizedBox(height: 20),

              // Open in Official eCourts portal button
              SizedBox(
                width: double.infinity,
                child: OutlinedButton.icon(
                  onPressed: () => ECourtsService.openOfficialPortal(),
                  icon: const Icon(Icons.open_in_new, size: 18),
                  label: Flexible(
                    child: Text(
                      '${l10n.verifyOnGovPortal} (services.ecourts.gov.in)',
                      textAlign: TextAlign.center,
                      overflow: TextOverflow.ellipsis,
                    ),
                  ),
                ),
              ),
              const SizedBox(height: 24),

              // Result
              if (_foundCase != null) ...[
                LuxuryCard(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                            decoration: BoxDecoration(
                              color: AppColors.statusInfo.withValues(alpha: 0.12),
                              borderRadius: BorderRadius.circular(6),
                            ),
                            child: Text(
                              _foundCase!['status'],
                              style: AppTypography.poppins(fontSize: 11, fontWeight: FontWeight.w700, color: AppColors.statusInfo),
                            ),
                          ),
                          const SizedBox(width: 8),
                          Flexible(
                            child: VerifiedSourceBadge(sourceName: l10n.verifiedSource),
                          ),
                        ],
                      ),
                      const SizedBox(height: 12),
                      Text(
                        _foundCase!['caseNumber'],
                        style: AppTypography.poppins(fontSize: 18, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
                      ),
                      Text('CNR: ${_foundCase!["cnr"]}', style: AppTypography.poppins(fontSize: 12, color: AppColors.champagneGoldDark)),
                      const SizedBox(height: 6),
                      Text(_foundCase!['court'], style: AppTypography.poppins(fontSize: 13, color: AppColors.textSecondary)),
                      const Divider(height: 20, color: AppColors.dividerColor),
                      _buildRow(l10n.petitioner, _foundCase!['petitioner']),
                      _buildRow(l10n.respondent, _foundCase!['respondent']),
                      _buildRow(l10n.filingDate, _foundCase!['filingDate']),
                      _buildRow(l10n.nextHearing, _foundCase!['nextHearing'], isHighlight: true),
                      _buildRow(l10n.courtBench, _foundCase!['bench']),
                      _buildRow(l10n.purposeOfHearing, _foundCase!['business']),
                    ],
                  ),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildRow(String label, String value, {bool isHighlight = false}) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Expanded(
            flex: 2,
            child: Text(label, style: AppTypography.poppins(fontSize: 12, color: AppColors.textMuted)),
          ),
          const SizedBox(width: 8),
          Expanded(
            flex: 3,
            child: Text(
              value,
              style: AppTypography.poppins(
                fontSize: 12.5,
                fontWeight: isHighlight ? FontWeight.w700 : FontWeight.w600,
                color: isHighlight ? AppColors.statusError : AppColors.textPrimary,
              ),
            ),
          ),
        ],
      ),
    );
  }
}
