const personName = (t) =>
  /^(?:ich heisse|ich bin|mein name ist) [a-zäöüéàèçß][a-zäöüéàèçß' -]*$/i.test(
    norm(t),
  ) && norm(t).length < 74;
function story(i, j = 0, pair = false, d = null, swap = false) {
  const z = plus(),
    t = talks[i],
    key = "chat" + i;
  if (j === 0 && d == null && !pair && Number.isInteger(z.marks[key]))
    j = Math.min(2, Math.max(0, z.marks[key]));
  labOpen("story", { i, j, pair, d, swap, key, help: false, failed: false });
  rememberAction(d == null ? "story:" + i : "trail:" + d);
  const a = active;
  let part = t.parts[j];
  if (d != null) {
    part = (
      d === 6
        ? [
            [
              "Guten Morgen!",
              "صباح الخير",
              "Guten Morgen!",
              "ردّ بتحيّة الصباح",
              "Hallo",
            ],
            [
              "Wie ist dein Name?",
              "ما اسمك؟",
              "Ich heiße Omar.",
              "عرّف بنفسك",
              "Mein Name ist Omar",
            ],
            [
              "Und jetzt?",
              "والآن؟",
              "Wie heißt du?",
              "اسأل عن اسم الطرف الآخر",
              "Wie ist dein Name",
            ],
            [
              "Tschüss, bis morgen!",
              "وداعًا، إلى الغد",
              "Tschüss!",
              "ودّعه",
              "Auf Wiedersehen",
            ],
          ]
        : [
            t.parts[0],
            t.parts[1],
            [
              "Ich heiße Lea.",
              "اسمي ليا",
              "Wie heißt du?",
              "تدرّب على سؤال الاسم من دور زميلك",
              "Wie ist dein Name",
            ],
            t.parts[2],
          ]
    )[j];
  }
  a.part = part;
  let [q, qa, r, ra] = part;
  a.qCode =
    d == null
      ? "q" + i + "-" + j
      : d === 6
        ? ["m15", "m46", "m45", "m43"][j]
        : ["q0-0", "q0-1", "m18", "q0-2"][j];
  a.rCode =
    d == null
      ? "r" + i + "-" + j
      : d === 6
        ? ["m15", "r0-1", "m17", "m14"][j]
        : ["r0-0", "r0-1", "m17", "r0-2"][j];
  if (d === 6 && j === 2) {
    q = "Ich heiße Nora. Und du?";
    qa = "عكستما الأدوار. حان دورك لتسأل.";
  }
  let prompt =
    d === 6
      ? [
          "التقيت بزميل جديد في الصباح. حيّه.",
          "اذكر اسمك.",
          "تبادلا الأدوار. اسأله عن اسمه.",
          "انتهى اللقاء. ودّعه.",
        ][j]
      : i === 0 && j === 1
        ? "عرّف بنفسك باسم تختاره."
        : i < 24
          ? "أجب بالألمانية بما معناه «" + ra + "»."
          : "كوّن جوابًا بالألمانية. يمكنك مقارنته بالمثال أو مراجعته مع شريك.";
  let header =
    '<div class="between">' +
    tag(cities[Math.floor(i / 12)] + " · " + ((i % 12) + 1)) +
    btn(
      "pair",
      I(pair ? "CircleUserRound" : "MessageCircle", 17) +
        (pair ? "مع الشخصية" : "مع شريك"),
      "text",
    ) +
    "</div><h2>" +
    (d === 6 ? "عند باب المعهد" : t.title) +
    "</h2><p>" +
    (d === 6 ? "لقاء جديد عند باب المعهد" : t.scene) +
    "</p>";
  let example =
    '<details class="help3"><summary>استمع إلى ردّ مقترح</summary><div class="example">' +
    hear(a.rCode) +
    de(r) +
    "<span>" +
    ra +
    "</span></div></details>";
  let content = pair
    ? '<div class="speech"><strong>دور ' +
      (swap ? "الشريك" : "المتعلّم") +
      " الأول</strong><p>" +
      de(q) +
      "</p>" +
      hear(a.qCode, "استمع للنطق") +
      "</div><p>مرّر الجهاز إلى " +
      (swap ? "المتعلّم" : "الشريك") +
      " ليجيب بصوته. " +
      prompt +
      "</p>" +
      example +
      speechRecorder() +
      main("pairRate", "راجع الرد مع شريكك") +
      btn("swap", "تبادل الأدوار", "text")
    : '<div class="speech">' +
      buddy(56) +
      (d === 6 && j === 2
        ? "<strong>دورك لطرح السؤال</strong>"
        : (d === 6 ? "" : de(q)) + hear(a.qCode, "اسمع الطرف الآخر")) +
      '</div><details class="help3"><summary>ما معنى كلامه؟</summary>' +
      de(q) +
      "<p>" +
      qa +
      "</p></details><p>" +
      prompt +
      "</p>" +
      answerField() +
      main("checkTalk", "راجع ردّي") +
      example +
      "<details><summary>أفضل الإجابة بصوتي</summary>" +
      speechRecorder() +
      main("pairRate", "قارنت إجابتي بالمثال") +
      "</details>";
  openBox(
    header + content + msgBox(),
    "حوار " + (j + 1) + " من " + (d != null ? 4 : 3),
    (100 * j) / (d != null ? 4 : 3),
  );
}
function nextTalk() {
  let { i, j, pair, d, swap, key } = active,
    z = plus();
  if (d == null) z.marks[key] = j + 1;
  if (j + 1 < (d == null ? 3 : 4)) return story(i, j + 1, pair, d, swap);
  delete z.marks[key];
  if (d != null) return finishTrail(d);
  z.talk[i] = true;
  delete z.resume;
  save();
  active = null;
  render();
  openBox(
    buddy() +
      "<h2>انتهى المشهد</h2><p>" +
      talks[i].title +
      " · ثلاثة أدوار</p>" +
      main("close", "حفظ والعودة") +
      btn("story:" + i, "أعد المشهد", "text"),
    "رحلة " + cities[Math.floor(i / 12)],
    100,
  );
}
function evaluateTalk() {
  let a = active,
    x = $("#input3").value.trim(),
    p = a.part;
  if (!/[a-zäöüß]{2}/i.test(x)) return msg("اكتب ردّك بالألمانية أولًا.");
  let name = a.i === 0 && a.j === 1,
    ok = name
      ? personName(x)
      : [p[2], p[4]].some((s) => s && norm(x) === norm(s));
  let id =
    a.d != null
      ? [a.d === 6 ? "0-1" : "0-0", "0-r1", "0-4", "0-5"][a.j]
      : talkId(a.i, a.j);
  if (ok) {
    if (!a.locked) {
      recall(
        id,
        true,
        "محادثة",
        !!a.help || (norm(x) === norm(a.part[0]) && a.d !== 6),
        !a.failed,
        a.d !== 5,
      );
      a.locked = true;
    }
    $("#input3").disabled = true;
    return msg("<h3>ردّ مناسب</h3>" + badge(id) + main("nextTalk", "متابعة"));
  }
  if (a.locked) return;
  if (a.i < 24 && !a.failed) {
    recall(id, false, "محادثة", !!a.help, true, a.d !== 5);
    a.failed = true;
    if (name && /ich heisst/.test(norm(x))) return msg(verbHint(a));
    if (name)
      return msg(
        "راجع الفعل مع " +
          de("ich") +
          " أو ابدأ بـ " +
          de("Mein Name ist …") +
          ". جرّب مجدّدًا.",
      );
    return msg(
      "قارن بالمعنى المقصود. تلميح لأول كلمة " +
        de(p[2].split(" ")[0]) +
        "<p>إذا كان ردّك مختلفًا في الصياغة، راجعه بنفسك.</p>" +
        btn("pairRate", "قارن بالردّ المقترح", "outline"),
    );
  }
  if (name && /ich heisst/.test(norm(x))) return msg(verbHint(a));
  if (a.i >= 24 && norm(x).split(" ").length < 3)
    return msg("وسّع إجابتك بجملة مفيدة قبل المقارنة.");
  rateTalk();
}
function rateTalk() {
  let a = active;
  if (a.locked) return;
  a.rating = true;
  msg(
    "<h3>مراجعة " +
      (a.pair ? "الشريك" : "ذاتية") +
      "</h3>" +
      de(a.part[2]) +
      "<p>" +
      a.part[3] +
      "</p><p>هل أدّى الرد المعنى المطلوب وكان مفهومًا؟ الصياغة قد تختلف.</p>" +
      btn("dialogOK", "نعم، المعنى واضح", "outline") +
      btn("dialogAgain", "سأعيد المحاولة", "text"),
  );
}
function writingCheck(t, c) {
  let x = norm(t),
    z = plus(),
    key = "write" + c.i;
  if (!/[a-zäöüß]{2}/i.test(x)) return "اكتب جملة بالألمانية.";
  if (c.i === 0) {
    let sentence = t
      .split(/[.!?\n]+/)
      .map((v) => v.replace(/^\s*(?:hallo|guten morgen)[, ]+/i, ""))
      .find((v) => personName(v));
    if (!sentence)
      return /ich\s+heisst/.test(x)
        ? "فكّر في نهاية الفعل مع ich. جرّب ich heiße ثم اسمك."
        : "ابدأ بـ Ich heiße أو Mein Name ist وأضف اسمًا.";
    if (norm(sentence).endsWith(" lina"))
      return "غيّر اسم المثال إلى اسم آخر، مثل عمر، ثم اكتب الجملة من جديد.";
  }
  if (x === norm(c.ex) || x === norm(c.text))
    return "نقلت المثال كما هو. غيّر جزءًا واحدًا منه لتصبح الجملة لك.";
  if (x.split(" ").length < 2) return "أضف كلمة أخرى لتكوين جملة مفيدة.";
  let issue = [
    [/\bich (bist|ist|sind)\b/i, "مع ich اختر bin."],
    [/\bdu (bin|ist|sind)\b/i, "مع du اختر bist."],
    [/\bich (hast|hat)\b/i, "مع ich نقول habe."],
    [/\bich heisst\b/i, "مع ich نقول heiße."],
    [/\bwir (ist|bin|bist)\b/i, "مع wir نقول sind."],
    [/\bdu heisse\b/i, "مع du نقول heißt."],
  ].find(([re]) => re.test(x));
  if (issue) return issue[1];
  if (!$("#checked").checked)
    return "اقرأ جملتك، قارنها بالمثال ثم ضع علامة المراجعة.";
  z.marks[key] = day();
  return "";
}
function videoAsk(v) {
  let m = v.closest(".cinema");
  if (!m || v.dataset.paused || v.paused || v.seeking || !active) return;
  let a = active,
    i = a.i || 0,
    k = a.kind === "basic" ? 4 : a.k,
    point = k === 4 ? 17 : cues[i]?.[k];
  if (!point || v.currentTime < point || v.ended) return;
  v.dataset.paused = "yes";
  v.pause();
  modal.querySelectorAll("details[open]").forEach((d) => (d.open = false));
  let q =
    k === 4
      ? "تخيّل أن صديقك دخل الآن. كيف تحيّيه؟"
      : k === 0
        ? "كيف تقول «" + course[i].words[0].a + "» بالألمانية؟"
        : k === 1
          ? "كيف تقول «" + guides[i].ar + "»؟"
          : k === 2
            ? course[i].quiz[0]
            : guides[i].swap;
  let answer =
    k === 4
      ? "Hallo"
      : k === 0
        ? course[i].words[0].g
        : k === 2
          ? course[i].quiz[1]
          : course[i].ex;
  let el = document.createElement("div");
  el.className = "freeze";
  el.innerHTML =
    '<strong dir="auto">' +
    q +
    "</strong><p>أجب بصوتك قبل كشف المثال.</p>" +
    btn("compareFilm", "قارن جوابك", "outline") +
    '<div id="filmReply" hidden>' +
    (k === 3 ? "قارن بالمثال الأصلي بعد تغيير الجزء المطلوب. " : "") +
    "<bdi>" +
    esc(answer) +
    "</bdi>" +
    btn("continueFilm", "أكمل الفيديو", "outline") +
    "</div>" +
    btn("rewind", "أعد آخر 5 ثوانٍ", "text");
  m.append(el);
}
document.addEventListener(
  "timeupdate",
  (e) => {
    if (e.target.tagName === "VIDEO") videoAsk(e.target);
  },
  true,
);
function examState(i) {
  return (plus().labs[i] ??= {
    scores: [null, null, null, null],
    reviews: {},
    runs: [0, 0, 0, 0],
  });
}
function exam(i, k = -1) {
  let t = checks[i],
    s = examState(i),
    l = Math.floor(i / 3);
  if (k < 0) {
    labOpen("assessment", { i });
    return openBox(
      "<h2>" +
        t.title +
        "</h2><p>تدريب مستقل في أربع مهارات. يمكنك التوقف بين الأجزاء. المؤقّت اختياري، والأوقات مقترحة للتدريب.</p>" +
        keys4
          .map((title, n) =>
            stepRow(
              "exam:" + i + ":" + n,
              title,
              s.scores[n] == null
                ? n < 2
                  ? "أسئلة فهم"
                  : "مراجعة ذاتية أو مع شريك"
                : s.scores[n] +
                    "% · " +
                    (n < 2
                      ? "تصحيح آلي"
                      : s.reviews[n]?.peer
                        ? "تقدير الشريك"
                        : "تقدير ذاتي"),
              ["BookText", "Headphones", "Pencil", "Mic"][n],
              s.scores[n] != null,
            ),
          )
          .join("") +
        "<p>هذه محاكاة مصغّرة. لا تمنح مستوى رسميًا.</p>" +
        link(
          l === 3
            ? "https://www.goethe.de/ins/de/de/prf/gzb2/ue9.html"
            : goethe,
          "تدرّب بالنماذج الرسمية",
        ) +
        btn("close", "عد إلى الرحلة", "text"),
      levels[l] + " · تقييم " + ((i % 3) + 1),
    );
  }
  labOpen("assessment", { i, k });
  rememberAction("exam:" + i + ":" + k);
  const secs =
    [
      [4, 3, 5, 1],
      [5, 4, 10, 2],
      [8, 5, 15, 3],
      [12, 8, 40, 4],
    ][l][k] * 60;
  active.limit = secs;
  const timer =
    '<div class="clock3">' +
    btn("timer", I("Timer", 17) + "مؤقّت اختياري", "text") +
    '<bdi id="timer">' +
    String(secs / 60).padStart(2, "0") +
    ":00</bdi></div>";
  let body = "",
    a = active;
  if (k < 2) {
    a.questions = (k ? t.hear : t.read).map((q) => q.split("~"));
    let play = k
      ? '<div class="voices">' +
        btn("passage:1", I("Headphones") + "شغّل المقطع", "outline") +
        btn("passage:0.8", "ببطء", "text") +
        "</div>"
      : '<p class="passage">' + de(t.text) + "</p>";
    body =
      play +
      a.questions
        .map(
          ([q, y, ...no], j) =>
            '<fieldset class="qtest"><legend dir="auto">' +
            q +
            "</legend>" +
            mix([y, ...no])
              .map(
                (o) =>
                  '<label dir="auto"><input type="radio" name="q' +
                  j +
                  '" value="' +
                  esc(o) +
                  '"> ' +
                  esc(o) +
                  "</label>",
              )
              .join("") +
            "</fieldset>",
        )
        .join("") +
      main("gradeTest", "تحقّق من فهمي");
  } else {
    let key = "x" + i + "-" + k,
      prev = s.reviews[k];
    body =
      '<p class="task3">' +
      (k === 2 ? t.write : t.talk) +
      "</p>" +
      (k === 2
        ? '<textarea dir="ltr" lang="de" id="essay" maxlength="8000" placeholder="Deutsch …">' +
          esc(plus().drafts[key]) +
          '</textarea><small id="words3"></small>'
        : speechRecorder() +
          hear("h" + i, "اسمع سؤال المتابعة") +
          "<details><summary>اقرأ السؤال وردّ عليه</summary>" +
          de(t.challenge) +
          "</details>") +
      (prev
        ? "<p>آخر ملاحظة للمحاولة السابقة · " + esc(prev.note) + "</p>"
        : "") +
      '<details><summary>مثال قصير للمقارنة بعد المحاولة</summary><p class="passage">' +
      de(t.sample) +
      "</p></details>" +
      main("rubric", "مراجعة الإجابة") +
      "<p>يمكن للشريك تقييم الإجابة على هذا الجهاز. لا تُرسل الكتابة أو الصوت إلى أي جهة.</p>";
  }
  openBox(
    timer +
      "<h3>" +
      t.title +
      "</h3>" +
      body +
      msgBox() +
      btn("exam:" + i, "الأجزاء الأربعة", "text"),
    levels[l] + " · " + keys4[k],
  );
  if (k === 2) essayCount();
}
function essayCount() {
  let t = $("#essay").value;
  plus().drafts["x" + active.i + "-2"] = t;
  $("#words3").textContent =
    "عدد الكلمات " + t.trim().split(/\s+/).filter(Boolean).length;
  save();
}
function playPassage(speed) {
  let a = active;
  a.heard = true;
  speechList(
    checks[a.i].sound.split("/").map((_, j) => "x" + a.i + "-" + j),
    speed,
  );
}
function scoreExam(score, detail = "") {
  let { i, k } = active,
    s = examState(i);
  if (active.locked) return;
  active.locked = true;
  active.deadline = null;
  s.runs[k]++;
  s.scores[k] = score;
  activity(keys4[k], null, "", false, true, { score, exam: i });
  clearAction("exam:" + i + ":" + k);
  modal
    .querySelectorAll("fieldset, .body .primary")
    .forEach((e) => (e.disabled = true));
  msg(
    "<h2>" +
      score +
      "%</h2><p>" +
      (k < 2
        ? "نتيجة أسئلة الفهم"
        : s.reviews[k].peer
          ? "تقدير الشريك"
          : "تقدير ذاتي") +
      "</p>" +
      detail +
      main("exam:" + i, "نتائج المهارات") +
      btn("exam:" + i + ":" + k, "محاولة ثانية", "text"),
  );
}
function gradeTest() {
  let a = active;
  if (a.k === 1 && !a.heard) return msg("استمع للمقطع أولًا.");
  let answers = a.questions.map(
    (q, j) => $('input[name="q' + j + '"]:checked')?.value,
  );
  if (answers.some((x) => !x)) return msg("أجب عن كل الأسئلة أولًا.");
  let n = answers.filter((x, j) => x === a.questions[j][1]).length;
  scoreExam(
    Math.round((n / answers.length) * 100),
    a.questions
      .map(
        ([q, ok], j) =>
          '<p dir="auto">' +
          (answers[j] === ok ? "✓ " : "✗ ") +
          esc(q) +
          "<br><strong>" +
          esc(ok) +
          "</strong></p>",
      )
      .join("") +
      (a.k === 1
        ? '<details><summary>نص التسجيل</summary><p class="passage">' +
          de(checks[a.i].sound.replaceAll("/", " ")) +
          "</p></details>"
        : ""),
  );
}
function rubric() {
  let a = active;
  if (a.k === 2) {
    let text = $("#essay").value;
    if (!/[a-zäöü]{2}/i.test(text) || text.trim().split(/\s+/).length < 3)
      return msg("اكتب إجابتك أولًا.");
    if (norm(text) === norm(checks[a.i].sample))
      return msg("غيّر المثال، وأضف رأيك الخاص قبل المراجعة.");
  }
  stopRec();
  msg(
    '<h3>من يراجع؟</h3><select id="reviewer" aria-label="المراجع"><option value="me">أنا</option><option value="peer">الشريك أو المعلّم</option></select><p>امنح كل معيار من صفر إلى نقطتين.</p>' +
      [
        "أجبت عن كل ما طُلب",
        "عبّرت بوضوح",
        "ربطت الأفكار",
        "استعملت كلمات وقواعد مناسبة",
      ]
        .map(
          (key, i) =>
            '<label class="reviewrow">' +
            key +
            '<select aria-label="' +
            key +
            '" id="s' +
            i +
            '"><option value="">اختر</option><option value="0">0 · يحتاج عملًا</option><option value="1">1 · جزئي</option><option value="2">2 · متحقق</option></select></label>',
        )
        .join("") +
      '<textarea id="comment3" maxlength="450" placeholder="تحسين محدّد للمحاولة التالية"></textarea><label><input type="checkbox" id="real3"> راجعت الإجابة الفعلية وفق المعايير</label><p id="warn3"></p>' +
      main("submitRubric", "سجّل التقييم"),
  );
}
function submitRubric() {
  let { i, k } = active,
    sc = [0, 1, 2, 3].map((n) => $("#s" + n).value);
  if (sc.includes("") || !$("#real3").checked)
    return ($("#warn3").textContent = "اختر درجة لكل معيار وأكّد المراجعة.");
  let s = examState(i);
  s.reviews[k] = {
    peer: $("#reviewer").value === "peer",
    note: $("#comment3").value,
    sc,
  };
  scoreExam(
    Math.round((sc.reduce((n, x) => n + Number(x), 0) / 8) * 100),
    "<p>" + esc(s.reviews[k].note) + "</p>",
  );
}
function clockUpdate() {
  let a = active,
    el = $("#timer");
  if (!a?.deadline || !el) return;
  let n = Math.max(0, Math.ceil((a.deadline - Date.now()) / 1000));
  el.textContent = n
    ? String(Math.floor(n / 60)).padStart(2, "0") +
      ":" +
      String(n % 60).padStart(2, "0")
    : "انتهى الوقت، يمكنك إكمال الإجابة";
  if (!n) a.deadline = null;
}
