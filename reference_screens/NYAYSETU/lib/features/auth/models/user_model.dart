class UserModel {
  final String id;
  final String name;
  final String email;
  final String mobile;
  final String role; // 'ADVOCATE', 'CLIENT', 'CITIZEN'
  final String? barRegistrationNumber;
  final List<String> practiceCourts;
  final String state;
  final String district;
  final String? photoUrl;
  final bool isVerified;
  final DateTime createdAt;

  const UserModel({
    required this.id,
    required this.name,
    required this.email,
    required this.mobile,
    required this.role,
    this.barRegistrationNumber,
    this.practiceCourts = const [],
    this.state = 'Maharashtra',
    this.district = 'Mumbai',
    this.photoUrl,
    this.isVerified = false,
    required this.createdAt,
  });

  UserModel copyWith({
    String? id,
    String? name,
    String? email,
    String? mobile,
    String? role,
    String? barRegistrationNumber,
    List<String>? practiceCourts,
    String? state,
    String? district,
    String? photoUrl,
    bool? isVerified,
    DateTime? createdAt,
  }) {
    return UserModel(
      id: id ?? this.id,
      name: name ?? this.name,
      email: email ?? this.email,
      mobile: mobile ?? this.mobile,
      role: role ?? this.role,
      barRegistrationNumber: barRegistrationNumber ?? this.barRegistrationNumber,
      practiceCourts: practiceCourts ?? this.practiceCourts,
      state: state ?? this.state,
      district: district ?? this.district,
      photoUrl: photoUrl ?? this.photoUrl,
      isVerified: isVerified ?? this.isVerified,
      createdAt: createdAt ?? this.createdAt,
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'name': name,
      'email': email,
      'mobile': mobile,
      'role': role,
      'barRegistrationNumber': barRegistrationNumber,
      'practiceCourts': practiceCourts,
      'state': state,
      'district': district,
      'photoUrl': photoUrl,
      'isVerified': isVerified,
      'createdAt': createdAt.toIso8601String(),
    };
  }

  factory UserModel.fromMap(Map<String, dynamic> map) {
    return UserModel(
      id: map['id'] ?? '',
      name: map['name'] ?? '',
      email: map['email'] ?? '',
      mobile: map['mobile'] ?? '',
      role: map['role'] ?? 'CITIZEN',
      barRegistrationNumber: map['barRegistrationNumber'],
      practiceCourts: List<String>.from(map['practiceCourts'] ?? []),
      state: map['state'] ?? 'Maharashtra',
      district: map['district'] ?? 'Mumbai',
      photoUrl: map['photoUrl'],
      isVerified: map['isVerified'] ?? false,
      createdAt: map['createdAt'] != null ? DateTime.parse(map['createdAt']) : DateTime.now(),
    );
  }
}
