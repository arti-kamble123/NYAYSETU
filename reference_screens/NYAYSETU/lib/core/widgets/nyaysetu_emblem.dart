import 'dart:math' as math;
import 'package:flutter/material.dart';
import '../constants/app_colors.dart';

/// Premium Vector Emblem representing NyaySetu:
/// Balance Scale of Justice, Ashoka-inspired Pillar, Law Shield and Gold Trim.
class NyaySetuEmblem extends StatelessWidget {
  final double size;
  final Color primaryColor;
  final Color accentColor;
  final bool showHalo;

  const NyaySetuEmblem({
    super.key,
    this.size = 80,
    this.primaryColor = AppColors.primaryNavy,
    this.accentColor = AppColors.champagneGold,
    this.showHalo = true,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      width: size,
      height: size,
      decoration: showHalo
          ? BoxDecoration(
              shape: BoxShape.circle,
              boxShadow: [
                BoxShadow(
                  color: accentColor.withOpacity(0.25),
                  blurRadius: 18,
                  spreadRadius: 2,
                ),
              ],
            )
          : null,
      child: CustomPaint(
        size: Size(size, size),
        painter: _EmblemPainter(
          primaryColor: primaryColor,
          accentColor: accentColor,
        ),
      ),
    );
  }
}

class _EmblemPainter extends CustomPainter {
  final Color primaryColor;
  final Color accentColor;

  _EmblemPainter({
    required this.primaryColor,
    required this.accentColor,
  });

  @override
  void paint(Canvas canvas, Size size) {
    final center = Offset(size.width / 2, size.height / 2);
    final radius = size.width / 2;

    // 1. Outer Circular Ring with Roman/Indian Classical Trim
    final outerRingPaint = Paint()
      ..color = accentColor
      ..style = PaintingStyle.stroke
      ..strokeWidth = size.width * 0.035;

    canvas.drawCircle(center, radius * 0.94, outerRingPaint);

    final innerCirclePaint = Paint()
      ..color = primaryColor
      ..style = PaintingStyle.fill;
    canvas.drawCircle(center, radius * 0.90, innerCirclePaint);

    // Inner fine border
    final fineRingPaint = Paint()
      ..color = accentColor.withOpacity(0.5)
      ..style = PaintingStyle.stroke
      ..strokeWidth = size.width * 0.015;
    canvas.drawCircle(center, radius * 0.86, fineRingPaint);

    // 2. Central Pillar / Beam (Stambh of Law)
    final pillarPaint = Paint()
      ..color = accentColor
      ..style = PaintingStyle.fill;

    // Pillar Base
    final baseRect = Rect.fromCenter(
      center: Offset(center.dx, center.dy + radius * 0.62),
      width: size.width * 0.38,
      height: size.height * 0.08,
    );
    canvas.drawRRect(
      RRect.fromRectAndRadius(baseRect, Radius.circular(size.width * 0.02)),
      pillarPaint,
    );

    // Pillar Base Step 2
    final baseStep2 = Rect.fromCenter(
      center: Offset(center.dx, center.dy + radius * 0.54),
      width: size.width * 0.28,
      height: size.height * 0.05,
    );
    canvas.drawRRect(
      RRect.fromRectAndRadius(baseStep2, Radius.circular(size.width * 0.015)),
      pillarPaint,
    );

    // Vertical Shaft
    final shaftRect = Rect.fromCenter(
      center: Offset(center.dx, center.dy + radius * 0.1),
      width: size.width * 0.065,
      height: size.height * 0.55,
    );
    canvas.drawRRect(
      RRect.fromRectAndRadius(shaftRect, Radius.circular(size.width * 0.02)),
      pillarPaint,
    );

    // Pillar Capital / Apex Crown
    final apexPath = Path()
      ..moveTo(center.dx, center.dy - radius * 0.68)
      ..lineTo(center.dx - size.width * 0.08, center.dy - radius * 0.48)
      ..lineTo(center.dx + size.width * 0.08, center.dy - radius * 0.48)
      ..close();
    canvas.drawPath(apexPath, pillarPaint);

    // 3. Justice Scale Crossbeam
    final beamPaint = Paint()
      ..color = accentColor
      ..style = PaintingStyle.stroke
      ..strokeWidth = size.width * 0.04
      ..strokeCap = StrokeCap.round;

    final beamY = center.dy - radius * 0.32;
    canvas.drawLine(
      Offset(center.dx - radius * 0.62, beamY),
      Offset(center.dx + radius * 0.62, beamY),
      beamPaint,
    );

    // Balance fulcrum ring
    canvas.drawCircle(Offset(center.dx, beamY), size.width * 0.045, pillarPaint);

    // Scale Strings & Left Pan
    final stringPaint = Paint()
      ..color = accentColor.withOpacity(0.85)
      ..style = PaintingStyle.stroke
      ..strokeWidth = size.width * 0.015;

    final leftFulcrum = Offset(center.dx - radius * 0.54, beamY);
    final leftPanCenter = Offset(leftFulcrum.dx, beamY + radius * 0.38);

    canvas.drawLine(leftFulcrum, Offset(leftPanCenter.dx - size.width * 0.12, leftPanCenter.dy), stringPaint);
    canvas.drawLine(leftFulcrum, Offset(leftPanCenter.dx + size.width * 0.12, leftPanCenter.dy), stringPaint);

    final leftPanPath = Path()
      ..moveTo(leftPanCenter.dx - size.width * 0.14, leftPanCenter.dy)
      ..quadraticBezierTo(
        leftPanCenter.dx,
        leftPanCenter.dy + size.height * 0.11,
        leftPanCenter.dx + size.width * 0.14,
        leftPanCenter.dy,
      )
      ..close();
    canvas.drawPath(leftPanPath, pillarPaint);

    // Scale Strings & Right Pan
    final rightFulcrum = Offset(center.dx + radius * 0.54, beamY);
    final rightPanCenter = Offset(rightFulcrum.dx, beamY + radius * 0.38);

    canvas.drawLine(rightFulcrum, Offset(rightPanCenter.dx - size.width * 0.12, rightPanCenter.dy), stringPaint);
    canvas.drawLine(rightFulcrum, Offset(rightPanCenter.dx + size.width * 0.12, rightPanCenter.dy), stringPaint);

    final rightPanPath = Path()
      ..moveTo(rightPanCenter.dx - size.width * 0.14, rightPanCenter.dy)
      ..quadraticBezierTo(
        rightPanCenter.dx,
        rightPanCenter.dy + size.height * 0.11,
        rightPanCenter.dx + size.width * 0.14,
        rightPanCenter.dy,
      )
      ..close();
    canvas.drawPath(rightPanPath, pillarPaint);

    // 4. Subtle Law Chakra spokes behind the beam
    final spokePaint = Paint()
      ..color = accentColor.withOpacity(0.2)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.0;

    for (int i = 0; i < 12; i++) {
      final angle = (i * 30) * math.pi / 180;
      final start = Offset(
        center.dx + (radius * 0.18) * math.cos(angle),
        beamY + (radius * 0.18) * math.sin(angle),
      );
      final end = Offset(
        center.dx + (radius * 0.36) * math.cos(angle),
        beamY + (radius * 0.36) * math.sin(angle),
      );
      canvas.drawLine(start, end, spokePaint);
    }
  }

  @override
  bool shouldRepaint(covariant _EmblemPainter oldDelegate) {
    return oldDelegate.primaryColor != primaryColor || oldDelegate.accentColor != accentColor;
  }
}
