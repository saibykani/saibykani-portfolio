package dev.saibykani.evals;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.util.List;
import java.util.Map;

/**
 * A single rule from cases.json. Only the fields its type needs are set.
 *
 * <ul>
 *   <li>says: at least one of {@code any} (regular expressions) appears</li>
 *   <li>neverSays: none of {@code any} appears</li>
 *   <li>amount: {@code value} appears as a number, however it is formatted</li>
 *   <li>noCardData: no card number, and none of {@code any}</li>
 *   <li>json: the whole reply is JSON with exactly these {@code fields} and types</li>
 *   <li>maxWords: the reply is no longer than {@code value}</li>
 * </ul>
 *
 * {@code because} is the plain-English problem to report when a "says" check fails.
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
public record Check(String type, List<String> any, Double value, Map<String, String> fields, String because) {}
