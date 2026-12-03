import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart';
import 'package:uuid/uuid.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/theme/app_typography.dart';
import '../../../core/widgets/luxury_cards.dart';
import '../../../core/widgets/responsive_layout.dart';
import '../../directory/models/lawyer_model.dart';
import '../models/appointment_model.dart';
import '../providers/consultation_provider.dart';

class BookConsultationScreen extends ConsumerStatefulWidget {
  final LawyerModel lawyer;

  const BookConsultationScreen({super.key, required this.lawyer});

  @override
  ConsumerState<BookConsultationScreen> createState() => _BookConsultationScreenState();
}

class _BookConsultationScreenState extends ConsumerState<BookConsultationScreen> {
  String _consultType = 'Video';
  DateTime _selectedDate = DateTime.now().add(const Duration(days: 1));
  String _selectedSlot = '11:00 AM - 11:45 AM';
  final _notesController = TextEditingController();

  final List<String> _slots = [
    '10:00 AM - 10:45 AM',
    '11:00 AM - 11:45 AM',
    '02:30 PM - 03:15 PM',
    '04:00 PM - 04:45 PM',
    '06:00 PM - 06:45 PM',
  ];

  void _confirmBooking() {
    final newAppointment = AppointmentModel(
      id: const Uuid().v4(),
      lawyerId: widget.lawyer.id,
      lawyerName: widget.lawyer.name,
      clientName: 'Sunil Patil',
      consultationType: _consultType,
      scheduledDateTime: _selectedDate,
      durationMinutes: 45,
      fee: widget.lawyer.consultationFee,
      paymentStatus: 'Paid',
      status: 'Scheduled',
      meetingLink: 'https://meet.nyaysetu.in/room-${const Uuid().v4().substring(0, 8)}',
      notes: _notesController.text.trim().isNotEmpty
          ? _notesController.text.trim()
          : 'Consultation with ${widget.lawyer.name}',
    );

    ref.read(consultationProvider.notifier).bookAppointment(newAppointment);

    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (ctx) => AlertDialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
        title: Row(
          children: [
            const Icon(Icons.check_circle_rounded, color: AppColors.statusSuccess, size: 28),
            const SizedBox(width: 8),
            Text('Booking Confirmed', style: AppTypography.poppins(fontWeight: FontWeight.w700, fontSize: 16)),
          ],
        ),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Your $_consultType Consultation with ${widget.lawyer.name} has been confirmed for ${DateFormat('dd MMMM yyyy').format(_selectedDate)} at $_selectedSlot.',
              style: AppTypography.poppins(fontSize: 13, color: AppColors.textPrimary, height: 1.4),
            ),
            const SizedBox(height: 12),
            Container(
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: AppColors.champagneGold.withOpacity(0.12),
                borderRadius: BorderRadius.circular(8),
              ),
              child: Text(
                'Meeting Link & digital pass will be active 10 minutes prior to session.',
                style: AppTypography.poppins(fontSize: 11, fontWeight: FontWeight.w600, color: AppColors.champagneGoldDark, height: 1.25),
              ),
            ),
          ],
        ),
        actions: [
          ElevatedButton(
            onPressed: () {
              Navigator.pop(ctx);
              context.go('/consultations');
            },
            child: const Text('View in My Appointments'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.warmIvory,
      appBar: AppBar(
        title: const Text('Book Consultation'),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_ios_new, size: 18),
          onPressed: () => context.pop(),
        ),
      ),
      bottomNavigationBar: Container(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
        decoration: const BoxDecoration(
          color: Colors.white,
          border: Border(top: BorderSide(color: AppColors.borderGold, width: 0.8)),
        ),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Expanded(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Total Fee (Inclusive of GST)',
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: AppTypography.poppins(fontSize: 11, color: AppColors.textMuted),
                  ),
                  Text(
                    '₹${widget.lawyer.consultationFee.toInt()}',
                    style: AppTypography.poppins(fontSize: 18, fontWeight: FontWeight.w800, color: AppColors.primaryNavy),
                  ),
                ],
              ),
            ),
            const SizedBox(width: 12),
            ElevatedButton(
              onPressed: _confirmBooking,
              style: ElevatedButton.styleFrom(
                padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 12),
              ),
              child: const Text('Confirm & Pay'),
            ),
          ],
        ),
      ),
      body: ResponsiveContainer(
        maxWidth: 700,
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Selected Lawyer Card
              LuxuryCard(
                child: Row(
                  children: [
                    Container(
                      width: 50,
                      height: 50,
                      decoration: const BoxDecoration(shape: BoxShape.circle, color: AppColors.primaryNavy),
                      child: const Icon(Icons.person, color: AppColors.champagneGold, size: 28),
                    ),
                    const SizedBox(width: 14),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(widget.lawyer.name, style: AppTypography.poppins(fontSize: 15, fontWeight: FontWeight.w700, height: 1.25)),
                          Text(widget.lawyer.court, style: AppTypography.poppins(fontSize: 12, color: AppColors.textSecondary, height: 1.25)),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 20),

              // Mode of Consultation
              Text('Mode of Consultation', style: AppTypography.poppins(fontWeight: FontWeight.w700, fontSize: 14)),
              const SizedBox(height: 10),
              Row(
                children: [
                  _buildTypeOption('Video', Icons.videocam_rounded),
                  const SizedBox(width: 10),
                  _buildTypeOption('Audio', Icons.phone_rounded),
                  const SizedBox(width: 10),
                  _buildTypeOption('Chamber', Icons.location_city_rounded),
                ],
              ),
              const SizedBox(height: 24),

              // Date Selection
              Text('Select Consultation Date', style: AppTypography.poppins(fontWeight: FontWeight.w700, fontSize: 14)),
              const SizedBox(height: 10),
              InkWell(
                onTap: () async {
                  final picked = await showDatePicker(
                    context: context,
                    initialDate: _selectedDate,
                    firstDate: DateTime.now(),
                    lastDate: DateTime.now().add(const Duration(days: 30)),
                  );
                  if (picked != null) setState(() => _selectedDate = picked);
                },
                child: Container(
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: AppColors.borderLight),
                  ),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Expanded(
                        child: Row(
                          children: [
                            const Icon(Icons.calendar_today_rounded, size: 18, color: AppColors.primaryNavy),
                            const SizedBox(width: 10),
                            Expanded(
                              child: Text(
                                DateFormat('EEEE, dd MMMM yyyy').format(_selectedDate),
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: AppTypography.poppins(fontSize: 13.5, fontWeight: FontWeight.w600),
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(width: 6),
                      const Icon(Icons.arrow_drop_down, color: AppColors.primaryNavy),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 24),

              // Available Slots
              Text('Available Advocate Time Slots', style: AppTypography.poppins(fontWeight: FontWeight.w700, fontSize: 14)),
              const SizedBox(height: 10),
              Wrap(
                spacing: 10,
                runSpacing: 10,
                children: _slots.map((slot) {
                  final isSelected = _selectedSlot == slot;
                  return ChoiceChip(
                    label: Text(slot),
                    selected: isSelected,
                    onSelected: (_) => setState(() => _selectedSlot = slot),
                    selectedColor: AppColors.primaryNavy,
                    backgroundColor: Colors.white,
                    labelStyle: AppTypography.poppins(
                      fontSize: 12,
                      fontWeight: FontWeight.w600,
                      color: isSelected ? Colors.white : AppColors.textPrimary,
                    ),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(10),
                      side: BorderSide(color: isSelected ? AppColors.champagneGold : AppColors.borderLight),
                    ),
                  );
                }).toList(),
              ),
              const SizedBox(height: 24),

              // Brief Notes for Advocate
              Text('Case Brief for the Advocate', style: AppTypography.poppins(fontWeight: FontWeight.w700, fontSize: 14)),
              const SizedBox(height: 8),
              TextField(
                controller: _notesController,
                maxLines: 3,
                decoration: const InputDecoration(
                  hintText: 'Briefly mention the nature of your legal inquiry, notice, or dispute...',
                ),
              ),
              const SizedBox(height: 20),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildTypeOption(String type, IconData icon) {
    final isSelected = _consultType == type;
    return Expanded(
      child: InkWell(
        onTap: () => setState(() => _consultType = type),
        borderRadius: BorderRadius.circular(12),
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 14),
          decoration: BoxDecoration(
            color: isSelected ? AppColors.primaryNavy : Colors.white,
            borderRadius: BorderRadius.circular(12),
            border: Border.all(
              color: isSelected ? AppColors.champagneGold : AppColors.borderLight,
              width: isSelected ? 1.5 : 1,
            ),
          ),
          child: Column(
            children: [
              Icon(icon, color: isSelected ? AppColors.champagneGold : AppColors.primaryNavy, size: 24),
              const SizedBox(height: 6),
              Text(
                type,
                style: AppTypography.poppins(
                  fontSize: 12,
                  fontWeight: FontWeight.w600,
                  color: isSelected ? Colors.white : AppColors.textPrimary,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
