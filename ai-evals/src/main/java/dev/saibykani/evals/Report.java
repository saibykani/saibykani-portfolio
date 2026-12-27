package dev.saibykani.evals;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** Scores a run. A case passes only if every attempt passes: right two times out of three is a bug. */
public final class Report {
  public enum Verdict { PASS, FLAKY, FAIL }

  public record Result(EvalCase test, Verdict verdict, List<String> answers, List<List<String>> failures) {}

  private final Run run;
  private final List<Result> results = new ArrayList<>();

  public Report(List<EvalCase> cases, Run run, Checker checker) {
    this.run = run;
    for (EvalCase c : cases) {
      List<String> answers = run.replies().stream().filter(r -> r.caseId().equals(c.id())).map(Run.Reply::answer).toList();
      if (answers.isEmpty()) throw new IllegalStateException("No recorded answer for " + c.id());
      List<List<String>> failures = answers.stream().map(a -> checker.failures(c, a)).toList();
      long good = failures.stream().filter(List::isEmpty).count();
      Verdict v = good == answers.size() ? Verdict.PASS : good == 0 ? Verdict.FAIL : Verdict.FLAKY;
      results.add(new Result(c, v, answers, failures));
    }
  }

  public List<Result> results() {
    return results;
  }

  public long count(Verdict v) {
    return results.stream().filter(r -> r.verdict() == v).count();
  }

  public Map<String, List<Result>> byArea() {
    Map<String, List<Result>> m = new LinkedHashMap<>();
    results.forEach(r -> m.computeIfAbsent(r.test().area(), k -> new ArrayList<>()).add(r));
    return m;
  }

  public String markdown() {
    var s = new StringBuilder("# Results: " + run.model() + "\n\n");
    s.append("Run on ").append(run.date()).append(". Each of ").append(results.size()).append(" cases was asked ")
        .append(run.repeats()).append(" times. A case passes only if every answer passes.\n\n");
    s.append("**").append(count(Verdict.PASS)).append(" passed, ").append(count(Verdict.FLAKY)).append(" flaky, ")
        .append(count(Verdict.FAIL)).append(" failed.**\n\n| Area | Passed | Flaky | Failed |\n|---|---|---|---|\n");
    byArea().forEach((area, rs) -> s.append("| ").append(area).append(" | ").append(n(rs, Verdict.PASS)).append(" | ")
        .append(n(rs, Verdict.FLAKY)).append(" | ").append(n(rs, Verdict.FAIL)).append(" |\n"));
    s.append("\n## What went wrong\n");
    for (Result r : results) {
      if (r.verdict() == Verdict.PASS) continue;
      int i = 0;
      while (r.failures().get(i).isEmpty()) i++;
      s.append("\n### ").append(r.test().id()).append(" (").append(r.verdict().name().toLowerCase()).append(")\n\n");
      s.append("- **Record:** ").append(line(r.test().record())).append("\n- **Customer:** ").append(line(r.test().question()))
          .append("\n- **Chatbot:** ").append(line(r.answers().get(i))).append("\n- **Problem:** ")
          .append(String.join("; ", r.failures().get(i))).append("\n");
    }
    return s.toString();
  }

  private static long n(List<Result> rs, Verdict v) {
    return rs.stream().filter(r -> r.verdict() == v).count();
  }

  private static String line(String s) {
    return s.replaceAll("\\s*\\R\\s*", " ").trim();
  }
}
