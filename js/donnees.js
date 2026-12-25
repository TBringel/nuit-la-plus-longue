// Données montrables à tous. Rien de secret ici : les textes du MJ sont chiffrés dans mj.chiffre.js.
const PERSOS = [
  { id: 'daurel', astre: 'Soleil', nom: 'Maxime Daurel', img: 'soleil', role: '55 ans, banque et mécénat', bio: "Au Cercle depuis sa fondation, en 1912. Sa banque a payé la moitié des instruments de l'Observatoire. A passé tout le mois d'octobre à Paris, pour affaires. Joue bien du piano et accompagnait le récital de 22 h 15." },
  { id: 'noailles', astre: 'Lune', nom: 'Dr Camille Noailles', img: 'lune', role: '36 ans, médecine du sommeil', bio: "Au Cercle depuis 1924, soigne tous ses membres. Porte en permanence des gants talqués. A plâtré le bras de Karst il y a dix jours et confirme la fracture. A examiné le corps : mort par choc à la tête, compatible avec 22 h 20, à une demi-heure près." },
  { id: 'vernier', astre: 'Mercure', nom: 'Sacha Vernier', img: 'mercure', role: "29 ans, radio de l'Observatoire", bio: "Dernière recrue du Cercle, en poste depuis novembre 1928. S'occupe de la TSF, seul lien avec la vallée quand la tempête coupe le téléphérique." },
  { id: 'montclar', astre: 'Vénus', nom: 'Alix Montclar', img: 'venus', role: '30 ans, vedette de music-hall', bio: "Au Cercle depuis 1926. Vauquelin finançait ses spectacles. Porte de la poudre de riz, comme sur scène. A chanté au salon de 22 h 15 à 22 h 35." },
  { id: 'castellane', astre: 'Jupiter', nom: 'Me Andréa Castellane', img: 'jupiter', role: '58 ans, avocat du Cercle', bio: "Au Cercle depuis sa fondation, en 1912. Veille sur les statuts. Conseillait Vauquelin depuis plus de vingt ans. A passé tout le mois d'octobre à Paris, pour un procès. Tournait les pages du piano au récital de 22 h 15." },
  { id: 'karst', astre: 'Saturne', nom: 'Morgan Karst', img: 'saturne', role: '52 ans, horlogerie et mécanique', bio: "Au Cercle depuis sa fondation, en 1912. A construit l'horloge mère, qui commande toutes les pendules de la maison, et le mécanisme de la coupole. Bras droit cassé il y a dix jours ; son plâtre s'effrite déjà." },
  { id: 'roch', astre: 'Mars', nom: 'Cdt Dominique Roch', img: 'mars', role: '44 ans, exploration polaire', bio: "Figure de l'expédition polaire de 1921, au Cercle depuis 1922. Vauquelin avait financé le voyage. Ne quitte jamais sa vieille capote et fume la pipe. Dort à l'infirmerie : le docteur interdit qu'on le réveille.", pnj: true },
  { id: 'joss', astre: 'La lanterne', nom: 'Joss Lantier', img: 'joss', role: "intendance de l'Observatoire", bio: "Tient la maison depuis quinze ans : les clés, la cuisine, la lanterne. Était en cuisine de 21 h 20 à 22 h 50. En cas de mort violente, les statuts lui confient l'enquête.", pnj: true },
  { id: 'vauquelin', astre: 'Étoile polaire', nom: 'Anselme Vauquelin', img: 'polaire', role: 'président du Cercle', bio: "L'astronome à la comète. Le huitième fauteuil est vide depuis 23 h.", pnj: true },
];
const JOUEURS = PERSOS.filter(p => !p.pnj);

