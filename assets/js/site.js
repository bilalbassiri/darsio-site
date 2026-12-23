/* darsio.pages.dev : menu sur téléphone, en-tête au défilement, version et liens d'achat (un seul endroit à régler : CONFIG) */
const CONFIG = {
    email: 'bassiri.bilal@gmail.com',
    whatsapp: '212664249132',             // numéro international sans « + » ni espaces, ex. '212600000000' (vide : pas de bouton WhatsApp)
    prix: '199 DH',
};
// les textes que le script écrit, dans la langue de la page (<html lang="ar"> pour /ar/)
const AR = document.documentElement.lang === 'ar';
const T = AR ? {
    date: 'ar-MA-u-nu-latn',
    codeValide: 'رمز صحيح ✓',
    format: 'الصيغة: PC-XXXX-XXXX',
    achat: (c) => 'السلام عليكم، أرغب في شراء رخصة دارسيو مدى الحياة (199 درهم).' + (c ? ` رمز حاسوبي: ${c}.` : ''),
    question: 'السلام عليكم، عندي سؤال حول دارسيو.',
    sujet: 'رخصة دارسيو',
} : {
    date: 'fr-FR',
    codeValide: 'Code valide ✓',
    format: 'Format : PC-XXXX-XXXX',
    achat: (c) => `Bonjour, je souhaite acheter la licence à vie Darsio (${CONFIG.prix}).` + (c ? ` Code de mon PC : ${c}.` : ''),
    question: 'Bonjour, j\'ai une question sur Darsio.',
    sujet: 'Licence Darsio',
};

