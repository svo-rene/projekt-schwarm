# Projekt Schwarm, Teil 2: Ausblick

Stand: Ideensammlung. Noch nichts davon ist gebaut oder entschieden.

## Wo Teil 1 aufhört

Die 2.400 Menschen der ARKADIA sind wieder an Bord. Die Kaperer waren ein alter Rettungsschwarm mit einem ungenau beschriebenen Ziel. Im Abspann empfängt KOBI ein Signal: Tief unter der Oberfläche des Planeten gibt es weitere Lebenszeichen, Menschen von anderen Schiffen, die der Schwarm über viele Jahre hierher gebracht hat. Fähren und Raumschiffe kommen dort nicht hin. Im Frachtraum steht eine Kiste mit sechs alten Erkundungsrobotern. Sie können laufen, sonst nichts.

## Die Idee

Du landest auf dem Planeten und bringst Robotern bei, sich in unbekanntem Gelände zurechtzufinden, Höhlen zu erkunden und Menschen sicher nach draußen zu führen.

In Teil 1 lernt ein **Schwarm über Generationen**. In Teil 2 lernt ein **einzelner Roboter aus seinen eigenen Versuchen**. So wiederholt sich der Stoff nicht.

| | Teil 1 | Teil 2 |
|---|---|---|
| Ort | Weltraum, freies Feld | Planet, Höhlen, Karte aus Feldern |
| Wer lernt | viele Schiffe, Auslese | wenige Roboter, Versuch und Irrtum |
| Kern | Evolution, neuronale Netze | verstärkendes Lernen, Karten, Planen |
| Gefahr | Meteoriten, Kaperer | Dunkelheit, Einsturz, leerer Akku |
| Ziel | Erz, Überleben, Fähren schützen | Menschen finden und herausführen |

## Was man lernen könnte

1. **Verstärkendes Lernen (Q-Learning):** Der Roboter merkt sich für jedes Feld, welche Richtung sich gelohnt hat. Die Werte sind als Farben und Pfeile auf dem Boden sichtbar.
2. **Erkunden oder Ausnutzen:** Ein Regler für Neugier. Zu wenig, und er findet nur den ersten Weg. Zu viel, und der Akku ist leer.
3. **Belohnung gestalten:** Punkte für jeden Schritt nach vorn? Dann läuft er vielleicht im Kreis. Das knüpft an Reward Hacking aus Teil 1 an.
4. **Karten und unsichere Sensoren:** Der Roboter sieht nur seine Umgebung und irrt sich manchmal. Mehrere Messungen ergeben zusammen ein besseres Bild.
5. **Wege suchen:** Mit fertiger Karte braucht es kein Lernen, sondern Suche (Breitensuche, A*). Wann nimmt man was?
6. **Bilder erkennen:** Mensch, Fels oder Maschine? Was ist schlimmer, ein übersehener Mensch oder ein Fehlalarm?
7. **Mensch und KI gemeinsam:** Wann soll der Roboter selbst entscheiden, wann muss er nachfragen?
8. **Zusammenarbeit:** Roboter teilen ihre Karten.

## Möglicher Ablauf

1. **Landung:** Du steuerst den ersten Roboter von Hand durch eine kleine Höhle.
2. **Erste Versuche:** Der Roboter übt denselben Weg allein und wird sichtbar besser.
3. **Neue Höhle:** Das Gelernte passt nicht mehr. Karten und Sensoren kommen dazu.
4. **Erste Rettung:** Eine Gruppe muss hinaus. Der kürzeste Weg ist nicht der sicherste.
5. **Team:** Mehrere Roboter mit verschiedenen Aufgaben (Späher, Träger, Funker).
6. **Tiefe:** Die alte Zentrale des Rettungsschwarms.

Wie in Teil 1 gilt: Niemand stirbt. Scheitert eine Rettung, warten die Menschen auf den nächsten Versuch.

## Was sich übernehmen lässt

- KOBI, Aufträge, Datenbank, Bordaufgaben, Einsatzbericht mit drei Sätzen, Handy-Ansicht
- die 3D-Technik des Mutterschiffs (`js/ship3d.js`), zum Beispiel für eine schräge Sicht auf die Höhle
- der Spielstand (`schwarm-v1` im Browser, `flag.heim` = Teil 1 geschafft), etwa für Beruf und Statistik

Weiterhin gilt: läuft im Browser, ohne Installation, ohne Anmeldung, auf Schulrechnern und Handys, unter CC BY-SA 4.0.

## Noch offen

- Eigenes Spiel mit eigener Adresse oder Fortsetzung im selben Spiel?
- Kann man Teil 2 auch ohne Teil 1 beginnen? Für den Unterricht wäre das praktisch.
- Zielgruppe und Dauer: eine Doppelstunde oder länger?
- Sicht von oben, schräg oder echtes 3D?

## Sinnvoller erster Schritt

Ein kleiner Prototyp: eine Höhle, ein Roboter, Q-Learning mit sichtbaren Werten und ein Regler für Neugier. Macht das Zuschauen schon Spaß, lohnt sich der Rest.
