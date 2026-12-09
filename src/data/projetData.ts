/**
 * Données centralisées du projet BotaniÉlevage IoT (Groupe 8).
 * Toutes les broches GPIO proviennent exactement du fichier Wokwi `diagram.json`
 * et toutes les informations fonctionnelles proviennent du Cahier des charges.
 */

export type PageActive = 'accueil' | 'maquette' | 'cablage' | 'tableau' | 'equipe';

export interface ProblemeResolu {
  numero: string;
  titre: string;
  zone: string;
  description: string;
}

export interface Automatisation {
  numero: string;
  titre: string;
  zone: string;
  capteur: string;
  brocheCapteur: string;
  actionneur: string;
  brocheActionneur: string;
  regle: string;
}

export interface GrandeurPhysique {
  grandeur: string;
  zone: string;
  capteur: string;
  brocheEsp32: string;
  alimentation: string;
  objectif: string;
}

export interface MembreEquipe {
  numero: number;
  matricule: string;
  nom: string;
  prenoms: string;
  filiere: string;
}

export interface EtapeProjet {
  etape: string;
  phase: string;
  activites: string;
}

/** Problèmes concrets résolus par le prototype (Section 2.2 du Cahier des charges) */
export const PROBLEMES_RESOLUS: ProblemeResolu[] = [
  {
    numero: '01',
    titre: 'Irrégularité de l’arrosage et gaspillage d’eau',
    zone: 'Jardin botanique',
    description:
      'Un apport d’eau à heures fixes sans mesure réelle du substrat entraîne soit le dessèchement des plantes, soit un excès d’eau néfaste aux racines.',
  },
  {
    numero: '02',
    titre: 'Vulnérabilité des escargots aux variations climatiques',
    zone: 'Enclos d’héliciculture',
    description:
      'Une baisse d’humidité de l’air ou une hausse excessive de la température provoque rapidement l’estivation, le ralentissement de la croissance, voire la mortalité.',
  },
  {
    numero: '03',
    titre: 'Exposition solaire excessive et oublis de nourrissage',
    zone: 'Ensemble du prototype',
    description:
      'L’absence de protection solaire réactive et la contrainte d’une présence humaine quotidienne rendent le suivi manuel fragile et sujet aux oublis.',
  },
];

/** Les 5 automatisations physiques pilotées par l’ESP32 (brochage exact du diagram.json) */
export const AUTOMATISATIONS: Automatisation[] = [
  {
    numero: '01',
    titre: 'Irrigation automatique',
    zone: 'Bac botanique',
    capteur: 'Capteur d’humidité du sol capacitif',
    brocheCapteur: 'GPIO34',
    actionneur: 'Mini-pompe submersible (Relais IN1)',
    brocheActionneur: 'GPIO26',
    regle:
      'Lorsque l’humidité du sol descend sous le seuil bas prédéfini et que le niveau d’eau est suffisant, la pompe arrose jusqu’au seuil cible.',
  },
  {
    numero: '02',
    titre: 'Ombrage automatique',
    zone: 'Bac botanique',
    capteur: 'Photorésistance (LDR + 10 kΩ)',
    brocheCapteur: 'GPIO35',
    actionneur: 'Servomoteur SG90 (voile d’ombrage)',
    brocheActionneur: 'GPIO18',
    regle:
      'Lorsque l’ensoleillement mesuré dépasse le seuil fort, le servomoteur déploie le voile d’ombrage au-dessus des plantes et le replie quand la lumière baisse.',
  },
  {
    numero: '03',
    titre: 'Brumisation de l’enclos',
    zone: 'Enclos d’escargots',
    capteur: 'Capteur numérique DHT22 (hygrométrie)',
    brocheCapteur: 'GPIO4',
    actionneur: 'Mini-pompe pulvérisatrice (Relais IN2)',
    brocheActionneur: 'GPIO27',
    regle:
      'Quand l’humidité de l’air devient trop basse, la seconde pompe diffuse une fine brume par cycles courts pour maintenir le confort sans noyer l’enclos.',
  },
  {
    numero: '04',
    titre: 'Ventilation automatique',
    zone: 'Enclos d’escargots',
    capteur: 'Capteur numérique DHT22 (température)',
    brocheCapteur: 'GPIO4',
    actionneur: 'Mini-ventilateur 5 V (Relais IN3)',
    brocheActionneur: 'GPIO25',
    regle:
      'Si la température interne de l’enclos dépasse le seuil haut, le ventilateur évacue la chaleur et renouvelle l’air avec une hystérésis de sécurité.',
  },
  {
    numero: '05',
    titre: 'Distribution de nourriture',
    zone: 'Enclos d’escargots',
    capteur: 'Horloge interne ESP32 (cycle programmé)',
    brocheCapteur: 'Cycle ESP32',
    actionneur: 'Servomoteur SG90 (trappe doseuse)',
    brocheActionneur: 'GPIO19',
    regle:
      'Selon un cycle quotidien programmé, le servomoteur ouvre la trappe du réservoir pour libérer une dose définie de nourriture dans la mangeoire.',
  },
];

