package dev.saibykani.evals;

/** Anything that can answer a customer. The seed lets a run be repeated. */
public interface ChatModel {
  String name();

  String answer(EvalCase c, int seed) throws Exception;
}
