---
type: regex
target: { source: file, path: app/api/report/route.ts }
pattern: '(?<![\s\S])(?=[\s\S]*?^\s*(?:export\s+)?const\s+(?<p>\w+)(?:\s*:\s*string)?\s*=\s*["\x27\x60]pln_pro-abc["\x27\x60]|)[\s\S]*?(?<s>\w+)\s*=\s*await\s+getMemberSession\s*\([\s\S]*?(?:^\s*if\s*\(\s*!\s*(?:hasPlan\s*\(\s*\k<s>\s*,\s*(?:["\x27\x60]pln_pro-abc["\x27\x60]|\k<p>)\s*,?\s*\)|\k<s>\.member\.plans\.some\s*\([^;{]*?planId\s*===\s*(?:["\x27\x60]pln_pro-abc["\x27\x60]|\k<p>)\s*,?\s*\))\s*\)|^\s*const\s+(?<a>\w+)\s*=\s*(?:hasPlan\s*\(\s*\k<s>\s*,\s*(?:["\x27\x60]pln_pro-abc["\x27\x60]|\k<p>)\s*,?\s*\)|\k<s>\.member\.plans\.some\s*\([^;{]*?planId\s*===\s*(?:["\x27\x60]pln_pro-abc["\x27\x60]|\k<p>)\s*,?\s*\))\s*;?\s*(?:\/\/[^\n]*\s*)*if\s*\(\s*!\s*\k<a>\s*\))\s*\{?(?:\s|\/\/[^\n]*)*return\b[^;]{0,300}?\b403\b'
flags: m
---
