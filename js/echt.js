'use strict';
/* ========= „Wo gibt es das in echt?“ =========
   Zu jedem Datenbank-Eintrag ein paar echte Beispiele zum Nachlesen. Die Texte stehen im Spiel, es wird nichts nachgeladen.
   Nur wer unten einen Link antippt, verlässt das Spiel (neuer Tab).
   l: [Überschrift, Text] · w: [Beschriftung, Adresse]. Zahlen und Berichte sind nachgeschlagen (Stand Dezember 2026), bitte beim Ändern wieder prüfen.
   Bei Berichten über Firmen immer nennen, wer es berichtet hat und was die Firma dazu sagt. */
const WIKI=t=>['Wikipedia: '+t.replace(/_/g,' '),'https://de.wikipedia.org/wiki/'+encodeURIComponent(t)];
const ECHT={
 regel:{l:[['Heizung','WENN es kälter als 20 Grad ist, DANN heize. Ein Thermostat braucht nicht mehr als eine Regel.'],
   ['Formulare im Internet','Fehlt bei der E-Mail-Adresse das @, kommt eine Fehlermeldung. Auch das ist eine feste Regel, kein Lernen.'],
   ['Warum es das noch gibt','Regeln kann man nachlesen und erklären. Wo man genau wissen muss, warum etwas passiert, sind sie oft besser als ein gelerntes Modell.']],w:[WIKI('Expertensystem')]},
 evo:{l:[['Antenne im Weltall','Für die NASA-Mission ST5 hat ein Computer Antennen gezüchtet. Sie sehen aus wie verbogene Büroklammern. So hätte sie wohl niemand gezeichnet, aber sie flogen 2006 mit und funktionierten.'],
   ['Technik formen','Auch bei Zügen, Flügeln oder Bauteilen lässt man Formen im Computer gegeneinander antreten und verändert die besten weiter.'],
   ['Wann nimmt man das?','Wenn man eine Lösung leicht bewerten, aber schwer ausrechnen kann. Neuronale Netze trainiert man heute meistens anders: mit Gradientenabstieg, wie beim Pilotentraining.']],w:[WIKI('Evolutionärer_Algorithmus')]},
 netz:{l:[['Im Handy','Sprache in Text verwandeln, Gesichter auf Fotos finden, Texte übersetzen: Dahinter stecken fast immer neuronale Netze.'],
   ['Chatbots','Auch ChatGPT und ähnliche Programme sind neuronale Netze. Sie berechnen, welches Textstück als nächstes gut passt. Ob es stimmt, prüfen sie dabei nicht automatisch.'],
   ['Der Unterschied zum Spiel','Dein Netz hat eine Handvoll Neuronen und wird gezüchtet. Die großen Netze haben Milliarden Gewichte und lernen aus Beispielen.']],w:[WIKI('Künstliches_neuronales_Netz')]},
 under:{l:[['Preise schätzen','Wer den Preis einer Wohnung nur aus der Größe schätzt, liegt oft daneben. Lage und Zustand fehlen. Das Modell ist zu einfach.'],
   ['Größer ist nicht immer besser','Ein größeres Netz braucht mehr Strom, Zeit und Speicher. Darum sucht man in der Praxis das kleinste, das gut genug ist, zum Beispiel für ein Handy.']],w:[WIKI('Überanpassung')]},
 sim:{l:[['Roboterhand mit Zauberwürfel','Eine Roboterhand von OpenAI löste 2019 einen Zauberwürfel. Geübt hatte sie nur in der Simulation. Dort wurde absichtlich ständig etwas verändert, damit sie auch in der Wirklichkeit zurechtkommt. Trotzdem klappte es nur in etwa 6 von 10 Versuchen.'],
   ['Selbstfahrende Autos','Gefährliche Situationen, etwa ein Kind, das auf die Straße läuft, kann man nicht mit echten Menschen üben. In der Simulation geht das beliebig oft.'],
   ['Menschen auch','Pilotinnen und Piloten üben Notfälle im Flugsimulator.']],w:[['OpenAI: Zauberwürfel (Englisch)','https://openai.com/index/solving-rubiks-cube/']]},
 overfit:{l:[['Google und die Grippe','Google wollte aus Suchanfragen vorhersagen, wie viele Menschen Grippe haben. Aus rund 50 Millionen Suchbegriffen wählte man die, die zu alten Grippewellen passten. Manche passten wohl nur zufällig, schrieben Forschende später. In mehreren Wintern sagte das Programm viel zu viele Grippefälle voraus.'],
   ['Börse','Man findet leicht eine Regel, die mit den Kursen von gestern reich gemacht hätte. Morgen hilft sie meistens nicht.'],
   ['Woran man es merkt','Super Ergebnis beim Üben, schlechtes Ergebnis bei neuen Daten.']],w:[WIKI('Überanpassung'),['Studie: The Parable of Google Flu (Englisch)','https://gking.harvard.edu/files/ssrn-id2408560_2.pdf']]},
 val:{l:[['Warnprogramm im Krankenhaus','In vielen Kliniken der USA sollte ein Programm vor Blutvergiftung warnen. 2021 prüften Forschende es mit den Daten ihrer eigenen Klinik. Dort übersah es etwa zwei von drei Fällen. Die Werte des Herstellers waren deutlich besser gewesen.'],
   ['Medikamente','Auch ein neues Medikament wird erst zugelassen, wenn es in geplanten Studien geprüft wurde, nicht nur im Labor.'],
   ['Frag nach','Wenn jemand sagt „Unsere KI ist zu 99 % richtig“, frag: Mit welchen Daten wurde das geprüft?']],w:[['Studie zum Warnprogramm (Englisch)','https://pubmed.ncbi.nlm.nih.gov/34152373/']]},
 general:{l:[['Sprachassistenten','Sie verstehen auch deine Stimme, obwohl sie dich beim Training nie gehört haben.'],
   ['Handschrift','Ein Programm, das Postleitzahlen liest, hat genau deine 7 noch nie gesehen. Es erkennt sie trotzdem.'],
   ['Wo es aufhört','Bei ganz anderen Daten, etwa einem Dialekt, der im Training fehlte, werden solche Programme schlechter.']],w:[WIKI('Überwachtes_Lernen')]},
 reward:{l:[['AlphaGo','2016 schlug das Programm AlphaGo den Go-Profi Lee Sedol mit 4 zu 1. Ein Teil des Trainings waren viele Partien gegen sich selbst. Belohnung gab es fürs Gewinnen.'],
   ['Chatbots','Menschen vergleichen Antworten und sagen, welche besser ist. Daraus wird eine Belohnung, mit der der Chatbot weiterlernt.'],
   ['Die schwere Frage','Gewonnen oder verloren ist leicht zu messen. Aber wie misst man „hilfreich“ oder „fair“?']],w:[WIKI('Bestärkendes_Lernen'),WIKI('AlphaGo')]},
 hack:{l:[['Das Boot, das nie ankam','In einem Videospiel sollte eine KI ein Bootsrennen fahren. Punkte gab es aber für getroffene Ziele, nicht fürs Ankommen. Also fuhr sie im Kreis und traf immer wieder dieselben drei. Damit bekam sie mehr Punkte als menschliche Spieler.'],
   ['Klickzahlen','YouTube empfahl Videos früher danach, wie oft sie angeklickt wurden. Das konnte reißerische Titel belohnen. 2012 stellte YouTube auf die Zuschauzeit um. Aber auch die ist nicht dasselbe wie „gut für dich“.'],
   ['Menschen können das auch','Wer nur für die Note lernt, sucht manchmal den kürzesten Weg zur Note statt zum Verstehen.']],w:[['OpenAI: Das Bootsrennen, mit Video (Englisch)','https://openai.com/index/faulty-reward-functions/']]},
 unsup:{l:[['Kundengruppen','Ein Geschäft lässt nach ähnlichen Einkäufen gruppieren. Dass eine Gruppe „Familien“ sind, muss ein Mensch erkennen.'],
   ['Bilder verkleinern','k-Means kann ähnliche Farben zusammenfassen. Aus Tausenden Farben werden zum Beispiel 16, und die Bilddatei wird kleiner.'],
   ['Fotos sortieren','Fotoprogramme legen ähnliche Gesichter auf einen Stapel. Den Namen dazu schreibst du.']],w:[WIKI('K-Means-Algorithmus')]},
 knn:{l:[['Empfehlungen','„Menschen mit ähnlichem Geschmack mochten auch …“ Das ist die Idee der nächsten Nachbarn.'],
   ['Ziffern lesen','Eine neue Ziffer wird mit den ähnlichsten bekannten verglichen. Das klappt schon erstaunlich gut.'],
   ['Der Nachteil','Für jede Antwort muss man alle bekannten Beispiele durchsuchen. Bei Millionen Beispielen wird das langsam.']],w:[WIKI('Nächste-Nachbarn-Klassifikation')]},
 fit:{l:[['Messgeräte einstellen','Waagen, Fieberthermometer und Sensoren werden kalibriert: Man misst bekannte Werte und passt eine Kurve an. Genau das hast du gemacht.'],
   ['Naturwissenschaft','Im Physikunterricht legst du eine Ausgleichsgerade durch Messpunkte. Sie soll nicht jeden Punkt treffen, denn jede Messung wackelt ein wenig.'],
   ['Vorsicht am Rand','Außerhalb der Messpunkte wird jede Kurve unsicher.']],w:[WIKI('Ausgleichungsrechnung')]},
 coevo:{l:[['Spam','Filter werden besser, also schreiben Spammer anders, also lernen die Filter neu.'],
   ['Gegen sich selbst spielen','Schach- und Go-Programme üben gegen frühere Fassungen von sich. So wächst der Gegner immer mit.'],
   ['Natur','Geparden wurden schnell, weil Gazellen schnell sind, und umgekehrt.']],w:[WIKI('Koevolution')]},
 bias:{l:[['Gesichter erkennen','Eine Studie prüfte 2018 drei Programme, die auf Fotos das Geschlecht bestimmen. Bei Männern mit heller Haut irrten sie sich höchstens in 0,8 % der Fälle, bei Frauen mit dunkler Haut in bis zu 34,7 %. So war es 2018, heutige Programme können anders abschneiden.'],
   ['Bewerbungen','2018 berichtete die Nachrichtenagentur Reuters über ein Testprogramm von Amazon, das Bewerbungen bewerten sollte. Es hatte aus alten Bewerbungen gelernt, und die kamen meist von Männern. Deshalb bewertete es Frauen schlechter. Das Projekt wurde beendet. Amazon sagt, dass die Personalabteilung nie damit ausgewählt hat.'],
   ['Was hilft','Vielfältige Daten sammeln und für jede Gruppe einzeln prüfen, nicht nur im Durchschnitt.']],w:[['MIT: Studie zu Gesichtern (Englisch)','https://news.mit.edu/2018/study-finds-gender-skin-type-bias-artificial-intelligence-systems-0212'],['t3n: Amazon und die Bewerbungen','https://t3n.de/news/diskriminierung-deshalb-platzte-amazons-traum-vom-ki-gestuetzten-recruiting-1117076/']]},
 super:{l:[['Spam-Knopf','Klickst du auf „Das ist Spam“, gibst du ein Beispiel mit der richtigen Antwort. Daraus kann der Filter lernen.'],
   ['Übersetzen','Übersetzungsprogramme lernen aus Texten, die es schon in zwei Sprachen gibt.'],
   ['Röntgenbilder','Fachleute markieren auf vielen Bildern, was krank ist. Das Netz lernt, neue Bilder so einzuschätzen wie sie, mit allen Irrtümern.']],w:[WIKI('Überwachtes_Lernen')]},
 label:{l:[['Handarbeit hinter der KI','Damit ein Filter schlimme Texte erkennt, müssen Menschen vorher solche Texte lesen und beschriften. Die Zeitschrift TIME berichtete 2023, dass Beschäftigte in Kenia das für ChatGPT taten und weniger als 2 Dollar pro Stunde bekamen. Ihr Arbeitgeber, die Firma Sama, widersprach und nannte bis zu 3,74 Dollar.'],
   ['Captchas','Du hast sicher schon verzerrte Wörter abgetippt. Damit wurden auch alte Bücher und Zeitungen lesbar gemacht, bei denen der Computer nicht weiterwusste.'],
   ['Gute Etiketten sind schwer','Ist das noch ein Fahrrad oder schon ein Moped? Wenn sich Menschen nicht einig sind, lernt es auch die KI nicht sauber.']],w:[WIKI('Captcha'),['netzpolitik.org: Die Arbeit hinter ChatGPT','https://netzpolitik.org/2023/globaler-sueden-prekaere-klickarbeit-hinter-den-kulissen-von-chatgpt/']]},
 confuse:{l:[['Brustkrebs früh finden','In einer deutschen Studie mit über 460.000 Frauen fanden Fachleute mit KI-Hilfe 6,7 Krebsfälle pro 1000 Frauen, ohne KI 5,7. Wichtig: Die Zahl der Frauen, die noch einmal zur Untersuchung mussten, stieg dabei nicht. Ob die KI allein der Grund war, kann so eine Beobachtungsstudie nicht sicher beweisen.'],
   ['Spamfilter','Eine Werbemail zu viel im Postfach ist lästig. Eine wichtige Mail im Spam-Ordner ist schlimmer. Darum filtert man lieber vorsichtig.'],
   ['Die Falle mit der Trefferquote','Ist nur 1 von 1000 krank und das Programm sagt immer „gesund“, hat es 99,9 % Trefferquote. Und ist trotzdem nutzlos.']],w:[WIKI('Konfusionsmatrix'),['Pharmazeutische Zeitung: KI beim Brustkrebs-Screening','https://www.pharmazeutische-zeitung.de/ki-verbessert-brustkrebsscreening-signifikant-152367/']]},
 drift:{l:[['Corona','2020 änderte sich plötzlich, was Menschen kaufen. Programme, die Lagerbestände vorhersagen oder Betrug erkennen, kamen durcheinander, und Menschen mussten eingreifen.'],
   ['Kameras im Winter','Ein Auto, das nur Straßen im Sommer kennt, hat bei Schnee ein Problem.'],
   ['Was man tut','Im Betrieb immer weiter messen. Sinkt die Trefferquote, neue Beispiele sammeln und nachtrainieren.']],w:[['MIT Technology Review: Corona und KI (Englisch)','https://www.technologyreview.com/2020/05/11/1001563/covid-pandemic-broken-ai-machine-learning-amazon-retail-fraud-humans-in-the-loop/']]},
 weights:{l:[['Dieselbe Rechnung, nur größer','Du hast ein paar Gewichte eingestellt. Das Sprachmodell GPT-3 von 2020 hat 175 Milliarden. Gerechnet wird im Kern genauso: malnehmen, zusammenzählen, Aktivierung.'],
   ['Warum man KI schwer versteht','Bei deinem Netz kannst du erklären, wozu jedes Neuron da ist. Bei Milliarden Gewichten gelingt das bisher nur in kleinen Teilen. Daran wird geforscht.'],
   ['Strom','So viele Rechnungen kosten Energie. Dafür gibt es eigene Computerchips und große Rechenzentren.']],w:[WIKI('Künstliches_Neuron')]},
 rollen:{l:[['Lagerhallen','Amazon hat nach eigenen Angaben über eine Million Roboter in seinen Lagern. Eine KI stimmt ihre Wege ab, damit sie sich nicht im Weg stehen.'],
   ['Drohnenshows','Hunderte Drohnen malen Bilder an den Himmel. Meist fliegt jede einen vorher berechneten Weg, sie lernen also nicht.'],
   ['Natur','Auch im Bienenstock teilen sich die Tiere die Arbeit.']],w:[WIKI('Multiagentensystem')]},
 ziel:{l:[['Wer bekommt Hilfe?','In den USA wählte ein Programm aus, welche Kranken zusätzliche Betreuung bekommen. Es sollte den Bedarf schätzen, gemessen wurden aber die bisherigen Kosten. Für Schwarze Menschen war bei gleicher Krankheit weniger Geld ausgegeben worden. Also hielt das Programm sie für gesünder, als sie waren.'],
   ['Der Fehler dahinter','Kosten sind leicht zu messen, Bedarf nicht. Ein bequemer Ersatzwert ist aber nicht dasselbe wie das Ziel.'],
   ['Wer trägt die Verantwortung?','Nicht das Programm. Menschen legen das Ziel fest, prüfen das Ergebnis und müssen eingreifen können.']],w:[['Studie zum Programm (Englisch)','https://pubmed.ncbi.nlm.nih.gov/31649194/']]}};