document.addEventListener('DOMContentLoaded', () => {
    // diaporama du héros : fondu toutes les 5,5 s ; pause au survol, au clavier et onglet caché ; immobile si animations réduites
    const diaporama = document.querySelector('[data-diaporama]');
    if (diaporama) {
        const diapos = [...diaporama.querySelectorAll('.diapo')];
        const points = [...diaporama.querySelectorAll('.diapo-point')];
        const legende = diaporama.querySelector('.diapo-legende');
        const calme = matchMedia('(prefers-reduced-motion: reduce)');
        const DUREE = 5500;
        let courant = 0, minuterie = null, restant = DUREE, depart = 0;
        const montrer = (n) => {
            courant = (n + diapos.length) % diapos.length;
            diapos.forEach((d, i) => d.classList.toggle('actif', i === courant));
            points.forEach((p, i) => {
                p.classList.toggle('actif', i === courant);
                p.classList.toggle('vu', i < courant);
                p.setAttribute('aria-current', String(i === courant));
                const barre = p.querySelector('span');           // relance l'animation de la barre
                barre.style.animation = 'none'; void barre.offsetWidth; barre.style.animation = '';
            });
            legende.classList.add('change');
            setTimeout(() => { legende.textContent = diapos[courant].dataset.legende; legende.classList.remove('change'); }, 250);
            restant = DUREE;
            planifier();
        };
        const planifier = () => {
            clearTimeout(minuterie);
            if (calme.matches || diaporama.classList.contains('pause') || document.hidden) return;
            depart = Date.now();
            minuterie = setTimeout(() => montrer(courant + 1), restant);
        };
        const pause = (oui) => {
            if (oui && !diaporama.classList.contains('pause')) { restant = Math.max(0, restant - (Date.now() - depart)); clearTimeout(minuterie); }
            diaporama.classList.toggle('pause', oui);
            if (!oui) planifier();
        };
        diaporama.style.setProperty('--duree', DUREE / 1000 + 's');
        points.forEach((p, i) => p.addEventListener('click', () => montrer(i)));
        diaporama.addEventListener('mouseenter', () => pause(true));
        diaporama.addEventListener('mouseleave', () => pause(false));
        diaporama.addEventListener('focusin', () => pause(true));
        diaporama.addEventListener('focusout', () => pause(false));
        document.addEventListener('visibilitychange', () => (document.hidden ? clearTimeout(minuterie) : planifier()));
        calme.addEventListener?.('change', planifier);
        planifier();
    }

    // menu sur téléphone
    const bouton = document.querySelector('.nav-bouton');
    const nav = document.querySelector('.nav');
    bouton?.addEventListener('click', () => {
        const ouvert = nav.classList.toggle('ouverte');
        bouton.setAttribute('aria-expanded', String(ouvert));
    });
    // filet sous l'en-tête une fois la page défilée
    const entete = document.querySelector('.entete');
    const suivre = () => entete?.classList.toggle('defile', window.scrollY > 8);
    suivre();
    window.addEventListener('scroll', suivre, { passive: true });

    // la dernière version (le même fichier que lit l'application)
    fetch('/version.json', { cache: 'no-cache' }).then(r => (r.ok ? r.json() : null)).then(v => {
        if (!v) return;
        document.querySelectorAll('[data-version]').forEach(e => (e.textContent = v.version));
        if (v.date) {
            const d = new Date(v.date + 'T12:00:00');
            document.querySelectorAll('[data-version-date]').forEach(e => (e.textContent = d.toLocaleDateString(T.date, { day: 'numeric', month: 'long', year: 'numeric' })));
        }
        // installateur pas encore en ligne : pas de lien mort, un encart « bientôt » avec WhatsApp
        document.querySelectorAll('[data-telecharger]').forEach(a => {
            if (v.installateur) { a.href = v.installateur; return; }
            a.hidden = true;
        });
        document.querySelectorAll('[data-bientot]').forEach(e => (e.hidden = !!v.installateur));
        if (v.sha256) document.querySelectorAll('[data-sha256]').forEach(e => (e.textContent = v.sha256));
        if (v.taille) document.querySelectorAll('[data-taille]').forEach(e => (e.textContent = v.taille));
        document.querySelectorAll('[data-si-sha]').forEach(e => (e.hidden = !v.sha256));
        document.querySelectorAll('[data-si-taille]').forEach(e => (e.hidden = !v.taille));
        const liste = document.querySelector('[data-nouveautes]');
        const nouveautes = (AR && Array.isArray(v.nouveautes_ar) && v.nouveautes_ar.length) ? v.nouveautes_ar : v.nouveautes;
        if (liste && Array.isArray(nouveautes)) liste.innerHTML = nouveautes.map(n => `<li>${String(n).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</li>`).join('');
    }).catch(() => {});

    // achat : WhatsApp (si un numéro est réglé) et e-mail, avec le prix et le code du PC (?code=… depuis l'application)
    const params = new URLSearchParams(location.search);
    const code = params.get('code') || params.get('pc') || '';      // ?pc= : lien « Moyens de paiement » de l'application
    const champCode = document.querySelector('#code-pc');
    // code PC : mêmes règles que l'application (backend/licence.py, lire_pc) — base32, 0/1/8 lus O/I/B
    const lireCodePc = (texte) => {
        let l = (texte || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
        if (l.startsWith('PC')) l = l.slice(2);
        l = l.replace(/0/g, 'O').replace(/1/g, 'I').replace(/8/g, 'B');
        return /^[A-Z2-7]{8}$/.test(l) ? `PC-${l.slice(0, 4)}-${l.slice(4)}` : '';
    };
    const etatCode = document.querySelector('#code-etat');
    const aideCode = etatCode?.innerHTML || '';
    const verifierCode = () => {
        if (!champCode || !etatCode) return;
        const brut = champCode.value.trim();
        const valide = lireCodePc(brut);
        if (valide && brut !== valide) champCode.value = valide;
        etatCode.classList.toggle('ok', !!valide);
        etatCode.classList.toggle('erreur', !!brut && !valide && brut.replace(/[^A-Za-z0-9]/g, '').length >= 10);
        etatCode.innerHTML = valide ? T.codeValide : brut ? T.format : aideCode;
    };
    if (champCode && code) champCode.value = code.slice(0, 64);
    const message = () => {
        const c = lireCodePc(champCode?.value || code);      // un code faux donnerait une clé qui ne marche pas
        return T.achat(c);
    };
    const majLiens = () => {
        document.querySelectorAll('[data-whatsapp]').forEach(a => {
            a.hidden = !CONFIG.whatsapp;
            // Contact, « bientôt » : une question ; Tarifs : l'achat, avec le code du PC
            const texte = a.dataset.whatsapp === 'question' ? T.question : message();
            a.href = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(texte)}`;
        });
        document.querySelectorAll('[data-email]').forEach(a => {
            a.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(T.sujet)}&body=${encodeURIComponent(message())}`;
        });
        document.querySelectorAll('[data-email-texte]').forEach(e => (e.textContent = CONFIG.email));
    };
    champCode?.addEventListener('input', () => { verifierCode(); majLiens(); });
    verifierCode();
    majLiens();
});