/** Grandeurs physiques mesurées et broches associées (Cahier des charges + diagram.json) */
export const GRANDEURS_PHYSIQUES: GrandeurPhysique[] = [
  {
    grandeur: 'Humidité du sol',
    zone: 'Substrat du jardin botanique',
    capteur: 'Capteur capacitif',
    brocheEsp32: 'GPIO34 (ADC1)',
    alimentation: '3,3 V',
    objectif: 'Évaluer le besoin réel en eau des plantes avant de déclencher l’arrosage.',
  },
  {
    grandeur: 'Température de l’air',
    zone: 'Intérieur de l’enclos d’escargots',
    capteur: 'DHT22',
    brocheEsp32: 'GPIO4',
    alimentation: '3,3 V',
    objectif: 'Détecter toute surchauffe dans l’enclos afin d’activer la ventilation.',
  },
  {
    grandeur: 'Humidité de l’air',
    zone: 'Intérieur de l’enclos d’escargots',
    capteur: 'DHT22',
    brocheEsp32: 'GPIO4',
    alimentation: '3,3 V',
    objectif: 'Maintenir le taux d’hygrométrie indispensable à l’activité des escargots.',
  },
  {
    grandeur: 'Luminosité',
    zone: 'Zone supérieure exposée',
    capteur: 'LDR + résistance 10 kΩ',
    brocheEsp32: 'GPIO35 (ADC1)',
    alimentation: '3,3 V',
    objectif: 'Mesurer l’ensoleillement pour déployer ou replier le voile d’ombrage.',
  },
  {
    grandeur: 'Niveau d’eau (sécurité)',
    zone: 'Réservoir d’alimentation hydrique',
    capteur: 'Capteur à flotteur',
    brocheEsp32: 'GPIO32 (INPUT_PULLUP)',
    alimentation: 'GND',
    objectif: 'Bloquer les deux pompes si le réservoir est vide pour éviter la marche à sec.',
  },
];

/** Liste officielle des 10 étudiants du Groupe 8 */
export const MEMBRES_GROUPE_8: MembreEquipe[] = [
  { numero: 1, matricule: '14743324', nom: 'SAVY', prenoms: 'Roy Essor Nounangnon', filiere: 'GL' },
  { numero: 2, matricule: '1331011434827', nom: 'OGOUNGBE', prenoms: 'Rochel', filiere: 'SIRI' },
  { numero: 3, matricule: '1330791266027', nom: 'ABATTI', prenoms: 'Eucher', filiere: 'GL' },
  { numero: 4, matricule: '14740624', nom: 'CAKPO', prenoms: 'Sedami Frégis', filiere: 'GL' },
  { numero: 5, matricule: '13409120', nom: 'ADJINDA', prenoms: 'Algis', filiere: 'IA' },
  { numero: 6, matricule: '15914121', nom: 'TONOU', prenoms: 'Espoir Henrich', filiere: 'GL' },
  { numero: 7, matricule: '—', nom: 'ALOHOUTADE', prenoms: 'Gbètoho Paul', filiere: 'SIRI' },
  { numero: 8, matricule: '—', nom: 'LOGBO', prenoms: 'Maurel', filiere: 'SIRI' },
  { numero: 9, matricule: '13364820', nom: 'DAKE', prenoms: 'Facie', filiere: 'GL' },
  { numero: 10, matricule: '16346221', nom: 'GANHOUEDJI', prenoms: 'Marie-Judith A.', filiere: 'SI' },
];

/** Les 6 étapes de réalisation du prototype physique (Section 7 du Cahier des charges) */
export const ETAPES_PROJET: EtapeProjet[] = [
  {
    etape: 'Étape 1',
    phase: 'Cadrage et approvisionnement',
    activites:
      'Finalisation du schéma de câblage global, consultation des fournisseurs locaux, grille tarifaire et acquisition des composants.',
  },
  {
    etape: 'Étape 2',
    phase: 'Acquisition et étalonnage des capteurs',
    activites:
      'Montage sur breadboard et test individuel de chaque capteur (sol sec/humide, DHT22, LDR, flotteur). Calibration des seuils.',
  },
  {
    etape: 'Étape 3',
    phase: 'Tests unitaires des cinq actionneurs',
    activites:
      'Pilotage séparé des deux mini-pompes via le module relais, du mini-ventilateur et des deux servomoteurs sur alimentation 5 V.',
  },
  {
    etape: 'Étape 4',
    phase: 'Construction de la maquette physique',
    activites:
      'Aménagement du bac botanique et de l’enclos ventilé, pose du réservoir, du voile d’ombrage, du distributeur et isolement du boîtier.',
  },
  {
    etape: 'Étape 5',
    phase: 'Intégration logicielle et automatisation',
    activites:
      'Programme complet sur l’ESP32 reliant mesures et actions automatiques, avec temporisations anti-débordement et anti-oscillation.',
  },
  {
    etape: 'Étape 6',
    phase: 'Tests complets, finitions et démonstration',
    activites:
      'Simulation des scénarios environnementaux, interface de suivi optionnelle et préparation de la soutenance devant le jury.',
  },
];

