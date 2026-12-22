function scorePanel() {
  let z = plus(),
    recent = z.history.filter((t) => t.d >= day(-6));
  let tested = recent.filter(
      (t) => t.first && t.scheduled && t.kind !== "اختيار",
    ),
    items = Object.values(z.mem);
  let learned = items.filter((x) => x.rank >= 2).length,
    transfer = recent.filter((t) => t.transfer && t.first);
  let report = (all) =>
    all.length
      ? all.filter((t) => t.ok && !t.help).length + " من " + all.length
      : "لم تُجرّب بعد";
  let activeDays = Object.keys(st.days)
    .filter((k) => st.days[k].attempts)
    .sort();
  let matches = activeDays.filter((d) => d >= day(-6));
  let scores = keys4.map((title, k) => {
    let l = recent.filter((t) => t.kind === title && Number.isInteger(t.score));
    return {
      title,
      k,
      n: l.length,
      avg: l.length
        ? Math.round(l.reduce((a, v) => a + v.score, 0) / l.length)
        : null,
    };
  });
  let weakest = scores.slice().sort((a, b) => (a.avg ?? -1) - (b.avg ?? -1))[0],
    examId = Math.floor(st.unit / 4);
  let awards = [
    ["أول تحيّة", !!st.intro],
    ["أول حوار", !!Object.values(z.talk).filter(Boolean).length || z.intro[5]],
    ["كتبت بنفسي", Object.keys(z.marks).some((x) => x.startsWith("write"))],
    ["50 عبارة دون مساعدة", learned >= 50],
    ["يوم آخر، ذاكرة أقوى", items.some((x) => x.rank === 4)],
    ["دقيقة من الكلام", z.minute],
    ["راجعت نطقي", z.pronounced],
    [
      "أربع مهارات",
      Object.values(z.labs).some((s) => s.scores.every((v) => v != null)),
    ],
  ];
  return (
    '<section class="card prose"><h2>آخر سبعة أيام</h2><p>' +
    "أيام التدريب الفعلي " +
    matches.length +
    " من 7 · عدد المحاولات " +
    recent.length +
    '</p><div class="stepstat">تذكّر البطاقات المستحقّة من أول محاولة <strong>' +
    report(tested) +
    '</strong></div><div class="stepstat">استخدام العبارة في موقف جديد <strong>' +
    report(transfer) +
    "</strong></div><small>نعرض الإجابات الصحيحة من أول محاولة دون مساعدة من مجموع المحاولات الأولى. أيام الغياب لا تُحسب أخطاء.</small>" +
    transferDetails(transfer) +
    "<h3>نتائج المحاكاة</h3>" +
    scores
      .map(
        (r) =>
          '<div class="between"><span>' +
          r.title +
          (r.k > 1 ? " · تقدير بشري" : "") +
          "</span><strong>" +
          (r.avg == null ? "لم تُقيّم" : r.avg + "% · " + r.n + " تقييم") +
          "</strong></div>" +
          bar(r.avg || 0),
      )
      .join("") +
    "<p>" +
    (weakest.n ? "أقل متوسط هذا الأسبوع" : "مهارة لم تختبرها بعد") +
    " · " +
    weakest.title +
    "</p>" +
    btn(
      "exam:" + examId + ":" + weakest.k,
      "تدرّب على " + weakest.title,
      "outline",
    ) +
    '</section><section class="card"><h3>إنجازاتك</h3><p>' +
    learned +
    ' عبارة تذكّرتها دون مساعدة</p><div class="awards">' +
    awards
      .map(
        ([t, v]) =>
          '<div class="' +
          (v ? "got" : "") +
          '">' +
          I(v ? "Trophy" : "Star", 20) +
          t +
          "</div>",
      )
      .join("") +
    "</div>" +
    btn("go:2", "افتح دفتر الأخطاء", "text") +
    "</section>"
  );
}
function habits() {
  let p = plus().prefs;
  return (
    '<section class="card prose"><h3>موعدك مع الألمانية</h3>' +
    chooseTrack() +
    '<label>أربط الدراسة بعادة يومية<input id="cue" maxlength="60" value="' +
    esc(p.cue) +
    '" placeholder="بعد قهوتي الصباحية"></label><label>وقت التذكير المحلي<input type="time" id="hour" value="' +
    esc(p.hour || "18:00") +
    '"></label><label><input type="checkbox" id="rem" ' +
    (p.enabled ? "checked" : "") +
    '> نبّهني داخل الموقع عندما تكون الصفحة مفتوحة</label><div class="wrap">' +
    main("habit", "حفظ الموعد") +
    btn("calendar", "تنزيل تذكير للتقويم", "outline") +
    "</div><small>للعمل عند إغلاق الصفحة، استورد ملف التذكير في تقويمك. لا يُرسل شيء إلى أي شخص.</small></section>"
  );
}
function habit(download = false) {
  let p = plus().prefs;
  if (!$("#hour").value) return toast("اختر وقتًا للتذكير.");
  Object.assign(p, {
    hour: $("#hour").value,
    cue: $("#cue").value.trim(),
    enabled: $("#rem").checked,
  });
  save();
  toast("حفظنا موعدك محليًا");
  if (download) {
    let time = day().replaceAll("-", "") + "T" + p.hour.replace(":", "") + "00";
    let body = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Wegli//Practice//AR",
      "BEGIN:VEVENT",
      "UID:wegli-study-" + time + "@wegli.local",
      "DTSTAMP:" +
        new Date().toISOString().replaceAll(/[:-]/g, "").slice(0, 15) +
        "Z",
      "DTSTART:" + time,
      "DURATION:PT10M",
      "RRULE:FREQ=DAILY",
      "SUMMARY:Wegli · موعد الألمانية",
      "URL:https://skooper-pr.github.io/wegli-deutsch/",
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      "DESCRIPTION:Wegli",
      "TRIGGER:PT0S",
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR",
      "",
    ].join("\r\n");
    let a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([body], { type: "text/calendar" }));
    a.download = "Wegli.ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
}
function ticks() {
  clockUpdate();
  let p = plus().prefs;
  if (
    p.enabled &&
    !document.hidden &&
    !modal.open &&
    !today().attempts &&
    p.last !== day() &&
    new Date().toTimeString().slice(0, 5) >= p.hour
  ) {
    p.last = day();
    save();
    toast("وقت الألمانية. ابدأ بجلسة دقيقتين.");
  }
}
function challengeToday() {
  let c = course[st.unit],
    z = plus();
  return (
    '<section class="card word daily3"><div class="between"><h3>' +
    I("MessageCircle") +
    "شريك المحادثة</h3></div><p>" +
    talks[c.i].scene +
    "</p>" +
    btn("story:" + c.i, I("Mic", 18) + "تدرّب مع الشخصية", "outline wide") +
    btn("partner:" + c.i, "تدرّب مع شخص آخر", "text") +
    "</section>"
  );
}
function handleNew(cmd, t, u, b) {
  let n = +t,
    a = active,
    z = plus();
  switch (cmd) {
    case "mini":
      politeness(n);
      break;
    case "symbol": {
      let el = $("#input3");
      if (!el.disabled) {
        el.setRangeText("äöüß"[n], el.selectionStart, el.selectionEnd, "end");
        el.focus();
      }
      break;
    }
    case "judgeTransfer":
      judgeTransfer();
      break;
    case "weekNote": {
      let el = $("#weekNote");
      if (!el.value.trim()) return toast("اكتب الجملة أولًا.");
      st.book ??= {};
      st.book[0] = [st.book[0], el.value.trim()].filter(Boolean).join("\n");
      save();
      el.disabled = true;
      b.disabled = true;
      b.textContent = "حُفظت في الدفتر";
      break;
    }
    case "miniAsk":
      politeness(n, true);
      break;
    case "miniGrade":
      markMini();
      break;
    case "observer":
      observe();
      break;
    case "observed":
      z.prefs.observed = n;
      z.prefs.stop = $("#stopHere").value;
      save();
      closeBox();
      break;
    case "go":
      if (modal.open) closeBox();
      go(n);
      break;
    case "journey":
      trip();
      break;
    case "welcome":
      welcome();
      break;
    case "opt":
      z.welcome = true;
      z.walkWeek = true;
      save();
      if (t === "letters") pre(0);
      else if (t === "read") pre(2);
      else beginBasics(0);
      break;
    case "track":
      z.track = n;
      save();
      b.closest(".choices3")
        .querySelectorAll("button")
        .forEach((q, j) => q.classList.toggle("selected", j === n));
      $(".context").textContent = "تخيّل أنك تقابل " + places[n] + " صباحًا.";
      break;
    case "week":
      labOpen("week");
      openBox(weekPanel(), "قبل A1");
      break;
    case "skipWeek":
      z.skipWeek = true;
      delete z.resume;
      closeBox();
      move(0);
      break;
    case "light":
      practice("light");
      break;
    case "lightDone":
      dispose();
      activity("ترديد");
      active = null;
      render();
      summary();
      break;
    case "pre":
      pre(n);
      break;
    case "trace":
      pre(n, 1);
      break;
    case "traceChar":
      traceLetter(b);
      break;
    case "soundTest":
      pre(n, 2);
      break;
    case "checkPre":
      checkPre();
      break;
    case "tools":
      labWord(st.unit, 0);
      break;
    case "lab":
      labWord(n, +u);
      break;
    case "self":
      b.disabled = true;
      b.textContent = "تمت المراجعة";
      z.pronounced = true;
      activity("نطق");
      toast("حفظت مراجعة النطق. جرّب الكلمة التالية.");
      break;
    case "sound":
      speechList([t], Number(u) || 1);
      break;
    case "story":
      story(n);
      break;
    case "partner":
      story(n, 0, true);
      break;
    case "swap":
      story(a.i, a.j, true, a.d, !a.swap);
      break;
    case "pair":
      story(a.i, a.j, !a.pair, a.d);
      active.help = true;
      break;
    case "checkTalk":
      evaluateTalk();
      break;
    case "pairRate":
      rateTalk();
      break;
    case "dialogOK":
      activity(a.pair ? "شريك" : "محادثة ذاتية");
      nextTalk();
      break;
    case "dialogAgain":
      story(a.i, a.j, a.pair, a.d, a.swap);
      active.help = true;
      break;
    case "nextTalk":
      nextTalk();
      break;
    case "trail":
      trail(n);
      break;
    case "askTrail":
      trailCard(true);
      break;
    case "tryTrail":
      tryTrail();
      break;
    case "drill":
      practice(t, u);
      break;
    case "tryDrill":
      tryDrill();
      break;
    case "moreDrill":
      nextDrill();
      break;
    case "quickCheck":
      quickCheck();
      break;
    case "exam":
      exam(n, u == null ? -1 : +u);
      break;
    case "passage":
      playPassage(n);
      break;
    case "gradeTest":
      gradeTest();
      break;
    case "rubric":
      rubric();
      break;
    case "submitRubric":
      submitRubric();
      break;
    case "timer":
      a.deadline = Date.now() + 1000 * a.limit;
      b.textContent = "أعد ضبط الوقت";
      clockUpdate();
      break;
    case "compareFilm":
      b.hidden = true;
      $("#filmReply").hidden = false;
      break;
    case "continueFilm":
      $(".freeze").remove();
      startFilm();
      break;
    case "rewind": {
      let v = $(".cinema video");
      v.currentTime = Math.max(0, v.currentTime - 5);
      v.dataset.paused = "";
      $(".freeze")?.remove();
      startFilm();
      break;
    }
    case "habit":
      habit();
      break;
    case "calendar":
      habit(true);
      break;
    default:
      return false;
  }
  return true;
}
document.addEventListener(
  "click",
  (e) => {
    touch();
    let s = e.target.closest("summary");
    if (!s || !active || s.parentElement.open) return;
    if (active.quickId) {
      active.qHelp = true;
      return;
    }
    if (
      (active.kind === "lesson" &&
        active.screen === "practice" &&
        active.answer) ||
      (active.kind === "basic" && active.step === 2) ||
      s.closest(".help3")
    )
      assisted();
  },
  true,
);
document.addEventListener("keydown", (e) => {
  touch();
  if (e.key === "Enter" && e.target.id === "input3") {
    e.preventDefault();
    modal.querySelector(".body .primary:not(:disabled)")?.click();
  }
});
document.addEventListener("input", (e) => {
  touch();
  if (e.target.id === "essay") essayCount();
});
document.addEventListener("pointerdown", touch);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) save();
  else touch();
});

