class AppointmentModel {
  final String id;
  final String lawyerId;
  final String lawyerName;
  final String clientName;
  final String consultationType; // 'Video', 'Audio', 'Office'
  final DateTime scheduledDateTime;
  final int durationMinutes;
  final double fee;
  final String paymentStatus; // 'Pending', 'Paid', 'Refunded', 'Cancelled'
  final String status;        // 'Scheduled', 'Completed', 'Cancelled', 'Rescheduled'
  final String? meetingLink;
  final String? notes;

  const AppointmentModel({
    required this.id,
    required this.lawyerId,
    required this.lawyerName,
    required this.clientName,
    required this.consultationType,
    required this.scheduledDateTime,
    this.durationMinutes = 30,
    required this.fee,
    required this.paymentStatus,
    required this.status,
    this.meetingLink,
    this.notes,
  });

  AppointmentModel copyWith({
    String? id,
    String? lawyerId,
    String? lawyerName,
    String? clientName,
    String? consultationType,
    DateTime? scheduledDateTime,
    int? durationMinutes,
    double? fee,
    String? paymentStatus,
    String? status,
    String? meetingLink,
    String? notes,
  }) {
    return AppointmentModel(
      id: id ?? this.id,
      lawyerId: lawyerId ?? this.lawyerId,
      lawyerName: lawyerName ?? this.lawyerName,
      clientName: clientName ?? this.clientName,
      consultationType: consultationType ?? this.consultationType,
      scheduledDateTime: scheduledDateTime ?? this.scheduledDateTime,
      durationMinutes: durationMinutes ?? this.durationMinutes,
      fee: fee ?? this.fee,
      paymentStatus: paymentStatus ?? this.paymentStatus,
      status: status ?? this.status,
      meetingLink: meetingLink ?? this.meetingLink,
      notes: notes ?? this.notes,
    );
  }
}
