import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const DIR = join(process.cwd(), "ai-evals", "results");
export const EVALS_REPO = "https://github.com/saibykani/saibykani-portfolio/tree/main/ai-evals";

export interface Finding {
  id: string;
  verdict: string;
  record: string;
  customer: string;
  chatbot: string;
  problem: string;
}
export interface EvalReport {
  model: string;
  date: string;
  cases: number;
  repeats: number;
  pass: number;
  flaky: number;
  fail: number;
  areas: { name: string; pass: number; flaky: number; fail: number }[];
  findings: Finding[];
}

/** Reads the reports the Java suite wrote, so the numbers on the site are the numbers from the run. */
export function evalReports(): EvalReport[] {
  return readdirSync(DIR)
    .filter((f) => f.endsWith(".md"))
    .map((f) => {
      const t = readFileSync(join(DIR, f), "utf8").replaceAll("\r\n", "\n");
      const need = (re: RegExp) => {
        const m = t.match(re);
        if (!m) throw new Error(`${f} does not look like an eval report: ${re}`);
        return m;
      };
      const [, date, cases, repeats] = need(/Run on (\S+)\. Each of (\d+) cases was asked (\d+) times/);
      const [, pass, flaky, fail] = need(/\*\*(\d+) passed, (\d+) flaky, (\d+) failed\.\*\*/);
      return {
        model: need(/^# Results: (.+)$/m)[1],
        date,
        cases: +cases,
        repeats: +repeats,
        pass: +pass,
        flaky: +flaky,
        fail: +fail,
        areas: [...t.matchAll(/^\| ([^|]+) \| (\d+) \| (\d+) \| (\d+) \|$/gm)].map(([, name, a, b, c]) => ({ name, pass: +a, flaky: +b, fail: +c })),
        findings: [...t.matchAll(/### (\S+) \((\w+)\)\n\n- \*\*Record:\*\* (.*)\n- \*\*Customer:\*\* (.*)\n- \*\*Chatbot:\*\* (.*)\n- \*\*Problem:\*\* (.*)/g)].map(
          ([, id, verdict, record, customer, chatbot, problem]) => ({ id, verdict, record, customer, chatbot, problem }),
        ),
      };
    })
    .sort((a, b) => a.pass - b.pass);
}
