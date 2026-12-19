# GrooveNote PWA – Alpha

GrooveNote ist ein installierbarer Web-App-Prototyp für iPhone und iPad.

## Enthalten
- Mehrtaktiges 16tel-Raster mit Instrumentenspuren
- Einzelschlag-Auswahl und Aktivierung
- Individueller R/L-Handsatz
- Manuelle Handsatzkorrekturen werden gekennzeichnet und bleiben erhalten
- Dynamik: normal, Akzent, Ghostnote
- Tempo, Metronom und echte akustische Drum-Samples
- Lokales Speichern im Browser
- JSON-Import/-Export
- Druckdialog zum PDF-Speichern
- PWA-Grundgerüst mit Service Worker

## Lokal testen
`index.html` in einem aktuellen Browser öffnen. Für Installation und Offline-Funktion muss die App über HTTPS oder localhost bereitgestellt werden.

## Auf iPhone/iPad installieren
1. Die Dateien auf einen HTTPS-Webserver legen.
2. Die Adresse in Safari öffnen.
3. Teilen → „Zum Home-Bildschirm“.
4. GrooveNote über das neue Symbol starten.

## Hinweise
Dies ist eine Alpha-Version. Die Notenvorschau ist bewusst vereinfacht; sie ist noch kein vollständiger professioneller Drum-Notensatz. Die Drum-Samples stammen aus dem Pearl Master Studio Pack von enoe und stehen unter Creative Commons Attribution 3.0 (CC BY 3.0). Quelle: https://oramics.github.io/sampled/DRUMS/pearl-master-studio/ . Die Samples werden beim ersten Start der Wiedergabe aus der Quelle geladen; für den ersten Ladevorgang ist eine Internetverbindung erforderlich. Synchronisierung zwischen Geräten benötigt einen zusätzlichen Cloud-Dienst.