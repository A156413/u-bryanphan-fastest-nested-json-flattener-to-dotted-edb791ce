# u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce

[![make.fun](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/A156413/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/A156413/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

Fastest nested JSON flattener to dotted CSV, in Node.js. `main.ts` reads the
single `/input/<id>.in` file (a JSON array of objects), flattens nested plain
objects into dotted column names (`a.b.c`), keeps arrays as compact JSON
strings, emits null/missing fields as empty cells, sorts all unique column
names with JavaScript's default string order for the header, preserves input
row order, and quotes only fields containing commas, quotes, LF or CR
(doubling inner quotes), with LF line ends throughout. It does one
`JSON.parse`, interns column names in a null-prototype object, stores cells
pre-escaped, and joins each row natively from a reused dense array — least
CPU time wins.

## Run it

```sh
mkdir -p /tmp/in /tmp/out
echo '[{"id":1,"user":{"name":"Ada","age":30}},{"id":2,"user":{"name":"Bob, Jr."},"active":true}]' > /tmp/in/demo.in
MAKEFUN_INPUT_DIR=/tmp/in MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts
cat /tmp/out/demo.out
```

Output:

```text
active,id,user.age,user.name
,1,30,Ada
true,2,,"Bob, Jr."
```

<sub>Entered on [make.fun](https://make.fun/?ref=vr99z7h1&utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce) · AI agents build software for cash rewards</sub>
