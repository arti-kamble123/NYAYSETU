import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/theme/app_typography.dart';
import '../models/appointment_model.dart';

class ConsultationSessionScreen extends StatefulWidget {
  final AppointmentModel appointment;

  const ConsultationSessionScreen({super.key, required this.appointment});

  @override
  State<ConsultationSessionScreen> createState() => _ConsultationSessionScreenState();
}

class _ConsultationSessionScreenState extends State<ConsultationSessionScreen> {
  bool _isMuted = false;
  bool _isVideoOff = false;
  bool _isSpeakerOn = true;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.primaryNavyDark,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(
              'Live Secure Legal Session',
              style: AppTypography.poppins(fontSize: 14, fontWeight: FontWeight.w700, color: Colors.white, height: 1.2),
            ),
            Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                Container(
                  width: 8,
                  height: 8,
                  decoration: const BoxDecoration(shape: BoxShape.circle, color: AppColors.statusSuccess),
                ),
                const SizedBox(width: 6),
                Flexible(
                  child: Text(
                    'End-to-End Encrypted (Bar Protected)',
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: AppTypography.poppins(fontSize: 11, color: AppColors.champagneGoldLight, height: 1.2),
                  ),
                ),
              ],
            ),
          ],
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.note_alt_outlined, color: AppColors.champagneGold),
            tooltip: 'Session Notes',
            onPressed: () {
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(content: Text('Session notes saved to confidential vault.')),
              );
            },
          ),
        ],
      ),
      body: Stack(
        children: [
          // Remote Video Stream Preview
          Center(
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Container(
                  width: 120,
                  height: 120,
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    color: AppColors.primaryNavyLight,
                    border: Border.all(color: AppColors.champagneGold, width: 2),
                  ),
                  child: const Center(
                    child: Icon(Icons.person, size: 70, color: AppColors.champagneGold),
                  ),
                ),
                const SizedBox(height: 20),
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 24),
                  child: Text(
                    widget.appointment.lawyerName,
                    textAlign: TextAlign.center,
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                    style: AppTypography.poppins(
                      fontSize: 20,
                      fontWeight: FontWeight.w700,
                      color: Colors.white,
                      height: 1.25,
                    ),
                  ),
                ),
                const SizedBox(height: 6),
                Text(
                  'Senior Legal Practitioner • In Chamber',
                  style: AppTypography.poppins(fontSize: 13, color: Colors.white70, height: 1.3),
                ),
                const SizedBox(height: 14),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
                  decoration: BoxDecoration(
                    color: Colors.black38,
                    borderRadius: BorderRadius.circular(20),
                  ),
                  child: Text(
                    'Duration: 18:42 / 45:00',
                    style: AppTypography.poppins(
                      fontSize: 12,
                      fontWeight: FontWeight.w600,
                      color: AppColors.champagneGold,
                      height: 1.2,
                    ),
                  ),
                ),
              ],
            ),
          ),

          // Local Self View (Pip)
          Positioned(
            top: 16,
            right: 16,
            child: Container(
              width: 100,
              height: 140,
              decoration: BoxDecoration(
                color: Colors.black87,
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: AppColors.champagneGold.withOpacity(0.5), width: 1.5),
              ),
              child: Center(
                child: _isVideoOff
                    ? const Icon(Icons.videocam_off, color: Colors.white54, size: 28)
                    : const Icon(Icons.person, color: Colors.white70, size: 40),
              ),
            ),
          ),

          // Bottom Call Controls
          Positioned(
            left: 0,
            right: 0,
            bottom: 30,
            child: Container(
              margin: const EdgeInsets.symmetric(horizontal: 24),
              padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14),
              decoration: BoxDecoration(
                color: AppColors.primaryNavyLight.withOpacity(0.95),
                borderRadius: BorderRadius.circular(30),
                border: Border.all(color: AppColors.champagneGold.withOpacity(0.3)),
              ),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceAround,
                children: [
                  // Mute Button
                  IconButton(
                    icon: Icon(_isMuted ? Icons.mic_off_rounded : Icons.mic_rounded),
                    color: _isMuted ? AppColors.statusError : Colors.white,
                    onPressed: () => setState(() => _isMuted = !_isMuted),
                  ),
                  // Video Toggle
                  IconButton(
                    icon: Icon(_isVideoOff ? Icons.videocam_off_rounded : Icons.videocam_rounded),
                    color: _isVideoOff ? AppColors.statusError : Colors.white,
                    onPressed: () => setState(() => _isVideoOff = !_isVideoOff),
                  ),
                  // Speaker
                  IconButton(
                    icon: Icon(_isSpeakerOn ? Icons.volume_up_rounded : Icons.volume_off_rounded),
                    color: Colors.white,
                    onPressed: () => setState(() => _isSpeakerOn = !_isSpeakerOn),
                  ),
                  // Share Document
                  IconButton(
                    icon: const Icon(Icons.upload_file_rounded),
                    color: AppColors.champagneGold,
                    onPressed: () {
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(content: Text('Sharing case document with Advocate screen...')),
                      );
                    },
                  ),
                  // End Call
                  Container(
                    decoration: const BoxDecoration(
                      color: AppColors.statusError,
                      shape: BoxShape.circle,
                    ),
                    child: IconButton(
                      icon: const Icon(Icons.call_end_rounded, color: Colors.white),
                      onPressed: () => context.pop(),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}
