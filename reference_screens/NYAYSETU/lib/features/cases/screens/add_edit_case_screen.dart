import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart';
import 'package:uuid/uuid.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_constants.dart';
import '../../../core/theme/app_typography.dart';
import '../../../core/widgets/responsive_layout.dart';
import '../models/case_model.dart';
import '../providers/case_provider.dart';

class AddEditCaseScreen extends ConsumerStatefulWidget {
  final CaseModel? existingCase;

  const AddEditCaseScreen({super.key, this.existingCase});

  @override
  ConsumerState<AddEditCaseScreen> createState() => _AddEditCaseScreenState();
}

class _AddEditCaseScreenState extends ConsumerState<AddEditCaseScreen> {
  final _formKey = GlobalKey<FormState>();

  late TextEditingController _caseNoController;
  late TextEditingController _cnrController;
  late TextEditingController _courtController;
  late TextEditingController _clientController;
  late TextEditingController _clientContactController;
  late TextEditingController _opponentController;
  late TextEditingController _opponentAdvocateController;
  late TextEditingController _actsController;
  late TextEditingController _descriptionController;
  late TextEditingController _notesController;

  String _selectedCaseType = 'Civil Suit';
  String _selectedStatus = AppConstants.statusFiled;
  String _selectedState = 'Maharashtra';
  String _selectedDistrict = 'Mumbai';
  DateTime _filingDate = DateTime.now();
  DateTime? _nextHearingDate;

  final List<String> _caseTypes = [
    'Civil Suit',
    'Commercial Summary Suit',
    'Criminal Revision Application',
    'Bail Application',
    'Writ Petition (Civil)',
    'Writ Petition (Criminal)',
    'Negotiable Instruments (Sec 138)',
    'Consumer Protection Dispute',
    'Motor Accident Claim Petition (MACP)',
    'Matrimonial & Divorce Petition',
    'RERA Complaint',
    'Arbitration Petition',
  ];

  final List<String> _statuses = [
    AppConstants.statusDraft,
    AppConstants.statusFiled,
    AppConstants.statusPending,
    AppConstants.statusHearingScheduled,
    AppConstants.statusJudgment,
    AppConstants.statusDisposed,
    AppConstants.statusClosed,
  ];

  @override
  void initState() {
    super.initState();
    final c = widget.existingCase;
    _caseNoController = TextEditingController(text: c?.caseNumber ?? '');
    _cnrController = TextEditingController(text: c?.cnrNumber ?? '');
    _courtController = TextEditingController(text: c?.court ?? 'City Civil Court, Mumbai');
    _clientController = TextEditingController(text: c?.clientName ?? '');
    _clientContactController = TextEditingController(text: c?.clientContact ?? '');
    _opponentController = TextEditingController(text: c?.opponentName ?? '');
    _opponentAdvocateController = TextEditingController(text: c?.opponentAdvocate ?? '');
    _actsController = TextEditingController(text: c?.actsAndSections.join(', ') ?? 'BNS 2023, BNSS 2023');
    _descriptionController = TextEditingController(text: c?.description ?? '');
    _notesController = TextEditingController(text: c?.notes ?? '');

    if (c != null) {
      _selectedCaseType = c.caseType;
      _selectedStatus = c.status;
      _selectedState = c.state;
      _selectedDistrict = c.district;
      _filingDate = c.filingDate;
      _nextHearingDate = c.nextHearingDate;
    }
  }

  @override
  void dispose() {
    _caseNoController.dispose();
    _cnrController.dispose();
    _courtController.dispose();
    _clientController.dispose();
    _clientContactController.dispose();
    _opponentController.dispose();
    _opponentAdvocateController.dispose();
    _actsController.dispose();
    _descriptionController.dispose();
    _notesController.dispose();
    super.dispose();
  }

