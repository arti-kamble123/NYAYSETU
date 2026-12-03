class CaseTimelineEvent {
  final String id;
  final String title;
  final String description;
  final DateTime date;
  final String eventType; // Hearing, Order, Filing, Notice, Evidence
  final String? judgeNotes;

  const CaseTimelineEvent({
    required this.id,
    required this.title,
    required this.description,
    required this.date,
    required this.eventType,
    this.judgeNotes,
  });

  Map<String, dynamic> toMap() => {
        'id': id,
        'title': title,
        'description': description,
        'date': date.toIso8601String(),
        'eventType': eventType,
        'judgeNotes': judgeNotes,
      };

  factory CaseTimelineEvent.fromMap(Map<String, dynamic> map) => CaseTimelineEvent(
        id: map['id'] ?? '',
        title: map['title'] ?? '',
        description: map['description'] ?? '',
        date: DateTime.parse(map['date']),
        eventType: map['eventType'] ?? 'Hearing',
        judgeNotes: map['judgeNotes'],
      );
}

class CaseModel {
  final String id;
  final String caseNumber;
  final String cnrNumber;
  final String caseType;
  final String court;
  final String state;
  final String district;
  final String clientName;
  final String clientContact;
  final String opponentName;
  final String opponentAdvocate;
  final String advocateName;
  final DateTime filingDate;
  final DateTime? nextHearingDate;
  final String status;
  final List<String> actsAndSections;
  final String description;
  final String notes;
  final List<String> documents;
  final List<CaseTimelineEvent> timeline;

  const CaseModel({
    required this.id,
    required this.caseNumber,
    required this.cnrNumber,
    required this.caseType,
    required this.court,
    required this.state,
    required this.district,
    required this.clientName,
    required this.clientContact,
    required this.opponentName,
    required this.opponentAdvocate,
    required this.advocateName,
    required this.filingDate,
    this.nextHearingDate,
    required this.status,
    required this.actsAndSections,
    required this.description,
    this.notes = '',
    this.documents = const [],
    this.timeline = const [],
  });

  CaseModel copyWith({
    String? id,
    String? caseNumber,
    String? cnrNumber,
    String? caseType,
    String? court,
    String? state,
    String? district,
    String? clientName,
    String? clientContact,
    String? opponentName,
    String? opponentAdvocate,
    String? advocateName,
    DateTime? filingDate,
    DateTime? nextHearingDate,
    String? status,
    List<String>? actsAndSections,
    String? description,
    String? notes,
    List<String>? documents,
    List<CaseTimelineEvent>? timeline,
  }) {
    return CaseModel(
      id: id ?? this.id,
      caseNumber: caseNumber ?? this.caseNumber,
      cnrNumber: cnrNumber ?? this.cnrNumber,
      caseType: caseType ?? this.caseType,
      court: court ?? this.court,
      state: state ?? this.state,
      district: district ?? this.district,
      clientName: clientName ?? this.clientName,
      clientContact: clientContact ?? this.clientContact,
      opponentName: opponentName ?? this.opponentName,
      opponentAdvocate: opponentAdvocate ?? this.opponentAdvocate,
      advocateName: advocateName ?? this.advocateName,
      filingDate: filingDate ?? this.filingDate,
      nextHearingDate: nextHearingDate ?? this.nextHearingDate,
      status: status ?? this.status,
      actsAndSections: actsAndSections ?? this.actsAndSections,
      description: description ?? this.description,
      notes: notes ?? this.notes,
      documents: documents ?? this.documents,
      timeline: timeline ?? this.timeline,
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'caseNumber': caseNumber,
      'cnrNumber': cnrNumber,
      'caseType': caseType,
      'court': court,
      'state': state,
      'district': district,
      'clientName': clientName,
      'clientContact': clientContact,
      'opponentName': opponentName,
      'opponentAdvocate': opponentAdvocate,
      'advocateName': advocateName,
      'filingDate': filingDate.toIso8601String(),
      'nextHearingDate': nextHearingDate?.toIso8601String(),
      'status': status,
      'actsAndSections': actsAndSections,
      'description': description,
      'notes': notes,
      'documents': documents,
      'timeline': timeline.map((e) => e.toMap()).toList(),
    };
  }

  factory CaseModel.fromMap(Map<String, dynamic> map) {
    return CaseModel(
      id: map['id'] ?? '',
      caseNumber: map['caseNumber'] ?? '',
      cnrNumber: map['cnrNumber'] ?? '',
      caseType: map['caseType'] ?? 'Civil Suit',
      court: map['court'] ?? 'City Civil Court',
      state: map['state'] ?? 'Maharashtra',
      district: map['district'] ?? 'Mumbai',
      clientName: map['clientName'] ?? '',
      clientContact: map['clientContact'] ?? '',
      opponentName: map['opponentName'] ?? '',
      opponentAdvocate: map['opponentAdvocate'] ?? '',
      advocateName: map['advocateName'] ?? '',
      filingDate: map['filingDate'] != null ? DateTime.parse(map['filingDate']) : DateTime.now(),
      nextHearingDate: map['nextHearingDate'] != null ? DateTime.parse(map['nextHearingDate']) : null,
      status: map['status'] ?? 'Pending',
      actsAndSections: List<String>.from(map['actsAndSections'] ?? []),
      description: map['description'] ?? '',
      notes: map['notes'] ?? '',
      documents: List<String>.from(map['documents'] ?? []),
      timeline: (map['timeline'] as List<dynamic>?)
              ?.map((e) => CaseTimelineEvent.fromMap(Map<String, dynamic>.from(e)))
              .toList() ??
          [],
    );
  }
}
