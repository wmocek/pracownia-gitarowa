const DYN = { 1: 'p', 1.5: 'dim.', 2: 'mp', 3: 'mf', 4: 'f' };
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => String(a + i));
const PIECES = {
  giuliani: {
    id: 'giuliani', tab: 'Giuliani', title: 'Moderato', composer: 'Mauro Giuliani', years: '1781–1829', sub: 'nr 18 w zbiorze', img: 'nuty/giuliani.jpg', acc: '#0071e3',
    lead: 'Krótkie studium na trzy plany brzmienia: bas grany kciukiem, równy puls ósemek w środku (i–m) i śpiewna melodia na górze (a). Cała sztuka polega na tym, żeby te trzy warstwy brzmiały jak trzech różnych muzyków.',
    facts: [['Metrum', '3/4'], ['Tempo docelowe', '♩ = 92'], ['Takty', '16 + powtórka'], ['Charakter', 'mf, spokojnie, równo']],
    target: 92, start: 60, unit: '♩', epb: 2, epbar: 6, maxGap: 2, startPos: 0, longShort: false,
    met: { beats: 3, sub: 2, subOn: false },
    pcs: [0, 2, 4, 5, 7, 9, 11, 8, 6], dyn: null, dynTarget: 8, gapOk: 20, hasRepeats: true,
    seq: rep => rep ? range(1, 16).concat(range(1, 16)) : range(1, 16),
    keys: [
      ['Trzy plany, trzy głośności', 'Melodia na górze najgłośniej, bas o krok ciszej, ósemki w środku najciszej. Ósemki to tło jak tykanie zegara: równe, miękkie, nigdy nie zagłuszają melodii.'],
      ['Kropki to palce prawej ręki', 'Wydanie używa notacji z epoki Giulianiego: „+” to kciuk (p), „·” to i, „··” to m, „···” to a. Litery dopisane przez nauczyciela („a”, „m”) mówią to samo.'],
      ['Melodia trzyma pełną wartość', 'Półnuty i ćwierćnuty w górnym głosie brzmią do końca, gdy pod nimi idą ósemki. Palec lewej ręki zostaje na strunie, a i ani m nie dotykają struny melodii przy powrocie.'],
      ['Ósemki nie uciekają', 'Ciąg równych ósemek naturalnie przyspiesza. Licz „raz-i, dwa-i, trzy-i”, metronom stawiaj na ćwierćnuty, a przy pierwszym czytaniu włącz też ósemki.']
    ],
    bars: [
      { r: '1–4', t: 'Fraza 1', tags: ['Prawa ręka', 'Dynamika'], d: 'Start mf. Bas na „raz” kciukiem (+), dalej ósemki i–m na zmianę, nigdy i–i. W takcie 3 melodia idzie ćwierćnutami, każda palcem a (czerwone „a a a”), a pod każdą bas kciukiem (+ + +). Melodia wychodzi do przodu, ósemki zostają z tyłu. Dopisek „4x”: takt 3 zagraj cztery razy pod rząd, zanim pójdziesz dalej.' },
      { r: '5–8', t: 'Fraza 2', tags: ['Prawa ręka', 'Frazowanie'], d: 'Znów „a” w kółku na melodii i „4x”. Półnuty w melodii trzymaj pełne dwie ćwierćnuty. W takcie 8 jest pauza ósemkowa na górze i krótki pochód w górę zakończony basem kciukiem: pauzę słychać, kadencji nie przyspieszaj. To oddech przed drugą połową.' },
      { r: '9–12', t: 'Fraza 3', tags: ['Prawa ręka', 'Lewa ręka'], d: 'Charakter frazy 1 wraca: „m”, potem „a a” w kółku i „4x”. W takcie 12 ósemki idą ciągiem pod melodią, a na końcu jest palec 4. Zmianę pozycji przygotuj wcześniej, na ostatniej ósemce poprzedniej grupy, a nie w ostatniej chwili.' },
      { r: '13–16', t: 'Fraza 4 i zakończenie', tags: ['Lewa ręka', 'Rytm'], d: 'W takcie 13 pojawia się G♯ (palec 2): dźwięk prowadzący, wyraźny, ale bez akcentu. Przy taktach 14 i 15 nauczyciel dopisał „5x”. To najtrudniejsze miejsce, więc każdy z nich ćwicz po pięć razy. Na koniec arpeggio i–m–a (w kółku): równo, ostatni dźwięk niech wybrzmi. Przy powtórce wróć na początek bez przerwy w pulsie.' }
    ],
    marks: [
      ['+  ·  ··  ···', 'Palce prawej ręki w starej notacji: p, i, m, a.'],
      ['„a” w czerwonym kółku', 'Melodię gra palec a, pełniej niż resztę. Możesz spróbować apoyando (z oparciem na strunie niżej) dla śpiewnego dźwięku.'],
      ['4x, 5x', 'Powtórz zaznaczony takt tyle razy pod rząd, bez zatrzymania. Dalej idź dopiero wtedy, gdy wszystkie powtórzenia są czyste.'],
      ['[1] – [4]', 'Numery fraz: każda linijka to jedna fraza czterotaktowa.'],
      ['Nawiasy kwadratowe', 'Granice fragmentów do osobnego ćwiczenia.'],
      ['„i m a” w kółku', 'Kolejność palców w końcowym arpeggio.'],
      ['3.11.26', 'Data zadania utworu.']
    ],
    plan: [
      { n: 'Puls prawej ręki', bpm: 60, d: 'Bez lewej ręki: kciuk na basowej strunie, i–m na strunie G w równych ósemkach. Dwie minuty, aż brzmi jak maszyna do szycia.' },
      { n: 'Bas i ósemki', bpm: 60, d: 'Całość bez melodii. Sprawdź, czy ósemki są równe i ciche.' },
      { n: 'Melodia i bas', bpm: 60, d: 'Bez ósemek: śpiewna linia palcem a nad basem. Słuchaj, czy półnuty trwają do końca.' },
      { n: 'Frazami', bpm: 66, d: 'Każda z czterech fraz osobno, takty z „4x” i „5x” z powtórzeniami. Potem połącz frazy 1+2 i 3+4.' },
      { n: 'Całość i tempo', bpm: 92, d: 'Trener tempa od 72 do 92 (o 4 co 4 takty). Nagraj i oceń; podnoś tempo, gdy wynik ma co najmniej 85.' }
    ],
    fix: {
      even: 'Ósemki w środku są nierówne. Zagraj sam puls i–m na otwartej strunie G z metronomem na ósemki, potem dodaj bas, a melodię na końcu.',
      gallop: 'Słychać „galop”: ósemki układają się w długa–krótka. Zwykle jeden z palców i/m jest wolniejszy albo cięższy. Ćwicz z akcentem na m, potem na i, a na końcu bez akcentu.',
      dyn: 'Mało różnicy między melodią a tłem. Melodię (a) graj pełniej, ósemki (i–m) ciszej, bliżej struny. Ćwiczenie: melodia f, ósemki pp.',
      gaps: 'Dźwięki gasną, zanim zabrzmi następny. Trzymaj palce lewej ręki na półnutach melodii i na basie do końca ich wartości.'
    }
  },
  horecki: {
    id: 'horecki', tab: 'Horecki', title: 'Amusement', composer: 'Feliks Horecki', years: '1796–1870', sub: 'op. 18 nr 10', img: 'nuty/horecki.jpg', acc: '#bf4800',
    lead: '„Amusement” znaczy „rozrywka”: utwór ma się uśmiechać. Lekki taniec w 6/8 grany dwudźwiękami (tercje i seksty) w dwóch częściach: A (takty 1–8 z pierwszym i drugim zakończeniem) i B (takty 9–16), każda z powtórzeniem.',
    facts: [['Metrum', '6/8 (liczone na dwa)'], ['Tempo docelowe', '♩. = 60'], ['Takty', 'przedtakt + 16, z powtórkami'], ['Forma', 'A ‖: :‖ B ‖: :‖']],
    target: 60, start: 40, unit: '♩.', epb: 3, epbar: 6, maxGap: 5, startPos: 5, longShort: true,
    met: { beats: 2, sub: 3, subOn: true },
    pcs: [0, 2, 4, 5, 7, 9, 11, 6], dyn: null, dynTarget: 8, gapOk: 22, hasRepeats: true,
    seq: rep => rep ? ['przedtakt'].concat(range(1, 7), ['8 (1. volta)'], range(1, 7), ['8 (2. volta)'], range(9, 16), range(9, 16)) : ['przedtakt'].concat(range(1, 7), ['8 (2. volta)'], range(9, 16)),
    keys: [
      ['Liczymy na dwa, nie na sześć', '6/8 to dwie ćwierćnuty z kropką w takcie: „RAZ-i-a, DWA-i-a”, akcent na 1 i 4. Rytm ćwierćnuta–ósemka ma kołysać w proporcji dokładnie 2:1. Nie 3:2 jak w walcu i nie ostro punktowany jak w marszu.'],
      ['Dwudźwięki razem, góra śpiewa', 'Tercje i seksty grasz jednocześnie, bez rozsypywania. Górny dźwięk niesie melodię, więc jest odrobinę głośniejszy niż dolny. Oba palce prawej ręki uderzają z tej samej wysokości.'],
      ['Palec prowadzący', '„-1” w takcie 3 i „3 →”, „2 →” w części B znaczą, że palec przesuwa się po tej samej strunie do nowej pozycji, nie odrywając się od niej. W czasie przesuwania tylko poluzuj nacisk, nie podnoś palca.'],
      ['Frazy po dwa takty', 'Nawiasy nauczyciela łączą takty w pary, a strzałki pokazują kierunek. Prowadź dźwięk do następnego taktu i nie siadaj na kresce taktowej.']
    ],
    bars: [
      { r: '1–2', t: 'Przedtakt i otwarcie', tags: ['Rytm', 'Lewa ręka'], d: 'Przedtakt G (ósemka) lekko, jak zaproszenie, bez akcentu. Takty 1–2: ćwierćnuta–ósemka i trzy ósemki, palec 4 na D. Dopisek „5x”: ten fragment pięć razy pod rząd, aż kołysanie 6/8 jest naturalne.' },
      { r: '3–4', t: 'Zmiana pozycji', tags: ['Lewa ręka', 'Rytm'], d: '„1” i „-1”: palec 1 przesuwa się po strunie bez odrywania. Zrób to na krótkiej ósemce, nie kosztem długiej ćwierćnuty. Takt 4: ćwierćnuta z kropką i pauza. Pauza to prawdziwa cisza, więc wytłum struny. Potem przedtakt do taktu 5.' },
      { r: '5–7', t: 'Seksty w ruchu', tags: ['Prawa ręka', 'Ozdobniki'], d: 'Palec 4 na górnym dźwięku, dwudźwięki równiutko. W takcie 7 przednutka przed dźwiękiem H: szybkie legato, grane na miarę razem z basem G, nie przed nim. Przednutka ma błysnąć, a nie zająć czasu.' },
      { r: '8 (volty)', t: 'Dwa zakończenia', tags: ['Forma', 'Prawa ręka'], d: 'Pierwsze zakończenie: C z kropką palcem a nad basem w ósemkach, kciuk (p) na ostatnim basie i powrót na początek. Drugie zakończenie: to samo, ale prowadzi prosto do części B, bez zatrzymania.' },
      { r: '9–12', t: 'Część B', tags: ['Lewa ręka', 'Frazowanie'], d: 'Część B zaczyna przedtakt (dwie ósemki H–C). Nauczyciel wpisał palce prowadzące ze strzałkami: 3 →, 2 →, 3 →, 3 →. Ten sam palec zostaje na strunie i przenosi chwyt, dzięki czemu przejścia są legato i bez szukania.' },
      { r: '13–16', t: 'Powrót i koniec', tags: ['Frazowanie', 'Ozdobniki'], d: 'Wraca materiał z części A, więc zagraj go spokojniej, „na zamknięcie”. Przednutka w takcie 15 jak w takcie 7. Ostatnie C (palec a) niech wybrzmi pełną wartość, potem pauza ósemkowa i powtórka części B.' }
    ],
    marks: [
      ['5x', 'Powtórz zaznaczony fragment pięć razy pod rząd.'],
      ['-1, 1', 'Palec 1 prowadzi zmianę pozycji po tej samej strunie.'],
      ['3 →, 2 → (część B)', 'Palec prowadzący: przesuń go po strunie do następnego chwytu, nie odrywaj.'],
      ['Nawiasy i strzałki', 'Frazy dwutaktowe i kierunek prowadzenia frazy.'],
      ['a, p', 'Palce prawej ręki: a na górnym dźwięku, p (kciuk) na basie.'],
      ['22.12 w ramce', 'Data zapisana przez nauczyciela, prawdopodobnie termin. Dopytaj na lekcji.'],
      ['20.11.26', 'Data zadania utworu.']
    ],
    plan: [
      { n: 'Kołysanie 6/8', bpm: 40, d: 'Metronom z ósemkami. Klaszcz albo graj na jednej strunie rytm takich 1–2: długa–krótka, trzy równe ósemki.' },
      { n: 'Dwudźwięki', bpm: 40, d: 'Takty 1–4 powoli, każdy dwudźwięk osobno: oba dźwięki dokładnie razem, góra minimalnie głośniej.' },
      { n: 'Zmiany pozycji', bpm: 44, d: 'Takt 3 i takty 9–12 z palcem prowadzącym, po pięć razy. Słuchaj, czy nie ma dziury ani skrzypnięcia.' },
      { n: 'Część A, część B', bpm: 50, d: 'Każda część osobno z obydwoma zakończeniami. Na powtórce spróbuj ciszej, jak echo, jeśli nauczyciel się zgodzi.' },
      { n: 'Całość z powtórkami', bpm: 60, d: 'Trener tempa od 50 do 60. Nagraj z powtórkami i oceń.' }
    ],
    fix: {
      even: 'Ósemki w dwudźwiękach są nierówne. Ćwicz takty 1–2 z metronomem na ósemki: każda ósemka dokładnie na klik.',
      gallop: 'Ósemki układają się w długa–krótka. W 6/8 grupa trzech ósemek musi być równa, jak „raz-i-a”.',
      dyn: 'Mało kształtowania dynamiki. Spróbuj: fraza dwutaktowa narasta do środka i opada, a powtórka części ciszej (echo).',
      gaps: 'Między dwudźwiękami słychać dziury. Przechodź z chwytu do chwytu bez odrywania palców za wcześnie, korzystaj z palców prowadzących.'
    }
  },
  bowers: {
    id: 'bowers', tab: 'Bowers', title: 'Ballad', composer: 'Timothy Bowers', years: 'ur. 1954', sub: 'nr 12, Andante', img: 'nuty/bowers.jpg', acc: '#a1366b',
    lead: 'Liryczna miniatura w 2/4: melodia toczy się ósemkami nad długimi basami, a w kilku miejscach melodię przejmuje bas (mf espressivo). Słowo klucz z nut to „p sotto voce sempre”: cały czas półgłosem.',
    facts: [['Metrum', '2/4'], ['Tempo docelowe', '♩ = 69 (Andante)'], ['Takty', '26'], ['Dynamika', 'p · mf · f · mp · dim.']],
    target: 69, start: 50, unit: '♩', epb: 2, epbar: 4, maxGap: 4, startPos: 0, longShort: false,
    met: { beats: 2, sub: 2, subOn: false },
    pcs: [0, 2, 4, 5, 7, 9, 11, 10], dynTarget: 13, gapOk: 12, hasRepeats: false,
    dyn: [[1, 1], [6, 3], [8, 4], [13, 2], [15, 3], [16, 4], [18, 3], [21, 4], [24, 3], [25, 1.5]],
    seq: () => range(1, 26),
    keys: [
      ['Sotto voce: śpiewaj szeptem', 'Nawet f jest tu „f w cichym utworze”. Zacznij naprawdę p, a f niech będzie dwa poziomy wyżej, a nie maksimum gitary. Kontrast ma być słyszalny, ale miękki.'],
      ['Kiedy bas śpiewa, góra milknie', 'Notatka nauczyciela: „górą ciszej”. W taktach 6–7, 13–14 i 22 (szare nawiasy) melodia jest w basie: tam stoi mf espressivo. Kciuk gra pełnym, ciepłym dźwiękiem, górne dźwięki ledwo słychać.'],
      ['„Jabłko”: ułożenie prawej dłoni', 'Dłoń zaokrąglona, jakby trzymała jabłko: palce lekko zgięte, nadgarstek luźny, kciuk wysunięty przed palce. To daje okrągły, miękki dźwięk, którego potrzebuje ballada.'],
      ['Długie basy żyją pod spodem', 'Basy z kropką i półnuty spięte łukami trzymaj do końca wartości. Pauzy ósemkowe na początku taktów w górnym głosie są ważne: melodia wchodzi po basie, nie razem z nim.']
    ],
    bars: [
      { r: '1–5', t: 'Pierwsza linia', tags: ['Dynamika', 'Prawa ręka'], d: 'p sotto voce. Pierwszy górny dźwięk palcem i. Bas C z kropką trzyma się przez cały takt. Melodia ósemkami płynie bez akcentów, a łuki w basie znaczą legato: nie odrywaj palców lewej ręki.' },
      { r: '6–7', t: 'Bas przejmuje melodię', tags: ['Dynamika', 'Lewa ręka'], d: 'mf espressivo pod basem. To pierwsza melodia basowa (nawias nauczyciela). Palcowanie 0–3, potem 2 ze strzałką: palec 2 przesuwa się do następnego dźwięku. Góra ciszej.' },
      { r: '8–10', t: 'Pierwsza kulminacja', tags: ['Dynamika'], d: 'f w takcie 8. Czerwona strzałka z taktu 7 prowadzi do tego f, więc w basie narasta crescendo. Po kulminacji uspokojenie, nie gwałtowny spadek.' },
      { r: '11–12', t: 'Przejście', tags: ['Prawa ręka'], d: 'W takcie 12 palcowanie m–i–m: nie powtarzaj tego samego palca. Takt 12 przekazuje melodię do basu, więc ostatnią ósemkę zagraj ciszej.' },
      { r: '13–15', t: 'Druga melodia basowa', tags: ['Dynamika', 'Lewa ręka'], d: 'mp z crescendo do mf. Palcowanie 0–3. B♭ (palec 1) w takcie 15 ze strzałką to palec prowadzący do następnego taktu. Przy dopisku nad taktem 15 zapytaj nauczyciela o jego dokładne znaczenie.' },
      { r: '16–20', t: 'Środek i zmniejszanie', tags: ['Dynamika', 'Prawa ręka'], d: 'f w takcie 16. Czerwone „P” znaczy, że bas G kciukiem gra pełnym dźwiękiem, a zaraz po nim zaczyna się diminuendo (widełki). Takt 18 mf: ósemki w środku wszystkie kciukiem (p p p p), miękko i równo. W takcie 20 znów zmniejszanie.' },
      { r: '21–23', t: 'Ostatnia kulminacja', tags: ['Dynamika', 'Lewa ręka'], d: 'f na basie B♭, melodia palcem a. W takcie 22 śpiewa bas: palec 4 na strunie 6 (zakreślone ⑥), potem 3 ze strzałką do taktu 24.' },
      { r: '24–26', t: 'Zakończenie', tags: ['Prawa ręka', 'Dynamika'], d: 'mf, palcowanie a–i–a w takcie 24 i p–i–m w takcie 25 (zakreślone). Ostatni takt ma fermatę, a czerwona strzałka w dół to diminuendo do końca i długie wybrzmienie. Nie tłum ostatniego współbrzmienia, niech zgaśnie samo.' }
    ],
    marks: [
      ['„jabłko”', 'Ułożenie prawej dłoni: zaokrąglona, luźna, jak na jabłku.'],
      ['górą ciszej', 'Tam, gdzie melodię ma bas, górny głos schodzi w tło.'],
      ['Szare nawiasy', 'Fragmenty z melodią w basie (takty 6–7, 13–14, 22).'],
      ['Strzałki przy palcach', 'Palec prowadzący po strunie albo kierunek crescenda do celu.'],
      ['p p p p (takt 18)', 'Środkowe ósemki gra kciuk.'],
      ['Czerwone P (takt 16)', 'Bas kciukiem, z naciskiem, na f.'],
      ['⑥, 4', 'Palec 4 na strunie szóstej.'],
      ['a i a, p i m', 'Palcowanie prawej ręki w taktach 24–25.'],
      ['Czerwona strzałka na końcu', 'Diminuendo i wybrzmienie pod fermatą.'],
      ['3.11.26', 'Data zadania utworu.']
    ],
    plan: [
      { n: 'Sam bas', bpm: 50, d: 'Całość tylko basem: długie wartości, legato, melodie basowe (6–7, 13–14, 22) śpiewnie i z dynamiką.' },
      { n: 'Sama góra', bpm: 50, d: 'Melodia ósemkowa p, równo, z oddechem na końcach linii.' },
      { n: 'Razem, linia po linii', bpm: 54, d: 'Po pięć taktów (jedna linia nut). Pilnuj „górą ciszej” tam, gdzie śpiewa bas.' },
      { n: 'Plan dynamiki', bpm: 60, d: 'Nagraj całość i sprawdź wykres dynamiki w ocenie: p, mf, f, mp, mf, f, mf, f, mf, dim. Kontrasty mają być widoczne.' },
      { n: 'Całość z oddechem', bpm: 69, d: 'Trener tempa od 58 do 69. Lekkie rubato na końcach fraz, długa fermata na końcu.' }
    ],
    fix: {
      even: 'Ósemki melodii są nierówne. Ćwicz samą górę z metronomem na ósemki, tak żeby płynęła jak recytacja.',
      gallop: 'Ósemki melodii układają się w długa–krótka. Zagraj je równo, a rubato zostaw tylko na końce fraz.',
      dyn: 'Dynamika jest zbyt płaska jak na ten utwór. Zaznacz ołówkiem p, mf, f i zagraj je z przesadą, a potem zmniejsz do naturalnej skali.',
      gaps: 'Długie basy i melodia gasną przed czasem. To ballada legato: trzymaj palce lewej ręki do końca wartości i nie tłum basu kciukiem.'
    }
  }
};

