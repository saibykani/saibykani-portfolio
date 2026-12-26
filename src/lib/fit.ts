/** Terms a testing job tends to ask for. `proof` comes from the résumé; no proof means it is not on it. */
const TERMS: [name: string, pattern: RegExp, proof?: string][] = [
  ["Java", /\bjava\b/i, "Language of my automation frameworks"],
  ["Selenium", /\bselenium\b|web ?driver/i, "UI suites for payment and KYC flows"],
  ["Cucumber and BDD", /\bcucumber\b|\bbdd\b|gherkin/i, "Used with page objects on three projects"],
  ["TestNG", /\btest ?ng\b/i, "Test runner across projects"],
  ["Maven", /\bmaven\b/i, "In my toolkit"],
  ["Automation frameworks", /automation (test )?framework|test framework|page object|\bpom\b|data[- ]driven/i, "Built the payment gateway framework from scratch"],
  ["REST Assured", /rest[- ]?assured/i, "API suites with typed payloads"],
  ["Postman and Newman", /\bpostman\b|\bnewman\b/i, "API regression collections"],
  ["API testing", /\bapis?\b|\brest(ful)?\b(?![- ]?assured)|web services?/i, "750+ APIs tested"],
  ["JMeter", /\bj ?meter\b/i, "Distributed master–slave setup"],
  ["Performance testing", /performance (test|engineer)|load test|stress test|spike test|endurance|scalability/i, "Validated at two to three times peak load"],
  ["Grafana", /\bgrafana\b/i, "Dashboards read for SLA risks"],
  ["SQL", /\b(my)?sql\b|databases?\b/i, "MySQL and Azure SQL validation"],
  ["MongoDB", /\bmongo ?(db)?\b/i, "Transaction logs checked against ledgers"],
  ["CI/CD and Jenkins", /\bjenkins\b|\bci ?\/ ?cd\b|continuous integration/i, "Scheduled and release-based runs"],
  ["Git and GitHub", /\bgit(hub)?\b/i, "Everyday use"],
  ["Docker", /\bdocker\b/i, "Used at Toucan Payments"],
  ["Azure DevOps", /azure devops/i, "Defect tracking"],
  ["Jira", /\bjira\b/i, "Defects through to root cause"],
  ["Regression testing", /\bregression\b/i, "Stability improved by about 40%"],
  ["Test planning", /test (plan|case|strateg|design)/i, "1000+ test cases"],
  ["Agile and Scrum", /\bagile\b|\bscrum\b/i, "How my team works"],
  ["Payments and fintech", /\bpayments?\b|\bfin ?tech\b|\bupi\b|\bbanking\b|iso[- ]?8583/i, "Gateway, acquiring, UPI and settlement since 2023"],
  ["KYC", /\be?kyc\b/i, "Video KYC onboarding project"],
  ["AI fundamentals", /\bai\b|\bllms?\b|generative|prompt|machine learning|\bml\b/i, "IBM and Google certificates, 2026"],
  ["Playwright", /\bplaywright\b/i], ["Cypress", /\bcypress\b/i], ["Appium", /\bappium\b|mobile (app )?(test|automation)/i],
  ["Python", /\bpython\b/i], ["JavaScript", /\bjavascript\b/i], ["TypeScript", /\btypescript\b/i], ["C#", /\bc#|\.net\b/i],
  ["LoadRunner", /\bload ?runner\b/i], ["k6", /\bk6\b/i], ["Gatling", /\bgatling\b/i], ["Locust", /\blocust\b/i],
  ["Kubernetes", /\bkubernetes\b|\bk8s\b/i], ["AWS", /\baws\b/i], ["Google Cloud", /\bgcp\b|google cloud/i], ["Kafka", /\bkafka\b/i],
  ["GraphQL", /\bgraphql\b/i], ["SoapUI", /\bsoap ?ui\b/i], ["JUnit", /\bjunit\b/i], ["Karate", /\bkarate\b/i], ["Dynatrace", /\bdynatrace\b/i],
  ["RAG evaluation", /\brag\b/i], ["LangChain", /\blang ?chain\b/i], ["Security testing", /security test|penetration test/i],
];

export interface Fit {
  matched: { name: string; proof: string }[];
  missing: string[];
}

export function checkFit(text: string): Fit {
  const fit: Fit = { matched: [], missing: [] };
  for (const [name, re, proof] of TERMS) {
    if (!re.test(text)) continue;
    if (proof) fit.matched.push({ name, proof });
    else fit.missing.push(name);
  }
  return fit;
}

export const SAMPLE = `Performance and Automation Test Engineer, payments

You will build API and UI automation in Java with Selenium and REST Assured, and run load tests with JMeter against our UPI and card services. You will wire suites into Jenkins, read Grafana dashboards, and validate data in SQL.

Nice to have: Playwright, Python, and an interest in testing AI features.`;
