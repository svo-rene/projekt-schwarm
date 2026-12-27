'use strict';
/* ========= Szenen, Räume, Bordcomputer, Aufträge ========= */
const $=s=>document.querySelector(s),LAY=$('#layer');
let tNow=0,lastT=performance.now(),HOVER=null,RUN=null,RSEL=null,SPEED=1,RACC=0,HSEL=0,LABTAB='gehirn',TRAINING=false,MENUTAB='auftrag',HIT=[];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const pct=v=>Math.round(v*100)+' %';

/* ---------- Wissen (Datenbank) ---------- */
const KNOW={
 regel:{t:'Regelbasierte KI',p:'Menschen schreiben Wenn-dann-Regeln, der Computer führt sie aus. Das ist durchschaubar, aber nur so schlau wie die Regeln. Für jede neue Gefahr braucht es eine neue Regel.',ex:'Im Alltag: frühe Spamfilter mit festen Wortlisten oder Gegner in einfachen Computerspielen.'},
 evo:{t:'Evolution: genetischer Algorithmus',p:'Vier Schritte, immer wieder: Bewerten (Fitness), Auswählen (die Besseren dürfen sich vermehren), Vererben (Kinder bekommen die Baupläne) und Mutieren (kleine Zufallsänderungen). Niemand programmiert die Lösung, sie entsteht durch Auslese.',ex:'Echt: Die NASA-Mission ST5 flog 2006 mit Antennen, die ein genetischer Algorithmus entworfen hat.'},
 netz:{t:'Neuronales Netz und Neuroevolution',p:'Die Sensorstrahlen sind die Eingaben. Die Neuronen in der Mitte verrechnen sie mit Gewichten. Die Ausgaben steuern Schub, Feuer und Sprung. In der Brutkammer werden die Gewichte nicht berechnet, sondern gezüchtet: Kinder bekommen die Gewichte ihrer Eltern mit kleinen Änderungen. Das heißt Neuroevolution. Das Verhalten entsteht durch Auslese statt durch Regeln.',ex:'Im Labor siehst du das Netz des Champions als Hologramm. Türkis heißt verstärkend, rot hemmend.'},
 under:{t:'Underfitting',p:'Ein Modell ist zu einfach für die Aufgabe. Ein Netz mit einem einzigen Neuron kann nicht gleichzeitig links, rechts, hoch und runter steuern, egal wie lange es übt. Der Fehler bleibt groß, schon bei den geübten Beispielen. Abhilfe: ein größeres Modell oder bessere Messwerte. Größer als nötig bringt aber nichts und dauert länger.',ex:'Wie eine Wettervorhersage, die nur „morgen ist es wie heute“ kennt.'},
 sim:{t:'Training in der Simulation',p:'Das Holodeck erzeugt Trainingsdaten: viele Wellen, keine Verluste, schnell. Aber die Simulation ist nicht die Wirklichkeit. Was dort klappt, muss sich draußen erst beweisen.',ex:'Echt: Roboter und selbstfahrende Autos üben viele Situationen zuerst in der Simulation.'},
 overfit:{t:'Overfitting',p:'Der Flugplan hat eine einzige Trainingswelle auswendig gelernt: „Sekunde 7 nach links, Sekunde 9 hoch.“ In dieser Welle fast perfekt, in jeder anderen schlecht. Das Modell hat sich die Beispiele gemerkt, statt das Muster zu lernen.',ex:'Wie Lernen für eine Klassenarbeit durch Auswendiglernen der Musterlösung.'},
 val:{t:'Üben, prüfen, echt einsetzen',p:'Man teilt die Daten auf. Mit den Trainingsdaten wird geübt. Mit Testdaten wird geprüft, und die darf das Modell beim Üben nie sehen. Hier sind das die Testwellen. Ist es beim Üben viel besser als beim Prüfen, ist das ein Warnsignal für Overfitting. Profis nehmen oft drei Teile: Mit den Validierungsdaten wählen sie zwischen mehreren Modellen, und die Testdaten bleiben bis ganz zum Schluss unberührt.',ex:'Darum prüft man KI-Modelle immer an Daten, die sie beim Lernen nicht kannten.'},
 general:{t:'Generalisierung',p:'Generalisieren heißt: das Muster lernen, nicht die Beispiele. Das Neuronetz reagiert auf das, was seine Sensoren sehen, nicht auf die Uhrzeit. Deshalb kommt es auch mit Wellen zurecht, die es nie gesehen hat. Der Flugplan kann das nicht.',ex:'Im Alltag: Wer das Einmaleins verstanden hat, kann auch Aufgaben lösen, die nicht im Heft standen.'},
 reward:{t:'Belohnung (Fitness)',p:'Die Belohnung legt fest, was als gut gilt: Überleben, Erz, Abschüsse. Bei der Evolution heißt sie Fitness und entscheidet, wer Kinder bekommt. Beim verstärkenden Lernen ist es anders: Dort sammelt ein einzelner Lerner Belohnungen und verbessert sich selbst durch Versuch und Irrtum. Gemeinsam ist beiden: Gelernt wird genau das, was Punkte bringt.',ex:'Echt: Durch verstärkendes Lernen wurden KIs sehr gut in Schach, Go und Videospielen.'},
 hack:{t:'Reward Hacking',p:'Die KI optimiert genau das, was man belohnt, nicht das, was man meint. Im Laborversuch gab es nur Punkte fürs Überleben. Also blieb der Schwarm unter dem Schild und brachte kaum Erz. Das Ziel ist erreicht, der Sinn verfehlt.',ex:'Echt: Eine Bootsrennen-KI (OpenAI, 2016) fuhr endlos im Kreis, um Bonuspunkte zu sammeln, statt ins Ziel zu fahren.'},
 unsup:{t:'Unüberwachtes Lernen: k-Means',p:'Die Erzproben haben keine Etiketten. k-Means findet trotzdem Gruppen: Mittelpunkte setzen, jede Probe dem nächsten Mittelpunkt zuordnen, Mittelpunkte in die Mitte ihrer Gruppe schieben, wiederholen. Wie viele Gruppen (k) es sein sollen, bestimmt der Mensch. Was die Gruppen bedeuten, weiß der Computer nicht. Das zeigte erst die Schmelzprobe.',ex:'Echt: Kundengruppen finden, Fotos nach Ähnlichkeit sortieren.'},
 knn:{t:'k-nächste Nachbarn (kNN)',p:'Eine neue Probe bekommt die Sorte, die unter ihren k nächsten Nachbarn am häufigsten ist. Dafür müssen die Nachbarn Etiketten haben. kNN gehört also zum überwachten Lernen. Bei k = 1 entscheidet ein einziger, vielleicht untypischer Nachbar. Mehr Nachbarn machen das Urteil ruhiger, aber zu viele verwischen kleine Gruppen.',ex:'Echt: Handschrift erkennen. Eine neue Ziffer wird mit den ähnlichsten bekannten Ziffern verglichen.'},
 fit:{t:'Zu einfach oder zu genau?',p:'Eine steife Kurve passt nicht zu den Messpunkten (Underfitting). Eine sehr biegsame Kurve trifft jeden Punkt, auch das zufällige Wackeln der Messung (Overfitting). Erst neue Messwerte zeigen, welche Kurve wirklich taugt.',ex:'Gute Modelle sind so einfach wie möglich und so komplex wie nötig.'},
 coevo:{t:'Co-Evolution',p:'Die Drohnen lernen auch: Wer viele deiner Schiffe trifft, vermehrt sich. Zwei lernende Systeme treiben sich gegenseitig an. Ein Wettrüsten, das nie fertig ist.',ex:'Echt: Spamfilter gegen Spammer, Virenscanner gegen Schadsoftware, Räuber gegen Beute.'},
 bias:{t:'Bias in Trainingsdaten',p:'Bias heißt Schieflage. Netz A hat nur mit Gefahr von oben geübt. Als ein Meteor von der Seite kam, sahen ihn die Sensoren, aber das Netz wusste nichts damit anzufangen. Die Beispiele waren einseitig, also ist es das Modell auch. Beim Üben merkt man das nicht, erst wenn man mit anderen Daten prüft.',ex:'Echt: Gesichtserkennung, die mit wenig vielfältigen Fotos trainiert wurde, irrt sich bei manchen Menschen viel häufiger.'},
 super:{t:'Überwachtes Lernen',p:'Du hast Beispiele mit der richtigen Antwort geliefert: was die Sensoren sahen und wie du gesteuert hast. Das Netz verstellt seine Gewichte Schritt für Schritt so, dass es deine Antworten nachmacht. Das Verfahren heißt Gradientenabstieg. Es lernt dabei auch deine Fehler.',ex:'Echt: Bilderkennung mit beschrifteten Fotos, Übersetzung mit übersetzten Texten.'},
 label:{t:'Daten labeln und Klassifikation',p:'Ein Klassifikator ordnet Dinge Klassen zu: Meteor, Erz oder Gegner. Er lernt aus Beispielen, die Menschen vorher beschriftet (gelabelt) haben. Falsche Etiketten lernt er mit. Und er kennt nur die Merkmale, die er messen kann.',ex:'Echt: Tausende Menschen beschriften Fotos, damit Bilderkennung und selbstfahrende Autos lernen können. Auch Captchas sammeln solche Etiketten.'},
 confuse:{t:'Trefferquote und Verwechslungstabelle',p:'Die Trefferquote sagt, wie viel Prozent richtig erkannt wurden. Die Verwechslungstabelle zeigt genauer, was womit verwechselt wird. Manchmal ist ein Fehler harmlos (Kiesel für Erz gehalten), manchmal teuer (Gegner für Erz gehalten).',ex:'Echt: Bei medizinischen Tests ist es viel schlimmer, eine Krankheit zu übersehen, als einmal zu viel Alarm zu geben.'},
 drift:{t:'Datendrift',p:'Ein Modell lernt die Welt, wie sie in den Trainingsdaten aussah. Ändert sich die Welt (Eis statt Staub, neue Gegner, andere Kameras), passen die gelernten Grenzen nicht mehr, und die Trefferquote stürzt ab, ohne dass jemand etwas kaputt gemacht hat. Abhilfe: neue Daten sammeln, beschriften und nachtrainieren. Alte Daten können dabei helfen oder stören.',ex:'Echt: Seit der Corona-Pandemie kaufen Menschen anders ein. Viele Vorhersagemodelle im Handel lagen plötzlich daneben und mussten neu trainiert werden.'},
 weights:{t:'Gewichte, Neuronen und Aktivierung',p:'Jedes Neuron multipliziert jeden Eingang mit einem Gewicht und zählt alles zusammen, plus einen Grundwert. Eine Aktivierungsfunktion macht daraus eine Zahl zwischen −1 und +1. Positive Gewichte heißen „das spricht dafür“, negative „das spricht dagegen“. Training verstellt diese Gewichte, bis der Fehler klein ist. Achtung: Der Grundwert heißt auf Englisch auch „bias“, hat aber nichts mit einseitigen Daten zu tun.',ex:'Echt: Auch große Sprachmodelle bestehen aus solchen Rechnungen, nur mit Milliarden Gewichten und einem viel verzweigteren Aufbau.'},
 rollen:{t:'Arbeitsteilung und Multi-Agenten-Systeme',p:'Ein Netz, das alles gleichzeitig können soll, wird oft in allem mittelmäßig. Teilt man die Aufgabe auf, kann jede Gruppe ihr eigenes Ziel verfolgen: Sammler werden fürs Erz belohnt, Jäger für Abschüsse. Zusammen erreichen sie mehr, wenn das Verhältnis stimmt.',ex:'Echt: Lagerroboter, Drohnenschwärme und KI-Agenten in Teams, bei denen jeder eine eigene Rolle hat.'},
 finale:{t:'Der Wächter ist gefallen',p:'Du hast Regeln geschrieben, ein Netz trainiert, Evolution gestartet, Overfitting entlarvt, Daten sortiert und Bias gefunden. Das sind Werkzeuge, mit denen auch echte KI entwickelt wird. Und du weißt jetzt, wo die anderen sind.',ex:'Auf der Brücke kannst du jetzt Landefähren bauen und die Rettung beginnen.'},
 ziel:{t:'Das richtige Ziel',p:'Die Kaperer waren ein Rettungsschwarm. Belohnt wurde jeder Mensch, den sie zum Planeten brachten, also holten sie alle, auch die, die niemand retten musste. Eine KI kann ein Ziel perfekt lernen und trotzdem das Falsche tun. Darum müssen Menschen das Ziel genau beschreiben, das Ergebnis prüfen und eingreifen können.',ex:'Echt: Empfehlungen in Video-Apps werden oft darauf optimiert, dass man lange zuschaut. Ob es einem guttut, steht nicht in der Belohnung.'}};
function unlock(k){if(S.know[k])return;S.know[k]=1;toast('Datenbank: '+KNOW[k].t);logb('Neuer Datenbank-Eintrag: '+KNOW[k].t)}

/* ---------- Aufträge ---------- */
const MIS=[
 {id:'flug',t:'Erster Flug',d:'Das Schiff braucht Erz. Starte unten rechts den Einsatz und flieg selbst. Weiche den Meteoriten aus und sammle Kristalle.',chk:()=>S.stats.runs>=1,rw:15},
 {id:'drohne',t:'Notfalldrohne',d:'Im Hangar stehen alte Notfalldrohnen. Sie fliegen ohne dich, nach Werksregeln, die du im Labor einstellst. Baue eine und bring sie mit mindestens 3 Kristallen zurück.',chk:()=>(S.last&&S.last.rb>=3)||!!S.flag.pilot,know:'regel',rw:15},
 {id:'staffel',t:'Kleine Staffel',d:'Baue eine dritte Drohne und stell auch ihre Regeln im Labor ein. Bring mindestens 2 der 3 Schiffe zurück.',chk:()=>(S.last&&S.last.n>=3&&S.last.surv>=2)||!!S.flag.pilot,rw:20},
 {id:'kern',t:'Lernkern',d:'Regeln kommen gegen die Kaperer nicht an. Kaufe im Labor den Lernkern: Ein neuronales Netz lernt aus deinen Flugdaten. Trainiere ihn und gib das Netz deinen Schiffen.',chk:()=>!!S.flag.pilot,know:'super',rw:40},
 {id:'brut',t:'Brutkammer reparieren',d:'Ein Netz, das nur nachmacht, wird kaum besser als du. Repariere im Hangar die Brutkammer: Dann lernt der Schwarm selbst weiter, und du musst nicht mehr selbst hinaus.',chk:()=>has('brut'),know:'evo'},
 {id:'gen3',t:'Drei Generationen',d:'Fliege 3 Einsätze. Im Hangar siehst du, wer Kinder bekommt.',chk:()=>S.gen>=3,know:'netz',rw:20},
 {id:'gehirn',v:'gehirn',t:'Wie viel Gehirn?',d:'Laborversuch: Ein Netz mit 1, mit 4 und mit 10 Neuronen lernen dasselbe. Welches wird am besten? Tippe zuerst, dann sieh nach.',chk:()=>!!S.flag.v_gehirn,know:'under',rw:20},
 {id:'holo',t:'Holodeck',d:'Baue im Labor das Holodeck und trainiere 5 Generationen.',chk:()=>S.hist.filter(h=>h.kind==='holo').length>=5,know:'sim'},
 {id:'plan',t:'Experiment Flugplan',d:'Labor: Gehirn auf „Flugplan“, im Holodeck auf 85 % trainieren, dann echter Einsatz.',chk:()=>S.flag.planReal!=null,know:'overfit',rw:40},
 {id:'test',t:'Ehrlich prüfen',d:'Kaufe im Labor die Testwellen. Bring das Neuronetz in den Testwellen auf 70 %.',chk:()=>S.hist.some(h=>h.kind==='holo'&&h.brain==='netz'&&h.val>=.7),know:['val','general'],rw:40},
 {id:'erz',t:'Erz sortieren',d:'Bordaufgabe „Erz-Sortierung“ lösen. KOBI bietet sie dir nach dem nächsten Einsatz an (oder Logbuch › Bordaufgaben).',chk:()=>has('raff'),know:'unsup',rw:0},
 {id:'kal',t:'Sensoren kalibrieren',d:'Bordaufgabe „Kalibrierung“ lösen: Welche Kurve passt, ohne auswendig zu lernen? KOBI bietet sie dir nach dem nächsten Einsatz an (oder Logbuch › Bordaufgaben).',chk:()=>S.calib>0,know:'fit'},
 {id:'lohn',v:'lohn',t:'Wofür gibt es Punkte?',d:'Laborversuch: Zwei gleiche Schwärme, zwei verschiedene Belohnungen. Was lernen sie?',chk:()=>!!S.flag.v_lohn,know:['reward','hack'],rw:40},
 {id:'nest',t:'Drohnennest',d:'Die Kaperer kamen aus dem Drohnennest. Schalte es auf der Brücke frei und bring dort die Hälfte des Schwarms zurück.',chk:()=>S.last&&S.last.sec===1&&S.last.surv>=S.last.n/2,know:'coevo',rw:60},
 {id:'seite',v:'seite',t:'Einseitig geübt',d:'Laborversuch: Unser Schwarm kennt vor allem Gefahr von oben. Was passiert, wenn sie von der Seite kommt?',chk:()=>!!S.flag.v_seite,know:'bias',rw:30},
 {id:'sturm',t:'Seitensturm',d:'Die Spur führt in den Seitensturm. Schalte ihn auf der Brücke frei und bring dort die Hälfte zurück.',chk:()=>S.last&&S.last.sec===2&&S.last.surv>=S.last.n/2,rw:80},
 {id:'scan',t:'Scanner trainieren',d:'Bordaufgabe „Scanner-Training“: Beschrifte Beispiele, bis der Scanner Meteor, Erz und Gegner erkennt. Mach ihn dann fit für den Seitensturm.',chk:()=>has('scan')&&!!S.flag.drift,know:['label','confuse','drift'],rw:40},
 {id:'zone',t:'Der Wächter',d:'Hinter der Wächter-Zone liegt das Versteck der Kaperer. Schalte sie auf der Brücke frei und besiege den Wächter.',chk:()=>!!S.flag.boss,know:'finale',rw:300},
 {id:'heim',t:'Die Rettung',d:'Baue auf der Brücke die Landefähren. Dein Schwarm muss sie beschützen, bis alle 2.400 Menschen an Bord sind.',chk:()=>!!S.flag.heim,know:'ziel',rw:500},
 {id:'frei',t:'Freies Spiel',d:'Deine Crew ist zu Hause. Hol Medaillen, sammle Bauformen und finde heraus, wie weit dein Schwarm kommt.',chk:()=>false}];
/* Aufträge haben Namen, damit sich beim Einfügen nichts verschiebt: MI.nest = Nummer, isM('nest') = gerade dran */
const MI={};MIS.forEach((m,i)=>MI[m.id]=i);const isM=k=>S.mis===MI[k];
/* ---------- Schritt für Schritt: Räume und Bereiche öffnen sich mit dem Auftragsfortschritt ----------
   Zahl = ab welchem Auftrag (S.mis) frei. Wer das Bauteil schon besitzt, hat den Bereich ohnehin. */
const UNL={hangar:1,lab:1,kern:MI.kern,brut:MI.brut,evo:MI.gen3,eng:MI.gehirn,size:MI.holo,holo:MI.holo,brain:MI.plan,zucht:MI.plan,wahl:MI.gehirn,exp:MI.test,reward:MI.nest,roles:MI.nest,bridge:MI.nest};
const UNLHAS={kern:'kern',brut:'brut',holo:'holo',reward:'reward',roles:'rollen'};
const UNLROOM={kern:'lab',brut:'hangar',evo:'hangar',size:'lab',holo:'lab',brain:'lab',zucht:'hangar',reward:'lab',roles:'lab'};
const UNLN={hangar:'Hangar',lab:'Labor',kern:'Lernkern',brut:'Brutkammer',evo:'Evolutions-Regler',eng:'Maschinenraum',size:'Gehirngröße',holo:'Holodeck',brain:'Gehirn-Wahl',zucht:'Zuchtziele',wahl:'Zuchtwahl',exp:'Bordaufgaben',reward:'Belohnung',roles:'Rollen',bridge:'Brücke'};
const UNLMSG={kern:'Neu im Labor: der Lernkern. Er ist ein neuronales Netz, das aus deinen Flügen lernt. Erst machst du es vor, dann macht es nach.',
 brut:'Neu im Hangar: die Brutkammer, noch kaputt. Repariert baut sie Schiffe nach, und die besten bekommen Kinder. Das ist Evolution.',
 evo:'Neu in der Brutkammer: Schwarmgröße, Elite-Speicher, Kreuzung und Mutationsrate. Damit stellst du ein, wie die Evolution arbeitet. Mehr Schiffe heißt mehr Auswahl.',
 size:'Neu im Labor: Gehirngröße. Mehr Sensorstrahlen zeigen dem Netz mehr. Mehr Neuronen können Schwierigeres verrechnen. Du weißt ja jetzt: Größer ist nicht automatisch besser.',
 holo:'Neu im Labor: das Holodeck. Hier trainiert der Schwarm in der Simulation, viele Generationen in Sekunden und ohne Verluste. Mein Tipp: 10 Generationen trainieren, dann ein echter Einsatz.',
 brain:'Neu im Labor: Du kannst wählen, wie die Schiffe denken. Ein Neuronetz mit Sensoren oder ein fester Flugplan ganz ohne Sensoren. Probier aus, was passiert.',
 exp:'Neu: Bordaufgaben. Nach manchen Einsätzen bitte ich dich um Hilfe. Dann arbeitest du selbst wie eine KI: sortieren, Kurven anpassen, Daten beschriften, Gewichte einstellen.',
 wahl:'Neu: die Zuchtwahl. Nach jedem Einsatz darfst du vor der Auslese mitbestimmen, wer Kinder bekommt und wer nicht.',
 reward:'Neu im Labor: die Belohnung. Hier legst du fest, wofür Schiffe Punkte bekommen. Wer viele Punkte hat, wird Eltern. Vorsicht: Die Schiffe lernen genau das, was du belohnst, nicht das, was du meinst.',
 roles:'Neu im Labor: Rollen. Sammler und Jäger werden getrennt bewertet. So kann sich jede Gruppe auf ihre Aufgabe spezialisieren.'};
function U(k){if(!S)return true;if(S.mis>=(UNL[k]??0)||(UNLHAS[k]&&has(UNLHAS[k])))return true;
 if(k==='eng')return Object.keys(SHOP).some(q=>SHOP[q].room==='eng'&&has(q));if(k==='bridge')return SECTORS.some((_,i)=>i&&has('sec'+i));return false}
const isNew=k=>!!(S.newk&&S.newk[k]);
function lockMsg(k){const m=MIS[(UNL[k]||1)-1];return`${ROOMS[k]||UNLN[k]}: noch beschädigt. Ich repariere es, sobald du den Auftrag „${m?m.t:'…'}“ geschafft hast.`}
function announceUnl(before){const now=Object.keys(UNL).filter(k=>U(k)&&!before.includes(k));if(!now.length)return;if(!S.newk)S.newk={};
 now.forEach(k=>{S.newk[k]=1;if(UNLROOM[k])S.newk[UNLROOM[k]]=1;if(k==='holo')S.newk.lab_holo=1;0});
 toast('🔓 Freigeschaltet: '+now.map(k=>UNLN[k]).join(', '));
 const rooms=now.filter(k=>ROOMS[k]),feats=now.filter(k=>!ROOMS[k]);
 say('🔓 '+(rooms.length?`Ich habe ${rooms.map(k=>k==='bridge'?'die Brücke':k==='lab'?'das Labor':'den '+UNLN[k]).join(' und ')} wieder in Gang gebracht. `:'')+(feats.length?`Neu: ${feats.map(k=>UNLN[k]).join(', ')}. `:'')+(rooms.length||feats.some(k=>UNLROOM[k])?'Schau rein, ich erkläre es dir dort.':''),1);
 feats.filter(k=>!UNLROOM[k]&&UNLMSG[k]).forEach(k=>sayOnce('u_'+k,UNLMSG[k]))}
function introNew(room){if(!S.newk)return;const ks=Object.keys(S.newk).filter(k=>UNLROOM[k]===room);ks.forEach(k=>{if(UNLMSG[k])sayOnce('u_'+k,UNLMSG[k]);delete S.newk[k]});delete S.newk[room];save()}
function checkMis(){const unl0=Object.keys(UNL).filter(U);let ch=false;while(S.mis<MIS.length-1&&MIS[S.mis].chk()){const m=MIS[S.mis];if(m.know)[].concat(m.know).forEach(unlock);if(m.on)m.on();if(m.rw){S.ore+=m.rw;toast('Auftrag erfüllt: '+m.t+'  +'+m.rw+' Erz')}else toast('Auftrag erfüllt: '+m.t);
  logb('Auftrag erfüllt: '+m.t);S.mis++;ch=true;const tip=MIS_TIP[MIS[S.mis].id];if(tip)say(tip)}if(ch){announceUnl(unl0);save();hud()}}
const MIS_TIP={drohne:'Erster Flug überstanden, und ein bisschen Erz ist da! Aber jeder Flug ist ein Risiko. Im Hangar stehen alte Notfalldrohnen. Sie fliegen ohne dich, nach Werksregeln. Die stellst du im Labor ein.',
 staffel:'Die Drohne hat es geschafft! Baue eine dritte. Sie bekommt eine Kopie der Regeln. Passen sie? Stell sie im Labor für jedes Schiff einzeln ein.',
 kern:'Merkst du es? Für jede neue Gefahr brauchst du eine neue Regel. Dabei weißt du doch, wie man fliegt! Im Labor gibt es den Lernkern: Ein neuronales Netz lernt aus deinen Flugdaten.',
 brut:'Dein Lernnetz fliegt so ähnlich wie du, mit deinen Stärken und deinen Fehlern. Viel besser als sein Vorbild wird es so kaum. Im Hangar steht die kaputte Brutkammer: Repariert baut sie Schiffe nach und lässt den Schwarm durch Auslese selbst lernen.',
 gen3:'Jetzt musst du nicht mehr selbst hinaus. Ob du trotzdem mitfliegst, entscheidest du auf dem Mutterschiff mit „Selbst fliegen“. Denk an die Rettungskapseln. Dein Schiff zählt nicht für die Auslese.',
 gehirn:'Wie groß muss ein Gehirn eigentlich sein? Das probieren wir im Labor aus. Du tippst zuerst, dann sehen wir nach.',
 holo:'Echte Einsätze sind teuer und langsam. Im Labor könnten wir ein Holodeck bauen: Training in der Simulation.',
 plan:'Ich habe eine Idee für ein Experiment: Was, wenn die Schiffe gar keine Sensoren nutzen, sondern einen festen Flugplan lernen? Stell im Labor auf „Flugplan“.',
 test:'Wir brauchen einen ehrlichen Test. Testwellen sind Simulationen, die der Schwarm nie im Training sieht.',
 erz:'Unser Erz ist ein wilder Haufen Proben ohne Etiketten. Gleich im Bericht wartet die Erz-Sortierung als Bordaufgabe. Wenn wir die Sorten kennen, lohnt sich eine Raffinerie.',
 kal:'Unsere Sensoren messen etwas schief. Im Bericht findest du die Bordaufgabe dazu: eine Kurve durch Messpunkte legen.',
 lohn:'Woher weiß der Schwarm eigentlich, was wir wollen? Er weiß es nicht. Er kennt nur seine Punkte. Im Labor habe ich dazu einen Versuch vorbereitet.',
 nest:'Ich habe ein Stück Logbuch wiederhergestellt: Die Kaperer kamen aus dem Drohnennest. Auf der Brücke können wir Kurs setzen. Vorsicht: Ihre Drohnen lernen mit.',
 sturm:'Jetzt wissen wir, worauf es ankommt: Der Schwarm muss auch mit Gefahr von der Seite üben. Stell auf der Brücke den Seitensturm als Ziel ein. Dann trainiert er auch im Holodeck dort.',
 zone:'Die Spur endet in der Wächter-Zone. Dahinter liegt das Versteck der Kaperer. Bring Waffen mit.',
 heim:'Der Wächter ist gefallen! In seinem Wrack waren Koordinaten: ein Planet, und darauf 2.400 Lebenszeichen. Sie leben! Auf der Brücke können wir jetzt Landefähren bauen und sie nach Hause holen.',
 frei:'Alle 2.400 an Bord, und wir haben Strom, Licht und Kuchen. Das Signal aus der Tiefe entschlüssele ich noch. Nicht jeder Kaperer hat die neue Regel schon gelernt, draußen bleibt es also spannend. Flieg, so viel du magst!',
 seite:'Im Drohnennest war eine Ionenspur, Richtung Seitensturm. Dort kommen Meteoriten von der Seite! Unser Schwarm hat fast nur mit Gefahr von oben geübt. Ist das schlimm? Lass es uns erst im Labor ausprobieren.',
 scan:'Hast du das gesehen? Im Sturm sieht alles anders aus: vereiste Meteore, dunkles Erz. Wir brauchen einen Scanner, der die Dinge auseinanderhält. Du bringst es ihm bei. Die Bordaufgabe wartet im Logbuch und im nächsten Bericht.'};

