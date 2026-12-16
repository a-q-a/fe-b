// 配列の添字は教材上 1 始まり。描画用の位置だけ 0 始まりに変換する。
function simulate(id, seed = 0) {
  const meta = catalog[id],
    frames = [],
    questions = [];
  let state = (seed + 1) * 719 + id.length * 31;
  const rnd = (n) => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return Math.floor((state / 4294967296) * n);
  };
  function perm(a) {
    a = a.slice();
    for (let j = a.length - 1; j > 0; j--) {
      let i = rnd(j + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  const range = (n) => Array.from({ length: n }, (_, i) => i + 1),
    seq = (n) => perm(range(19)).slice(0, n);
  const sorted = (n) => seq(n).sort((a, b) => a - b),
    swap = (a, i, j) => {
      [a[i], a[j]] = [a[j], a[i]];
    };
  const fmt = (a) => "{" + a.join(", ") + "}";
  let code,
    context,
    kind = "cells",
    label = "配列 A",
    a = [],
    config = {};
  function setup(desc, program, view = kind, title = label) {
    context = desc;
    code = program.split("|");
    kind = view;
    label = title;
  }
  function step(line, text, hot = [], vars = {}, extra = {}) {
    frames.push({ line, text, hot, vars, v: a.slice(), ...extra });
  }
  function ask(prompt, answer, why, options = [], at = frames.length - 1) {
    const val = String(answer);
    const pool = [
      ...new Set(
        [
          ...options,
          ...(typeof answer === "number"
            ? [
                answer + 1,
                Math.max(0, answer - 1),
                answer + 2,
                answer + 3,
                answer + 4,
              ]
            : []),
        ].map(String),
      ),
    ].filter((x) => x !== val);
    questions.push({
      prompt,
      answer: val,
      why,
      options: perm([val, ...pool.slice(0, 3)]),
      at,
    });
  }
  const alphabet = "ABCDEFGH".split("");
  if (id === "heap") {
    const x = sorted(7);
    // 既存の6件だけでヒープを作ってから、比較対象を未調整の末尾に追加。
    const incoming = x.splice([0, 1 + rnd(2), 4 + rnd(3)][seed % 3], 1)[0];
    a = seed
      ? [x[0], x[1], x[3], x[2], x[4], x[5], incoming]
      : [4, 7, 5, 12, 9, 8, 2];
    setup(
      "最小ヒープの末尾に注文を追加した直後の H は " +
        fmt(a) +
        "。値は納期までの日数。",
      "i ← Hの要素数|while (i ＞ 1)|    p ← @|    if (H[p] ≦ H[i])|        break|    endif|    H[p] と H[i] を交換|    i ← p|endwhile",
      "heap",
      "配列 H",
    );
    let i = 7,
      count = 0;
    step(
      1,
      "納期まで" +
        a[6] +
        "日の注文を末尾に追加。まず、7番目の位置から親を探します。",
      [6],
      { i, p: "—" },
    );
    while (i > 1) {
      const p = Math.floor(i / 2);
      step(
        3,
        i + " を2で割った商は " + p + "。これが親の位置です。",
        [i - 1, p - 1],
        { i, p },
      );
      const good = a[p - 1] <= a[i - 1];
      step(
        4,
        "親は" +
          a[p - 1] +
          "日、子は" +
          a[i - 1] +
          "日。" +
          (good
            ? "親の方が早いので交換は不要です。"
            : "子の方が急ぎなので、親と入れ替えます。"),
        [i - 1, p - 1],
        { i, p },
      );
      if (good) {
        step(
          5,
          "親の納期は子より早く、これ以上移動する必要はありません。",
          [i - 1],
          { i, p },
        );
        break;
      }
      swap(a, p - 1, i - 1);
      count++;
      step(
        7,
        "H[" +
          p +
          "] と H[" +
          i +
          "] を交換。" +
          a[p - 1] +
          "日の注文が一段上がりました。",
        [p - 1, i - 1],
        { i, p },
      );
      i = p;
      step(
        8,
        "現在地を " +
          i +
          " 番に更新。" +
          (i > 1 ? "さらに上の親と比べます。" : "先頭に到着しました。"),
        [i - 1],
        { i, p },
      );
    }
    step(
      i === 1 ? 2 : 5,
      "次に印刷するのは納期まで" +
        a[0] +
        "日の注文。交換は" +
        count +
        "回でした。",
      [0],
      { i, 交換: count },
    );
    ask(
      "追加した注文は何回交換されるか。",
      count,
      "比較する道は 7 → 3 → 1 だけ。親より納期が早い間だけ上がる。",
      [0, 1, 2, 3],
    );
    ask(
      "処理後の H[3] は何か。",
      a[2],
      "追加した注文を 7 → 3 → 1 の順に親と比べ、順序が整った時点で止める。最終配列は " +
        fmt(a) +
        "。",
      a,
    );
  } else if (id === "array") {
    a = seed ? seq(6).map((x) => x + 4) : [8, 12, 7, 15, 6, 9];
    let k = seed ? rnd(6) + 1 : 4,
      n = 1 + rnd(4),
      v = a[k - 1];
    setup(
      "在庫 stock = " +
        fmt(a) +
        "。色番号 k = " +
        k +
        " の注文数 n = " +
        n +
        "。",
      "if (stock[k] ≧ n)|    stock[k] ← @|endif|return stock[k]",
      "cells",
      "在庫 stock",
    );
    step(
      1,
      "色番号" + k + "の棚には" + v + "個。" + n + "個の注文を受けられます。",
      [k - 1],
      { k, n },
    );
    a[k - 1] -= n;
    step(
      2,
      "この棚だけを更新。" + v + " − " + n + " = " + a[k - 1] + " 個です。",
      [k - 1],
      { k, n },
    );
    step(4, "更新後の在庫数を返します。", [k - 1], { 戻り値: a[k - 1] });
    ask(
      "戻り値はいくつか。",
      a[k - 1],
      "k は棚番号。元の在庫 " + v + " から注文数 " + n + " を引く。",
      [v, k, n, v + n],
    );
    ask(
      "処理後の在庫の総数は何個か。",
      a.reduce((b, c) => b + c, 0),
      "合計から減るのは注文した " + n + " 個だけ。",
    );
  } else if (["stack", "queue", "priority"].includes(id)) {
    let st = id === "stack",
      pr = id === "priority",
      keys = seed ? perm(alphabet).slice(0, 5) : alphabet.slice(0, 5);
    const ranks = seed ? [1 + rnd(3), 2, 2, 1 + rnd(3), 1] : [1, 2, 2, 3, 1];
    const events = [0, 1, 2, -1, 3, -1, 4, -1],
      take = st
        ? "S.pop()"
        : pr
          ? "最小の優先度番号で最古の依頼"
          : "Q.dequeue()";
    let actions = events.map((i) =>
      i < 0
        ? "出力する ← @"
        : (st ? "S.push(" : pr ? "受け付ける(" : "Q.enqueue(") +
          keys[i] +
          (pr ? ", " + ranks[i] : "") +
          ")",
    );
    setup(
      "初めは空。" +
        (pr
          ? "依頼名と優先度番号の組を受け付ける。番号が小さいほど優先し、同じなら先着順。"
          : "各文字を1件として扱う。") +
        "取り出した文字は順に記録する。",
      actions.join("|").replaceAll("出力する ←", "記録に追加 ←"),
      st ? "stack" : "queue",
      st ? "スタック S" : pr ? "取り出す順（名前・優先度）" : "キュー Q",
    );
    let out = [],
      items = [];
    events.forEach((k, j) => {
      let text;
      if (k >= 0) {
        items.push(k);
        if (pr) items.sort((u, v) => ranks[u] - ranks[v]);
        text =
          keys[k] +
          " を" +
          (pr
            ? "優先度 " + ranks[k] + " で受付。同順位なら後ろへ。"
            : st
              ? "頂上に積みます。"
              : "末尾に追加します。");
      } else {
        let t = st ? items.pop() : items.shift();
        out.push(keys[t]);
        text = take + " で " + keys[t] + " を取り出し、記録します。";
      }
      a = items.map((t) => keys[t] + (pr ? "・" + ranks[t] : ""));
      step(
        j + 1,
        text,
        k < 0 ? [] : [items.indexOf(k)],
        { 残り: a.length },
        { aux: "取り出した順　" + (out.join(" → ") || "—") },
      );
    });
    [1, 2].forEach((j) =>
      ask(
        j + 1 + "回目に取り出される文字はどれか。",
        out[j],
        "取り出し順は " + out.join(" → ") + "。" + meta.tip,
        keys,
        j === 1 ? 5 : 7,
      ),
    );
  } else if (id === "list") {
    a = seed ? perm(alphabet).slice(0, 6) : alphabet.slice(0, 6);
    let pos = 2 + rnd(4),
      prev = 0,
      old = a.slice();
    setup(
      "先頭から " +
        a.join(" → ") +
        " の順。" +
        pos +
        " 番目の曲を外す。pos は2以上。",
      "prev ← head|for (i を 2 から pos − 1 まで)|    prev ← prev.next|endfor|prev.next ← @",
      "list",
      "再生順",
    );
    step(1, "先頭の " + a[0] + " に目印 prev を置きます。", [0], {
      pos,
      prev: a[0],
    });
    while (prev < pos - 2) {
      prev++;
      step(3, "目印を次の曲 " + a[prev] + " に動かします。", [prev], {
        pos,
        prev: a[prev],
      });
    }
    step(
      5,
      "外すのは " +
        a[prev + 1] +
        "。手前の " +
        a[prev] +
        " の次を " +
        a[prev + 2] +
        " に変えます。",
      [prev, prev + 2],
      { pos, prev: a[prev] },
      { skip: prev + 1 },
    );
    a.splice(pos - 1, 1);
    step(
      5,
      "つなぎ替えが完了。ほかの曲の順番は変わりません。",
      [prev, prev + 1],
      { prev: a[prev] },
    );
    ask(
      "処理後の prev.next が指す曲はどれか。",
      a[prev + 1],
      meta.tip + " 結果は " + a.join(" → ") + "。",
      old,
    );
    ask(
      "つなぎ替え直前の prev が指す曲はどれか。",
      a[prev],
      pos + " 番目の一つ前なので " + (pos - 1) + " 番目。",
      old,
      frames.length - 2,
    );
  } else if (id === "hash") {
    const key = 10 + rnd(38),
      start = key % 7,
      used = 1 + rnd(3);
    a = Array(7).fill("—");
    for (let j = 0; j < used; j++) a[(start + j) % 7] = key + 7 + j;
    setup(
      "キーを7で割った余りに1を足した番号を使う。キー " +
        key +
        " を表 " +
        fmt(a) +
        " に追加する。— は空き。衝突時は循環して次の棚を調べる。",
      "i ← @|while (T[i] が空でない)|    i ← (i mod 7) ＋ 1|endwhile|T[i] ← key",
      "cells",
      "ハッシュ表 T",
    );
    let i = start;
    step(
      1,
      key + " を7で割った余りに1を足し、" + (i + 1) + "番から調べます。",
      [i],
      { key, i: i + 1 },
    );
    while (a[i] !== "—") {
      step(2, "ここには " + a[i] + " が登録済み。上書きを避けます。", [i], {
        i: i + 1,
      });
      i = (i + 1) % 7;
      step(3, "候補は " + (i + 1) + " 番。7番の次は1番です。", [i], {
        i: i + 1,
      });
    }
    a[i] = key;
    step(5, "空いている " + (i + 1) + " 番に登録します。", [i], {
      key,
      i: i + 1,
    });
    ask(
      "最終的にどの棚番号に登録されるか。",
      i + 1,
      "最初は " +
        (start + 1) +
        " 番。そこから " +
        used +
        " 回の衝突を経て空きに到着。",
      range(7),
    );
    ask(
      "最初に調べる棚番号はどれか。",
      start + 1,
      key + " mod 7 は " + start + "。棚は1始まりなので1を足す。",
      range(7),
      0,
    );
  } else if (id === "linear" || id === "binary") {
    const bin = id === "binary";
    a = seed ? (bin ? sorted(7) : seq(7)) : [3, 7, 11, 15, 18, 24, 31];
    if (!bin && !seed) a = [12, 7, 18, 4, 15, 9, 2];
    let key = seed && seed % 5 === 0 ? 20 : a[seed ? rnd(7) : bin ? 4 : 5],
      checks = 0,
      found = -1;
    setup(
      "A = " + fmt(a) + "、key = " + key + "。見つからなければ −1 を返す。",
      bin
        ? "low ← 1, high ← 7|while (low ≦ high)|    m ← (low ＋ high) ÷ 2 の商|    if (A[m] ＜ key)|        low ← @|    elseif (A[m] ＞ key)|        high ← m − 1|    else|        return m|    endif|endwhile|return −1"
        : "for (i を 1 から 7 まで)|    if (@)|        return i|    endif|endfor|return −1",
    );
    let low = 1,
      high = 7;
    step(
      1,
      "探す値は " +
        key +
        "。" +
        (bin ? "両端の位置で候補を区切ります。" : "先頭から調べます。"),
      [],
      { key },
    );
    while (low <= high) {
      let m = bin ? Math.floor((low + high) / 2) : low,
        v = a[m - 1];
      checks++;
      const vars = bin ? { low, m, high, key } : { i: m, key };
      step(
        bin ? 3 : 2,
        m + " 番の " + v + " を " + key + " と比較します。",
        [m - 1],
        vars,
        { bounds: [low, high] },
      );
      if (v === key) {
        found = m;
        step(
          bin ? 9 : 3,
          "一致。値ではなく位置 " + m + " を返します。",
          [m - 1],
          vars,
        );
        break;
      }
      if (!bin) {
        low++;
        continue;
      }
      if (v < key) low = m + 1;
      else high = m - 1;
      step(
        v < key ? 5 : 7,
        v < key
          ? "中央以下は候補から外し、下限を " + low + " に。"
          : "中央以上は候補から外し、上限を " + high + " に。",
        [],
        { low, high, key },
        { bounds: [low, high] },
      );
    }
    if (found < 0)
      step(bin ? 12 : 6, "候補がなくなったので −1 を返します。", [], { key });
    ask(
      "調べる位置は合計何か所か。",
      checks,
      "調べる順は " +
        frames
          .filter((f) => f.line === (bin ? 3 : 2))
          .map((f) => f.v[f.hot[0]])
          .join(" → ") +
        "。",
      range(5),
    );
    ask(
      "関数の戻り値は何か。",
      found,
      "添字は1始まり。" +
        (found < 0 ? "目的の値はない。" : key + " は " + found + " 番目。"),
      [-1, key, found + 1, found - 1, 4],
    );
  } else if (["bubble", "insert", "select", "quick", "merge"].includes(id)) {
    a = seed ? seq(6) : [8, 3, 6, 2, 9, 5];
    const start = a.slice(),
      desc = "配列 A = " + fmt(a) + " を昇順に整列する。";
    let prompt, why, answer, at;
    function mark(q, n, reason) {
      if (prompt) return;
      prompt = q;
      answer = n;
      why = reason;
      at = frames.length - 1;
    }
    if (id === "bubble") {
      setup(
        desc,
        "for (end を 6 から 2 まで減らす)|    for (j を 1 から end−1 まで)|        if (@)|            隣り合う2要素を交換|        endif|    endfor|endfor",
        "bars",
      );
      for (let e = 5; e > 0; e--) {
        for (let j = 0; j < e; j++) {
          let gt = a[j] > a[j + 1];
          step(
            3,
            a[j] +
              " と " +
              a[j + 1] +
              "。" +
              (gt ? "左が大きいので交換。" : "このまま次へ。"),
            [j, j + 1],
            { end: e + 1, j: j + 1 },
            { fixed: e + 1 },
          );
          if (gt) {
            swap(a, j, j + 1);
            step(
              4,
              "大きい値 " + a[j + 1] + " が右に移動しました。",
              [j, j + 1],
              { end: e + 1, j: j + 1 },
              { fixed: e + 1 },
            );
          }
        }
        step(
          6,
          "右から " + (6 - e) + " 個が確定しました。",
          [],
          { end: e + 1 },
          { fixed: e },
        );
        mark(
          "最初の一巡が終わったときの A[5] はどれか。",
          a[4],
          "左から隣同士を比較。1巡目の結果は " + fmt(a) + "。",
        );
      }
    } else if (id === "select") {
      setup(
        desc,
        "for (i を 1 から 5 まで)|    m ← i|    for (j を i＋1 から 6 まで)|        if (@)|            m ← j|        endif|    endfor|    A[i] と A[m] を交換|endfor",
        "bars",
      );
      for (let i = 0; i < 5; i++) {
        let m = i;
        step(
          2,
          "未確定の先頭を、最小の候補にします。",
          [m],
          { i: i + 1, m: m + 1 },
          { prefix: i },
        );
        for (let j = i + 1; j < 6; j++) {
          let change = a[j] < a[m];
          step(
            4,
            a[j] +
              " と暫定最小 " +
              a[m] +
              " を比較。" +
              (change ? "候補を更新します。" : "候補はそのままです。"),
            [j, m],
            { i: i + 1, j: j + 1, m: m + 1 },
            { prefix: i },
          );
          if (change) {
            m = j;
            step(
              5,
              "最小の候補は " + a[m] + "。位置を記録します。",
              [m],
              { i: i + 1, m: m + 1 },
              { prefix: i },
            );
          }
        }
        swap(a, i, m);
        step(
          8,
          a[i] + " を " + (i + 1) + " 番に確定します。",
          [i, m],
          { i: i + 1, m: m + 1 },
          { prefix: i + 1 },
        );
        mark(
          "一巡目の交換後に A[" + (m === 0 ? 2 : m + 1) + "] にある値は何か。",
          a[m === 0 ? 1 : m],
          "最小値と先頭を交換した結果は " + fmt(a) + "。",
        );
      }
    } else if (id === "insert") {
      setup(
        desc,
        "for (i を 2 から 6 まで)|    key ← A[i], j ← i − 1|    while (j ≧ 1 かつ A[j] ＞ key)|        A[j＋1] ← A[j]|        j ← j − 1|    endwhile|    A[@] ← key|endfor",
        "bars",
      );
      for (let i = 1; i < 6; i++) {
        let j = i - 1,
          key = a[i];
        step(
          2,
          key + " を手元に控え、左の列を調べます。",
          [i],
          { i: i + 1, j: j + 1, key },
          { prefix: i },
        );
        while (j >= 0 && a[j] > key) {
          a[j + 1] = a[j];
          a[j] = null;
          step(
            4,
            a[j + 1] + " は " + key + " より大きいので右へ。空白は移動元です。",
            [j, j + 1],
            { i: i + 1, j: j + 1, key },
          );
          j--;
        }
        a[j + 1] = key;
        step(
          7,
          j +
            2 +
            " 番に " +
            key +
            " を挿入。左の " +
            (i + 1) +
            " 個が整いました。",
          [j + 1],
          { i: i + 1, j: j + 1, key },
          { prefix: i + 1 },
        );
        if (i === 2)
          mark(
            "i ＝ 3 の処理直後、A[2] の値は何か。",
            a[1],
            "最初の3値だけを昇順にする。結果は " + fmt(a) + "。",
          );
      }
    } else if (id === "quick") {
      setup(
        desc + " 最初は sort(1, 6)。末尾の基準値より小さいものを左側へ集める。",
        "○sort(l, r)|    if (l ≧ r) return|    pivot ← A[r], i ← l|    for (j を l から r−1 まで)|        if (@)|            A[i] と A[j] を交換|            i ← i ＋ 1|        endif|    endfor|    A[i] と A[r] を交換|    sort(l, i−1)|    sort(i＋1, r)",
        "bars",
      );
      function quick(l, r) {
        if (l >= r) return;
        let i = l,
          pivot = a[r];
        const bounds = [l + 1, r + 1];
        step(
          3,
          "区間の末尾 " + pivot + " を基準に選びます。",
          [r],
          { l: l + 1, r: r + 1, pivot },
          { bounds },
        );
        for (let j = l; j < r; j++) {
          step(
            5,
            a[j] +
              " は " +
              pivot +
              " より" +
              (a[j] < pivot ? "小さいので左の組へ。" : "大きいので保留。"),
            [j, r],
            { i: i + 1, j: j + 1, pivot },
            { bounds },
          );
          if (a[j] < pivot) {
            swap(a, i, j);
            step(
              6,
              a[i] + " を小さい組の末尾に置きます。",
              [i, j],
              { i: i + 1, j: j + 1, pivot },
              { bounds },
            );
            i++;
          }
        }
        swap(a, i, r);
        step(
          10,
          "基準 " +
            pivot +
            " の位置が " +
            (i + 1) +
            " 番に確定。左右を別々に整えます。",
          [i],
          { i: i + 1, pivot },
          { bounds },
        );
        mark(
          "最初の分割直後の A[2] の値は何か。",
          a[1],
          "基準 " +
            pivot +
            " 未満の値を左に集め、最後に基準を交換。" +
            fmt(a) +
            "。",
        );
        quick(l, i - 1);
        quick(i + 1, r);
      }
      quick(0, 5);
    } else {
      setup(
        desc + " 左右ほぼ半分ずつに分ける。奇数個なら左を多くする。",
        "○sort(A)|    if (要素数 ≦ 1) return A|    L ← sort(左半分)|    R ← sort(右半分)|    while (両方とも空でない)|        if (@)|            L の先頭を結果へ移す|        else|            R の先頭を結果へ移す|        endif|    endwhile|    残りを結果に連結して返す",
        "bars",
      );
      function merge(l, r) {
        if (l === r) return;
        const mid = Math.floor((l + r) / 2),
          bounds = [l + 1, r + 1];
        step(
          3,
          "区間を " +
            (mid + 1) +
            " 番と " +
            (mid + 2) +
            " 番の間で二分します。",
          [mid, mid + 1],
          { 左端: l + 1, 右端: r + 1 },
          { bounds },
        );
        merge(l, mid);
        merge(mid + 1, r);
        const L = a.slice(l, mid + 1),
          R = a.slice(mid + 1, r + 1);
        let k = l;
        while (L.length && R.length) {
          let left = L[0] <= R[0],
            x = L[0],
            y = R[0];
          a[k] = (left ? L : R).shift();
          step(
            left ? 7 : 9,
            x + " と " + y + " のうち " + a[k] + " を書き込みます。",
            [k],
            { 位置: k + 1 },
            { bounds, aux: "残り　左 " + fmt(L) + "　右 " + fmt(R) },
          );
          k++;
        }
        a.splice(k, r - k + 1, ...L, ...R);
        step(
          12,
          "残りをつなげ、区間の統合が完了しました。",
          [],
          { 左端: l + 1, 右端: r + 1 },
          { bounds },
        );
        if (l === 0 && r === 2)
          mark(
            "左半分の整列直後、A[3] にある値は何か。",
            a[2],
            "左の3値を統合したときの最大値。配列は " + fmt(a) + "。",
          );
      }
      merge(0, 5);
    }
    step(
      code.length,
      "整列完了。左から右へ小さい順に並びました。",
      [],
      { 要素数: 6 },
      { prefix: 6 },
    );
    ask(prompt, answer, why, start, at);
    let k = 1 + rnd(4);
    ask(
      "整列後の A[" + (k + 1) + "] は何か。",
      a[k],
      "最終配列は " + fmt(a) + "。1番から数える。",
      start,
    );
  } else if (id === "bins") {
    let vals = perm(range(6)),
      missing = vals[5];
    vals[5] = vals[rnd(5)];
    a = Array(6).fill("—");
    setup(
      "入力 A = " +
        fmt(vals) +
        "。B は初めすべて空で、同じ箱への書込みは上書きする。",
      "for (i を 1 から 6 まで)|    B[@] ← A[i]|endfor|return B",
      "cells",
      "箱 B",
    );
    step(
      1,
      "商品番号をそのまま箱の番号に使います。",
      [],
      { i: 1 },
      { aux: "入力　" + fmt(vals) },
    );
    vals.forEach((v, j) => {
      let dup = a[v - 1] === v;
      a[v - 1] = v;
      step(
        2,
        dup
          ? v + " 番の箱はすでに使用済み。上書きします。"
          : v + " 番の商品を " + v + " 番の箱へ。",
        [v - 1],
        { i: j + 1, "A[i]": v },
        { aux: "入力　" + fmt(vals) },
      );
    });
    step(4, missing + " 番の商品がなく、その箱だけが空です。", [missing - 1], {
      空箱: missing,
    });
    ask(
      "処理後も空の箱番号はどれか。",
      missing,
      "入力にない番号が空のまま残る。",
      range(6),
    );
    ask(
      "最後に上書きが生じた箱番号はどれか。",
      vals[5],
      "最後の値 " + vals[5] + " の箱にはすでに同じ値が入っている。",
      range(6),
      5 + 1,
    );
  } else if (["tree", "dfs", "bfs"].includes(id)) {
    const tree = id === "tree",
      breadth = id === "bfs",
      s = sorted(7);
    a = tree
      ? seed
        ? [s[3], s[1], s[5], s[0], s[2], s[4], s[6]]
        : [8, 4, 12, 2, 6, 10, 14]
      : seed
        ? perm(alphabet).slice(0, 7)
        : alphabet.slice(0, 7);
    setup(
      "完全二分木の節を上から段ごとに左から並べると " +
        fmt(a) +
        "。根から開始し、子は左、右の順に扱う。",
      tree
        ? "○訪問(v)|    if (v が存在しない) return|    訪問(v.left)|    v を出力|    訪問(v.right)"
        : breadth
          ? "根をキューの末尾に入れる|while (キューが空でない)|    v ← キューの@|    v を出力|    各子を左から末尾に追加|endwhile"
          : "○訪問(v)|    v を出力|    for (各 child を左から順に)|        @|    endfor",
      "nodes",
      "二分木",
    );
    const visited = [],
      times = [];
    function note(line, text, i, other = "") {
      step(
        line,
        text,
        [i],
        { v: a[i] },
        {
          done: visited.slice(),
          aux: "出力　" + (visited.map((k) => a[k]).join(" → ") || "—"),
          other,
        },
      );
    }
    function log(i, line, other) {
      visited.push(i);
      times.push(frames.length);
      note(
        line,
        a[i] + " を " + visited.length + " 番目に出力します。",
        i,
        other,
      );
    }
    if (breadth) {
      const q = [0],
        show = () => "待ち行列　" + (q.map((i) => a[i]).join("  ") || "空");
      note(1, "出発点を登録します。", 0, show());
      while (q.length) {
        let i = q.shift();
        note(3, "先頭の " + a[i] + " を取り出します。", i, show());
        log(i, 4, show());
        if (i < 3) {
          q.push(i * 2 + 1, i * 2 + 2);
          note(5, "子を左から順に末尾に追加します。", i, show());
        }
      }
    } else {
      function walk(i, path) {
        const branch = "呼出し　" + [...path, a[i]].join(" → ");
        if (!tree) log(i, 2, branch);
        if (i < 3) {
          note(
            tree ? 3 : 4,
            "左の子 " +
              a[i * 2 + 1] +
              " へ。" +
              a[i] +
              " の続きは後で処理します。",
            i,
            branch,
          );
          walk(i * 2 + 1, [...path, a[i]]);
        }
        if (tree) log(i, 4, branch);
        if (i < 3) {
          note(
            tree ? 5 : 4,
            "左側が完了。次は右の子 " + a[i * 2 + 2] + " へ進みます。",
            i,
            branch,
          );
          walk(i * 2 + 2, [...path, a[i]]);
        }
      }
      walk(0, []);
    }
    const order = visited.map((i) => a[i]);
    [1 + rnd(3), 4 + rnd(3)].forEach((k) =>
      ask(
        k + 1 + " 番目に出力される値はどれか。",
        order[k],
        meta.tip + " 出力順は " + order.join(" → ") + "。",
        a,
        times[k],
      ),
    );
  } else if (id === "rec") {
    a = seed ? seq(5) : [6, 3, 8, 4, 2];
    setup(
      "5階層の各フォルダ直下の容量は外側から " +
        fmt(a) +
        " MB。各階層の子は直下の1個だけで、最深部にはない。",
      "○合計(i)|    if (i ＝ 5)|        return 容量[i]|    endif|    return 容量[i] ＋ @",
      "cells",
      "各階層の容量（MB）",
    );
    for (let i = 0; i < 4; i++)
      step(
        5,
        "階層 " + (i + 1) + " の " + a[i] + " MB は保留し、子を調べます。",
        [i],
        { i: i + 1 },
        { aux: "保留　" + a.slice(0, i + 1).join(" ＋ ") + " ＋ ?" },
      );
    let sum = a[4],
      sums = [];
    step(3, "最深部には子がいないので " + sum + " MB を返します。", [4], {
      i: 5,
      戻り値: sum,
    });
    for (let i = 3; i >= 0; i--) {
      let sub = sum;
      sum += a[i];
      sums[i] = sum;
      step(
        5,
        "階層 " +
          (i + 1) +
          " に戻り、" +
          a[i] +
          " ＋ " +
          sub +
          " = " +
          sum +
          " MB を返します。",
        [i],
        { i: i + 1, 子: sub, 戻り値: sum },
        { aux: "集計済み　" + a.slice(i).join(" ＋ ") },
      );
    }
    [0, 2].forEach((i) =>
      ask(
        "合計(" + (i + 1) + ") の戻り値は何 MB か。",
        sums[i],
        "指定した階層から最深部までの " +
          a.slice(i).join(" ＋ ") +
          " を計算する。",
        sums,
        8 - i,
      ),
    );
  } else if (id === "dijkstra") {
    let w = seed ? range(6).map(() => 1 + rnd(8)) : [2, 6, 1, 7, 2, 3];
    let edges = [
      [0, 1],
      [0, 2],
      [1, 2],
      [1, 3],
      [2, 3],
      [3, 4],
    ].map((e, i) => [...e, w[i]]);
    config.edges = edges;
    a = alphabet.slice(0, 5);
    setup(
      "双方向の道の所要時間は " +
        edges.map(([u, v, c]) => a[u] + a[v] + "＝" + c).join("、") +
        " 分。出発地は A。同値ならアルファベット順に確定する。",
      "d[A] ← 0, 残りは ∞|while (未確定の地点がある)|    最小距離の未確定地点 u を確定|    for (u に隣接する未確定の v)|        候補 ← @|        d[v] ← min(d[v], 候補)|    endfor|endwhile",
      "graph",
      "経路と所要時間（分）",
    );
    let d = [0, Infinity, Infinity, Infinity, Infinity],
      done = [],
      path = ["A"];
    const data = () => ({
      done: done.slice(),
      aux:
        "仮の距離　" +
        d.map((v, i) => a[i] + " " + (isFinite(v) ? v : "∞")).join("　"),
    });
    step(1, "出発地の距離だけを0にします。", [0], {}, data());
    while (done.length < a.length) {
      let u = a
        .map((_, i) => i)
        .filter((i) => !done.includes(i))
        .sort((i, j) => d[i] - d[j])[0];
      done.push(u);
      step(
        3,
        a[u] + " までの最短時間は " + d[u] + " 分で確定。",
        [u],
        { u: a[u], 距離: d[u] },
        data(),
      );
      edges.forEach(([l, r, c]) => {
        let v = l === u ? r : r === u ? l : -1;
        if (v < 0 || done.includes(v)) return;
        let t = d[u] + c,
          short = t < d[v];
        if (short) {
          d[v] = t;
          path[v] = path[u] + " → " + a[v];
        }
        step(
          6,
          a[u] +
            " を通ると " +
            d[u] +
            " ＋ " +
            c +
            " = " +
            t +
            " 分。" +
            (short ? a[v] + " の候補を更新します。" : "今の候補を維持します。"),
          [v, u],
          { u: a[u], v: a[v], 候補: t },
          data(),
        );
      });
    }
    [4, 3].forEach((i) =>
      ask(
        "A から " + a[i] + " への最短時間は何分か。",
        d[i],
        path[i] + " で " + d[i] + " 分。" + meta.tip,
        d,
      ),
    );
  } else if (id === "dp") {
    let n = seed ? 5 + rnd(5) : 6;
    a = [1, 1, ...Array(n - 1).fill("—")];
    setup(
      n + " 段を1歩で1段または2段進む。順番が違う進み方は別に数える。",
      "dp[0] ← 1, dp[1] ← 1|for (i を 2 から " +
        n +
        " まで)|    dp[i] ← @|endfor|return dp[" +
        n +
        "]",
      "cells",
      "段数ごとの通り数",
    );
    config.zero = true;
    step(1, "0段は動かない1通り、1段は1歩の1通りです。", [0, 1]);
    for (let i = 2; i <= n; i++) {
      step(
        3,
        "最後の一歩は " + (i - 1) + " 段目か " + (i - 2) + " 段目から。",
        [i - 1, i - 2],
        { i },
      );
      a[i] = a[i - 1] + a[i - 2];
      step(
        3,
        a[i - 1] + " ＋ " + a[i - 2] + " = " + a[i] + " 通りです。",
        [i],
        { i, "dp[i]": a[i] },
      );
    }
    step(5, "表の最後が全体の答えです。", [n], { 戻り値: a[n] });
    [n, n - 2].forEach((i) =>
      ask(
        i + " 段目に到達する方法は何通りか。",
        a[i],
        "最後の2候補から " + a[i - 1] + " ＋ " + a[i - 2] + " 通り。",
        a,
        2 * (i - 1),
      ),
    );
  } else if (id === "bits") {
    const bin = (x) => x.toString(2).padStart(8, "0");
    let x = seed ? 1 + rnd(254) : 75,
      r = 0,
      initial = x;
    setup(
      "入力 x = " +
        bin(x) +
        "（2進数）。演算は符号なし8ビット。シフトで空く位置には0が入る。",
      "r ← 00000000|for (i を 1 から 8 まで)|    bit ← @|    r ← (r << 1) OR bit|    x ← x >> 1|endfor|return r",
      "bits",
      "入力 x",
    );
    let rounds = [];
    for (let i = 1; i <= 8; i++) {
      let bit = x & 1;
      a = bin(x).split("");
      step(
        3,
        "右端を AND で取り出すと " + bit + " です。",
        [7],
        { i, bit },
        { output: bin(r) },
      );
      r = (r << 1) | bit;
      rounds[i] = bin(r);
      step(
        4,
        "出力を左にずらし、右端に " + bit + " を追加します。",
        [7],
        { i, bit },
        { output: bin(r) },
      );
      x >>= 1;
      a = bin(x).split("");
      step(5, "入力を右へ1桁ずらします。", [], { i }, { output: bin(r) });
    }
    step(
      7,
      "8桁が逆順になりました。",
      [],
      { 戻り値: bin(r) },
      { output: bin(r) },
    );
    [8, 4].forEach((i) =>
      ask(
        i + " 回目の反復終了時の r はどれか。",
        rounds[i],
        "元の右端から " + i + " 桁を取り出した順に詰める。",
        [
          bin(initial),
          bin(initial >> i),
          bin(parseInt(rounds[i], 2) ^ 1),
          bin(r ^ 128),
          bin(r ^ 7),
          bin(r ^ 11),
        ],
        i * 3 - 1,
      ),
    );
  } else if (id === "gcd") {
    let factor = 1 + rnd(6),
      u = seed ? factor * (10 + rnd(10)) : 48,
      v = seed ? factor * (3 + rnd(6)) : 18,
      initial = [u, v];
    a = [u, v];
    setup(
      "材料の長さは a = " + u + "、b = " + v + " cm。mod は割った余り。",
      "while (b ≠ 0)|    r ← @|    a ← b|    b ← r|endwhile|return a",
      "bars",
      "長さ a・b",
    );
    let count = 0;
    while (v) {
      let r = u % v;
      count++;
      step(2, u + " を " + v + " で割った余りは " + r + "。", [0, 1], {
        a: u,
        b: v,
        r,
      });
      u = v;
      v = r;
      a = [u, v];
      step(
        4,
        "次の組は " +
          u +
          " と " +
          v +
          "。" +
          (v ? "もう一度割ります。" : "余りが0なので終了。"),
        [1],
        { a: u, b: v },
      );
    }
    step(6, "どちらも " + u + " cm ずつに切れます。", [0], { 戻り値: u });
    ask(
      "最大で何 cm ずつに切れるか。",
      u,
      "余りが0になったときの a が最大公約数。" +
        initial.join(" と ") +
        " の両方を割り切る。",
    );
    ask(
      "余りを求める処理は何回実行されるか。",
      count,
      "各回の余りは " +
        frames
          .filter((f) => f.line === 2)
          .map((f) => f.vars.r)
          .join(" → ") +
        "。",
      range(5),
    );
  } else if (id === "strings") {
    const word = seed ? perm(["A", "B", "C"]).join("") : "ABC",
      prefix = seed
        ? range(2 + rnd(5))
            .map(() => word[rnd(2)])
            .join("")
        : "ABAA";
    a = (prefix + word).split("");
    setup(
      "本文 T = " +
        a.join("") +
        "、検索語 P = " +
        word +
        "。最初に一致する位置を返す。",
      "for (i を 1 から Tの長さ−2 まで)|    j ← 1|    while (j ≦ 3 かつ T[@] ＝ P[j])|        j ← j ＋ 1|    endwhile|    if (j ＝ 4) return i|endfor|return −1",
      "cells",
      "本文 T",
    );
    let checks = 0;
    for (let i = 0; i <= prefix.length; i++) {
      let j = 0;
      while (j < 3) {
        checks++;
        let same = a[i + j] === word[j];
        step(
          3,
          a[i + j] +
            " と " +
            word[j] +
            " が" +
            (same ? "一致します。" : "不一致。開始位置を一つ右へ。"),
          [i + j],
          { i: i + 1, j: j + 1 },
          { word, offset: i, match: j },
        );
        if (!same) break;
        j++;
      }
      if (j === 3) {
        step(
          6,
          "3文字が一致。先頭位置 " + (i + 1) + " を返します。",
          [i, i + 1, i + 2],
          { i: i + 1, j: 4 },
          { word, offset: i, match: 3 },
        );
        break;
      }
    }
    ask(
      "戻り値はいくつか。",
      prefix.length + 1,
      "最初の一致は " + (prefix.length + 1) + " 番目から始まる。",
      range(5),
    );
    ask(
      "文字同士を比較する回数は合計いくつか。",
      checks,
      "開始位置ごとに最初の不一致まで数える。最後の3文字の比較も含む。",
    );
  } else throw Error(id);
  // 空欄以外の演習では、実行する擬似言語をすべて表示する。
  const blank = meta.blank;
  const standard = code.map((s) => s.replaceAll("@", blank[0]));
  const hidden = code.map((s) => s.replaceAll("@", "【　？　】"));
  if (id === "tree") {
    hidden.splice(2, 3, "    【　？　】の順に処理する");
  }
  questions.push({
    prompt:
      id === "tree"
        ? "価格を昇順に出力する処理順はどれか。"
        : "この処理の目的を満たすため、空欄に入るものはどれか。",
    answer: blank[0],
    options: perm(blank),
    why: meta.tip,
    at: Math.max(
      0,
      frames.findIndex((f) => code[f.line - 1].includes("@")),
    ),
    hidden,
  });
  const [problem, right, b, c, d, explain] = cases[id];
  questions.push({
    prompt: problem,
    answer: right,
    options: perm([right, b, c, d]),
    why: explain,
    at: 0,
  });
  return {
    id,
    seed,
    meta,
    kind,
    context,
    code: standard,
    config,
    label,
    frames,
    questions,
  };
}
