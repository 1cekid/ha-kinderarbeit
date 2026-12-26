# Kinderarbeit

Home-Assistant-Integration, mit der Familien Aufgaben im Haushalt an die Kinder verteilen und Tagesroutinen begleiten. Kinder haken Aufgaben auf ihrem eigenen Gerät ab, sammeln Punkte und lösen sie gegen Belohnungen ein.

> [!NOTE]
> Früher Entwicklungsstand (Phase 0). Bisher gibt es nur das Gerüst und eine Karte für den Gerätetest.

- [Architektur](docs/architektur.md)
- [Umsetzungsplan](docs/umsetzungsplan.md)

## Installation

Benötigt Home Assistant 2026.12 oder neuer.

1. Den Ordner `custom_components/kinderarbeit` in den Ordner `custom_components` deiner HA-Konfiguration kopieren.
2. Home Assistant neu starten.
3. **Einstellungen → Geräte & Dienste → Integration hinzufügen → Kinderarbeit**.

## Gerätetest

1. Browser oder App neu laden und auf einem Dashboard die Karte **Kinderarbeit Gerätetest** hinzufügen (YAML: `type: custom:kinderarbeit-device-test-card`).
2. Auf jedem Kindergerät mit dem Benutzer des Kindes öffnen und alle Knöpfe antippen.

Das Testfoto wird nach dem Hochladen sofort wieder gelöscht. Das Vorlesen braucht eine Sprachausgabe (TTS) in Home Assistant.

## Entfernen

1. Unter **Einstellungen → Geräte & Dienste → Kinderarbeit** die Integration löschen.
2. Den Ordner `custom_components/kinderarbeit` löschen und Home Assistant neu starten.
3. Karten der Integration aus den Dashboards entfernen.

## Entwicklung

```shell
uv venv --python 3.14 .venv && source .venv/bin/activate
uv pip install -r requirements_test.txt
ruff check . && ruff format --check . && mypy && pytest

cd frontend && npm ci && npm run check && npm run build
```

Die gebaute Datei `custom_components/kinderarbeit/www/kinderarbeit.js` wird mit eingecheckt.
