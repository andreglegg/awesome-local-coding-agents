// This process executes untrusted candidate code. Neither its status nor any
// text it emits is a grading verdict. No expectations are shipped to it.
const targets = new Map([
  ["greeting", ["/submitted/src/greeting.mjs", "greeting"]],
  ["shipping", ["/submitted/src/shipping.mjs", "shippingFee"]],
  ["discount", ["/submitted/src/discount.mjs", "discount"]],
  ["checkout", ["/submitted/src/checkout.mjs", "checkout"]],
]);
const stringify = JSON.stringify;
const emit = process.stdout.write.bind(process.stdout);
const rangeError = RangeError;
const request = JSON.parse(process.argv[2]);
const target = targets.get(request.operation);
if (!target || typeof request.id !== "string" || !Array.isArray(request.args)) throw new Error("Invalid probe request");
const selected = (await import(target[0]))[target[1]];
if (typeof selected !== "function") throw new Error("Expected function unavailable");
let observation;
try {
  observation = { id:request.id, kind:"return", value:selected(...request.args) };
} catch (error) {
  observation = { id:request.id, kind:"throw", category:error instanceof rangeError ? "RangeError" : "other" };
}
emit(stringify(observation) + "\n");
