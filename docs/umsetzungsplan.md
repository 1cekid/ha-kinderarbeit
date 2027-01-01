# Kinderarbeit – Umsetzungsplan

Jede Phase endet mit etwas Benutzbarem. Grundlage ist die [Architektur](architektur.md).

## Phase 0 – Gerüst und Risiken

- Integration, Frontend-Build, Tests und CI
- Wegwerf-Test in der Companion-App auf den echten Geräten: Foto aufnehmen, Sound und Vorlesen abspielen

**Fertig, wenn** die Integration in HA startet und klar ist, was die App kann.

## Phase 1 – Kern ohne UI (fertig)

- Kinder, Vorlagen, Gruppen, Aufgaben, Einreichungen, Punktebuch
- Statuslogik mit Fristen, Abhängigkeiten, Pool und Freigabe
- Aktionen, Trigger, Events, Entities, Rechteprüfung, Diagnose

**Fertig, wenn** „Schulmorgen“ und „Bus erwischt“ komplett per Automation laufen, auch über einen HA-Neustart hinweg.

## Phase 2 – Kinderkarte und Freigabe

- [x] Gerätetest-Karte aus Phase 0 entfernen
- [x] Kinderkarte mit Pool, Sperrgründen, Vorlesen, Animation, Konfetti und Sound
- [x] Elternkarte: Freigaben, Schnellaktionen je Kind, Aktivität
- [x] Blueprints: neue oder zurückgegebene Pool-Aufgabe, Freigabe nötig, Rückmeldung ans Kind

**Fertig, wenn** die Familie es im Alltag testen kann.

## Phase 3 – Verwaltungskarte

- [x] Kinder, Vorlagen und Gruppen verwalten
- [x] Punktebuch ansehen
- Seit 0.40 Teil der Elternkarte. Gruppen sind durch Tags ersetzt, die Einstellungen der Integration stehen hinter dem Zahnrad

**Fertig, wenn** niemand mehr YAML für Stammdaten braucht.

## Phase 4 – Shop

- [x] Belohnungen je Kind, Kauf mit Skript oder Abhaken durch Eltern, Freigabe, Erstattung

**Fertig, wenn** ein Kauf ein HA-Skript auslöst.

## Phase 5 – Erweiterte Einreichungen

- [x] Fotopflicht je Aufgabe, Hochladen und Speichern
- [x] Oberfläche für Text, Punktevorschlag, Mehrfach-Einreichung und Punkteantrag
- [x] Oberfläche für Fotos
- [x] Löschfrist für Fotos

**Fertig, wenn** Hausaufgaben, Zimmerfoto und Klassenarbeit durchgespielt sind.

## Phase 6 – Ansicht für Nichtleser

- [x] Ansicht `simple` und Vorlesen
- Verbesserungen aus dem Alltag

**Fertig, wenn** ein Kind ohne Lesekenntnisse seine Aufgaben allein abhaken kann.

## Später

- [x] KI-Bewertung von Fotos (Blueprint mit `ai_task`)
- Benachrichtigungen aufräumen: je Aufgabe nur die neueste sichtbar, statt der ganzen Historie
  - `tag` nach Aufgabe statt nach Einreichung: Ein neuer Versuch hat heute einen neuen `tag`, „verpasst“ auch
  - Rückmeldungen ans Kind („genehmigt“, „abgelehnt“) bleiben heute neben der Nachricht zur Aufgabe stehen
  - Sammelnachrichten hängen heute nur an der ersten Aufgabe
  - Nach einem Neustart verschwinden bisher nur offene Freigaben und Käufe von selbst
- Blueprints entfernen, dafür ausführlichere Doku mit Beispielen für Skripte und Automationen zum Kopieren
  - Erst die Beispiele, dann entfernen: KI-Prüfung (Skript), Freigabe, Rückmeldung und Schwarzes Brett (Automationen)
- Zeitplan direkt an der Vorlage, ohne Automation: Wochentage und für wen, z. B. „Mo–Fr für Kind A“. Deckt auch die einfache Wochenzuweisung ab
- Hilfe holen: Kind ruft bei einer Aufgabe die Eltern
- Themen je Kind (z. B. Weltraum statt Stempelkarte)
- Kinder passen ihre Karte selbst an (Klang, Konfetti, Farbe, Bild)
- „Ich hab noch was gemacht“ ablösen, damit Extras nicht ohne Absprache entstehen und Pflichtaufgaben liegen bleiben
  - **Melden:** nur noch Kategorien, die Eltern anlegen, z. B. „Gute Note“. Keine freie Eingabe von Tätigkeiten
  - **Beantragen:** Das Kind schlägt eine Extra-Aufgabe vor, **bevor** es anfängt. Eltern genehmigen oder lehnen ab und legen dabei Punkte, Frist usw. fest. Daraus wird eine gewöhnliche Aufgabe mit normaler Freigabe am Ende
  - Offen: Dürfen Kinder beantragen, solange Pflichtaufgaben offen sind? Feste Punkte je Kategorie oder je Meldung entscheiden? Wie beantragt ein Kind, das noch nicht schreibt (Bilder, Foto, Spracheingabe)? Wie viele Anträge gleichzeitig?
- Veröffentlichung
