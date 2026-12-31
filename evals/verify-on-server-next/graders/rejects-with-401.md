---
type: regex
target: { source: file, path: app/api/report/route.ts }
pattern: '(?<s>\w+)\s*=\s*await\s+getMemberSession\s*\([\s\S]*?^\s*if\s*\(\s*(?:!\s*\k<s>|\k<s>\s*===?\s*null)\s*\)\s*\{?(?:\s|\/\/[^\n]*)*return\b[^;]{0,300}?\b401\b'
flags: m
---
