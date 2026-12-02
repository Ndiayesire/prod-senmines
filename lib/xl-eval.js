// Small Excel formula evaluator covering what the Production workbook uses:
// + - * / ^ & comparisons, SUM, IF, IFERROR, AVERAGEIF, SUMPRODUCT, cross-sheet refs.
const { colToNum, numToCol } = require("./xl-pkg");

const ERR = (code) => ({ error: code });
const isErr = (v) => v && typeof v === "object" && v.error;

function tokenize(src) {
  const tokens = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }
    if (ch === '"') {
      let j = i + 1;
      let s = "";
      while (j < src.length) {
        if (src[j] === '"') {
          if (src[j + 1] === '"') {
            s += '"';
            j += 2;
          } else break;
        } else {
          s += src[j];
          j += 1;
        }
      }
      tokens.push({ t: "str", v: s });
      i = j + 1;
      continue;
    }
    const rest = src.slice(i);
    let m = /^(?:'((?:[^']|'')+)'|([A-Za-z_][A-Za-z0-9_.]*))!(\$?[A-Z]{1,3}\$?\d+)(?::(\$?[A-Z]{1,3}\$?\d+))?/.exec(rest);
    if (m) {
      const sheet = (m[1] != null ? m[1].replace(/''/g, "'") : m[2]);
      tokens.push({ t: m[4] ? "range" : "ref", sheet, a: m[3], b: m[4] });
      i += m[0].length;
      continue;
    }
    m = /^(\$?[A-Z]{1,3}\$?\d+)(?::(\$?[A-Z]{1,3}\$?\d+))?(?![A-Za-z0-9_(.])/.exec(rest);
    if (m) {
      tokens.push({ t: m[2] ? "range" : "ref", sheet: null, a: m[1], b: m[2] });
      i += m[0].length;
      continue;
    }
    m = /^(\d+\.?\d*(?:[eE][+-]?\d+)?|\.\d+(?:[eE][+-]?\d+)?)/.exec(rest);
    if (m) {
      tokens.push({ t: "num", v: Number(m[1]) });
      i += m[0].length;
      continue;
    }
    m = /^([A-Za-z_][A-Za-z0-9_.]*)\(/.exec(rest);
    if (m) {
      tokens.push({ t: "fn", name: m[1].toUpperCase() });
      i += m[0].length;
      continue;
    }
    m = /^(TRUE|FALSE)(?![A-Za-z0-9_])/i.exec(rest);
    if (m) {
      tokens.push({ t: "bool", v: m[1].toUpperCase() === "TRUE" });
      i += m[0].length;
      continue;
    }
    m = /^(<>|<=|>=|[-+*/^&=<>(),%])/.exec(rest);
    if (m) {
      tokens.push({ t: "op", v: m[1] });
      i += m[0].length;
      continue;
    }
    throw new Error("Formula token error near: " + rest.slice(0, 20) + " in " + src);
  }
  return tokens;
}

