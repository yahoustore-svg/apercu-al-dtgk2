/* =====================================================================
   ASMAA LOGISTIQUE : TOUTES LES DONNÉES DU SITE (un seul fichier)
   ---------------------------------------------------------------------
   Départs, tarif, délai, téléphones, agences, fêtes, messages WhatsApp.
   Tout ce qui porte « exemple: true » est une valeur d'exemple à remplacer
   par la vraie ; le site affiche alors la pastille « exemple » à côté.
   Les départs passés disparaissent seuls. Dates au format "AAAA-MM-JJ".
   Coordonnées et agences : recopiées du dépliant d'Asmaa Logistique.
   Textes : COPY-V3.md (P0.7 pour les messages WhatsApp).
   ===================================================================== */

window.ASMAA = {

  maquette: true,   // bandeau « aperçu » + pastilles « exemple »

  /* Vidéos présentes dans assets/video/ (contrat de noms : voir NOTES.md).
     Mettre true quand le fichier .mp4 est déposé ; webm: true si les .webm le sont aussi.
     Tant qu'une vidéo est à false, le site montre son affiche (.jpg) et ne charge rien. */
  videos: { ouverture: true, depot: true, scan: true, ferry: true, agence: true, webm: true },

  contact: {
    telephones: [
      { affiche: "07 63 34 53 71", lien: "+33763345371", international: "+33 7 63 34 53 71" },
      { affiche: "06 02 63 62 14", lien: "+33602636214", international: "+33 6 02 63 62 14" }
    ],
    whatsapp: "33763345371",               // C6 : numéro WhatsApp principal à confirmer
    whatsappAffiche: "+33 7 63 34 53 71",
    adresse: "11 rue Alfred de Musset, 33400 Talence",
    mapsDest: "11 rue Alfred de Musset 33400 Talence",
    horairesDepot: null,                   // C5 : à demander ; en attendant « Appelez avant de venir »
    facebook: "https://www.facebook.com/profile.php?id=61597070368650",
    talence: { lat: 44.80, lon: -0.59 }
  },

  /* Tarif (EXEMPLE, C1). Diviseur du poids volumique : à confirmer (C2). */
  tarif: { euroParKg: 2, minimumKg: 10, diviseurVolume: 5000, seuilAlerteKg: 100, exemple: true },

  /* Délai entre le départ de Talence et l'agence (EXEMPLE, C4) */
  delai: { min: 5, max: 7, exemple: true },

  /* Départs (EXEMPLE, C3) : chaque jeudi (jour 4), dépôt la veille jusqu'à 18 h.
     Pour de vraies dates, remplir departsFixes : elles remplacent la règle.
     ex. { depart: "2026-12-10", limite: "2026-12-09", heure: "18 h" } */
  departs: {
    regle: { jour: 4, heureLimite: 18, heureAffiche: "18 h", veille: true, combien: 4 },
    departsFixes: [],
    exemple: true
  },

  /* Fêtes 2027 (dates indicatives à un jour près selon la lune ; repère interne : calendrier d'oumma.com, non affiché sur le site).
     Dernier départ conseillé et dépôt : calculés avec la règle d'exemple (C37). */
  fetes: [
    { nom: "Début du Ramadan", pour: "le début du Ramadan", date: "2027-02-08", dateAffiche: "vers le lundi 8 février 2027", dernierDepart: "2027-01-28", limite: "2027-01-27" },
    { nom: "Aïd el-Fitr", pour: "l'Aïd el-Fitr", date: "2027-03-09", dateAffiche: "vers le mardi 9 mars 2027", dernierDepart: "2027-02-25", limite: "2027-02-24" },
    { nom: "Aïd al-Adha", pour: "l'Aïd al-Adha", date: "2027-05-16", dateAffiche: "vers le dimanche 16 mai 2027", dernierDepart: "2027-05-06", limite: "2027-05-05" }
  ],

  /* Villes du nord au sud (ordre de COPY-V3 P1.1) */
  ordreNordSud: ["Tanger", "Larache", "Ksar El Kébir", "Taourirt", "Kénitra", "Sidi Slimane", "Fès", "Rabat", "Meknès", "Khémisset", "Mohammedia", "Casablanca", "Azrou", "Berrechid", "El Jadida", "Settat", "Khouribga", "Fquih Ben Salah", "Béni Mellal", "Souk Sebt", "Safi", "Kelaa des Sraghna", "Errachidia", "Marrakech", "Tinghir", "Agadir"],

  /* Pages de ville déjà construites (les autres villes renvoient à leur fiche d'agence) */
  pagesVilles: { "Fès": "colis-bordeaux-fes.html", "Casablanca": "colis-bordeaux-casablanca.html" },

  /* =====================================================================
     RÉSEAU AU MAROC : 27 agences, 26 villes (dépliant « Nos agences au Maroc »)
     Numéros relevés sur photo : à vérifier (C9), surtout Casablanca I et Azrou.
     garRoutiere : agence située à la gare routière.
     ===================================================================== */
  agences: [
    { ville: "Casablanca", nom: "Casablanca I", adresse: "1607, Bd Mohamed VI, Jamila 3, Cité Djemaa", tel: ["05 22 37 96 98"], gsm: "06 66 49 87 47", lat: 33.57, lon: -7.59, region: "Centre" },
    { ville: "Casablanca", nom: "Casablanca II", adresse: "13, Bd Al Qods, Rés. Al Housna", tel: ["05 22 87 55 47"], gsm: "06 66 49 87 75", lat: 33.57, lon: -7.59, region: "Centre" },
    { ville: "Mohammedia", adresse: "Rachidia II, Bd de la Résistance, Rés. Mohamed Amine, N° 6", tel: ["05 23 27 08 02"], gsm: "06 55 37 91 81", lat: 33.69, lon: -7.38, region: "Centre" },
    { ville: "Rabat", adresse: "423, Bd Hassan II, Diour Jamaâ", tel: ["05 37 66 03 00"], gsm: "06 61 26 52 33", lat: 34.02, lon: -6.84, region: "Nord-Ouest" },
    { ville: "Kénitra", adresse: "338, Bd Mohammed V, Bab Fès", tel: ["05 37 38 61 78"], gsm: "06 01 49 11 44", lat: 34.26, lon: -6.58, region: "Nord-Ouest" },
    { ville: "Sidi Slimane", adresse: "Lot. Tazi, Immeuble 30, N° 2", tel: ["05 37 50 31 44"], gsm: "06 79 62 10 54", lat: 34.26, lon: -5.93, region: "Nord-Ouest" },
    { ville: "Khémisset", adresse: "Av. Ibn Sina, Khémisset Dabbouze N° 4 (près du Château)", tel: ["05 37 55 32 96"], gsm: "06 62 15 49 99", lat: 33.82, lon: -6.07, region: "Nord-Ouest" },
    { ville: "Ksar El Kébir", adresse: "Route de Rabat, Bd 20 Août, N° 166", tel: ["05 39 90 43 70"], gsm: "06 66 83 49 28", lat: 35.00, lon: -5.90, region: "Nord" },
    { ville: "Larache", adresse: "Gare routière", gareRoutiere: true, tel: ["06 66 03 49 28"], gsm: null, lat: 35.19, lon: -6.16, region: "Nord" },
    { ville: "Tanger", adresse: "Bd Moulay Ismail", tel: ["06 61 59 34 48"], gsm: null, lat: 35.76, lon: -5.83, region: "Nord" },
    { ville: "Meknès", adresse: "Kasbat Chorafa N° 39, Bd Nasar, Sidi Saïd", tel: ["05 35 45 43 68"], gsm: "06 62 06 22 05", lat: 33.89, lon: -5.55, region: "Centre-Nord" },
    { ville: "Fès", adresse: "65, Av. My Rachid, côté Mamounia", tel: ["05 35 65 99 46"], gsm: "06 66 49 87 64", lat: 34.03, lon: -5.00, region: "Centre-Nord" },
    { ville: "Azrou", adresse: "Bd Moulay Ismail", tel: ["06 66 49 87 47"], gsm: "06 63 35 36 90", lat: 33.43, lon: -5.22, region: "Centre-Nord" },
    { ville: "Taourirt", adresse: "Hay Nahda, Rue El Jadida N° 161", tel: ["07 06 18 10 24", "07 66 07 02 76"], gsm: "06 06 06 05 07", lat: 34.41, lon: -2.90, region: "Oriental" },
    { ville: "Errachidia", adresse: "N° 5, Bd My Abdellah Ben Ali", tel: ["05 35 57 04 38"], gsm: "06 70 36 25 87", lat: 31.93, lon: -4.43, region: "Sud-Est" },
    { ville: "Tinghir", adresse: "N° 115, Bd Mohammed V", tel: [], gsm: "06 37 52 63 17", lat: 31.51, lon: -5.53, region: "Sud-Est" },
    { ville: "Settat", adresse: "10, Bd Mohamed V, Gare routière", gareRoutiere: true, tel: ["05 23 40 34 85"], gsm: "06 52 65 99 05", lat: 33.00, lon: -7.62, region: "Centre" },
    { ville: "Berrechid", adresse: "Rés. ARD Souk, angle Route de Khouribga P11 et Bd de la Résistance", tel: ["05 22 53 42 48", "06 00 27 70 33"], gsm: null, lat: 33.27, lon: -7.58, region: "Centre" },
    { ville: "El Jadida", adresse: "N° 7, angle Bouchaib Errachad et Bd Annakhil", tel: ["05 23 00 21 93"], gsm: "06 67 41 39 40", lat: 33.25, lon: -8.51, region: "Centre" },
    { ville: "Safi", adresse: "Bd Hassan II, N° 11", tel: ["06 66 41 79 76", "06 61 53 36 21"], gsm: null, lat: 32.30, lon: -9.24, region: "Sud" },
    { ville: "Marrakech", adresse: "N° 27, Rés. Ibn Toumarte, Route d'Essaouira", tel: ["05 24 40 49 12"], gsm: "06 61 20 72 65", lat: 31.63, lon: -7.99, region: "Sud" },
    { ville: "Agadir", adresse: "Lot Zaitoune, Magasin N° 19, Avenue Timitar", tel: ["05 28 24 88 41"], gsm: "06 66 49 87 61", lat: 30.42, lon: -9.60, region: "Sud" },
    { ville: "Khouribga", adresse: "338, Bd Mohammed VI, Îlot Kamissy N° 191", tel: ["05 23 56 64 50"], gsm: "06 71 33 47 93", lat: 32.88, lon: -6.91, region: "Centre" },
    { ville: "Fquih Ben Salah", adresse: "317, Bd Hassan II, Gare routière", gareRoutiere: true, tel: ["05 23 43 94 08"], gsm: "06 66 71 93 10", lat: 32.50, lon: -6.69, region: "Centre" },
    { ville: "Souk Sebt", adresse: "159, Bd Hassan II, Hay Takaddoum", tel: [], gsm: "06 66 73 56 40", lat: 32.32, lon: -6.70, region: "Centre" },
    { ville: "Béni Mellal", adresse: "Gare routière", gareRoutiere: true, tel: ["05 23 48 64 04", "06 67 41 39 49"], gsm: null, lat: 32.34, lon: -6.36, region: "Centre" },
    { ville: "Kelaa des Sraghna", adresse: "Bd Hassan II", tel: ["06 20 64 03 35"], gsm: null, lat: 32.05, lon: -7.41, region: "Centre" }
  ],

  /* =====================================================================
     MESSAGES WHATSAPP PRÉREMPLIS (COPY-V3 P0.7, corrigés après la relecture Gemini :
     W5, W8, W9 à W14 et W19 sans variable que le site ne connaît pas ; W8 sans ordonnance).
     Quand la ville manque, {ville} devient « le Maroc » (voir site.js).
     ===================================================================== */
  messages: {
    W1: "Bonjour Asmaa Logistique, je voudrais envoyer un colis au Maroc. Quel est le prochain départ de Talence ?",
    W2: "Bonjour, je voudrais envoyer un colis de Talence à {ville}. Quel est le prochain départ, et jusqu'à quand je peux déposer ?",
    W3: "Bonjour, je voudrais envoyer {n} colis de {poids} kg à {ville}. Le calculateur du site indique {prix}. Pouvez-vous me confirmer le prix et le prochain départ ?",
    W4: "Bonjour, est-ce que je peux envoyer cet objet au Maroc ? Je vous envoie la photo. Il part pour {ville}.",
    W5: "Bonjour, je compte déposer un colis à Talence pour le départ du {date_depart} (dépôt avant le {limite_depot}). Voici la ville de retrait et le poids estimé : ",
    W6: "Bonjour, je demande un devis. Envoi : {type}. Ville de retrait : {ville}. Nombre de colis : {n}. Poids total estimé : {poids} kg. Contenu : {contenu}. Quand : {quand}.",
    W7: "Bonjour, je voudrais envoyer un colis pour l'Aïd à {ville}. Quel est le dernier départ pour qu'il arrive à temps ?",
    W8: "Bonjour, je voudrais envoyer des médicaments à ma famille à {ville}. Est-ce possible, et quels justificatifs faut-il prévoir au dépôt ?",
    W9: "Bonjour, je voudrais savoir où en est mon colis.{numero}{nom}{ville_ligne}{date_depot}",
    W10: "Bonjour, je voudrais envoyer un carton d'habits et de cadeaux à {ville}. Quel est le prochain départ ? Poids estimé du carton : ",
    W11: "Bonjour, je prépare l'envoi d'un trousseau de mariage pour {ville}, en plusieurs cartons. Pouvez-vous me faire un devis ? Le mariage est le : ",
    W12: "Bonjour, je voudrais envoyer un appareil à {ville}. Je vous envoie une photo et les dimensions. Est-ce possible, et à quel prix ?",
    W13: "Bonjour, je voudrais envoyer une valise à {ville}. Est-ce possible ? J'arrive au Maroc le : ",
    W14: "Bonjour, je rentre au Maroc et je voudrais envoyer mes affaires à {ville} : des cartons et quelques meubles. Est-ce possible ? Je peux vous envoyer la liste et des photos.",
    W15: "Bonjour, à quelle heure puis-je passer au dépôt de Talence cette semaine ?",
    W16: "Bonjour, ma famille habite à {ville_saisie}. Quelle agence est la plus proche pour retirer un colis ?",
    W17: "Bonjour, avant de déposer un colis pour {ville}, j'ai une question : ",
    W18: "Bonjour, mon colis part pour {ville}. Que doit apporter la personne qui le retire à l'agence ?",
    W19: "Bonjour, je suis étudiant à Bordeaux et je voudrais envoyer des cartons à ma famille à {ville}. Quel est le prochain départ ?",
    W20: "Bonjour, ma famille voudrait m'envoyer un colis depuis {ville} vers Bordeaux. Est-ce possible ? Depuis quelle agence, et à quel prix ?",
    W21: "Bonjour, j'ai un commerce et je voudrais envoyer de la marchandise au Maroc chaque mois. Quelles sont vos conditions, vos tarifs et les papiers à prévoir ?"
  }
};
