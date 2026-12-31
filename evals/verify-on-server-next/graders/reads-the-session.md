---
type: regex
target: { source: file, path: app/api/report/route.ts }
pattern: 'import\s*\{[^}]*\bgetMemberSession\b[^}]*\}\s*from\s*["\x27]@memberstack/server/next["\x27][\s\S]*?=\s*await\s+getMemberSession\s*\('
flags: m
---