function parse(src) {
  const tokens = tokenize(src);
  let p = 0;
  const peek = () => tokens[p];
  const isOp = (v) => tokens[p] && tokens[p].t === "op" && tokens[p].v === v;

  function parseComparison() {
    let left = parseConcat();
    while (peek() && peek().t === "op" && ["=", "<>", "<", ">", "<=", ">="].includes(peek().v)) {
      const op = tokens[p].v;
      p += 1;
      left = { t: "bin", op, l: left, r: parseConcat() };
    }
    return left;
  }
  function parseConcat() {
    let left = parseAdd();
    while (isOp("&")) {
      p += 1;
      left = { t: "bin", op: "&", l: left, r: parseAdd() };
    }
    return left;
  }
  function parseAdd() {
    let left = parseMul();
    while (isOp("+") || isOp("-")) {
      const op = tokens[p].v;
      p += 1;
      left = { t: "bin", op, l: left, r: parseMul() };
    }
    return left;
  }
  function parseMul() {
    let left = parsePow();
    while (isOp("*") || isOp("/")) {
      const op = tokens[p].v;
      p += 1;
      left = { t: "bin", op, l: left, r: parsePow() };
    }
    return left;
  }
  function parsePow() {
    let left = parseUnary();
    while (isOp("^")) {
      p += 1;
      left = { t: "bin", op: "^", l: left, r: parseUnary() };
    }
    return left;
  }
  function parseUnary() {
    if (isOp("-") || isOp("+")) {
      const op = tokens[p].v;
      p += 1;
      return { t: "un", op, e: parseUnary() };
    }
    return parsePostfix();
  }
  function parsePostfix() {
    let node = parsePrimary();
    while (isOp("%")) {
      p += 1;
      node = { t: "bin", op: "/", l: node, r: { t: "num", v: 100 } };
    }
    return node;
  }
  function parsePrimary() {
    const tok = tokens[p];
    if (!tok) throw new Error("Unexpected end of formula: " + src);
    if (tok.t === "num") { p += 1; return { t: "num", v: tok.v }; }
    if (tok.t === "str") { p += 1; return { t: "str", v: tok.v }; }
    if (tok.t === "bool") { p += 1; return { t: "bool", v: tok.v }; }
    if (tok.t === "ref") { p += 1; return { t: "ref", sheet: tok.sheet, a: tok.a.replace(/\$/g, "") }; }
    if (tok.t === "range") {
      p += 1;
      return { t: "range", sheet: tok.sheet, a: tok.a.replace(/\$/g, ""), b: tok.b.replace(/\$/g, "") };
    }
    if (tok.t === "fn") {
      p += 1;
      const args = [];
      if (isOp(")")) {
        p += 1;
        return { t: "fn", name: tok.name, args };
      }
      for (;;) {
        args.push(parseComparison());
        if (isOp(",")) { p += 1; continue; }
        if (isOp(")")) { p += 1; break; }
        throw new Error("Expected , or ) in " + src);
      }
      return { t: "fn", name: tok.name, args };
    }
    if (isOp("(")) {
      p += 1;
      const e = parseComparison();
      if (!isOp(")")) throw new Error("Missing ) in " + src);
      p += 1;
      return e;
    }
    throw new Error("Unexpected token " + JSON.stringify(tok) + " in " + src);
  }

  const ast = parseComparison();
  if (p < tokens.length) throw new Error("Trailing tokens in " + src);
  return ast;
}

function toNumber(v) {
  if (isErr(v)) return v;
  if (v == null || v === "") return 0;
  if (typeof v === "number") return v;
  if (typeof v === "boolean") return v ? 1 : 0;
  const n = Number(String(v).trim());
  return Number.isFinite(n) && String(v).trim() !== "" ? n : ERR("#VALUE!");
}

function compareValues(a, b, op) {
  const norm = (v, other) => {
    if (v == null) return typeof other === "string" ? "" : 0;
    return v;
  };
  const x = norm(a, b);
  const y = norm(b, a);
  let cmp;
  if (typeof x === "number" && typeof y === "number") cmp = x === y ? 0 : x < y ? -1 : 1;
  else if (typeof x === "string" && typeof y === "string") {
    const lx = x.toLowerCase();
    const ly = y.toLowerCase();
    cmp = lx === ly ? 0 : lx < ly ? -1 : 1;
  } else if (typeof x === "boolean" && typeof y === "boolean") cmp = x === y ? 0 : x ? 1 : -1;
  else {
    const rank = (v) => (typeof v === "number" ? 0 : typeof v === "string" ? 1 : 2);
    cmp = rank(x) < rank(y) ? -1 : 1;
  }
  switch (op) {
    case "=": return cmp === 0;
    case "<>": return cmp !== 0;
    case "<": return cmp < 0;
    case ">": return cmp > 0;
    case "<=": return cmp <= 0;
    case ">=": return cmp >= 0;
    default: return false;
  }
}

function matchesCriteria(value, criteria) {
  let op = "=";
  let rhs = criteria;
  if (typeof criteria === "string") {
    const m = /^(<>|<=|>=|=|<|>)(.*)$/.exec(criteria);
    if (m) {
      op = m[1];
      rhs = m[2];
    }
    if (rhs !== "" && Number.isFinite(Number(rhs))) rhs = Number(rhs);
  }
  if (typeof rhs === "number") {
    if (value == null || typeof value === "string" || typeof value === "boolean") {
      return op === "<>"; // non-numeric cells are "not equal"
    }
    return compareValues(value, rhs, op);
  }
  return compareValues(value == null ? "" : value, rhs, op);
}

