/* =============================================================
   PASUL 1: Definim stadiile de creștere ale unei plante.
   E un array (listă) de obiecte - fiecare obiect are un emoji
   și un text. Index 0 = stadiul inițial, index 3 = maxim.
   ============================================================= */
const stadii = [
    { emoji: "🌱", text: "Sămânță" },
    { emoji: "🌿", text: "Lăstar" },
    { emoji: "🌷", text: "Boboc" },
    { emoji: "🌸", text: "Înflorită" }
];

const STADIU_MAX = stadii.length - 1; // 3

/* =============================================================
   PASUL 2: Luăm toate cardurile de pe pagină.
   querySelectorAll găsește TOATE elementele cu clasa dată și le
   pune într-o listă. Apoi cu forEach "trecem" prin fiecare unul
   câte unul și îi atașăm un comportament.
   ============================================================= */
const carduri = document.querySelectorAll(".planta-card");

carduri.forEach((card) => {
    const buton = card.querySelector("button");

    buton.addEventListener("click", () => {
        udaPlanta(card);
    });
});

/* =============================================================
   PASUL 3: Funcția principală - ce se întâmplă la un click.
   ============================================================= */
function udaPlanta(card) {
    // citim stadiul curent din atributul data-stadiu (e text, îl
    // transformăm în număr cu Number())
    let stadiuCurent = Number(card.dataset.stadiu);

    // dacă planta e deja la maxim, nu mai facem nimic
    if (stadiuCurent >= STADIU_MAX) {
        return;
    }

    // avansăm cu un stadiu
    stadiuCurent++;
    card.dataset.stadiu = stadiuCurent;

    // actualizăm ce se vede: emoji-ul și textul stadiului
    const info = stadii[stadiuCurent];
    card.querySelector(".planta-vizual").textContent = info.emoji;
    card.querySelector(".planta-stadiu").textContent = "Stadiu: " + info.text;

    // dacă tocmai a ajuns la maxim, schimbăm butonul
    const buton = card.querySelector("button");
    if (stadiuCurent === STADIU_MAX) {
        buton.textContent = "🌸 Înflorită azi!";
        buton.disabled = true;
    }

    // efectul vizual de sărbătoare
    creazaSclipici(card);

    // recalculăm inelul de progres general
    actualizeazaProgres();

    // salvăm noul progres, ca să rămână și dacă închizi pagina
    salveazaProgres();
}

/* =============================================================
   PASUL 4: Sclipici / fluturi care plutesc la fiecare click.
   Creăm câteva elemente <span> mici, le punem o poziție random
   în interiorul cardului, le dăm o animație CSS (definită în
   style.css), apoi le ștergem din pagină după ce animația s-a
   terminat - altfel s-ar aduna mii de elemente invizibile.
   ============================================================= */
const simboluri = ["✨", "🦋", "⭐"];

function creazaSclipici(card) {
    for (let i = 0; i < 5; i++) {
        const sclipici = document.createElement("span");
        sclipici.className = "sclipici";
        sclipici.textContent = simboluri[Math.floor(Math.random() * simboluri.length)];

        // poziție orizontală random în interiorul cardului (10%-90%)
        sclipici.style.left = (10 + Math.random() * 80) + "%";
        // durata animației variază puțin, ca să nu plutească toate identic
        sclipici.style.animationDuration = (1.2 + Math.random() * 0.6) + "s";

        card.appendChild(sclipici);

        // curățăm elementul din pagină după ce animația se termină
        setTimeout(() => sclipici.remove(), 2000);
    }
}

/* =============================================================
   PASUL 5: Inelul de progres general.
   Calculăm progresul TOTAL al grădinii: adunăm stadiul fiecărei
   plante (0-3) și îl împărțim la maximul posibil (6 plante x 3).
   Așa, inelul se mișcă la FIECARE apăsare, nu doar când o plantă
   ajunge complet înflorită - se simte mult mai viu și mai dinamic.
   ============================================================= */
function actualizeazaProgres() {
    const total = carduri.length;
    let sumaStadiilor = 0;

    carduri.forEach((card) => {
        sumaStadiilor += Number(card.dataset.stadiu);
    });

    const maximPosibil = total * STADIU_MAX;
    const procent = Math.round((sumaStadiilor / maximPosibil) * 100);

    const inel = document.getElementById("inelProgres");
    const text = document.getElementById("inelProcent");

    inel.style.setProperty("--procent", procent + "%");
    text.textContent = procent + "%";
}

/* =============================================================
   PASUL 6: Salvarea progresului în localStorage.
   localStorage e o "cutie" pe care browserul o pune la
   dispoziția fiecărui site, unde poți salva text care rămâne
   acolo chiar și după ce închizi pagina sau calculatorul.
   Poate stoca doar text, deci transformăm lista de stadii
   într-un text cu JSON.stringify, și o citim înapoi cu
   JSON.parse.
   ============================================================= */
const CHEIE_SALVARE = "gradina-obiceiuri-stadii";

function salveazaProgres() {
    const stadiiCurente = [];
    carduri.forEach((card) => {
        stadiiCurente.push(Number(card.dataset.stadiu));
    });
    localStorage.setItem(CHEIE_SALVARE, JSON.stringify(stadiiCurente));
}

function incarcaProgres() {
    const salvat = localStorage.getItem(CHEIE_SALVARE);
    if (!salvat) return; // nu există nimic salvat încă - grădina pornește de la zero

    const stadiiSalvate = JSON.parse(salvat);

    carduri.forEach((card, index) => {
        const stadiuSalvat = stadiiSalvate[index];
        if (stadiuSalvat === undefined) return;

        card.dataset.stadiu = stadiuSalvat;
        const info = stadii[stadiuSalvat];
        card.querySelector(".planta-vizual").textContent = info.emoji;
        card.querySelector(".planta-stadiu").textContent = "Stadiu: " + info.text;

        if (stadiuSalvat === STADIU_MAX) {
            const buton = card.querySelector("button");
            buton.textContent = "🌸 Înflorită azi!";
            buton.disabled = true;
        }
    });

    actualizeazaProgres();
}

/* =============================================================
   PASUL 7: Butonul de resetare - șterge din localStorage și
   readuce toate plantele la stadiul 0 (sămânță).
   ============================================================= */
document.getElementById("butonResetare").addEventListener("click", () => {
    localStorage.removeItem(CHEIE_SALVARE);

    carduri.forEach((card) => {
        card.dataset.stadiu = 0;
        card.querySelector(".planta-vizual").textContent = stadii[0].emoji;
        card.querySelector(".planta-stadiu").textContent = "Stadiu: " + stadii[0].text;

        const buton = card.querySelector("button");
        buton.textContent = "💧 Stropește planta";
        buton.disabled = false;
    });

    actualizeazaProgres();
});

/* La finalul fișierului: încărcăm imediat orice progres salvat
   anterior, ca grădina să apară exact cum ai lăsat-o. */
incarcaProgres();
