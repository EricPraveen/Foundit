package com.campusfind.features.matching;

import com.campusfind.domain.matching.MatchRelevance;
import com.campusfind.infrastructure.persistence.entity.FoundItemEntity;
import com.campusfind.infrastructure.persistence.entity.LostReportEntity;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;
import java.util.regex.Pattern;
import org.springframework.stereotype.Component;

/**
 * Modular rule-based scoring engine comparing Lost Reports and Available Found Items.
 * Uses deterministic text normalization, keyword overlap, category, location, date proximity,
 * and internal identifying features comparison without exposing private details in output reasons.
 */
@Component
public class RuleBasedMatchScorer {

    private static final int MIN_MATCH_SCORE = 40;
    private static final Pattern NON_ALNUM = Pattern.compile("[^a-z0-9\\s]");
    private static final Pattern MULTI_SPACE = Pattern.compile("\\s+");

    private static final Set<String> STOP_WORDS = Set.of(
            "a", "an", "and", "at", "by", "for", "from", "in", "is", "it", "my",
            "of", "on", "or", "the", "to", "was", "with", "this", "that", "near",
            "lost", "found", "item", "report", "please", "very", "around"
    );

    public record MatchEvaluation(int score, MatchRelevance relevance, List<String> safeReasons) {}

    public Optional<MatchEvaluation> evaluate(LostReportEntity lost, FoundItemEntity found) {
        if (lost == null || found == null) {
            return Optional.empty();
        }
        if (lost.getStudent() != null && found.getFinder() != null
                && lost.getStudent().getId().equals(found.getFinder().getId())) {
            return Optional.empty();
        }

        int score = 0;
        List<String> reasons = new ArrayList<>();

        // 1. Category matching (+30)
        boolean sameCategory = lost.getCategory() != null && found.getCategory() != null
                && lost.getCategory().getId().equals(found.getCategory().getId());
        if (sameCategory) {
            score += 30;
            reasons.add("Same category (" + found.getCategory().getName() + ")");
        }

        // 2. Title similarity (up to +30)
        Set<String> lostTitleTokens = tokenize(lost.getTitle());
        Set<String> foundTitleTokens = tokenize(found.getTitle());
        String normLostTitle = normalize(lost.getTitle());
        String normFoundTitle = normalize(found.getTitle());

        int titleScore = 0;
        if (!normLostTitle.isBlank() && normLostTitle.equals(normFoundTitle)) {
            titleScore = 30;
        } else {
            double titleSim = overlapRatio(lostTitleTokens, foundTitleTokens);
            titleScore = (int) Math.round(titleSim * 26.0);
            if (titleScore > 0 && (!normLostTitle.isBlank() && !normFoundTitle.isBlank())
                    && (normLostTitle.contains(normFoundTitle) || normFoundTitle.contains(normLostTitle))) {
                titleScore = Math.min(30, titleScore + 4);
            }
        }
        if (titleScore > 0) {
            score += titleScore;
            reasons.add("Similar item name/keywords");
        }

        // 3. Description keyword overlap (up to +15)
        Set<String> lostBodyTokens = new HashSet<>(lostTitleTokens);
        lostBodyTokens.addAll(tokenize(lost.getDescription()));
        Set<String> foundBodyTokens = new HashSet<>(foundTitleTokens);
        foundBodyTokens.addAll(tokenize(found.getDescription()));

        int keywordOverlapCount = countShared(lostBodyTokens, foundBodyTokens);
        int keywordScore = Math.min(15, keywordOverlapCount * 5);
        if (keywordScore > 0) {
            score += keywordScore;
            reasons.add("Matching description keywords");
        }

        // 4. Internal identifying features check (up to +10, never leaked in reasons)
        int featureScore = 0;
        if (lost.getDistinctiveFeatures() != null && !lost.getDistinctiveFeatures().isBlank()) {
            Set<String> featureTokens = tokenize(lost.getDistinctiveFeatures());
            Set<String> foundFullTokens = new HashSet<>(foundBodyTokens);
            foundFullTokens.addAll(tokenize(found.getSpecificLocation()));
            int featureHits = countShared(featureTokens, foundFullTokens);
            featureScore = Math.min(10, featureHits * 5);
            if (featureScore > 0) {
                score += featureScore;
                reasons.add("Identifying characteristics align");
            }
        }

        if (lost.getColour() != null && !lost.getColour().isBlank()
                && found.getColour() != null && !found.getColour().isBlank()
                && normalize(lost.getColour()).equals(normalize(found.getColour()))) {
            score += 5;
            reasons.add("Matching item colour");
        }

        if (lost.getBrandModel() != null && !lost.getBrandModel().isBlank()
                && found.getBrandModel() != null && !found.getBrandModel().isBlank()) {
            String lb = normalize(lost.getBrandModel());
            String fb = normalize(found.getBrandModel());
            if (!lb.isBlank() && (lb.equals(fb) || lb.contains(fb) || fb.contains(lb))) {
                score += 8;
                reasons.add("Matching brand/model");
            }
        }

        // Require at least one positive text/feature signal so unrelated same-category items don't match
        if (titleScore == 0 && keywordScore == 0 && featureScore == 0) {
            return Optional.empty();
        }
        // Require either same category or strong multi-signal text similarity
        if (!sameCategory && (titleScore + keywordScore) < 25) {
            return Optional.empty();
        }

        // 5. Location similarity (+15 exact location, +6 similar zone/name)
        if (lost.getLocation() != null && found.getLocation() != null) {
            if (lost.getLocation().getId().equals(found.getLocation().getId())) {
                score += 15;
                reasons.add("Same campus location (" + found.getLocation().getName() + ")");
            } else {
                Set<String> lostLocTokens = tokenize(lost.getLocation().getName());
                Set<String> foundLocTokens = tokenize(found.getLocation().getName());
                if (countShared(lostLocTokens, foundLocTokens) > 0) {
                    score += 6;
                    reasons.add("Nearby campus area");
                }
            }
        }

        // 6. Date proximity (up to +10)
        Instant lostAt = lost.getLostAt();
        Instant foundAt = found.getFoundAt();
        if (lostAt != null && foundAt != null) {
            long deltaHours = ChronoUnit.HOURS.between(lostAt, foundAt);
            if (deltaHours >= -24 && deltaHours <= 72) {
                score += 10;
                reasons.add("Close date timeframe");
            } else if ((deltaHours >= -72 && deltaHours < -24) || (deltaHours > 72 && deltaHours <= 168)) {
                score += 6;
                reasons.add("Compatible date timeframe");
            } else if (deltaHours > 168 && deltaHours <= 720) {
                score += 3;
            }
        }

        score = Math.min(100, score);
        if (score < MIN_MATCH_SCORE) {
            return Optional.empty();
        }

        MatchRelevance relevance;
        if (score >= 70) {
            relevance = MatchRelevance.HIGH;
        } else if (score >= 50) {
            relevance = MatchRelevance.MEDIUM;
        } else {
            relevance = MatchRelevance.LOW;
        }

        return Optional.of(new MatchEvaluation(score, relevance, List.copyOf(reasons)));
    }