  void _saveCase() {
    if (!_formKey.currentState!.validate()) return;

    final actsList = _actsController.text
        .split(',')
        .map((e) => e.trim())
        .where((e) => e.isNotEmpty)
        .toList();

    final newCase = CaseModel(
      id: widget.existingCase?.id ?? const Uuid().v4(),
      caseNumber: _caseNoController.text.trim(),
      cnrNumber: _cnrController.text.trim().toUpperCase(),
      caseType: _selectedCaseType,
      court: _courtController.text.trim(),
      state: _selectedState,
      district: _selectedDistrict,
      clientName: _clientController.text.trim(),
      clientContact: _clientContactController.text.trim(),
      opponentName: _opponentController.text.trim(),
      opponentAdvocate: _opponentAdvocateController.text.trim(),
      advocateName: widget.existingCase?.advocateName ?? 'Adv. Rajeshwar Rao',
      filingDate: _filingDate,
      nextHearingDate: _nextHearingDate,
      status: _selectedStatus,
      actsAndSections: actsList,
      description: _descriptionController.text.trim(),
      notes: _notesController.text.trim(),
      documents: widget.existingCase?.documents ?? ['case_filing_memo.pdf'],
      timeline: widget.existingCase?.timeline.isNotEmpty == true
          ? widget.existingCase!.timeline
          : [
              CaseTimelineEvent(
                id: const Uuid().v4(),
                title: 'Case Filed in Registry',
                description: 'Matter registered under CNR ${_cnrController.text.trim().toUpperCase()}',
                date: _filingDate,
                eventType: 'Filing',
              ),
            ],
    );

    if (widget.existingCase != null) {
      ref.read(caseProvider.notifier).updateCase(newCase);
    } else {
      ref.read(caseProvider.notifier).addCase(newCase);
    }

    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(widget.existingCase != null ? 'Case updated successfully' : 'New case registered successfully'),
        backgroundColor: AppColors.statusSuccess,
      ),
    );
    context.pop();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.warmIvory,
      appBar: AppBar(
        title: Text(widget.existingCase != null ? 'Edit Case Matter' : 'Register New Case (दाखल)'),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_ios_new, size: 18),
          onPressed: () => context.pop(),
        ),
      ),
      body: ResponsiveContainer(
        maxWidth: 750,
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(20.0),
          child: Form(
            key: _formKey,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                _buildSectionHeader('Court & Identification Details'),
                const SizedBox(height: 12),
                LayoutBuilder(
                  builder: (context, constraints) {
                    final isNarrow = constraints.maxWidth < 450;
                    if (isNarrow) {
                      return Column(
                        children: [
                          TextFormField(
                            controller: _caseNoController,
                            decoration: const InputDecoration(
                              labelText: 'Case Number *',
                              hintText: 'e.g. CS/1402/2024',
                            ),
                            validator: (val) => val == null || val.isEmpty ? 'Required' : null,
                          ),
                          const SizedBox(height: 14),
                          TextFormField(
                            controller: _cnrController,
                            textCapitalization: TextCapitalization.characters,
                            decoration: const InputDecoration(
                              labelText: 'CNR Number (16-Digit) *',
                              hintText: 'e.g. MHCC010048292023',
                            ),
                            validator: (val) {
                              if (val == null || val.isEmpty) return 'Required';
                              if (val.length < 14) return 'Enter valid CNR';
                              return null;
                            },
                          ),
                        ],
                      );
                    }
                    return Row(
                      children: [
                        Expanded(
                          flex: 3,
                          child: TextFormField(
                            controller: _caseNoController,
                            decoration: const InputDecoration(
                              labelText: 'Case Number *',
                              hintText: 'e.g. CS/1402/2024',
                            ),
                            validator: (val) => val == null || val.isEmpty ? 'Required' : null,
                          ),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          flex: 4,
                          child: TextFormField(
                            controller: _cnrController,
                            textCapitalization: TextCapitalization.characters,
                            decoration: const InputDecoration(
                              labelText: 'CNR Number (16-Digit) *',
                              hintText: 'e.g. MHCC010048292023',
                            ),
                            validator: (val) {
                              if (val == null || val.isEmpty) return 'Required';
                              if (val.length < 14) return 'Enter valid CNR';
                              return null;
                            },
                          ),
                        ),
                      ],
                    );
                  },
                ),
                const SizedBox(height: 14),

                DropdownButtonFormField<String>(
                  value: _selectedCaseType,
                  decoration: const InputDecoration(labelText: 'Case Type *'),
                  items: _caseTypes.map((type) => DropdownMenuItem(value: type, child: Text(type))).toList(),
                  onChanged: (val) => setState(() => _selectedCaseType = val!),
                ),
                const SizedBox(height: 14),

                TextFormField(
                  controller: _courtController,
                  decoration: const InputDecoration(
                    labelText: 'Designated Court *',
                    hintText: 'e.g. High Court of Judicature at Bombay',
                  ),
                  validator: (val) => val == null || val.isEmpty ? 'Required' : null,
                ),
                const SizedBox(height: 14),

                LayoutBuilder(
                  builder: (context, constraints) {
                    final isNarrow = constraints.maxWidth < 450;
                    if (isNarrow) {
                      return Column(
                        children: [
                          TextFormField(
                            initialValue: _selectedState,
                            onChanged: (val) => _selectedState = val,
                            decoration: const InputDecoration(labelText: 'State'),
                          ),
                          const SizedBox(height: 14),
                          TextFormField(
                            initialValue: _selectedDistrict,
                            onChanged: (val) => _selectedDistrict = val,
                            decoration: const InputDecoration(labelText: 'District'),
                          ),
                        ],
                      );
                    }
                    return Row(
                      children: [
                        Expanded(
                          child: TextFormField(
                            initialValue: _selectedState,
                            onChanged: (val) => _selectedState = val,
                            decoration: const InputDecoration(labelText: 'State'),
                          ),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: TextFormField(
                            initialValue: _selectedDistrict,
                            onChanged: (val) => _selectedDistrict = val,
                            decoration: const InputDecoration(labelText: 'District'),
                          ),
                        ),
                      ],
                    );
                  },
                ),
                const SizedBox(height: 24),

                _buildSectionHeader('Parties & Representation'),
                const SizedBox(height: 12),
                TextFormField(
                  controller: _clientController,
                  decoration: const InputDecoration(
                    labelText: 'Client Name (Petitioner / Plaintiff / Applicant) *',
                  ),
                  validator: (val) => val == null || val.isEmpty ? 'Required' : null,
                ),
                const SizedBox(height: 14),

                TextFormField(
                  controller: _clientContactController,
                  keyboardType: TextInputType.phone,
                  decoration: const InputDecoration(
                    labelText: 'Client Mobile / Contact',
                    hintText: '+91 98200 00000',
                  ),
                ),
                const SizedBox(height: 14),

                TextFormField(
                  controller: _opponentController,
                  decoration: const InputDecoration(
                    labelText: 'Opponent Party (Respondent / Defendant) *',
                  ),
                  validator: (val) => val == null || val.isEmpty ? 'Required' : null,
                ),
                const SizedBox(height: 14),

                TextFormField(
                  controller: _opponentAdvocateController,
                  decoration: const InputDecoration(
                    labelText: 'Opponent Advocate / Counsel',
                    hintText: 'e.g. Adv. S. N. Deshmukh',
                  ),
                ),
                const SizedBox(height: 24),

                _buildSectionHeader('Statutory Acts & Matter Details'),
                const SizedBox(height: 12),
                TextFormField(
                  controller: _actsController,
                  decoration: const InputDecoration(
                    labelText: 'Acts & Sections (Comma Separated)',
                    hintText: 'e.g. BNS Sec 316, BNSS Sec 438, CPC Order 39',
                  ),
                ),
                const SizedBox(height: 14),

                DropdownButtonFormField<String>(
                  value: _selectedStatus,
                  decoration: const InputDecoration(labelText: 'Current Case Status'),
                  items: _statuses.map((status) => DropdownMenuItem(value: status, child: Text(status))).toList(),
                  onChanged: (val) => setState(() => _selectedStatus = val!),
                ),
                const SizedBox(height: 14),

                // Date Selection
                LayoutBuilder(
                  builder: (context, constraints) {
                    final isNarrow = constraints.maxWidth < 450;
                    final filingDateWidget = InkWell(
                      onTap: () async {
                        final picked = await showDatePicker(
                          context: context,
                          initialDate: _filingDate,
                          firstDate: DateTime(2000),
                          lastDate: DateTime(2040),
                        );
                        if (picked != null) setState(() => _filingDate = picked);
                      },
                      child: InputDecorator(
                        decoration: const InputDecoration(labelText: 'Filing Date'),
                        child: Text(
                          DateFormat('dd MMM yyyy').format(_filingDate),
                          style: AppTypography.poppins(fontSize: 13.5, color: AppColors.textPrimary),
                        ),
                      ),
                    );

                    final nextHearingWidget = InkWell(
                      onTap: () async {
                        final picked = await showDatePicker(
                          context: context,
                          initialDate: _nextHearingDate ?? DateTime.now().add(const Duration(days: 14)),
                          firstDate: DateTime.now(),
                          lastDate: DateTime(2040),
                        );
                        if (picked != null) setState(() => _nextHearingDate = picked);
                      },
                      child: InputDecorator(
                        decoration: const InputDecoration(labelText: 'Next Hearing Date'),
                        child: Text(
                          _nextHearingDate != null
                              ? DateFormat('dd MMM yyyy').format(_nextHearingDate!)
                              : 'Select Date',
                          style: AppTypography.poppins(
                            fontSize: 13.5,
                            color: _nextHearingDate != null ? AppColors.textPrimary : AppColors.textMuted,
                          ),
                        ),
                      ),
                    );

                    if (isNarrow) {
                      return Column(
                        children: [
                          filingDateWidget,
                          const SizedBox(height: 14),
                          nextHearingWidget,
                        ],
                      );
                    }
                    return Row(
                      children: [
                        Expanded(child: filingDateWidget),
                        const SizedBox(width: 12),
                        Expanded(child: nextHearingWidget),
                      ],
                    );
                  },
                ),
                const SizedBox(height: 14),

                TextFormField(
                  controller: _descriptionController,
                  maxLines: 3,
                  decoration: const InputDecoration(
                    labelText: 'Matter Brief & Prayer',
                    hintText: 'Summary of claims, relief sought, interim prayers...',
                  ),
                ),
                const SizedBox(height: 14),

                TextFormField(
                  controller: _notesController,
                  maxLines: 2,
                  decoration: const InputDecoration(
                    labelText: 'Confidential Advocate Notes',
                    hintText: 'Key citations, witness checklist, next hearing strategy...',
                  ),
                ),
                const SizedBox(height: 28),

                SizedBox(
                  width: double.infinity,
                  height: 52,
                  child: ElevatedButton(
                    onPressed: _saveCase,
                    child: Text(
                      widget.existingCase != null ? 'Update Case Record' : 'Register & Save Matter',
                      style: AppTypography.poppins(fontSize: 15, fontWeight: FontWeight.w600, color: Colors.white),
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

  Widget _buildSectionHeader(String title) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          title,
          style: AppTypography.poppins(
            fontSize: 14.5,
            fontWeight: FontWeight.w700,
            color: AppColors.primaryNavy,
            height: 1.25,
          ),
        ),
        const SizedBox(height: 4),
        Container(
          width: 40,
          height: 2,
          decoration: BoxDecoration(
            color: AppColors.champagneGold,
            borderRadius: BorderRadius.circular(2),
          ),
        ),
      ],
    );
  }
}