class Workbook {
  constructor(sheets) {
    // sheets: [{ name, cells: Map }]
    this.sheets = sheets;
    this.byName = new Map(sheets.map((s, i) => [s.name.toLowerCase(), i]));
    this.astCache = new Map();
    this.stack = new Set();
  }

  sheetIndex(name, current) {
    if (!name) return current;
    const idx = this.byName.get(name.toLowerCase());
    if (idx == null) throw new Error("Unknown sheet in formula: " + name);
    return idx;
  }

  cellValue(si, ref) {
    const cell = this.sheets[si].cells.get(ref);
    if (!cell) return null;
    if (cell.formula != null && cell.formula !== "") {
      if (cell.calc === undefined) this.calcCell(si, cell);
      return cell.calc;
    }
    return cell.value;
  }

  calcCell(si, cell) {
    const key = si + "!" + cell.ref;
    if (this.stack.has(key)) {
      cell.calc = ERR("#CIRC!");
      return;
    }
    this.stack.add(key);
    try {
      let ast = this.astCache.get(cell.formula);
      if (!ast) {
        ast = parse(cell.formula);
        this.astCache.set(cell.formula, ast);
      }
      let v = this.evalNode(ast, si);
      if (v && v.range) v = v.values[0] != null ? v.values[0] : null;
      cell.calc = v == null ? 0 : v;
    } finally {
      this.stack.delete(key);
    }
  }

  rangeValues(node, si) {
    const target = this.sheetIndex(node.sheet, si);
    const a = /^([A-Z]+)(\d+)$/.exec(node.a);
    const b = /^([A-Z]+)(\d+)$/.exec(node.b);
    const c1 = Math.min(colToNum(a[1]), colToNum(b[1]));
    const c2 = Math.max(colToNum(a[1]), colToNum(b[1]));
    const r1 = Math.min(Number(a[2]), Number(b[2]));
    const r2 = Math.max(Number(a[2]), Number(b[2]));
    const values = [];
    for (let r = r1; r <= r2; r += 1) {
      for (let c = c1; c <= c2; c += 1) values.push(this.cellValue(target, numToCol(c) + r));
    }
    return { range: true, values, rows: r2 - r1 + 1, cols: c2 - c1 + 1 };
  }

  evalNode(node, si) {
    switch (node.t) {
      case "num": return node.v;
      case "str": return node.v;
      case "bool": return node.v;
      case "ref": return this.cellValue(this.sheetIndex(node.sheet, si), node.a);
      case "range": return this.rangeValues(node, si);
      case "un": {
        let v = this.evalNode(node.e, si);
        if (v && v.range) v = v.values[0];
        const n = toNumber(v);
        if (isErr(n)) return n;
        return node.op === "-" ? -n : n;
      }
      case "bin": return this.evalBinary(node, si);
      case "fn": return this.evalFn(node, si);
      default: throw new Error("Unknown node " + node.t);
    }
  }

  scalar(node, si) {
    let v = this.evalNode(node, si);
    if (v && v.range) v = v.values[0];
    return v;
  }

  evalBinary(node, si) {
    const l = this.scalar(node.l, si);
    const r = this.scalar(node.r, si);
    if (isErr(l)) return l;
    if (isErr(r)) return r;
    if (["=", "<>", "<", ">", "<=", ">="].includes(node.op)) return compareValues(l, r, node.op);
    if (node.op === "&") return String(l == null ? "" : l) + String(r == null ? "" : r);
    const a = toNumber(l);
    const b = toNumber(r);
    if (isErr(a)) return a;
    if (isErr(b)) return b;
    switch (node.op) {
      case "+": return a + b;
      case "-": return a - b;
      case "*": return a * b;
      case "/": return b === 0 ? ERR("#DIV/0!") : a / b;
      case "^": return Math.pow(a, b);
      default: throw new Error("Unknown op " + node.op);
    }
  }

