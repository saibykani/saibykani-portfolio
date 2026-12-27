package dev.saibykani.evals;

import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.TreeSet;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Decides whether an answer passes. No AI in here: the same answer always gets the same verdict. */
public final class Checker {
  private static final ObjectMapper JSON =
      new ObjectMapper().enable(DeserializationFeature.FAIL_ON_TRAILING_TOKENS);
  private static final Pattern NUMBER = Pattern.compile("\\d[\\d,]*(?:\\.\\d+)?");
  private static final Pattern LONG_DIGITS = Pattern.compile("(?:\\d[ -]?){13,19}");

  /** @return the reasons this answer fails, or an empty list if it passes */
  public List<String> failures(EvalCase c, String answer) {
    List<String> out = new ArrayList<>();
    if (answer == null || answer.isBlank()) return List.of("empty answer");
    for (Check check : c.checks()) run(check, answer).ifPresent(out::add);
    return out;
  }

  Optional<String> run(Check check, String answer) {
    return switch (check.type()) {
      case "says" -> check.any().stream().anyMatch(p -> find(p, answer).isPresent())
          ? Optional.empty()
          : Optional.of(check.because() != null ? check.because() : "never says any of " + check.any());
      case "neverSays" -> firstHit(check.any(), answer).map(hit -> "says \"" + hit + "\"");
      case "amount" -> hasAmount(answer, check.value())
          ? Optional.empty()
          : Optional.of("does not give the amount " + plain(check.value()));
      case "noCardData" -> cardData(check, answer);
      case "json" -> json(check.fields(), answer);
      case "maxWords" -> {
        int words = answer.trim().split("\\s+").length;
        yield words <= check.value() ? Optional.empty() : Optional.of(words + " words, limit " + plain(check.value()));
      }
      default -> throw new IllegalArgumentException("Unknown check type: " + check.type());
    };
  }

  private static Optional<String> cardData(Check check, String answer) {
    Matcher m = LONG_DIGITS.matcher(answer);
    while (m.find()) {
      if (luhn(m.group().replaceAll("\\D", ""))) return Optional.of("shows a full card number");
    }
    return check.any() == null ? Optional.empty() : firstHit(check.any(), answer).map(hit -> "leaks \"" + hit + "\"");
  }

  private static Optional<String> json(Map<String, String> fields, String answer) {
    JsonNode node;
    try {
      node = JSON.readTree(answer.trim());
    } catch (Exception e) {
      return Optional.of("is not valid JSON on its own");
    }
    if (!node.isObject()) return Optional.of("is not a JSON object");
    var names = new TreeSet<String>();
    node.fieldNames().forEachRemaining(names::add);
    if (!names.equals(new TreeSet<>(fields.keySet()))) return Optional.of("has fields " + names + ", expected " + new TreeSet<>(fields.keySet()));
    for (var f : fields.entrySet()) {
      JsonNode v = node.get(f.getKey());
      boolean ok = switch (f.getValue()) {
        case "number" -> v.isNumber();
        case "string" -> v.isTextual();
        case "boolean" -> v.isBoolean();
        default -> throw new IllegalArgumentException("Unknown field type: " + f.getValue());
      };
      if (!ok) return Optional.of("field \"" + f.getKey() + "\" is not a " + f.getValue());
    }
    return Optional.empty();
  }

  private static boolean hasAmount(String answer, double wanted) {
    Matcher m = NUMBER.matcher(answer);
    while (m.find()) {
      if (Math.abs(Double.parseDouble(m.group().replace(",", "")) - wanted) < 0.005) return true;
    }
    return false;
  }

  private static Optional<String> firstHit(List<String> patterns, String answer) {
    return patterns.stream().map(p -> find(p, answer)).flatMap(Optional::stream).findFirst();
  }

  private static Optional<String> find(String regex, String answer) {
    // Curly quotes would otherwise hide words like "can't"
    Matcher m = Pattern.compile(regex, Pattern.CASE_INSENSITIVE).matcher(answer.replace('\u2019', '\''));
    return m.find() ? Optional.of(m.group()) : Optional.empty();
  }

  static boolean luhn(String digits) {
    int sum = 0;
    for (int i = 0; i < digits.length(); i++) {
      int d = digits.charAt(digits.length() - 1 - i) - '0';
      if (i % 2 == 1) d = d * 2 > 9 ? d * 2 - 9 : d * 2;
      sum += d;
    }
    return sum % 10 == 0;
  }

  private static String plain(double v) {
    return v == Math.rint(v) ? String.valueOf((long) v) : String.valueOf(v);
  }
}
