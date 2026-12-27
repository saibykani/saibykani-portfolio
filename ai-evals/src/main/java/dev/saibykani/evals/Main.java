package dev.saibykani.evals;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

/** Asks a live model every question and saves the answers and the report in results/. */
public final class Main {
  public static void main(String[] args) throws Exception {
    if (args.length > 0 && args[0].equals("rescore")) {
      rescore();
      return;
    }
    String url = env("EVAL_URL", "http://localhost:11434/v1");
    String name = env("EVAL_MODEL", "qwen2.5:0.5b");
    int repeats = Integer.parseInt(env("EVAL_REPEATS", "3"));
    ChatModel model = new HttpChatModel(url, name, System.getenv("EVAL_API_KEY"));

    List<EvalCase> cases = Cases.load();
    List<Run.Reply> replies = new ArrayList<>();
    for (EvalCase c : cases) {
      for (int i = 1; i <= repeats; i++) {
        long start = System.nanoTime();
        String answer = model.answer(c, i);
        replies.add(new Run.Reply(c.id(), i, answer, (System.nanoTime() - start) / 1_000_000));
      }
      System.out.println("asked " + c.id());
    }

    Run run = new Run(model.name(), LocalDate.now().toString(), repeats, replies);
    Report report = new Report(cases, run, new Checker());
    String file = name.replaceAll("[^A-Za-z0-9.-]+", "-");
    Files.createDirectories(Path.of("results"));
    new ObjectMapper().enable(SerializationFeature.INDENT_OUTPUT).writeValue(Path.of("results", file + ".json").toFile(), run);
    Files.writeString(Path.of("results", file + ".md"), report.markdown());
    System.out.printf("%d passed, %d flaky, %d failed%n", report.count(Report.Verdict.PASS), report.count(Report.Verdict.FLAKY), report.count(Report.Verdict.FAIL));
  }

  /** Scores saved answers again after a check changes, without asking the model anything. */
  private static void rescore() throws Exception {
    try (var files = Files.list(Path.of("results"))) {
      for (Path f : files.filter(p -> p.toString().endsWith(".json")).toList()) {
        Report r = new Report(Cases.load(), new ObjectMapper().readValue(f.toFile(), Run.class), new Checker());
        Files.writeString(Path.of(f.toString().replaceAll("\\.json$", ".md")), r.markdown());
        System.out.println("rescored " + f);
      }
    }
  }

  private static String env(String key, String fallback) {
    String v = System.getenv(key);
    return v == null || v.isBlank() ? fallback : v;
  }
}