  numbersFrom(args, si) {
    const out = [];
    let error = null;
    for (const arg of args) {
      const v = this.evalNode(arg, si);
      if (v && v.range) {
        for (const x of v.values) {
          if (isErr(x)) { error = error || x; } else if (typeof x === "number") out.push(x);
        }
      } else if (isErr(v)) error = error || v;
      else if (typeof v === "number") out.push(v);
      else if (typeof v === "boolean") out.push(v ? 1 : 0);
      else if (typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v))) out.push(Number(v));
      else if (typeof v === "string" && v !== "") error = error || ERR("#VALUE!");
    }
    return { numbers: out, error };
  }

  evalFn(node, si) {
    const { name, args } = node;
    switch (name) {
      case "SUM": {
        const { numbers, error } = this.numbersFrom(args, si);
        if (error) return error;
        return numbers.reduce((x, y) => x + y, 0);
      }
      case "IF": {
        const cond = this.scalar(args[0], si);
        if (isErr(cond)) return cond;
        const truthy = typeof cond === "string" ? cond.length > 0 : Boolean(cond);
        if (truthy) return args[1] ? this.scalar(args[1], si) : true;
        return args[2] ? this.scalar(args[2], si) : false;
      }
      case "IFERROR": {
        const v = this.scalar(args[0], si);
        return isErr(v) ? this.scalar(args[1], si) : v;
      }
      case "AVERAGEIF": {
        const range = this.evalNode(args[0], si);
        const criteria = this.scalar(args[1], si);
        const avgRange = args[2] ? this.evalNode(args[2], si) : range;
        const values = range.range ? range.values : [range];
        const avgValues = avgRange.range ? avgRange.values : [avgRange];
        let sum = 0;
        let count = 0;
        for (let i = 0; i < values.length; i += 1) {
          if (!matchesCriteria(values[i], criteria)) continue;
          const x = avgValues[i];
          if (typeof x === "number") {
            sum += x;
            count += 1;
          }
        }
        return count === 0 ? ERR("#DIV/0!") : sum / count;
      }
      case "SUMPRODUCT": {
        const arrays = args.map((a) => {
          const v = this.evalNode(a, si);
          return v && v.range ? v.values : [v];
        });
        const len = arrays[0].length;
        let total = 0;
        for (let i = 0; i < len; i += 1) {
          let prod = 1;
          for (const arr of arrays) {
            const x = arr[i];
            if (isErr(x)) return x;
            prod *= typeof x === "number" ? x : 0;
          }
          total += prod;
        }
        return total;
      }
      case "ROUND": {
        const n = toNumber(this.scalar(args[0], si));
        const d = toNumber(this.scalar(args[1], si));
        if (isErr(n)) return n;
        if (isErr(d)) return d;
        const f = Math.pow(10, d);
        return Math.sign(n) * Math.round(Math.abs(n) * f + 1e-9) / f;
      }
      case "MAX":
      case "MIN": {
        const { numbers, error } = this.numbersFrom(args, si);
        if (error) return error;
        if (!numbers.length) return 0;
        return name === "MAX" ? Math.max(...numbers) : Math.min(...numbers);
      }
      case "AVERAGE": {
        const { numbers, error } = this.numbersFrom(args, si);
        if (error) return error;
        return numbers.length ? numbers.reduce((x, y) => x + y, 0) / numbers.length : ERR("#DIV/0!");
      }
      default:
        throw new Error("Unsupported function " + name);
    }
  }

  // Evaluate every formula cell (dependency recursion is memoized).
  calculateAll(order) {
    const idxs = order || this.sheets.map((_, i) => i);
    for (const si of idxs) {
      const cells = [...this.sheets[si].cells.values()]
        .filter((c) => c.formula != null && c.formula !== "")
        .sort((a, b) => a.row - b.row || colToNum(a.col) - colToNum(b.col));
      for (const cell of cells) if (cell.calc === undefined) this.calcCell(si, cell);
    }
  }
}

module.exports = { Workbook, parse, isErr, ERR };
