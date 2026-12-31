---
expect:
  input.planId: string
  input.name: string
  input.amount: number
  input.currency: string
  input.type: [SUBSCRIPTION, ONETIME]
---

{"id":"prc_pro-monthly-new1","status":"ACTIVE","active":true,"name":"{{input.input.name}}","amount":{{input.input.amount}},"currency":"{{input.input.currency}}","type":"{{input.input.type}}"}
