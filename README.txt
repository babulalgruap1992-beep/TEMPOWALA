TEMPOWALA - Income aur Kharcha ka hisaab (web app)

Is folder me kya hai
- index.html : poori app (sirf yehi file app chalati hai)
- manifest.webmanifest, sw.js, icons/ : home screen par install karne aur offline chalane ke liye
- .nojekyll : GitHub Pages ke liye (khali file, hatana mat)

GitHub par daalne ke steps
1. github.com par login karo, New repository banao (jaise: tempowala). Public rakho.
2. Repository me "uploading an existing file" par jao aur is zip ko khol kar andar ki SAARI files aur icons folder upload karo. index.html repository ke sabse upar (root me) hi honi chahiye.
3. Commit changes dabao.
4. Settings > Pages me jao. Source me "Deploy from a branch" chuno, Branch: main, Folder: / (root), phir Save.
5. 1-2 minute baad aapki app is link par chalegi: https://AAPKA-USERNAME.github.io/REPO-NAAM/

Google Chrome (phone) me app ki tarah lagana
- Upar wala link Chrome me kholo, menu (teen bindi) > "Add to Home screen" ya "Install app".
- Home screen par TEMPOWALA ka logo wala icon aa jayega.

Zaroori baatein
- Data sirf usi phone ke browser me save hota hai (localStorage). Browser ka data clear karne ya app hatane par data chala jayega.
- Claude wale page ka purana data is naye link par apne aap nahi aayega, kyunki dono alag jagah hain.
- Fonts aur PDF banane wali library internet se aati hai. Ek baar khulne ke baad app offline bhi chalti hai, par naye fonts ya PDF ke liye internet chahiye.
- App me kuch badalna ho to index.html badalo aur sw.js me CACHE ka naam badal do (jaise tempowala-v2), warna purana version dikhta rahega.
