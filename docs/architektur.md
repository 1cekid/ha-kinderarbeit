# Kinderarbeit – Architektur

Home-Assistant-Integration mit Karten: Aufgaben an Kinder verteilen, Tagesroutinen begleiten, Punkte vergeben und einlösen.

**Nicht enthalten:** Termine, Essensplan, Einkaufslisten.

## Grundregeln

1. Alles, was die UI kann, geht auch per Aktion. Beide nutzen denselben Code.
2. Jede Zustandsänderung löst ein Event aus.
3. Der Setup-Flow legt nur die Integration an. Alles andere passiert in der Elternkarte oder per Aktion.
4. *Wann* und *für wen* eine Aufgabe entsteht, entscheiden HA-Automationen (z. B. „morgen ist Schule“). Die Integration kennt keine Schultage.
5. Die Integration verschickt Benachrichtigungen über beliebige Notify-Dienste, aber nur an eingetragene Ziele. Trigger gibt es für alles andere.
6. Es gelten die Regeln der [HA Integration Quality Scale](https://contributors.home-assistant.io/core/quality-scale/).

## Objekte

| Objekt | Code | Inhalt |
|---|---|---|
| Kind | `child` | Name, Bild oder Symbol, Farbe, HA-Benutzer, Notify-Dienst |
| Vorlage | `template` | Schlüssel und Standardwerte einer Aufgabe |
| Aufgabe | `task` | konkrete Aufgabe für genau ein Kind oder im Pool |
| Einreichung | `submission` | Kind, dazu optional Aufgabe, Text, Foto, Punktevorschlag |
| Buchung | `ledger entry` | Kind, Punkte, Grund, Bezug, Zeitpunkt |
| Belohnung | `reward` | Name, Symbol, Preis, berechtigte Kinder, optional HA-Skript und Freigabe |
| Kauf | `purchase` | Belohnung zum damaligen Preis, auf Wunsch mehrere auf einmal (`quantity`). `pending` (wartet auf Freigabe), `open` (Eltern müssen einlösen), `done`, `refunded` |

### Felder einer Aufgabe

Vorlagen geben Standardwerte vor, beim Anlegen lässt sich jedes Feld überschreiben. Aufgaben ohne Vorlage sind möglich.

`tags` gliedern die Liste der Vorlagen, und `create_tagged_tasks` legt alle mit einem Tag auf einmal an. Es gibt sie nur an den Vorlagen, nicht an Aufgaben und nicht als eigene Liste.

| Feld | Bedeutung |
|---|---|
| `title`, `description`, `icon` | Darstellung |
| `date` | Tag der Aufgabe, Standard heute (nur beim Anlegen) |
| `mandatory` | Pflichtaufgabe |
| `points` | feste Punktzahl |
| `points_mode` | `fixed` oder `proposal` (Kind schlägt vor, `points` ist der Startwert) |
| `max_points` | optionale Obergrenze für Vorschläge |
| `penalty` | Punktabzug bei Verpassen, Standard 0 |
| `available_from` | früheste Startzeit |
| `deadline` | Frist (nicht am Schwarzen Brett) |
| `on_deadline` | `miss` (Standard) oder `submit` |
| `depends_on` | Voraussetzungen |
| `after_approval` | Voraussetzungen müssen genehmigt sein, nicht nur eingereicht |
| `photo` | Lässt sich nur mit Foto einreichen. Bei Punkteanträgen geht ein Foto immer |
| `approval` | `parent`, `automatic` oder `none` (siehe Freigabe) |
| `photo_hint` | Anweisung für das Foto |
| `pool_time` | Wie lange sie im Pool ist (nur Pool) |
| `claim_timeout` | Frist nach dem Schnappen (nur Pool) |

## Lebenszyklus einer Aufgabe

```mermaid
stateDiagram-v2
    [*] --> pool: ohne Kind
    [*] --> open: mit Kind
    pool --> open: schnappen
    open --> pool: zurückgeben oder claim_timeout
    open --> submitted: einreichen
    submitted --> approved: genehmigt
    submitted --> open: abgelehnt
    open --> missed: Frist verstrichen
    pool --> missed: pool_time vorbei
    approved --> open: zurückgenommen
```

**Gesperrt** ist kein Status, sondern wird berechnet und immer mit Grund geliefert: „erst ab 15:00“, „erst Zimmer aufräumen“ oder „Frist verstrichen“.

### Pflicht und optional

| | Pflicht | Optional |
|---|---|---|
| Kennzeichnung | deutlich hervorgehoben | normal |
| Nach Fristablauf | bleibt bis Tagesende gesperrt sichtbar | verschwindet aus der Liste |
| Punktabzug | möglich | nein |
| „Alles geschafft“ | zählt | zählt nicht |

### Abhängigkeiten

- Sie gelten nur zwischen Aufgaben desselben Kindes. Pool-Aufgaben haben keine.
- Eine Voraussetzung ist erfüllt, sobald sie eingereicht ist, mit `after_approval` erst nach der Genehmigung.
- Wird sie verpasst, bleibt die Folgeaufgabe gesperrt.
- Wird sie abgelehnt, bleiben schon erledigte Folgeaufgaben erledigt. Offene sind wieder gesperrt.
- Vorlagen verweisen auf Vorlagen. Aufgelöst wird zuerst unter den zugleich angelegten Aufgaben, dann unter den heutigen Aufgaben des Kindes. Fehlt die Voraussetzung, entfällt sie und die Aktion meldet das zurück.
- Zirkelbezüge werden beim Speichern abgelehnt.

### Fristen

- Verlangt eine Aufgabe ein Foto, ist nur `miss` erlaubt: Ohne Kind gibt es kein Foto.
- Wird nach Fristende abgelehnt, wird die Aufgabe `missed`, außer die Eltern setzen dabei eine neue Frist.
- Aufgaben ohne Frist bleiben offen, bis sie erledigt oder gelöscht sind.
- Eine gesperrte Aufgabe gilt bei Fristende immer als verpasst, egal was `on_deadline` sagt.
- Lehnt ihr eine Pflichtaufgabe erst am nächsten Tag ab, zählt sie dort nicht mehr als „heute verpasst“. Ablehnung und Abzug stehen im Tab „Zuletzt“ trotzdem am Tag der Ablehnung.
- Eine neue Frist über `update_task` holt eine verpasste Aufgabe zurück, der Abzug wird erstattet.
- Nach einem HA-Neustart werden versäumte Fristen in zeitlicher Reihenfolge nachgeholt.

### Pool

- Beim Anlegen muss `pool: true` angegeben werden. So füllt eine fehlerhafte Automation nicht versehentlich den Pool.
- Wer zuerst schnappt, bekommt die Aufgabe.
- Limit für gleichzeitig gehaltene, noch nicht eingereichte Pool-Aufgaben: einstellbar, Standard 2.
- Zurück in den Pool geht es von Hand oder nach `claim_timeout`. Wer die Zeit verstreichen ließ, kann sie nicht noch einmal nehmen.
- Es gelten nur `pool_time` und `claim_timeout`. Intern ist `claim_timeout` eine normale Frist ab dem Schnappen. Ist beim Ablauf auch `pool_time` vorbei, ist die Aufgabe weg.
- Legen Eltern eine Aufgabe mit Frist ans Brett, hängt sie dort bis zu dieser Frist, außer `pool_time` ist gesetzt.

### Erneut aus einer Vorlage

`create_task` und `create_tagged_tasks` aktualisieren mit `update_existing` (Standard) die offene Aufgabe derselben Vorlage, je Kind oder im Pool. Die ID bleibt, Versuche zählen an einem neuen Tag neu, und niemand wird benachrichtigt.

- Eingereichte und erledigte Aufgaben bleiben, eine neue kommt dazu.
- Ist eine Pool-Aufgabe geschnappt, kommt keine zweite (`skipped`: `already_claimed`).
- Eine Aufgabe von einem früheren Tag, deren Frist noch läuft, bleibt. Die Frist beendet sie.
- Was die Elternkarte anlegt, wird nie aktualisiert.

### Zeitverschiebung

`time_shift` verschiebt beim Anlegen `available_from` und `deadline` aller Aufgaben, z. B. für einen späteren Schulbeginn. Der Tag der Aufgabe bleibt. Aufgaben, deren Frist auch verschoben schon vorbei ist, überspringt `create_tagged_tasks`.

## Freigabe

| `approval` | Ablauf |
|---|---|
| `parent` | Eltern werden sofort gefragt |
| `automatic` | Eine Automation entscheidet. Eltern sehen es ohne Benachrichtigung als „Wartet auf Automation“ und können jederzeit selbst entscheiden |
| `none` | Sofort genehmigt |

Der Trigger `kinderarbeit.approval_required` feuert **nur**, wenn wirklich Eltern gebraucht werden. Eine Eltern-Benachrichtigung braucht also nur diesen einen Trigger. Eine Automation, die unsicher ist, gibt mit `escalate_submission` an die Eltern ab. Von selbst passiert das nicht.

Auch eine Genehmigung lässt sich mit `reject_submission` zurücknehmen, die Punkte werden dann storniert.

Eltern können genehmigen, mit anderer Punktzahl genehmigen oder mit Begründung ablehnen. Punkteanträge ohne Aufgabe laufen immer über die Eltern.

**Beispiel „Bus erwischt“:** `deadline: 07:30`, `on_deadline: submit`, `approval: automatic`. Um 07:30 wird automatisch eingereicht, die Automation prüft den Standort und genehmigt. Ist der Standort unklar, wartet die Einreichung in der Elternkarte.

## Benachrichtigungen

`messages.py` macht aus den Events einer Änderung Nachrichten, höchstens eine je Kind und Anlass. Ziel ist jeder Notify-Dienst oder jede Notify-Entität, für Eltern in den Einstellungen, für Kinder am Kind.

- Was ein Kind selbst ausgelöst hat, meldet es ihm nicht.
- Aufgaben für spätere Tage werden nicht gemeldet, weil die Karte sie noch nicht zeigt.
- An `notify.mobile_app_*` geht `clear_notification`, sobald eine Nachricht erledigt ist. Andere Dienste würden das als Text zeigen.

## Punkte und Shop

- Name und Symbol der Punkte legt die Familie fest (z. B. Sterne oder Münzen). Karten zeigen immer Zahl und Symbol.
- Der Punktestand ist die Summe aller Buchungen. Korrekturen sind Gegenbuchungen. Von Hand gebucht wird nur mit Grund. Alte Buchungen werden zu einem Übertrag zusammengefasst.
- Der Punktestand darf durch Abzüge und Stornos negativ werden. Die Kinderkarte zeigt das dezent an. Kaufen geht nur mit genug Punkten.
- Beim Kauf werden Berechtigung, Punktestand und Skript geprüft, dann wird gebucht. Das Skript startet sofort oder nach der Freigabe, ohne die Rechte des Kindes zu erben. Eltern legen je Belohnung die Werte für die Felder des Skripts fest; Templates darin sehen nur die Daten des Kaufs. Ohne Skript haken Eltern den Kauf ab.
- Scheitert das Skript, wird der Kauf wieder `open` und Eltern entscheiden. Es startet nicht noch einmal. Mit `refund_purchase` kann es auch selbst erstatten.

## Schnittstellen

### Aktionen

| Bereich | Aktionen |
|---|---|
| Aufgaben | `create_task`, `create_tagged_tasks`, `update_task`, `delete_task`, `assign_task` |
| Kind | `claim_task`, `release_task`, `submit_task`, `request_points`, `buy_reward` |
| Freigabe | `approve_submission`, `reject_submission`, `escalate_submission` |
| Punkte | `add_points` |
| Käufe | `approve_purchase`, `redeem_purchase`, `refund_purchase` |
| Stammdaten | `save_` und `delete_` für `child`, `template`, `reward` |
| Abfragen | `get_tasks`, `get_submissions`, `get_ledger`, `get_config` |

In Aktionen und Triggern wird das Kind über sein HA-Gerät ausgewählt. Anlegende Aktionen und Abfragen liefern Daten über `response_variable`.

### Trigger und Events

Für Automationen gibt es eigene Trigger, die im Automations-Editor auswählbar und nach Kind filterbar sind, z. B. `kinderarbeit.approval_required`. Darunter liegen gleichnamige Events:

| Event | Zusatz |
|---|---|
| `kinderarbeit_task_created` | |
| `kinderarbeit_pool_task_available` | `reason`: `new`, `released`, `timeout` |
| `kinderarbeit_task_changed` | alter und neuer Status |
| `kinderarbeit_task_deleted` | nur als Event, ohne eigenen Trigger |
| `kinderarbeit_task_unlocked` | Aufgabe ist jetzt machbar |
| `kinderarbeit_task_due_soon` | Pflichtaufgabe eines Kindes, kurz vor der Frist noch offen |
| `kinderarbeit_submission_created` | Einstieg für Automatismen |
| `kinderarbeit_approval_required` | nur wenn Eltern gebraucht werden |
| `kinderarbeit_submission_reviewed` | Ergebnis, Punkte, Begründung |
| `kinderarbeit_points_changed` | Betrag, Stand, Grund, ggf. Aufgabe |
| `kinderarbeit_reward_bought` | Belohnung, Anzahl, Preis für alle zusammen, Status |
| `kinderarbeit_purchase_changed` | alter und neuer Status, `failed` nach einem Skriptfehler |

### Entities

- **Je Kind (ein Gerät):** Punktestand, offene Aufgaben, verpasste Aufgaben, „Pflicht heute geschafft“
- **Gesamt:** wartende Freigaben, Aufgaben im Pool

Listen stehen nicht in Attributen, weil sie die Datenbank aufblähen. Dafür gibt es die Abfragen, für die Karten ein WebSocket-Abo.

## Rechte

Kinder nutzen eigene Geräte mit eigenem HA-Benutzer. Geprüft wird im Backend, nicht nur in der UI:

- Mit einem Kind verknüpfte Benutzer dürfen nur die Aktionen aus dem Bereich „Kind“, und nur für sich selbst.
- Alles andere dürfen HA-Admins und Benutzer, die in den Einstellungen als Eltern eingetragen sind. Jeder von ihnen darf auch weitere eintragen, aber niemand kann sich selbst aussperren.
- Aufrufe ohne Benutzer (Automationen) sind erlaubt.
- Startet ein Kind selbst ein Skript, läuft es mit den Rechten des Kindes.

## Fotos

- Der Browser verkleinert das Bild vor dem Hochladen. Hochgeladen wird über HAs eingebauten `file_upload`.
- Es liegt im HA-Konfigurationsordner, nicht unter `www`, und ist nur angemeldet abrufbar.
- Sehen können es Eltern und das Kind selbst. Events und Antworten enthalten nur den Pfad.
- Gelöscht wird nachts, 7 Tage nach der Entscheidung, einstellbar bis 30.
- Für die KI-Bewertung sind Fotos eine HA-Medienquelle (`photo_media` in Events und Antworten), die `ai_task` direkt lesen kann. Durchsuchen lässt sie sich nicht, weil das jeder Benutzer dürfte.
- Das Vorbild (`reference`) an Vorlage und Aufgabe ist eine beliebige HA-Medienquelle. Die Karten legen es in HAs Bildern (`image_upload`) ab.

## Oberfläche

| Teil | Für | Inhalt |
|---|---|---|
| Kinderkarte | Kinder | Tab „Aufgaben“: offen, Pool, gesperrt (mit Grund), verpasst, Punkte beantragen. Tab „Zuletzt“: Erledigtes, Strafen, Boni, Käufe der letzten sieben Tage, nach Tagen. Einstellungen der Karte: große Symbole, Stimme |
| Shop | Kinder | Öffnet sich in der Kinderkarte über den Punktestand: Belohnungen, Preis, fehlende Punkte |
| Elternkarte | Eltern | Oben wartende Freigaben, dann je Kind Stand, Fortschritt und Punkte buchen, dann „Neue Aufgabe“, zuletzt eingeklappt die Aktivität aller Kinder. Vorlagen und Shop sind eigene Ansichten in der Karte, Kinder und Einstellungen Dialoge. Schlicht, in den Farben des Dashboards |

- **Stil:** rund, bunt, verspielt. Dezente Bewegung überall, Konfetti und Sound beim Abschließen. „Bewegung reduzieren“ des Geräts wird beachtet, Sound ist abschaltbar.
- **Große Symbole** (`big_icons`) ändert nur die Anordnung der Aufgaben, Inhalt und Verhalten sind gleich. Mit einer Stimme (`tts_engine`) gibt es überall Vorlese-Knöpfe, unabhängig davon.
- **Vorlesen** läuft über die Sprachausgabe (TTS) von Home Assistant, weil die im Browser eingebaute nicht in jeder App-Umgebung verfügbar ist.

## Technik

- **Mindestversion:** Home Assistant 2026.12
- **Aussehen je Kind:** Farbe, Bild oder Symbol, Klang (`sound`) und Konfetti (`confetti`) gehören zum Kind und kommen über das WebSocket-Abo. Klänge (`sound.ts`) und Konfetti (`confetti.ts`) sind unabhängig vom Stempelkarten-Stil (`child-card-styles.ts`, Stempelgeräusch), damit spätere Themen nur den Stil ersetzen.
- **Benachrichtigungen:** Auf die Knöpfe (`KINDERARBEIT_APPROVE_…`, `KINDERARBEIT_REJECT_…`) reagiert die Integration selbst, weil nur so der Benutzer des Handys geprüft und gespeichert wird.
- **Auslöser:** Buchungen und Einreichungen merken sich, wer sie zuletzt geändert hat: Benutzer-ID, Entity-ID der Automation oder `time` bei Fristen. Aufgelöst wird das erst für die Elternkarte, Kinder bekommen es nicht.
- **Geräte:** Die Karten nutzen nur Web-Standards und hängen von keinem Betriebssystem ab.
- **Backend:** Python, Speicherung über den HA-`Store`. Die Aufgabenlogik ist von HA getrennt und dadurch einzeln testbar.
- **Frontend:** TypeScript und Lit, gebündelt in eine Datei, von der Integration ausgeliefert und registriert.
- **Sprachen:** Code Englisch, UI Deutsch und Englisch.
- **Aufbewahrung:** Abgeschlossene Aufgaben 30 Tage, einzelne Buchungen ein Jahr. Danach bleibt nur die Summe.
- **Qualität:** `quality_scale.yaml` hält den Stand jeder Regel fest. Ziel ist, alle zutreffenden Regeln bis Platin zu erfüllen. Offizielle Stufen gibt es für Custom Integrations nicht.