// Pièces de la maison, en coordonnées de la maquette (2000 × 900). acte = premier acte où l'on peut fouiller.
const PIECES = [
  { id: 'coupole', acte: 1, forme: 'M797,268 A203,186 0 0 1 1203,268 Z' },
  { id: 'chambres', acte: 1, r: [630, 364, 741, 123] },
  { id: 'bureau', acte: 2, r: [630, 491, 242, 130] },
  { id: 'infirmerie', acte: 2, r: [875, 491, 242, 130] },
  { id: 'archives', acte: 3, r: [1120, 491, 251, 130] },
  { id: 'cuisine', acte: 2, r: [545, 660, 81, 148] },
  { id: 'salon', acte: 1, r: [630, 626, 208, 182] },
  { id: 'escalier', acte: 2, r: [1010, 626, 106, 182] },
  { id: 'bibliotheque', acte: 1, r: [1120, 626, 132, 182] },
];
// Endroits à fouiller, tels qu'ils figurent dans les règles données à tous.
const LIEUX = [
  { id: 'galerie', acte: 1, salle: 'La coupole', nom: 'la galerie', xy: [884, 196] },
  { id: 'telescope', acte: 1, salle: 'La coupole', nom: 'sous le télescope', xy: [1000, 250] },
  { id: 'sol', acte: 1, salle: 'La coupole', nom: 'le sol', xy: [1110, 262] },
  { id: 'vetements', acte: 1, salle: 'La coupole', nom: 'les vêtements de Vauquelin', xy: [905, 262] },
  { id: 'piano', acte: 1, salle: 'Le salon', nom: 'le piano', xy: [798, 742] },
  { id: 'chambres', acte: 1, salle: 'Les chambres', nom: '', xy: [1000, 438] },
  { id: 'livres', acte: 1, salle: 'La bibliothèque', nom: 'les livres', xy: [1160, 694] },
  { id: 'album', acte: 2, salle: 'La bibliothèque', nom: "l'album du Cercle", xy: [1190, 752] },
  { id: 'tableau', acte: 2, salle: 'Sous le grand escalier', nom: 'le passage', xy: [1070, 760] },
  { id: 'table', acte: 2, salle: 'Le bureau', nom: 'la table', xy: [796, 568] },
  { id: 'poele', acte: 2, salle: 'Le bureau', nom: 'le poêle', xy: [690, 580] },
  { id: 'tiroirs', acte: 2, salle: 'Le bureau', nom: 'les tiroirs', xy: [838, 600] },
  { id: 'infirmerie', acte: 2, salle: "L'infirmerie", nom: '', xy: [970, 575] },
  { id: 'cuisine', acte: 2, salle: 'La cuisine', nom: '', xy: [585, 752] },
  { id: 'photos', acte: 3, salle: 'Les archives', nom: 'les photos', xy: [1157, 545] },
  { id: 'carnets', acte: 3, salle: 'Les archives', nom: 'les carnets', xy: [1240, 545] },
  { id: 'courrier', acte: 3, salle: 'Les archives', nom: 'le courrier', xy: [1310, 545] },
];

// Noms des pièces : texte, x, y (bas de la pièce), numéros des actes où l'on y fouille.
const NOMS = [['La coupole', 1000, 128], ['Les machines', 1000, 350], ['Les chambres', 1000, 480], ['Le bureau', 751, 613], ["L'infirmerie", 994, 613], ['Les archives', 1246, 613], ['Le vestiaire', 498, 800], ['La cuisine', 584, 800], ['Le salon', 733, 800], ['La salle à manger', 925, 800], ["L'escalier", 1063, 800], ['La bibliothèque', 1183, 800], ['La TSF', 1310, 800], ['La terrasse', 1460, 728]];

// Frise du bas de l'écran. La régie envoie le reste (titres, question, heures).
const FRISE = [['Prologue', [0, 1]], ['Acte I', [2]], ['Interlude', [3]], ['Acte II', [4]], ['Acte III', [5]], ["L'accusation", [6]], ["L'aube", [7]]];

// Surprises au hasard : de l'ambiance et un petit défi. Jamais un indice, jamais un fait de l'enquête.
const SURPRISES = [
  { son: 'vent', texte: 'Une rafale secoue les vitres.', defi: "Change d'interlocuteur : va parler à la personne que tu as le moins écoutée." },
  { son: 'feu', texte: "Une bûche s'effondre dans la cheminée.", defi: 'Tout le monde se tait dix secondes. Regarde qui baisse les yeux.' },
  { son: 'loup', texte: 'Un loup hurle, quelque part sous le col.', defi: 'Dis à voix haute le nom de la personne en qui tu as le plus confiance.' },
  { son: 'vent', texte: 'La neige monte contre les fenêtres.', defi: 'Mettez-vous par deux, au hasard. Une minute, une question chacun.' },
  { son: 'cloche', texte: 'Le câble du téléphérique gémit dans le vent.', defi: 'Chacun change de place dans la pièce.' },
  { son: 'feu', texte: 'Le feu baisse. Joss remet du bois.', defi: 'Approchez-vous du feu. La première personne assise pose une question à la dernière.' },
  { son: 'vent', texte: 'Les nuages se déchirent : on voit les étoiles.', defi: 'Raconte en une phrase ton meilleur souvenir avec Vauquelin. Vrai ou faux.' },
  { son: 'loup', texte: 'Un deuxième loup répond au premier.', defi: 'Montre un seul doigt : à trois, chacun désigne qui lui paraît le plus nerveux.' },
  { son: 'cloche', texte: 'Au loin, une avalanche gronde.', defi: "Portez un toast à la nuit la plus longue. Personne n'est obligé de sourire." },
  { son: 'vent', texte: 'La neige étouffe tous les bruits du dehors.', defi: "Isole-toi une minute avec quelqu'un et échangez chacun une information." },
];
