# Projekt Schwarm

Ein Lernspiel über künstliche Intelligenz, das im Browser läuft (work in progress).

Du wachst in deiner Kryokapsel auf, an Bord des Kolonieschiffs ARKADIA. Alle anderen Kapseln sind leer: Kaperer haben die Menschen entführt. Du bist allein, das Schiff braucht Erz, und jeder eigene Flug ist ein Risiko. Also baust du einen Schwarm kleiner Raumschiffe, die selbstständig Meteoriten ausweichen, Erz sammeln, gegen die Kaperer kämpfen und schließlich ihre Spur finden. Am Anfang fliegst du selbst. Dann bringst du weiteren Schiffen das Fliegen bei: erst mit eigenen Regeln, dann mit einem neuronalen Netz, das aus deinen Flügen lernt, und schließlich mit Evolution und selbst beschrifteten Daten. Unterwegs begegnen dir Overfitting, Bias, Reward Hacking und Datendrift. Am Ende holst du mit deinem Schwarm die Menschen zurück an Bord.

**Spielen:** https://svo-rene.github.io/projekt-schwarm/

- läuft ohne Anmeldung und ohne Installation
- der Spielstand bleibt im Browser (localStorage), das Spiel selbst sendet nichts davon an einen Server (beim Aufruf der Seite sieht GitHub als Anbieter wie bei jeder Webseite technische Daten, zum Beispiel die IP-Adresse)
- Schrift: IBM Plex Sans, lokal eingebunden (SIL Open Font License, siehe `fonts/OFL.txt`)

## Was man dabei lernt

- **Erst tippen, dann sehen:** Vor den wichtigen Versuchen gibt man eine Vermutung ab. Danach rechnet das Spiel den Versuch live im Browser durch.
- **„Wo gibt es das in echt?“:** Zu jedem Fachbegriff gibt es echte Beispiele aus Alltag, Medizin und Technik mit Links zum Weiterlesen.
- **Laborversuche:** Wie viel Gehirn braucht ein Netz? Was passiert, wenn es nur für das Überleben Punkte gibt? Was lernt ein Netz aus einseitigen Beispielen?
- **Bordaufgaben:** Kurven anpassen, Gruppen finden (k-Means), Neues zuordnen (kNN), einen Scanner mit eigenen Etiketten trainieren, ein Netz aus eigenen Flügen lernen lassen, Gewichte von Hand einstellen.

## Ausblick

Das Ende ist offen: In Teil 2 sollen Roboter einen Planeten erkunden. Die Ideensammlung dazu steht in [docs/teil-2.md](docs/teil-2.md).

## Lizenz

Projekt Schwarm (Code, Texte und Grafiken) steht unter der Lizenz **Creative Commons Namensnennung – Weitergabe unter gleichen Bedingungen 4.0 International (CC BY-SA 4.0)**, siehe `LICENSE` und https://creativecommons.org/licenses/by-sa/4.0/deed.de.

Du darfst das Spiel nutzen, kopieren, verändern und weitergeben, auch im Unterricht, wenn du

- **Namensnennung:** angibst, von wem es stammt, zum Beispiel: „Projekt Schwarm von svo-rene (informatikinschule.de), CC BY-SA 4.0, https://github.com/svo-rene/projekt-schwarm“, und kenntlich machst, was du geändert hast,
- **Weitergabe unter gleichen Bedingungen:** veränderte Fassungen wieder unter CC BY-SA 4.0 weitergibst.

Ausgenommen ist die Schrift im Ordner `fonts/`: Sie steht unter der SIL Open Font License (`fonts/OFL.txt`).