/* ---------- Bergungsfunde (3 Angebote nach jedem Einsatz) ---------- */
const PERKS=[
 {id:'thrust',n:'Turbo-Düsen',d:'+8 % Schub für alle Schiffe, dauerhaft.',r:0,ap:()=>S.perk.thrust++},
 {id:'range',n:'Linsen-Upgrade',d:'+10 % Sensorreichweite, dauerhaft.',r:0,ap:()=>S.perk.range++},
 {id:'magnet',n:'Magnetspule',d:'Größerer Sammelradius für Erz, dauerhaft.',r:0,ap:()=>S.perk.magnet++},
 {id:'ore',n:'Treibender Erzbrocken',d:'Sofort Erz.',r:0,val:()=>10+S.stats.runs*2,ap:p=>{S.ore+=p.v}},
 {id:'regen',n:'Schildkondensator',d:'Schilde laden 12 % schneller.',r:1,req:()=>has('schild'),ap:()=>S.perk.regen++},
 {id:'fire',n:'Kühlsystem',d:'Waffen feuern 10 % schneller.',r:1,req:()=>has('laser'),ap:()=>S.perk.fire++},
 {id:'double',n:'Erz-Sonar',d:'Nächster Einsatz bringt doppelt so viel Erz.',r:1,ap:()=>{S.next.double=true}},
 {id:'shield2',n:'Notschild-Batterie',d:'Nächster Einsatz: 3 Notschilde statt 1.',r:0,ap:()=>{S.next.shields=3}},
 {id:'mutstorm',n:'Kosmische Strahlung',d:'Nächste Evolution mit doppelter Mutation. Chaos oder Durchbruch?',r:1,req:()=>has('brut'),ap:()=>{S.next.mutstorm=true}},
 {id:'clone',n:'Genbank',d:'Der Champion wird dreimal geklont und ersetzt die Schwächsten.',r:1,req:()=>has('brut')&&S.lastFit,ap:()=>{const f=S.lastFit,idx=[...S.pop.keys()].sort((a,b)=>(f[b]||0)-(f[a]||0));for(let k=1;k<=3;k++){const c=cloneG(S.pop[idx[0]]);mutateG(c,.03);S.pop[idx[idx.length-k]]=c}}},
 {id:'wild',n:'Wildes Erbgut',d:'Die 4 Schwächsten werden durch völlig neue Baupläne ersetzt. Frische Vielfalt.',r:0,req:()=>has('brut')&&S.lastFit,ap:()=>{const f=S.lastFit,idx=[...S.pop.keys()].sort((a,b)=>(f[b]||0)-(f[a]||0));for(let k=1;k<=4;k++)S.pop[idx[idx.length-k]]=newGenome()}},
 {id:'form',n:'Fremder Bauplan',d:'Ein treibendes Wrack in einer Bauform, die du noch nicht kennst. Das schwächste Schiff wird danach umgebaut.',r:1,req:()=>has('brut')&&S.lastFit&&S.pop.length>3&&newForms().length>0,ap:()=>{const h=pick(newForms()),f=S.lastFit,idx=[...S.pop.keys()].sort((a,b)=>(f[b]||0)-(f[a]||0)),c=cloneG(S.pop[idx[0]]);c.m[16]=hullGene(h);c.role=S.pop[idx[idx.length-1]].role||0;S.pop[idx[idx.length-1]]=c;findForms()}},
 {id:'part',n:'Bauplan-Fund',d:'Ein zufälliges Bauteil aus dem Maschinenraum, gratis.',r:2,req:()=>lockedParts().length>0,ap:p=>{S.own[p.part]=1;unlockPartMsg(p.part);seedPart(p.part)}}];
const lockedParts=()=>PARTS.filter(k=>!has(k)&&(!SHOP[k].req||has(SHOP[k].req)));
function unlockPartMsg(k){toast('Neues Bauteil: '+SHOP[k].name);say('Neues Bauteil: '+SHOP[k].name+'. '+(has('brut')?'Die Evolution entscheidet jetzt selbst, welche Schiffe es einbauen. ':'')+(S.seen.modtip?'':'Im Maschinenraum kannst du jedes Bauteil später in 3 Stufen verbessern.'));S.seen.modtip=1}
function rollPerks(){const pool=PERKS.filter(p=>!p.req||p.req());const out=[];while(out.length<3&&pool.length){const w=pool.map(p=>[6,3,1][p.r]);let s=Math.random()*w.reduce((a,b)=>a+b),i=0;while(s>w[i]){s-=w[i];i++}
 const p={...pool[i]};if(p.val)p.v=p.val();if(p.id==='part')p.part=pick(lockedParts());out.push(p);pool.splice(i,1)}return out}

/* ---------- Bordcomputer, Toasts, Logbuch ---------- */
/* KOBI redet dazwischen, aber nie im Weg: Hinweise aus einem Raum verschwinden beim Verlassen, vor offenen Fenstern wartet die Blase.
   Alles Gesagte steht im Logbuch unter „Bordbuch“. */
const KQ=[],KLOG=[],KSRC=new Map();let KCUR=null,KT=0,KSHOWN=0;
function say(txt,pri){KSRC.set(txt,SCN);if(pri)KQ.unshift(txt);else KQ.push(txt);if(KQ.length>4)KQ.splice(4);if(!KCUR)nextSay()}
function sayOnce(k,txt){if(S.seen[k])return;S.seen[k]=1;KKEY.set(txt,k);say(txt)}
const KKEY=new Map(),kLocal=s=>/^(room|mini):/.test(s||'');
/* Beim Szenenwechsel: Raumhinweise wegräumen. Was noch nicht zu lesen war, darf später noch einmal kommen. */
function kobiLeave(from,to){if(!kLocal(from)||from===to)return;const back=t=>{const k=KKEY.get(t);if(k)delete S.seen[k]};
 for(let i=KQ.length-1;i>=0;i--)if(KSRC.get(KQ[i])===from){back(KQ[i]);KQ.splice(i,1)}
 if(KCUR&&KSRC.get(KCUR)===from){if(KSHOWN<2)back(KCUR);nextSay()}}
/* Liegt die Blase über einem offenen Fenster, wird sie ausgeblendet und die Zeit angehalten. */
let kBlockT=0,kBlock=false;
function kobiBlocked(dt){kBlockT-=dt;if(kBlockT>0)return kBlock;kBlockT=.15;const b=$('#kbub').getBoundingClientRect();kBlock=false;
 for(const e of document.querySelectorAll('#layer .center')){const q=(e.querySelector('.box')||e.firstElementChild||e).getBoundingClientRect();if(q.left<b.right&&q.right>b.left&&q.top<b.bottom&&q.bottom>b.top)kBlock=true}
 $('#kbub').classList.toggle('wait',kBlock);return kBlock}
function nextSay(){const b=$('#kbub');KCUR=KQ.shift()||null;if(!KCUR){b.classList.add('hide');return}KSHOWN=0;kBlockT=0;if(KLOG[0]!==KCUR){KLOG.unshift(KCUR);KLOG.length=Math.min(KLOG.length,20)}b.innerHTML='<b class="n">KOBI<i aria-hidden="true">'+(KQ.length?'weiter ▸':'✕')+'</i></b>'+esc(KCUR);b.title='Anklicken zum Schließen';b.classList.remove('hide');KT=Math.max(5,KCUR.length/15)}
$('#kbub').onclick=()=>nextSay();$('#kface').onclick=()=>{if(!KCUR){const m=MIS[S.mis];say('Aktueller Auftrag: '+m.t+'. '+m.d)}else nextSay()};
function toast(t){const e=document.createElement('div');e.className='tst';e.textContent=t;const T=$('#toast');T.appendChild(e);while(T.children.length>(isPh()?2:3))T.firstChild.remove();setTimeout(()=>e.remove(),3400)}
function logb(t){S.log.unshift('Gen '+S.gen+': '+t);if(S.log.length>80)S.log.length=80}
function hud(){$('#hOre').textContent=Math.floor(S.ore);$('#hPods').textContent='●'.repeat(Math.max(0,S.pods))+'○'.repeat(Math.max(0,3-S.pods));$('#hPodP').style.borderColor=S.pods===0?'var(--coral)':'';$('#hGen').textContent=S.gen;$('#hGenP').style.display=has('brut')?'':'none';const m=MIS[S.mis];$('#mis').innerHTML='<span class="k">Auftrag</span><b>'+esc(m.t)+'</b><span class="d">'+esc(m.d)+'</span>';$('#mis').title=m.d}
$('#mis').onclick=()=>openMenu('auftrag');$('#mis').onkeydown=e=>{if(e.key==='Enter'||e.key===' ')openMenu('auftrag')};$('#menuBtn').onclick=()=>openMenu(MENUTAB);

/* ---------- Kauf ---------- */
function canReq(k){const r=(SHOP[k]||TIERS[k]).req;return !r||has(r)}
function buy(k){const c=costOf(k);if(S.ore<c||has(k)||!canReq(k))return;S.ore-=c;S.own[k]=1;logb('Gekauft: '+SHOP[k].name);
 if(k==='brut'){const hr=S.hist.filter(h=>h.kind==='real').slice(-4);S.pre={s:hr.length?hr.reduce((a,h)=>a+h.surv,0)/hr.length:.5,h:[],ok:0};const fleet=S.pop.slice();S.brain='netz';S.mine=cloneG(fleet[0]||newGenome(Math.random,true));delete S.mine.br;delete S.mine.rl;S.mine.fam='Eigen';S.mine.n=1;
  S.pop=Array.from({length:popSize()},(_,i)=>{const g=newGenome(),src=fleet[i%Math.max(1,fleet.length)];if(S.netW&&i%2){g.w=Float32Array.from(S.netW);mutateG(g,.05)}else rulePrior(g,src&&src.rl||S.rules);return g});
  setTimeout(()=>showLesson('vererbung'),400);say('Die Brutkammer summt! Sie hat '+S.pop.length+' Schiffe gebaut. '+(S.netW?'Die Hälfte hat deine Regeln als Startwissen, die andere Hälfte dein Lernnetz.':'Sie haben deine Regeln als Startwissen.')+' Dazu bekommt jedes Schiff einen eigenen, zufälligen Bauplan.',1);
  say('Nicht erschrecken: Am Anfang fliegt der Schwarm schlechter als vorher. Jedes Schiff hat jetzt einen zufälligen Körper, und das Startwissen passt noch nicht dazu. Nach jedem Einsatz bekommen die Besten Kinder, dann geht es Schritt für Schritt aufwärts.',1)}
 if(k==='kern')setTimeout(()=>showLesson('lernen'),400);if(k==='kern')say('Lernkern eingebaut! Bei jedem deiner Flüge habe ich aufgezeichnet, was deine Sensoren sahen und wie du gesteuert hast: '+REC.length+' Beispiele. Daraus kann das Netz lernen. Klick unten auf „Netz mit deinen Flugdaten trainieren“.',1);
 if(k==='holo')say('Holodeck online! Hier trainieren wir in Simulationen. Kostet nur ein wenig Energie-Erz und niemand geht kaputt.');
 if(k==='reward'){unlock('reward');say('Mit dem Belohnungsregler bestimmst du, was „gut“ bedeutet. Wähle weise. Die Evolution nimmt dich beim Wort.')}
 if(k==='val'){say('Testwellen aktiv. Nach jedem Training prüfe ich den Champion an Wellen, die er nie gesehen hat.')}
 if(k==='rollen'){if(S.roleJ==null)S.roleJ=1/3;assignRoles();unlock('rollen');say('Rollenteilung! Ein Drittel des Schwarms sind jetzt Jäger: Sie werden für Abschüsse belohnt. Der Rest sammelt Erz. Jede Rolle hat ihre eigene Auslese. Das Verhältnis stellst du hier im Labor ein.',1)}
 if(k==='rund')say('Rundumsicht! Jetzt kann die Evolution den Sichtwinkel bis 360° aufziehen. Ob sie es tut, hängt davon ab, ob es sich lohnt.');
 if(PARTS.includes(k)){unlockPartMsg(k);seedPart(k);if(k==='laser')S.rules.fire=1;if(!has('brut'))S.pop.forEach(g=>{if(k==='laser')g.d[2]=1})}
 save();hud();checkMis();rerender()}
function buyTier(k){const T=TIERS[k],c=costOf(k);if(S.lv[k]>=T.max||S.ore<c||!canReq(k))return;S.ore-=c;S.lv[k]++;logb(T.name+' Stufe '+S.lv[k]);
 if(k==='pop'){ensurePop();if(has('rollen'))assignRoles();say('Die Brutkammer baut '+(POPS[S.lv.pop]-POPS[S.lv.pop-1])+' neue Schiffe nach dem Vorbild der Besten. Mehr Schiffe, mehr Vielfalt.')}
 if(k==='sens'||k==='neur')say(k==='sens'?'Mehr Sensorstrahlen: mehr Merkmale, mit denen das Netz arbeiten kann. Die alten Gewichte bleiben, die neuen beginnen bei null.':'Mehr Neuronen: mehr Kapazität. Das Netz kann jetzt kompliziertere Zusammenhänge lernen.');
 save();hud();checkMis();rerender()}
function itemHTML(k){const it=SHOP[k],own=has(k),c=costOf(k),ok=canReq(k);
 return`<div class="it ${own?'own':''}"><div class="t"><span>${esc(it.name)}</span><span class="${own?'green':'gold'}">${own?'✓':c+' ◆'}</span></div><div class="d">${esc(it.desc)}</div>${partUse(k)}${own&&MODUP[k]?modHTML(k):''}
 ${own?'':`<button class="sm" data-buy="${k}" ${S.ore<c||!ok?'disabled':''}>${ok?'Kaufen':'Benötigt '+esc((SHOP[it.req]||{}).name)}</button>`}</div>`}
function tierHTML(k){const T=TIERS[k],lv=S.lv[k],mx=lv>=T.max,c=costOf(k),ok=canReq(k);
 return`<div class="it ${mx?'own':''}"><div class="t"><span>${esc(T.name)}</span><span class="${mx?'green':'gold'}">${mx?'max':c+' ◆'}</span></div><div class="d">Jetzt: <b>${T.vals[lv]}${T.unit}</b>${mx?'':' → '+T.vals[lv+1]+T.unit}</div>
 <div class="bar"><i style="width:${lv/T.max*100}%"></i></div>${mx?'':`<button class="sm" data-tier="${k}" ${S.ore<c||!ok?'disabled':''}>${ok?'Ausbauen':'Benötigt '+esc((SHOP[T.req]||{}).name)}</button>`}</div>`}
function modHTML(k){const L=ML(k),mx=L>=MODMAX,c=mx?0:modCost(k);
 return`<div class="modup"><div class="row" style="gap:4px;font-size:12px"><span class="mute">Ausbau</span>${[0,1,2].map(i=>`<span class="pip ${i<L?'on':''}" title="${esc(MODUP[k][i])}"></span>`).join('')}${L?`<span class="mute" style="font-size:11.5px">${esc(MODUP[k].slice(0,L).join(' · '))}</span>`:''}</div>
 ${mx?'<div class="green" style="font-size:12px">voll ausgebaut</div>':`<button class="sm" data-up="${k}" ${S.ore<c?'disabled':''}>Stufe ${L+1}: ${esc(MODUP[k][L])} · ${c} ◆</button>`}</div>`}
function buyMod(k){const L=ML(k),c=modCost(k);if(!has(k)||L>=MODMAX||S.ore<c)return;S.ore-=c;if(!S.mod)S.mod={};S.mod[k]=L+1;logb(SHOP[k].name+' ausgebaut: Stufe '+(L+1));
 sayOnce('mod1','Ausgebaut! Das gilt für jedes Schiff, das dieses Bauteil trägt. Je besser ein Bauteil ist, desto eher lohnt es sich für die Evolution, es einzubauen.');save();hud();rerender()}
function partUse(k){const L=[DRIVES,DEFS,WPNS],idx=L.findIndex(l=>l.some(o=>o.id===k));if(idx<0||!has(k)||!S.pop.length)return'';const oi=L[idx].findIndex(o=>o.id===k);
 const n=S.pop.filter(g=>g.d[idx]===oi).length;return`<div class="use">Im Schwarm: ${n} von ${S.pop.length} Schiffen</div>`}
function bindBuy(root){root.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>buy(b.dataset.buy));root.querySelectorAll("[data-up]").forEach(b=>b.onclick=()=>buyMod(b.dataset.up));root.querySelectorAll('[data-tier]').forEach(b=>b.onclick=()=>buyTier(b.dataset.tier))}

/* ---------- Szenenwechsel ---------- */
function go(s){kobiLeave(SCN,s);$('#game').classList.remove('running','inroom');if(s.startsWith('room:'))$('#game').classList.add('inroom');SCN=s;HIT=[];HOVER=null;cv.style.cursor='';LAY.innerHTML='';$('#hud').style.display='';
 if(s==='hub')hubUI();else if(s.startsWith('room:'))roomUI(s.slice(5));else if(s.startsWith('mini:'))MINI[s.slice(5)].open();}
function rerender(){if(SCN.startsWith('room:'))roomUI(SCN.slice(5));else if(SCN==='hub')hubUI()}
window.onResized=()=>{};

/* ---------- Mutterschiff (Hub) ---------- */
let HOTS=[];
function hubUI(){const sec=SECTORS[S.sector];
 LAY.innerHTML=Object.entries(MODS).map(([k,m])=>U(k)?`<button class="hot" data-mod="${k}">${m.name}${isNew(k)?' <b class="newb">NEU</b>':''}<small>${m.sub}</small></button>`:`<button class="hot locked" data-mod="${k}">🔒 ${m.name}<small>noch beschädigt</small></button>`).join('')+
 `<div class="runhud"><div class="pill">Ziel: <b style="color:var(--ink)">${esc(sec.name)}</b></div>${S.stats.runs>=1?`<button class="sm" id="pilBtn" aria-pressed="${S.pilotOn}" style="${S.pilotOn?'border-color:var(--gold)':''}">🎮 Selbst fliegen: ${S.pilotOn?'an':'aus'}</button>`:''}<button class="go" id="goBtn">▶ Einsatz starten</button></div>`+(S.stats.runs>=1&&!S.seen.rot3d&&SHIP3D.usable()?'<div id="rot3d" class="pill">↔ Ziehen dreht die ARKADIA</div>':'');
 HOTS=[...LAY.querySelectorAll('.hot')];HOTS.forEach(b=>{b.onclick=()=>{const k=b.dataset.mod;if(!U(k)){say(lockMsg(k),1);return}go('room:'+k)};b.onmouseenter=b.onfocus=()=>HOVER=b.dataset.mod;b.onmouseleave=b.onblur=()=>HOVER=null});
 $('#goBtn').onclick=()=>brief();const pb=$('#pilBtn');if(pb)pb.onclick=()=>{S.pilotOn=!S.pilotOn;save();hubUI();say(S.pilotOn?(has('brut')?'Du fliegst mit, in deinem eigenen Schiff. Denk an die Rettungskapseln.':'Du fliegst Schiff 1 selbst. Denk an die Rettungskapseln.'):(has('brut')?'Der Schwarm fliegt allein.':'Schiff 1 fliegt jetzt nach '+(S.pop[0]&&S.pop[0].br==='netz'?'dem Lernnetz.':'seinen Regeln.')))}}
/* Der Schwarm umkreist das Mutterschiff. In 3D kreist er wirklich drumherum, hinten kleiner und verdeckt. */
function orbit3d(t,back){const n=Math.min(S.pop.length,10);for(let i=0;i<n;i++){const g=S.pop[i],at=a=>SHIP3D.project(Math.cos(a)*620,60+Math.sin(a)*150,Math.sin(a)*330),a=t*.15+i/n*Math.PI*2,p=at(a),q=at(a+.02);
 if((p.z<0)!==back)continue;drawShip(g,body(g),p.x,p.y,MS.sc*1.7*p.k*p.k,{thrust:.6,rot:Math.atan2(q.y-p.y,q.x-p.x)+Math.PI/2,alpha:back?.6:1})}}
let hubT=0;
function hubFrame(t){spaceBg(t,.3);const dt=clamp(t-hubT,0,.1);hubT=t;const d3=SHIP3D.usable();
 if(d3){if(MS.d3)orbit3d(t,true);SHIP3D.draw(t,HOVER,dt);MS.d3=1;orbit3d(t,false)}
 else{const n=Math.min(S.pop.length,10),orb=(back)=>S.pop.slice(0,n).forEach((g,i)=>{const a=t*.15+i/n*Math.PI*2;if((Math.sin(a)<0)!==back)return;const x=MS.cx+Math.cos(a)*560*MS.sc,y=MS.cy+Math.sin(a)*215*MS.sc;
   drawShip(g,body(g),x,y,MS.sc*(back?1.2:1.9),{thrust:.5,rot:Math.cos(a)>0?.6:-.6,alpha:back?.45:1})});
  Object.assign(MS,msLayout());orb(true);drawMothership(t,HOVER);orb(false)}
 const vis=!d3||SHIP3D.facing();HIT=[];HOTS.forEach(b=>{const k=b.dataset.mod,p=d3?SHIP3D.pos(k):modPos(k);b.style.left=Math.round(p.x)+'px';b.style.top=Math.round(p.y)+'px';b.style.opacity=vis?'':'0';b.style.pointerEvents=vis?'':'none';if(vis)HIT.push({...(d3?SHIP3D.rect(k):modRect(k)),k,f:()=>go('room:'+k)})})}
const cvXY=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
cv.addEventListener('pointerdown',e=>{if(SCN==='hub'&&SHIP3D.usable()){SHIP3D.down(...cvXY(e));try{cv.setPointerCapture(e.pointerId)}catch(_){}}});
window.addEventListener('pointermove',e=>{if(SCN==='hub'){SHIP3D.move(...cvXY(e));if(SHIP3D.drag.on&&SHIP3D.drag.moved){cv.style.cursor='grabbing';HOVER=null;const h=$('#rot3d');if(h){h.remove();S.seen.rot3d=1}}}});
for(const ev of['pointerup','pointercancel'])window.addEventListener(ev,()=>SHIP3D.up());
cv.addEventListener('mousemove',e=>{if(SCN!=='hub'||SHIP3D.drag.on)return;const[mx,my]=cvXY(e);const h=HIT.find(h=>mx>=h.x&&mx<=h.x+h.w&&my>=h.y&&my<=h.y+h.h);HOVER=h?h.k:null;cv.style.cursor=h?'pointer':SHIP3D.usable()?'grab':''});

/* ---------- Einsatz ---------- */
function ensureMine(){if(!S.mine){S.mine=newGenome(Math.random,true);S.mine.fam='Eigen'}S.mine.d=[0,has('schild')?2:has('panzer')?1:0,has('laser')?1:0];return S.mine}
function startRun(opt={}){ensurePop();const holo=!!opt.holo,pil=!holo&&S.pilotOn;
 const seed=holo?101:Math.floor(Math.random()*1e9);
 const easy=!holo&&!has('brut')?(S.stats.runs<3?.5:S.stats.runs<6?.75:1):1; // Schonwellen am Anfang: weniger Meteoriten
 RUN=makeWorld(seed,S.sector,S.pop,{render:true,easy,heat:holo?holoHeat():undefined,mode:holo?'holo':'real',pilot:pil,mine:pil&&has('brut')?ensureMine():null});RUN.me=RUN.ships.find(s=>s.mine)||null;PIL.auto=1;PIL.fire=0;kobiLeave(SCN,'run');RUN.holo=holo;RUN.shields=holo?0:(S.next.shields||1);if(!holo)S.next.shields=0;
 if(!holo)RUN.set=snapSet();RUN.practice=!holo&&S.stats.runs<2&&S.pilotOn;if(RUN.practice)setTimeout(()=>say(S.stats.runs===0?'Das ist ein Übungsflug. Wirst du getroffen, kostet das noch keine Rettungskapsel. Probier aus, wie sich das Schiff steuert!':'Letzter Übungsflug. Ab dem nächsten Mal kostet ein Treffer eine Rettungskapsel.',1),300);RSEL=RUN.me||RUN.ships[0];SPEED=1;RACC=0;SCN='run';HIT=[];$('#game').classList.add('running');
 LAY.innerHTML=`<div class="runhud"><button class="sm" data-sp="1">1×</button><button class="sm" data-sp="2">2×</button><button class="sm" data-sp="4">4×</button><button class="sm" id="skip">⏭ Ende</button>
 ${holo?'<button id="back">Zurück ins Labor</button>':`<button class="cy" id="nsBtn">🛡 Notschild (<span id="nsN">${RUN.shields}</span>)</button>`}</div>`;
 LAY.querySelectorAll('[data-sp]').forEach(b=>b.onclick=()=>{SPEED=+b.dataset.sp;markSp()});markSp();
 $('#skip').onclick=()=>{while(!RUN.done){stepWorld(RUN);recFrame(RUN)}};
 if(holo)$('#back').onclick=()=>{RUN=null;go('room:lab')};
 else $('#nsBtn').onclick=notschild;
 if(!holo&&RUN.me&&S.pods===0)say('Achtung: keine Rettungskapsel mehr. Wenn dein Schiff getroffen wird, ist alles vorbei. Im Hangar kannst du eine bauen, oder du lässt den Schwarm allein fliegen.',1);
 if(!holo){if(RUN.me&&!S.seen.pil1){S.seen.pil1=1;KQ.length=0;KCUR=null;say('Du fliegst das Schiff mit dem gelben Ring. '+(TOUCH()?'Leg den Finger aufs Spielfeld und zieh: Das Schiff folgt ihm.':'Pfeiltasten oder WASD, oder halte die Maustaste gedrückt: Dann fliegt es zum Mauszeiger.')+' Wirst du getroffen, kostet das eine Rettungskapsel.',1)}
  else if(!S.seen.sel1&&RUN.ships.length>1){S.seen.sel1=1;say(TOUCH()?'Tipp ein Schiff an, dann siehst du seine Sensorstrahlen. Wird es eng, tippe auf „Notschild“: Er schützt kurz alle Schiffe.':'Klick ein Schiff an. Rechts siehst du dann seine Sensoren und wie es entscheidet. Mit der Leertaste zündest du den Notschild.',1)}
  else if(S.sector===2&&!S.seen.sturm1){S.seen.sturm1=1;say('Seitensturm voraus. Bisher kam alles von oben. Mal sehen, ob unsere Sensoren nach der Seite schauen …',1)}
  else if(RUN.final)say('Die letzten Fähren! Ich messe etwas Großes. Das Flaggschiff der Kaperer stellt sich in den Weg. Alle Waffen darauf, und haltet die Fähren frei!',1);
  else if(RUN.fer&&!S.seen.heim1){S.seen.heim1=1;say('Die Fähren haben keine Waffen. Unser Schwarm muss Drohnen und Meteoriten von ihnen fernhalten. Wird eine Fähre zu oft getroffen, dreht sie um. Den Menschen passiert nichts, wir holen sie beim nächsten Mal. Der Notschild schützt auch Fähren.',1)}
  else if(S.brain==='plan'&&S.flag.planTrain>=.85)say('Der Flugplan war im Holodeck fast perfekt. Jetzt der echte Test …',1);
  else if(Math.random()<.35)say(pick(['Schwarm startet. Ich zähle mit.','Viel Glück, kleine Schiffe!','Achtung, Meteoriten! Das war ein Witz. Oder doch nicht.','Ich habe die Wahrscheinlichkeit berechnet. Ich verrate sie lieber nicht.']))}}
