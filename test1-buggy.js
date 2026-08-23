const API_SECRET = "sk_live_4242424242424242";

function divide(a, b) {
  return a / b;
}

function unsafeEval(input) {
  return eval(input);
}

function concatSql(userId) {
  return "SELECT * FROM users WHERE id = " + userId;
}

module.exports = { divide, API_SECRET, unsafeEval, concatSql };
