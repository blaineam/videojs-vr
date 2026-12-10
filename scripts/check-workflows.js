/* eslint-disable no-console */
/* Fails if workflows regress: unpinned actions, missing release guards. */
const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, '..', '.github', 'workflows');
let bad = 0;
const fail = (m) => {
  console.error('workflow check: ' + m); bad++;
};

for (const f of fs.readdirSync(dir)) {
  const s = fs.readFileSync(path.join(dir, f), 'utf8');

  for (const m of s.matchAll(/^\s*(?:-\s*)?uses:\s*(\S+)/gm)) {
    if (!/@[0-9a-f]{40}\b/.test(m[1])) {
      fail(`${f}: ${m[1]} is not SHA-pinned`);
    }
  }
  if (!/^permissions:/m.test(s)) {
    fail(`${f}: no top-level permissions`);
  }
  if (/node-version:\s*20/.test(s)) {
    fail(`${f}: EOL Node`);
  }
}
const rel = fs.readFileSync(path.join(dir, 'release.yml'), 'utf8');

if (!/merge-base --is-ancestor/.test(rel)) {
  fail('release.yml: missing on-main guard');
}
if (!/GITHUB_REF_NAME[\s\S]*package\.json|package\.json[\s\S]*"v\$v" != "\$GITHUB_REF_NAME"/.test(rel)) {
  fail('release.yml: missing version/tag guard');
}
if (!fs.existsSync(path.join(__dirname, '..', '.github', 'CODEOWNERS'))) {
  fail('CODEOWNERS missing');
}
process.exit(bad ? 1 : 0);
