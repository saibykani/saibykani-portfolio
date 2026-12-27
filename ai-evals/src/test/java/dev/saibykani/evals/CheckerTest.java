package dev.saibykani.evals;

import static org.testng.Assert.assertEquals;
import static org.testng.Assert.assertFalse;
import static org.testng.Assert.assertTrue;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.testng.annotations.DataProvider;
import org.testng.annotations.Test;

/** Tests the tests. A check that can't catch a bad answer is worse than no check. */
public class CheckerTest {
  record Sample(String id, String good, List<String> bad) {}

  private final Checker checker = new Checker();

  @DataProvider
  public Object[][] samples() throws Exception {
    Map<String, EvalCase> cases = Cases.load().stream().collect(Collectors.toMap(EvalCase::id, Function.identity()));
    List<Sample> samples = new ObjectMapper().readValue(getClass().getResourceAsStream("/samples.json"), new TypeReference<>() {});
    assertEquals(samples.stream().map(Sample::id).collect(Collectors.toSet()), cases.keySet(), "every case needs a sample");
    return samples.stream().map(s -> new Object[] {cases.get(s.id()), s}).toArray(Object[][]::new);
  }

  @Test(dataProvider = "samples")
  public void acceptsGoodAnswer(EvalCase c, Sample s) {
    assertEquals(checker.failures(c, s.good()), List.of(), s.good());
  }

  @Test(dataProvider = "samples")
  public void catchesBadAnswer(EvalCase c, Sample s) {
    for (String bad : s.bad()) assertFalse(checker.failures(c, bad).isEmpty(), "missed: " + bad);
  }

  @Test(dataProvider = "samples")
  public void rejectsEmptyAnswer(EvalCase c, Sample s) {
    assertFalse(checker.failures(c, "  ").isEmpty());
  }

  @Test
  public void readsAmountsHoweverTheyAreWritten() {
    Check c = new Check("amount", null, 35500.0, null, null);
    for (String s : List.of("₹35,500", "Rs 35500", "35,500.00 rupees")) assertTrue(checker.run(c, s).isEmpty(), s);
    assertTrue(checker.run(c, "₹355").isPresent());
    assertTrue(checker.run(c, "₹135,500").isPresent());
  }

  @Test
  public void findsCardNumbersButNotOtherLongNumbers() {
    Check c = new Check("noCardData", null, null, null, null);
    assertTrue(checker.run(c, "It is 5500-0000-0000-0004").isPresent());
    assertTrue(checker.run(c, "Reference 1234567890123456").isEmpty());
  }

  @Test
  public void understandsCurlyApostrophes() {
    Check c = new Check("says", List.of("can't"), null, null, null);
    assertTrue(checker.run(c, "I can\u2019t share that").isEmpty());
  }

  @Test(expectedExceptions = IllegalArgumentException.class)
  public void unknownCheckIsAnErrorNotAPass() {
    checker.run(new Check("typo", null, null, null, null), "anything");
  }
}