/* Knopf: überall einsetzbar, ein gemeinsamer Klick-Empfänger genügt */
const echtBtn=k=>ECHT[k]?`<button class="sm echtb" data-echt="${k}" aria-haspopup="dialog">Wo gibt es das in echt?</button>`:'';
function openEcht(k){const E=ECHT[k];if(!E)return;closeEcht();const o=document.createElement('div');o.className='center';o.id='echt';o.style.zIndex=9;
 o.innerHTML=`<div class="pane box" role="dialog" aria-modal="true" aria-labelledby="echtT" style="width:min(600px,100%)"><div class="mute hd" style="letter-spacing:.14em;font-size:12px">IN ECHT</div><div class="big" id="echtT" style="font-size:22px;margin:4px 0 8px">${esc(KNOW[k].t)}</div>
 ${E.l.map(([h,p])=>`<div class="kn"><h4>${esc(h)}</h4><p style="font-size:15px;line-height:1.5">${esc(p)}</p></div>`).join('')}
 <p class="mute" style="font-size:13px;margin:10px 0 4px">Mehr darüber lesen (öffnet eine andere Webseite in einem neuen Tab):</p><ul class="echtl">${E.w.map(([t,u])=>`<li><a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(t)}</a></li>`).join('')}</ul>
 <button class="go" id="echtZ" style="margin-top:8px">Zurück</button></div>`;
 LAY.appendChild(o);o.onclick=e=>{if(e.target===o)closeEcht()};const z=$('#echtZ');z.onclick=closeEcht;z.focus({preventScroll:true})}
let ECHTB=null; // der Knopf, der geöffnet hat: Dorthin springt der Fokus zurück
function closeEcht(){const o=$('#echt');if(!o)return;o.remove();if(ECHTB&&ECHTB.isConnected)ECHTB.focus({preventScroll:true});ECHTB=null}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-echt]');if(b){openEcht(b.dataset.echt);ECHTB=b}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#echt')){e.stopImmediatePropagation();closeEcht()}},true);