/* Czytelne nuty w notacji ABC (przepisane ze zdjęć; w razie rozbieżności rozstrzyga oryginał).
   Giuliani i Horecki są w domenie publicznej. Ballady Bowersa nie przepisuję (prawo autorskie). */
PIECES.giuliani.abc = `X:1
M:3/4
L:1/8
K:C clef=treble-8
%%score (1 2)
%%barnumbers 1
V:1 stem=up
V:2 stem=down
[V:1] !mf!!1!c4 c2 | !4!d4 d2 | !0!e2 f2 e2 | !4!d6 |
[V:2] "_2"EGGGEG | "_2"B,GGGB,G | "_3"CGDGCG | "_2"B,GGGGG |
[V:1] f4 !4!g2 | !0!e4 c2 | !4!d4 B2 | zcGE z2 |
[V:2] DGGG"_2"B,G | "_3"CGGGEG | "_3"F"_2"AAADG | C4 C2 |
[V:1] !4!d4 e2 | d6 | d2 f2 e2 | dGABc!4!d |
[V:2] "_2"B,GGGCG | B,GGGGG | B,GDGCG | B,2 z2 z2 |
[V:1] e4 !4!d2 | !1!c4 !4!d2 | !1!c4 B2 | zEGc z2 :|
[V:2] CGGG"_2"B,^G | A,"_2"AAA"_1"F,"_3"F | "_3"G,"_2"EEEG,D | C4 C2 :|`;
PIECES.giuliani.abcNote = 'Przepisane ze zdjęcia Twoich nut, z palcowaniem lewej ręki: nad nutami melodii, pod nutami akompaniamentu. Najmniej pewne miejsca to ostatnia ćwierćnuta melodii w takcie 1 (C, a może D) oraz ostatnie dwa dźwięki akompaniamentu w taktach 14 i 15 (F i D). W razie wątpliwości rozstrzyga oryginał.';
PIECES.horecki.abc = `X:2
M:6/8
L:1/8
K:C clef=treble-8
%%score (1 2)
%%barnumbers 1
V:1 stem=up
V:2 stem=down
[V:1] G |: c2 c !4!dcd | e2 d c2 z | !1![eg]2[eg] [eg][df][ce] | !4!d3 z2 G |
[V:2] z |: E2 E GEG | c2 G E2 z | x6 | G3 z3 |
[V:1] c2 c !4!dcd | [ce]3 fe!4!d | c2 c {c}BAB |[1 c3 z2 :|[2 c3 z |: Bc |
[V:2] E2 E GEG | x3 AGF | G2 G G,3 |[1 CGE C2 :|[2 CGEC |: z2 |
[V:1] !4!d2 d dcB | c3 ceg | d2 d dcB | c3 GA[GB] |
[V:2] [FG]2 [FG] [FG]3 | [EG]3 [EG]3 | [FG]2 [FG] [FG]3 | [EG]3 F2 F |
[V:1] [ce]2 [ce] !4!dcd | [ce]3 fed | c2 c {c}BAB | c3 z :|
[V:2] [EG]2 [EG] GEG | x3 AGF | G2 G G,3 | CGEC :|`;
PIECES.horecki.abcNote = 'Przepisane ze zdjęcia Twoich nut. Najmniej pewne miejsca to wysokość basu pod przednutką w taktach 7 i 15 (G) i druga połowa taktu 12. W razie wątpliwości rozstrzyga oryginał.';
PIECES.giuliani.abcNarrow = `X:1
M:3/4
L:1/8
K:C clef=treble-8
%%score (1 2)
%%barnumbers 1
V:1 stem=up
V:2 stem=down
[V:1] !mf!!1!c4 c2 | !4!d4 d2 |
[V:2] "_2"EGGGEG | "_2"B,GGGB,G |
[V:1] !0!e2 f2 e2 | !4!d6 |
[V:2] "_3"CGDGCG | "_2"B,GGGGG |
[V:1] f4 !4!g2 | !0!e4 c2 |
[V:2] DGGG"_2"B,G | "_3"CGGGEG |
[V:1] !4!d4 B2 | zcGE z2 |
[V:2] "_3"F"_2"AAADG | C4 C2 |
[V:1] !4!d4 e2 | d6 |
[V:2] "_2"B,GGGCG | B,GGGGG |
[V:1] d2 f2 e2 | dGABc!4!d |
[V:2] B,GDGCG | B,2 z2 z2 |
[V:1] e4 !4!d2 | !1!c4 !4!d2 |
[V:2] CGGG"_2"B,^G | A,"_2"AAA"_1"F,"_3"F |
[V:1] !1!c4 B2 | zEGc z2 :|
[V:2] "_3"G,"_2"EEEG,D | C4 C2 :|`;
PIECES.horecki.abcNarrow = `X:2
M:6/8
L:1/8
K:C clef=treble-8
%%score (1 2)
%%barnumbers 1
V:1 stem=up
V:2 stem=down
[V:1] G |: c2 c !4!dcd | e2 d c2 z |
[V:2] z |: E2 E GEG | c2 G E2 z |
[V:1] !1![eg]2[eg] [eg][df][ce] | !4!d3 z2 G |
[V:2] x6 | G3 z3 |
[V:1] c2 c !4!dcd | [ce]3 fe!4!d |
[V:2] E2 E GEG | x3 AGF |
[V:1] c2 c {c}BAB |[1 c3 z2 :|[2 c3 z |: Bc |
[V:2] G2 G G,3 |[1 CGE C2 :|[2 CGEC |: z2 |
[V:1] !4!d2 d dcB | c3 ceg |
[V:2] [FG]2 [FG] [FG]3 | [EG]3 [EG]3 |
[V:1] d2 d dcB | c3 GA[GB] |
[V:2] [FG]2 [FG] [FG]3 | [EG]3 F2 F |
[V:1] [ce]2 [ce] !4!dcd | [ce]3 fed |
[V:2] [EG]2 [EG] GEG | x3 AGF |
[V:1] c2 c {c}BAB | c3 z :|
[V:2] G2 G G,3 | CGEC :|`;
PIECES.horecki.barLabels = ['1', '2', '3', '4', '5', '6', '7', '8', '8', '', '9', '10', '11', '12', '13', '14', '15', '16'];
PIECES.bowers.abc = null;
PIECES.bowers.abcNote = 'Czytelnej wersji tej Ballady nie przepisuję, bo utwór Timothy’ego Bowersa jest chroniony prawem autorskim. Tutaj i w trybie nagrywania widać Twoją kopię nut z dopiskami.';
