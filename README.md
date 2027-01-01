# Kinderarbeit

Home-Assistant-Integration, mit der Familien Aufgaben im Haushalt an die Kinder verteilen und Tagesroutinen begleiten. Kinder haken Aufgaben auf ihrem eigenen Gerät ab, sammeln Punkte und lösen sie gegen Belohnungen ein.

> [!NOTE]
> Früher Entwicklungsstand. Aufgaben, Freigaben, Fotos, Verwaltung und Shop sind fertig.

- [Architektur](docs/architektur.md)
- [Umsetzungsplan](docs/umsetzungsplan.md)

## Installation

Benötigt Home Assistant 2026.12 oder neuer.

1. Den Ordner `custom_components/kinderarbeit` in den Ordner `custom_components` deiner HA-Konfiguration kopieren.
2. Home Assistant neu starten.
3. **Einstellungen → Geräte & Dienste → Integration hinzufügen → Kinderarbeit**.

## Einrichten

Füge einem Dashboard für Eltern die Karte **Kinderarbeit für Eltern** hinzu (YAML: `type: custom:kinderarbeit-parent-card`). Damit richtest du alles ein:

- **Kinder** (Stift neben dem Namen, neue darunter): Benutzer, Name, Foto oder Symbol, Farbe, Klang, Konfetti und Benachrichtigungen. Der verknüpfte Benutzer hat danach nur noch Kinderrechte. Hier stehen auch alle Buchungen.
- **Vorlagen:** Muster für Aufgaben, die immer wieder vorkommen. Ihr Schlüssel für Automationen steht unten im Formular. Mit Tags (z. B. „Schulmorgen“, „Schwarzes Brett“) filterst du die Liste, und Automationen legen alle Vorlagen mit einem Tag auf einmal an. Ein neues Tag tippst du einfach in der Vorlage ein, ein unbenutztes verschwindet von selbst.
- **Shop:** Belohnungen, die Kinder mit ihren Punkten kaufen, siehe [Shop](#shop).
- **Einstellungen** (Zahnrad oben): was für die ganze Familie gilt, siehe unten.

Das Formular einer Aufgabe ist in Abschnitte geteilt: Pflicht, Punkte, Zeiten und Reihenfolge, Schwarzes Brett, Freigabe und Foto. Zugeklappt zeigt jeder kurz, was eingestellt ist. Die Aktionen im Automationseditor sind genauso gegliedert, in YAML bleibt alles auf einer Ebene.

Große Symbole und Vorlesen stellst du beim Platzieren der Kinderkarte ein.

Dasselbe geht über Aktionen:

```yaml
# 1. Kind anlegen. Es erscheint danach als Gerät.
action: kinderarbeit.save_child
data:
  name: Kind A
  person: person.kind_a   # optional: begrenzt diesen Benutzer auf Kinderrechte
```

```yaml
# 2. Vorlagen anlegen (je Vorlage ein Aufruf)
action: kinderarbeit.save_template
data:
  template: bus
  title: Den Bus kriegen
  tags: [Schulmorgen]
  mandatory: true
  points: 3
  deadline: "07:30"
  on_deadline: submit
  approval: automatic
```

`save_template` ersetzt die vorhandene Vorlage komplett, auch ihre Tags. `save_child` ändert mit `device_id` nur die angegebenen Felder.

Hinter dem Zahnrad der Elternkarte:

| Einstellung | Bedeutung |
|---|---|
| Name, Einzahl und Symbol der Punkte | Wie eure Währung heißt und aussieht, z. B. „Münzen“ und „Münze“. So steht und klingt es überall. Wird schon beim Einrichten abgefragt. |
| Wer gehört zu den Eltern? | Benutzer ohne Adminrechte, die alles verwalten und freigeben dürfen, auch diese Einstellungen. Admins dürfen das immer. |
| Aufgaben vom Schwarzen Brett gleichzeitig | Wie viele Pool-Aufgaben ein Kind gleichzeitig haben kann (Standard 2) |
| Fotos löschen nach | Tage nach eurer Entscheidung (Standard 7, höchstens 30) |
| Eltern benachrichtigen über | Notify-Dienste, an die jede Freigabe geht |
| Verpasste Pflichtaufgaben melden | Ob auch ihr davon erfahrt |
| Abgelaufenes vom Schwarzen Brett melden | Ob ihr erfahrt, was dort niemand erledigt hat |
| Erinnerung vor Fristende | Minuten vor jeder Frist, Standard 30, 0 schaltet sie ab. Ist am Schwarzen Brett weniger Zeit, kommt sie zur Hälfte |

**Umstieg auf 0.40:** Die Karte „Kinderarbeit Verwaltung“ gibt es nicht mehr, entferne sie aus dem Dashboard. Gruppen sind jetzt Tags: Jede Vorlage hat den Namen ihrer Gruppen als Tag bekommen. In Automationen wird aus `create_group_tasks` mit `group: schulmorgen` die Aktion `create_tagged_tasks` mit dem Namen der Gruppe, z. B. `tag: Schulmorgen`.

## Beispiele

Schulmorgen anlegen:

```yaml
triggers:
  - trigger: time
    at: "06:00:00"
conditions:
  - condition: state
    entity_id: binary_sensor.schultag
    state: "on"
actions:
  - action: kinderarbeit.create_tagged_tasks
    data:
      tag: Schulmorgen
      device_id: <Gerät des Kindes>
      time_shift: "01:00"   # optional: alle Zeiten 1 Stunde später, "-00:30" ist früher
```

Ist aus derselben Vorlage noch eine Aufgabe offen, bekommt sie die heutigen Werte, statt dass eine zweite dazukommt (in der Antwort unter `updated`). Das Kind hört davon nichts. Für morgens und abends brauchst du deshalb zwei Vorlagen. Mit `update_existing: false` kommt immer eine neue. Was ihr in der Elternkarte anlegt, wird nie aktualisiert.

Bus erwischt? Genehmigt nur, wenn das Kind weg ist. Sonst steht es in der Elternkarte als „Wartet auf Automation“, und Eltern können selbst entscheiden. Mit `escalate_submission` fragt eine Automation die Eltern aktiv, auf Wunsch mit Begründung (`reason`).

```yaml
triggers:
  - trigger: kinderarbeit.submission_created
conditions:
  - "{{ trigger.template == 'bus' }}"
  - "{{ not is_state('person.kind_a', 'home') }}"
actions:
  - action: kinderarbeit.approve_submission
    data:
      submission_id: "{{ trigger.submission_id }}"
```

## Benachrichtigungen

Die Integration verschickt sie selbst, über jeden Notify-Dienst (`notify.…`):

- **Eltern** (Einstellungen in der Elternkarte): alles, was eine Freigabe braucht, Käufe zum Einlösen, verpasste Pflichtaufgaben und Aufgaben, die am Schwarzen Brett abgelaufen sind. Die letzten beiden lassen sich abschalten.
- **Kinder** (Elternkarte, Stift neben dem Namen): neue Aufgaben, „Jetzt machbar“, Erinnerung vor Fristende, Verpasstes, Rückmeldung der Eltern, Schwarzes Brett. Jedes davon lässt sich abschalten.

Alle sind gleich aufgebaut. Der Titel ist immer „Kinderarbeit“, im Text steht, was passiert ist, worum es geht, die Punkte mit Vorzeichen und warum oder bis wann:

> Neue Aufgabe: Zimmer aufräumen · +5 Münzen · Pflicht, sonst −2 Münzen · bis 18:00
>
> Mia · Bitte freigeben: Zimmer aufräumen · +5 Münzen
>
> Genehmigt: Zimmer aufräumen · +5 Münzen · „Super!“ · Kontostand: 12 Münzen

Beim Anlegen und Zuweisen lässt sich die Nachricht einzeln abschalten: in der Elternkarte mit „Kind benachrichtigen“, in Automationen mit `notify: false` bei `create_task`, `create_tagged_tasks` und `assign_task`. Eigene Automationen sehen das an `trigger.notify`. Was auf einmal angelegt wird, meldet sich nur einmal, mit allen Titeln.

Knöpfe und das Verschwinden erledigter Nachrichten gibt es mit der Home-Assistant-App. Andere Dienste bekommen dieselben Daten (`tag`, `actions`) und können sie weiterreichen.

Wer lieber eigene Automationen nutzt, lässt die Dienste leer und beginnt mit diesen Blueprints. Beides zusammen meldet doppelt.

| Blueprint | Für | |
|---|---|---|
| **Freigabe nötig** | Eltern | [![Importieren](https://my.home-assistant.io/badges/blueprint_import.svg)](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2F1cekid%2Fha-kinderarbeit%2Fblob%2Fmain%2Fblueprints%2Fautomation%2Fkinderarbeit%2Ffreigabe.yaml) |
| **Neues am Schwarzen Brett** | alle Kinder | [![Importieren](https://my.home-assistant.io/badges/blueprint_import.svg)](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2F1cekid%2Fha-kinderarbeit%2Fblob%2Fmain%2Fblueprints%2Fautomation%2Fkinderarbeit%2Fschwarzes_brett.yaml) |
| **Rückmeldung ans Kind**: Punkte bekommen oder etwas nicht angenommen | je Kind eine Automation | [![Importieren](https://my.home-assistant.io/badges/blueprint_import.svg)](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2F1cekid%2Fha-kinderarbeit%2Fblob%2Fmain%2Fblueprints%2Fautomation%2Fkinderarbeit%2Frueckmeldung.yaml) |

Eltern können direkt in der Benachrichtigung genehmigen oder mit „Nochmal“ und einer Begründung zurückgeben. Ist die Frist schon vorbei, hat das Kind dann bis zum Ende des Tages Zeit. Es gelten die Rechte des Benutzers, der in der App angemeldet ist. Eigene Automationen erreichen dasselbe mit `reject_submission` und `extend_deadline: true`.

## Aktionen

| Bereich | Aktionen |
|---|---|
| Aufgaben | `create_task`, `create_tagged_tasks`, `update_task`, `delete_task`, `assign_task` |
| Für Kinder | `claim_task`, `release_task`, `submit_task`, `request_points` |
| Freigabe | `approve_submission`, `reject_submission`, `escalate_submission` |
| Punkte | `add_points` |
| Stammdaten | `save_child`, `delete_child`, `save_template`, `delete_template` |
| Abfragen | `get_tasks`, `get_submissions`, `get_ledger`, `get_config` |

Alle Felder sind in Home Assistant beschrieben. Zeiten wie `"18:00"` gelten für den Tag der Aufgabe.

## Trigger

| Trigger | Wann |
|---|---|
| `kinderarbeit.task_created` | Aufgabe angelegt |
| `kinderarbeit.task_changed` | neuer Status, filterbar mit `status` |
| `kinderarbeit.task_unlocked` | gesperrte Aufgabe ist machbar |
| `kinderarbeit.task_due_soon` | Pflichtaufgabe ist kurz vor der Frist noch offen |
| `kinderarbeit.pool_task_available` | Aufgabe neu oder wieder im Pool (`trigger.reason`: `new`, `released`, `timeout`) |
| `kinderarbeit.submission_created` | etwas wurde eingereicht |
| `kinderarbeit.approval_required` | Eltern müssen entscheiden |
| `kinderarbeit.submission_reviewed` | genehmigt oder abgelehnt |
| `kinderarbeit.points_changed` | Punkte gebucht (`trigger.points`, `trigger.balance`) |

Bis auf `pool_task_available` lassen sich alle mit `options: {device_id: …}` auf Kinder einschränken. In `trigger` stehen je nach Art unter anderem `child_name`, `device_id`, `title`, `template`, `task_id` und `submission_id`, bei Einreichungen auch `description`, `text` und das Foto (`photo_media` für KI-Aufgaben, `photo` als Bild für Benachrichtigungen).

## Entities

- **Je Kind:** Kontostand (in eurer Währung), offene Aufgaben, heute verpasste Pflichtaufgaben, „Pflicht geschafft“
- **Gesamt:** wartende Freigaben, Aufgaben im Pool

Alles wird lokal gespeichert und sofort aktualisiert, es gibt keine Abfragen im Hintergrund.

## Grenzen und Probleme

- **Karte fehlt nach der Installation:** Browser oder App neu laden.
- Abgeschlossene Aufgaben werden nach 30 Tagen gelöscht, einzelne Buchungen nach einem Jahr zusammengefasst.
- **„Unauthorized“:** Der Benutzer ist mit einem Kind verknüpft oder nicht als Elternteil eingetragen. Das gilt auch für Skripte, die ein Kind selbst startet.
- **Aufgabe doppelt:** Jeder Aufruf legt eine neue Aufgabe an, auch wenn es sie heute schon gibt. Löst eine Automation zweimal aus, steht sie zweimal da.

## Kinderkarte

Auf einem Dashboard die Karte **Kinderarbeit** hinzufügen (YAML: `type: custom:kinderarbeit-child-card`).

| Einstellung | Bedeutung |
|---|---|
| `device_id` | Das Kind. Auf dem Gerät des Kindes nicht nötig: Ist sein Benutzer über `person` verknüpft, sieht es sich selbst. |
| `big_icons` | Große Symbole: eine große Aufgabe, der Rest als Bilder. Ein Tipp auf ein Bild macht diese Aufgabe groß. Sonst eine Liste |
| `tts_engine` | Stimme (TTS), z. B. `tts.home_assistant_cloud`. Damit bekommen Aufgaben, Schwarzes Brett und „Zuletzt“ einen Knopf zum Vorlesen |
| `cooldown` | Wartezeit in Minuten gegen Spam. Sie gilt für jede zurückgegebene Aufgabe ab der Rückgabe und für „Ich hab noch was gemacht“ ab dem letzten Mal. Das erste Abgeben einer Aufgabe geht immer sofort, ebenso Aufgaben ohne Freigabe. Mit Frist dauert sie höchstens die halbe Restzeit. Sie gilt nur auf dieser Karte |

- **Aufgaben:** Antippen stempelt eine Aufgabe ab. Darunter hängen die Pool-Aufgaben am Schwarzen Brett, zuletzt kommen gesperrte und verpasste Aufgaben mit Begründung.
- **Zuletzt:** Was in den letzten sieben Tagen passiert ist, nach Tagen gruppiert und mit einer Summe je Tag.
- **Kreise und Sterne unter dem Namen:** Kreise sind die Pflichtaufgaben von heute, Sterne alles Freiwillige, auch „Ich hab noch was gemacht“. Gelb ist erledigt, leer noch offen, gepunktet verpasst. Ab neun steht dort eine Zahl.
- **Fotos:** Aufgaben mit „Nur mit Foto“ öffnen beim Abgeben die Kamera. Bei „Ich hab noch was gemacht“ geht ein Foto auch statt Text.
- **Info:** Beschreibungen (auch mehrzeilig und mit Markdown) stehen hinter „Info“, auch bei gesperrten Aufgaben, am Schwarzen Brett und unter „Zuletzt“. „Muss“, „Tagesziel“ und „Schwarzes Brett“ stehen ebenfalls überall dabei. Kommt eine Aufgabe mit Begründung zurück, öffnet ein gelbes „Nochmal“ den Grund.
- **Klang und Konfetti** stellen Eltern je Kind in der Elternkarte ein.

Die Karte wechselt mit dem Dashboard zwischen hellem und dunklem Design.

## Fotos

Ob eine Aufgabe ein Foto braucht, stellst du an der Vorlage oder Aufgabe ein („Nur mit Foto“). Ihr seht es bei der Freigabe, in der Benachrichtigung und später in der Aktivität.

- Fotos liegen verkleinert unter `config/kinderarbeit/photos` und damit auch in euren Backups.
- Sehen können sie nur Eltern und das Kind selbst, jeweils angemeldet.
- Zur Frist kann sich so eine Aufgabe nicht selbst einreichen. Ohne Foto gilt sie als verpasst.

## Wer gibt frei?

An jeder Vorlage und Aufgabe wählst du:

- **Eltern:** Ihr werdet gefragt.
- **Automatisierung:** Ein Skript prüft, z. B. mit einer KI oder am Standort. Ist es unsicher, schlägt es fehl oder antwortet es nicht, werdet ihr gefragt.
- **Niemand:** Punkte gibt es sofort.

Bei „Automatisierung“ gibt es **Versuche** (Standard: 2). Nach so vielen Ablehnungen geht die Aufgabe nur noch an euch.

### Freigabe durch KI

1. Importiere diesen Skript-Blueprint und lege daraus **ein** Skript an. Du brauchst eine KI-Integration mit „KI-Aufgaben“, die Bilder versteht.

   [![Importieren](https://my.home-assistant.io/badges/blueprint_import.svg)](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2F1cekid%2Fha-kinderarbeit%2Fblob%2Fmain%2Fblueprints%2Fscript%2Fkinderarbeit%2Fki_pruefung.yaml)

2. Wähle es an der Aufgabe unter „Automatisierung“ aus und schreib dort die **Anweisung** für genau diese Aufgabe, z. B. „Boden frei, Bett gemacht“. So reicht ein Skript für alle Aufgaben.

- Hilfreich ist ein **Vorbild** unter „Nur mit Foto“: ein Bild, wie es fertig aussieht, am besten vom selben Standpunkt aus. Alle Benutzer von Home Assistant können Vorbilder unter Medien sehen.
- Die **Anweisung für das Foto** sieht das Kind vor der Aufnahme, z. B. „Von der Tür aus, das ganze Zimmer“. Das Skript bekommt sie auch.
- Mit **Dem Kind zeigen** sieht auch das Kind das Vorbild: beim Abgeben und bei großen Symbolen gleich an der Aufgabe.
- Schlägt das Kind die Punkte selbst vor, genehmigt ihr. Zurückgeben kann die KI auch dann.
- Bei einer Cloud-KI geht das Foto an den Anbieter. Mit einer lokalen KI, z. B. Ollama, bleibt es im Haus.

**Umstieg von 0.19:** Der alte Blueprint „KI prüft Fotos“ war eine Automation. Schalte sie ab, sonst prüfen beide.

**Umstieg auf 0.22:** Importiere den Skript-Blueprint neu. Eigene Skripte und Vorlagen in Feldern lesen jetzt `submission.task.title` statt `title`, `submission.child.name` statt `child` usw.

### Eigene Skripte

Das Skript bekommt beim Einreichen eine Variable: `submission`. Was es nicht gibt, ist `none`. Zeiten sind Ortszeit im ISO-Format.

| `submission.…` | Inhalt |
| --- | --- |
| `id`, `created_at`, `automatic` | die Einreichung, wann, und ob sie zur Frist von selbst kam |
| `text`, `proposed_points` | was das Kind geschrieben und vorgeschlagen hat |
| `points` | was eine Freigabe bringt |
| `photo_media`, `photo` | Foto als Medienquelle (für KI) und als Adresse (für Benachrichtigungen) |
| `attempt`, `attempts_left` | der wievielte Versuch, und wie viele danach noch bleiben |
| `previous` | frühere Versuche: `id`, `created_at`, `text`, `photo_media`, `proposed_points`, `status`, `reason`, `reviewed_at` |
| `task.…` | `id`, `template`, `title`, `description`, `icon`, `kind`, `mandatory`, `info`, `from_pool`, `points`, `points_mode`, `max_points`, `penalty`, `needs_photo`, `photo_hint` (Anweisung für das Foto), `reference` (Vorbild), `day`, `created_at`, `available_from`, `deadline`, `claimed_at`, `depends_on` (Titel), `max_rejections` |
| `child.…` | `name`, `device_id`, `person` (Entität), `color`, `icon`, `notify`, `balance`, `today` (z. B. `today.mandatory.open`; außerdem `optional`, `done`, `missed`) |
| `currency.…` | `name`, `singular`, `icon` |

Dazu kommen die **Felder** des Skripts, die du an der Aufgabe ausfüllst. In Texten gehen auch Vorlagen wie `{{ submission.child.name }}`. Ein anderes Skript bekommt alles mit `submission: "{{ submission }}"`.

Es antwortet mit `result` (`approved`, `rejected` oder `unsure`) und auf Wunsch `reason`. Bei `unsure` seht nur ihr die Begründung: in der Elternkarte und in der Benachrichtigung. Es darf auch lange warten. Nach einem Neustart von Home Assistant beginnt es von vorn.

Dieses Skript wartet auf den Standort, wenn an der Aufgabe eine Zone steht. Sonst fragt es die KI:

```yaml
script:
  aufgabe_pruefen:
    alias: Aufgabe prüfen
    mode: parallel # sonst geht eine zweite Einreichung direkt an euch
    fields:
      zone:
        name: Muss hier sein
        selector:
          entity:
            domain: zone
      anweisung:
        name: Anweisung für die KI
        selector:
          text:
    sequence:
      - variables:
          antwort:
            result: unsure
      - if: "{{ zone is defined }}"
        then:
          - wait_template: "{{ submission.child.person in state_attr(zone, 'persons') }}"
            timeout: "00:30:00"
          - variables:
              antwort:
                result: "{{ 'approved' if wait.completed else 'rejected' }}"
                reason: "{{ '' if wait.completed else 'Du warst nicht da.' }}"
        else:
          - action: script.ki_pruefung
            data:
              submission: "{{ submission }}"
              anweisung: "{{ anweisung | default('') }}"
            response_variable: antwort
      - stop: Fertig
        response_variable: antwort
```

Ohne Skript entscheidet eine eigene Automation: Auslöser „Etwas wurde eingereicht“, dann `approve_submission`, `reject_submission` oder `escalate_submission`. Alle drei nehmen `reason` an.

## Schwarzes Brett

Hier gelten eigene Zeiten. Start, Frist und Reihenfolge aus einer Vorlage zählen nicht.

- **Minuten am Brett** (`pool_time`): Danach verschwindet die Aufgabe.
- **Minuten nach dem Schnappen** (`claim_timeout`): So lange hat das Kind. Danach hängt sie wieder am Brett, solange sie dort noch Zeit hat. Wer sie hatte, kann sie nicht noch einmal nehmen, aber ihr könnt sie zuweisen.

Abzug gibt es dafür nie.

In den letzten 10 Minuten läuft auf der Kinderkarte ein Countdown, am Brett und bei jeder Aufgabe mit Frist.

## Umstieg auf 0.24

- `on_deadline: approve` gibt es nicht mehr. Nimm `submit` zusammen mit `approval: none`. Gespeichertes ist schon umgestellt.
- Mit `pool: true` sind `available_from` und `deadline` nicht mehr erlaubt.
- Automationen, die eine Vorlage anlegen, aktualisieren jetzt offene Aufgaben (siehe [Beispiele](#beispiele)).
- Importiere den KI-Blueprint neu, wenn die KI die Anweisung für das Foto kennen soll.

## Tagesziel

Eine Erinnerung für den ganzen Tag, z. B. „Nett zueinander sein“ (Feld `info`). Tagesziele stehen auf der Kinderkarte über den Aufgaben und lassen sich nicht abhaken. Zur Frist gehen sie in die Freigabe oder gelten als verpasst, je nachdem, was ihr wählt. Am Schwarzen Brett und mit Foto geht das nicht.

## Shop

Belohnungen legst du in der Elternkarte unter **Shop** an: Name, Preis, für wen, auf Wunsch mit Skript und Freigabe. Sobald es eine gibt, öffnet das Kind den Shop mit einem Tipp auf seinen Punktestand.

- **Mit Skript:** Es startet beim Kauf, bei „Erfordert Freigabe“ erst nach eurem Ja. Schlägt es fehl, landet der Kauf in der Elternkarte.
- **Ohne Skript:** Der Kauf steht oben in der Elternkarte, bis ihr ihn als eingelöst abhakt.
- **Mehrere auf einmal:** Mit „Höchstens auf einmal“ wählt das Kind beim Kauf die Anzahl. Es bleibt ein Kauf, und das Skript startet nur einmal. Es muss `quantity` also nutzen, sonst bekommt das Kind nur eine Einheit.
- **Erstatten** geht jederzeit, auch später über die Aktivität.

Das Skript bekommt immer `child` (Name), `device_id`, `reward` (Name), `reward_id`, `quantity` (Anzahl), `price` (für alle zusammen) und `purchase_id`.

Hat das Skript eigene **Felder**, füllst du sie bei der Belohnung aus. So reicht ein Skript für „30 Minuten Tablet“ und „60 Minuten Tablet“. In Texten kannst du die Werte des Kaufs einsetzen, z. B. `Viel Spaß, {{ child }}!`. Heißt ein Feld wie einer dieser Werte, gilt dein Eintrag.

```yaml
script:
  tablet_freischalten:
    mode: queued # sonst geht ein zweiter Kauf verloren, solange es läuft
    fields:
      minuten:
        name: Minuten
        required: true
        default: 30
        selector:
          number:
            min: 5
            max: 120
    sequence:
      - action: switch.turn_on
        target:
          entity_id: switch.tablet
      - delay:
          minutes: "{{ minuten * (quantity | default(1)) }}"
      - action: switch.turn_off
        target:
          entity_id: switch.tablet
```

Klappt etwas nicht, kann das Skript die Punkte selbst zurückgeben: `kinderarbeit.refund_purchase` mit `purchase_id`.

Für Automationen gibt es die Auslöser „Etwas wurde gekauft“ und „Kauf geändert“.

## Elternkarte

Die Karte **Kinderarbeit für Eltern** (YAML: `type: custom:kinderarbeit-parent-card`) sehen nur Admins und eingetragene Eltern.

- **Oben:** Was auf eine Entscheidung wartet. Punkte lassen sich vor dem Genehmigen ändern, beim Ablehnen wählst du „Nochmal machen“ oder „Endgültig ablehnen“. Auch ein abgelehntes „Ich hab noch was gemacht“ kommt als Aufgabe zum Kind zurück.
- **Kinder:** Fortschritt und Punktestand, Punkte mit Grund buchen. Antippen zeigt die Aufgaben zum Abhaken, Weitergeben oder Löschen.
- **Neue Aufgabe:** für ein oder mehrere Kinder oder das Schwarze Brett. Eine Vorlage füllt nur das Formular aus, alles lässt sich noch ändern.
- **Vorlagen** und **Shop:** öffnen sich in der Karte. Aus einer Vorlage kannst du dort auch gleich eine Aufgabe anlegen.
- **Aktivität** (eingeklappt): Die letzten sieben Tage aller Kinder, mit Auslöser (Benutzer, Automation oder Zeitablauf). Was zurück ans Kind ging, ist gelb, endgültig Abgelehntes rot. Genehmigungen lassen sich hier zurücknehmen.

Was keine gewöhnliche Aufgabe ist, trägt eine Marke: **Pflicht**, **Brett** (vom Schwarzen Brett) oder **Extra** (vom Kind über „Ich hab noch was gemacht“ eingereicht).

## Entfernen

1. Unter **Einstellungen → Geräte & Dienste → Kinderarbeit** die Integration löschen. Dabei werden auch alle Kinder, Aufgaben und Punkte gelöscht.
2. Den Ordner `custom_components/kinderarbeit` löschen und Home Assistant neu starten.
3. Karten der Integration aus den Dashboards entfernen.

## Entwicklung

```shell
uv venv --python 3.14 .venv && source .venv/bin/activate
uv pip install -r requirements_test.txt
ruff check . && ruff format --check . && mypy && pytest -n 4

cd frontend && npm ci && npm run check && npm run build
```

Die gebaute Datei `custom_components/kinderarbeit/www/kinderarbeit.js` wird mit eingecheckt.
