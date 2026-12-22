const checks = [
  {
    title: "لقاء في المكتبة",
    text: "Hallo! Ich bin Nina. Heute bin ich bis fünf in der Bibliothek. Um sechs wartet mein Bruder vor dem Kino auf mich. Wir gehen zusammen essen. Kommst du mit?",
    read: [
      "أين نينا حتى الخامسة؟~في المكتبة~أمام السينما~في المقهى",
      "من ينتظرها؟~أخوها~أبوها~أختها",
    ],
    sound:
      "Guten Tag, hier ist Ben. Ich bin heute um vier am Bahnhof. Mein Zug fährt um fünf. Ruf mich bitte an!",
    hear: [
      "من يتحدث؟~Ben~Tim~Jan",
      "متى ينطلق القطار؟~الخامسة~الرابعة~الثالثة",
    ],
    write: "عرّف بنفسك وأرسل لنينا رسالة فيها وقت ومكان لقاء جديد.",
    talk: "قدّم نفسك واسأل زميلك عن اسمه ومكان سكنه.",
    challenge: "Wo wohnst du jetzt?",
    sample:
      "Hallo Nina, ich bin Leo. Wir treffen uns um sieben im Park. Bis bald!",
  },
  {
    title: "إعلان عن دورة",
    text: "Am Dienstag beginnt der neue Deutschkurs. Wir treffen uns um neun Uhr in Raum zwölf. Bitte bringen Sie ein Heft und einen Stift mit. Bücher gibt es im Kurs. Am Donnerstag ist der Raum geschlossen.",
    read: [
      "في أي يوم تبدأ الدورة؟~الثلاثاء~الخميس~الأربعاء",
      "ماذا يوفّر الصف؟~الكتب~الأقلام~الدفاتر",
    ],
    sound:
      "Guten Morgen! Unsere Lehrerin ist heute krank. Der Kurs beginnt erst morgen um zehn. Wir lernen diesmal in der Küche und machen ein Frühstück.",
    hear: [
      "متى يبدأ الدرس الجديد؟~غدًا في العاشرة~اليوم في العاشرة~غدًا في التاسعة",
      "أين يتعلمون؟~في المطبخ~في المطعم~في المكتبة",
    ],
    write: "اكتب إلى زميلك عن يوم الدورة والساعة وما يحتاج إلى إحضاره.",
    talk: "اطلب من زميل قلمًا واسأله عن قاعة الدرس.",
    challenge: "Hast du ein Heft dabei?",
    sample:
      "Hallo Paul, am Dienstag um neun haben wir Deutsch. Bring bitte einen Stift und ein Heft mit.",
  },
  {
    title: "دعوة إلى حديقة",
    text: "Liebe Mia, am Sonntag feiern wir im Garten. Meine Mutter macht einen Kuchen. Bring bitte Saft mit. Der Bus hält direkt vor unserem Haus. Vom Bahnhof brauchst du nur zehn Minuten. Wir starten um drei. Liebe Grüße, Ali",
    read: [
      "Was soll Mia mitbringen?~Saft~Kuchen~Kaffee",
      "Wo hält der Bus?~Vor dem Haus~Hinter der Schule~Im Garten",
    ],
    sound:
      "Hallo, ich bin schon unterwegs. Es regnet. Wir feiern heute in der Wohnung im zweiten Stock. Ich bringe Blumen mit. Bis gleich!",
    hear: [
      "Wo ist die Feier jetzt?~In der Wohnung~Im Garten~Am Bahnhof",
      "Was bringt die Person mit?~Blumen~Saft~Brot",
    ],
    write:
      "اشكر عليًا على الدعوة. أكّد حضورك واذكر ما ستحضره واسأل عن رقم المنزل.",
    talk: "ادعُ شخصًا لحفلة وحدّد الزمان والمكان ثم أجب عن سؤاله.",
    challenge: "Wie komme ich zu dir?",
    sample:
      "Lieber Ali, danke für die Einladung. Ich komme gern und bringe Saft mit. Wie ist deine Hausnummer?",
  },
  {
    title: "ليلة في فندق",
    text: "Herzlich willkommen im Hotel am Park! Ihr Zimmer können Sie ab 15 Uhr nutzen. Falls Sie früher ankommen, stellen wir Ihr Gepäck kostenlos an die Rezeption. Das Frühstück kostet extra und wird bis zehn Uhr serviert. Sonntags können Sie bis elf frühstücken. Bitte geben Sie die Schlüssel bei der Abreise ab.",
    read: [
      "Was ist kostenlos?~Die Aufbewahrung des Gepäcks~Das Frühstück~Eine weitere Nacht",
      "Was ist am Sonntag anders?~Man kann länger frühstücken~Es gibt kein Frühstück~Die Anreise ist früher möglich",
    ],
    sound:
      "Guten Tag, hier spricht Herr Roth. Unser Zimmer ist für Freitag reserviert, aber unser Zug kommt erst nach Mitternacht an. Können wir den Schlüssel später holen?/Kein Problem. Die Rezeption ist die ganze Nacht besetzt. Bitte schicken Sie uns noch Ihre Buchungsnummer.",
    hear: [
      "Wann kommt Herr Roth an?~Nach Mitternacht~Am frühen Freitagmorgen~Vor zwölf Uhr mittags",
      "Was soll er noch schicken?~Die Buchungsnummer~Die Fahrkarte~Den Schlüssel",
    ],
    write:
      "احجز غرفة لشخصين واذكر وقت الوصول واسأل عن تكلفة الإفطار في نحو 30 كلمة.",
    talk: "اشرح تأخرك عن موعد الوصول واقترح حلًا.",
    challenge: "Wie können wir Sie erreichen?",
    sample:
      "Guten Tag, ich möchte für Freitag ein Zimmer für zwei Personen buchen. Wir kommen erst um 23 Uhr an. Was kostet das Frühstück für zwei Gäste?",
  },
  {
    title: "دراجة مستعملة",
    text: "Ich verkaufe mein Fahrrad, weil ich in eine kleinere Wohnung ziehe. Es ist drei Jahre alt. Die Bremsen sind neu, nur das Licht funktioniert nicht. Wer das Rad bis Donnerstag abholt, bekommt das Schloss dazu. Eine Probefahrt ist nach meiner Arbeit ab halb sechs möglich. Bitte schreiben Sie mir zuerst eine Nachricht.",
    read: [
      "Was muss repariert werden?~Das Licht~Die Bremsen~Das Schloss",
      "Wann ist eine Probefahrt möglich?~Ab 17.30 Uhr~Vor der Arbeit~Um 6 Uhr morgens",
    ],
    sound:
      "Hallo, ich interessiere mich für das Fahrrad. Leider kann ich erst am Freitag kommen. Ist das Schloss dann noch dabei?/Am Freitag brauche ich das Schloss selbst. Sie können aber schon heute Abend eine Runde fahren. Ich bin ab sieben zu Hause.",
    hear: [
      "Warum gibt es am Freitag kein Schloss dazu?~Die Person braucht es selbst~Es ist kaputt~Es kostet zu viel",
      "Wann kann man heute kommen?~Ab sieben~Vor fünf~Ab Mittag",
    ],
    write: "اسأل البائع عن السعر والعطل واقترح موعدًا للتجربة مع بديل.",
    talk: "قارن بين شراء دراجة جديدة ومستعملة واذكر اختيارك.",
    challenge: "Was machen Sie, wenn das Licht kaputt ist?",
    sample:
      "Hallo, wie viel kostet das Rad? Kann man das Licht leicht reparieren? Ich würde am Mittwoch um sechs kommen. Passt Ihnen sonst Donnerstag um sieben?",
  },
  {
    title: "زيارة عائلية",
    text: "Am Samstag besuchen uns meine Großeltern. Sie reisen mit dem Bus an und bleiben zwei Nächte. Ich möchte mit ihnen den Tierpark besuchen, aber mein Großvater kann nicht lange laufen. Deshalb habe ich eine kleine Rundfahrt gebucht. Falls es stark regnet, bleiben wir im Museum neben dem Bahnhof. Wer von euch kann uns am Montag zum Bus bringen?",
    read: [
      "Warum hat die Person eine Rundfahrt gebucht?~Der Großvater kann nicht lange laufen~Der Park ist geschlossen~Der Bus kommt zu spät",
      "Was ist für Regen geplant?~Ein Museumsbesuch~Eine zweite Rundfahrt~Eine frühere Rückreise",
    ],
    sound:
      "Der Bus aus Dresden kommt heute nicht am Bahnhof an. Wegen der Baustelle hält er am Rathaus. Die Abfahrten am Montag finden wieder am Bahnhof statt. Für Fragen wenden Sie sich bitte an unsere Mitarbeiter am Schalter zwei.",
    hear: [
      "Wo hält der Bus heute?~Am Rathaus~Am Bahnhof~Am Tierpark",
      "Ab wann gilt die alte Haltestelle wieder?~Ab Montag~Ab Samstag~Ab morgen früh",
    ],
    write:
      "أبلغ العائلة بالتغيير واتفق على مكان للقاء واعرض المساعدة يوم العودة.",
    talk: "اقترح برنامجًا لزيارة يومين وبديلًا في حالة المطر.",
    challenge: "Was machen wir, wenn jemand müde wird?",
    sample:
      "Hallo zusammen, der Bus hält heute am Rathaus. Ich warte dort am Eingang auf euch. Am Montag fahre ich euch gern zum Bahnhof. Sagt mir bitte die Uhrzeit.",
  },
  {
    title: "مشروع تبادل الكتب",
    text: "Im letzten Monat haben wir vor der Schule einen offenen Bücherschrank aufgestellt. Jeder darf ein Buch mitnehmen, auch ohne selbst eines abzugeben. Anfangs standen fast nur alte Schulbücher darin. Seit eine Nachbarin regelmäßig Kinderbücher bringt, bleiben viele Familien vor dem Schrank stehen. Leider ist bei Regen Wasser durch das Dach gekommen. Zwei Freiwillige haben es inzwischen repariert. Jetzt suchen wir jemanden, der einmal pro Woche nach dem Inhalt sieht und kaputte Bücher aussortiert. Wer mitmachen möchte, kann sich in der Bibliothek melden.",
    read: [
      "Was darf man ohne Gegenleistung?~Ein Buch mitnehmen~Das Dach ersetzen~Bücher verkaufen",
      "Welche Hilfe wird jetzt gesucht?~Regelmäßige Kontrolle der Bücher~Eine Reparatur des Dachs~Geld für den Schrank",
    ],
    sound:
      "Wir haben zunächst gedacht, dass Bücher verschwinden würden. Tatsächlich haben wir jetzt zu viele. Deshalb bitten wir die Leute, vorerst keine weiteren Romane zu bringen./Und was ist mit Büchern für Kinder?/Die sind nach wie vor gefragt. Vor allem Geschichten für Kinder, die gerade lesen lernen, fehlen uns noch.",
    hear: [
      "Was war die ursprüngliche Sorge?~Bücher könnten verschwinden~Zu viele Kinder könnten kommen~Das Dach könnte undicht sein",
      "Was wird noch gebraucht?~Geschichten für Leseanfänger~Alte Schulbücher~Romane für Erwachsene",
    ],
    write:
      "اكتب رسالة من نحو 80 كلمة تعرض فيها التطوع، وتذكر خبرتك ووقت فراغك وكيف تتعامل مع الكتب التالفة.",
    talk: "لخّص المبادرة واقترح طريقة لجذب مزيد من المشاركين واشرح فائدتها.",
    challenge:
      "Wie könnten wir Menschen erreichen, die keine Bibliothek besuchen?",
    sample:
      "Ich möchte beim Bücherschrank mithelfen, weil ich selbst gern lese. Donnerstags habe ich ab vier Zeit. In meiner früheren Schule habe ich Bücher sortiert. Beschädigte Exemplare würde ich prüfen und wenn möglich reparieren.",
  },
  {
    title: "نظام المناوبات",
    text: "Früher hing der Dienstplan in unserer Bäckerei an der Wand. Wer eine Schicht tauschen wollte, musste persönlich vorbeikommen. Seit Januar nutzen wir dafür eine App. Das spart Zeit, trotzdem sind einige Kollegen unzufrieden. Sie bekommen Nachrichten, obwohl sie frei haben, und fühlen sich verpflichtet, sofort zu antworten. In der letzten Besprechung haben wir deshalb beschlossen, dass Änderungen erst gelten, wenn beide Personen sie bestätigt haben. Außerdem bleibt ein Ausdruck in der Küche hängen. Nach zwei Monaten wollen wir gemeinsam entscheiden, ob wir die App behalten.",
    read: [
      "Was stört einige Kollegen?~Nachrichten in der Freizeit~Die Kosten der App~Die Länge der Schichten",
      "Wann gilt ein Tausch?~Nach zwei Bestätigungen~Sofort nach der Anfrage~Erst nach zwei Monaten",
    ],
    sound:
      "Könntest du am Freitag meine Frühschicht übernehmen? Mein Sohn hat einen Termin und ich muss ihn begleiten./Freitag geht leider nicht, weil ich selbst zum Arzt muss. Aber ich könnte am Samstag für dich arbeiten./Dann frage ich noch Jana. Falls sie am Freitag einspringt, nehme ich ihr dafür am Sonntag eine Schicht ab.",
    hear: [
      "Warum wird getauscht?~Wegen eines Termins des Kindes~Wegen einer Reise~Wegen eines Defekts",
      "Was steht am Ende fest?~Jana soll noch gefragt werden~Jana hat bereits zugesagt~Der Sonntag ist frei",
    ],
    write:
      "اكتب لمديرك رأيك في نظام المناوبات ومثالًا شخصيًا واقتراحًا لحماية أوقات الراحة في نحو 80 كلمة.",
    talk: "تفاوض مع زميل بشأن تبديل مناوبة واعرض بديلًا مقبولًا للطرفين.",
    challenge: "Was wäre eine faire Regel für kurzfristige Änderungen?",
    sample:
      "Der neue Dienstplan ist praktisch, weil ich Änderungen auch von zu Hause sehen kann. Trotzdem möchte ich abends nicht ständig Nachrichten lesen. Wir könnten eine feste Uhrzeit für Anfragen vereinbaren und in dringenden Fällen direkt anrufen.",
  },
  {
    title: "ورشة مهارات",
    text: "Unsere Stadt bietet im Herbst zum ersten Mal eine Werkstatt an, in der Jugendliche von älteren Menschen lernen können. Auf dem Programm stehen kleine Reparaturen, Nähen und Kochen. Im Gegenzug zeigen die Jugendlichen, wie man mit dem Smartphone Fahrkarten kauft oder Fotos bearbeitet. Die Teilnahme ist kostenlos. Für Material zahlen Erwachsene fünf Euro, Jugendliche unter achtzehn nichts. Wer selbst einen Kurs anbieten möchte, muss kein Zeugnis vorlegen. Wichtig ist nur, dass man geduldig erklärt und genug Zeit für Fragen lässt. Wegen der großen Nachfrage ist eine Anmeldung erforderlich. Für den nächsten Termin sind noch Plätze am Nachmittag frei.",
    read: [
      "Was ist das Besondere an der Werkstatt?~Beide Gruppen unterrichten einander~Nur Fachleute unterrichten~Nur Jugendliche lernen",
      "Wer zahlt Materialkosten?~Erwachsene~Alle~Niemand",
    ],
    sound:
      "Ich war anfangs ziemlich unsicher, ob ich jemandem etwas erklären kann. Dann hat mir eine Teilnehmerin gezeigt, wie man einen Knopf annäht. Später habe ich ihr geholfen, ihre Bilder auf dem Handy zu ordnen./Was würdest du beim nächsten Mal ändern?/Ich würde weniger Themen wählen. Wir hatten kaum Zeit, alles selbst auszuprobieren.",
    hear: [
      "Was lernte die Person?~Einen Knopf anzunähen~Fotos zu sortieren~Tickets zu kaufen",
      "Was wünscht sie sich?~Mehr Zeit zum Üben~Mehr Themen~Eine kleinere Gebühr",
    ],
    write:
      "اكتب تقريرًا في نحو 100 كلمة عن مهارة تعلّمتها وكيف ستنقلها لغيرك، مع اقتراح لتحسين الورشة.",
    talk: "قدّم تجربة تعلم شخصية وقارن التعلّم من شخص بالتعلّم من فيديو.",
    challenge:
      "Wie gehen Sie damit um, wenn jemand etwas nicht sofort versteht?",
    sample:
      "Als ich zum ersten Mal in der Werkstatt war, konnte ich kaum nähen. Eine Teilnehmerin hat mir jeden Schritt gezeigt. Beim nächsten Treffen möchte ich selbst einen Kurs anbieten. Ich würde nur ein Thema wählen, damit alle genug Zeit zum Üben haben.",
  },
  {
    title: "أسبوع العمل التجريبي",
    text: "Die Stadtverwaltung hat für sechs Monate eine neue Regelung erprobt. Beschäftigte konnten ihre wöchentliche Arbeitszeit auf vier Tage verteilen, ohne die Zahl der Stunden zu verringern. Die Leitung hoffte, dadurch Bewerber aus dem Umland zu gewinnen. Tatsächlich ging die Zahl der Fehltage leicht zurück. Ob dies mit dem Versuch zusammenhing, ist jedoch unklar, denn im Vergleichszeitraum hatte eine Grippewelle die Abteilungen belastet. Für Bürgerinnen und Bürger änderte sich weniger als erwartet. Da die freien Tage innerhalb der Teams abgestimmt wurden, blieben die Öffnungszeiten unverändert. In einer Abteilung mussten allerdings mehrere Anträge zweimal bearbeitet werden. Die Mitarbeiter führten das auf die fehlende Übergabe am Nachmittag zurück. Der Personalrat fordert deshalb ein kurzes gemeinsames Zeitfenster für alle. Bevor der Versuch fortgesetzt wird, sollen auch diejenigen befragt werden, die sich bewusst gegen das Modell entschieden haben. Ihre Erfahrungen fehlen bislang im Bericht. Insbesondere Eltern kleiner Kinder weisen darauf hin, dass längere einzelne Arbeitstage nicht immer mit den Betreuungszeiten vereinbar sind.",
    read: [
      "Was änderte sich im Versuch?~Die Verteilung der Stunden~Die vertragliche Wochenstundenzahl~Die Öffnungszeiten",
      "Warum ist der Vergleich der Fehltage problematisch?~Im Vergleichszeitraum gab es eine Krankheitswelle~Die Abteilungen wurden geschlossen~Es fehlen alle früheren Zahlen",
      "Welche Perspektive fehlt bisher?~Die der Beschäftigten im bisherigen Modell~Die der Projektleitung~Die der beteiligten Teams",
    ],
    sound:
      "Sie haben freiwillig an dem Versuch teilgenommen. Warum sind Sie inzwischen wieder zum alten Dienstplan zurückgekehrt?/Anfangs war der freie Mittwoch für mich ein großer Vorteil. Ich konnte mich um meine Eltern kümmern und musste an einem Tag weniger pendeln. Dafür traf ich an den langen Arbeitstagen kaum noch meine Kinder. Meine Kollegin wohnt näher am Büro und hat sich anders entschieden. Ich wünsche mir deshalb eine Wahlmöglichkeit./Wäre ein regelmäßiger Wechsel eine Lösung?/Nur wenn wir früh genug wissen, wann wir arbeiten. Ein kurzfristig geänderter Plan würde mir wenig helfen.",
    hear: [
      "Was war ein ursprünglicher Vorteil?~Mehr Zeit für die Eltern~Mehr Urlaubstage~Eine höhere Bezahlung",
      "Was ist der Person besonders wichtig?~Frühzeitige Planbarkeit~Eine Pflicht zum Wechsel~Der freie Freitag",
    ],
    write:
      "اكتب مساهمة من 150 كلمة تناقش فيها توزيع أسبوع العمل، وتذكر فائدة ومشكلة وبديلًا. ثم اكتب رسالة رسمية من 100 كلمة إلى الإدارة تطلب فيها تعديل الدوام وتبرّره.",
    talk: "اعرض أكثر من نموذج للدوام ووازن بين احتياجات الموظفين والجمهور. اختر نموذجًا وعلّل رأيك.",
    challenge:
      "Ist es fair, wenn nur manche Beschäftigte ihre Arbeitszeiten selbst wählen können?",
    sample:
      "Ein freier Tag kann Wege ersparen. Allerdings profitieren davon vor allem Menschen, die ihre Betreuung flexibel organisieren können. Ich würde daher zwei Modelle parallel anbieten und für jede Abteilung verbindliche Übergabezeiten festlegen.",
  },
  {
    title: "النقل في الأحياء",
    text: "Eine regionale Zeitung meldete, der neue Nachtbus werde kaum genutzt. Grundlage des Artikels war die durchschnittliche Zahl der Fahrgäste pro Fahrt im ersten Monat. Die Verkehrsbetriebe widersprachen der Darstellung. Auf der Strecke zum Bahnhof seien die Busse am Freitag und Samstag häufig voll, während sie in der Gegenrichtung fast leer blieben. Zudem endeten während der Testphase mehrere Veranstaltungen früher als üblich. Ein Verein, der die Interessen der Anwohner vertritt, fordert dennoch, die Linie nach Mitternacht einzustellen. Mit dem eingesparten Geld könnten tagsüber zwei zusätzliche Verbindungen zum Krankenhaus angeboten werden. Dagegen wenden Beschäftigte der Klinik ein, dass gerade sie nach dem Spätdienst auf die letzte Fahrt angewiesen seien. Der Stadtrat diskutiert nun einen Kompromiss. Unter der Woche soll ein kleiner Bus nur dann fahren, wenn mindestens eine Fahrt vorab gebucht wurde. An den Wochenenden würde sich nichts ändern. Über die Kosten der Buchungszentrale liegen bisher nur Schätzungen vor. Eine endgültige Entscheidung wurde daher auf den Herbst verschoben.",
    read: [
      "Warum kann der Durchschnitt täuschen?~Die Auslastung schwankt je nach Richtung und Tag~Es wurden nur Fahrkarten im Internet gezählt~Der Bus fährt erst im Herbst",
      "Was fordert der Verein?~Eine Verlagerung des Geldes auf Tagesfahrten~Mehr Nachtfahrten~Ein neues Krankenhaus",
      "Was ist noch ungewiss?~Der genaue Aufwand für die Buchungszentrale~Der Standort der Klinik~Das Ende des Spätdienstes",
    ],
    sound:
      "Viele Anwohner hätten lieber einen Bus auf Bestellung. Können Sie sich damit anfreunden?/Grundsätzlich schon. Bei uns in der Klinik kommt es aber vor, dass eine Übergabe länger dauert. Wer bis achtzehn Uhr verbindlich buchen muss, kann noch nicht wissen, ob er den Bus wirklich erreicht. Außerdem haben manche Kollegen kein Smartphone dabei./Wie sähe eine praktikable Lösung aus?/Eine telefonische Buchung bis kurz vor der Abfahrt wäre ein Anfang. Wir könnten an der Rezeption einen Hinweis mit der Nummer anbringen. Dann müsste niemand ein zusätzliches Programm installieren.",
    hear: [
      "Welches Problem wird hervorgehoben?~Der Dienst endet nicht immer pünktlich~Der Weg zur Rezeption ist zu lang~Niemand besitzt ein Telefon",
      "Welche Lösung wird vorgeschlagen?~Eine kurzfristige telefonische Reservierung~Eine verpflichtende App~Eine frühere letzte Fahrt",
    ],
    write:
      "اكتب رأيًا من 150 كلمة عن عدالة توزيع خدمات النقل، واقترح بديلين. ثم وجّه رسالة رسمية من 100 كلمة إلى البلدية تطلب نشر بيانات أوضح وتحدد المعلومات الناقصة.",
    talk: "قدّم عرضًا يقارن الخط الثابت بالنقل حسب الطلب. اشرح أثر كل بديل على فئتين مختلفتين.",
    challenge:
      "Soll die Stadt eine fast leere Linie finanzieren, wenn andere Stadtteile gar keinen Bus haben?",
    sample:
      "Eine wenig genutzte Fahrt kann für einzelne Gruppen unverzichtbar sein. Bevor man sie streicht, sollte man prüfen, ob ein kleineres Fahrzeug ausreicht. Gleichzeitig müssen Reservierungen auch ohne Smartphone möglich sein.",
  },
  {
    title: "المكتبة المفتوحة",
    text: "In einer Kleinstadt wird darüber gestritten, ob die öffentliche Bibliothek auch sonntags ohne Personal öffnen soll. Wer einen gültigen Ausweis besitzt, könnte die Tür selbst entriegeln und Medien an einem Automaten ausleihen. Die Befürworter verweisen auf eine Nachbargemeinde, in der seit der Einführung des Systems deutlich mehr Besuche gezählt werden. Allerdings wurde dort gleichzeitig ein neuer Lesesaal eröffnet. Welchen Anteil die längeren Öffnungszeiten am Anstieg hatten, lässt sich deshalb nicht eindeutig bestimmen. Der örtliche Jugendrat begrüßt die Idee, fordert aber, dass auch Jugendliche ohne Begleitung Zugang erhalten. Gerade diejenigen, die zu Hause keinen ruhigen Arbeitsplatz hätten, seien auf die Räume angewiesen. Das Bibliotheksteam befürchtet wiederum, dass der zusätzliche Aufwand für die Kontrolle der Geräte auf die regulären Arbeitszeiten verlagert wird. Eine Stiftung wäre bereit, die Anschaffung der Technik zu übernehmen. Für laufende Kosten käme sie nicht auf. Der Ausschuss hat deshalb vorgeschlagen, zunächst an zwei Sonntagen im Monat zu öffnen und neben den Besucherzahlen auch technische Störungen sowie die zusätzliche Arbeitszeit zu erfassen. Nach einem halben Jahr soll öffentlich über die Fortsetzung beraten werden.",
    read: [
      "Was erschwert die Auswertung des Beispiels?~Ein Lesesaal wurde gleichzeitig eröffnet~Die Gemeinde hat keine Ausweise~Die Zahl der Besuche ist unbekannt",
      "Welche Ausgaben übernimmt die Stiftung nicht?~Den laufenden Betrieb~Die Anschaffung der Geräte~Die erste technische Ausstattung",
      "Welche Bewertung ist vorgesehen?~Nutzung und zusätzlicher Aufwand werden erfasst~Allein die Zahl der Besucher entscheidet~Die Stiftung entscheidet ohne Beratung",
    ],
    sound:
      "Sie leiten eine Bibliothek, die schon länger sonntags geöffnet ist. Was würden Sie anderen Gemeinden raten?/Am Anfang haben wir den Bedarf an Unterstützung unterschätzt. Die meisten Gäste kamen zwar mit der Ausleihe zurecht. Sobald aber ein Gerät ausfiel, gab es niemanden, der erklären konnte, was zu tun war. Heute hängt am Eingang eine kurze Anleitung mit einer Telefonnummer. Zusätzlich bieten wir während der Woche Einführungen an./Konnten Sie dadurch Personal einsparen?/Das war nie unser Ziel. Wir wollten die Räume zugänglich machen. Für Beratung und Veranstaltungen brauchen wir nach wie vor qualifizierte Mitarbeiter.",
    hear: [
      "Was war anfangs schwierig?~Hilfe bei technischen Problemen~Die Auswahl neuer Bücher~Der Verkauf von Eintrittskarten",
      "Wozu dienen die Einführungen?~Sie bereiten auf die selbstständige Nutzung vor~Sie ersetzen den gesamten Beratungsdienst~Sie sollen die Besucherzahlen senken",
      "Welches Ziel nennt die Leitung?~Einen besseren Zugang zu den Räumen~Weniger Personal~Den Verzicht auf Veranstaltungen",
    ],
    write:
      "اكتب رأيًا من 150 كلمة عن فتح المكتبة من دون موظفين، وناقش خيارين وآثارهما. ثم اكتب رسالة رسمية من 100 كلمة تدعو الإدارة إلى حل مشكلة تقنية، وتشرح الموقف وتقترح موعدًا.",
    talk: "اعرض لأربع دقائق بدائل زيادة ساعات فتح المكتبة ومزاياها وعيوبها، ثم ناقش اعتراض الطرف الآخر وقدّم حلًا وسطًا.",
    challenge:
      "Wer soll die laufenden Kosten tragen, wenn die Stiftung nur die Anschaffung bezahlt?",
    sample:
      "Die längeren Öffnungszeiten könnten besonders Jugendlichen helfen. Trotzdem sollte die Stadt den zusätzlichen Aufwand realistisch einschätzen. Ein Versuch mit begrenzter Laufzeit wäre sinnvoll, sofern auch der technische Support und die Arbeitszeit des Teams erfasst werden.",
  },
];
