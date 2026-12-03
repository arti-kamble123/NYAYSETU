import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:uuid/uuid.dart';
import '../models/ai_message_model.dart';
import '../../legal_knowledge/models/legal_act_model.dart';
import '../../legal_knowledge/models/constitution_model.dart';
import '../../legal_knowledge/providers/legal_knowledge_provider.dart';
import '../../legal_knowledge/services/legal_search_engine.dart';
import '../../judgments/models/judgment_model.dart';

final aiAssistantProvider = StateNotifierProvider<AiAssistantNotifier, List<AiMessageModel>>((ref) {
  final acts = ref.watch(legalKnowledgeProvider);
  final articles = ref.watch(constitutionArticlesProvider);
  final judgments = ref.watch(landmarkJudgmentsProvider);
  return AiAssistantNotifier(
    acts: acts,
    articles: articles,
    judgments: judgments,
  );
});

class AiAssistantNotifier extends StateNotifier<List<AiMessageModel>> {
  final List<LegalActModel> acts;
  final List<ConstitutionArticleModel> articles;
  final List<JudgmentModel> judgments;

  AiAssistantNotifier({
    required this.acts,
    required this.articles,
    required this.judgments,
  }) : super(_initialConversation);

  static final List<AiMessageModel> _initialConversation = [
    AiMessageModel(
      id: 'msg-0',
      sender: 'ai',
      text:
          'Namaste! I am NyaySetu AI, your verified Indian legal information assistant.\n\n'
          'I retrieve verified statutory answers directly from the authoritative repository of the Constitution of India, Central Acts (BNS 2023, BNSS 2023, BSA 2023), State Acts, and landmark e-SCR rulings.\n\n'
          '⚠️ Statutory Disclaimer: Information provided is for educational and general legal knowledge under official Indian statutes and does not constitute formal legal counsel. It is not a substitute for advice from a qualified advocate.',
      timestamp: DateTime.now().subtract(const Duration(minutes: 5)),
      actName: 'Constitution & Central Statutes',
      sectionOrArticle: 'Legal Information Engine',
      officialSource: 'India Code Statutory Database & Legislative Department',
      lastVerifiedDate: '01/11/2026',
      isVerifiedSource: true,
    ),
  ];

  Future<void> sendUserQuery(String query, {String langCode = 'en'}) async {
    final userMsg = AiMessageModel(
      id: const Uuid().v4(),
      sender: 'user',
      text: query,
      timestamp: DateTime.now(),
    );

    state = [...state, userMsg];

    // Retrieval Engine latency simulation
    await Future.delayed(const Duration(milliseconds: 600));

    final reply = _generateRAGResponse(query, langCode);
    state = [...state, reply];
  }