export interface LigneBrochage {
  id: string;
  categorie: 'capteur' | 'relais' | 'servo';
  composant: string;
  identifiantWokwi: string;
  brocheEsp32: string;
  alimentation: string;
  couleurSignal: string;
  remarque: string;
}

/** Tableau de brochage fidèle à diagram.json et aux notes du prototype */
export const LIGNES_BROCHAGE: LigneBrochage[] = [
  {
    id: 'sol',
    categorie: 'capteur',
    composant: 'Humidité du sol (capacitif)',
    identifiantWokwi: 'sol:SIG',
    brocheEsp32: 'GPIO34 (ADC1)',
    alimentation: '3,3 V',
    couleurSignal: 'Orange',
    remarque: 'Entrée analogique seule ; étalonner les valeurs à sec et dans l’eau.',
  },
  {
    id: 'dht',
    categorie: 'capteur',
    composant: 'DHT22 (température et humidité air)',
    identifiantWokwi: 'dht:SDA',
    brocheEsp32: 'GPIO4',
    alimentation: '3,3 V',
    couleurSignal: 'Orange',
    remarque: 'Prévoir une résistance de rappel 10 kΩ si le module nu n’en intègre pas.',
  },
  {
    id: 'ldr',
    categorie: 'capteur',
    composant: 'LDR + résistance 10 kΩ',
    identifiantWokwi: 'ldr:AO',
    brocheEsp32: 'GPIO35 (ADC1)',
    alimentation: '3,3 V',
    couleurSignal: 'Violet',
    remarque: 'Pont diviseur : 3,3 V — LDR — point milieu vers GPIO35 — 10 kΩ — GND.',
  },
  {
    id: 'niv',
    categorie: 'capteur',
    composant: 'Capteur de niveau à flotteur',
    identifiantWokwi: 'niv:2',
    brocheEsp32: 'GPIO32',
    alimentation: 'GND (INPUT_PULLUP)',
    couleurSignal: 'Vert',
    remarque: 'Contact fermé vers GND ; bloque les deux pompes en cas de réservoir vide.',
  },
  {
    id: 'r1',
    categorie: 'relais',
    composant: 'Relais IN1 · Pompe d’irrigation',
    identifiantWokwi: 'r1:IN',
    brocheEsp32: 'GPIO26',
    alimentation: '5 V externe (COM/NO)',
    couleurSignal: 'Bleu',
    remarque: 'Commande logique ESP32 sur IN1 ; puissance pompe 5 V sur bornes COM et NO.',
  },
  {
    id: 'r2',
    categorie: 'relais',
    composant: 'Relais IN2 · Pompe de brumisation',
    identifiantWokwi: 'r2:IN',
    brocheEsp32: 'GPIO27',
    alimentation: '5 V externe (COM/NO)',
    couleurSignal: 'Bleu',
    remarque: 'Cycles courts pour humidifier l’enclos d’escargots sans le noyer.',
  },
  {
    id: 'r3',
    categorie: 'relais',
    composant: 'Relais IN3 · Mini-ventilateur 5 V',
    identifiantWokwi: 'r3:IN',
    brocheEsp32: 'GPIO25',
    alimentation: '5 V externe (COM/NO)',
    couleurSignal: 'Bleu',
    remarque: 'Déclenchement avec hystérésis de température pour éviter les battements.',
  },
  {
    id: 's1',
    categorie: 'servo',
    composant: 'Servomoteur ombrage (SG90)',
    identifiantWokwi: 's1:PWM',
    brocheEsp32: 'GPIO18',
    alimentation: '5 V externe',
    couleurSignal: 'Jaune',
    remarque: 'Signal PWM 3,3 V accepté ; alimenter le servo sur le 5 V / 3 A externe.',
  },
  {
    id: 's2',
    categorie: 'servo',
    composant: 'Servomoteur nourriture (SG90)',
    identifiantWokwi: 's2:PWM',
    brocheEsp32: 'GPIO19',
    alimentation: '5 V externe',
    couleurSignal: 'Jaune',
    remarque: 'Un cycle d’ouverture/fermeture programmé par jour sur la trappe doseuse.',
  },
];

/** Consignes de sécurité et bonnes pratiques matérielles pour la soutenance */
export const CONSIGNES_SECURITE_ELECTRIQUE: string[] = [
  'Relier toutes les masses (GND) ensemble : alimentation 5 V / 3 A, ESP32, module relais et servomoteurs.',
  'Sur la maquette réelle, ne pas alimenter les pompes ni les servomoteurs via la broche 5 V de l’ESP32 : les brancher sur l’alimentation externe 5 V / 3 A.',
  'Ajouter un condensateur de 470 µF entre 5 V et GND près des servomoteurs pour absorber les pics de courant, et une diode 1N4007 en roue libre aux bornes de chaque pompe et du ventilateur.',
  'Maintenir le module relais et l’ESP32 à l’intérieur du boîtier de protection, à l’écart des projections d’eau.',
];

