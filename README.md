# Proton Hangstúdió – weboldal

Egyoldalas, statikus bemutatkozó oldal ajánlatkérő űrlappal. Nincs build lépés: a fájlokat bármilyen statikus tárhely kiszolgálhatja (Vercel, Netlify, GitHub Pages).

Élő oldal: https://proton-hangstudio.vercel.app

## Fájlok
- `index.html` – tartalom (szolgáltatások, stúdió és galéria, folyamat, ajánlatkérés, GYIK)
- `styles.css` – megjelenés (sötét téma, mobilbarát)
- `config.js` – e-mail, telefon, cím és az űrlap-végpont
- `script.js` – menü, űrlap-ellenőrzés és -küldés, görgetési animációk
- `img/` – a stúdió fotói WebP formátumban, két méretben (fotók: Ondok Lilla)

## Ajánlatkérések fogadása
Alapból a „Küldés” gomb a látogató levelezőprogramját nyitja meg egy kitöltött levéllel.
Ha az ajánlatkérések közvetlenül e-mailben érkezzenek, hozz létre egy ingyenes űrlapot a formspree.io oldalon, és a kapott címet (`https://formspree.io/f/xxxx`) írd a `config.js` `formEndpoint` mezőjébe.

## Közzététel
A Vercel-projekt (proton-hangstudio) ebből a tárolóból telepít. Ha a Vercelben a projekt Settings → Git oldalán ez a tároló van bekötve, minden `main` ágra küldött változás automatikusan kikerül az élő oldalra.
