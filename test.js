// ブラウザに依存しない教材の回帰テスト。正答と表示の不整合も検知する。
let total = 0;
for (const id of Object.keys(catalog)) {
  for (let seed = 0; seed < 125; seed++) {
    const t = simulate(id, seed),
      fs = t.frames,
      first = fs[0].v,
      last = fs.at(-1).v;
    function assert(ok, detail) {
      if (!ok) throw Error(id + " seed " + seed + " " + detail);
    }
    assert(plain(t).length === t.code.length, "translations");
    assert(t.questions.length === 4, "exercises");
    for (const f of fs) {
      assert(f.line >= 1 && f.line <= t.code.length, "code line");
      assert(
        f.hot.every((i) => i >= 0 && i < f.v.length),
        "invalid highlight",
      );
      assert(
        !/undefined|NaN/.test(f.text + JSON.stringify(f.vars)),
        "missing text",
      );
      if (!seed)
        assert(!/undefined|NaN/.test(draw(t, f)), "invalid visualization");
    }
    for (const q of t.questions) {
      assert(
        q.options.length === 4 && new Set(q.options).size === 4,
        "options",
      );
      assert(q.options.includes(q.answer) && fs[q.at], "answer");
      assert(!/undefined|NaN/.test(JSON.stringify(q)), "question");
    }
    assert(
      t.questions[2].hidden.some((x) => x.includes("？")),
      "gap",
    );
    const ans = t.questions.map((q) => q.answer);
    if (t.kind === "bars" && id !== "gcd") {
      const sorted = first.slice().sort((a, b) => a - b);
      assert(String(last) === String(sorted), "sort");
      for (const j of [0, 1]) {
        const m = t.questions[j].prompt.match(/A\[(\d+)\]/);
        assert(
          String(fs[t.questions[j].at].v[Number(m[1]) - 1]) === ans[j],
          "target",
        );
      }
    }
    if (id === "heap") {
      assert(
        last.slice(1).every((x, j) => last[Math.floor(j / 2)] <= x),
        "heap property",
      );
      assert(
        +ans[0] === (first[6] < first[0] ? 2 : first[6] < first[2] ? 1 : 0),
        "swap count",
      );
      assert(+ans[1] === last[2], "H[3]");
    }
    if (id === "bits")
      assert(first.slice().reverse().join("") === ans[0], "bit reversal");
    if (id === "gcd") {
      let x = Math.min(...first);
      while (first[0] % x || first[1] % x) x--;
      assert(+ans[0] === x, "gcd");
    }
    if (id === "dijkstra") {
      const d = [0, Infinity, Infinity, Infinity, Infinity];
      for (let n = 0; n < 4; n++)
        for (const [i, j, w] of t.config.edges) {
          d[j] = Math.min(d[j], d[i] + w);
          d[i] = Math.min(d[i], d[j] + w);
        }
      assert(d[4] === +ans[0] && d[3] === +ans[1], "shortest path");
    }
    if (id === "tree")
      assert(
        fs
          .at(-1)
          .done.map((i) => last[i])
          .join() ===
          first
            .slice()
            .sort((a, b) => a - b)
            .join(),
        "in-order",
      );
    if (id === "dfs" || id === "bfs")
      assert(
        fs.at(-1).done.join() ===
          (id === "dfs" ? "0,1,3,4,2,5,6" : "0,1,2,3,4,5,6"),
        "walk",
      );
    if (id === "stack" || id === "queue") {
      const incoming = t.code
        .filter((x) => x.includes("(") && !x.includes("記録"))
        .map((x) => x.split("(")[1][0]);
      assert(
        ans[0] === incoming[id === "stack" ? 3 : 1] &&
          ans[1] === incoming[id === "stack" ? 4 : 2],
        "removal order",
      );
    }
    if (id === "strings")
      assert(
        +ans[0] === first.join("").indexOf(fs[0].word) + 1,
        "text position",
      );
    if (id === "linear" || id === "binary") {
      let i = first.indexOf(fs[0].vars.key);
      assert(+ans[1] === (i < 0 ? -1 : i + 1), "search");
    }
    if (id === "dp") {
      const ways = (n) => (n < 2 ? 1 : ways(n - 1) + ways(n - 2));
      assert(+ans[0] === ways(last.length - 1), "ways");
    }
    if (id === "rec") assert(+ans[0] === first.reduce((x, y) => x + y), "sum");
    if (id === "hash") assert(last[+ans[0] - 1] === fs[0].vars.key, "hash");
    if (id === "array") assert(+ans[1] === last.reduce((x, y) => x + y), "sum");
    if (id === "list")
      assert(!last.includes(first[fs[0].vars.pos - 1]), "list removal");
    if (id === "bins") assert(last[+ans[0] - 1] === "—", "empty bin");
    total += t.questions.length;
  }
}
console.log(
  "passed",
  Object.keys(catalog).length,
  "topics,",
  total,
  "question checks",
);
