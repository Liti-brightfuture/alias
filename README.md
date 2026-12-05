# Alias în română

Joc de tip Alias pentru o singură cameră și un singur dispozitiv: telefonul sau tableta circulă între jucători. Nu are server și nici bază de date; starea jocului se salvează în browser (`localStorage`), așa că poți reîncărca pagina fără să pierzi progresul.

## Cum se joacă
- 2–6 echipe, câte 2–4 jucători fiecare (implicit 4 echipe × 2).
- Tabla are 50 de căsuțe (configurabil). Tura durează 60 de secunde (configurabil). **Ghicit** = +1 căsuță, **Sari** = −1.
- La expirarea timpului, **ultimul cuvânt** îl poate ghici oricine; admin-ul alege echipa care primește punctul.
- Căsuțele ★ (rare) declanșează o tură în care **ghicesc toate echipele**.
- Explicatorul se schimbă automat la fiecare tură în cadrul echipei.
- Când o echipă ajunge la 🏁, runda se termină, ca toate echipele să aibă același număr de ture. Câștigă cea mai avansată; la egalitate se mai joacă o rundă.
- **Admin (⚙️):** modifici pozițiile, alegi cine urmează, anulezi ultima tură sau începi un joc nou.
- În rezumatul turei poți corecta orice cuvânt (✓/✗) înainte să muți pionii.
- În ultimele 5 secunde ecranul pulsează roșu, iar la expirarea timpului se aude un semnal sonor (merge și pe iPhone, inclusiv pe silențios, pe iOS 17+).
- Pe tablă, căsuța fiecărei echipe e colorată în culoarea ei, iar pionul are numărul echipei.

## Dezvoltare
```bash
npm install
npm run dev      # http://localhost:5173
npm run build
```
Cuvintele sunt în `src/words.ts` (o listă generală și una cu cuvinte deocheate, care se poate dezactiva din setări).

## Deploy pe Vercel
Importă repo-ul în Vercel. Preset-ul **Vite** este detectat automat (build `npm run build`, output `dist`) și nu e nevoie de altă configurare.
