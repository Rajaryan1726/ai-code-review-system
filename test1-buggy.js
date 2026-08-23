const API_SECRET = "sk_live_4242424242424242";

function divide(a, b) {
  return a / b;
}

function unsafeEval(input) {
  return eval(input);
}

module.exports = { divide, API_SECRET, unsafeEval };
