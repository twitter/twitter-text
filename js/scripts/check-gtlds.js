#!/usr/bin/env node
// Checks the gTLD alternation in js/src/regexp/validGTLD.js without needing the
// repository's build toolchain. Run with: node js/scripts/check-gtlds.js
//
// The file builds its regex from concatenated string literals, so this pulls the
// literals out, compiles them the same way, and checks the TLDs that were missing
// from the list plus a sample of ones that were already there.

const fs = require('fs');
const path = require('path');

const sourcePath = path.join(__dirname, '..', 'src', 'regexp', 'validGTLD.js');
const src = fs.readFileSync(sourcePath, 'utf8');
const start = src.indexOf('RegExp(');
if (start === -1) {
  console.error('could not find the RegExp( call in ' + sourcePath);
  process.exit(1);
}

const chunks = [...src.slice(start).matchAll(/'((?:[^'\\]|\\.)*)'/g)].map((m) => m[1]);
const alternation = chunks.join('');
const re = new RegExp('(?:' + alternation + ')(?=[^0-9a-zA-Z@+-]|$)', 'i');

const mustMatch = ['amazon', 'kids', 'merck', 'music', 'spa', 'web', 'com', 'store', 'zip', 'onion'];
const mustNotMatch = ['notatld', 'example'];

let failures = 0;
for (const tld of mustMatch) {
  if (!re.test(tld)) {
    console.error('FAIL: ' + tld + ' should be a gTLD');
    failures++;
  }
}
for (const tld of mustNotMatch) {
  if (re.test(tld)) {
    console.error('FAIL: ' + tld + ' should not be a gTLD');
    failures++;
  }
}

if (failures) {
  console.error(failures + ' failure(s)');
  process.exit(1);
}
console.log('PASS: gTLD alternation matches ' + mustMatch.length + ' expected TLDs and rejects ' + mustNotMatch.length);