// Optional on-device observation profiles. No backend, accounts or transmission.
const trialID = /^[1-5]$/.test(new URL(location.href).searchParams.get("trial"))
  ? new URL(location.href).searchParams.get("trial")
  : "";
const storagePrefix = "wegli-deutsch-v1";
const trialLink = (id) => {
  let u = new URL(location.href);
  if (id) u.searchParams.set("trial", id);
  else u.searchParams.delete("trial");
  return esc(u.href);
};
function trialBadge() {
  return trialID
    ? '<div class="signal">تجربة محلية رقم ' +
        trialID +
        " · " +
        btn("observer", "سجلّ التجربة", "text") +
        '<a href="' +
        trialLink("") +
        '">العودة</a></div>'
    : "";
}
function trialStats(i) {
  let s;
  try {
    s = JSON.parse(localStorage.getItem(storagePrefix + "-trial-" + i));
  } catch {}
  let visits = s?.plus?.history || [],
    begin = visits[0]?.d;
  if (!begin) return [null, "لم يبدأ التدريب"];
  let offset = (d) =>
    Math.round((Date.parse(d) - Date.parse(begin)) / 86400000);
  let all = visits.filter((x) => x.first && x.scheduled && x.kind !== "اختيار"),
    right = all.filter((x) => x.ok && !x.help);
  let a = offset(day()),
    d1 = visits.some((x) => offset(x.d) === 1),
    d7 = visits.some((x) => offset(x.d) === 7);
  let follow = (d, ok) => (ok ? "عاد" : a <= d ? "لم تنتهِ المهلة" : "لم يعد");
  let byDay = (d) => {
    let r = all.filter((x) => offset(x.d) === d);
    return r.length
      ? " · تذكّر " + r.filter((x) => x.ok && !x.help).length + " من " + r.length
      : "";
  };
  let stats =
    "الغد · " +
    follow(1, d1) +
    byDay(1) +
    "، بعد أسبوع · " +
    follow(7, d7) +
    byDay(7) +
    "<br>استرجاع مستقل · " +
    (all.length ? right.length + " من " + all.length : "لم يُختبر");
  return [
    s.plus.prefs.observed,
    stats +
      transferDetails(visits.filter((t) => t.first && t.transfer)) +
      (s.plus.prefs.stop
        ? "<p>موضع التوقف · " + esc(s.plus.prefs.stop) + "</p>"
        : ""),
  ];
}
function trials() {
  if (trialID) return "";
  return (
    '<section class="card prose"><details><summary>تجربة البداية مع خمسة مبتدئين</summary><p>استخدم هذه الخانات فقط مع أشخاص وافقوا على تجربة التطبيق على جهازك. لكل رقم حفظ مستقل على هذا المتصفح. لا توجد كلمة مرور. لا تستخدم أسماء أو ملاحظات خاصة.</p><p>اطلب من كل شخص أن يبدأ بنفسه ويشرح ما فهمه. من زر «سجلّ التجربة» دوّن هل احتاج لتوجيه. أعد فتح رقمه غدًا وبعد أسبوع. تظهر العودة عند تنفيذ محاولة، وليس بمجرد فتح الصفحة.</p>' +
    [1, 2, 3, 4, 5]
      .map((i) => {
        let [observed, status] = trialStats(i);
        return (
          '<div class="stage"><a href="' +
          trialLink(i) +
          '">افتح التجربة ' +
          i +
          " " +
          I("ArrowUpRight", 16) +
          "</a><p>" +
          status +
          "</p><small>" +
          (["احتاج إلى توجيه", "بدأ وشرح المطلوب باستقلال"][observed] ||
            "لم يُسجّل تقييم البداية") +
          "</small></div>"
        );
      })
      .join("") +
    "</details></section>"
  );
}
function observe() {
  labOpen("trial");
  openBox(
    '<p>هل بدأ المشارك النشاط وشرح المطلوب من دون مساعدة؟</p><input id="stopHere" placeholder="أين توقّف؟ دون معلومات شخصية" maxlength="120">' +
      btn("observed:1", "نعم، بدأ وحده", "outline wide") +
      btn("observed:0", "احتاج توجيهًا", "outline wide") +
      "<p>تُحفظ النتيجة هنا على الجهاز فقط. العودة إلى الحساب الرئيسي تتم من رابط العودة أعلى الصفحة.</p>",
    "تجربة محلية " + trialID,
  );
}
function cityTasks() {
  let t = plus().track;
  let recommendation = [
    [6, 12, 24, 39],
    [1, 23, 25, 41],
    [5, 19, 26, 38],
  ][t];
  return (
    '<section class="card prose"><h3>مواقف أختارها لهدفي · ' +
    tracks[t] +
    "</h3><p>جرّب مشهدًا يناسب هدفك. غيّر اختيارك من الإعدادات متى شئت.</p>" +
    recommendation
      .map((i, l) =>
        stepRow(
          "story:" + i,
          talks[i].title,
          levels[l] + " · " + cities[l],
          "MessageCircle",
          plus().talk[i],
        ),
      )
      .join("") +
    "</section>"
  );
}
function politeness(j = 0, quiz = false) {
  let [g, t] = minis[j];
  labOpen("mini", { j, quiz });
  openBox(
    "<h2>" +
      t +
      "</h2>" +
      (quiz
        ? field() + main("miniGrade", "تحقّق") + msgBox()
        : '<h2 class="term">' +
          de(g) +
          "</h2>" +
          hear("m" + (j + 19)) +
          "<p>انطق الكلمة ثم أخفِها واكتبها.</p>" +
          main("miniAsk:" + j, "سأحاول")),
    "أساسيات المطار · " + (j + 1) + " من 5",
    j * 20,
  );
}
function markMini() {
  let j = active.j,
    x = $("#input3").value,
    g = minis[j][0];
  if (!x.trim() || active.locked) return;
  let ok = norm(x) === norm(g);
  activity("عبارات قصيرة", ok, "", !!active.failed, !active.failed);
  if (!ok) {
    active.failed = true;
    return msg(mistakes(x, g) + hear("m" + (19 + j)));
  }
  active.locked = true;
  $("#input3").disabled = true;
  msg(
    de(g) +
      main(
        j < 4 ? "mini:" + (j + 1) : "week",
        j < 4 ? "العبارة التالية" : "أسبوع البداية",
      ),
  );
}
