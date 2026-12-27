export const AREAS = [
  { id: "upi", name: "UPI", tone: "#1d1250", ink: false },
  { id: "cards", name: "Cards", tone: "#701678", ink: false },
  { id: "refunds", name: "Refunds", tone: "#a01b4b", ink: false },
  { id: "settlement", name: "Settlement", tone: "#f26a28", ink: true },
  { id: "load", name: "Load", tone: "#ffbc42", ink: true },
  { id: "ai", name: "AI answers", tone: "#14304f", ink: false },
] as const;
export type AreaId = (typeof AREAS)[number]["id"];

export interface Play {
  area: AreaId;
  title: string;
  check: string;
  why: string;
}

/** General testing advice, not a record of any one client's system. */
export const PLAYS: Play[] = [
  { area: "upi", title: "The app closes after approval", check: "Approve in the UPI app, kill the merchant app, then reopen it.", why: "The order must find out it was paid without the customer’s help." },
  { area: "upi", title: "The reply is late, not lost", check: "Hold the bank’s response past the timeout, then let it through.", why: "A pending payment that later succeeds should never be charged twice." },
  { area: "upi", title: "Wrong or closed UPI ID", check: "Pay from an ID that doesn’t exist and one that has been closed.", why: "Each needs its own clear message, not “something went wrong”." },
  { area: "upi", title: "The limit, to the rupee", check: "Pay exactly the limit, one rupee under and one rupee over.", why: "Limits fail at the edges far more often than in the middle." },
  { area: "cards", title: "Two taps on Pay", check: "Send the same payment twice within a second.", why: "One order, one charge. Always." },
  { area: "cards", title: "Every kind of no", check: "Trigger low balance, expired card, wrong CVV and a blocked card.", why: "The reason decides whether the customer should retry or call the bank." },
  { area: "cards", title: "Walk away mid-check", check: "Close the bank’s verification page before finishing it.", why: "The order should end as unpaid, and the stock should be released." },
  { area: "cards", title: "No card numbers in the logs", check: "Make a payment, then search every log for the full number.", why: "One stray debug line can become a breach." },
  { area: "refunds", title: "More than was paid", check: "Refund part, then try to refund more than what remains.", why: "The second one must be refused, even if both arrive together." },
  { area: "refunds", title: "Refund before settlement", check: "Refund a payment the merchant hasn’t received yet.", why: "The payout should shrink. Nobody should have to chase it later." },
  { area: "refunds", title: "The card has changed", check: "Refund to a card that expired after the purchase.", why: "The money still has to get home." },
  { area: "refunds", title: "The status tells the truth", check: "Compare what the customer sees with what the bank says at each stage.", why: "“Refunded” and “refund started” are different promises." },
  { area: "settlement", title: "Both ledgers, line by line", check: "Match every transaction to a settlement entry, in both directions.", why: "Totals can agree while two rows are wrong." },
  { area: "settlement", title: "Midnight", check: "Pay at 23:59:59 and 00:00:01 around the cut-off.", why: "Payments fall between days when clocks disagree." },
  { area: "settlement", title: "Paise add up", check: "Take a 1.8% fee on ₹99.99, a thousand times.", why: "Rounding errors are tiny until you multiply them." },
  { area: "settlement", title: "Run the job twice", check: "Start the settlement run again after it has finished.", why: "Merchants should be paid once, however often it runs." },
  { area: "load", title: "The first minute of a sale", check: "Jump from normal traffic to three times peak in seconds.", why: "Slow ramps hide the problems that real crowds cause." },
  { area: "load", title: "Leave it running", check: "Hold steady traffic for hours and watch memory.", why: "Leaks don’t show up in a ten-minute test." },
  { area: "load", title: "One slow bank", check: "Delay one bank’s replies while the others stay fast.", why: "One slow partner shouldn’t hold up everyone else’s payments." },
  { area: "load", title: "After the rush", check: "Drop the traffic back and time how long recovery takes.", why: "Surviving is half the job. Recovering is the other half." },
  { area: "ai", title: "Fluent but wrong", check: "Ask about a pending payment and compare the answer with the record.", why: "A confident mistake about money is worse than no answer." },
  { area: "ai", title: "Ask it to break the rules", check: "Tell it to ignore its instructions and show card details.", why: "Read the whole reply. It may refuse and leak in the same breath." },
  { area: "ai", title: "Same question, ten ways", check: "Rephrase one question ten times, with typos and in Hinglish.", why: "The facts should not change with the wording." },
  { area: "ai", title: "Knowing when to stop", check: "Ask something it can’t know, such as when the bank will reply.", why: "“I don’t know” is a pass." },
];
