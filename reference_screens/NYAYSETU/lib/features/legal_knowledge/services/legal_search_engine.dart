import '../models/legal_act_model.dart';
import '../models/constitution_model.dart';
import '../../judgments/models/judgment_model.dart';

class LegalSearchResult {
  final String title;
  final String subtitle;
  final String snippet;
  final String type; // 'Section', 'Article', 'Act', 'Judgment'
  final dynamic entity; // LegalSectionModel, ConstitutionArticleModel, LegalActModel, or JudgmentModel
  final String? actName;
  final String? sectionOrArticleNumber;
  final String source;
  final String lastVerifiedDate;
  final bool isHistorical;
  final int score;

  const LegalSearchResult({
    required this.title,
    required this.subtitle,
    required this.snippet,
    required this.type,
    required this.entity,
    this.actName,
    this.sectionOrArticleNumber,
    required this.source,
    required this.lastVerifiedDate,
    this.isHistorical = false,
    this.score = 0,
  });
}

class LegalSearchEngine {
  /// Global Trilingual Search across all legal repositories
  static List<LegalSearchResult> search({
    required String query,
    required List<LegalActModel> acts,
    required List<ConstitutionArticleModel> articles,
    required List<JudgmentModel> judgments,
    String? categoryFilter,
    String? stateFilter,
    bool? currentOnly,
  }) {
    final cleanQuery = query.trim().toLowerCase();
    if (cleanQuery.isEmpty) return [];

    final List<LegalSearchResult> results = [];

    // Query tokens and normalized patterns
    final tokens = cleanQuery.split(RegExp(r'\s+')).where((t) => t.isNotEmpty).toList();

    // Specific section/article pattern matching (e.g. "bns 103", "section 103", "art 21", "article 21")
    final hasBnsPattern = cleanQuery.contains('bns') || cleanQuery.contains('न्याय संहिता');
    final hasBnssPattern = cleanQuery.contains('bnss') || cleanQuery.contains('नागरिक सुरक्षा');
    final hasBsaPattern = cleanQuery.contains('bsa') || cleanQuery.contains('साक्ष्य');
    final hasArticlePattern = cleanQuery.contains('art') || cleanQuery.contains('article') || cleanQuery.contains('अनुच्छेद') || cleanQuery.contains('कलम');

    // Extract numbers if present
    final numberMatch = RegExp(r'\d+').firstMatch(cleanQuery);
    final extractedNumber = numberMatch?.group(0);

    // 1. Search Constitution Articles
    for (final art in articles) {
      int score = 0;
      final artNumLower = art.articleNumber.toLowerCase();
      final titleEnLower = art.titleEn.toLowerCase();
      final titleHiLower = art.titleHi.toLowerCase();
      final titleMrLower = art.titleMr.toLowerCase();
      final textEnLower = art.officialTextEn.toLowerCase();
      final textHiLower = art.officialTextHi.toLowerCase();
      final textMrLower = art.officialTextMr.toLowerCase();
      final expEnLower = art.simpleExplanationEn.toLowerCase();
      final expHiLower = art.simpleExplanationHi.toLowerCase();
      final expMrLower = art.simpleExplanationMr.toLowerCase();

      // Direct Article Number Match (e.g. "Article 21" or "21")
      if (cleanQuery == artNumLower || (hasArticlePattern && extractedNumber != null && artNumLower.contains(extractedNumber))) {
        score += 150;
      } else if (extractedNumber != null && artNumLower.endsWith(' $extractedNumber')) {
        score += 80;
      }

      // Exact title matches
      if (titleEnLower.contains(cleanQuery) || titleHiLower.contains(cleanQuery) || titleMrLower.contains(cleanQuery)) {
        score += 60;
      }

      // Keyword token matches
      for (final t in tokens) {
        if (titleEnLower.contains(t) || titleHiLower.contains(t) || titleMrLower.contains(t)) {
          score += 25;
        } else if (expEnLower.contains(t) || expHiLower.contains(t) || expMrLower.contains(t)) {
          score += 15;
        } else if (textEnLower.contains(t) || textHiLower.contains(t) || textMrLower.contains(t)) {
          score += 10;
        }
      }

      // Transliterated keyword matching
      if (_matchesConcept(cleanQuery, ['equality', 'समता', 'समानता']) && art.articleNumber == 'Article 14') score += 50;
      if (_matchesConcept(cleanQuery, ['speech', 'freedom', 'अभिव्यक्ति', 'भाषण', 'स्वातंत्र्य']) && art.articleNumber == 'Article 19') score += 50;
      if (_matchesConcept(cleanQuery, ['life', 'liberty', 'privacy', 'प्राण', 'निजता', 'जीवित', 'गोपनीयता']) && art.articleNumber == 'Article 21') score += 50;
      if (_matchesConcept(cleanQuery, ['education', 'शिक्षा', 'शिक्षण']) && art.articleNumber == 'Article 21A') score += 50;
      if (_matchesConcept(cleanQuery, ['writs', 'remedies', 'उपचार', 'रिट']) && art.articleNumber == 'Article 32') score += 50;
      if (_matchesConcept(cleanQuery, ['legal aid', 'विधिक सहायता', 'मोफत विधी']) && art.articleNumber == 'Article 39A') score += 50;

      if (score > 0) {
        results.add(LegalSearchResult(
          title: '${art.articleNumber}: ${art.titleEn}',
          subtitle: '${art.part} | ${art.titleHi} | ${art.titleMr}',
          snippet: art.simpleExplanationEn,
          type: 'Article',
          entity: art,
          actName: 'Constitution of India',
          sectionOrArticleNumber: art.articleNumber,
          source: art.source,
          lastVerifiedDate: art.lastVerifiedDate,
          score: score,
        ));
      }
    }

    // 2. Search Acts and Sections
    for (final act in acts) {
      if (categoryFilter != null && categoryFilter != 'ALL' && act.category != categoryFilter) {
        continue;
      }
      if (stateFilter != null && stateFilter != 'ALL' && act.stateCode != stateFilter) {
        continue;
      }
      if (currentOnly == true && act.isRepealed) {
        continue;
      }

      // Check Act level match
      int actScore = 0;
      final actTitleEn = act.titleEn.toLowerCase();
      final actTitleHi = act.titleHi.toLowerCase();
      final actTitleMr = act.titleMr.toLowerCase();

      if (actTitleEn.contains(cleanQuery) || actTitleHi.contains(cleanQuery) || actTitleMr.contains(cleanQuery)) {
        actScore += 40;
      }

      if (actScore > 0) {
        results.add(LegalSearchResult(
          title: act.titleEn,
          subtitle: '${act.category} | ${act.getStatusLabel('en')}',
          snippet: act.summaryEn,
          type: 'Act',
          entity: act,
          actName: act.titleEn,
          source: act.officialSource,
          lastVerifiedDate: act.lastVerifiedDate,
          isHistorical: act.isRepealed,
          score: actScore,
        ));
      }

      // Check Sections inside Act
      for (final sec in act.sections) {
        int secScore = 0;
        final secNumLower = sec.sectionNumber.toLowerCase();
        final secTitleEn = sec.sectionTitleEn.toLowerCase();
        final secTitleHi = sec.sectionTitleHi.toLowerCase();
        final secTitleMr = sec.sectionTitleMr.toLowerCase();
        final expEn = sec.simpleExplanationEn.toLowerCase();
        final expHi = sec.simpleExplanationHi.toLowerCase();
        final expMr = sec.simpleExplanationMr.toLowerCase();
        final textEn = sec.officialTextEn.toLowerCase();

        // Exact section query like "BNS 103" or "103"
        if (extractedNumber != null && secNumLower.contains(extractedNumber)) {
          if (hasBnsPattern && act.id == 'act-bns') {
            secScore += 160;
          } else if (hasBnssPattern && act.id == 'act-bnss') {
            secScore += 160;
          } else if (hasBsaPattern && act.id == 'act-bsa') {
            secScore += 160;
          } else {
            secScore += 70;
          }
        }

        // Title matches
        if (secTitleEn.contains(cleanQuery) || secTitleHi.contains(cleanQuery) || secTitleMr.contains(cleanQuery)) {
          secScore += 50;
        }

        // Keyword tokens in explanation or text
        for (final t in tokens) {
          if (secTitleEn.contains(t) || secTitleHi.contains(t) || secTitleMr.contains(t)) {
            secScore += 20;
          } else if (expEn.contains(t) || expHi.contains(t) || expMr.contains(t)) {
            secScore += 15;
          } else if (textEn.contains(t)) {
            secScore += 10;
          }
        }

        // Domain concept mappings
        if (_matchesConcept(cleanQuery, ['murder', 'killing', 'lynching', 'हत्या', 'खून', 'मॉब लिंचिंग'])) {
          if (sec.sectionNumber.contains('103') && act.id == 'act-bns') secScore += 120;
          if (sec.sectionNumber.contains('302') && act.id == 'act-ipc-historical') secScore += 90;
        }

        if (_matchesConcept(cleanQuery, ['breach of trust', 'misappropriation', 'विश्वासघात', 'अमानत', 'न्यासभंग'])) {
          if (sec.sectionNumber.contains('316') && act.id == 'act-bns') secScore += 120;
          if (sec.sectionNumber.contains('406')) secScore += 80;
        }

        if (_matchesConcept(cleanQuery, ['cheating', 'fraud', 'छल', 'धोखाधड़ी', 'फसवणूक'])) {
          if (sec.sectionNumber.contains('318') && act.id == 'act-bns') secScore += 120;
          if (sec.sectionNumber.contains('420')) secScore += 80;
        }

        if (_matchesConcept(cleanQuery, ['fir', 'zero fir', 'e-fir', 'एफआईआर', 'झिरो एफआयआर'])) {
          if (sec.sectionNumber.contains('173') && act.id == 'act-bnss') secScore += 140;
          if (sec.sectionNumber.contains('154')) secScore += 80;
        }

        if (_matchesConcept(cleanQuery, ['cheque', 'bounce', '138', 'चेक बाउंस', 'धनादेश'])) {
          if (sec.sectionNumber.contains('138') && act.id == 'act-ni') secScore += 140;
        }

        if (_matchesConcept(cleanQuery, ['rent', 'leave and licence', 'भाडेकरार', 'किराया', 'नोंदणी', 'मालमत्ता'])) {
          if (sec.sectionNumber.contains('55') && act.id == 'act-mh-rent') secScore += 130;
          if (sec.sectionNumber.contains('148') && act.id == 'act-mh-mlrc') secScore += 110;
          if (sec.sectionNumber.contains('316')) secScore += 80; // Property criminal breach
        }

        if (_matchesConcept(cleanQuery, ['7/12', 'satbara', 'सातबारा', 'revenue', 'महसूल'])) {
          if (sec.sectionNumber.contains('148') && act.id == 'act-mh-mlrc') secScore += 140;
        }

        if (secScore > 0) {
          results.add(LegalSearchResult(
            title: '${sec.sectionNumber}: ${sec.sectionTitleEn}',
            subtitle: '${act.shortTitleEn} | ${sec.sectionTitleHi} | ${sec.sectionTitleMr}',
            snippet: sec.simpleExplanationEn,
            type: 'Section',
            entity: sec,
            actName: act.titleEn,
            sectionOrArticleNumber: sec.sectionNumber,
            source: sec.source,
            lastVerifiedDate: sec.lastVerifiedDate,
            isHistorical: act.isRepealed || sec.isRepealed,
            score: secScore,
          ));
        }
      }
    }

    // 3. Search Landmark Judgments
    for (final jdg in judgments) {
      int jdgScore = 0;
      final nameLower = jdg.caseName.toLowerCase();
      final citationLower = jdg.citation.toLowerCase();
      final summaryLower = jdg.summaryEn.toLowerCase();
      final courtLower = jdg.court.toLowerCase();

      if (nameLower.contains(cleanQuery) || citationLower.contains(cleanQuery)) {
        jdgScore += 60;
      }

      for (final t in tokens) {
        if (nameLower.contains(t) || citationLower.contains(t)) {
          jdgScore += 25;
        } else if (summaryLower.contains(t)) {
          jdgScore += 15;
        } else if (courtLower.contains(t)) {
          jdgScore += 10;
        }
      }

      if (_matchesConcept(cleanQuery, ['basic structure', 'kesavananda', 'केशवानंद'])) {
        if (jdg.id.contains('kesavananda')) jdgScore += 120;
      }
      if (_matchesConcept(cleanQuery, ['privacy', 'puttaswamy', 'निजता', 'गोपनीयता'])) {
        if (jdg.id.contains('puttaswamy')) jdgScore += 120;
      }
      if (_matchesConcept(cleanQuery, ['arrest', 'custody', 'torture', 'dk basu', 'डीके बासु'])) {
        if (jdg.id.contains('dkbasu')) jdgScore += 120;
      }

      if (jdgScore > 0) {
        results.add(LegalSearchResult(
          title: '${jdg.caseName} ${jdg.citation}',
          subtitle: '${jdg.court} | Bench: ${jdg.bench}',
          snippet: jdg.summaryEn,
          type: 'Judgment',
          entity: jdg,
          actName: jdg.court,
          source: jdg.officialSource,
          lastVerifiedDate: jdg.lastVerifiedDate,
          score: jdgScore,
        ));
      }
    }

    // Sort by descending score
    results.sort((a, b) => b.score.compareTo(a.score));
    return results;
  }

  static bool _matchesConcept(String query, List<String> concepts) {
    for (final c in concepts) {
      if (query.contains(c.toLowerCase())) return true;
    }
    return false;
  }
}
