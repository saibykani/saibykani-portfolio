package dev.saibykani.evals;

import java.util.List;

/** Everything one run produced. Saved as JSON so results can be re-checked without the model. */
public record Run(String model, String date, int repeats, List<Reply> replies) {
  public record Reply(String caseId, int attempt, String answer, long millis) {}
}
