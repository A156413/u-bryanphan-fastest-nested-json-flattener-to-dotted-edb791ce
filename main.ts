import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

// Fastest nested JSON flattener to dotted CSV.
// One JSON.parse, one recursive walk per row. Column names are interned
// in a null-prototype object (so "__proto__" / "constructor" are ordinary
// keys) to a provisional index; cells are stored pre-escaped as flat
// [index, cell, index, cell, ...] pairs per row. After the walk the names
// are sorted once with the default string sort (UTF-16 code units) and
// each row is emitted by scattering its cells into a reused dense array
// and joining it natively.

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// The input directory holds exactly one file, <id>.in.
let inName = '';
for (const name of readdirSync(inDir)) {
  if (name.endsWith('.in')) { inName = name; break; }
  if (!inName) inName = name;
}
const id = inName.endsWith('.in') ? inName.slice(0, -3) : inName;

const rows = JSON.parse(readFileSync(inDir + '/' + inName, 'utf8'));

const NEEDS_QUOTE = /[",\n\r]/;

// Quote a field exactly when it holds a comma, quote, LF or CR,
// doubling inner quotes. Everything else passes through untouched.
function esc(s) {
  if (!NEEDS_QUOTE.test(s)) return s;
  return '"' + s.replaceAll('"', '""') + '"';
}

const colIndex = Object.create(null); // column name -> provisional index
const colNames = [];
const rowPairs = new Array(rows.length);

function intern(name) {
  let idx = colIndex[name];
  if (idx === undefined) {
    idx = colNames.length;
    colIndex[name] = idx;
    colNames.push(name);
  }
  return idx;
}

// Flatten one object into `pairs`, prefixing keys with `prefix` ('' at the
// top, otherwise ending in '.'). Plain objects recurse; arrays stay whole
// as compact JSON; null names its column with an empty cell; an empty
// object contributes nothing.
function walk(obj, prefix, pairs) {
  for (const key in obj) {
    const v = obj[key];
    if (v === null) {
      pairs.push(intern(prefix + key), '');
    } else if (typeof v === 'object') {
      if (Array.isArray(v)) {
        pairs.push(intern(prefix + key), esc(JSON.stringify(v)));
      } else {
        walk(v, prefix + key + '.', pairs);
      }
    } else if (typeof v === 'string') {
      pairs.push(intern(prefix + key), esc(v));
    } else {
      // number or boolean: String(v) is exactly the JSON form
      // (1e+21, 1e-7, 0.000001, -2.5, true, false) and never needs quotes.
      pairs.push(intern(prefix + key), String(v));
    }
  }
}

for (let r = 0; r < rows.length; r++) {
  const pairs = [];
  walk(rows[r], '', pairs);
  rowPairs[r] = pairs;
}

// Header order: default sort, i.e. UTF-16 code-unit order over whole names.
const sorted = colNames.slice().sort();
const nCols = sorted.length;
const posOf = new Int32Array(nCols); // provisional index -> header position
for (let i = 0; i < nCols; i++) posOf[colIndex[sorted[i]]] = i;

const out = new Array(rows.length + 1);
const header = new Array(nCols);
for (let i = 0; i < nCols; i++) header[i] = esc(sorted[i]);
out[0] = header.join(',') + '\n';

// One dense cell array reused for every row: scatter, join, reset.
const cells = new Array(nCols).fill('');
for (let r = 0; r < rows.length; r++) {
  const pairs = rowPairs[r];
  for (let i = 0; i < pairs.length; i += 2) cells[posOf[pairs[i]]] = pairs[i + 1];
  out[r + 1] = cells.join(',') + '\n';
  for (let i = 0; i < pairs.length; i += 2) cells[posOf[pairs[i]]] = '';
}

writeFileSync(outDir + '/' + id + '.out', out.join(''), { mode: 0o644 });
