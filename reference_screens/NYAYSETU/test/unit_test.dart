import 'package:flutter_test/flutter_test.dart';
import 'package:nyaysetu/core/constants/app_constants.dart';
import 'package:nyaysetu/core/services/ecourts_service.dart';
import 'package:nyaysetu/features/auth/models/user_model.dart';
import 'package:nyaysetu/features/cases/models/case_model.dart';
import 'package:nyaysetu/features/documents/models/document_model.dart';
import 'package:nyaysetu/features/legal_knowledge/models/legal_act_model.dart';
import 'package:nyaysetu/features/consultation/models/appointment_model.dart';

void main() {
  group('NyaySetu Core & Model Unit Tests', () {
    test('eCourts CNR validation test', () {
      expect(ECourtsService.isValidCNR('MHCC010048292023'), isTrue);
      expect(ECourtsService.isValidCNR('INVALID_CNR_123'), isFalse);
      expect(ECourtsService.isValidCNR(''), isFalse);
    });

    test('UserModel serialization and copyWith', () {
      final user = UserModel(
        id: 'usr-1',
        name: 'Adv. Rajeshwar Rao',
        email: 'rajeshwar@nyaysetu.in',
        mobile: '+91 98200 12345',
        role: AppConstants.roleAdvocate,
        barRegistrationNumber: 'MAH/4829/2012',
        createdAt: DateTime(2023, 1, 1),
      );

      final map = user.toMap();
      expect(map['name'], 'Adv. Rajeshwar Rao');
      expect(map['role'], 'ADVOCATE');

      final fromMap = UserModel.fromMap(map);
      expect(fromMap.id, 'usr-1');
      expect(fromMap.barRegistrationNumber, 'MAH/4829/2012');

      final updated = user.copyWith(role: AppConstants.roleClient);
      expect(updated.role, 'CLIENT');
      expect(updated.name, user.name);
    });

    test('CaseModel creation and timeline event tracking', () {
      final c = CaseModel(
        id: 'case-test-1',
        caseNumber: 'CS/99/2026',
        cnrNumber: 'MHCC010099992026',
        caseType: 'Commercial Summary Suit',
        court: 'High Court of Bombay',
        state: 'Maharashtra',
        district: 'Mumbai',
        clientName: 'Tata Steel',
        clientContact: '+91 98200 00000',
        opponentName: 'Apex Const',
        opponentAdvocate: 'Adv. Kothari',
        advocateName: 'Adv. Rao',
        filingDate: DateTime(2026, 1, 1),
        status: AppConstants.statusFiled,
        actsAndSections: ['Commercial Courts Act Sec 12A'],
        description: 'Recovery suit',
        timeline: [
          CaseTimelineEvent(
            id: 'ev-1',
            title: 'Plaint Lodged',
            description: 'Lodged in commercial registry',
            date: DateTime(2026, 1, 1),
            eventType: 'Filing',
          ),
        ],
      );

      expect(c.caseNumber, 'CS/99/2026');
      expect(c.timeline.length, 1);
      expect(c.timeline.first.eventType, 'Filing');
    });

    test('DocumentModel file size formatting', () {
      final doc1 = DocumentModel(
        id: 'd1',
        title: 'test.pdf',
        category: 'Court Documents',
        fileType: 'pdf',
        fileSizeBytes: 500,
        uploadDate: DateTime.now(),
        downloadUrl: 'https://example.com/test.pdf',
      );
      expect(doc1.formattedSize, '500 B');

      final doc2 = doc1.copyWith(fileSizeBytes: 2048);
      expect(doc2.formattedSize, '2.0 KB');

      final doc3 = doc1.copyWith(fileSizeBytes: 5242880);
      expect(doc3.formattedSize, '5.0 MB');
    });

    test('LegalSectionModel multi-language title and explanation', () {
      const section = LegalSectionModel(
        id: 's1',
        actId: 'act-const',
        sectionNumber: 'Article 21',
        titleEn: 'Protection of life and personal liberty',
        titleHi: 'प्राण और दैहिक स्वतंत्रता का संरक्षण',
        titleMr: 'जीविताचे व व्यक्तिगत स्वातंत्र्याचे संरक्षण',
        chapter: 'Part III',
        officialTextEn: 'No person shall be deprived...',
        officialTextHi: 'किसी व्यक्ति को उसके प्राण...',
        officialTextMr: 'कोणत्याही व्यक्तीचे जीवित...',
        simpleExplanationEn: 'Right to life and dignity',
        simpleExplanationHi: 'जीवन और गरिमा का अधिकार',
        simpleExplanationMr: 'जगण्याचा आणि सन्मानाचा हक्क',
        effectiveDate: '26/01/1950',
        source: 'India Code',
        sourceUrl: 'https://legislative.gov.in',
        lastVerifiedDate: '15/10/2026',
      );

      expect(section.getTitle('en'), 'Protection of life and personal liberty');
      expect(section.getTitle('hi'), 'प्राण और दैहिक स्वतंत्रता का संरक्षण');
      expect(section.getTitle('mr'), 'जीविताचे व व्यक्तिगत स्वातंत्र्याचे संरक्षण');
      expect(section.getExplanation('mr'), 'जगण्याचा आणि सन्मानाचा हक्क');
    });

    test('AppointmentModel status change and reschedule', () {
      final app = AppointmentModel(
        id: 'a1',
        lawyerId: 'adv-1',
        lawyerName: 'Adv. Rao',
        clientName: 'Sunil',
        consultationType: 'Video',
        scheduledDateTime: DateTime(2026, 11, 20, 10, 0),
        fee: 2500,
        paymentStatus: 'Paid',
        status: 'Scheduled',
      );

      final rescheduled = app.copyWith(
        scheduledDateTime: DateTime(2026, 11, 22, 14, 0),
        status: 'Rescheduled',
      );

      expect(rescheduled.status, 'Rescheduled');
      expect(rescheduled.scheduledDateTime.day, 22);
    });
  });
}
