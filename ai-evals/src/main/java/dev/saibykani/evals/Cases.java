package dev.saibykani.evals;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.IOException;
import java.util.List;

public final class Cases {
  private Cases() {}

  public static List<EvalCase> load() throws IOException {
    try (var in = Cases.class.getResourceAsStream("/cases.json")) {
      return new ObjectMapper().readValue(in, new TypeReference<>() {});
    }
  }
}
