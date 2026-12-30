const DYN = { 1: 'p', 1.5: 'dim.', 2: 'mp', 3: 'mf', 4: 'f' };
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => String(a + i));
const PIECES = {
  giuliani: {
    id: 'giuliani', tab: 'Giuliani', title: 'Moderato', composer: 'Mauro Giuliani', years: '1781–1829', sub: 'nr 18 w zbiorze', img: 'nuty/giuliani.jpg', acc: '#0071e3',
    lead: 'Krótkie studium na trzy plany brzmienia: bas grany kciukiem, równy puls ósemek w środku (i–m) i śpiewna melodia na górze (a). Cała sztuka polega na tym, żeby te trzy warstwy brzmiały jak trzech różnych muzyków.',
    facts: [['Metrum', '3/4'], ['Tempo nauczyciela', '♩ ≈ 52 (nagranie)'], ['Takty', '16 + powtórka'], ['Charakter', 'mf, spokojnie, równo']],
    target: 52, start: 40, unit: '♩', epb: 2, epbar: 6, maxGap: 2, startPos: 0, longShort: false,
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
      { n: 'Puls prawej ręki', bpm: 40, d: 'Bez lewej ręki: kciuk na basowej strunie, i–m na strunie G w równych ósemkach. Dwie minuty, aż brzmi jak maszyna do szycia.' },
      { n: 'Bas i ósemki', bpm: 40, d: 'Całość bez melodii. Sprawdź, czy ósemki są równe i ciche.' },
      { n: 'Melodia i bas', bpm: 44, d: 'Bez ósemek: śpiewna linia palcem a nad basem. Słuchaj, czy półnuty trwają do końca.' },
      { n: 'Frazami', bpm: 48, d: 'Każda z czterech fraz osobno, takty z „4x” i „5x” z powtórzeniami. Potem połącz frazy 1+2 i 3+4.' },
      { n: 'Całość w tempie nauczyciela', bpm: 52, d: 'Trener tempa od 44 do 52, czyli do tempa z nagrania nauczyciela. Nagraj się i porównaj z wzorcem. Szybsze tempo ustal na lekcji.' }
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
    facts: [['Metrum', '2/4'], ['Tempo nauczyciela', '♩ ≈ 46 (nagranie)'], ['Takty', '26'], ['Dynamika', 'p · mf · f · mp · dim.']],
    target: 46, start: 38, unit: '♩', epb: 2, epbar: 4, maxGap: 4, startPos: 0, longShort: false,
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
      { n: 'Sam bas', bpm: 38, d: 'Całość tylko basem: długie wartości, legato, melodie basowe (6–7, 13–14, 22) śpiewnie i z dynamiką.' },
      { n: 'Sama góra', bpm: 38, d: 'Melodia ósemkowa p, równo, z oddechem na końcach linii.' },
      { n: 'Razem, linia po linii', bpm: 40, d: 'Po pięć taktów (jedna linia nut). Pilnuj „górą ciszej” tam, gdzie śpiewa bas.' },
      { n: 'Plan dynamiki', bpm: 44, d: 'Nagraj całość i sprawdź wykres dynamiki w ocenie: p, mf, f, mp, mf, f, mf, f, mf, dim. Kontrasty mają być widoczne.' },
      { n: 'Całość z oddechem', bpm: 46, d: 'Trener tempa od 40 do 46, czyli do tempa z nagrania nauczyciela. Lekkie rubato na końcach fraz, długa fermata na końcu. Porównaj się z wzorcem.' }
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

/* Nauka na pamięć: frazy (mm = numery taktów w czytelnych nutach liczone od 0, razem z przedtaktami i voltami),
   zapamiętajki, powtarzające się takty i położenie linii na zdjęciu nut (w pikselach zdjęcia). */
PIECES.giuliani.mem = {
  phrases: [
    { n: 'Fraza 1', bars: 'takty 1–4', first: 1, last: 4, mm: [0, 1, 2, 3], hook: 'Melodia wchodzi po schodkach: C, D, potem E–F–E i zatrzymuje się na D. Bas pod spodem: E, H, C–D–C, H.' },
    { n: 'Fraza 2', bars: 'takty 5–8', first: 5, last: 8, mm: [4, 5, 6, 7], hook: 'Wyżej: F i G, potem E i C, D i H. Na końcu zjeżdżalnia w dół: C–G–E (palce a, m, i).' },
    { n: 'Fraza 3', bars: 'takty 9–12', first: 9, last: 12, mm: [8, 9, 10, 11], hook: 'Jak fraza 1, ale o schodek wyżej: D–E, długie D, D–F–E. Na końcu schody w górę: G–A–H–C–D.' },
    { n: 'Fraza 4', bars: 'takty 13–16', first: 13, last: 16, mm: [12, 13, 14, 15], hook: 'E–D, C–D, C–H, a w środku pojawia się Gis. Koniec to zjeżdżalnia z frazy 2, tylko w górę: E–G–C.' }
  ],
  same: [
    { mm: [3, 9], c: '#0a84ff', t: 'Takty 4 i 10 są identyczne.' },
    { mm: [7, 15], c: '#ff9f0a', t: 'Takty 8 i 16 to lustro: arpeggio C–G–E w dół, a na końcu E–G–C w górę.' }
  ],
  photo: { W: 640, H: 446, sys: [[60, 132], [154, 226], [246, 318], [340, 414]], left: 0.08, cut: 0.33 }
};
PIECES.horecki.mem = {
  phrases: [
    { n: 'Fraza 1', bars: 'przedtakt i takty 1–4', first: 0, last: 4, mm: [0, 1, 2, 3, 4], start: 2, hook: 'Przedtakt G, potem kołysanie „C–C, D–C–D”. Takt 2 schodzi E–D–C, w takcie 3 tercje zjeżdżają w dół, a w takcie 4 zatrzymanie na D, jak pytanie.' },
    { n: 'Fraza 2', bars: 'takty 5–8 z zakończeniami', first: 5, last: 8, mm: [5, 6, 7, 8, 9, 10], hook: 'Zaczyna się tak samo jak takt 1! Potem seksty w dół F–E–D, w takcie 7 przednutka i H–A–H, a koniec na C to odpowiedź. Za pierwszym razem wracasz na początek, za drugim idziesz dalej.' },
    { n: 'Fraza 3', bars: 'takty 9–12', first: 9, last: 12, mm: [11, 12, 13, 14], hook: 'Trzy razy D i schodki w dół D–C–H, potem C i wspinaczka C–E–G. Takt 11 to dokładnie takt 9, a w takcie 12 G–A–H prowadzi do taktu 13.' },
    { n: 'Fraza 4', bars: 'takty 13–16', first: 13, last: 16, mm: [15, 16, 17, 18], hook: 'To już znasz! Takty 13–16 to prawie dokładnie takty 5–8 z drugim zakończeniem.' }
  ],
  same: [
    { mm: [1, 5, 15], c: '#0a84ff', t: 'Takty 1, 5 i 13 zaczynają się tak samo (w takcie 13 z pełniejszymi akordami).' },
    { mm: [6, 16], c: '#ff9f0a', t: 'Takty 6 i 14 są identyczne.' },
    { mm: [7, 17], c: '#30b0c7', t: 'Takty 7 i 15 są identyczne, oba z przednutką.' },
    { mm: [9, 18], c: '#bf5af2', t: 'Drugie zakończenie (takt 8) i takt 16 są identyczne.' },
    { mm: [11, 13], c: '#34c759', t: 'Takty 9 i 11 są identyczne.' }
  ],
  photo: { W: 542, H: 377, sys: [[48, 112], [120, 188], [198, 266], [272, 340]], left: 0.07, cut: 0.32 }
};
PIECES.bowers.mem = {
  phrases: [
    { n: 'Linia 1', bars: 'takty 1–5', first: 1, last: 5, hook: 'Cichy początek (p sotto voce): melodia ósemkami nad długim basem C. Pierwszy górny dźwięk palcem i.' },
    { n: 'Linia 2', bars: 'takty 6–10', first: 6, last: 10, hook: 'Teraz śpiewa bas (mf, szary nawias), a góra ciszej. Kulminacja f w takcie 8.' },
    { n: 'Linia 3', bars: 'takty 11–15', first: 11, last: 15, hook: 'Palce m–i–m w takcie 12, potem znowu śpiewa bas: mp i crescendo do mf. B w basie w takcie 15.' },
    { n: 'Linia 4', bars: 'takty 16–20', first: 16, last: 20, hook: 'f z czerwonym P na basie, potem ściszanie. W takcie 18 środkowe ósemki gra kciuk: p, p, p, p.' },
    { n: 'Linia 5', bars: 'takty 21–26', first: 21, last: 26, hook: 'Ostatnie f, bas śpiewa (palec 4 na strunie 6), a–i–a, p–i–m, fermata i powolne wybrzmienie.' }
  ],
  same: [],
  photo: { W: 494, H: 472, sys: [[44, 120], [122, 196], [198, 276], [278, 356], [358, 446]], left: 0.07, cut: 0.27 }
};

/* ---- Fernando Sor, Andante op. 31 nr 1 (domena publiczna) ---- */
{
const _b = PIECES.bowers; delete PIECES.bowers;
PIECES.sor = {
  id: 'sor', tab: 'Sor', title: 'Andante', composer: 'Fernando Sor', years: '1778–1839', sub: 'op. 31 nr 1', img: 'nuty/sor.jpg', acc: '#1d8a5a',
  lead: 'Spokojne Andante w 3/4: śpiewna melodia na górze, długie basy pod spodem, a w części B także środkowy głos. Dwie części po 16 taktów (A i B), każda z powtórką. Zadanie od nauczyciela na zielonej karteczce: „Uważaj na półnuty (na czerwono)” i „2 linie na pamięć”.',
  facts: [['Metrum', '3/4'], ['Tempo nauczyciela', '♩ ≈ 78 (nagranie)'], ['Takty', 'przedtakt + 32, z powtórkami'], ['Zadanie', '2 linie na pamięć']],
  target: 78, start: 56, unit: '♩', epb: 1, epbar: 3, maxGap: 2, startPos: 2, longShort: false,
  met: { beats: 3, sub: 2, subOn: false },
  pcs: [0, 2, 4, 5, 7, 9, 11, 6], dynTarget: 9, gapOk: 18, hasRepeats: true,
  dyn: [[1, 3], [13, 4], [15, 3], [29, 4], [31, 1.5]],
  seq: rep => { const A = range(1, 16), B = range(17, 32); return rep ? ['przedtakt'].concat(A, A, B, B) : ['przedtakt'].concat(A, B); },
  keys: [
    ['Półnuty trwają dwie pełne miary', 'Tak mówi zielona karteczka i czerwone kółka. Na każdej zakreślonej półnucie licz „raz, dwa” i nie podnoś palca. Następny dźwięk wchodzi dokładnie na „trzy”, ani chwili wcześniej.'],
    ['Na górze melodia, pod spodem bas', 'Melodia (laseczki w górę) śpiewa. Bas (ćwierćnuty z kropką i półnuty z kropką) brzmi przez cały takt. Nie tłum basu, gdy grasz melodię.'],
    ['Trzymaj chwyt C', 'Klamry z literą „C” nad taktami to miejsca, w których wszystkie dźwięki należą do akordu C-dur. Ułóż chwyt C i trzymaj palce na strunach przez całą klamrę. Na końcu części A nauczyciel dopisał jeszcze „trzymaj palce”.'],
    ['Fraza jak zdanie', 'Cztery takty to jedno zdanie. Linia 2 i linia 4 narastają (crescendo) do f w taktach 13 i 29, a potem uspokajają się do końca. Andante znaczy „idąc”: spokojny krok, nie wleczenie się.']
  ],
  bars: [
    { r: '1–4', t: 'Pierwsze zdanie', tags: ['Rytm', 'Lewa ręka'], d: 'Przedtakt G na „trzy”, delikatnie (mf). Długie E (czerwone kółko) trwa dwie miary, potem C. Takt 2: G–C–E nad basem E, cały czas chwyt C. Takt 3: wysokie G–F–D palcami 4–1–4. Takt 4: długie H (czerwone kółko) nad basem F palcem 3, a na „trzy” G.' },
    { r: '5–8', t: 'Odpowiedź', tags: ['Rytm', 'Dynamika'], d: 'Długie G (czerwone kółko), potem C. Takt 6: C–H–C, a bas schodzi po schodkach E–D–C. Takt 7: długie D palcem 4 nad basem H (palec 2), a w środku G, G. Takt 8 to tylko G–G–G, jak tykanie zegara: cicho, równo, bez basu.' },
    { r: '9–12', t: 'Powrót i narastanie', tags: ['Lewa ręka', 'Dynamika'], d: 'Takty 9–10 to dokładnie początek utworu. Takt 11: zjazd po półtonach G–Fis–F palcami 4–2–1, każdy dźwięk czysto. Od taktu 11 crescendo (czerwona strzałka) przez D–H–G w takcie 12 aż do f.' },
    { r: '13–16', t: 'Kulminacja i koniec części A', tags: ['Dynamika', 'Lewa ręka'], d: 'f w takcie 13: C i E nad E–G–C. Takt 14: A–D–H palcami 2 i 4 nad basem F palcem 3 (kreska po „3” oznacza, że palec zostaje). Takt 15: C i E nad C–E–G, „trzymaj palce”. Takt 16: samo C i pauza, potem powtórka od przedtaktu.' },
    { r: '17–20', t: 'Część B: schody w dół', tags: ['Rytm', 'Frazowanie'], d: 'Przedtakt G. Każdy takt to ten sam dźwięk dwa razy: F–F, E–E, D–D, C–C, czyli długi i krótki. W środku zawsze pauza na „raz”, a G (półnuta) wchodzi na „dwa”, nie razem z melodią. Bas: D, C, F (palec 3), E. Ołówkiem nauczyciel dopisał palcowanie 1, 3, 1, 3.' },
    { r: '21–24', t: 'Przejście', tags: ['Lewa ręka'], d: 'H–D nad basem D–F (palec 3), potem C–E nad E–C. Takty 23–24 są takie same jak 7–8: długie D nad H i zegar G–G–G.' },
    { r: '25–28', t: 'Znowu początek', tags: ['Dynamika'], d: 'To dokładnie takty 9–12, z tym samym crescendo do f.' },
    { r: '29–32', t: 'Zakończenie', tags: ['Dynamika', 'Prawa ręka'], d: 'f, ale inaczej niż w takcie 13: C–E–C nad E–C–E. Takt 30 jak takt 14, ale z diminuendo. Długie C (ćwierćnuta z kropką i łuk do taktu 32) nad C–E–G grane kciukiem (p, p, p). Ostatnie C i pauza, spokojnie.' }
  ],
  marks: [
    ['Zielona karteczka', '„Uważaj na półnuty (na czerwono)” i „2 linie na pamięć”: dwie pierwsze linie, czyli takty 1–16, mają być zagrane z pamięci.'],
    ['Czerwone kółka', 'Półnuty, które łatwo skrócić (takty 1, 4, 5, 9). Trzymaj je pełne dwie miary.'],
    ['C z klamrą', 'Akord C-dur pod całą klamrą: ułóż chwyt i nie zdejmuj palców. To nasze odczytanie, potwierdź je z nauczycielem.'],
    ['trzymaj palce', 'Takty 15–16: palce zostają na strunach do końca części A.'],
    ['3 i kreska', 'Palec 3 zostaje w miejscu przez cały zaznaczony odcinek (takty 14 i 30).'],
    ['Czerwona strzałka', 'Crescendo z taktu 12 do f w takcie 13.'],
    ['p p p (takty 31–32)', 'Basy gra kciuk.'],
    ['1 3 1 3 (część B)', 'Palcowanie dopisane ołówkiem w taktach 17–18.'],
    ['Ep w ramce, 3.11.26', 'Data zadania. Skrót „Ep” jest też na innych utworach, więc dopytaj na lekcji, co znaczy.']
  ],
  plan: [
    { n: 'Sam bas', bpm: 56, d: 'Całość tylko basami: każdy bas z kropką trwa cały takt. Słuchaj, czy nie gaśnie za wcześnie.' },
    { n: 'Melodia z liczeniem', bpm: 56, d: 'Sama melodia, licząc na głos „raz, dwa, trzy”. Na czerwonych półnutach „raz, dwa” i dopiero na „trzy” następny dźwięk.' },
    { n: 'Razem, po cztery takty', bpm: 60, d: 'Melodia z basem, jedno zdanie naraz. W części B pilnuj, żeby środkowe G wchodziło na „dwa”.' },
    { n: 'Dwie linie na pamięć', bpm: 66, d: 'Zadanie z karteczki: takty 1–16 z pamięci. Użyj „Dziś ćwicz” i znikających nut.' },
    { n: 'Całość z powtórkami', bpm: 78, d: 'Trener tempa od 66 do 78, czyli do tempa z nagrania nauczyciela. Nagraj się i porównaj z wzorcem, zwłaszcza dynamikę mf i f.' }
  ],
  fix: {
    even: 'Ćwierćnuty są nierówne. Licz na głos „raz, dwa, trzy” z metronomem na ćwierćnuty, a na półnutach trzymaj dwa kliknięcia.',
    gallop: 'Ćwierćnuty układają się w długa–krótka. W 3/4 każda miara jest tak samo długa, liczy się „raz, dwa, trzy” równo jak zegar.',
    dyn: 'Mało różnicy między mf a f w taktach 13 i 29. Zagraj takt 12 z wyraźnym crescendo, a takt 13 pełnym dźwiękiem, i od razu porównaj na wykresie.',
    gaps: 'Półnuty i basy gasną, zanim minie ich czas. Trzymaj chwyt C i palce lewej ręki aż do następnego dźwięku, to właśnie znaczą czerwone kółka.'
  }
};
PIECES.sor.abc = `X:5
M:3/4
L:1/4
K:C clef=treble-8
%%score (1 3 2)
%%barnumbers 1
V:1 stem=up
V:3 stem=down
V:2 stem=down
[V:1] !mf!G | e2 c | G c e | !4!g !1!f !4!d | B2 G | G2 c | c B c | !4!d3 | z3 |
[V:3] x | x3 | x3 | x3 | x3 | x3 | x3 | z G G | G G G |
[V:2] z | C3 | E3 | D3 | "_3"F3 | E3 | E D C | "_2"B,3 | z3 |
[V:1] e2 c | G c e | !4!g !2!^f !1!=f | !4!d B G | c2 e | !2!A !4!d B | c2 e | c z :|
[V:3] x3 | x3 | x3 | x3 | x3 | x3 | x3 | x2 :|
[V:2] C3 | E3 | !crescendo(!D3 | "_3"F3!crescendo)! | !f!E G C | "_3"F2 G | C E G | [CE] z :|
[V:1] |: G | f2 f | e2 e | d2 d | c2 c | B2 !4!d | c2 e | !4!d3 | z3 |
[V:3] |: x | z G2 | z G2 | z G2 | z G2 | z G2 | z G2 | z G G | G G G |
[V:2] |: z | D3 | C3 | "_3"F3 | E3 | D2 "_3"F | E2 C | B,3 | z3 |
[V:1] e2 c | G c e | !4!g !2!^f !1!=f | !4!d B G | c e c | !2!A !4!d B | c3- | c z :|
[V:3] x3 | x3 | x3 | x3 | x3 | x3 | x3 | x2 :|
[V:2] C3 | E3 | !crescendo(!D3 | "_3"F3!crescendo)! | !f!E C E | !diminuendo(!"_3"F2 G!diminuendo)! | C E G | C z :|`;
PIECES.sor.abcNarrow = `X:5
M:3/4
L:1/4
K:C clef=treble-8
%%score (1 3 2)
%%barnumbers 1
V:1 stem=up
V:3 stem=down
V:2 stem=down
[V:1] !mf!G | e2 c | G c e |
[V:3] x | x3 | x3 |
[V:2] z | C3 | E3 |
[V:1] !4!g !1!f !4!d | B2 G |
[V:3] x3 | x3 |
[V:2] D3 | "_3"F3 |
[V:1] G2 c | c B c |
[V:3] x3 | x3 |
[V:2] E3 | E D C |
[V:1] !4!d3 | z3 |
[V:3] z G G | G G G |
[V:2] "_2"B,3 | z3 |
[V:1] e2 c | G c e |
[V:3] x3 | x3 |
[V:2] C3 | E3 |
[V:1] !4!g !2!^f !1!=f | !4!d B G |
[V:3] x3 | x3 |
[V:2] !crescendo(!D3 | "_3"F3!crescendo)! |
[V:1] c2 e | !2!A !4!d B |
[V:3] x3 | x3 |
[V:2] !f!E G C | "_3"F2 G |
[V:1] c2 e | c z :|
[V:3] x3 | x2 :|
[V:2] C E G | [CE] z :|
[V:1] |: G | f2 f | e2 e |
[V:3] |: x | z G2 | z G2 |
[V:2] |: z | D3 | C3 |
[V:1] d2 d | c2 c |
[V:3] z G2 | z G2 |
[V:2] "_3"F3 | E3 |
[V:1] B2 !4!d | c2 e |
[V:3] z G2 | z G2 |
[V:2] D2 "_3"F | E2 C |
[V:1] !4!d3 | z3 |
[V:3] z G G | G G G |
[V:2] B,3 | z3 |
[V:1] e2 c | G c e |
[V:3] x3 | x3 |
[V:2] C3 | E3 |
[V:1] !4!g !2!^f !1!=f | !4!d B G |
[V:3] x3 | x3 |
[V:2] !crescendo(!D3 | "_3"F3!crescendo)! |
[V:1] c e c | !2!A !4!d B |
[V:3] x3 | x3 |
[V:2] !f!E C E | !diminuendo(!"_3"F2 G!diminuendo)! |
[V:1] c3- | c z :|
[V:3] x3 | x2 :|
[V:2] C E G | C z :|`;
PIECES.sor.barLabels = range(1, 16).concat([''], range(17, 32));
PIECES.sor.abcNote = 'Przepisane z Twojego skanu, z palcowaniem z wydania: nad melodią i pod basem. Środkowy głos z części B (G na „dwa”) ma laseczki w dół. W razie wątpliwości rozstrzyga oryginał.';
PIECES.sor.mem = {
  target: [0, 1, 2, 3], targetTxt: 'Zadanie z karteczki: 2 linie na pamięć (takty 1–16).',
  phrases: [
    { n: 'Linia 1, początek', bars: 'przedtakt i takty 1–4', first: 0, last: 4, mm: [0, 1, 2, 3, 4], start: 2, sys: 0, hook: 'Przedtakt G, potem długie E (czerwone kółko!) i C. Wspinaczka G–C–E, wysoko G–F–D i długie H.' },
    { n: 'Linia 1, koniec', bars: 'takty 5–8', first: 5, last: 8, mm: [5, 6, 7, 8], sys: 0, half: true, hook: 'Długie G, potem C–H–C, a bas schodzi po schodkach E–D–C. Długie D nad H i na koniec zegar G–G–G.' },
    { n: 'Linia 2, początek', bars: 'takty 9–12', first: 9, last: 12, mm: [9, 10, 11, 12], sys: 1, hook: 'Start jak w takcie 1. W takcie 11 zjazd po półtonach G–Fis–F (palce 4–2–1), crescendo i D–H–G.' },
    { n: 'Linia 2, koniec', bars: 'takty 13–16', first: 13, last: 16, mm: [13, 14, 15, 16], sys: 1, half: true, hook: 'f! C i E nad E–G–C, potem A–D–H, C i E nad C–E–G. Koniec: samo C i pauza.' },
    { n: 'Linia 3, początek', bars: 'przedtakt i takty 17–20', first: 17, last: 20, mm: [17, 18, 19, 20, 21], start: 2, sys: 2, hook: 'Schody w dół, każdy dźwięk dwa razy: F–F, E–E, D–D, C–C. Środkowe G zawsze po pauzie.' },
    { n: 'Linia 3, koniec', bars: 'takty 21–24', first: 21, last: 24, mm: [22, 23, 24, 25], sys: 2, half: true, hook: 'H–D, C–E, długie D nad H i znowu zegar G–G–G, jak w taktach 7–8.' },
    { n: 'Linia 4, początek', bars: 'takty 25–28', first: 25, last: 28, mm: [26, 27, 28, 29], sys: 3, hook: 'To dokładnie takty 9–12!' },
    { n: 'Linia 4, koniec', bars: 'takty 29–32', first: 29, last: 32, mm: [30, 31, 32, 33], sys: 3, half: true, hook: 'f: C–E–C nad E–C–E (inaczej niż w takcie 13!), A–D–H z diminuendo, długie C i spokojny koniec, basy kciukiem.' }
  ],
  same: [
    { mm: [1, 9, 26], c: '#0a84ff', t: 'Takty 1, 9 i 25 są identyczne.' },
    { mm: [2, 10, 27], c: '#5e5ce6', t: 'Takty 2, 10 i 26 są identyczne.' },
    { mm: [7, 8, 24, 25], c: '#ff9f0a', t: 'Takty 7–8 i 23–24 są identyczne (długie D i zegar G–G–G).' },
    { mm: [11, 12, 28, 29], c: '#30b0c7', t: 'Takty 11–12 i 27–28 są identyczne (zjazd G–Fis–F i crescendo).' },
    { mm: [14, 31], c: '#ff375f', t: 'Takty 14 i 30 są identyczne.' }
  ],
  photo: { W: 1400, H: 1077, sys: [[126, 279], [356, 498], [591, 739], [826, 985]], left: 0.06, cut: [0.32, 0.21, 0.22, 0.14] }
};
PIECES.bowers = _b;
}

/* Nagrania nauczyciela (wzorzec): początki taktów w sekundach, wyznaczone przez dopasowanie nagrania do nut. */
PIECES.giuliani.ref = { file: 'nagrania/giuliani.mp3', bpm: 52, bars: [3.715, 6.966, 10.31, 13.653, 17.322, 20.712, 24.242, 27.725, 31.533, 35.016, 38.592, 41.935, 45.743, 49.133, 52.616, 56.332, 59.768], labels: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13", "14", "15", "16"], mm: i => i,
  order: rep => { const a = [...Array(16).keys()]; return rep ? a.concat(a) : a; }, note: 'Nauczyciel gra bez powtórki, w spokojnym tempie ♩ ≈ 52.' };
PIECES.sor.ref = { file: 'nagrania/sor.mp3', bpm: 78, bars: [1.997, 2.647, 4.783, 7.059, 9.242, 11.471, 13.769, 15.557, 17.926, 20.666, 22.802, 25.124, 27.539, 29.722, 31.951, 34.319, 36.78, 38.452, 39.427, 41.703, 44.071, 46.44, 48.669, 51.037, 53.545, 56.007, 58.746, 60.976, 63.344, 65.829, 67.942, 70.217, 72.632, 75.651, 77.694], labels: ["przedtakt", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13", "14", "15", "16", "przedtakt", "17", "18", "19", "20", "21", "22", "23", "24", "25", "26", "27", "28", "29", "30", "31", "32"], mm: i => i,
  order: rep => { const A = [0, ...Array.from({ length: 16 }, (_, i) => i + 1)], B = [17, ...Array.from({ length: 16 }, (_, i) => i + 18)]; return rep ? A.concat(A, B, B) : A.concat(B); }, note: 'Nauczyciel gra bez powtórek, ♩ ≈ 78.' };
PIECES.bowers.ref = { file: 'nagrania/bowers.mp3', bpm: 46, bars: [1.974, 4.458, 7.024, 9.555, 12.098, 14.559, 17.16, 19.598, 22.372, 24.903, 27.62, 30.035, 32.821, 35.387, 38.104, 40.739, 43.41, 46.243, 48.913, 51.63, 54.288, 57.098, 59.907, 62.659, 65.411, 68.058, 72.161], labels: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13", "14", "15", "16", "17", "18", "19", "20", "21", "22", "23", "24", "25", "26"], mm: null,
  order: () => [...Array(26).keys()], note: 'Nauczyciel gra spokojnie, ♩ ≈ 46.' };

/* Statystyki gry nauczyciela (z analizy jego nagrań): ocena karze dopiero to, co wykracza poza jego naturalne rubato i akcenty. */
PIECES.giuliani.ref.stats = {"cv": 4.5, "even": 8.5, "gallop": false, "drift": -2.8, "dyn": 16.5, "spm": 3, "gap": 2};
PIECES.sor.ref.stats = {"cv": 6.8, "even": 5.1, "gallop": false, "drift": -0.4, "dyn": 17, "spm": 1.6, "gap": 0};
PIECES.bowers.ref.stats = {"cv": 4.9, "even": 5.2, "gallop": false, "drift": -9.5, "dyn": 14.9, "spm": 8.3, "gap": 0};

/* Horecki nie ma jeszcze nagrania nauczyciela: do sprawdzianu z pamięci służy wzorzec wygenerowany komputerowo z czytelnych nut
   (tempo ♩. = 60, bez powtórek). Takt 8 to drugie zakończenie razem z przedtaktem do taktu 9. */
PIECES.horecki.tpl = { file: 'nagrania/horecki-wzor.mp3', bars: [0.6, 0.933, 2.933, 4.933, 6.933, 8.933, 10.933, 12.933, 14.933, 16.933, 18.933, 20.933, 22.933, 24.933, 26.933, 28.933, 30.933, 32.267],
  labels: ['przedtakt', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16'], mm: [0, 1, 2, 3, 4, 5, 6, 7, 9, 11, 12, 13, 14, 15, 16, 17, 18] };