    static String normalize(String input) {
        if (input == null) {
            return "";
        }
        String lower = input.toLowerCase(Locale.ROOT).trim();
        String stripped = NON_ALNUM.matcher(lower).replaceAll(" ");
        return MULTI_SPACE.matcher(stripped).replaceAll(" ").trim();
    }

    static Set<String> tokenize(String input) {
        String normalized = normalize(input);
        if (normalized.isEmpty()) {
            return Set.of();
        }
        Set<String> tokens = new HashSet<>();
        for (String token : normalized.split(" ")) {
            if (token.length() >= 2 && !STOP_WORDS.contains(token)) {
                tokens.add(token);
            }
        }
        return tokens;
    }

    private static int countShared(Set<String> a, Set<String> b) {
        if (a.isEmpty() || b.isEmpty()) {
            return 0;
        }
        int shared = 0;
        for (String token : a) {
            if (b.contains(token)) {
                shared++;
            }
        }
        return shared;
    }

    private static double overlapRatio(Set<String> a, Set<String> b) {
        if (a.isEmpty() || b.isEmpty()) {
            return 0.0;
        }
        int shared = countShared(a, b);
        if (shared == 0) {
            return 0.0;
        }
        int minSize = Math.min(a.size(), b.size());
        return (double) shared / (double) minSize;
    }
}