function markSp(){LAY.querySelectorAll('[data-sp]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.sp===SPEED));LAY.querySelectorAll('[data-sp]').forEach(b=>b.style.borderColor=+b.dataset.sp===SPEED?'var(--cyan)':'')}
function notschild(){if(!RUN||RUN.holo||RUN.shields<=0||RUN.done)return;RUN.shields--;RUN.shieldAll=2.2;const n=$('#nsN');if(n)n.textContent=RUN.shields;sayOnce('ns','Notschild! Zwei Sekunden lang ist der ganze Schwarm geschützt.')}
document.addEventListener('keydown',e=>{if(SCN==='run'&&e.code==='Space'){e.preventDefault();notschild()}if(e.key==='Escape'&&$('.center.menuov')){$('.center.menuov').remove()}});
const KEYS={};let PDOWN=null;const TOUCH=()=>matchMedia('(pointer:coarse)').matches;
document.addEventListener('keydown',e=>{if(SCN!=='run')return;const k=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d'].includes(k)){KEYS[k]=1;e.preventDefault()}});
document.addEventListener('keyup',e=>{KEYS[e.key.toLowerCase()]=0});window.addEventListener('blur',()=>{for(const k in KEYS)KEYS[k]=0});
const ptrPos=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left-VIEW.ox)/VIEW.sc,y:(e.clientY-r.top-VIEW.oy)/VIEW.sc}};
const ptrT=e=>{const p=ptrPos(e);if(e.pointerType==='touch')p.y-=60/VIEW.sc;return p}; // Finger verdeckt sonst das Schiff
cv.addEventListener('pointerdown',e=>{if(SCN==='run'&&RUN&&RUN.me)PDOWN=ptrT(e)});cv.addEventListener('pointermove',e=>{if(PDOWN)PDOWN=ptrT(e)});
window.addEventListener('pointerup',()=>{PDOWN=null});cv.addEventListener('pointerleave',()=>{PDOWN=null});
function pilotCtl(s){const k=KEYS;let ox=(k.arrowright||k.d?1:0)-(k.arrowleft||k.a?1:0),oy=(k.arrowdown||k.s?1:0)-(k.arrowup||k.w?1:0);
 if(!ox&&!oy&&PDOWN){ox=clamp((PDOWN.x-s.x)/45,-1,1);oy=clamp((PDOWN.y-s.y)/45,-1,1)}PIL.ox=ox;PIL.oy=oy}
const panelW=()=>CW>=900?Math.min(270,Math.max(220,CW*.2)):0;
let KOBIBAND=88; // unten frei für KOBI und die Knöpfe, damit nichts das Spielfeld verdeckt
function runFrame(dt){const ph=document.body.classList.contains('ph');KOBIBAND=ph?(innerHeight>innerWidth?48:4):88;const w=RUN,pw=panelW(),top=ph?Math.ceil($('#hud').getBoundingClientRect().bottom)+3:Math.max(54,Math.ceil($('#hud').getBoundingClientRect().bottom)+6);fitView(top,KOBIBAND,pw);if(ph&&innerHeight<innerWidth){VIEW.ox=Math.max(VIEW.ox,CW-W*VIEW.sc-122);const l=Math.floor(VIEW.ox)-8;if(l!==runFrame.l)document.documentElement.style.setProperty('--fx',(runFrame.l=l)+'px')} // Handy quer: Feld nach rechts, links bleibt Platz für KOBI
 // Spielfeld beginnt unter der Kopfleiste
 const turn=ph&&innerHeight>innerWidth&&w.me&&w.me.alive&&!document.body.classList.contains('rotok'); // Hinweis „quer halten“ liegt davor: Flug wartet
 if(!w.done&&!turn){RACC+=dt*SPEED;let n=0;while(RACC>=DT&&n<12&&!w.done){if(w.me&&w.me.alive)pilotCtl(w.me);stepWorld(w);recFrame(w);RACC-=DT;n++}w.ex=RACC}
 if(!w.holo&&!S.seen.kaper&&w.haz.some(h=>h.k==='sh')&&w.sec.id==='guertel'){S.seen.kaper=1;say('Kaperschiffe! Sie schießen auf unsere Schiffe. Ausweichen oder abschießen: Sie tragen 3 Kristalle.',1)}
 if(!w.holo&&!S.seen.esc&&w.haz.some(h=>h.esc&&h.y>40)){S.seen.esc=1;say('Siehst du den Ring aus kleinen Meteoriten? Da steckt Erz drin. Nur wer genau fliegt, kommt heran.')}
 for(const ev of w.ev){if(ev.k==='die'&&!w.holo&&!ev.s.mine){if(!S.seen.die1){S.seen.die1=1;say(S.brain==='regel'?'Autsch. Unsere Regeln kannten diese Situation nicht.':'Ein Schiff verloren. Seine Baupläne gehen nicht weiter. So funktioniert Auslese.')}}
  if(ev.k==='die'&&ev.s.mine&&!w.holo&&w.practice){w.practiceHit=1;KQ.length=0;KCUR=null;say('Getroffen! Zum Glück nur ein Übungsflug, deine Kapseln sind alle noch da. Tipp: Bleib eher unten, weich früh zur Seite aus und jag nicht jedem Kristall hinterher.',1)}
  else if(ev.k==='die'&&ev.s.mine&&!w.holo){if(S.pods>0){S.pods--;w.podUsed=1;hud();save();KQ.length=0;KCUR=null;
    say('Treffer! Rettungskapsel ausgelöst, ich hole dich zurück. '+(S.pods?'Noch '+S.pods+(S.pods===1?' Kapsel.':' Kapseln.'):'Das war die letzte Kapsel! Beim nächsten Treffer ist es vorbei.')+(w.ships.some(s=>s.alive&&!s.mine)?' Die anderen fliegen weiter.':''),1)}
   else{S.over=1;save();w.done=true;w.ended=true;setTimeout(showGameOver,900)}}
  if(!w.holo&&ev.k==='ferback'){sayOnce('fback','Eine Fähre dreht um. Keine Sorge, den Menschen geht es gut. Sie warten auf den nächsten Flug.')}
  if(!w.holo){if(ev.k==='boss')say(ev.n==='Flaggschiff'?'Das Flaggschiff! Es zielt auf die Fähren. Haltet es auf!':ev.n==='Wächter'?'Da ist er: der Wächter! Alle Waffen auf ihn!':'Endboss: '+ev.n+'! Haltet durch!',1);if(ev.k==='mini')say('Achtung, Miniboss: '+ev.n+'!');if(ev.k==='bossdown')say(ev.n.toUpperCase()+' IST BESIEGT!',1);if(ev.k==='minidown')say(ev.n+' zerstört! Sammelt die Trümmer ein.')}}w.ev.length=0;
 if(RSEL&&!RSEL.alive){let b=null;for(const s of w.ships)if(s.alive&&(!b||s.ore+s.kills>b.ore+b.kills))b=s;RSEL=b}
 drawWorld(w,tNow,RSEL,w.holo);if(pw&&RSEL)drawRunPanel(w,RSEL,CW-pw-6,top,pw,CH-top-KOBIBAND);
 // Kopfzeile im Feld
 const v=VIEW,alive=w.ships.filter(s=>s.alive).length,cr=w.ships.reduce((a,s)=>a+(s.alive?s.ore:0),0);
 cx.fillStyle='rgba(0,0,0,.45)';cx.fillRect(v.ox,v.oy,W*v.sc,4);cx.fillStyle=w.holo?'#3fe0cf':'#e8743f';cx.fillRect(v.ox,v.oy,W*v.sc*Math.min(1,w.t/w.T),4);
 cx.font=ph?'600 11px "IBM Plex Sans",sans-serif':'600 14px "IBM Plex Sans",sans-serif';cx.fillStyle='#f3ecf7';{const sek=Math.max(0,Math.ceil(w.T-w.t))+' s',lg=`${w.holo?'HOLODECK · Trainingswelle 1':w.sec.name+' · Gefahrenstufe '+w.heat}   ·   Schiffe ${alive}/${w.ships.length}   ·   ${w.fer?`Fähren gelandet ${w.landed}/${w.fer.length}`:`Kristalle an Bord ${cr}`}   ·   ${sek}`;
  cx.fillText(cx.measureText(lg).width<W*v.sc-20?lg:`${w.holo?'Holodeck':w.sec.name+' · Stufe '+w.heat}  ·  ${alive}/${w.ships.length} Schiffe  ·  ${w.fer?`Fähren ${w.landed}/${w.fer.length}`:'◆ '+cr}  ·  ${sek}`,v.ox+10,v.oy+22)}
 if(RSEL&&RSEL.alive){cx.fillStyle='#f2c14e';cx.font=ph?'600 11px "IBM Plex Sans",sans-serif':'600 13px "IBM Plex Sans",sans-serif';cx.fillText((RSEL.mine?'Du: ':'Kamera: ')+shipName(RSEL.g)+' · '+RSEL.ore+(RSEL.ore===1?' Kristall':' Kristalle'),v.ox+10,v.oy+(ph?36:42))}
 if(w.done&&!w.ended){w.ended=true;setTimeout(()=>w.holo?holoWatchEnd():endRun(),500)}}
cv.addEventListener('click',e=>{const r=cv.getBoundingClientRect(),mx=e.clientX-r.left,my=e.clientY-r.top;
 if(SCN==='run'&&RUN){const x=(mx-VIEW.ox)/VIEW.sc,y=(my-VIEW.oy)/VIEW.sc;let b=null,bd=50*50;for(const s of RUN.ships)if(s.alive){const d=(s.x-x)**2+(s.y-y)**2;if(d<bd){bd=d;b=s}}if(b){RSEL=b;sayOnce('rays','Die Linien sind die Sensorstrahlen. Gelb heißt: Gefahr erkannt. Diese Werte gehen ins Gehirn des Schiffs.')}}
 else if(SCN==='hub'&&SHIP3D.drag.moved)SHIP3D.drag.moved=false; // das war Drehen, kein Klick
 else for(const h of HIT)if(mx>=h.x&&mx<=h.x+h.w&&my>=h.y&&my<=h.y+h.h){h.f();break}});
function showGameOver(){RUN=null;KQ.length=0;KCUR=null;$('#kbub').classList.add('hide');const o=document.createElement('div');o.className='center';o.style.background='rgba(20,0,6,.82)';
 o.innerHTML=`<div class="pane box" role="dialog" aria-label="Spielende" style="border-color:var(--coral)"><div class="hd" style="letter-spacing:.16em;font-size:12px;color:var(--coral)">SIGNAL VERLOREN</div>
 <div class="big" style="margin:6px 0 10px">Keine Rettungskapsel mehr</div>
 <p>Dein Schiff ist zerbrochen, und diesmal war keine Kapsel mehr da. Die ARKADIA treibt weiter durch den Trümmergürtel. KOBI sendet noch eine Weile Funksprüche ins Leere.</p>
 <p class="mute">Einsätze: ${S.stats.runs} · Generationen: ${S.gen} · Erz geliefert: ${S.stats.oreTotal} · Aufträge erfüllt: ${S.mis}</p>
 <p>Merke für das nächste Mal: Je früher dein Schwarm ohne dich fliegen kann, desto weniger musst du selbst riskieren.</p>
 <button class="go" id="goNew">Neues Spiel</button></div>`;LAY.innerHTML='';LAY.appendChild(o);$('#goNew').onclick=()=>{localStorage.removeItem(KEY);location.reload()};$('#goNew').focus()}
function holoWatchEnd(){RUN=null;go('room:lab')}

function endRun(){if(S.over)return showGameOver();KQ.length=0;const w=RUN,ns=w.ships.length,sw=w.ships.filter(s=>!s.extra),fits=sw.map(s=>fitOf(s,w)),surv=w.ships.filter(s=>s.alive),me=w.me;
 const cr=surv.reduce((a,s)=>a+s.ore,0)+Math.floor(w.ships.filter(s=>!s.alive).reduce((a,s)=>a+s.ore,0)*.5),kills=w.kills;
 let ore=Math.round((cr*1.6+surv.length)*w.sec.mult*w.hk.ore*(w.brain==='regel'&&S.cls?CLS[S.cls].rule:1)*(has('raff')?1.5:1)*(S.next.double?2:1))+(w.bossDone?(w.sec.id==='zone'?200:120):0)+(w.miniDone?40:0)+(w.fer?w.landed*40:0);
 S.next.double=false;S.ore+=ore;S.stats.runs++;S.stats.oreTotal+=ore;S.lastFit=fits;
 // Gefahrenstufe: Wer die Hälfte zurückbringt, schaltet die nächste Stufe frei. Mit „automatisch steigern“ geht es gleich dort weiter.
 if(!S.heat)S.heat={};if(!S.heatMax)S.heatMax={};const hid=w.sec.id,h0=w.heat,hm0=Math.max(S.heatMax[hid]||0,S.heat[hid]||0),cap=has('brut')?HEATMAX:HEATPRE,okRun=surv.length/ns>=.5;
 const hm=okRun&&h0>=hm0?Math.min(cap,hm0+1):hm0;S.heatMax[hid]=hm;S.autoHeatChg=null;if(S.autoHeat!==false){const hb=S.heat[hid]||0;setTimeout(()=>{const ha=S.heat[hid]||0;if(ha!==hb)S.autoHeatChg={from:hb,to:ha}},0)}if(S.autoHeat!==false&&(!w.fer||S.flag.heim))S.heat[hid]=okRun?Math.min(hm,h0+1):surv.length===0?Math.max(0,h0-1):h0;
 const bi=fits.indexOf(Math.max(...fits)),champ=sw[bi],edge=w.ships.reduce((a,s)=>a+s.edge/w.T,0)/ns;
 S.last={surv:surv.length,n:ns,ore,sec:S.sector,brain:w.brain,boss:w.bossDone,cr,rb:Math.max(0,...w.ships.filter(s=>s.alive&&!s.mine).map(s=>s.ore))};
 if(w.rec&&w.rec.length){REC=REC.concat(w.rec).slice(-2000);saveRec()}
 S.hist.push({gen:S.gen,kind:'real',surv:surv.length/ns,ore,sec:S.sector,brain:w.brain});if(S.hist.length>300)S.hist.splice(0,S.hist.length-300);
 if(w.bossDone&&w.sec.id==='zone')S.flag.boss=1;
 const notes=[],key=[],imp=(p,t)=>key.push({p,t});let hint=null,epi=false; // key: wichtige Meldungen (höchste Zahl zuerst), notes: Einzelheiten
 if(w.fer){const b0=S.resc||0;S.resc=Math.min(PEOPLE,b0+w.landed*SEATS);const left=PEOPLE-S.resc,z=v=>v.toLocaleString('de-DE');
  if(left<=0&&!S.flag.heim){S.flag.heim=1;epi=true;logb('Alle 2.400 an Bord. KOBI empfängt ein Signal aus der Tiefe des Planeten.')}
  imp(100,b0>=PEOPLE?`${w.landed} von ${w.fer.length} Fähren sind sicher gelandet.`:left<=0?`Alle ${z(PEOPLE)} Menschen sind an Bord!`:`${w.landed} von ${w.fer.length} Fähren gelandet, ${z(S.resc-b0)} Menschen gerettet. Es fehlen noch ${z(left)}.`+(surv.length?'':' Als kein Schiff mehr übrig war, mussten die restlichen Fähren umdrehen.'));
  if(left>0)hint=w.landed>=w.fer.length*.75?null:!has('fpanz')?'Auf der Brücke kannst du die Fähren panzern. Dann halten sie 5 statt 3 Treffer aus.':has('reward')&&S.rw.kill<1.2?'Abschüsse in der Nähe einer Fähre zählen doppelt. Stell die Belohnung für Abschüsse höher, dann lernt der Schwarm, die Fähren zu verteidigen.':'Trainiere den Schwarm im Holodeck. Als Ziel ist der Rettungsplanet eingestellt, dort üben auch die Fähren mit.'}
 if(S.jam&&S.jam.runs>0&&S.jam.sec===w.secIdx){S.jam.runs--;notes.push(S.jam.runs?`KOBIs Störsender läuft noch ${S.jam.runs} ${S.jam.runs===1?'Einsatz':'Einsätze'}.`:'KOBIs Störsender ist jetzt leer.')}
 const stuck=isM('nest')&&w.secIdx===1&&surv.length<ns/2||isM('sturm')&&w.secIdx===2&&surv.length<ns/2||isM('zone')&&w.secIdx===3&&!w.bossDone;
 if(stuck){if(!S.helpN)S.helpN={};const n=S.helpN[w.secIdx]=(S.helpN[w.secIdx]||0)+1;
  if(n>=2&&n<4)hint=w.brain!=='netz'?'Hier hilft nur ein Gehirn, das auf Gegner reagiert. Stell im Labor auf „Neuronetz“.':!S.pop.some(g=>g.d[2])&&!has('laser')?'Ohne Waffen kommt hier kaum jemand durch. Im Maschinenraum gibt es den Bordlaser.':`Trainiere im Holodeck. Als Ziel ist ${w.sec.name} eingestellt, dort übt der Schwarm genau diese Gegner und verliert kein Schiff.`}
 if(!S.medal)S.medal={};let medNew=null;if(!w.holo){let md=S.medal[hid]||0;const sr=surv.length/ns;
  while(md<MEDALS.length&&h0>=MEDALS[md].h&&sr>=MEDALS[md].s){const M=MEDALS[md],bon=Math.round(M.o*w.sec.mult);ore+=bon;S.ore+=bon;S.stats.oreTotal+=bon;medNew=M;md++;
   imp(60,`${M.n}-Medaille im ${w.sec.name}! Gefahrenstufe ${M.h}, und ${pct(sr)} der Flotte sind zurück. Belohnung: +${bon} Erz.`)}S.medal[hid]=md}
 // Regelphase: deutliche Hinweise nach jedem Drohnenflug, ab dem 3. Versuch der Weg zum Lernkern
 if(!has('brut')&&(S.mis===1||S.mis===2)&&w.ships.some(s=>s.br==='regel')&&!MIS[S.mis].chk()){S.ruleRuns=(S.ruleRuns||0)+1;
  const RH=['Tipp für die Drohnen: Dreh im Labor den ersten Regler („Ausweichen ab“) hoch. Dann weicht sie früher aus.','Tipp: „Erz einsammeln im Umkreis“ nicht zu groß. Wer jedem Kristall hinterherjagt, fliegt in Meteoriten.','Tipp: Klick im Einsatz auf eine Drohne. Rechts steht, welche Regel gerade greift: ausweichen, Erz oder Mitte.','Zu gefährlich draußen? Auf der Brücke kannst du die Gefahrenstufe senken.'];
  hint=S.ruleRuns>=3&&!has('kern')?'Ehrlich gesagt: Gegen die Kaperer kommen starre Regeln nicht an. Du musst die Drohnen-Aufträge nicht schaffen. Kauf im Labor den Lernkern, dann lernt ein Netz aus deinen eigenen Flügen.':RH[(S.ruleRuns-1)%RH.length]}
 if(!has('brut')&&S.mis<=3){const lost=w.ships.filter(s=>!s.alive&&s.br==='regel');if(lost.length)imp(55,lost.map(s=>shipName(s.g)).join(' und ')+(lost.length>1?' wurden':' wurde')+' zerstört. Regelschiffe tun nur, was ihre Regeln sagen. Tipp: Klick im Einsatz ein Regelschiff an und schau rechts, welche Regel gerade greift. Im Labor kannst du einstellen, dass es früher und kräftiger ausweicht.')}
 if(me)imp(50,(me.alive?`Du hast ${me.ore} ${me.ore===1?'Kristall':'Kristalle'} sicher zurückgebracht.`:`Dein Schiff wurde getroffen, mit ${me.ore} ${me.ore===1?'Kristall':'Kristallen'} an Bord. ${me.ore?'Die Hälfte davon ist verloren. ':''}${w.practiceHit?'Übungsflug: Keine Kapsel verloren.':`Eine Rettungskapsel hat dich zurückgebracht, ${S.pods?'noch '+S.pods+' übrig':'das war die letzte'}.`}${S.pods<2?' Im Hangar kannst du neue Kapseln bauen.':''}`)+(has('kern')&&w.rec?` Der Lernkern hat ${w.rec.length} neue Flugbeispiele aufgezeichnet (insgesamt ${REC.length}).`:''));
 if(hm>hm0)imp(30,`Gefahrenstufe ${hm} freigeschaltet. `+(hm===2?'Ab jetzt tauchen Kaperschiffe auf, die auf deine Schiffe schießen.':hm===3?'Das Erz fliegt jetzt oft in einem Ring aus kleinen Meteoriten. Wer es holen will, muss genau fliegen.':hm===4?'Jetzt kommen auch Jagddrohnen.':hm>=cap&&!has('brut')?'Höher geht es erst mit einem Schwarm, der selbst lernt.':`Mehr und schnellere Meteoriten, mehr Gegner. Dafür gibt es +${Math.round((heatK(hm).ore-1)*100)} % Erz.`));
 else if(!okRun&&S.autoHeat!==false&&surv.length===0&&h0>0)notes.push(`Totalverlust: Die Gefahrenstufe sinkt auf ${S.heat[hid]}.`);
 if(!has('brut')&&w.ships.some(s=>s.br==='regel')&&h0>=2&&surv.length/ns<.67)imp(57,'Deine Regelschiffe kommen nicht mehr hinterher. Das liegt nicht nur an den Reglern: Die Schiffe schauen nur nach vorn und sehen Meteoriten von der Seite zu spät. Für jede neue Gefahr bräuchte es eine neue Regel. Auf der Brücke kannst du die Gefahrenstufe wieder senken.');
 if(w.brain!=='plan'&&edge>.25)imp(45,`Die Schiffe haben ${pct(edge)} der Zeit am Rand verbracht. Dort gibt es kein Erz und keine Punkte. Wer sich versteckt, wird von der Evolution aussortiert.`);
 if(has('brut')&&w.brain!=='regel'&&S.pop.length>=8&&!S.flag.famNote){const fams=new Set(S.pop.map(g=>g.fam)).size;if(fams<=2&&(S.flag.famNote=1))imp(48,'Fast der ganze Schwarm stammt von '+(fams===1?'einer einzigen Familie':'zwei Familien')+' ab. Wenig Vielfalt heißt: Neue Ideen entstehen nur noch durch Mutation. Mehr Mutation im Labor bringt frischen Wind.')}
 if(w.sec.id==='sturm'&&has('scan')&&!S.flag.drift&&!S.flag.driftNote){S.flag.driftNote=1;imp(85,'Der Scanner hat im Seitensturm versagt: Kein einziger Erzbrocken wurde erkannt. Im Eis sieht alles anders aus als im Trümmergürtel, wo er trainiert wurde. Beim Scanner-Training (Bordaufgabe, Logbuch) kannst du ihn nachtrainieren.')}
 if(w.bossDone)notes.push(w.bossName+' besiegt! Das bringt einen großen Erzbonus.');if(w.miniDone)notes.push('Miniboss abgeschossen: +40 Erz Bonus.');
 // Flugplan ehrlich vergleichen: derselbe beste Plan in der geübten Welle und in 10 neuen Wellen
 if(w.brain==='plan'&&S.flag.planTrain>=.85){const o={mode:'holo',heat:S.flag.planHeat??h0},e=evalSet(trainSeeds(),w.secIdx,S.pop,o),b=e.surv.indexOf(Math.max(...e.surv)),nw=evalSet(Array.from({length:10},()=>1000+Math.floor(Math.random()*1e6)),w.secIdx,[S.pop[b]],o).surv[0],g=gVal('plan');S.flag.planReal=nw;
  imp(95,`Ich habe unseren besten Flugplan nachgerechnet. In der geübten Welle hält er ${pct(e.surv[b])} der Zeit durch. In 10 neuen Wellen schafft derselbe Plan nur ${pct(nw)}. `+(nw<e.surv[b]-.15?(g===1?'Dein Tipp war richtig! ':g!=null?'Das hattest du anders getippt. Genau dafür prüft man nach. ':'')+'Er hat eine einzige Welle auswendig gelernt. Das ist Overfitting.':'Diesmal hatte er Glück. Ohne Sensoren kann er auf neue Meteoriten aber nicht reagieren.'))}
 let co=null;if(w.sec.drone||w.sec.shoot||w.heat>=2){co=coevolve(w);if(co.dr>0||co.sh>0){const neu=!S.know.coevo;unlock('coevo');imp(neu?80:20,'Die Gegner haben dazugelernt: '+(co.dr!=null?'Drohnen '+(co.dr>=0?'+':'')+co.dr+' % ':'')+(co.sh!=null?'Schützen '+(co.sh>=0?'+':'')+co.sh+' %':'')+'. Wer viel trifft, vermehrt sich. Co-Evolution!')}}
 const deadS=w.ships.filter(s=>!s.alive),causes={};deadS.forEach(s=>{const c=s.cause||'met';causes[c]=(causes[c]||0)+1});
 const evo=has('brut')&&w.brain!=='regel';let traits=[];
 if(evo&&surv.length&&deadS.length&&!me){const T=[['kleiner','größer',0],['schwächer motorisiert','schubstärker',1],['träger','wendiger',2],['kurzsichtiger','weitsichtiger',6],['mit engerem Blick','mit breiterem Blick',7]];
  traits=T.map(([lo,hi,k])=>{const a=surv.reduce((q,s)=>q+s.g.m[k],0)/surv.length,b=deadS.reduce((q,s)=>q+s.g.m[k],0)/deadS.length;return{t:a>b?hi:lo,d:a-b}}).filter(x=>Math.abs(x.d)>.06).sort((x,y)=>Math.abs(y.d)-Math.abs(x.d)).slice(0,2)}
 let evolved=false;const champName=shipName(champ.g);
 if(evo){if(!S.champs)S.champs=[];S.champs.push({id:champ.g.id,par:(champ.g.par||[]).slice(),fam:champ.g.fam,n:champ.g.n,born:champ.g.born,gen:S.gen,name:champName,m:Array.from(champ.g.m,v=>Math.round(v*1000)/1000),d:champ.g.d.slice(),f:Math.round(fits[bi]*100)/100,alive:champ.alive,ore:champ.ore,sec:w.sec.name});if(S.champs.length>24)S.champs.shift()}
 if(evo&&(champ.b.hull>4||sizeCls(champ.g.m)))imp(38,`Der Champion ${champName} ist ${sizeCls(champ.g.m)==='Riese'?'ein Riese mit großen Sensoren':sizeCls(champ.g.m)==='Winzling'?'ein Winzling, kaum zu treffen':'eine Sonderform: '+HULLS[champ.b.hull]+' ('+HULLD[champ.b.hull][0]+')'}${champ.b.hull>4&&sizeCls(champ.g.m)?' in Form '+HULLS[champ.b.hull]:''}. So ein Sprung kommt selten vor.`);
 if(U('holo')&&w.brain!=='regel'){const rr=S.hist.filter(h=>h.kind==='real').slice(-3),hr=S.hist.slice(-6).filter(h=>h.kind==='holo').length;S.flag.hh=(S.flag.hh||0)+1;
  if(rr.length===3&&rr.every(h=>h.surv<.5)&&hr===0&&S.flag.hh>=3){S.flag.hh=0;hint=hint||'Der Schwarm kommt in echten Einsätzen kaum voran. Ein Einsatz ist nur eine Generation, und die ist vom Zufall geprägt. Im Labor, Reiter Holodeck, trainierst du 10 Generationen in Sekunden und ohne Verluste. Danach klappt der echte Einsatz meist viel besser.'}}
 if(evo&&champ.b.lay)imp(35,`Der Champion ${champName} ist ein Mutant: Düsen ${LAYS[champ.b.lay].n}. ${LAYS[champ.b.lay].d}. Hier war das offenbar ein Vorteil.`);
 if(evo&&S.wahlLast&&S.wahlLast.gen===S.gen){const a=[],b=[];sw.forEach((s,i)=>(s.g.pk?a:b).push(fits[i]));S.wahlLast=null;
  if(a.length&&b.length){const av=x=>x.reduce((q,v)=>q+v,0)/x.length,ma=av(a),mb=av(b);S.wahlRes=(S.wahlRes||[]).concat([ma>mb?1:0]).slice(-10);
   imp(42,`Deine Zuchtwahl: Die ${a.length} Kinder deiner Wunsch-Eltern bekamen im Schnitt ${f1(ma)} Punkte, die übrigen Schiffe ${f1(mb)}. `+(ma>mb*1.08?'Gutes Auge!':ma<mb*.92?'Diesmal hätte die Natur besser gewählt. Die Bewertung sieht Dinge, die man einem Schiff nicht ansieht.':'Kaum ein Unterschied. Ein einzelner Einsatz ist auch viel Zufall.'))}}
 if(surv.length/ns>S.stats.best)S.stats.best=surv.length/ns;
 logb(`${w.sec.name}: ${surv.length}/${ns} zurück, +${ore} Erz`);
 const fin=()=>{if(evo){evolve(fits);S.gen++;evolved=true;makroTip()}
  const ev=evalRun(w,sw,fits,surv.length/ns,ore,evolved);
  let lern=null;if(evolved&&S.pre&&!S.pre.ok&&w.brain==='netz'){const P=S.pre,sr=surv.length/ns;P.h.push(Math.round(sr*100)/100);if(P.h.length>1&&sr>=P.s){P.ok=1;S.ore+=30;ore+=30;S.stats.oreTotal+=30;lern='ok'}else if(P.h.length<=12)lern='an'}
  const help=stuck&&S.helpN[w.secIdx]>=4&&S.helpN[w.secIdx]-((S.helpAt||{})[w.secIdx]??-9)>=3;
  const mis0=S.mis,R={w,ns,surv:surv.length,ore,kills,champName,champ,evolved,notes,key,hint,edge,causes,traits,medNew,ev,lern,help};
  save();hud();checkMis();R.misNew=S.mis>mis0;if(epi){KQ.length=0;KCUR=null;nextSay();storyEnd(()=>showResult(R))}else showResult(R)};
 if(evo&&!w.holo&&!epi&&U('wahl')&&S.wahlOn!==false&&sw.length>=3){save();return showWahl(w,sw,fits,fin)}
 fin()}

/* Sammlung der Bauformen: Jede neue Form im Schwarm wird festgehalten */
const newForms=()=>HULLS.map((_,i)=>i).filter(i=>i>4&&!(S.forms&&S.forms[i]!=null));
function findForms(){if(!has('brut'))return;if(!S.forms)S.forms={};for(const g of S.pop){const h=hullOf(g.m);if(S.forms[h]!=null)continue;S.forms[h]=S.gen;if(h<5)continue;const n=Object.keys(S.forms).length;S.ore+=15;hud();toast(`Neue Bauform: ${HULLS[h]} · +15 Erz · ${n} von ${HULLS.length}`);logb('Neue Bauform entdeckt: '+HULLS[h]);
  const mult=TRAINING?'':' Alle entdeckten Formen findest du im Logbuch unter „Bauformen“.';say(`Eine Makromutation! ${shipName(g)} ist jetzt eine ganz neue Bauform: ${HULLS[h]}. Vorteil: ${HULLD[h][0]}. Nachteil: ${HULLD[h][1]}. Ob sich das lohnt, zeigt die Auslese.`+mult)}}
function formsHTML(){const F=S.forms||{},n=Object.keys(F).length;return`<p class="mute" style="margin:0 0 8px;font-size:13px">Entdeckt: <b class="gold">${n} von ${HULLS.length}</b>. Die ersten fünf Formen gehen fließend ineinander über. Sonderformen entstehen nur durch seltene, große Sprünge im Erbgut. Jede hat einen Vorteil und einen Preis.</p><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:8px">`+
 HULLS.map((nm,h)=>F[h]!=null?`<div class="it" style="${h>4?'border-color:rgba(242,193,78,.5)':''}"><canvas data-form="${h}" style="width:100%;height:92px"></canvas><div class="t"><span>${nm}</span><span class="mute" style="font-size:12px">${S.pop.filter(g=>hullOf(g.m)===h).length||'kein'}× im Schwarm</span></div><div class="d"><span class="green">+ ${HULLD[h][0]}</span><br><span class="coral">− ${HULLD[h][1]}</span></div></div>`:`<div class="it" style="opacity:.55"><div style="height:92px;display:grid;place-items:center;font-size:34px" class="mute">?</div><div class="t"><span>Unbekannt</span></div><div class="d">${h>4?'Sonderform, noch nicht entdeckt.':'Noch nicht im Schwarm gesehen.'}</div></div>`).join('')+'</div>'}
function formsBind(o){const list=[...o.querySelectorAll('[data-form]')].map(c=>{const h=+c.dataset.form,own=S.pop.find(g=>hullOf(g.m)===h),g=own?{...own,m:Float32Array.from(own.m)}:newGenome(mulberry(h*13+5));if(!own){g.m[9]=h<5?h*.2+.1:g.m[9];g.m[16]=h<5?0:hullGene(h);g.m[13]=.3;g.d=[0,0,0]}g.m[0]=.5;return{c,g,b:body(g)}});
 const loop=()=>{if(!list.length||!list[0].c.isConnected)return;for(const{c,g,b}of list){const w=c.clientWidth,h=c.clientHeight;if(c.width!==Math.round(w*DPR)){c.width=Math.round(w*DPR);c.height=Math.round(h*DPR)}const k=c.getContext('2d');k.setTransform(DPR,0,0,DPR,0,0);k.clearRect(0,0,w,h);drawShipOn(k,g,b,w/2,h/2-2,2.1)}requestAnimationFrame(loop)};loop()}
function makroTip(){findForms();const sp=S.pop.find(g=>sizeCls(g.m));if(sp&&!S.seen.makro2&&S.seen.makro){S.seen.makro2=1;const z=sizeCls(sp.m),h=hullOf(sp.m);
  return say('Noch ein Mutant: '+shipName(sp)+(z==='Riese'?' ist ein Riese. Große Sensoren, mehr Panzerung, aber ein dickes Ziel.':z==='Winzling'?' ist ein Winzling. Schwer zu treffen, aber kurzsichtig und zerbrechlich.':' hat die Form „'+HULLS[h]+'“: '+HULLD[h][0]+'.')+' Auch Feuerrhythmus und Geschosstempo können springen. Ob sich das lohnt, zeigt die Auslese.')}
 const mu=S.pop.filter(g=>layOf(g.m));if(!mu.length||S.seen.makro)return;S.seen.makro=1;const g=mu[0];
 say('Eine Makromutation! '+shipName(g)+' hat plötzlich Düsen „'+LAYS[layOf(g.m)].n+'“. Meist ist so ein Sprung ein Nachteil. Aber manchmal passt er zufällig genau zur Umgebung. Die Auslese wird es zeigen. Im Hangar siehst du die Mutanten.')}
/* Der Bericht zeigt zuerst drei Sätze: Ergebnis, das Wichtigste, der nächste Schritt. Alles andere steckt unter „Alle Einzelheiten“. */
function kernList(r){const hh=S.hist.filter(h=>h.kind==='real'&&h.brain===r.w.brain&&h.sec===r.w.secIdx),p=hh[hh.length-2],sr=r.surv/r.ns,cs=Object.entries(r.causes).sort((a,b)=>b[1]-a[1])[0];
 let a=p?sr>p.surv+.05?`Besser als beim letzten Mal: ${pct(p.surv)} → <b class="green">${pct(sr)}</b> kamen zurück.`:sr<p.surv-.05?`Schlechter als beim letzten Mal: ${pct(p.surv)} → <b class="coral">${pct(sr)}</b> kamen zurück. Jede Welle ist anders, Rückschläge sind normal.`:`Etwa wie beim letzten Mal: <b>${pct(sr)}</b> kamen zurück.`:`<b>${pct(sr)}</b> kamen zurück.`;
 if(cs&&r.ns>1)a+=` Häufigste Verlustursache: ${esc(CAUSE[cs[0]]||cs[0])} (${cs[1]}).`;
 r.key.sort((x,y)=>y.p-x.p);let b=r.key.length?esc(r.key[0].t):r.evolved&&r.traits.length?`Die Überlebenden waren im Schnitt <b>${r.traits.map(t=>esc(t.t)).join('</b> und <b>')}</b> als die Verlorenen. Diese Gene werden jetzt häufiger vererbt.`:r.notes.length?esc(r.notes[0]):!has('brut')?'Ohne Brutkammer lernen die Schiffe nicht von selbst. Sie fliegen jedes Mal so, wie du sie eingestellt hast.':!r.surv?'Kein Schiff kam zurück. Kinder bekommen trotzdem die, die am längsten durchgehalten und am meisten gesammelt haben.':r.surv===r.ns?'Kein Schiff verloren. Eltern werden jetzt die, die am meisten Erz und Abschüsse geschafft haben.':'Überlebende und Verlorene waren ähnlich gebaut. Es lag eher am Gehirn oder am Zufall.';
 const m=MIS[S.mis],SK=['nest','sturm','zone','heim'].indexOf(m.id),offen=SK>=0&&has('sec'+(SK+1)),md=offen?['Bring im Drohnennest mindestens die Hälfte des Schwarms zurück.','Bring im Seitensturm mindestens die Hälfte des Schwarms zurück.','Besiege den Wächter in der Wächter-Zone.','Beschütze die Fähren, bis alle 2.400 Menschen an Bord sind.'][SK]:m.d;
 const c=r.help?'Nimm KOBIs Hilfe an, oder ändere etwas am Schwarm, bevor du es noch einmal versuchst.':r.hint?esc(r.hint):r.misNew||!has('brut')||S.mis<MIS.length-1?`Auftrag „${esc(m.t)}“: ${esc(md)}`:`${medalHTML(r.w.sec.id,true)} ${esc(medalGoal(r.w.sec.id))}`;
 return[['Ergebnis',a,'cyan'],['Wichtig',b,'gold'],['Als Nächstes',c,'green']]}
function kernHTML(r){return`<div class="kern">${kernList(r).map(([t,x,c])=>`<div><b class="${c}">${t}</b><span>${x}</span></div>`).join('')}</div>`}
/* Lernkurve nach dem Bau der Brutkammer: erklärt, warum es erst einmal schlechter wird */
function lernHTML(r){if(!r.lern)return'';const P=S.pre,n=P.h.length,ok=r.lern==='ok';
 const t=ok?`<b class="green">Geschafft!</b> Es kamen mindestens so viele zurück wie vor der Brutkammer (${pct(P.s)}), und das haben die Schiffe selbst gelernt. Dafür gibt es 30 Erz extra. Ein einzelner Einsatz kann noch Glück sein, aber die Richtung stimmt.`
  :n===1?`<b>Das ist kein Fehler.</b> Vorher passten Regeln und Schiffe zusammen, und ${pct(P.s)} kamen zurück. Jetzt hat jedes Schiff einen zufälligen Körper. Vieles davon taugt nichts, und genau daraus wählt die Evolution aus. Bis der Schwarm aufholt, vergehen meist mehrere Generationen.`
  :n<5?'Evolution fängt langsam an. Nur wer am weitesten kam, bekommt Kinder. Achte nicht auf einen einzelnen Einsatz, sondern darauf, ob die Balken mit der Zeit höher werden.'
  :`Es dauert noch. ${((S.heat&&S.heat[r.w.sec.id])||0)>0?'Auf einer leichteren Gefahrenstufe überleben mehr Schiffe, und die Auslese sieht besser, wer wirklich gut ist.':has('holo')?'Im Holodeck schafft der Schwarm viele Generationen in Sekunden.':'Mehr Sensoren, mehr Neuronen und ein größerer Schwarm helfen der Evolution.'}`;
 return`<div class="pane lern"><h3>Lernkurve des Schwarms</h3><canvas id="lchart" style="width:100%;height:96px"></canvas><p style="margin:6px 0 0;font-size:14px">${t}</p></div>`}
/* KOBIs Hilfe: Nach vier Fehlversuchen in Drohnennest, Seitensturm oder Wächter-Zone. Drohnen lernen aus jeder Niederlage, das setzt KOBI zurück. */
function helpHTML(r){if(!r.help)return'';const wo=r.w.secIdx,was=wo===1?'hält 3 Einsätze lang die Schwarmkönigin und die Hälfte der Drohnen fern':wo===2?'hält 3 Einsätze lang das Sturmauge und einen Teil der Gegner fern':'legt 3 Einsätze lang die halbe Panzerung des Wächters und die Hälfte der Drohnen lahm';
 return`<div class="pane ktask" id="hpane"><div class="mute" style="font-size:12px;letter-spacing:.12em">KOBI HILFT</div><b style="font-size:17px">Störsender und Sondertraining</b>
 <p style="margin:4px 0">${S.helpN[r.w.secIdx]} Versuche, und es wird nicht leichter. Das hat einen Grund: Die Gegner lernen aus jeder Niederlage von uns. Mein Störsender löscht ihr Gelerntes und ${was}. ${wo===3&&!has('laser')?'Den Bordlaser baue ich euch kostenlos ein. ':''}Dazu bekommt die Hälfte des Schwarms frische Baupläne und alle ein kostenloses Training.</p>
 <div class="row"><button class="cy" id="dohelp">Hilfe annehmen</button><span class="mute" id="hst" style="font-size:12.5px">Du kannst es auch weiter allein versuchen.</span></div></div>`}
/* Frische Baupläne für die Hälfte des Schwarms, dann Training im Holodeck. Behalten wird die beste Generation, nicht die letzte (Early Stopping). */
async function doHelp(sec,div){if(TRAINING)return;TRAINING=true;const bs=['#dohelp','#again','#home'].map(q=>div.querySelector(q)).filter(Boolean),st=$('#hst');bs.forEach(b=>b.disabled=true);
 const id=SECTORS[sec].id,tell=t=>{if(st)st.textContent=t;return new Promise(r=>setTimeout(r,16))};if(!S.helpAt)S.helpAt={};S.helpAt[sec]=S.helpN[sec];S.enemy=null;S.brain='netz';S.sector=sec;if(!S.heat)S.heat={};S.heat[id]=0;S.jam={sec,runs:3,k:.5};if(sec===3&&!has('laser')){S.own.laser=1;seedPart('laser')}
 for(let i=Math.floor(S.pop.length/2);i<S.pop.length;i++){if(S.pop[i].id===S.fav)continue;const g=newGenome();rulePrior(g,{...S.rules,dodge:.7,str:.9,ore:.4});g.d=S.pop[i-Math.floor(S.pop.length/2)].d.slice();g.role=S.pop[i].role||0;S.pop[i]=g}
 if(sec===3)S.pop.forEach(g=>{if(!g.d[2])g.d[2]=1}); // ohne Waffe kein Sieg über den Wächter
 const probe=()=>{let q=0;for(let i=0;i<8;i++){const w=simulate(3300+i,sec,S.pop,{mode:'holo'});q+=sec===3?(w.bossDone?.75:0):Math.min(.75,w.ships.filter(x=>x.alive).length/w.ships.length)}return q/8};
 await tell('Der Schwarm trainiert …');let bp=S.pop.map(gToJ),best=probe(),n=0;
 for(;n<24&&best<.7;n+=4){for(let i=0;i<4;i++){const k=1500+(n+i)*3,e=evalSet([k,k+1,k+2],sec,S.pop,{mode:'holo'});evolve(e.f);S.gen++;await tell(`Der Schwarm trainiert … Generation ${n+i+1}`)}const q=probe();if(q>best){best=q;bp=S.pop.map(gToJ)}}
 S.pop=bp.map(jToG);S.jam.runs=3;TRAINING=false;findForms();save();hud();logb('KOBIs Störsender: 3 Einsätze im '+SECTORS[sec].name);bs.forEach(b=>b.disabled=false);
 const p=$('#hpane');if(p)p.innerHTML='<b class="green">✓ Störsender läuft, der Schwarm ist trainiert.</b><p style="margin:4px 0 0">Die Gegner haben alles vergessen. Jetzt ist ein guter Moment für den nächsten Einsatz.'+(n?' Aus dem Training habe ich die beste Generation behalten, nicht die letzte. In der KI-Forschung heißt das „Early Stopping“.':'')+'</p>'}
function moreHTML(r,aus){const rest=r.key.slice(1).map(k=>k.t).concat(r.notes);
 const ev=evalHTML(r),rp=replayHTML(r);return`<details class="more" id="mdet" ${S.flag.rdet?'open':''}><summary>Alle Einzelheiten${rest.length?` <span class="mute">· ${rest.length} weitere ${rest.length===1?'Meldung':'Meldungen'}</span>`:''}</summary>
 ${rest.map(n=>`<p style="border-left:3px solid var(--gold);padding-left:10px;margin:8px 0">${esc(n)}</p>`).join('')}
 ${has('brut')?`<p class="mute" style="font-size:13px;margin:6px 0">${medalHTML(r.w.sec.id,true)} Nächstes Ziel im ${esc(r.w.sec.name)}: ${esc(medalGoal(r.w.sec.id))}</p>`:''}
 ${ev}${has('brut')?analysisHTML(r):''}${aus}</details>${rp?`<details class="more" id="rdet" ${S.flag.rrep?'open':''}><summary>Wiederholung in Zeitlupe</summary>${rp}</details>`:''}`}
function reportBind(r,div){const real=S.hist.filter(h=>h.kind==='real'&&h.brain===r.w.brain).slice(-12),ac=()=>{const c=$('#achart');if(c&&c.clientWidth)drawSurvChart(c,real)};
 const m=$('#mdet'),q=$('#rdet');if(m)m.ontoggle=()=>{S.flag.rdet=m.open?1:0;ac()};if(q)q.ontoggle=()=>{S.flag.rrep=q.open?1:0};ac();
 const l=$('#lchart');if(l)drawSurvChart(l,S.pre.h.slice(-12).map((v,i,a)=>({surv:v,gen:S.pre.h.length-a.length+i+1})),S.pre.s);
 const h=$('#dohelp');if(h)h.onclick=()=>doHelp(r.w.secIdx,div)}
function showResult(r){const perks=rollPerks();const L=S.lastLin;
 let aus='';if(r.evolved&&L){const top=L.par.slice(0,6),dead=L.par.filter(p=>!p.used).length;
  aus=`<div class="pane" style="margin-top:10px"><h3>Auslese in der Brutkammer</h3><p style="margin:0 0 6px">Die Besseren bekamen Kinder, <b class="coral">${dead} Baupläne</b> wurden recycelt.</p>
  ${top.map(p=>`<div class="row" style="gap:6px;font-size:13px"><span style="width:12px;height:12px;border-radius:3px;background:hsl(${p.hue},70%,55%)"></span><span style="flex:0 0 7.5em">${esc(p.name)}</span><div class="bar" style="flex:1"><i style="width:${Math.min(100,p.f/ (L.par[0].f||1)*100)}%;background:${p.used?'var(--cyan)':'var(--coral)'}"></i></div><span class="mute">${p.used?'Eltern':'recycelt'}</span></div>`).join('')}</div>`}
 const div=document.createElement('div');div.className='center';
 div.innerHTML=`<div class="pane box" role="dialog" aria-label="Einsatzbericht"><div class="mute hd" style="letter-spacing:.14em;font-size:12px">EINSATZBERICHT · ${esc(r.w.sec.name.toUpperCase())}</div>
 <div class="big">${r.w.fer?r.w.landed+' von '+r.w.fer.length+' Fähren gelandet':r.w.bossDone?esc(r.w.bossName)+' besiegt!':r.surv===r.ns?'Alle zurück!':r.w.practiceHit&&r.surv===0?'Übungsflug vorbei':r.surv===0&&r.w.podUsed?'Notrettung!':r.surv===0?'Totalverlust':r.surv+' von '+r.ns+' zurück'}</div>
 <div class="stat"><div><b>+${r.ore}</b><span>Erz geliefert</span></div><div><b>${pct(r.surv/r.ns)}</b><span>Überlebensrate</span></div><div><b>${r.kills}</b><span>Abschüsse</span></div><div><b style="font-size:16px">${esc(r.champName)}</b><span>${has('brut')?'Champion':'Bestes Schiff'}</span></div></div>
 ${r.medNew?`<div class="row" style="gap:10px;margin:8px 0"><span class="medal big" style="background:${r.medNew.c}"></span><b style="font-size:18px;color:${r.medNew.c}">${r.medNew.n}-Medaille!</b></div>`:''}
 ${kernHTML(r)}${lernHTML(r)}${helpHTML(r)}
 <h3 style="margin:14px 0 8px;color:var(--gold);font-size:13px;letter-spacing:.12em">BERGUNGSFUNDE · WÄHLE EINEN</h3>
 <div class="cards">${perks.map((p,i)=>`<button class="card" data-pk="${i}"><span class="rar r${p.r}">${['Häufig','Selten','Legendär'][p.r]}</span><span class="nm">${esc(p.n)}</span><span class="mute">${esc(p.id==='ore'?'Sofort '+p.v+' Erz.':p.id==='part'?'Gratis: '+SHOP[p.part].name+'.':p.d)}</span></button>`).join('')}</div>
 <div id="after" style="margin-top:12px;display:none">${taskHTML(r)}<div class="row"><button class="go" id="again">▶ Nächster Einsatz</button><button id="home">Zum Mutterschiff</button></div></div><button id="jump" style="display:none">Weiter: Bergungsfund wählen ↓</button>${moreHTML(r,aus)}</div>`;
 LAY.innerHTML='';LAY.appendChild(div);replayBind(r);reportBind(r,div);
 {const bx=div.querySelector('.box'),jb=$('#jump'),cd=div.querySelector('.cards'),fn=()=>{jb.style.display=cd.isConnected&&$('#after').style.display==='none'&&cd.getBoundingClientRect().top>bx.getBoundingClientRect().bottom-70?'':'none'};
  jb.onclick=()=>cd.previousElementSibling.scrollIntoView({behavior:calm()?'auto':'smooth',block:'start'});bx.addEventListener('scroll',fn);div.addEventListener('scroll',fn);setTimeout(fn,30)}
 if($('#rpc'))sayOnce('replay1','Neu im Bericht: die Wiederholung, ganz unten zum Aufklappen. Der Todesmoment läuft in Zeitlupe. Gelbe Strahlen zeigen, was das Schiff gesehen hat. Sah es die Gefahr und flog trotzdem hinein? Dann muss das Gehirn besser werden. Sah es nichts? Dann fehlen Sensoren.');
 if(r.ev&&r.ev.ch&&briefOn())sayOnce('eval1','Unter „Alle Einzelheiten“ siehst du, was deine Änderungen gebracht haben. Wie bei einem Experiment: Ändere immer nur eine Sache, dann weißt du, woran es lag. Und mach lieber zwei, drei Einsätze, bevor du urteilst. Ein einzelner Flug kann Glück sein.');
 if(r.medNew)sayOnce('medal2','Eine Medaille! Gold gibt es erst auf Gefahrenstufe 9 und nur, wenn drei Viertel zurückkommen. Dafür muss der Schwarm wirklich gut sein. Von Hand schafft das niemand.');
 div.querySelectorAll('[data-pk]').forEach(b=>b.onclick=()=>{const p=perks[+b.dataset.pk];p.ap(p);toast('Bergungsfund: '+p.n);logb('Bergungsfund: '+p.n);save();hud();
  div.querySelector('.cards').innerHTML=`<div class="it own"><div class="t">${esc(p.n)} ✓</div></div>`;$('#after').style.display='block';$('#again').focus();if($('#dotask'))sayOnce('task1','Eine Bordaufgabe! Manchmal brauche ich nach einem Einsatz deine Hilfe. Dann arbeitest du selbst wie eine KI: Daten sortieren, Kurven anpassen, Gewichte einstellen. Das ist freiwillig, aber es bringt dem Schiff etwas. Erledigte Aufgaben findest du im Logbuch.')});
 {const dt=$('#dotask');if(dt)dt.onclick=()=>{const k=dt.dataset.task;S.flag.taskRun=S.stats.runs;S.flag['to_'+k]=1;save();RUN=null;go('mini:'+k)}}
 $('#again')&&($('#again').onclick=()=>brief());$('#home').onclick=()=>{RUN=null;go('hub')};
 if(r.evolved&&S.gen===1)say('Das war Generation 1. Die Schiffe, die länger überlebt und mehr Erz gesammelt haben, durften Kinder haben. Die Kinder sind leicht mutiert. Wiederholen wir das oft genug, wird der Schwarm besser.',1);
 else if(r.surv===r.ns&&r.ns>5)say(pick(['Alle zurück! Ich bin gerührt. Gibt es bei Computern Tränen?','Perfekter Einsatz. Ich schreibe das ins Logbuch. In Großbuchstaben.']));
 else if(r.surv===0)say('Totalverlust. Aber jeder Fehlschlag ist auch ein Datenpunkt.')}

/* ---------- Zuchtwahl: Der Spieler darf vor der Auslese mitentscheiden ---------- */
let WAHL=null;
function traitTxt(g){const mean=i=>S.pop.reduce((a,q)=>a+q.m[i],0)/S.pop.length;
 return GENES.map(([i,n,hi,lo])=>({t:g.m[i]>mean(i)?hi:lo,d:Math.abs(g.m[i]-mean(i))})).filter(x=>x.d>.12).sort((a,b)=>b.d-a.d).slice(0,2).map(x=>x.t).join(', ')}
function showWahl(w,sw,fits,fin){const ord=[...sw.keys()].sort((a,b)=>fits[b]-fits[a]),fmax=Math.max(.01,...fits);
 WAHL={p:new Set(),x:new Set()};
 const div=document.createElement('div');div.className='center';div.id='wahl';
 const rows=ord.map((i,r)=>{const s=sw[i],g=s.g,z=sizeCls(g.m),h=hullOf(g.m),tr=traitTxt(g);
  return`<div class="wrow" data-wi="${g.id}"><canvas class="wcv" data-wc="${i}" width="44" height="44"></canvas>
  <div class="wnm"><b>${r+1}. ${esc(shipName(g))}</b>${g.id===S.fav?' ★':''}<br><span class="mute" style="font-size:12px">${s.alive?'<span class="green">zurück</span>':'<span class="coral">zerstört</span>'} · ${s.ore} Erz${s.kills?' · '+s.kills+' Abschüsse':''}${z||h>4?' · '+[z,h>4?HULLS[h]:''].filter(Boolean).join(', '):''}${tr?' · '+esc(tr):''}</span></div>
  <div class="bar wfit" title="Bewertung"><i style="width:${Math.max(0,fits[i]/fmax*100)}%"></i></div>
  <button class="sm wp" data-wp="${g.id}" title="Wunsch-Eltern: bekommt sicher Kinder und bleibt im Schwarm">♥</button><button class="sm wx" data-wx="${g.id}" title="Aussortieren: bekommt keine Kinder">✕</button></div>`}).join('');
 const rs=S.wahlRes||[],hit=rs.filter(Boolean).length;
 div.innerHTML=`<div class="pane box" role="dialog" aria-label="Zuchtwahl"><div class="mute hd" style="letter-spacing:.14em;font-size:12px">ZUCHTWAHL · VOR GENERATION ${S.gen+1}</div>
 <div class="big" style="font-size:24px">Wer bekommt Kinder?</div>
 <p style="margin:4px 0 8px">Sortiert nach der Bewertung aus dem Einsatz. Normalerweise entscheidet nur sie. Du darfst eingreifen: <b>♥</b> Wunsch-Eltern (bis zu 3) bekommen sicher Kinder und bleiben im Schwarm. <b>✕</b> aussortierte Schiffe bekommen keine.</p>
 ${rs.length?`<p class="mute" style="font-size:13px;margin:0 0 8px">Bisher war deine Wahl ${hit} von ${rs.length} Mal besser als der Rest des Schwarms.</p>`:''}
 <div class="wlist">${rows}</div>
 <div class="row wbar" style="flex-wrap:wrap"><button class="go" id="wgo">Brutkammer starten</button><button id="wnat">Natur entscheiden lassen</button><span id="wcnt" class="mute" style="font-size:13px"></span>
 <label class="row mute" style="font-size:12px;flex-basis:100%"><input type="checkbox" id="wskip"> Zuchtwahl künftig überspringen (im Hangar bei den Zuchtzielen wieder einschaltbar)</label></div></div>`;
 LAY.innerHTML='';LAY.appendChild(div);
 div.querySelectorAll('[data-wc]').forEach(c=>{const s=sw[+c.dataset.wc],k=c.getContext('2d');c.width=44*DPR;c.height=44*DPR;c.style.width='44px';c.style.height='44px';k.scale(DPR,DPR);try{drawShipOn(k,s.g,body(s.g),22,24,Math.min(1.1,13/Math.max(6,body(s.g).r)))}catch(e){}});
 const upd=()=>{div.querySelectorAll('.wrow').forEach(r=>{const id=+r.dataset.wi;r.classList.toggle('pk',WAHL.p.has(id));r.classList.toggle('xx',WAHL.x.has(id))});
  $('#wcnt').textContent=WAHL.p.size||WAHL.x.size?`♥ ${WAHL.p.size} von 3 · ✕ ${WAHL.x.size}`:'Noch nichts gewählt: dann entscheidet die Bewertung.'};upd();
 div.querySelectorAll('[data-wp]').forEach(b=>b.onclick=()=>{const id=+b.dataset.wp;WAHL.x.delete(id);if(WAHL.p.has(id))WAHL.p.delete(id);else if(WAHL.p.size<3)WAHL.p.add(id);else toast('Höchstens 3 Wunsch-Eltern');upd()});
 div.querySelectorAll('[data-wx]').forEach(b=>b.onclick=()=>{const id=+b.dataset.wx;WAHL.p.delete(id);if(WAHL.x.has(id))WAHL.x.delete(id);else if(WAHL.x.size<sw.length-2)WAHL.x.add(id);else toast('Ein paar Schiffe müssen übrig bleiben');upd()});
 const go2=nat=>{if($('#wskip').checked){S.wahlOn=false;toast('Zuchtwahl ausgeschaltet')}
  S.wahl=nat?null:{p:[...WAHL.p],x:[...WAHL.x]};if(!nat&&(WAHL.p.size||WAHL.x.size))logb(`Zuchtwahl: ${WAHL.p.size} Wunsch-Eltern, ${WAHL.x.size} aussortiert`);WAHL=null;fin()};
 $('#wgo').onclick=()=>go2(false);$('#wnat').onclick=()=>go2(true);
 if(!S.seen.wahl1)showLesson('zucht');
 sayOnce('wahl1','Jetzt entscheidest du mit! Wählt nur die Bewertung aus, heißt das natürliche Selektion. Wählst du selbst, ist es künstliche Selektion. So züchten Menschen seit Jahrtausenden Hunde, Tauben und Weizen. Aber Vorsicht: Die Bewertung kennt den ganzen Einsatz, du nur das Ergebnis.')}

/* ---------- Bordaufgaben: Minispiele nach dem Einsatz, wenn sie gerade passen ---------- */
const TASKS={
 fit:{n:'Kalibrierung',tag:'Wann ein Modell zu einfach oder zu genau ist',done:()=>S.calib>=.15},
 km:{n:'Erz-Sortierung',tag:'Gruppen finden (k-Means) und Neues zuordnen (kNN)',done:()=>has('raff')},
 label:{n:'Scanner-Training',tag:'Aus Beispielen lernen, und warum Modelle veralten',done:()=>has('scan')&&!!S.flag.drift},
 weights:{n:'Netz-Werkstatt',tag:'Wie ein Neuron rechnet',done:()=>!!S.flag.handnet},
 pilot:{n:'Pilotentraining',tag:'Lernen durch Nachmachen (überwachtes Lernen)',done:()=>!!S.flag.pilot}};
function pickTask(r){if(!U('exp'))return null;const w=r.w,met=(r.causes.met||0)+(r.causes.side||0),dead=r.ns-r.surv;
 if(isM('erz')&&!has('raff'))return{k:'km',why:'Für den aktuellen Auftrag: Unser Erz ist ein wilder Haufen Proben ohne Etiketten. Wenn du die Sorten trennst, baue ich eine Raffinerie. Dann bringt jedes Erz 50 % mehr.'};
 if(isM('kal')&&!S.calib)return{k:'fit',why:'Für den aktuellen Auftrag: Unsere Sensoren messen schief. Finde die Kurve, die am besten zu den Messungen passt. Dann sehen alle Schiffe weiter.'};
 if(isM('scan'))return{k:'label',why:'Für den aktuellen Auftrag: '+(has('scan')?'Der Scanner kennt nur den Trümmergürtel. Mach ihn fit für den Seitensturm.':'Bring dem Scanner bei, Erz, Meteore und Gegner zu unterscheiden. Dann finden die Schiffe große Erzbrocken.')};
 if(S.stats.runs-(S.flag.taskRun??-9)<2)return null;
 const c=[];
 if(!TASKS.fit.done()&&dead&&met>=dead/3)c.push({k:'fit',why:`${met} Schiff${met>1?'e wurden':' wurde'} von Meteoriten erwischt. Vielleicht sahen sie die Gefahr zu spät. Wenn du die Sensoren genauer kalibrierst, sehen alle Schiffe weiter.`});
 if(!has('raff')&&r.ore>0)c.push({k:'km',why:'Wir haben Erz an Bord, aber alles liegt durcheinander. Sortiert wäre es viel mehr wert.'});
 if(has('kern')&&!has('brut')&&!S.flag.pilot&&REC.length>=150)c.push({k:'pilot',why:`Der Lernkern hat ${REC.length} Flugbeispiele von dir gesammelt. Genug, um ein Netz zu trainieren!`});
 if(S.mis>=MI.nest&&!has('scan'))c.push({k:'label',why:'Der Scanner ist noch dumm. Bring ihm bei, Erz, Meteore und Gegner zu unterscheiden. Dann finden die Schiffe große Erzbrocken.'});
 else if(has('scan')&&!S.flag.drift&&w.sec.id==='sturm')c.push({k:'label',why:'Im Seitensturm hat der Scanner versagt. Er kennt nur Daten aus dem Trümmergürtel. Trainier ihn mit neuen Beispielen nach.'});
 if((has('kern')||has('brut'))&&!S.flag.handnet&&w.brain!=='regel'&&S.mis>=MI.holo)c.push({k:'weights',why:'Willst du sehen, wie so ein Netz innen arbeitet? In der Netz-Werkstatt stellst du die Gewichte selbst ein.'});
 return c.length?c[(S.stats.runs)%c.length]:null}
function taskHTML(r){const t=pickTask(r);if(!t)return'';const T=TASKS[t.k];
 return`<div class="pane ktask"><div class="mute" style="font-size:12px;letter-spacing:.12em">BORDAUFGABE VON KOBI</div><b style="font-size:17px">${T.n}</b><p style="margin:4px 0">${esc(t.why)}</p>
 <div class="row" style="flex-wrap:wrap"><button class="cy" id="dotask" data-task="${t.k}">Aufgabe übernehmen</button><span class="mute" style="font-size:12.5px">Du lernst: ${T.tag}</span></div></div>`}
function taskList(){const ks=Object.keys(TASKS).filter(k=>S.flag['to_'+k]||(k==='pilot'&&has('kern'))||TASKS[k].done());
 if(!ks.length)return'<p class="mute">Noch keine Bordaufgaben. KOBI bittet dich nach manchen Einsätzen um Hilfe.</p>';
 return ks.map(k=>`<div class="it"><div class="t">${TASKS[k].n}${TASKS[k].done()?' <span class="green">✓</span>':''}</div><div class="mute" style="font-size:13px">${TASKS[k].tag}</div><button class="sm" data-task="${k}" style="margin-top:4px">${TASKS[k].done()?'Nochmal spielen':'Spielen'}</button></div>`).join('')}

/* ---------- Einsatzbesprechung: alle Stellschrauben vor dem Start ---------- */
const briefOn=()=>S.brief!==false&&has('brut')&&U('evo');
function snapSet(){const sec=SECTORS[S.sector];return{sec:S.sector,heat:(S.heat&&S.heat[sec.id])||0,pilot:!!S.pilotOn,rw:has('reward')?{...S.rw}:null,roleJ:has('rollen')?nJaeger():null,
 mut:has('brut')?S.mut:null,bk:has('brut')&&S.breed?S.breed.k:null,dir:has('brut')&&S.breed?JSON.stringify(S.breed.dir):null,lock:has('brut')&&S.breed?JSON.stringify(S.breed.lock):null,fav:S.fav??null,brain:has('brut')?S.brain:S.pop.map(g=>(g.br||'regel')[0]).join(''),n:S.pop.length,sens:S.lv.sens,neur:S.lv.neur}}
const f1=v=>v.toFixed(1).replace('.',',');
const BRN=['pilot','regel','netz','plan'];
function diffSet(a,b){if(!a||!b)return[];const d=[];
 const ah=S.autoHeatChg;if(a.sec!==b.sec)d.push(`Ziel: ${SECTORS[a.sec].name} → ${SECTORS[b.sec].name}`);else if(a.heat!==b.heat)d.push(`Gefahrenstufe ${a.heat} → ${b.heat}`+(ah&&ah.from===a.heat&&ah.to===b.heat?' (automatisch)':''));
 if(a.pilot!==b.pilot)d.push(b.pilot?'Du fliegst jetzt mit':'Du fliegst nicht mehr mit');
 if(a.brain!==b.brain)d.push(BRN.includes(a.brain)&&BRN.includes(b.brain)?`Gehirn: ${brName(a.brain)} → ${brName(b.brain)}`:'Gehirne der Schiffe geändert');
 if(a.n!=null&&b.n!=null&&a.n!==b.n)d.push(`Schiffe ${a.n} → ${b.n}`);if(a.sens!=null&&b.sens!=null&&a.sens!==b.sens)d.push('Mehr Sensorstrahlen');if(a.neur!=null&&b.neur!=null&&a.neur!==b.neur)d.push('Mehr Neuronen');
 if(a.rw&&b.rw)for(const[k,n]of[['surv','Überleben'],['ore','Erz'],['kill','Abschüsse']])if(a.rw[k]!==b.rw[k])d.push(`Belohnung ${n} ${f1(a.rw[k])} → ${f1(b.rw[k])}`);
 if(a.roleJ!=null&&b.roleJ!=null&&a.roleJ!==b.roleJ)d.push(`Jäger ${a.roleJ} → ${b.roleJ}`);
 if(a.mut!=null&&b.mut!=null&&Math.abs(a.mut-b.mut)>.001)d.push(`Mutationsrate ${pct(a.mut)} → ${pct(b.mut)}`);
 const nz=v=>v==null?'{}':v;if(nz(a.dir)!==nz(b.dir)||(a.bk!=null&&a.bk!==b.bk&&nz(b.dir)!=='{}'))d.push('Zuchtziele geändert');if(nz(a.lock)!==nz(b.lock))d.push('Gesperrte Gene geändert');if(a.fav!==b.fav)d.push(b.fav!=null?'Neuer Liebling':'Liebling aufgehoben');return d}
const PLANQ=['Genauso gut, er war ja fast perfekt','Viel schlechter'];
function planAsk(){const o=document.createElement('div');o.className='center';o.innerHTML=`<div class="pane box" role="dialog" aria-label="Was glaubst du?"><div class="mute hd" style="letter-spacing:.14em;font-size:12px">EXPERIMENT FLUGPLAN</div><p>Unser bester Flugplan hält in der geübten Welle <b class="cyan">${pct(S.flag.planTrain)}</b> der Zeit durch. Er hat keine Sensoren, nur einen festen Plan: Sekunde für Sekunde eine Richtung.</p>${guessHTML('Draußen kommen die Meteoriten jetzt anders. Wie gut schlägt er sich?',PLANQ)}</div>`;LAY.appendChild(o);guessBind(o,'plan',()=>{o.remove();brief()})}
function brief(){if(S.brain==='plan'&&S.flag.planTrain>=.85&&S.flag.planReal==null&&gVal('plan')==null)return planAsk();if(!briefOn())return startRun();const old=$('#brief');if(old)old.remove();const div=document.createElement('div');div.className='center';div.id='brief';LAY.appendChild(div);briefRender()}
function briefRender(){const div=$('#brief');if(!div)return;const sec=SECTORS[S.sector],B=S.breed||{dir:{},lock:{},k:.4},N=popSize();
 const sl=(id,n,v,min,max,st,out,hint)=>`<div class="sl"><label for="${id}">${n}</label><input type="range" id="${id}" min="${min}" max="${max}" step="${st}" value="${v}"><output>${out}</output></div>${hint?`<div class="mute" style="font-size:12px;margin:-2px 0 4px">${hint}</div>`:''}`;
 const dirs=Object.entries(B.dir).filter(([,v])=>v).map(([i,v])=>{const g=GENES.find(x=>x[0]==i);return g?(v>0?'▲ ':'▼ ')+g[1]:''}).filter(Boolean),locks=Object.keys(B.lock).filter(k=>B.lock[k]).map(k=>{const g=GENES.find(x=>x[0]==k)||LOCKX.find(x=>x[0]==k);return g?g[1]:k});
 const owned=SECTORS.map((s,i)=>i===0||has('sec'+i)?i:-1).filter(i=>i>=0);
 const ch=diffSet(S.lastSet&&S.lastSet.set,snapSet()),tips=kobiTips();
 div.innerHTML=`<div class="pane box" role="dialog" aria-label="Einsatzbesprechung"><div class="mute hd" style="letter-spacing:.14em;font-size:12px">EINSATZBESPRECHUNG</div><div class="big" style="font-size:24px">Was ist dein Plan?</div>
 <div class="bgrid">
 <div class="pane"><h3>Ziel</h3><div class="row" style="gap:4px;flex-wrap:wrap">${owned.map(i=>`<button class="sm ${i===S.sector?'on':''}" data-bsec="${i}" style="${i===S.sector?'border-color:var(--cyan);color:var(--cyan)':''}">${SECTORS[i].name}</button>`).join('')}</div>
  <div style="margin-top:6px">${heatHTML(sec.id)}</div><div style="font-size:13px;margin-top:4px">${medalHTML(sec.id)} <span class="mute">${esc(medalGoal(sec.id))}</span></div>
  ${S.stats.runs>=1?`<label class="row" style="font-size:13.5px;margin-top:8px"><input type="checkbox" id="bPil" ${S.pilotOn?'checked':''}> Ich fliege selbst mit <span class="mute">(${S.pods} Kapsel${S.pods===1?'':'n'})</span></label>`:''}</div>
 ${has('reward')?`<div class="pane"><h3>Belohnung</h3><p class="mute" style="font-size:12.5px;margin:0 0 4px">Wofür bekommen Schiffe Punkte? Wer viele Punkte hat, wird Eltern.</p>
  ${sl('bw_s','Überleben',S.rw.surv,0,2,.1,f1(S.rw.surv))}${sl('bw_o','Erz sammeln',S.rw.ore,0,2,.1,f1(S.rw.ore))}${sl('bw_k','Abschüsse',S.rw.kill,0,2,.1,f1(S.rw.kill))}</div>`:''}
 ${has('brut')?`<div class="pane"><h3>Evolution</h3>${sl('b_mut','Mutationsrate',S.mut,.02,.4,.01,pct(S.mut),'Wenig: stabil. Viel: neue Ideen, aber auch viel Unsinn.')}
  ${has('rollen')?sl('b_j','Jäger im Schwarm',nJaeger()/N,0,1,(1/N).toFixed(3),nJaeger()+' / '+N):''}
  ${dirs.length?sl('b_bk','Stärke deiner Zucht',B.k,0,1.5,.05,pct(B.k)):''}
  <div style="font-size:13px;${U('zucht')?'':'display:none'}">Zucht: ${dirs.length?dirs.map(esc).join(', '):'<span class="mute">keine Ziele</span>'}${locks.length?` · 🔒 ${locks.map(esc).join(', ')}`:''}${S.fav!=null&&S.pop.some(g=>g.id===S.fav)?` · ★ ${esc(shipName(S.pop.find(g=>g.id===S.fav)))}`:''} <span class="mute">(ändern im Hangar)</span></div></div>`:''}
 </div>
 ${tips.length?`<div class="ktip"><b class="cyan">KOBIs Tipp</b>${tips.map((t,i)=>`<div class="row" style="gap:8px;margin-top:4px"><span style="flex:1">${esc(t.t)}</span>${t.ap?`<button class="sm" data-tip="${i}">${esc(t.b||'Übernehmen')}</button>`:''}</div>`).join('')}</div>`:''}
 <div style="font-size:13px;margin-top:8px">${S.lastSet?(ch.length?`<b class="gold">Geändert seit dem letzten Einsatz:</b> ${ch.map(esc).join(' · ')}`:'<span class="mute">Alles wie beim letzten Einsatz. Gut, um zu sehen, wie viel Zufall im Spiel ist.</span>'):''}</div>
 <div class="row wbar" style="gap:10px;align-items:center"><button class="go" id="bGo">▶ Start</button><button id="bNo">Abbrechen</button><span style="flex:1"></span><label class="row mute" style="font-size:12.5px"><input type="checkbox" id="bAsk" checked> vor jedem Einsatz zeigen</label></div></div>`;
 const rr=()=>{save();briefRender()};
 div.querySelectorAll('[data-bsec]').forEach(b=>b.onclick=()=>{S.sector=+b.dataset.bsec;rr()});
 div.querySelectorAll('[data-heat]').forEach(b=>b.onclick=()=>{const[id,d]=b.dataset.heat.split(':');if(!S.heatMax)S.heatMax={};if(!S.heat)S.heat={};const hm=Math.max(S.heatMax[id]||0,S.heat[id]||0);S.heat[id]=clamp((S.heat[id]||0)+ +d,0,hm);rr()});
 const on=(id,f,live)=>{const e=$('#'+id);if(!e)return;e.oninput=()=>{f(+e.value);if(live)e.nextElementSibling.textContent=live()};e.onchange=rr};
 on('bw_s',v=>S.rw.surv=v,()=>f1(S.rw.surv));on('bw_o',v=>S.rw.ore=v,()=>f1(S.rw.ore));on('bw_k',v=>S.rw.kill=v,()=>f1(S.rw.kill));
 on('b_mut',v=>S.mut=v,()=>pct(S.mut));on('b_j',v=>{S.roleJ=v;assignRoles()},()=>nJaeger()+' / '+N);on('b_bk',v=>S.breed.k=v,()=>pct(S.breed.k));
 const p=$('#bPil');if(p)p.onchange=()=>{S.pilotOn=p.checked;rr()};
 div.querySelectorAll('[data-tip]').forEach(b=>b.onclick=()=>{const t=tips[+b.dataset.tip];t.ap();toast('Tipp übernommen');rr()});
 if(has('reward')||has('brut'))sayOnce('medal1','Bei jedem Sektor stehen drei Medaillen: Bronze, Silber, Gold. Sie zeigen, wie gefährlich es werden darf, bevor dein Schwarm versagt. Ein gutes Ziel zum Optimieren.');
 $('#bNo').onclick=()=>{div.remove();if(SCN==='hub')hubUI()};
 $('#bGo').onclick=()=>{S.brief=$('#bAsk').checked;if(!S.brief)toast('Besprechung aus. Wieder einschalten: Brücke');save();div.remove();startRun()};
 sayOnce('brief1','Vor jedem Einsatz fragen wir jetzt kurz: Was ist der Plan? Ändere ruhig immer nur eine Sache. Dann siehst du im Bericht genau, was sie bewirkt hat. So arbeiten auch Forscher.')}

/* KOBIs Tipps: höchstens zwei, passend zur Lage. Jeder Tipp ändert genau eine Sache. */
function kobiTips(){const T=[],L=S.lastSet,sec=SECTORS[S.sector],h=(S.heat&&S.heat[sec.id])||0,hm=Math.max((S.heatMax&&S.heatMax[sec.id])||0,h),E=S.lastEv;
 if(!L){T.push({t:'Erster Plan: Lass die Werte auf Standard und flieg einmal. Danach änderst du immer nur eine Sache und vergleichst.'});return T}
 if(has('reward')&&S.rw.ore===0&&S.rw.kill===0)T.push({t:'Gerade wird nur Überleben belohnt. Dann lernen die Schiffe, sich zu verstecken, und bringen kein Erz.',b:'Erz auf 1,0',ap:()=>{S.rw.ore=1}});
 if(L.surv<.3&&h>0)T.push({t:`Letztes Mal kamen nur ${pct(L.surv)} zurück. Eine Stufe leichter gibt dem Schwarm Zeit zu lernen.`,b:'Stufe '+(h-1),ap:()=>{S.heat[sec.id]=h-1}});
 else if(L.surv>=.75&&h<hm)T.push({t:`${pct(L.surv)} zurück, das ist zu leicht. Eine Stufe höher bringt mehr Erz pro Kristall.`,b:'Stufe '+(h+1),ap:()=>{S.heat[sec.id]=h+1}});
 if(has('brut')&&S.mut>.25)T.push({t:`Die Mutationsrate ist mit ${pct(S.mut)} sehr hoch. Gute Lösungen gehen dabei schnell wieder verloren.`,b:'10 %',ap:()=>{S.mut=.1}});
 else if(has('brut')){const hh=S.hist.filter(x=>x.kind==='real').slice(-4);if(hh.length>=4&&Math.max(...hh.map(x=>x.surv))-Math.min(...hh.map(x=>x.surv))<.08&&S.mut<.08)T.push({t:'Der Schwarm tritt seit 4 Einsätzen auf der Stelle. Etwas mehr Mutation bringt neue Ideen.',b:'12 %',ap:()=>{S.mut=.12}})}
 if(has('reward')&&E&&E.parts&&E.parts.kill>.6&&S.rw.ore<1.5)T.push({t:`Belohnt wurde zu ${pct(E.parts.kill)} fürs Schießen. Erz bringt aber das, was das Schiff braucht.`,b:'Erz +0,5',ap:()=>{S.rw.ore=Math.min(2,Math.round((S.rw.ore+.5)*10)/10)}});
 if(has('brut')&&S.breed&&S.breed.k>1&&E&&E.fit!=null&&L.fit<E.fitPrev)T.push({t:'Deine Zucht zählt sehr stark und die Fitness sinkt. Vielleicht passt das Zuchtziel nicht zum Sektor.',b:'Zucht 40 %',ap:()=>{S.breed.k=.4}});
 if(E&&E.fav&&E.fav.rank>E.fav.n*.75)T.push({t:`Dein Liebling ${E.fav.name} war nur auf Platz ${E.fav.rank}. Er blockiert einen Platz für bessere Schiffe.`,b:'Schutz aufheben',ap:()=>{S.fav=null}});
 if(S.pilotOn&&S.pods<=1&&has('brut'))T.push({t:`Nur noch ${S.pods} Rettungskapsel. Lass den Schwarm lieber allein fliegen.`,b:'Nicht mitfliegen',ap:()=>{S.pilotOn=false}});
 return T.slice(0,2)}

/* ---------- Auswertung nach dem Einsatz ---------- */
function evalRun(w,sw,fits,sr,ore,evolved){if(w.holo)return null;const set=w.set||snapSet(),prev=S.lastSet;const ev={ch:prev?diffSet(prev.set,set):null,prev:prev?{surv:prev.surv,ore:prev.ore,fit:prev.fit}:null,sr,ore};
 const fm=fits.reduce((a,b)=>a+b,0)/Math.max(1,fits.length);ev.fit=fm;
 const pp={surv:0,ore:0,kill:0};sw.forEach(s=>{const q=fitParts(s,w);pp.surv+=q.surv;pp.ore+=q.ore;pp.kill+=q.kill});const tot=pp.surv+pp.ore+pp.kill||1;ev.parts={surv:pp.surv/tot,ore:pp.ore/tot,kill:pp.kill/tot};
 if(w.roles){ev.roles=[0,1].map(r=>{const ss=sw.filter(s=>!s.mine&&(s.g.role||0)===r);return{n:ss.length,surv:ss.filter(s=>s.alive).length,ore:ss.reduce((a,s)=>a+s.ore,0),kills:ss.reduce((a,s)=>a+s.kills,0)}})}
 if(evolved&&S.lastLin){const k=S.lastLin.kids.filter(x=>!x.elite);ev.mut=k.length?k.reduce((a,x)=>a+x.mut,0)/k.length:0;ev.big=(S.news||[]).filter(n=>n.big).length}
 const B=S.breed;if(evolved&&B&&Object.values(B.dir).some(Boolean)){const cor=S.gstat&&S.gstat.length?S.gstat[S.gstat.length-1].cor:null;
  ev.breed={shift:S.breedShift||0,goals:Object.entries(B.dir).filter(([,v])=>v).map(([i,v])=>{const gi=GENES.findIndex(x=>x[0]==i);return{n:GENES[gi]?GENES[gi][1]:i,v,c:cor&&gi>=0?cor[gi]:0}})}}
 if(S.fav!=null){const ord=[...fits.keys()].sort((a,b)=>fits[b]-fits[a]),i=sw.findIndex(s=>s.g.id===S.fav);if(i>=0)ev.fav={name:shipName(sw[i].g),rank:ord.indexOf(i)+1,n:sw.length}}
 if(w.me)ev.me={alive:w.me.alive,ore:w.me.ore,kills:w.me.kills,t:Math.round(w.me.alive?w.T:w.me.tAlive)};
 S.lastEv={parts:ev.parts,fav:ev.fav,fit:fm,fitPrev:prev?prev.fit:null};S.lastSet={set,surv:sr,ore,fit:fm};return ev}
function evalHTML(r){const e=r.ev;if(!e||!briefOn())return'';const row=(a,b)=>`<div class="row" style="gap:8px;font-size:13px;margin:3px 0"><span style="flex:0 0 9em" class="mute">${a}</span><span style="flex:1">${b}</span></div>`;
 const nu=e.ch?e.ch.filter(c=>!c.includes('(automatisch)')).length:0;const cmp=(a,b,f)=>{const d=b-a;return`${f(a)} → <b class="${d>1e-6?'green':d<-1e-6?'coral':''}">${f(b)}</b>`};let h='';
 if(e.ch&&e.prev){h+=row('Geändert',e.ch.length?e.ch.map(esc).join('<br>'):'nichts');h+=row('Ergebnis',`Überleben ${cmp(e.prev.surv,e.sr,pct)} · Erz ${cmp(e.prev.ore,e.ore,v=>v)} · Ø Fitness ${cmp(e.prev.fit,e.fit,v=>v.toFixed(2).replace('.',','))}`);
  h+=`<div class="mute" style="font-size:12px;margin:0 0 6px">${nu===1&&e.ch.length===1?'Du hast genau eine Sache geändert. Ein sauberer Versuch! Ein einzelner Einsatz kann trotzdem Glück oder Pech sein.':e.ch.length>1?'Mehrere Änderungen auf einmal: Welche davon gewirkt hat, lässt sich nicht trennen.':e.ch.length===1?'Die Gefahrenstufe ist von selbst gestiegen, weil der Schwarm gut war. Schwerer heißt meist: weniger kommen zurück.':has('brut')?'Gleiche Einstellungen: Der Unterschied kommt von Zufall und Evolution.':'Gleiche Einstellungen: Der Unterschied kommt vom Zufall, denn jede Welle ist anders.'}</div>`}
 const P=e.parts;h+=row('Belohnt wurde für',`<div class="fbar"><i style="width:${P.surv*100}%;background:#3fe0cf" title="Überleben"></i><i style="width:${P.ore*100}%;background:#f2c14e" title="Erz"></i><i style="width:${P.kill*100}%;background:#ff6b7f" title="Abschüsse"></i></div><span class="mute" style="font-size:12px"><span class="cyan">Überleben ${pct(P.surv)}</span> · <span class="gold">Erz ${pct(P.ore)}</span> · <span class="coral">Abschüsse ${pct(P.kill)}</span></span>`);
 if(e.roles)h+=row('Rollen',e.roles.map((q,r)=>`<b class="${r?'coral':'cyan'}">${ROLES[r]}</b>: ${q.surv}/${q.n} zurück, ${q.ore} Kristalle, ${q.kills} Abschüsse`).join('<br>'));
 if(e.breed)h+=row('Zucht',`Deine Zucht hat <b>${e.breed.shift}</b> von 6 Eltern ausgetauscht.<br>`+e.breed.goals.map(g=>{const agree=g.c*g.v;return`${g.v>0?'▲':'▼'} ${esc(g.n)}: ${Math.abs(g.c)<.15?'<span class="mute">Die Natur ist neutral</span>':agree>0?'<span class="green">Die Natur stimmt zu</span>':'<span class="coral">Die Natur ist dagegen</span>'} <span class="mute">(Zusammenhang ${Math.round(g.c*100)} %)</span>`}).join('<br>'));
 if(e.fav)h+=row('Liebling',`★ ${esc(e.fav.name)}: Platz <b>${e.fav.rank}</b> von ${e.fav.n}${e.fav.rank>e.fav.n/2?' <span class="coral">(nimmt einem besseren Schiff den Platz weg)</span>':''}`);
 if(e.mut!=null)h+=row('Mutation',`Ø ${e.mut.toFixed(1).replace('.',',')} Änderungen pro Kind <span class="mute">(Gewichte und Gene)</span>${e.big?`, <b class="gold">${e.big} große${e.big===1?'r Sprung':' Sprünge'}</b>`:''}`);
 if(e.me)h+=row('Du selbst',`${e.me.alive?'<span class="green">zurück</span>':'<span class="coral">abgeschossen nach '+e.me.t+' s</span>'} · ${e.me.ore} Kristalle · ${e.me.kills} Abschüsse`);
 return`<div class="pane" style="margin-top:10px"><h3>Auswertung deiner Einstellungen</h3>${h}</div>`}

/* ---------- Wiederholung: Todesmoment und Champion ----------
   Während des Einsatzes merken wir uns die letzten 5 Sekunden (20 Bilder pro Sekunde).
   Stirbt ein Schiff, wird der Ausschnitt davor kopiert. Im Bericht läuft er in Zeitlupe. */
const HK={met:0,sh:1,dr:2,eb:3};
function recFrame(w){if(w.holo)return;
 const f={s:w.ships.map(s=>s.alive?[s.x,s.y,s.ray?Array.from(s.ray,v=>Math.round(v*9)):null]:0),h:[],p:[],o:w.ore.map(o=>[o.x,o.y])};
 for(const h of w.haz)if(!h.dead)f.h.push([h.x,h.y,h.r,HK[h.k]??4]);for(const p of w.shots)if(!p.dead&&!p.ring)f.p.push([p.x,p.y,p.vx,p.vy]);
 const rb=w.rb||(w.rb=[]);rb.push(f);if(rb.length>100)rb.shift();
 if(w.dc&&w.dc.post>0){w.dc.fr.push(f);w.dc.post--}
 if(!w.prevA)w.prevA=w.ships.map(s=>s.alive);
 w.ships.forEach((s,i)=>{if(w.prevA[i]&&!s.alive){w.prevA[i]=false;if(!s.mine&&!s.extra&&rb.length>20&&(!w.dc||w.dc.post<=0))w.dc={i,fr:rb.slice(-70),at:Math.min(69,rb.length-1),post:22,cause:s.cause||'met',t:Math.round(s.tAlive||w.t)}}})}
function replayHTML(r){const w=r.w;if(!w.rb||w.rb.length<20)return'';const dc=w.dc,ci0=r.champ?w.ships.indexOf(r.champ):-1,ci=ci0>=0&&w.rb.some(q=>q.s[ci0])?ci0:-1;if(!dc&&ci<0)return'';
 return`<div class="pane" style="margin-top:10px"><h3>Wiederholung</h3><div class="row" style="gap:6px">${dc?'<button class="sm" data-rp="d">Todesmoment</button>':''}${ci>=0?'<button class="sm" data-rp="c">'+(has('brut')?'Champion':'Bestes Schiff')+'</button>':''}</div>
 <canvas id="rpc" style="width:100%;max-width:480px;margin-left:auto;margin-right:auto;aspect-ratio:3/2;display:block;margin-top:6px;border-radius:8px;background:#0b0617"></canvas><p id="rpt" style="font-size:13px;margin:6px 0 0"></p></div>`}
let RPTOK=0;
function replayBind(r){const c=$('#rpc');if(!c)return;const w=r.w,dc=w.dc,ci=r.champ?w.ships.indexOf(r.champ):-1;
 const clips={};if(dc){const s=w.ships[dc.i],nr=s.b.nr;let saw=0;for(let k=Math.max(0,dc.at-30);k<=dc.at;k++){const e=dc.fr[k]&&dc.fr[k].s[dc.i];if(e&&e[2])for(let j=0;j<nr;j++)saw=Math.max(saw,e[2][j])}
  clips.d={i:dc.i,fr:dc.fr,at:dc.at,slow:.35,txt:`<b>${esc(shipName(s.g))}</b> nach ${dc.t} s getroffen: ${esc(CAUSE[dc.cause]||dc.cause)}. `+(s.g.br==='pilot'||!s.ray?'':saw?'<span class="gold">Seine Gefahr-Strahlen haben es gesehen</span> (gelb). Es hat aber zu spät oder falsch reagiert. '+(has('brut')?'Daran arbeitet die Auslese.':'Bessere Regeln oder ein lernendes Gehirn helfen.'):'<span class="coral">Seine Gefahr-Strahlen haben nichts gesehen.</span> Die Gefahr kam aus einem toten Winkel. Mehr Strahlen oder ein breiterer Sichtwinkel helfen.')}}
 if(ci>=0&&w.rb.some(q=>q.s[ci]))clips.c={i:ci,fr:w.rb,at:w.rb.length-1,slow:.6,txt:`<b>${esc(r.champName)}</b>, die letzten 5 Sekunden. Gelb: was seine Strahlen gerade sehen.${has('brut')?' Dieses Schiff vererbt jetzt am meisten.':''}`};
 const k=c.getContext('2d');let cur=null,f=0,hold=0;const tok=++RPTOK;
 const pick=id=>{cur=clips[id];f=0;hold=0;$('#rpt').innerHTML=cur.txt;document.querySelectorAll('[data-rp]').forEach(b=>b.style.cssText=b.dataset.rp===id?'border-color:var(--cyan);color:var(--cyan)':'')};
 document.querySelectorAll('[data-rp]').forEach(b=>b.onclick=()=>pick(b.dataset.rp));pick(clips.d?'d':'c');
 const draw=()=>{if(tok!==RPTOK||!c.isConnected)return;const cw=c.clientWidth,ch=c.clientHeight;if(!cw)return void requestAnimationFrame(draw); // zugeklappt
  if(c.width!==Math.round(cw*DPR)){c.width=Math.round(cw*DPR);c.height=Math.round(ch*DPR)}
  const fr=cur.fr,n=fr.length,fi=Math.min(n-1,Math.floor(f)),F=fr[fi],s=w.ships[cur.i];
  // Ausschnitt um das Schiff (fester Mittelpunkt, damit nichts wackelt)
  const at=fr[Math.min(cur.at,n-1)].s[cur.i]||fr.find(q=>q.s[cur.i]).s[cur.i],vw=450,vh=300,ox=clamp(at[0]-vw/2,0,W-vw),oy=clamp(at[1]-vh*.62,0,H-vh),sc=cw/vw;
  k.setTransform(DPR,0,0,DPR,0,0);k.fillStyle='#0b0617';k.fillRect(0,0,cw,ch);const X=x=>(x-ox)*sc,Y=y=>(y-oy)*sc;
  k.strokeStyle='rgba(255,255,255,.06)';k.strokeRect(X(0),Y(0),W*sc,H*sc);
  for(const o of F.o){k.fillStyle='#3fe0cf';k.beginPath();const x=X(o[0]),y=Y(o[1]);k.moveTo(x,y-5);k.lineTo(x+4,y);k.lineTo(x,y+5);k.lineTo(x-4,y);k.fill()}
  for(const h of F.h){if(h[3]===0){const o=cx;swapCtx(k);try{drawRock(X(h[0]),Y(h[1]),Math.max(2,h[2]*sc),fi*.03+h[2],Math.round(h[2]*37),w.sec.id)}finally{swapCtx(o)}continue}const col=['#8a7a90','#ff5a6e','#ff9a5c','#ff6b7f','#e8743f'][h[3]];k.fillStyle=col;k.beginPath();k.arc(X(h[0]),Y(h[1]),Math.max(2,h[2]*sc),0,7);k.fill()}
  k.strokeStyle='#ffd0dc';k.lineWidth=2;k.beginPath();for(const p of F.p){k.moveTo(X(p[0]),Y(p[1]));k.lineTo(X(p[0]-p[2]*.03),Y(p[1]-p[3]*.03))}k.stroke();
  F.s.forEach((e,i)=>{if(!e||i===cur.i)return;const hu=w.ships[i].b.hue;k.fillStyle=`hsla(${hu},70%,60%,.55)`;k.beginPath();const x=X(e[0]),y=Y(e[1]);k.moveTo(x,y-6);k.lineTo(x+5,y+5);k.lineTo(x-5,y+5);k.fill()});
  const e=F.s[cur.i];
  if(e){const b=s.b;if(e[2])for(let j=0;j<b.nr;j++){const v=e[2][j]/9;k.strokeStyle=v>0?`rgba(255,210,90,${.35+.65*v})`:'rgba(185,168,201,.14)';k.lineWidth=v>0?2.5:1;k.beginPath();k.moveTo(X(e[0]),Y(e[1]));k.lineTo(X(e[0]+b.cx[j]*b.range),Y(e[1]+b.cy[j]*b.range));k.stroke()}
   drawShipOn(k,s.g,b,X(e[0]),Y(e[1]),sc);k.strokeStyle='#f2c14e';k.lineWidth=1.5;k.beginPath();k.arc(X(e[0]),Y(e[1]),b.r*sc*1.9,0,7);k.stroke()}
  else{const last=fr.slice(0,fi+1).reverse().find(q=>q.s[cur.i]);if(last){const p=last.s[cur.i],t=fi-fr.indexOf(last);k.strokeStyle=`rgba(255,150,80,${Math.max(0,1-t/20)})`;k.lineWidth=3;k.beginPath();k.arc(X(p[0]),Y(p[1]),(8+t*2.5)*sc,0,7);k.stroke()}}
  k.setTransform(DPR,0,0,DPR,0,0);k.fillStyle='rgba(255,255,255,.55)';k.font='11px "IBM Plex Sans",sans-serif';k.fillText(cur.slow<.5?'Zeitlupe':'Wiederholung',8,14);
  if(fi>=n-1){hold+=1/60;if(hold>1.2){f=0;hold=0}}else f+=cur.slow/3; // 20 Bilder/s Aufnahme, 60 Bilder/s Anzeige
  requestAnimationFrame(draw)};requestAnimationFrame(draw)}

/* ---------- Lern-Analyse ---------- */
const CAUSE={met:'Meteor von oben',side:'Meteor von der Seite',dr:'Jagddrohne',eb:'Beschuss',sh:'Schützenschiff',boss:'Endboss',mini:'Miniboss'};
function analysisHTML(r){const hh=S.hist.filter(h=>h.kind==='real'&&h.brain===r.w.brain).slice(-12),cur=hh[hh.length-1],prev=hh[hh.length-2],old=hh.length>=6?hh[hh.length-6]:null;
 const cs=Object.entries(r.causes).sort((a,b)=>b[1]-a[1]),dN=cs.reduce((a,c)=>a+c[1],0);
 let trend='Das war der erste Einsatz mit diesem Gehirn. Ab jetzt siehst du hier den Verlauf.';
 if(prev&&cur){const d=cur.surv-prev.surv;trend=d>.05?`Besser als beim letzten Einsatz: ${pct(prev.surv)} → <b class="green">${pct(cur.surv)}</b>.`:d<-.05?`Schlechter als beim letzten Einsatz: ${pct(prev.surv)} → <b class="coral">${pct(cur.surv)}</b>. Rückschläge sind normal: Jede Welle ist neu, und Mutationen können auch schaden.`:`Etwa wie beim letzten Einsatz (${pct(prev.surv)}).`;
  if(old)trend+=` Vor 5 Einsätzen waren es ${pct(old.surv)}.`}
 let sel='';if(r.evolved){sel=r.traits.length?`Die Überlebenden waren im Schnitt <b>${r.traits.map(t=>esc(t.t)).join('</b> und <b>')}</b> als die Verlorenen. Ihre Gene werden jetzt häufiger vererbt. So wirkt Selektion.`:'Im Körperbau unterschieden sich Überlebende und Verlorene kaum. Es lag eher am Gehirn oder am Zufall.'}
 return`<div class="pane" style="margin-top:10px"><h3>Was hat der Schwarm gelernt?</h3>
 <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;align-items:start">
  <div><div class="mute" style="font-size:12px">Überlebensrate der letzten Einsätze</div><canvas id="achart" style="width:100%;height:110px"></canvas></div>
  <div><div class="mute" style="font-size:12px;margin-bottom:4px">Todesursachen</div>${dN?cs.map(([k,n])=>`<div class="row" style="gap:6px;font-size:13px"><span style="flex:0 0 10.5em">${CAUSE[k]||k}</span><div class="bar" style="flex:1"><i style="width:${n/dN*100}%;background:var(--coral)"></i></div><span class="mute">${n}</span></div>`).join(''):'<p style="margin:0" class="green">Kein Schiff verloren!</p>'}</div></div>
 <p style="margin:8px 0 0">${trend}</p>${sel?`<p style="margin:6px 0 0">${sel}</p>`:''}</div>`}
function drawSurvChart(c,hh,ref){const k=c.getContext('2d'),w=c.clientWidth,h=c.clientHeight;c.width=w*DPR;c.height=h*DPR;k.scale(DPR,DPR);
 k.strokeStyle='rgba(255,255,255,.12)';k.beginPath();k.moveTo(0,h-14.5);k.lineTo(w,h-14.5);k.moveTo(0,4.5);k.lineTo(w,4.5);k.stroke();
 if(!hh.length)return;const bw=Math.min(36,(w-8)/hh.length);
 hh.forEach((p,i)=>{const x=4+i*bw,bh=Math.max(2,(h-20)*p.surv),last=i===hh.length-1;k.fillStyle=last?'#f2c14e':'rgba(63,224,207,.6)';k.fillRect(x+2,h-14-bh,bw-4,bh);
  k.fillStyle='#b9a8c9';k.font='10px "IBM Plex Sans",sans-serif';k.textAlign='center';k.fillText('G'+p.gen,x+bw/2,h-3)});k.textAlign='left';
 if(ref!=null){const y=h-14-(h-20)*ref;k.strokeStyle='#f3ecf7';k.setLineDash([5,4]);k.beginPath();k.moveTo(0,y);k.lineTo(w,y);k.stroke();k.setLineDash([]);const t='vor der Brutkammer: '+pct(ref);k.font='600 11px "IBM Plex Sans",sans-serif';const tw=k.measureText(t).width;k.fillStyle='rgba(20,10,34,.8)';k.fillRect(w-tw-8,y<20?y+3:y-17,tw+8,14);k.fillStyle='#f3ecf7';k.fillText(t,w-tw-4,y<20?y+14:y-6)}}

/* ---------- Stammbaum ---------- */
const recOf=g=>({id:g.id,par:g.par||[],fam:g.fam,n:g.n,born:g.born,m:Array.from(g.m),d:g.d.slice(),f:S.anc[g.id]?S.anc[g.id].f:null,fl:S.anc[g.id]?S.anc[g.id].fl:0,live:true});
const recG=rec=>({m:Float32Array.from(rec.m),d:rec.d.slice(),fam:rec.fam,n:rec.n});
function treeNode(rec,depth){const node={rec,kids:[]};if(!rec)return node;
 const ps=[...new Set(rec.par)].filter(p=>p!==rec.id);if(depth<4)node.kids=ps.map(p=>treeNode(S.anc[p]||null,depth+1));else node.more=ps.length>0;return node}
function openTree(rec){let o=$('.center.menuov');if(!o){o=document.createElement('div');o.className='center menuov';o.onclick=e=>{if(e.target===o)o.remove()};LAY.appendChild(o)}
 o.innerHTML=`<div class="pane menu" role="dialog" aria-label="Stammbaum"><div class="rhead"><h2 style="font-size:19px">Stammbaum von ${esc(shipName(rec))}</h2><span style="flex:1"></span><button id="mclose" aria-label="Schließen">✕</button></div>
 <p class="mute" style="margin:4px 0 8px;font-size:13px">Unten das Schiff, darüber seine Vorfahren. Zwei Linien nach oben heißt: Kind aus zwei Eltern (Kreuzung). Die Farbe zeigt die Familie. Klick auf einen Vorfahren, um dessen Stammbaum zu sehen.</p>
 <canvas id="tree" style="width:100%;height:min(460px,58vh);cursor:pointer"></canvas></div>`;
 $('#mclose').onclick=()=>o.remove();$('#mclose').focus();
 const root=treeNode(rec,0),st={i:0};let maxD=0;
 (function lay(n,d){n.d=d;maxD=Math.max(maxD,d);if(!n.kids.length){n.x=st.i++;return}n.kids.forEach(k=>lay(k,d+1));n.x=(n.kids[0].x+n.kids[n.kids.length-1].x)/2})(root,0);
 const c=$('#tree'),k=c.getContext('2d'),w=c.clientWidth,h=c.clientHeight;c.width=w*DPR;c.height=h*DPR;k.scale(DPR,DPR);
 const L=st.i,X=i=>L<2?w/2:40+(w-80)*i/(L-1),Y=d=>maxD?h-46-d*(h-100)/maxD:h/2,sp=L<2?120:(w-80)/(L-1),sc=clamp(sp/48,.7,1.7),nodes=[];
 (function lines(n){for(const kd of n.kids){k.strokeStyle='rgba(185,168,201,.45)';k.lineWidth=1.5;k.beginPath();k.moveTo(X(n.x),Y(n.d)-16*sc);k.bezierCurveTo(X(n.x),Y(n.d)-50,X(kd.x),Y(kd.d)+50,X(kd.x),Y(kd.d)+22);k.stroke();lines(kd)}})(root);
 (function draw(n){const x=X(n.x),y=Y(n.d),r=n.rec;
  if(!r){k.fillStyle='#5a4e72';k.beginPath();k.arc(x,y,9,0,7);k.fill();k.fillStyle='#e8e0f2';k.font='600 12px "IBM Plex Sans",sans-serif';k.textAlign='center';k.fillText('?',x,y+4);k.fillStyle='#b9a8c9';k.font='10px "IBM Plex Sans",sans-serif';k.fillText('recycelt',x,y+24)}
  else{if(n.d===0){k.fillStyle='rgba(242,193,78,.18)';k.beginPath();k.arc(x,y-4,30*sc,0,7);k.fill()}
   const G=recG(r);drawShipOn(k,G,body(G),x,y-8,sc);k.textAlign='center';k.fillStyle='#e8e0f2';k.font=`600 ${sp<70?10:12}px "IBM Plex Sans",sans-serif`;k.fillText(shipName(r),x,y+18*Math.min(sc,1.2)+6);
   k.fillStyle='#b9a8c9';k.font='10px "IBM Plex Sans",sans-serif';const info=(r.par.length?'':'Gründer · ')+'G'+r.born+(r.f!=null?' · Fit '+r.f.toFixed(2):'')+(r.fl>1?' · '+r.fl+'× geflogen':'');k.fillText(sp>=110||n.d===0?info:r.f!=null?'Fit '+r.f.toFixed(2):'G'+r.born,x,y+18*Math.min(sc,1.2)+19);
   if(n.more){k.fillStyle='#b9a8c9';k.fillText('▲ ältere',x,y-26*sc)}nodes.push({x,y,r})}
  n.kids.forEach(draw)})(root);k.textAlign='left';
 c.onclick=e=>{const b=c.getBoundingClientRect(),mx=e.clientX-b.left,my=e.clientY-b.top;const hit=nodes.find(q=>Math.hypot(q.x-mx,q.y-my)<28&&q.r!==rec);if(hit)openTree(hit.r)}}
function galleryHTML(){if(!S.champs||!S.champs.length)return'<p>Noch keine Champions. Sobald die Brutkammer läuft, kommt hier nach jedem Einsatz das beste Schiff hinein.</p>';
 return`<p class="mute" style="margin:0 0 8px;font-size:13px">Das beste Schiff jedes Einsatzes. Achte darauf, wie sich Form, Farbe und Familie über die Generationen verändern.</p><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px">`+
 S.champs.slice().reverse().map((c,i)=>`<button class="it" data-ch="${S.champs.length-1-i}" style="text-align:left;cursor:${S.anc[c.id]?'pointer':'default'}"><canvas width="160" height="90" style="width:100%;height:64px"></canvas><div class="t"><span>${esc(c.name)}</span></div><div class="d">Gen ${c.gen} · ${esc(c.sec)}<br>Fitness ${c.f.toFixed(2)} · ${c.alive?'zurück':'verloren'} · ${c.ore} Kristalle</div></button>`).join('')+'</div>'}
function galleryBind(o){o.querySelectorAll('[data-ch]').forEach(b=>{const c=S.champs[+b.dataset.ch],G=recG(c),cv2=b.querySelector('canvas');drawShipOn(cv2.getContext('2d'),G,body(G),80,48,2.2);
 b.onclick=()=>{const r=S.anc[c.id]||S.pop.find(g=>g.id===c.id);if(r)openTree(r.w?recOf(r):r);else toast('Die Vorfahren dieses Schiffs wurden schon recycelt.')}})}

/* ---------- Räume ---------- */
const ROOMS={hangar:'Hangar & Brutkammer',eng:'Maschinenraum',lab:'Labor',bridge:'Brücke'};
function roomUI(k){
 let body='';
 if(k==='hangar')body=hangarHTML();else if(k==='eng')body=engHTML();else if(k==='lab')body=labHTML();else body=bridgeHTML();
 LAY.innerHTML=`<div class="room"><div class="rhead"><button id="back">← Mutterschiff</button><h2>${ROOMS[k]}</h2>
 <span style="flex:1"></span>${Object.keys(ROOMS).filter(r=>r!==k&&U(r)).map(r=>`<button class="sm" data-room="${r}">${ROOMS[r].split(' ')[0]}${isNew(r)?' <b class="newb">NEU</b>':''}</button>`).join('')}<button class="go sm" id="goBtn" style="font-size:14px;padding:7px 14px">▶ Einsatz</button></div>
 <div class="rbody" id="rbody">${body}</div></div>`;
 $('#back').onclick=()=>go('hub');$('#goBtn').onclick=()=>brief();LAY.querySelectorAll('[data-room]').forEach(b=>b.onclick=()=>go('room:'+b.dataset.room));
 bindBuy(LAY);
 if(k==='hangar')hangarBind();if(k==='lab')labBind();if(k==='bridge')bridgeBind();
 introNew(k);if(k==='lab'&&S.newk){delete S.newk['lab_'+LABTAB]}
 if(k==='lab'&&!has('brut'))showLesson('regeln');if(k==='lab'&&LABTAB==='holo'&&U('holo')){showLesson('training');if(S.mis>=MI.test)showLesson('pruefen')}if(k==='lab'&&LABTAB==='gehirn'&&has('brut')&&U('reward'))showLesson('belohnung');
 if(k==='hangar')sayOnce('r_hangar',has('brut')?'Das Fließband zeigt den ganzen Schwarm. Klick ein Schiff an, dann siehst du seine Gene und sein Gehirn.':'Hier steht die Brutkammer. Noch ist sie leer. Mit ihr baut das Mutterschiff Schiffe nach, mischt und verändert ihre Baupläne.');
 if(k==='eng')sayOnce('r_eng','Der Maschinenraum läuft wieder! Hier gibt es Antriebe, Schilde und Waffen. Gegen die Kaperschiffe brauchen wir Waffen. Was du freischaltest, steht der Evolution zur Wahl. Welche Schiffe es einbauen, entscheidet die Auslese.');
 if(k==='lab'&&S.seen.r_lab&&U('roles')&&has('brut')&&S.gen>=6&&!has('rollen'))sayOnce('roles_tip','Unser Schwarm muss alles gleichzeitig können: ausweichen, sammeln, schießen. Im Labor gibt es die Rollenteilung: Sammler und Jäger, jede Rolle mit eigener Belohnung.');
 if(k==='lab')sayOnce('r_lab',has('brut')?'Das Labor! Hier stellst du ein, wie die Schiffe denken. Das Hologramm links zeigt das Gehirn des besten Schiffs.':'Das Labor! Hier stellst du ein, wie deine Schiffe denken. Wähle oben ein Schiff und stell seine Regeln ein.');
 if(k==='bridge')sayOnce('r_bridge','Die Brücke läuft wieder! Hier wählst du Sektor und Gefahrenstufe. Die Spur der Kaperer führt in neue Sektoren. Dort gibt es mehr Erz, aber auch neue Gefahren.')}
function roomFrame(k,t){roomBg(k,t);
 if(k==='lab'){HOLO_NET=has('brut')&&S.pop.length?S.pop[0]:null}
 if(k==='hangar'){HIT=[];const n=Math.min(S.pop.length,18),y=CH-Math.min(110,CH*.14),bw=CW-40;
  cx.fillStyle='#2b2236';cx.fillRect(10,y-10,CW-20,40);cx.fillStyle='#4a3c5c';for(let i=0;i<60;i++){const x=10+((i*40+t*25)%(CW-20));cx.fillRect(x,y-6,20,4)}
  cx.fillStyle='#1a1226';cx.fillRect(10,y+30,CW-20,8);
  const sp=bw/Math.max(n,1);for(let i=0;i<n;i++){const g=S.pop[i],b=body(g),x=20+sp*(i+.5),sc=Math.min(1.6,sp/40);
   if(i===HSEL){cx.fillStyle='rgba(242,193,78,.18)';cx.fillRect(x-sp/2+2,y-60,sp-4,64);cx.strokeStyle='#f2c14e';cx.strokeRect(x-sp/2+2,y-60,sp-4,64)}
   drawShip(g,b,x,y-26,sc,{thrust:.2,shield:b.shield});HIT.push({x:x-sp/2,y:y-60,w:sp,h:70,f:()=>{HSEL=i;renderInspect()}})}
  if(S.pop.length>n){cx.fillStyle='#b9a8c9';cx.font='600 13px "IBM Plex Sans",sans-serif';cx.fillText('+'+(S.pop.length-n)+' weitere',CW-110,y+52)}}}

function fleetHTML(){if(has('brut'))return'';const n=S.pop.length,c=shipCost(n);
 return`<div class="pane"><h3>Deine Staffel</h3><div class="items">${S.pop.map((g,i)=>{const me=i===0&&S.pilotOn;return`<div class="it ${me?'own':''}"><div class="t"><span>${esc(shipName(g))}</span><span class="${me?'gold':'cyan'}">${me?'Du steuerst':brName(g.br)}</span></div>
  <div class="d">${me?'Dein Schiff. Wenn du nicht selbst fliegst, fliegt es so:':'Fliegt nach:'}</div><div class="row" style="gap:6px">${[['regel','Regeln'],['netz','Lernnetz']].map(([b,l])=>`<button class="sm" data-fbr="${i}:${b}" aria-pressed="${g.br===b}" style="${g.br===b?'border-color:var(--cyan);color:var(--cyan)':''}" ${b==='netz'&&!S.netW?'disabled title="Benötigt ein trainiertes Lernnetz"':''}>${l}</button>`).join('')}</div></div>`}).join('')}
 ${n<MAXFLEET?`<div class="it"><div class="t"><span>Neues Schiff bauen</span><span class="gold">${c} ◆</span></div><div class="d">Fliegt erst einmal mit einer Kopie der Regeln des letzten Schiffs. Einstellen kannst du sie im Labor.</div><button class="sm" id="buyShip" ${S.ore<c||!S.stats.runs?'disabled':''}>Bauen</button></div>`:'<div class="mute" style="font-size:13px">Mehr als 4 Schiffe kann das Mutterschiff nur mit der Brutkammer bauen.</div>'}</div>
 <label class="row" style="font-size:13.5px;margin-top:8px"><input type="checkbox" id="pilChk" ${S.pilotOn?'checked':''}> Ich fliege Schiff 1 selbst</label></div>`}
function fleetBind(){LAY.querySelectorAll('[data-fbr]').forEach(b=>b.onclick=()=>{const[i,br]=b.dataset.fbr.split(':'),g=S.pop[+i];g.br=br;if(br==='netz'&&S.netW)g.w=Float32Array.from(S.netW);save();rerender()});
 const bs=$('#buyShip');if(bs)bs.onclick=()=>{const c=shipCost(S.pop.length);if(S.ore<c)return;S.ore-=c;S.ruleShips=S.pop.length+1;ensurePop();logb('Neues Schiff: '+shipName(S.pop[S.pop.length-1]));
  sayOnce('ship2','Neues Schiff gebaut: '+shipName(S.pop[S.pop.length-1])+'. Es fliegt ohne dich, nach Regeln. Im Labor unter „Gehirn“ stellst du sie ein.');save();hud();rerender()};
 const pc=$('#pilChk');if(pc)pc.onchange=()=>{S.pilotOn=pc.checked;save();rerender()}}
const podCost=()=>Math.round(90*K('hangar'));
function podHTML(){const c=podCost();return`<div class="pane"><h3>Rettungskapseln</h3><p style="margin:0 0 6px;font-size:13.5px">An Bord: <b class="gold">${'●'.repeat(S.pods)}${'○'.repeat(3-S.pods)}</b> ${S.pods} von 3</p>
 <div class="mute" style="font-size:12.5px;margin-bottom:6px">Wird dein eigenes Schiff zerstört, rettet dich eine Kapsel. Ohne Kapsel ist das Spiel vorbei. Fliegst du nicht selbst mit, riskierst du nichts.</div>
 ${S.pods<3?`<button class="sm" id="buyPod" ${S.ore<c?'disabled':''}>Kapsel bauen · ${c} ◆</button>`:''}</div>`}
function hangarHTML(){
 const shop=!U('brut')?'':`<div class="pane"><h3>Brutkammer${isNew('brut')||isNew('evo')?' <b class="newb">NEU</b>':''}</h3><div class="items">${itemHTML('brut')}${U('evo')?tierHTML('pop')+itemHTML('elite')+itemHTML('cross'):''}</div>
 ${has('brut')&&U('evo')?`<div class="sl" style="margin-top:10px"><label for="mutR">Mutationsrate</label><input type="range" id="mutR" min="0.02" max="0.4" step="0.01" value="${S.mut}"><output id="mutO">${pct(S.mut)}</output></div><div class="mute" style="font-size:12.5px">Wie viele Gene sich bei jedem Kind zufällig ändern. Wenig: langsam, aber stabil. Viel: Chaos mit Chancen.</div>`:''}</div>`;
 const L=S.lastLin;const breed=has('brut')&&U('zucht')?breedHTML():'';
 const lin=L?`<div class="pane"><h3>Letzte Auslese · Generation ${L.gen}</h3><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:13px">
  <div><div class="mute">Eltern (nach Fitness)</div>${L.par.slice(0,8).map(p=>`<div class="row" style="gap:6px"><span style="width:10px;height:10px;border-radius:3px;background:hsl(${p.hue},70%,55%)"></span><span style="flex:1">${esc(p.name)}</span><span class="${p.used?'cyan':'coral'}">${p.used?'vererbt':'recycelt'}</span></div>`).join('')}</div>
  <div><div class="mute">Kinder</div>${L.kids.slice(0,8).map(k=>`<div>${esc(k.name)} <span class="mute">${k.elite?'Elite-Kopie':'aus '+esc(k.a)+(k.b?' × '+esc(k.b):'')+', '+k.mut+' Mutationen'}</span></div>`).join('')}</div></div></div>`:'';
 return`<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:10px;padding-bottom:calc(min(110px,14vh) + 30px)">${fleetHTML()}${shop}${breed}${podHTML()}<div class="pane" id="insp"></div>${lin}</div>`}
function hangarBind(){fleetBind();breedBind();if($('#brK'))sayOnce('breed0','Neu im Hangar: Zuchtziele. Bisher entscheidet nur der Einsatz, wer Kinder bekommt. Das ist natürliche Auslese. Hier kannst du selbst züchten: Pfeil hoch oder runter bevorzugt ein Merkmal, das Schloss hält ein Gen fest. Mein Tipp: Probier erst eine Sache aus. Und schau nach dem Einsatz, ob die Natur dir zustimmt.');{const b=$('#buyPod');if(b)b.onclick=()=>{const c=podCost();if(S.ore<c||S.pods>=3)return;S.ore-=c;S.pods++;logb('Rettungskapsel gebaut');toast('Rettungskapsel gebaut');save();hud();rerender()}}const m=$('#mutR');if(m)m.oninput=()=>{S.mut=+m.value;$('#mutO').textContent=pct(S.mut);if(!S.know.mut){S.know.mut=1}save()};HSEL=Math.min(HSEL,S.pop.length-1);renderInspect()}
function renderInspect(){const el=$('#insp');if(!el)return;const g=S.pop[HSEL];if(!g){el.innerHTML='';return}const b=body(g);
 const bars=[['Größe',g.m[0]],['Schub',g.m[1]],['Wendigkeit',g.m[2]],['Spannweite',g.m[3]],['Sichtweite',g.m[6]],['Sichtwinkel',g.m[7]]];if(b.wpn)bars.push(['Feuer: selten & stark',g.m[14]??.5],['Geschosstempo',g.m[15]??.5]);const zc=sizeCls(g.m);
 const fav=S.fav===g.id;
 el.innerHTML=`<h3>${fav?'<span class="gold">★</span> ':''}Schiff ${esc(shipName(g))}</h3><div class="row" style="gap:14px;align-items:flex-start"><canvas id="ishp" width="120" height="120" style="width:90px;height:90px"></canvas>
 <div style="flex:1;font-size:13.5px">Rumpf: <b class="${b.hull>4||zc?'gold':''}">${HULLS[b.hull]}${zc?' · '+zc:''}</b>${b.hull>4||zc?' <span class="mute">(Makromutation)</span>':''}${b.hull>4?`<br><span class="green">+ ${HULLD[b.hull][0]}</span><br><span class="coral">− ${HULLD[b.hull][1]}</span>`:''}<br>Antrieb: <b>${DRIVES[b.drive].name}</b><br>Düsen: <b class="${b.lay?'gold':''}" title="${esc(LAYS[b.lay].d)}">${LAYS[b.lay].n}</b>${b.lay?' <span class="mute">(Makromutation)</span>':''}<br>Abwehr: <b>${DEFS[b.def].name}</b><br>Waffe: <b>${WPNS[b.wpn].name}</b><br>Treffer: <b>${b.hp}</b> · Sicht: <b>${Math.round(b.range)}</b> m, <b>${Math.round(b.spread*57.3)}°</b><br>${has('rollen')?`Rolle: <b class="${g.role?'coral':'cyan'}">${ROLES[g.role||0]}</b><br>`:''}<span class="mute">Familie ${esc(g.fam)}, geboren in Generation ${g.born}</span>${has('brut')?`<br><button class="sm" id="treeBtn" style="margin-top:6px">Stammbaum ansehen</button> <button class="sm" id="favBtn" style="margin-top:6px;${fav?'border-color:var(--gold);color:var(--gold)':''}">${fav?'★ Liebling (geschützt)':'☆ Als Liebling schützen'}</button>`:''}</div></div>
 ${bars.map(([n,v])=>`<div class="sl" style="grid-template-columns:9.5em 1fr"><span>${n}</span><div class="bar"><i style="width:${v*100}%;background:hsl(${b.hue},70%,60%)"></i></div></div>`).join('')}
 ${(S.brain==='netz'&&has('brut'))||g.br==='netz'?'<div class="netbox"><div class="mute" style="font-size:12px;margin-top:6px">Gehirn: Sensoren (G = Gefahr, E = Erz) → Neuronen → Steuerung</div><canvas id="inet" width="420" height="200"></canvas></div>':''}`;
 drawShipOn($('#ishp').getContext('2d'),g,b,60,64,2.6);const n=$('#inet');if(n)drawNetTo(n,g);const tb=$('#treeBtn');if(tb)tb.onclick=()=>openTree(recOf(g));
 const fb=$('#favBtn');if(fb)fb.onclick=()=>{S.fav=S.fav===g.id?null:g.id;save();renderInspect();if(S.fav)sayOnce('fav','Dein Liebling '+shipName(g)+' kommt jetzt immer unverändert in die nächste Generation, auch wenn er schlecht fliegt. Züchter machen das auch: Sie bewahren ein Tier, das ihnen wichtig ist. Aber Vorsicht: Ein schwacher Liebling nimmt einem besseren Schiff den Platz weg.')}}
/* ---------- Zuchtziele: künstliche Zuchtwahl ---------- */
const LOCKX=[[13,'Düsenanordnung'],[16,'Sonderform'],[9,'Rumpfform'],['p0','Antrieb'],['p1','Abwehr'],['p2','Waffe']];
function breedHTML(){const B=S.breed||(S.breed={dir:{},lock:{},k:.4}),mean=i=>S.pop.reduce((a,g)=>a+(g.m[i]??.5),0)/Math.max(1,S.pop.length);
 const lk=k=>`<label class="lock ${B.lock[k]?'on':''}" title="Gen festsetzen: mutiert nicht mehr"><input type="checkbox" data-lock="${k}" ${B.lock[k]?'checked':''}>${B.lock[k]?'🔒':'🔓'}</label>`;
 const rows=GENES.map(([i,n,hi,lo])=>{const d=B.dir[i]||0,btn=(v,t,ti)=>`<button class="sm dirb ${d===v?'on':''}" data-dir="${i}:${v}" title="${esc(ti)}">${t}</button>`;
  return`<div class="brow"><span>${n}</span><div class="bar"><i style="width:${mean(i)*100}%"></i></div>${btn(-1,'▼',lo)}${btn(0,'·','egal')}${btn(1,'▲',hi)}${lk(i)}</div>`}).join('');
 const nd=Object.values(B.dir).filter(Boolean).length,nl=Object.values(B.lock).filter(Boolean).length;
 return`<div class="pane"><h3>Zuchtziele</h3><p class="mute" style="font-size:12.5px;margin:0 0 6px">Bisher wählt nur der Einsatz aus, wer Kinder bekommt. Hier greifst du selbst ein: <b>▲/▼</b> gibt Schiffen mit diesem Merkmal einen Fitness-Bonus. <b>🔒</b> setzt ein Gen fest, es mutiert dann nicht mehr. Der Balken zeigt den Schnitt im Schwarm.</p>
 ${rows}<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px;font-size:13px"><span class="mute">Festsetzen:</span>${LOCKX.map(([k,n])=>`<span class="row" style="gap:2px">${lk(k)}${n}</span>`).join('')}</div>
 <div class="sl" style="margin-top:8px"><label for="brK">Wie stark zählt deine Zucht?</label><input type="range" id="brK" min="0" max="1.5" step="0.05" value="${B.k}"><output id="brO">${pct(B.k)}</output></div>
 <label class="row" style="font-size:13px;margin:6px 0"><input type="checkbox" id="wahlOn" ${S.wahlOn!==false?'checked':''}> Nach jedem Einsatz selbst mitentscheiden (Zuchtwahl)</label>
 <div class="mute" style="font-size:12.5px">${nd||nl?`Aktiv: ${nd} Zuchtrichtung${nd===1?'':'en'}, ${nl} gesperrt.${S.breedShift!=null&&nd?` Bei der letzten Auslese hat deine Zucht <b>${S.breedShift}</b> von 6 Eltern ausgetauscht.`:''}`:'Noch keine Zuchtziele. Der Schwarm entwickelt sich frei.'} Passen deine Wünsche nicht zum Sektor, wird der Schwarm schlechter. Das ist der Preis der Züchtung.</div></div>`}
function breedBind(){const B=S.breed;if(!B||!$('#brK'))return;const upd=()=>{save();rerender()};
 LAY.querySelectorAll('[data-dir]').forEach(b=>b.onclick=()=>{const[i,v]=b.dataset.dir.split(':');B.dir[i]=+v;if(!+v)delete B.dir[i];upd();
  sayOnce('breed1','Züchtung! Schiffe mit diesem Merkmal bekommen jetzt einen Bonus bei der Auslese. So haben Menschen aus Wölfen Dackel gemacht. Ob deine Wahl im Einsatz hilft, siehst du im Seitenpanel unter „Lohnt sich gerade“. Dort steht, was die Natur bevorzugt, nicht du.')});
 LAY.querySelectorAll('[data-lock]').forEach(c=>c.onchange=()=>{const k=c.dataset.lock;if(c.checked)B.lock[k]=1;else delete B.lock[k];upd();
  sayOnce('lock1','Festgesetzt. Dieses Gen mutiert nicht mehr. Gute Lösungen bleiben so erhalten, aber der Schwarm kann sich dort auch nicht mehr anpassen, wenn sich der Sektor ändert.')});
 {const wo=$('#wahlOn');if(wo)wo.onchange=()=>{S.wahlOn=wo.checked;save()}}
 const k=$('#brK');k.oninput=()=>{B.k=+k.value;$('#brO').textContent=pct(B.k)};k.onchange=save}
function drawShipOn(k,g,b,x,y,sc){const old=cx;swapCtx(k);try{drawShip(g,b,x,y,sc,{thrust:.5,shield:b.shield})}finally{swapCtx(old)}}

function engHTML(){const cat=c=>Object.keys(SHOP).filter(k=>SHOP[k].cat===c);
 const std=(n,d)=>`<div class="it own"><div class="t"><span>${n}</span><span class="green">Standard</span></div><div class="d">${d}</div></div>`;
 return`<div style="display:grid;grid-template-columns:minmax(0,28%) minmax(0,1fr);gap:10px" class="split"><div></div><div style="display:grid;gap:10px">
 <div class="pane"><h3>Antrieb</h3><div class="items">${std('Ionendüse','Gleichmäßiger Schub in alle Richtungen.')}${cat('Antrieb').map(itemHTML).join('')}</div></div>
 <div class="pane"><h3>Abwehr</h3><div class="items">${cat('Abwehr').map(itemHTML).join('')}</div></div>
 <div class="pane"><h3>Waffen</h3><div class="items">${cat('Waffe').map(itemHTML).join('')}</div></div>
 <div class="pane"><h3>Ausbauten für alle Schiffe</h3><div class="items">${tierHTML('reaktor')}${tierHTML('magnet')}</div></div>
 <div class="pane mute" style="font-size:13px">Freigeschaltete Bauteile baut die Brutkammer nicht automatisch ein. Jedes Schiff hat Gene dafür, welchen Antrieb, welche Abwehr und welche Waffe es trägt. Panzerung macht schwer, Schilde kosten Masse, Waffen auch. Was sich lohnt, entscheidet die Evolution.</div></div></div>`}

let LRS=1,REC=[];
const RL=()=>{if(has('brut'))return S.rules;const g=S.pop[Math.min(LRS,S.pop.length-1)];if(!g)return S.rules;if(!g.rl)g.rl=cloneRl();return g.rl};
function saveRec(){try{localStorage.setItem(KEY+'-rec',JSON.stringify(REC.map(d=>[Array.from(d.x,v=>Math.round(v*100)/100),d.t.map(v=>Math.round(v*100)/100)])))}catch(e){}}
function loadRec(){try{REC=(JSON.parse(localStorage.getItem(KEY+'-rec')||'[]')).map(([x,t])=>({x:Float32Array.from(x),t}))}catch(e){REC=[]}}
function labHTML(){
 if((LABTAB==='holo'&&!U('holo'))||LABTAB==='exp')LABTAB='gehirn';
 const tabs=`<div class="tabs" role="tablist">${[['gehirn','Gehirn'],['holo','Holodeck']].filter(([k])=>k==='gehirn'||U(k)).map(([k,n])=>`<button role="tab" aria-selected="${LABTAB===k}" data-lt="${k}">${n}${isNew('lab_'+k)?' <b class="newb">NEU</b>':''}</button>`).join('')}</div>`;
 let c='';
 if(LABTAB==='gehirn'){const rl=RL(),pre=!has('brut');LRS=Math.min(LRS,S.pop.length-1);const rg=S.pop[LRS];
  const brains=[['regel','Regeln','Deine Wenn-dann-Regeln. Alle Schiffe gleich, keine Evolution.',true],['netz','Neuronetz','Sensoren → Neuronen → Steuerung. Wird gezüchtet.',has('brut')],['plan','Flugplan','Kein Sensor. Ein fester Plan: Sekunde für Sekunde Richtung. Wird gezüchtet.',has('holo')]];
  const bp=`<div class="pane"><h3>Wie denken die Schiffe?</h3><div class="items">${brains.map(([k,n,d,ok])=>`<div class="it ${S.brain===k?'own':''}"><div class="t"><span>${n}</span>${S.brain===k?'<span class="green">aktiv</span>':''}</div><div class="d">${d}</div>${S.brain===k?'':`<button class="sm" data-brain="${k}" ${ok?'':'disabled'}>${ok?'Umschalten':k==='netz'?'Benötigt Brutkammer':'Benötigt Holodeck'}</button>`}</div>`).join('')}</div></div>`;
  if(pre)c=`<div class="pane"><h3>Regeln für jedes Schiff</h3><div class="tabs" role="tablist" style="margin-bottom:8px">${S.pop.map((g,i)=>`<button role="tab" aria-selected="${i===LRS}" data-lrs="${i}">${esc(shipName(g))}${i===0&&S.pilotOn?' (du)':''}</button>`).join('')}</div>
   ${LRS===0&&S.pilotOn?'<p class="mute" style="font-size:13px;margin:0 0 6px">Das ist dein Schiff. Diese Regeln gelten nur, wenn du nicht selbst fliegst.</p>':''}${rg&&rg.br==='netz'?'<p class="coral" style="font-size:13px;margin:0 0 6px">Dieses Schiff fliegt gerade mit dem Lernnetz. Im Hangar kannst du es auf Regeln zurückstellen.</p>':''}`;
  if(S.brain==='regel'||pre)c+=`<div class="pane"><h3>Regelwerk${pre&&rg?' · '+esc(shipName(rg)):''}</h3>
   <div class="sl"><label for="r_d">Ausweichen, sobald es kracht in weniger als<br><small class="mute">höher = früher ausweichen</small></label><input type="range" id="r_d" min=".1" max="1" step=".05" value="${rl.dodge}"><output>${dSek(rl.dodge)}</output></div>
   <div class="sl"><label for="r_s">… und zwar so kräftig<br><small class="mute">höher = schneller weg</small></label><input type="range" id="r_s" min=".1" max="1" step=".05" value="${rl.str}"><output>${pct(rl.str)}</output></div>
   <div class="sl"><label for="r_o">Sonst Erz einsammeln im Umkreis von</label><input type="range" id="r_o" min="0" max="1" step=".05" value="${rl.ore}"><output>${pct(rl.ore)}</output></div>
   <div class="sl"><label for="r_h">Sonst zur Mitte zurück mit Stärke</label><input type="range" id="r_h" min="0" max="1" step=".05" value="${rl.home}"><output>${pct(rl.home)}</output></div>
   ${has('laser')?`<label class="row" style="font-size:13.5px"><input type="checkbox" id="r_f" ${rl.fire?'checked':''}> Feuern, wenn ein Ziel direkt über mir ist</label>`:''}
   <div class="mute" style="font-size:12.5px;margin-top:6px">Beim Erz heißt 100 %: so weit, wie die Sensoren reichen. ${pre?'Jedes Schiff hat sein eigenes Regelwerk.':'Die Regeln gelten für alle Schiffe gleich.'} Teste sie mit einem Einsatz.</div></div>`+(pre?(!U('kern')?'':`<div class="pane"><h3>Lernkern</h3><div class="items">${itemHTML('kern')}</div>${has('kern')?`<p style="margin:8px 0">Flugdaten: <b>${REC.length}</b> Beispiele aus deinen Einsätzen.${REC.length<150?' <span class="mute">Flieg noch etwas selbst, damit das Netz genug Beispiele hat.</span>':''}</p><button class="go" id="kernTrain" ${REC.length<150?'disabled':''}>Netz mit deinen Flugdaten trainieren</button>`:''}</div>`):(U('brain')?bp:''))
  else c=(U('brain')?bp:'')+(U('size')?`<div class="pane"><h3>Gehirngröße</h3><div class="items">${tierHTML('sens')}${tierHTML('neur')}${itemHTML('rund')}</div></div>`:'')||'<div class="pane"><h3>Labor</h3><p class="mute" style="margin:0">Das Hologramm links zeigt das Gehirn deines besten Schiffs. Hier ist noch vieles kaputt. KOBI repariert das Labor Stück für Stück, mit jedem Auftrag kommt etwas dazu.</p></div>';
  c=versuchHTML()+c;
  if(!pre&&S.brain!=='regel'&&U('roles')){const N=popSize(),nj=nJaeger();c+=`<div class="pane"><h3>Rollen</h3><div class="items">${itemHTML('rollen')}</div>${has('rollen')?`
   <div class="sl"><label for="w_j">Jäger im Schwarm</label><input type="range" id="w_j" min="0" max="1" step="${(1/N).toFixed(3)}" value="${nj/N}"><output>${nj} / ${N}</output></div>
   <div class="mute" style="font-size:12.5px">Sammler: Erz zählt 1,6-fach, Abschüsse wenig. Jäger: Abschüsse zählen fast doppelt, Erz kaum. Jede Rolle wird nur mit ihresgleichen verglichen und gekreuzt. Jäger ohne Waffe werden schnell aussortiert.</div>`:''}</div>`}
  if(!pre&&U('reward'))c+=`<div class="pane"><h3>Belohnung (Fitness)</h3><div class="items">${itemHTML('reward')}</div>${has('reward')?`
   <div class="sl"><label for="w_s">Überleben</label><input type="range" id="w_s" min="0" max="2" step=".1" value="${S.rw.surv}"><output>${S.rw.surv.toFixed(1)}</output></div>
   <div class="sl"><label for="w_o">Erz sammeln</label><input type="range" id="w_o" min="0" max="2" step=".1" value="${S.rw.ore}"><output>${S.rw.ore.toFixed(1)}</output></div>
   <div class="sl"><label for="w_k">Abschüsse</label><input type="range" id="w_k" min="0" max="2" step=".1" value="${S.rw.kill}"><output>${S.rw.kill.toFixed(1)}</output></div>
   <div class="mute" style="font-size:12.5px">So wird jedes Schiff nach dem Einsatz bewertet. Nur die Bewertung entscheidet, wer Kinder bekommt.</div>`:''}</div>`}
 else if(LABTAB==='holo'){const hh=S.hist.filter(h=>h.kind==='holo'),lastH=hh[hh.length-1];
  c=`<div class="pane"><h3>Holodeck</h3><div class="items">${itemHTML('holo')}${tierHTML('waves')}${S.cls==='dat'&&!has('val')&&has('holo')?'':itemHTML('val')}</div></div>`;
  if(has('holo'))c+=`<div class="pane"><h3>Training</h3><p style="margin:0 0 8px">Sektor: <b>${SECTORS[S.sector].name}</b> · ${nWaves()} Trainingswelle${nWaves()>1?'n':''} · Gehirn: <b>${S.brain==='plan'?'Flugplan':S.brain==='netz'?'Neuronetz':'Regeln'}</b>${S.brain==='plan'?` · Ziel: 85 % in der geübten Welle, bisher <b>${pct(S.flag.planTrain||0)}</b>. Geübt wird auf Gefahrenstufe ${holoHeat()}, immer dieselbe Welle.`:''}</p>
   ${S.brain==='regel'?'<p class="coral">Regeln lernen nicht. Stell im Tab „Gehirn“ auf Neuronetz oder Flugplan.</p>':`
   <div class="row"><button data-tr="1">1 Generation (${holoCost()} ◆)</button><button data-tr="10">10 Generationen (${holoCost()*10} ◆)</button><button class="cy" id="watch">Training ansehen</button></div>
   <div id="trp" class="mute" style="margin-top:6px;font-size:13px">${lastH?`Letztes Training: Champion ${pct(lastH.tr)} in den Trainingswellen${lastH.val!=null?', '+pct(lastH.val)+' in den Testwellen':''}.`:'Noch kein Training.'}</div>`}
   <canvas id="hchart" style="width:100%;height:170px;margin-top:8px"></canvas><div class="row" style="font-size:12.5px;gap:14px"><span class="cyan">■ Training (Überleben des Champions)</span>${has('val')?'<span class="gold">■ Testwellen</span>':''}</div></div>`}
 return`<div style="display:grid;grid-template-columns:minmax(0,30%) minmax(0,1fr);gap:10px" class="split"><div></div><div style="display:grid;gap:10px;align-content:start">${tabs}${c}</div></div>`}
function labBind(){LAY.querySelectorAll('[data-vers]').forEach(b=>b.onclick=()=>openVersuch(b.dataset.vers));LAY.querySelectorAll('[data-lt]').forEach(b=>b.onclick=()=>{LABTAB=b.dataset.lt;if(S.newk)delete S.newk['lab_'+LABTAB];rerender()});
 LAY.querySelectorAll('[data-brain]').forEach(b=>b.onclick=()=>{S.brain=b.dataset.brain;logb('Gehirn: '+S.brain);
  if(S.brain==='plan')say('Flugplan aktiv. Die Schiffe ignorieren ihre Sensoren und folgen einem festen Plan. Trainiere im Holodeck mit 1 Welle und schau, was passiert.');
  if(S.brain==='netz')say('Neuronetz aktiv. Die Schiffe reagieren auf das, was ihre Sensoren sehen.');save();rerender()});
 const sl=(id,set)=>{const e=$('#'+id);if(e)e.oninput=()=>{set(+e.value);e.nextElementSibling.textContent=id.startsWith('w_')?(+e.value).toFixed(1):id==='r_d'?dSek(+e.value):pct(+e.value);save()}};
 sl('r_d',v=>{RL().dodge=v;S.flag.ruleEdit=1});sl('r_s',v=>{RL().str=v;S.flag.ruleEdit=1});sl('r_o',v=>{RL().ore=v;S.flag.ruleEdit=1});sl('r_h',v=>{RL().home=v;S.flag.ruleEdit=1});
 LAY.querySelectorAll('[data-lrs]').forEach(b=>b.onclick=()=>{LRS=+b.dataset.lrs;rerender()});const kt=$('#kernTrain');if(kt)kt.onclick=()=>go('mini:pilot');
 {const j=$('#w_j');if(j)j.oninput=()=>{S.roleJ=+j.value;assignRoles();j.nextElementSibling.textContent=nJaeger()+' / '+popSize();save()}}
 sl('w_s',v=>S.rw.surv=v);sl('w_o',v=>S.rw.ore=v);sl('w_k',v=>S.rw.kill=v);
 const f=$('#r_f');if(f)f.onchange=()=>{RL().fire=f.checked?1:0;save()};
 LAY.querySelectorAll('[data-tr]').forEach(b=>b.onclick=()=>holoTrain(+b.dataset.tr));
 const wb=$('#watch');if(wb)wb.onclick=()=>{startRun({holo:true});say('Willkommen im Holodeck. Das ist Trainingswelle 1. Jede Generation sieht genau diese Welle.')};
 LAY.querySelectorAll('[data-mini]').forEach(b=>b.onclick=()=>go('mini:'+b.dataset.mini));
 const hc=$('#hchart');if(hc)drawHoloChart(hc)}
function drawHoloChart(c){const hh=S.hist.filter(h=>h.kind==='holo').slice(-60);const k=c.getContext('2d'),w=c.clientWidth,h=c.clientHeight;c.width=w*DPR;c.height=h*DPR;k.scale(DPR,DPR);
 k.fillStyle='rgba(0,0,0,.25)';k.fillRect(0,0,w,h);k.strokeStyle='rgba(255,255,255,.1)';k.font='11px "IBM Plex Sans"';k.fillStyle='#b9a8c9';
 for(const v of[0,.5,1]){const y=h-12-(h-24)*v;k.beginPath();k.moveTo(30,y);k.lineTo(w,y);k.stroke();k.fillText(pct(v),0,y+4)}
 if(hh.length<1){k.fillText('Noch keine Daten',40,h/2);return}
 const X=i=>30+(w-36)*(hh.length<2?.5:i/(hh.length-1)),Y=v=>h-12-(h-24)*v;
 const line=(key,col)=>{k.strokeStyle=col;k.lineWidth=2;k.beginPath();let st=false;hh.forEach((p,i)=>{if(p[key]==null)return;k[st?'lineTo':'moveTo'](X(i),Y(p[key]));st=true});k.stroke()};
 line('tr','#3fe0cf');line('val','#f2c14e')}
// Flugpläne üben höchstens auf Gefahrenstufe 1. Weiter oben dauert das Auswendiglernen hunderte Generationen (nachgemessen).
const holoHeat=()=>{const h=(S.heat&&S.heat[SECTORS[S.sector].id])||0;return S.brain==='plan'?Math.min(1,h):h};
async function holoTrain(n){if(TRAINING||S.brain==='regel')return;TRAINING=true;LAY.querySelectorAll('[data-tr]').forEach(b=>b.disabled=true);
 for(let i=0;i<n;i++){const c=holoCost();if(S.ore<c){toast('Nicht genug Erz für das Holodeck');break}S.ore-=c;ensurePop();
  const e=evalSet(trainSeeds(),S.sector,S.pop,{mode:'holo',heat:holoHeat()}),bi=e.f.indexOf(Math.max(...e.f));let val=null;
  if(has('val')||(S.cls==='dat'&&has('holo'))){if(S.cls==='dat')S.own.val=1;const v=evalSet(valSeeds,S.sector,S.pop,{mode:'holo',heat:holoHeat()});val=v.surv[bi]}
  S.hist.push({gen:S.gen,kind:'holo',tr:e.surv[bi],val,brain:S.brain,waves:nWaves()});
  if(S.brain==='plan'){const q=Math.max(...e.surv);if(q>=(S.flag.planTrain||0)){S.flag.planTrain=q;S.flag.planHeat=holoHeat()}}
  S.lastFit=Array.from(e.f);evolve(e.f);S.gen++;hud();makroTip();const p=$('#trp');if(p)p.textContent=`Generation ${S.gen}: Champion ${pct(e.surv[bi])} in den Trainingswellen${val!=null?', '+pct(val)+' in den Testwellen':''}.`;
  const hc=$('#hchart');if(hc)drawHoloChart(hc);await new Promise(r=>setTimeout(r,16))}
 TRAINING=false;const hh=S.hist.filter(h=>h.kind==='holo'),L=hh[hh.length-1];
 if(L){if(S.brain==='plan'&&L.tr>=.85)sayOnce('plan85','Der Flugplan hält im Holodeck '+pct(L.tr)+' der Zeit durch! Jetzt der echte Einsatz. Überleg schon mal: Klappt es dort genauso gut?');
  else if(L.val!=null&&L.tr-L.val>.3)sayOnce('gap','Training '+pct(L.tr)+', Testwellen '+pct(L.val)+'. Diese Lücke ist ein Warnsignal: Der Schwarm hat die Trainingswellen zu gut gelernt. Mehr Trainingswellen helfen.');}
 save();checkMis();if(SCN==='room:lab')rerender()}

function bridgeHTML(){const c=S.cls?CLS[S.cls]:null;
 return`<div style="display:grid;grid-template-columns:minmax(0,30%) minmax(0,1fr);gap:10px" class="split"><div></div><div style="display:grid;gap:10px;align-content:start">
 ${heimHTML()}<div class="pane"><h3>Sternkarte</h3><div class="items">${SECTORS.map((s,i)=>{if(i===HEIM&&!S.flag.boss)return'';const own=i===0||has('sec'+i),cur=S.sector===i,cost=Math.round(s.cost);
  return`<div class="it ${cur?'own':''}"><div class="t"><span>${s.name}</span><span class="gold">Erz ×${String(s.mult).replace('.',',')}</span></div><div class="d">${s.desc}</div>
  ${own?heatHTML(s.id)+`<div style="font-size:13px;margin-top:4px">${medalHTML(s.id)} <span class="mute">${esc(medalGoal(s.id))}</span></div>`:''}
  ${cur?'<span class="green" style="font-size:13px">✓ Ziel gewählt</span>':own?`<button class="sm" data-sec="${i}">Als Ziel wählen</button>`:`<button class="sm" data-unl="${i}" ${S.ore<cost?'disabled':''}>${i===HEIM?'Landefähren bauen':'Freischalten'} · ${cost} ◆</button>`}</div>`}).join('')}</div>
 <label class="row" style="font-size:13.5px;margin-top:8px"><input type="checkbox" id="briefChk" ${S.brief!==false?'checked':''}> Einsatzbesprechung vor jedem Einsatz zeigen</label>
 <label class="row" style="font-size:13.5px;margin-top:8px"><input type="checkbox" id="autoHeat" ${S.autoHeat!==false?'checked':''}> Gefahrenstufe nach jedem guten Einsatz automatisch steigern</label>
 <div class="mute" style="font-size:12.5px">Bringt der Schwarm mindestens die Hälfte zurück, wird die nächste Stufe frei. Höhere Stufen: mehr und schnellere Meteoriten, Kaperschiffe, Drohnen, bewachtes Erz. Dafür mehr Erz pro Kristall.</div></div>
 ${c?`<div class="pane"><h3>Kommando</h3><b>${c.name}</b> <span class="mute">· ${c.tag}</span><div class="mute" style="font-size:13px">${clsStory(S.cls)}</div>${clsList(S.cls)}</div>`:''}
 <div class="pane"><h3>Bisher</h3><div class="stat"><div><b>${S.stats.runs}</b><span>Einsätze</span></div><div><b>${S.gen}</b><span>Generationen</span></div><div><b>${pct(S.stats.best)}</b><span>Beste Überlebensrate</span></div><div><b>${S.stats.oreTotal}</b><span>Erz gesamt</span></div></div></div></div></div>`}
/* Rettungsmission: Fortschritt und Ausbau der Fähren. Hier hat überschüssiges Erz einen Zweck. */
function heimHTML(){if(!S.flag.boss)return'';const n=S.resc||0,z=v=>v.toLocaleString('de-DE'),b=k=>has(k)?`<div class="it own"><div class="t">${SHOP[k].name} ✓</div><div class="d">${SHOP[k].desc}</div></div>`:`<div class="it"><div class="t"><span>${SHOP[k].name}</span><span class="gold">${costOf(k)} ◆</span></div><div class="d">${SHOP[k].desc}</div><button class="sm" data-hb="${k}" ${S.ore<costOf(k)?'disabled':''}>Bauen</button></div>`;
 return`<div class="pane" style="border-color:rgba(123,224,123,.5)"><h3>Rettungsmission</h3><div class="row" style="justify-content:space-between"><b>${z(n)} von ${z(PEOPLE)} Menschen gerettet</b>${S.flag.heim?'<button class="sm" id="endAgain">Das Ende noch einmal ansehen</button>':''}</div><div class="bar" style="height:10px;margin:6px 0 8px"><i style="width:${n/PEOPLE*100}%;background:#7be07b"></i></div>
 ${S.flag.heim?'<p class="gold" style="margin:0 0 8px;font-size:13.5px">KOBI empfängt weitere Lebenszeichen aus der Tiefe des Planeten. Fortsetzung folgt in Teil 2.</p>':''}${has('sec'+HEIM)?`<div class="items">${b('fpanz')}${b('fstaf')}</div>`:'<p style="margin:0">Baue unten in der Sternkarte die Landefähren. Jede bringt 150 Menschen zur ARKADIA.</p>'}</div>`}
function medalHTML(id,small){const m=medalOf(id);return MEDALS.map((M,i)=>`<span class="medal" title="${M.n}: Gefahrenstufe ${M.h}" style="${i<m?'background:'+M.c:'border-color:'+M.c+'55'}"></span>`).join('')}
function heatHTML(id){const h=(S.heat&&S.heat[id])||0,hm=Math.max((S.heatMax&&S.heatMax[id])||0,h),b=Math.round((heatK(h).ore-1)*100);
 return`<div class="row" style="gap:6px;font-size:13px"><span>Gefahrenstufe</span><button class="sm" data-heat="${id}:-1" ${h<=0?'disabled':''} aria-label="Stufe senken">−</button><b class="gold" style="min-width:1.6em;text-align:center">${h}</b><button class="sm" data-heat="${id}:1" ${h>=hm?'disabled':''} aria-label="Stufe erhöhen">+</button><span class="mute">frei bis ${hm} · Erz +${b} %</span></div>`}
function bridgeBind(){LAY.querySelectorAll('[data-hb]').forEach(b=>b.onclick=()=>buy(b.dataset.hb));{const e=$('#endAgain');if(e)e.onclick=()=>storyEnd(()=>go('room:bridge'))}const bc=$('#briefChk');if(bc)bc.onchange=()=>{S.brief=bc.checked;save()};const ah=$('#autoHeat');if(ah)ah.onchange=()=>{S.autoHeat=ah.checked;save()};
 LAY.querySelectorAll('[data-heat]').forEach(b=>b.onclick=()=>{const[id,d]=b.dataset.heat.split(':');if(!S.heatMax)S.heatMax={};const hm=Math.max(S.heatMax[id]||0,S.heat[id]||0);S.heat[id]=clamp((S.heat[id]||0)+ +d,0,hm);save();rerender()});LAY.querySelectorAll('[data-sec]').forEach(b=>b.onclick=()=>{S.sector=+b.dataset.sec;save();rerender()});
 LAY.querySelectorAll('[data-unl]').forEach(b=>b.onclick=()=>{const i=+b.dataset.unl,c=SECTORS[i].cost;if(S.ore<c)return;S.ore-=c;S.own['sec'+i]=1;S.sector=i;logb('Sektor freigeschaltet: '+SECTORS[i].name);
  say(['','Kurs auf das Drohnennest. Hier haben die Kaperer ihre Drohnen gebaut. Vorsicht: Die lernen mit.','Kurs auf den Seitensturm. Die Ionenspur der Kaperer führt mitten hinein. Gefahr von der Seite!','Kurs auf die Wächter-Zone. Irgendwo dahinter sind die anderen. Und davor: er.','Die Landefähren sind fertig. Kurs auf den Rettungsplaneten! Unser Schwarm begleitet sie, und diesmal geht es nicht um Erz.'][i],1);save();hud();rerender()})}

/* ---------- Spielstand als Datei ---------- */
function saveFileDown(){save();const d={};for(const k of [KEY,KEY+'-rec']){const v=localStorage.getItem(k);if(v!=null)d[k]=v}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({app:'projekt-schwarm',version:1,datum:new Date().toISOString(),daten:d})],{type:'application/json'}));
 a.download='schwarm-spielstand-'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
