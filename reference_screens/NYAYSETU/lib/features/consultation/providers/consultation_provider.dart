import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/appointment_model.dart';

final consultationProvider = StateNotifierProvider<ConsultationNotifier, List<AppointmentModel>>((ref) {
  return ConsultationNotifier();
});

class ConsultationNotifier extends StateNotifier<List<AppointmentModel>> {
  ConsultationNotifier() : super(_initialAppointments);

  static final List<AppointmentModel> _initialAppointments = [
    AppointmentModel(
      id: 'app-1',
      lawyerId: 'adv-1',
      lawyerName: 'Adv. Rajeshwar Rao',
      clientName: 'Sunil Patil',
      consultationType: 'Video',
      scheduledDateTime: DateTime.now().add(const Duration(hours: 4)),
      durationMinutes: 45,
      fee: 2500,
      paymentStatus: 'Paid',
      status: 'Scheduled',
      meetingLink: 'https://meet.nyaysetu.in/room-nyay-7892',
      notes: 'Consultation regarding summary suit notice reply and territorial jurisdiction.',
    ),
    AppointmentModel(
      id: 'app-2',
      lawyerId: 'adv-2',
      lawyerName: 'Adv. Meenakshi Sundaram',
      clientName: 'Aarav Deshmukh',
      consultationType: 'Audio',
      scheduledDateTime: DateTime.now().add(const Duration(days: 2, hours: 2)),
      durationMinutes: 30,
      fee: 4000,
      paymentStatus: 'Paid',
      status: 'Scheduled',
      notes: 'SLP maintainability before Hon\'ble Supreme Court against High Court dismissal.',
    ),
  ];

  void bookAppointment(AppointmentModel appointment) {
    state = [appointment, ...state];
  }

  void cancelAppointment(String id) {
    state = [
      for (final a in state)
        if (a.id == id)
          a.copyWith(status: 'Cancelled', paymentStatus: 'Refunded')
        else
          a,
    ];
  }

  void reschedule(String id, DateTime newDate) {
    state = [
      for (final a in state)
        if (a.id == id)
          a.copyWith(scheduledDateTime: newDate, status: 'Rescheduled')
        else
          a,
    ];
  }
}