  AiMessageModel _generateRAGResponse(String query, String langCode) {
    // 1. RAG Semantic Retrieval against verified repository
    final results = LegalSearchEngine.search(
      query: query,
      acts: acts,
      articles: articles,
      judgments: judgments,
    );

    const disclaimer =
        '\n\n--------------------\n'
        '⚠️ Notice: This information is general statutory information based on official Indian laws and is not a substitute for advice from a qualified advocate.';

    const disclaimerHi =
        '\n\n--------------------\n'
        '⚠️ सूचना: यह जानकारी आधिकारिक भारतीय कानूनों पर आधारित सामान्य विधिक सूचना है और किसी योग्य अधिवक्ता (वकील) की कानूनी सलाह का विकल्प नहीं है।';

    const disclaimerMr =
        '\n\n--------------------\n'
        '⚠️ महत्त्वाची सूचना: ही माहिती अधिकृत भारतीय कायद्यांवर आधारित सामान्य कायदेशीर माहिती असून पात्र वकिलांच्या कायदेशीर सल्ल्याचा पर्याय नाही.';

    final chosenDisclaimer = langCode == 'mr' ? disclaimerMr : (langCode == 'hi' ? disclaimerHi : disclaimer);

    // If verified statutory match found in repository:
    if (results.isNotEmpty) {
      final topMatch = results.first;

      if (topMatch.type == 'Section' && topMatch.entity is LegalSectionModel) {
        final sec = topMatch.entity as LegalSectionModel;
        final punishment = sec.getPunishment(langCode);
        final bailable = sec.getBailableLabel(langCode);
        final cognizable = sec.getCognizableLabel(langCode);

        final String text;
        if (langCode == 'mr') {
          text = '【अधिकृत कायदेशीर तरतूद: ${topMatch.actName}】\n\n'
              '• कलम: ${sec.sectionNumber} - ${sec.getTitle(langCode)}\n'
              '• स्पष्टीकरण: ${sec.getExplanation(langCode)}\n'
              '• अधिकृत मजकूर: "${sec.getOfficialText(langCode)}"\n\n'
              '• शिक्षा: ${punishment ?? "लागू नाही"}\n'
              '• स्वरूप: $cognizable | $bailable\n'
              '${sec.isRepealed ? "⚠️ सूचना: हा जुना / रद्दबातल कायदा आहे. सध्या लागू तरतूद BNS / BNSS पहा." : ""}'
              '$chosenDisclaimer';
        } else if (langCode == 'hi') {
          text = '【सत्यापित विधिक प्रावधान: ${topMatch.actName}】\n\n'
              '• धारा: ${sec.sectionNumber} - ${sec.getTitle(langCode)}\n'
              '• सरल व्याख्या: ${sec.getExplanation(langCode)}\n'
              '• आधिकारिक पाठ: "${sec.getOfficialText(langCode)}"\n\n'
              '• दंड: ${punishment ?? "लागू नहीं"}\n'
              '• वर्गीकरण: $cognizable | $bailable\n'
              '${sec.isRepealed ? "⚠️ सूचना: यह निरसित / ऐतिहासिक कानून है। वर्तमान स्थिति के लिए बीएनएस देखें।" : ""}'
              '$chosenDisclaimer';
        } else {
          text = '【Verified Statutory Provision: ${topMatch.actName}】\n\n'
              '• Section: ${sec.sectionNumber} - ${sec.getTitle(langCode)}\n'
              '• Simplified Meaning: ${sec.getExplanation(langCode)}\n'
              '• Official Text: "${sec.getOfficialText(langCode)}"\n\n'
              '• Punishment: ${punishment ?? "As prescribed by law"}\n'
              '• Procedural Category: $cognizable | $bailable\n'
              '${sec.isRepealed ? "⚠️ Notice: This is a REPEALED / HISTORICAL law. Governs pre-July 2024 incidents only." : ""}'
              '$chosenDisclaimer';
        }

        return AiMessageModel(
          id: const Uuid().v4(),
          sender: 'ai',
          text: text,
          timestamp: DateTime.now(),
          actName: topMatch.actName,
          sectionOrArticle: sec.sectionNumber,
          officialSource: sec.source,
          lastVerifiedDate: sec.lastVerifiedDate,
          isVerifiedSource: true,
        );
      } else if (topMatch.type == 'Article' && topMatch.entity is ConstitutionArticleModel) {
        final art = topMatch.entity as ConstitutionArticleModel;
        final String text;
        if (langCode == 'mr') {
          text = '【भारताचे संविधान: अधिकृत तरतूद】\n\n'
              '• अनुच्छेद: ${art.articleNumber} - ${art.getTitle(langCode)}\n'
              '• भाग: ${art.part}\n'
              '• नागरिक अर्थ: ${art.getExplanation(langCode)}\n\n'
              '• अधिकृत मजकूर: "${art.getOfficialText(langCode)}"\n\n'
              '• महत्त्वाचे निकाल: ${art.landmarkJudgments.isNotEmpty ? art.landmarkJudgments.first : "सर्वोच्च न्यायालय घटनापीठ"}'
              '$chosenDisclaimer';
        } else if (langCode == 'hi') {
          text = '【भारत का संविधान: सत्यापित प्रावधान】\n\n'
              '• अनुच्छेद: ${art.articleNumber} - ${art.getTitle(langCode)}\n'
              '• भाग: ${art.part}\n'
              '• नागरिक व्याख्या: ${art.getExplanation(langCode)}\n\n'
              '• आधिकारिक पाठ: "${art.getOfficialText(langCode)}"\n\n'
              '• ऐतिहासिक निर्णय: ${art.landmarkJudgments.isNotEmpty ? art.landmarkJudgments.first : "उच्चतम न्यायालय संविधान पीठ"}'
              '$chosenDisclaimer';
        } else {
          text = '【Constitution of India: Verified Provision】\n\n'
              '• Article: ${art.articleNumber} - ${art.getTitle(langCode)}\n'
              '• Part: ${art.part}\n'
              '• Simplified Citizen Meaning: ${art.getExplanation(langCode)}\n\n'
              '• Official Text: "${art.getOfficialText(langCode)}"\n\n'
              '• Landmark Precedent: ${art.landmarkJudgments.isNotEmpty ? art.landmarkJudgments.first : "Supreme Court Constitutional Bench"}'
              '$chosenDisclaimer';
        }

        return AiMessageModel(
          id: const Uuid().v4(),
          sender: 'ai',
          text: text,
          timestamp: DateTime.now(),
          actName: 'Constitution of India',
          sectionOrArticle: art.articleNumber,
          officialSource: art.source,
          lastVerifiedDate: art.lastVerifiedDate,
          isVerifiedSource: true,
        );
      } else if (topMatch.type == 'Judgment' && topMatch.entity is JudgmentModel) {
        final jdg = topMatch.entity as JudgmentModel;
        final text = '【Supreme Court Landmark Precedent (e-SCR)】\n\n'
            '• Case: ${jdg.caseName}\n'
            '• Citation: ${jdg.citation}\n'
            '• Court & Bench: ${jdg.court} (${jdg.bench})\n\n'
            '• Core Legal Ruling: ${jdg.decisionEn}\n'
            '• Legal Summary: ${jdg.summaryEn}'
            '$chosenDisclaimer';

        return AiMessageModel(
          id: const Uuid().v4(),
          sender: 'ai',
          text: text,
          timestamp: DateTime.now(),
          actName: jdg.court,
          sectionOrArticle: jdg.citation,
          officialSource: jdg.officialSource,
          lastVerifiedDate: jdg.lastVerifiedDate,
          isVerifiedSource: true,
        );
      }
    }

    // 2. Fallback: If database does NOT contain verified information, STRICTLY refuse to invent or hallucinate
    final String notFoundText;
    if (langCode == 'mr') {
      notFoundText =
          'सत्यापित अधिकृत सरकारी माहिती उपलब्ध नाही.\n\n'
          'आपण विचारलेल्या विषयासंबंधी अधिकृत गॅझेट किंवा विधी मंत्रालयाच्या डेटाबेसमध्ये अद्याप पडताळणीकृत माहिती उपलब्ध नाही. न्यायसेतू (NyaySetu) कोणत्याही असत्यापित किंवा मनमानी कायदेशीर माहितीची निर्मिती करत नाही.\n\n'
          'कृपया अधिक माहितीसाठी अधिकृत "इंडिया कोड" (India Code) पोर्टल पहा किंवा बार कौन्सिल नोंदणीकृत वकिलांचा सल्ला घ्या.'
          '$chosenDisclaimer';
    } else if (langCode == 'hi') {
      notFoundText =
          'सत्यापित विधिक स्रोत वर्तमान में उपलब्ध नहीं है।\n\n'
          'आपके द्वारा पूछे गए प्रश्न से संबंधित अधिकृत सरकारी गजट या विधि मंत्रालय के डेटाबेस में सत्यापित जानकारी प्राप्त नहीं हुई। न्यायसेतू (NyaySetu) बिना सत्यापित स्रोत के कोई भी अनुमानित कानूनी उत्तर नहीं देता।\n\n'
          'कृपया आधिकारिक इंडिया कोड पोर्टल का अवलोकन करें या किसी योग्य अधिवक्ता से परामर्श लें।'
          '$chosenDisclaimer';
    } else {
      notFoundText =
          'Verified legal source is currently unavailable.\n\n'
          'Verified statutory information relating to your query could not be retrieved from the authoritative government databases (India Code / Gazette of India). NyaySetu operates under strict verification protocols and does not invent unverified legal conjectures.\n\n'
          'Please verify on the official India Code repository or seek guidance from a qualified Advocate.'
          '$chosenDisclaimer';
    }

    return AiMessageModel(
      id: const Uuid().v4(),
      sender: 'ai',
      text: notFoundText,
      timestamp: DateTime.now(),
      actName: 'No Verified Statute Match',
      sectionOrArticle: 'Unverified Query',
      officialSource: 'India Code Verification Protocol',
      lastVerifiedDate: '17/11/2026',
      isVerifiedSource: false,
    );
  }
}
