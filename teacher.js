// Teaching flow. Lesson state stays compatible with version 1 progress files.
const buddy = (size = 80) =>
  '<img class="buddy" src="buddy.svg" alt="" width="' + size + '">';
const mixed = (s) =>
  esc(s).replace(/[A-Za-zÄÖÜäöüß]+(?: [A-Za-zÄÖÜäöüß]+)*/g, (str) => de(str));
const introTasks = [
  "استمع إلى الكلمة وقلها. بعدها اكتبها من الذاكرة.",
  "استمع إلى الجملة على أجزاء. في النهاية ستكتبها بنفسك.",
  "اقرأ النص مع المعلّم. سنفهم المعنى ثم نرتّب جملة.",
  "قل الجملة بصوتك، ثم غيّر شيئًا فيها واكتبها.",
];
const titles = ["أتعلّم الكلمات", "أسمع وأكتب", "أقرأ وأفهم", "أتكلّم وأكتب"];
function watch(i, k) {
  return (
    '<div class="cinema"><video playsinline preload="metadata" dir="ltr" aria-label="فيديو الدرس" src="clips/' +
    i +
    "-" +
    k +
    '.mp4#t=0.1"></video>' +
    btn(
      "playFilm",
      buddy(129) + "<span>" + I("Play", 26) + "شاهد الشرح</span>",
      "playfilm",
    ) +
    "</div>"
  );
}
function startFilm() {
  let vid = $(".cinema video");
  vid.controls = true;
  vid.play().catch(() => {
    if (vid.isConnected)
      toast("لم يبدأ الفيديو. جرّب زر التشغيل أو اقرأ الشرح المكتوب.");
  });
}
document.addEventListener(
  "play",
  (e) => {
    if (e.target.tagName === "VIDEO") {
      silence();
      e.target.closest(".cinema")?.classList.add("playing");
    }
  },
  true,
);
function pairs(c) {
  return (
    '<div class="pairs">' +
    c.words
      .map(
        (w) =>
          "<div>" + audio(w.id) + de(w.g) + "<span>" + w.a + "</span></div>",
      )
      .join("") +
    "</div>"
  );
}
function parts(i) {
  const g = guides[i];
  return (
    '<div class="pieces" dir="ltr">' +
    g.parts
      .map((s, j) =>
        btn(
          "part:" + i + ":" + j,
          I("Volume2", 17) +
            de(s) +
            '<small dir="rtl">' +
            g.meaning[j] +
            "</small>",
        ),
      )
      .join("") +
    "</div>"
  );
}
function model(c) {
  return (
    '<div class="example">' +
    audio(c.i + "-7") +
    "<strong>" +
    de(c.ex) +
    "</strong><div>" +
    guides[c.i].ar +
    "</div></div>"
  );
}
function memo(c, k, editable = true) {
  let g = guides[c.i],
    val = st.book?.[c.i] ?? "";
  let items = [
    [
      "احفظ معاني العبارات الست. خذ عبارتين في كل مرة.",
      pairs(c),
      "غطِّ الألمانية واكتب أول عبارتين من الذاكرة.",
    ],
    [
      "احفظ الجملة كما تسمعها.",
      model(c),
      "اكتب كل جزء وحده ثم اجمع الأجزاء في سطر واحد.",
    ],
    [
      "تذكّر هذه القاعدة.",
      mixed(c.rule),
      "انسخ المثال مرة واحدة. ضع خطًا تحت الفعل.",
    ],
    ["استعمل هذه الجملة كنقطة بداية.", model(c), g.swap],
  ][k];
  return (
    '<section class="paper"><h3>' +
    I("BookOpen") +
    "ما أحفظه</h3><p>" +
    items[0] +
    "</p><div>" +
    items[1] +
    "</div>" +
    (k === 2 ? model(c) : "") +
    "<h3>" +
    I("PenLine") +
    "ما أكتبه</h3><p>" +
    items[2] +
    "</p>" +
    (editable
      ? '<textarea id="memo" dir="auto" maxlength="5000" aria-label="ملاحظاتي لهذه الوحدة" placeholder="اكتب ملاحظتك هنا…">' +
        esc(val) +
        "</textarea><small>دفتر الوحدة يُحفظ تلقائيًا على هذا الجهاز.</small>"
      : "") +
    "</section>"
  );
}
function book(i, k) {
  openBox(
    "<h2>" +
      course[i].title +
      '</h2><div class="tabs booktabs">' +
      ["الكلمات", "الإملاء", "القاعدة", "التعبير"]
        .map((s, j) => btn("book:" + i + ":" + j, s, k === j ? "selected" : ""))
        .join("") +
      "</div>" +
      memo(course[i], k) +
      (st.notes[i]
        ? '<h3>كتابتي</h3><p class="passage">' + de(st.notes[i]) + "</p>"
        : "") +
      main("close", "حفظ وإغلاق"),
    "دفتر الوحدة",
  );
}
function lessonIntro() {
  dispose();
  let a = active,
    { i, k } = a,
    c = course[i],
    g = guides[i];
  a.screen = "film";
  let txt =
    k === 0
      ? pairs(c)
      : k === 1
        ? model(c) + parts(i)
        : k === 2
          ? '<p class="passage">' +
            de(c.text) +
            "</p><p>" +
            c.tr +
            "</p>" +
            audio(i + "-6")
          : model(c) + "<p>" + g.swap + "</p>";
  openBox(
    "<h2>" +
      c.title +
      '</h2><p class="explain">' +
      introTasks[k] +
      "</p>" +
      watch(i, k) +
      '<details class="script"><summary>اقرأ الشرح بدل المشاهدة</summary><p>' +
      g.scene +
      "</p>" +
      txt +
      "</details>" +
      main("begin", a.s.pos ? "تابع من حيث توقّفت" : "فهمت، لنجرّب") +
      (a.s.pos ? btn("restart", "تدرّب من أول الدرس", "text") : "") +
      '<details class="script"><summary>ماذا أحفظ وأكتب؟</summary>' +
      memo(c, k) +
      "</details>",
    titles[k],
  );
}
function beginBasics(n = 0) {
  dispose();
  let a = (active = {
    kind: "basic",
    step: n,
    s: { pos: n, err: 0 },
    screen: "basic",
  });
  let body = "";
  if (n === 0) {
    body =
      "<h2>كيف تقول «مرحبًا»؟</h2><p>شاهد المقطع، ثم قل الكلمة مع صديقك.</p>" +
      watch(0, 4) +
      '<div class="firstword">' +
      audio("0-0") +
      de("Hallo") +
      "<span>مرحبًا</span></div>" +
      main("basic:1", "سمعتها، أريد أن أكتبها");
  } else if (n === 1) {
    body =
      "<h2>انسخ الكلمة</h2><p>ابدأ من اليسار. لاحظ أن حرف " +
      de("l") +
      ' يتكرّر مرتين.</p><div class="firstword">' +
      audio("0-0") +
      de("Hallo") +
      '</div><div class="keys" dir="ltr">' +
      Array.from("Hallo")
        .map((l) => btn("letter:" + l, l))
        .join("") +
      "</div><p>اضغط الحروف بالترتيب أو اكتب بلوحة المفاتيح.</p>" +
      typing("Hallo", "اكتب الكلمة هنا", "كتبتها");
  } else {
    body =
      buddy(91) +
      "<h2>قابلت صديقًا الآن</h2><p>اكتب له «مرحبًا» بالألمانية من ذاكرتك.</p>" +
      typing("Hallo", "جرّب دون النظر", "تحقّق") +
      "<details><summary>نسيت الكلمة؟</summary>" +
      audio("0-0") +
      " " +
      de("Hallo") +
      "</details>";
  }
  if (n === 1 || n === 2) a.answer = "Hallo";
  openBox(
    body +
      '<div id="feedback" aria-live="polite"></div>' +
      (n
        ? btn("basic:" + (n - 1), I("ChevronRight", 16) + "رجوع", "text")
        : ""),
    "أول كلمة لك · " + (n + 1) + " من 3",
    ((n + 1) * 100) / 3,
  );
}
function finishBasics() {
  if (!st.cards["0-0"]) schedule("0-0", true);
  if (!st.intro) earn(2);
  st.intro = true;
  save();
  active = null;
  render();
  openBox(
    buddy(113) +
      "<h2>كتبت أول تحيّة لك!</h2>" +
      modelHallo() +
      "<p>اكتبها في دفترك مرة. غطِّها ثم قلها عندما تتخيّل أنك تقابل صديقًا.</p>" +
      main("freshGreetings", "تعلّم بقية التحيات") +
      btn("end", "يكفيني اليوم", "text"),
    "أنجزت البداية",
    100,
  );
}
function modelHallo() {
  return (
    '<div class="firstword">' +
    audio("0-0") +
    de("Hallo") +
    "<span>مرحبًا</span></div>"
  );
}
function typing(answer, placeholder = "اكتب بالألمانية", label = "تحقّق") {
  const unique = [
    ...new Set([...answer.toLowerCase()].filter((x) => "äöüß".includes(x))),
  ];
  const variants = { ä: "ae", ö: "oe", ü: "ue", ß: "ss" };
  let s = active.s;
  active.answer = answer;
  return (
    '<input type="text" dir="ltr" id="dict" autocomplete="off" autocapitalize="off" spellcheck="false" lang="de" value="' +
    esc(s.draft || "") +
    '" placeholder="' +
    placeholder +
    '" aria-label="' +
    placeholder +
    '">' +
    (unique.length
      ? '<div class="special" dir="ltr">' +
        unique
          .map((ch) =>
            btn(
              "letter:" + ch,
              de(ch) + "<small>" + de(variants[ch]) + "</small>",
            ),
          )
          .join("") +
        "</div><small>اضغط على الحرف لإدخاله أو اكتب البديل تحته.</small>"
      : "") +
    main("dict", label)
  );
}
function insertLetter(ch) {
  let t = $("#dict");
  if (!t || t.disabled) return;
  t.setRangeText(ch, t.selectionStart, t.selectionEnd, "end");
  t.dispatchEvent(new Event("input", { bubbles: true }));
  t.focus();
}
function noteBox(c, k) {
  return (
    '<details class="script notebook"><summary>' +
    I("NotebookPen", 18) +
    "دفتر الدرس</summary>" +
    memo(c, k) +
    "</details>"
  );
}
function toolsBar(a) {
  return (
    '<div class="tools">' +
    btn("previous", I("ChevronRight", 17) + "رجوع", "text") +
    btn("film", I("CirclePlay", 17) + "أعد الشرح", "text") +
    "</div>"
  );
}
const hints0 = [
  "تحيّة تنفع في أي وقت بين الأصدقاء. تُنطق تقريبًا «هالّو».",
  "قلها في الصباح. الجزء الثاني يعني الصباح.",
  "قلها في المساء عند اللقاء.",
  "ضع اسمك بعدها. مثلًا «اسمي لينا».",
  "تسأل بها صديقًا عن اسمه.",
  "قلها عند المغادرة.",
];
function learn(a) {
  let { i, k, s } = a,
    p = s.pos,
    c = course[i],
    g = guides[i],
    out = "",
    w;
  a.screen = "practice";
  a.w = null;
  a.answer = null;
  if (k === 0) {
    // Two examples, then retrieve the same pair without a choice list.
    let j = Math.floor(p / 4) * 2 + (p % 2);
    w = c.words[j];
    if (p % 4 < 2) {
      out =
        '<div class="between">' +
        tag("عبارة " + (j + 1) + " من 6") +
        star(w) +
        '</div><h2 class="term">' +
        de(w.g) +
        "</h2>" +
        audio(w.id, true) +
        "<h2>" +
        w.a +
        "</h2><p>" +
        (i === 0 ? hints0[j] : g.scene) +
        '</p><div class="tip">اسمعها ثم قلها مرتين. اكتبها مرة في دفترك.</div>' +
        main("advance", p % 4 ? "جرّب من الذاكرة" : "العبارة الثانية");
      if (i < 2) out += btn("abcLesson", "مرجع الحروف والأرقام", "text");
    } else {
      a.w = w;
      out =
        '<h3>كيف تكتبها بالألمانية؟</h3><h2 class="meaning">' +
        w.a +
        "</h2><p>قلها أولًا، ثم اكتب ما تتذكّر.</p>" +
        typing(w.g) +
        "<details><summary>أحتاج إلى تلميح</summary>" +
        audio(w.id) +
        "<p>تبدأ بـ " +
        de(w.g.slice(0, 1)) +
        "</p><details><summary>أرني الكلمة</summary><h3>" +
        de(w.g) +
        "</h3><p>غطِّها وحاول من جديد.</p></details></details>";
    }
  } else if (k === 1 && p < 6) {
    w = c.words[p];
    a.w = w;
    let opts = mix([
      w,
      ...mix(c.words.filter((z) => z !== w)).slice(0, i < 12 ? 1 : 2),
    ]);
    out =
      "<h3>اسمع وقل المعنى بالعربية</h3>" +
      listen(w.id) +
      "<p>حاول تذكّر المعنى قبل رؤية الإجابات.</p>" +
      btn("uncover", "قلت المعنى، أرني الخيارات", "outline") +
      '<div id="choices" hidden>' +
      pick(
        opts.map((z) => z.a),
        w.a,
      ) +
      "</div><details><summary>أحتاج إلى مساعدة</summary><p>" +
      de(w.g) +
      " تعني «" +
      w.a +
      "».</p></details>";
  } else if (k === 1) {
    if (!s.scaffold) {
      out =
        "<h2>نفهم الجملة أولًا</h2>" +
        model(c) +
        "<p>اضغط على كل جزء من اليسار إلى اليمين لتسمعه وحده.</p>" +
        parts(i) +
        "<p>اكتب الجملة في دفترك. غطِّها عندما تصبح جاهزًا.</p>" +
        main("ready", "جرّب الإملاء الآن");
    } else {
      out =
        "<h2>اكتب ما تسمع</h2><p>" +
        g.ar +
        "</p>" +
        listen(i + "-7") +
        typing(c.ex) +
        "<details><summary>أرني الجملة على أجزاء</summary>" +
        parts(i) +
        model(c) +
        "</details>";
    }
  } else if (k === 2 && p === 0) {
    out =
      '<h3>اقرأ ثم أجب عن السؤال</h3><p class="passage">' +
      de(c.text) +
      "</p>" +
      audio(i + "-6") +
      "<details " +
      (i < 2 ? "open" : "") +
      "><summary>المعنى بالعربية</summary><p>" +
      c.tr +
      '</p></details><h3 dir="auto">' +
      c.quiz[0] +
      "</h3>" +
      pick(c.quiz.slice(1), c.quiz[1]);
  } else if (k === 2 && p === 1) {
    out =
      "<h2>كيف نبني الجملة؟</h2>" +
      model(c) +
      parts(i) +
      '<div class="rule">' +
      mixed(c.rule) +
      "</div><p>اقرأ الأجزاء من اليسار إلى اليمين. ستجمعها في الخطوة التالية.</p>" +
      main("advance", "سأرتّب الجملة");
  } else if (k === 2) {
    a.parts = mix(i < 12 ? g.parts : c.ex.split(" "));
    if (a.parts.join(" ") === c.ex) a.parts.reverse();
    a.chosen = [];
    a.answer = c.ex;
    out =
      "<h3>كوّن هذه الجملة</h3><p>" +
      g.ar +
      '</p><p>اختر أول جزء ثم الذي يليه. اضغط عليه مجددًا للتراجع.</p><div id="sort"></div>' +
      main("sortCheck", "تحقّق") +
      "<details><summary>استمع إلى الترتيب</summary>" +
      audio(i + "-7") +
      "</details>";
  } else if (k === 3 && p === 0) {
    out =
      "<h3>ردّد المثال بصوتك</h3>" +
      model(c) +
      "<p>" +
      g.swap +
      '</p><button id="rec" class="outline" data-do="record">' +
      I("Mic") +
      'سجّل صوتك إن أحببت</button><audio id="mine" controls hidden></audio><small>استمع لنفسك وقارن نطقك. التسجيل مؤقت ولا يُقيّم آليًا.</small>' +
      main("advance", "قلت الجملة بصوتي");
  } else {
    out =
      "<h3>اكتب جملة تخصّك</h3>" +
      model(c) +
      "<p>" +
      g.swap +
      "</p>" +
      (i === 0
        ? '<div class="tip">مثال لاسم آخر ' + de("Ich heiße Sami.") + "</div>"
        : "") +
      '<textarea id="writing" lang="de" dir="ltr" maxlength="7000" placeholder="' +
      (i === 0 ? "Ich heiße …" : "…") +
      '">' +
      esc(st.notes[i]) +
      '</textarea><small id="wc"></small><details ' +
      (i >= 12 ? "open" : "") +
      "><summary>" +
      (i < 12 ? "تحدٍّ إضافي اختياري" : "وسّع إجابتك") +
      "</summary><p>" +
      c.task +
      '</p></details><label><input type="checkbox" id="checked"> قرأت ما كتبت وقارنته بالمثال</label>' +
      main("write", "احفظ وأنهِ الدرس");
  }
  openBox(
    out +
      '<div aria-live="polite" id="feedback"></div>' +
      toolsBar(a) +
      noteBox(c, k),
    titles[k] + " · " + (p + 1) + " من " + a.len,
    ((p + 1) / a.len) * 100,
  );
  if ($("#sort")) drawSort();
  if ($("#writing")) wordcount();
}
function mistakes(input, expected) {
  let w = input.trim().split(/\s+/),
    x = expected.split(" ");
  let j = x.findIndex((s, i) => norm(s) !== norm(w[i] || ""));
  if (j < 0) return "كتبت كلمات إضافية. قارن إجابتك بالمثال.";
  let t = x[j],
    u = w[j] || "",
    n = 0;
  while (n < t.length && t[n].toLowerCase() === u[n]?.toLowerCase()) n++;
  if (t === "Hallo" && u.toLowerCase() === "halo")
    return (
      "ينقصك حرف " +
      de("l") +
      " ثانٍ. اكتب " +
      de("Hall") +
      " ثم أضف " +
      de("o") +
      "."
    );
  let extra = t.includes("ß")
    ? " يمكنك كتابة " + de("ss") + " بدل " + de("ß") + "."
    : "";
  if (!u) return "أضف الكلمة " + de(t) + "." + extra;
  return (
    "راجع " +
    (x.length > 1 ? "الكلمة رقم " + (j + 1) : "الكلمة") +
    ". " +
    (n < t.length ? "انتبه للحرف " + de(t[n]) + " في " : "الصواب ") +
    de(t) +
    "." +
    extra
  );
}
function reason(a, response, ok) {
  if (a.kind === "test") return "";
  if (a.answer && $("#dict") && !ok)
    return "<p>" + mistakes(response, a.answer) + "</p>";
  if (a.w) {
    let wrong = course[a.i].words.find((w) => w.a === response);
    return (
      "<p>" +
      de(a.w.g) +
      " تعني «" +
      a.w.a +
      "»." +
      (!ok && wrong
        ? " أما «" + wrong.a + "» فتُقال " + de(wrong.g) + "."
        : "") +
      "</p>"
    );
  }
  if (a.k === 2 && a.s.pos === 0) return "<p>" + course[a.i].tr + "</p>";
  if (a.k === 2 && a.s.pos === 2)
    return "<p>" + guides[a.i].ar + "</p>" + parts(a.i);
  if (a.kind === "basic" && ok)
    return "<p>تذكّر أن في " + de("Hallo") + " حرفي " + de("l") + ".</p>";
  return "";
}
function partAudio(i, j) {
  silence();
  player = new Audio("audio2/" + i + "-" + j + ".wav");
  player.play().catch((e) => {
    if (e.name !== "AbortError") toast("لم يعمل الصوت. حاول مجددًا.");
  });
}
function basicGrade(reply) {
  let a = active;
  if (!reply.trim())
    return ($("#feedback").textContent = "جرّب كتابة الكلمة أولًا.");
  if (norm(reply) !== "hallo") {
    $("#feedback").className = "no";
    $("#feedback").innerHTML =
      mistakes(reply, "Hallo") + "<p>حاول مرة أخرى. يمكنك تعديل ما كتبت.</p>";
    $("#dict").focus();
    return;
  }
  if (a.step === 1) beginBasics(2);
  else finishBasics();
}
function getStarted(c, k, done) {
  const initial = !st.intro && c.i === 0;
  const label = initial
    ? "ابدأ من الصفر"
    : done
      ? c.i % 12 === 11
        ? "اختبار المستوى"
        : "الوحدة التالية"
      : st.sessions[c.i + "-" + k]
        ? "تابع الدرس"
        : "شاهد الدرس";
  const cmd = initial
    ? "basic:0"
    : done
      ? "nextUnit"
      : "start:" + c.i + ":" + k;
  return (
    '<section class="hero ' +
    (initial ? "introHero" : "") +
    '">' +
    tag(
      initial
        ? "بدايتك مع الألمانية"
        : levels[Math.floor(c.i / 12)] + " · الوحدة " + ((c.i % 12) + 1),
    ) +
    "<h2>" +
    (initial ? "أول كلمة لك" : c.title) +
    '</h2><div class="meta">' +
    (initial
      ? "كيف تقول «مرحبًا»؟"
      : done
        ? "أكملت دروس هذه الوحدة"
        : titles[k]) +
    "</div>" +
    main(cmd, I(done && !initial ? "ArrowLeft" : "Play", 18) + label) +
    '</section><div class="quick">' +
    btn("basic:0", I("CirclePlay", 19) + "أول كلمة", "text") +
    btn(
      "book:" + c.i + ":" + (done ? 0 : k),
      I("NotebookPen", 18) + "دفتر الوحدة",
      "text",
    ) +
    btn("abc", I("Languages", 18) + "الحروف", "text") +
    "</div>"
  );
}