function saveFileUp(text){let f,ok=false;try{f=JSON.parse(text);const j=JSON.parse(f.daten[KEY]);ok=f.app==='projekt-schwarm'&&j&&j.v===1&&Object.keys(f.daten).every(k=>(k===KEY||k===KEY+'-rec')&&typeof f.daten[k]==='string')}catch(e){}
 if(!ok){alert('Das ist keine Spielstand-Datei von Projekt Schwarm.');return}
 if(!confirm('Spielstand aus der Datei laden? Dein aktueller Stand in diesem Browser wird ersetzt.'))return;
 try{localStorage.removeItem(KEY+'-rec');for(const[k,v]of Object.entries(f.daten))localStorage.setItem(k,v)}catch(e){alert('Der Browser lässt das Speichern nicht zu.');return}location.reload()}

/* ---------- Logbuch-Menü ---------- */
function openMenu(tab){MENUTAB=tab;let o=$('.center.menuov');if(!o){o=document.createElement('div');o.className='center menuov';o.onclick=e=>{if(e.target===o)o.remove()};LAY.appendChild(o)}
 const tabs=[['auftrag','Aufträge'],['lekt','Lektionen'],['bord','Bordaufgaben'],['wissen','Datenbank'],['log','Bordbuch'],['stat','Statistik'],['ahnen','Ahnengalerie'],['formen','Bauformen'],['spiel','Spiel']];let c='';
 if(tab==='auftrag')c=MIS.slice(0,-1).map((m,i)=>`<div class="kn ${i>S.mis?'lock':''}"><h4>${i<S.mis?'✓ ':i===S.mis?'▶ ':''}${esc(i<=S.mis?m.t:'???')}</h4><p>${i<=S.mis?esc(m.d):'Noch geheim.'}</p></div>`).join('');
 else if(tab==='bord')c='<p class="mute" style="margin:0 0 8px">Die Minispiele, die KOBI dir nach Einsätzen angeboten hat. Hier kannst du sie wiederholen.</p><div class="items">'+taskList()+'</div>'+versuchHTML(true);
 else if(tab==='lekt')c='<p class="mute" style="margin:0 0 8px">KOBIs Erklärungen zum Nachlesen.</p>'+lessonList();
 else if(tab==='wissen')c=Object.entries(KNOW).map(([k,e])=>S.know[k]?`<div class="kn"><h4>${esc(e.t)}</h4><p>${esc(e.p)}</p><p class="ex">${esc(e.ex)}</p>${echtBtn(k)}</div>`:`<div class="kn lock"><h4>??? </h4><p class="ex">Noch nicht entdeckt.</p></div>`).join('');
 else if(tab==='log')c=(KLOG.length?'<h4 style="margin:0 0 6px">KOBI hat zuletzt gesagt</h4><div class="loglist" style="margin-bottom:14px">'+KLOG.slice(0,8).map(l=>`<p>${esc(l)}</p>`).join('')+'</div><h4 style="margin:0 0 6px">Bordbuch</h4>':'')+'<div class="loglist">'+(S.log.length?S.log.map(l=>`<p>${esc(l)}</p>`).join(''):'<p>Noch leer.</p>')+'</div>';
 else if(tab==='stat')c='<p class="mute" style="margin:0">Echte Einsätze: Überlebensrate (orange) und gelieferte Erzmenge (gold, relativ).</p><canvas id="schart" style="width:100%;height:260px"></canvas>';
 else if(tab==='ahnen')c=galleryHTML();else if(tab==='formen')c=has('brut')?formsHTML():'<p>Noch leer. Sobald die Brutkammer läuft, entstehen hier neue Bauformen.</p>';
 else c=`<div class="kn"><h4>Über das Spiel</h4><p>Projekt Schwarm ist ein Lernspiel über künstliche Intelligenz und noch in Arbeit (work in progress). Es wird laufend erweitert, manches ist noch nicht fertig ausbalanciert.</p><p class="ex">Rückmeldungen sind sehr willkommen: Was macht Spaß, was ist unklar, wo hängt es? Dafür gibt es ein Formular auf <a href="https://informatikinschule.de/projekte.html?spiel=Projekt%20Schwarm#rueckmeldung" target="_blank" rel="noopener" style="color:var(--cyan)">informatikinschule.de</a>.</p><p class="mute" style="font-size:13px">Der Spielstand wird nur in diesem Browser gespeichert. Lizenz: <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.de" target="_blank" rel="noopener" style="color:var(--cyan)">CC BY-SA 4.0</a> (Namensnennung, Weitergabe unter gleichen Bedingungen), Quelltext auf <a href="https://github.com/svo-rene/projekt-schwarm" target="_blank" rel="noopener" style="color:var(--cyan)">GitHub</a>.</p></div>
 <h4 style="margin:10px 0 4px">Anzeige</h4><label class="row" style="font-size:14px;margin:4px 0"><input type="checkbox" id="gfx3" ${GFX.d3?'checked':''} ${SHIP3D.broken?'disabled':''}> Mutterschiff in 3D${SHIP3D.broken?' <span class="mute">(auf diesem Gerät nicht möglich oder zu langsam)</span>':''}</label><label class="row" style="font-size:14px;margin:4px 0 10px"><input type="checkbox" id="gfxS" ${GFX.shake?'checked':''}> Bild wackelt bei Treffern</label>
 <h4 style="margin:10px 0 4px">Spielstand</h4><p>Der Spielstand wird automatisch nur in diesem Browser gespeichert, nicht auf einem Server. Als Datei kannst du ihn mitnehmen, z. B. auf einen USB-Stick oder an einen anderen Rechner.</p><p style="display:flex;gap:8px;flex-wrap:wrap"><button id="stDown">💾 Spielstand herunterladen</button><button id="stUp">📂 Spielstand laden</button><input type="file" id="stFile" accept=".json,application/json" hidden></p><button id="reset" style="border-color:var(--coral);color:var(--coral)">Neues Spiel beginnen</button>`;
 o.innerHTML=`<div class="pane menu" role="dialog" aria-label="Logbuch"><div class="rhead"><h2 style="font-size:19px">Logbuch</h2><span style="flex:1"></span><button id="mclose" aria-label="Schließen">✕</button></div>
 <div class="tabs">${tabs.map(([k,n])=>`<button data-mt="${k}" aria-selected="${tab===k}">${n}</button>`).join('')}</div><div class="mb">${c}</div></div>`;
 o.querySelectorAll('[data-mt]').forEach(b=>b.onclick=()=>openMenu(b.dataset.mt));$('#mclose').onclick=()=>o.remove();if(tab==='ahnen')galleryBind(o);if(tab==='formen'&&has('brut'))formsBind(o);o.querySelectorAll('[data-les]').forEach(b=>b.onclick=()=>{o.remove();showLesson(b.dataset.les,true)});o.querySelectorAll('[data-vers]').forEach(b=>b.onclick=()=>{o.remove();RUN=null;openVersuch(b.dataset.vers)});o.querySelectorAll('[data-task]').forEach(b=>b.onclick=()=>{o.remove();RUN=null;go('mini:'+b.dataset.task)});
 const sd=$('#stDown');if(sd){sd.onclick=saveFileDown;$('#stUp').onclick=()=>$('#stFile').click();$('#stFile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(f)saveFileUp(await f.text())}}
 for(const[id,k]of[['gfx3','d3'],['gfxS','shake']]){const e=$('#'+id);if(e)e.onchange=()=>{GFX[k]=e.checked;gfxSave()}}
 const r=$('#reset');if(r)r.onclick=()=>{if(r.dataset.c){localStorage.removeItem(KEY);location.reload()}else{r.dataset.c=1;r.textContent='Wirklich? Alles geht verloren. Nochmal klicken.'}};
 const sc=$('#schart');if(sc){const hh=S.hist.filter(h=>h.kind==='real').slice(-60),k=sc.getContext('2d'),w=sc.clientWidth,h=sc.clientHeight;sc.width=w*DPR;sc.height=h*DPR;k.scale(DPR,DPR);
  if(hh.length){const mo=Math.max(...hh.map(x=>x.ore),1),X=i=>8+(w-16)*(hh.length<2?.5:i/(hh.length-1)),Y=v=>h-10-(h-20)*v;
   k.fillStyle='rgba(242,193,78,.35)';hh.forEach((p,i)=>k.fillRect(X(i)-3,Y(p.ore/mo),6,h-10-Y(p.ore/mo)));
   k.strokeStyle='#e8743f';k.lineWidth=2;k.beginPath();hh.forEach((p,i)=>k[i?'lineTo':'moveTo'](X(i),Y(p.surv)));k.stroke()}else{k.fillStyle='#b9a8c9';k.fillText('Noch keine Einsätze.',10,30)}}
 $('#mclose').focus()}

/* ---------- Einleitung ---------- */
const STORY=[
 {k:'Aufwachen',t:'Ein Alarm. Kälte. Deine Kryokapsel öffnet sich zischend. Eigentlich solltest du auf einem neuen Planeten aufwachen, zusammen mit 2.400 anderen Menschen an Bord der ARKADIA. Doch das Licht ist rot. Und es ist still.'},
 {k:'Leer',t:'Alle anderen Kapseln stehen offen. Leer. Schleifspuren führen zur Andockschleuse. Die ARKADIA treibt beschädigt in einem Trümmergürtel, weit weg von ihrem Kurs.'},
 {k:'Die Kaperer',t:'Die Außenkameras zeigen fremde Schiffe, die angedockt haben. Sie haben die Schlafenden mitgenommen und den Bordcomputer zerschossen. Deine Kapsel hatte einen Defekt, darum haben sie dich übersehen. Du bist die letzte Person an Bord.'},
 {k:'Erz',t:'Die Reaktoren sind fast leer. Ohne Erz läuft nichts, keine Lebenserhaltung, keine Reparatur. Erz gibt es draußen zwischen den Meteoriten. Du kannst selbst hinausfliegen. Aber dein Cockpit hat nur drei Rettungskapseln. Wenn keine mehr übrig ist, ist es vorbei.'},
 {k:'Der Schwarm',t:'Du brauchst also Schiffe, die ohne dich fliegen. Und die selbst dazulernen: aus deinen Flügen, durch Evolution, mit Daten. Einen Schwarm, der stark genug wird, um der Spur der Kaperer zu folgen. Irgendwo da draußen sind die anderen.'}];
function storyIntro(i=0){$('#hud').style.visibility='hidden';const o=document.createElement('div');o.className='center';o.style.background='linear-gradient(180deg,rgba(6,3,12,.2),rgba(6,3,12,.75))';o.style.placeItems='end center';
 const s=STORY[i];
 o.innerHTML=`<div class="pane box" role="dialog" aria-label="Einleitung" style="margin-bottom:6vh;width:min(680px,100%)">${i===0?'<div class="big" style="font-size:40px;letter-spacing:.06em;text-shadow:0 0 24px rgba(63,224,207,.6)">PROJEKT SCHWARM</div><div class="hd" style="letter-spacing:.14em;font-size:12px;color:var(--gold)">WORK IN PROGRESS · EIN LERNSPIEL ÜBER KÜNSTLICHE INTELLIGENZ</div>':''}
 <div class="hd" style="letter-spacing:.16em;font-size:12px;color:var(--rust);text-transform:uppercase;margin-top:6px">${i+1} / ${STORY.length} · ${s.k}</div>
 <p id="stx" style="font-size:18px;line-height:1.5;min-height:5.5em;margin:8px 0 12px"></p>
 <div class="row"><button class="go" id="snext">${i<STORY.length-1?'Weiter':'Kommando übernehmen'}</button><span style="flex:1"></span><button class="sm" id="sskip">Einleitung überspringen</button></div></div>`;
 LAY.innerHTML='';LAY.appendChild(o);const p=$('#stx');let n=0;const iv=setInterval(()=>{n+=2;p.textContent=s.t.slice(0,n);if(n>=s.t.length)clearInterval(iv)},22);
 const fin=()=>{clearInterval(iv);chooseClass()};
 $('#snext').onclick=()=>{if(n<s.t.length){n=s.t.length;p.textContent=s.t;clearInterval(iv);return}clearInterval(iv);if(i<STORY.length-1)storyIntro(i+1);else fin()};
 $('#sskip').onclick=fin;$('#snext').focus()}

/* ---------- Das Ende ---------- */
const ENDE=[
 {k:'Die letzte Fähre',t:'Die letzte Fähre setzt auf. 2.400 Menschen sind zurück an Bord der ARKADIA. In den Gängen brennt wieder Licht, irgendwo lacht jemand, und auf KOBIs Konsole steht ein Stück Kuchen. KOBI kann keinen Kuchen essen. KOBI ist trotzdem gerührt.'},
 {k:'Wer die Kaperer sind',t:'KOBI hat inzwischen den Funk der Kaperer entschlüsselt. In ihren Schiffen sitzt niemand. Sie sind ein Schwarm wie deiner. Menschen haben ihn vor langer Zeit gebaut, um Schiffbrüchige zu retten. Punkte gab es für jeden Menschen, den ein Schiff zum Planeten bringt.'},
 {k:'Perfekt gelernt',t:'Also lernte der Schwarm, Menschen zum Planeten zu bringen. Alle, die er finden konnte. Auch die, die niemand retten musste. Niemand war böse. Das Ziel war nur ungenau beschrieben, und irgendwann hat niemand mehr nachgeschaut.'},
 {k:'Eine Zeile',t:'Du änderst eine einzige Zeile: Punkte gibt es nur noch für Menschen, die um Hilfe gerufen haben. Dann wartest du, denn Lernen braucht Generationen. Nach ein paar Wochen begleitet das erste Kaperschiff deinen Schwarm durch den Trümmergürtel. Es schießt nicht. Es passt auf.'}];
/* Ausblick auf Teil 2 (Ideen dazu: docs/teil-2.md) */
const AUSBLICK=`<svg viewBox="0 0 640 190" role="img" aria-label="Sechs kleine Roboter vor einem Höhleneingang, aus der Tiefe kommt ein Signal" style="width:100%;max-height:34vh;display:block;border-radius:8px;margin:8px 0">
 <defs><linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#081c24"/><stop offset="1" stop-color="#1f5a4c"/></linearGradient><radialGradient id="sg"><stop offset="0" stop-color="#ffd88a"/><stop offset="1" stop-color="#ffd88a" stop-opacity="0"/></radialGradient></defs>
 <rect width="640" height="190" fill="url(#hg)"/>${[[40,30],[120,58],[210,22],[300,48],[385,18],[590,34],[250,80],[70,88]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.4" fill="#fff" opacity=".7"/>`).join('')}
 <path d="M0 150 Q90 118 190 140 T360 128 L420 70 Q500 22 570 62 L640 96 V190 H0Z" fill="#12352f"/><path d="M452 190 V128 Q500 66 548 128 V190Z" fill="#040b0c"/><circle cx="500" cy="158" r="34" fill="url(#sg)" opacity=".75"/>${[14,26,38].map((r,i)=>`<path d="M${500-r} 156 A${r} ${r} 0 0 1 ${500+r} 156" fill="none" stroke="#ffd88a" stroke-width="2" opacity="${.9-i*.25}"/>`).join('')}
 <path d="M0 172 Q160 156 330 168 T640 170 V190 H0Z" fill="#0b2320"/>${[0,1,2,3,4,5].map(i=>{const x=96+i*52,y=166-(i%2)*3;return`<g transform="translate(${x} ${y})"><path d="M-7 0V9M7 0V9" stroke="#8fa3ad" stroke-width="3"/><rect x="-11" y="-16" width="22" height="17" rx="4" fill="#cfd9e2"/><rect x="-11" y="-16" width="22" height="4" rx="2" fill="#e8743f"/><rect x="-7" y="-31" width="14" height="12" rx="4" fill="#cfd9e2"/><circle cx="2" cy="-25" r="3" fill="#3fe0cf"/><path d="M0 -31V-37" stroke="#8fa3ad" stroke-width="2"/><circle cx="0" cy="-38" r="2" fill="#f2c14e"/></g>`}).join('')}</svg>`;
function storyEnd(done,i=0){const s=ENDE[i],last=i>=ENDE.length,aus=i>ENDE.length;LAY.innerHTML='';const o=document.createElement('div');o.className='center';o.style.background='linear-gradient(180deg,rgba(6,3,12,.25),rgba(6,3,12,.8))';
 const f=S.forms?Object.keys(S.forms).length:0,z=v=>Math.round(v).toLocaleString('de-DE'),R=[['regel','Regeln geschrieben'],['super','ein Netz mit deinen Flügen trainiert'],['evo','Evolution gestartet'],['overfit','Overfitting entlarvt'],['hack','Reward Hacking erlebt'],['bias','Bias in Daten gefunden'],['ziel','ein falsches Ziel berichtigt']].filter(([k])=>S.know[k]||k==='ziel').map(x=>x[1]);
 o.innerHTML=`<div class="pane box" role="dialog" aria-label="Das Ende" style="width:min(680px,100%)">`+(aus?`<div class="hd" style="letter-spacing:.16em;font-size:12px;color:var(--rust);text-transform:uppercase">Ein Signal aus der Tiefe</div>${AUSBLICK}<p style="font-size:16.5px;line-height:1.5;margin:8px 0">KOBI stellt das Kuchenstück beiseite. Unter der Oberfläche des Planeten sind noch mehr Lebenszeichen: Menschen von anderen Schiffen, über viele Jahre hierher gebracht. Dort unten kommt keine Fähre hin, und kein Schwarm.</p><p style="font-size:16.5px;line-height:1.5;margin:8px 0">Aber im Frachtraum steht eine Kiste mit sechs alten Erkundungsrobotern. Sie können laufen. Alles andere müssen sie noch lernen.</p><p class="gold" style="font-weight:700;margin:0 0 12px">Fortsetzung folgt in Teil 2</p>`:last?`<div class="hd" style="letter-spacing:.16em;font-size:12px;color:var(--rust);text-transform:uppercase">Dein Weg</div><div class="big" style="margin:4px 0">Deine Crew ist zu Hause</div>
 <div class="stat"><div><b>${z(S.stats.runs)}</b><span>Einsätze</span></div><div><b>${z(S.gen)}</b><span>Generationen</span></div><div><b>${f} von ${HULLS.length}</b><span>Bauformen entdeckt</span></div><div><b>${z(S.stats.oreTotal)}</b><span>Erz geliefert</span></div></div>
 <p>Du hast ${R.slice(0,-1).join(', ')}${R.length>1?' und ':''}${R[R.length-1]}. Genau so entsteht KI: Menschen legen fest, was gut ist, und prüfen, was daraus wird.</p>`
 :`<div class="hd" style="letter-spacing:.16em;font-size:12px;color:var(--rust);text-transform:uppercase">${i+1} / ${ENDE.length} · ${s.k}</div><p style="font-size:18px;line-height:1.5;min-height:6em;margin:8px 0 12px">${s.t}</p>`)+`<div class="row"><button class="go" id="enext">${aus?'Weiterspielen':'Weiter'}</button></div></div>`;
 LAY.appendChild(o);$('#enext').onclick=()=>aus?done():storyEnd(done,i+1);$('#enext').focus({preventScroll:true})}

/* ---------- Kommando-Wahl ---------- */
// Vor- und Nachteile direkt aus den Kostenfaktoren, damit Text und Spiel immer übereinstimmen
const CLSX={ing:'Regelschiffe holen 60 % mehr Erz',zue:'Größerer Schwarm, sobald die Brutkammer läuft',dat:'Testwellen im Holodeck gratis'};
function clsList(k){const c=CLS[k],R=[['eng','Bauteile im Maschinenraum'],['hangar','Hangar: Schiffe, Kapseln, Brutkammer'],['lab','Labor und Holodeck-Training']];
 const pro=[CLSX[k]],con=[];R.forEach(([r,n])=>{const f=c[r]||1;if(f<1)pro.unshift(`${n} ${Math.round((1-f)*100)} % billiger`);else if(f>1)con.push(`${n} ${Math.round((f-1)*100)} % teurer`)});
 const nb=t=>t.replace(/(\d+) %/g,'$1\u00a0%');return`<ul class="clsl">${pro.map(t=>`<li class="green">+ ${nb(t)}</li>`).join('')}${con.map(t=>`<li class="coral">− ${nb(t)}</li>`).join('')}</ul>`}
const clsStory=k=>CLS[k].desc.split('. ')[0]+'.';
function chooseClass(){const o=document.createElement('div');o.className='center';
 o.innerHTML=`<div class="pane box" role="dialog" aria-label="Kommando wählen"><div class="mute hd" style="letter-spacing:.14em;font-size:12px">PROJEKT SCHWARM · DEINE KAPSEL</div><div class="big">Wer bist du?</div>
 <p>Auf deiner Kapsel steht dein Beruf. Er entscheidet, was dir an Bord leichtfällt.</p>
 <div class="cards">${Object.entries(CLS).map(([k,c])=>`<button class="card" data-cls="${k}"><span class="rar r${k==='ing'?0:k==='zue'?2:1}">${c.tag}</span><span class="nm">${c.name}</span><span class="mute">${clsStory(k)}</span>${clsList(k)}</button>`).join('')}</div></div>`;
 LAY.innerHTML='';LAY.appendChild(o);
 o.querySelectorAll('[data-cls]').forEach(b=>b.onclick=()=>{$('#hud').style.visibility='';S.cls=b.dataset.cls;S.flag.story3=1;if(S.cls==='zue')S.lv.pop=1;S.pop=[];ensurePop();S.enemy=null;logb('Kommando: '+CLS[S.cls].name);save();hud();go('hub');
  say('… Systemstart … Ein Mensch! Du lebst! Ich bin KOBI, der Bordcomputer. Na ja, was die Kaperer von mir übrig gelassen haben. Wir haben ein einziges Erzschiff. Das musst du selbst fliegen, aber vorsichtig: Wir haben nur 3 Rettungskapseln. Klick unten rechts auf „Einsatz starten“.',1)})}

/* ---------- Handy: Klassen am body, die nur das CSS für kleine Bildschirme einschalten ---------- */
const isPh=()=>innerWidth<=760||innerHeight<=500;let PHH=-1;
function phTick(){const b=document.body,ph=isPh();b.classList.toggle('ph',ph);$('#toast').classList.toggle('low',!!LAY.querySelector('.center')); // offenes Fenster: Einblendungen darunter
 if(!ph)return;b.classList.toggle('port',innerHeight>innerWidth);
 const md=!!document.querySelector('#layer .center');b.classList.toggle('modal',md);b.classList.toggle('inrun',SCN==='run'&&!!RUN&&!RUN.done&&!md);b.classList.toggle('me',!!(RUN&&RUN.me&&RUN.me.alive));
 const h=Math.ceil($('#hud').getBoundingClientRect().bottom);if(h!==PHH){PHH=h;document.documentElement.style.setProperty('--hudh',h+'px')}}
$('#rotOk').onclick=()=>document.body.classList.add('rotok');

/* ---------- Hauptschleife ---------- */
function frame(now){const dt=Math.min(.1,(now-lastT)/1000);lastT=now;tNow+=dt;phTick();cx.setTransform(DPR,0,0,DPR,0,0);
 try{if(SCN==='hub')hubFrame(tNow);else if(SCN==='run'&&RUN)runFrame(dt);else if(SCN.startsWith('room:'))roomFrame(SCN.slice(5),tNow);else if(SCN.startsWith('mini:'))MINI[SCN.slice(5)].frame(dt,tNow)}catch(e){console.error(e)}
 if(KCUR&&!kobiBlocked(dt)){KT-=dt;KSHOWN+=dt;if(KT<=0)nextSay()}drawKobi(tNow,!!KCUR);requestAnimationFrame(frame)}
function migrate2(){if(S.flag.v2)return;S.flag.v2=1;if(!S.cls)return;const o=S.mis;S.mis=o<=2?o:o===3?4:o<=13?o+1:o===14?15:o;
 if(has('brut')){S.lv.pop=Math.min(6,S.lv.pop+2);S.pilotOn=false}else{S.ruleShips=Math.min(MAXFLEET,S.ruleShips||1);ensurePop();S.pop.forEach(g=>{g.br=g.br||'regel';if(!g.rl)g.rl=cloneRl()})}S.flag.v2say=1;save()}
/* Zwei neue Aufträge (Einseitig geübt, Scanner trainieren): alte Spielstände auf die neue Zählung bringen */
function migrate3(){if(S.flag.v3)return;S.flag.v3=1;if(!S.cls)return;const o=S.mis;S.mis=o===17?MI.frei:o===16?MI.heim:o===15?MI.scan:o;if(S.mis>MI.lohn)unlock('general');if(S.flag.planReal==null)delete S.flag.planTrain;save()}
function boot(){if(!load()){S=fresh()}loadRec();migrate2();migrate3();if(!S.pop.length&&S.cls)ensurePop();hud();if(S.over){go('hub');showGameOver()}else if(!S.cls){go('hub');storyIntro()}else{go('hub');if(S.flag.v2say===1){S.flag.v2say=2;save();say(has('brut')?'Update eingespielt! Du kannst jetzt selbst mitfliegen: Auf dem Mutterschiff unten rechts „Selbst fliegen“ einschalten. Dein Schiff zählt nicht für die Auslese. Und beim Fliegen siehst du rechts die Sensoren und das Netz des ausgewählten Schiffs.':'Update eingespielt! Ab jetzt fliegst du Schiff 1 selbst. Weitere Schiffe baust du im Hangar, jedes mit eigenen Regeln. Später lernt ein Netz aus deinen Flügen.')}else if(S.flag.kompass===1){S.flag.kompass=2;save();say('Update eingespielt! Deine Schiffe haben jetzt einen KOMPASS: Er zeigt zum nächsten Erz und zum nächsten Ziel, auch zum Boss. Waffen zielen bis 35° schräg. Und wer sich am Rand versteckt, bekommt keine Punkte mehr für Überleben. Die Hälfte des Schwarms hat neue Baupläne bekommen.')}else if(!S.flag.story3){S.flag.story3=1;save();say('Update eingespielt! Meine Erinnerung ist zurück: Wir sind die ARKADIA, ein Kolonieschiff. Kaperer haben alle anderen aus den Kryokapseln geholt. Du bist die letzte Person an Bord. Fliegst du selbst, schützen dich 3 Rettungskapseln, oben in der Leiste. Ohne Kapsel ist es vorbei.',1)}else say('Willkommen zurück! '+MIS[S.mis].d)}requestAnimationFrame(frame)}
if(!/[?&]weihnachten=/.test(location.search))boot(); // Weihnachts-Special startet stattdessen js/weihnachten.js
function seedPart(k){const L=[DRIVES,DEFS,WPNS],slot=L.findIndex(l=>l.some(o=>o.id===k)),oi=L[slot].findIndex(o=>o.id===k);if(!has('brut'))return;S.pop.forEach(g=>{if(Math.random()<.35)g.d[slot]=oi})}
