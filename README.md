# basra-ledger

موقع حسابات Basra EV Tech. البيانات محفوظة بـ Firestore ومقفولة على صاحبها، وماكو أي بيانات هنا.

`index.html` ينعدل مباشرة. `app.js` ينبني من `src`:

    npm i firebase fflate esbuild
    npx esbuild src/app.js --bundle --minify --format=esm --target=safari15 --outfile=app.js

بعد أي تعديل غيّر رقم النسخة `?v=` بـ `index.html` و `sw.js` (سطر `C` و `F`).
