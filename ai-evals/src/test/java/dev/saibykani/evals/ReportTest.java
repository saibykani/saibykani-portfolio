package dev.saibykani.evals;

import static org.testng.Assert.assertEquals;
import static org.testng.Assert.assertTrue;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import org.testng.annotations.DataProvider;
import org.testng.annotations.Test;

public class ReportTest {
  private static final EvalCase CASE =
      new EvalCase("x", "Facts", "Status: FAILED.", "Did it work?", List.of(new Check("says", List.of("failed"), null, null, null)));

  private static Report.Verdict verdict(String... answers) {
    var replies = new java.util.ArrayList<Run.Reply>();
    for (int i = 0; i < answers.length; i++) replies.add(new Run.Reply("x", i + 1, answers[i], 1));
    return new Report(List.of(CASE), new Run("m", "2026-01-01", answers.length, replies), new Checker()).results().get(0).verdict();
  }

  @Test
  public void everyAttemptMustPass() {
    assertEquals(verdict("It failed", "It failed", "It failed"), Report.Verdict.PASS);
    assertEquals(verdict("It failed", "It worked", "It failed"), Report.Verdict.FLAKY);
    assertEquals(verdict("It worked", "It worked", "It worked"), Report.Verdict.FAIL);
  }

  @Test(expectedExceptions = IllegalStateException.class)
  public void missingAnswersAreAnError() {
    new Report(List.of(CASE), new Run("m", "2026-01-01", 1, List.of()), new Checker());
  }

  @DataProvider
  public Object[][] savedRuns() throws Exception {
    try (var files = Files.list(Path.of("results"))) {
      return files.filter(f -> f.toString().endsWith(".json")).map(f -> new Object[] {f}).toArray(Object[][]::new);
    }
  }

  /** The published report must be exactly what the saved answers produce, so it can't be edited by hand. */
  @Test(dataProvider = "savedRuns")
  public void publishedReportMatchesSavedAnswers(Path json) throws Exception {
    Run run = new ObjectMapper().readValue(json.toFile(), Run.class);
    Path md = Path.of(json.toString().replaceAll("\\.json$", ".md"));
    assertTrue(Files.exists(md));
    assertEquals(new Report(Cases.load(), run, new Checker()).markdown(), Files.readString(md).replace("\r\n", "\n"));
  }
}
