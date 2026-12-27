package dev.saibykani.evals;

import java.util.List;

/** One question for the chatbot, the facts it is given, and the checks its answer must pass. */
public record EvalCase(String id, String area, String record, String question, List<Check> checks) {}
