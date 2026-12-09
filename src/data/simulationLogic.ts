/**
 * Seuils, temporisations et logique d'hystérésis alignés à 100 % sur `sketch.ino`.
 * Ce module partagé permet au Tableau de bord et à la Maquette 3D d'utiliser exactement
 * les mêmes règles de décision que l'ESP32.
 */

export const SEUILS_SKETCH = {
  // Humidité du sol capacitif (ADC 12 bits : 0..4095, sec = valeur haute)
  SOL_SEC: 2800,
  SOL_HUMIDE: 2000,
  IRRIG_MAX_S: 15,
  IRRIG_PAUSE_S: 30,

  // Photorésistance LDR (ADC 12 bits : 0..4095)
  LUX_FORT: 3000,
  LUX_FAIBLE: 2200,

  // Hygrométrie de l'air DHT22 (%)
  HUM_BASSE: 60.0,
  HUM_HAUTE: 80.0,
  BRUME_ON_S: 3,
  BRUME_PAUSE_S: 15,

  // Température de l'enclos DHT22 (°C)
  TEMP_HAUTE: 32.0,
  TEMP_BASSE: 29.0,

  // Distributeur de nourriture
  FOOD_PERIODE_DEMO_S: 30,
  FOOD_OUVERT_S: 1.5,
} as const;

export interface MesuresSimulees {
  sol: number; // 0..4095 (capteur capacitif : valeur haute = sol sec)
  lux: number; // 0..4095
  humiditeAir: number; // %
  temperatureAir: number; // °C
  eauOK: boolean; // PIN_NIVEAU (LOW = eau présente)
  nourritureActive: boolean;
}

export interface EtatsAutomates {
  irrigOn: boolean;
  ombreDeploye: boolean;
  brumeOn: boolean;
  ventilOn: boolean;
  nourritureOn: boolean;
}

export interface EtatActionneurDetail {
  cle: 'irr' | 'shade' | 'mist' | 'fan' | 'food';
  nom: string;
  broche: string;
  actif: boolean;
  bloqueSecurite: boolean;
  dansHysteresis: boolean;
  statutTexte: string;
  regleSketch: string;
  justification: string;
}

export interface FicheComposant3D {
  id: string;
  nom: string;
  zone: string;
  broche: string;
  alimentation: string;
  role: string;
  detailSketch: string;
}

export const MESURES_INITIALES: MesuresSimulees = {
  sol: 1700,
  lux: 1600,
  humiditeAir: 75,
  temperatureAir: 26.0,
  eauOK: true,
  nourritureActive: false,
};

export const AUTOMATES_INITIAUX: EtatsAutomates = {
  irrigOn: false,
  ombreDeploye: false,
  brumeOn: false,
  ventilOn: false,
  nourritureOn: false,
};

export const PRESETS_SIMULATION: {
  id: string;
  libelle: string;
  mesures: MesuresSimulees;
}[] = [
  {
    id: 'equilibre',
    libelle: 'Équilibre normal',
    mesures: {
      sol: 1700,
      lux: 1600,
      humiditeAir: 75,
      temperatureAir: 26.0,
      eauOK: true,
      nourritureActive: false,
    },
  },
  {
    id: 'secheresse-soleil',
    libelle: 'Sol sec & fort soleil',
    mesures: {
      sol: 3250,
      lux: 3450,
      humiditeAir: 72,
      temperatureAir: 28.5,
      eauOK: true,
      nourritureActive: false,
    },
  },
  {
    id: 'enclos-chaud-sec',
    libelle: 'Enclos chaud & air sec',
    mesures: {
      sol: 1850,
      lux: 2400,
      humiditeAir: 52,
      temperatureAir: 34.5,
      eauOK: true,
      nourritureActive: false,
    },
  },
  {
    id: 'reservoir-vide',
    libelle: 'Réservoir vide (sécurité)',
    mesures: {
      sol: 3400,
      lux: 3300,
      humiditeAir: 48,
      temperatureAir: 33.5,
      eauOK: false,
      nourritureActive: false,
    },
  },
];

/**
 * Applique exactement les 5 fonctions de `sketch.ino` avec mémorisation de l'état
 * précédent (hystérésis anti-oscillation).
 */
export function calculerAutomatesAvecHysteresis(
  mesures: MesuresSimulees,
  precedent: EtatsAutomates,
): EtatsAutomates {
  // 1. gererIrrigation(sol)
  let irrigOn = precedent.irrigOn;
  if (!mesures.eauOK) {
    irrigOn = false;
  } else if (!precedent.irrigOn && mesures.sol > SEUILS_SKETCH.SOL_SEC) {
    irrigOn = true;
  } else if (precedent.irrigOn && mesures.sol < SEUILS_SKETCH.SOL_HUMIDE) {
    irrigOn = false;
  }

  // 2. gererOmbrage(lux)
  let ombreDeploye = precedent.ombreDeploye;
  if (!precedent.ombreDeploye && mesures.lux > SEUILS_SKETCH.LUX_FORT) {
    ombreDeploye = true;
  } else if (precedent.ombreDeploye && mesures.lux < SEUILS_SKETCH.LUX_FAIBLE) {
    ombreDeploye = false;
  }

  // 3. gererBrume(hum)
  let brumeOn = precedent.brumeOn;
  if (!mesures.eauOK) {
    brumeOn = false;
  } else if (!precedent.brumeOn && mesures.humiditeAir < SEUILS_SKETCH.HUM_BASSE) {
    brumeOn = true;
  } else if (precedent.brumeOn && mesures.humiditeAir > SEUILS_SKETCH.HUM_HAUTE) {
    brumeOn = false;
  }

  // 4. gererVentilation(temp)
  let ventilOn = precedent.ventilOn;
  if (!precedent.ventilOn && mesures.temperatureAir > SEUILS_SKETCH.TEMP_HAUTE) {
    ventilOn = true;
  } else if (precedent.ventilOn && mesures.temperatureAir < SEUILS_SKETCH.TEMP_BASSE) {
    ventilOn = false;
  }

  // 5. gererNourriture()
  const nourritureOn = mesures.nourritureActive;

  return {
    irrigOn,
    ombreDeploye,
    brumeOn,
    ventilOn,
    nourritureOn,
  };
}

/**
 * Génère les explications détaillées pour l'affichage pédagogique dans le Tableau de bord.
 */
export function decrireActionneurs(
  mesures: MesuresSimulees,
  etats: EtatsAutomates,
): EtatActionneurDetail[] {
  const solEntreSeuils =
    mesures.sol >= SEUILS_SKETCH.SOL_HUMIDE && mesures.sol <= SEUILS_SKETCH.SOL_SEC;
  const luxEntreSeuils =
    mesures.lux >= SEUILS_SKETCH.LUX_FAIBLE && mesures.lux <= SEUILS_SKETCH.LUX_FORT;
  const humEntreSeuils =
    mesures.humiditeAir >= SEUILS_SKETCH.HUM_BASSE &&
    mesures.humiditeAir <= SEUILS_SKETCH.HUM_HAUTE;
  const tempEntreSeuils =
    mesures.temperatureAir >= SEUILS_SKETCH.TEMP_BASSE &&
    mesures.temperatureAir <= SEUILS_SKETCH.TEMP_HAUTE;

  const besoinIrrigBloque = !mesures.eauOK && mesures.sol > SEUILS_SKETCH.SOL_SEC;
  const besoinBrumeBloque = !mesures.eauOK && mesures.humiditeAir < SEUILS_SKETCH.HUM_BASSE;

  return [
    {
      cle: 'irr',
      nom: 'Pompe d’irrigation (Relais IN1)',
      broche: 'GPIO26 · PIN_R_IRRIG',
      actif: etats.irrigOn,
      bloqueSecurite: besoinIrrigBloque,
      dansHysteresis: mesures.eauOK && solEntreSeuils,
      statutTexte: etats.irrigOn
        ? 'Active'
        : besoinIrrigBloque
          ? 'Bloquée (eau basse)'
          : 'Arrêt',
      regleSketch: `ON si sol > ${SEUILS_SKETCH.SOL_SEC} · OFF si sol < ${SEUILS_SKETCH.SOL_HUMIDE} · Max ${SEUILS_SKETCH.IRRIG_MAX_S} s / Pause ${SEUILS_SKETCH.IRRIG_PAUSE_S} s`,
      justification: besoinIrrigBloque
        ? `Sol sec (${mesures.sol} > ${SEUILS_SKETCH.SOL_SEC}), mais flotteur GPIO32 = réservoir vide : pompe coupée par sécurité.`
        : etats.irrigOn
          ? solEntreSeuils
            ? `Maintien en cours (hystérésis) jusqu’à passer sous SOL_HUMIDE (${SEUILS_SKETCH.SOL_HUMIDE}).`
            : `Sol sec (${mesures.sol} > ${SEUILS_SKETCH.SOL_SEC}) et niveau d’eau OK : arrosage actif.`
          : solEntreSeuils
            ? `Zone d’hystérésis (${SEUILS_SKETCH.SOL_HUMIDE}–${SEUILS_SKETCH.SOL_SEC}) : reste à l’arrêt tant que SOL_SEC n’est pas dépassé.`
            : `Substrat humide (${mesures.sol} ≤ ${SEUILS_SKETCH.SOL_HUMIDE}) : aucun arrosage nécessaire.`,
    },
    {
      cle: 'shade',
      nom: 'Servo ombrage (SG90)',
      broche: 'GPIO18 · PIN_SERVO_OMBRE',
      actif: etats.ombreDeploye,
      bloqueSecurite: false,
      dansHysteresis: luxEntreSeuils,
      statutTexte: etats.ombreDeploye ? 'Déployé (90°)' : 'Replié (0°)',
      regleSketch: `Déploie si lux > ${SEUILS_SKETCH.LUX_FORT} · Replie si lux < ${SEUILS_SKETCH.LUX_FAIBLE}`,
      justification: etats.ombreDeploye
        ? luxEntreSeuils
          ? `Voile maintenu déployé (hystérésis) tant que la luminosité reste ≥ ${SEUILS_SKETCH.LUX_FAIBLE}.`
          : `Forte luminosité (${mesures.lux} > ${SEUILS_SKETCH.LUX_FORT}) : servomoteur à 90°.`
        : luxEntreSeuils
          ? `Zone d’hystérésis (${SEUILS_SKETCH.LUX_FAIBLE}–${SEUILS_SKETCH.LUX_FORT}) : reste replié sans battement.`
          : `Luminosité modérée (${mesures.lux} ≤ ${SEUILS_SKETCH.LUX_FAIBLE}) : servomoteur à 0°.`,
    },
    {
      cle: 'mist',
      nom: 'Pompe de brumisation (Relais IN2)',
      broche: 'GPIO27 · PIN_R_BRUME',
      actif: etats.brumeOn,
      bloqueSecurite: besoinBrumeBloque,
      dansHysteresis: mesures.eauOK && humEntreSeuils,
      statutTexte: etats.brumeOn
        ? 'Active (cycles 3 s)'
        : besoinBrumeBloque
          ? 'Bloquée (eau basse)'
          : 'Arrêt',
      regleSketch: `ON si H < ${SEUILS_SKETCH.HUM_BASSE} % · OFF si H > ${SEUILS_SKETCH.HUM_HAUTE} % · Cycle ${SEUILS_SKETCH.BRUME_ON_S} s / Pause ${SEUILS_SKETCH.BRUME_PAUSE_S} s`,
      justification: besoinBrumeBloque
        ? `Air trop sec (${mesures.humiditeAir} % < ${SEUILS_SKETCH.HUM_BASSE} %), mais flotteur GPIO32 = réservoir vide : pompe bloquée.`
        : etats.brumeOn
          ? humEntreSeuils
            ? `Brumisation maintenue (hystérésis) jusqu’à HUM_HAUTE (${SEUILS_SKETCH.HUM_HAUTE} %).`
            : `Air sec (${mesures.humiditeAir} % < ${SEUILS_SKETCH.HUM_BASSE} %) et eau OK : diffusion par cycles de ${SEUILS_SKETCH.BRUME_ON_S} s.`
          : humEntreSeuils
            ? `Zone d’hystérésis (${SEUILS_SKETCH.HUM_BASSE}–${SEUILS_SKETCH.HUM_HAUTE} %) : reste à l’arrêt.`
            : `Hygrométrie confortable (${mesures.humiditeAir} % ≥ ${SEUILS_SKETCH.HUM_HAUTE} %).`,
    },
    {
      cle: 'fan',
      nom: 'Mini-ventilateur 5 V (Relais IN3)',
      broche: 'GPIO25 · PIN_R_VENTIL',
      actif: etats.ventilOn,
      bloqueSecurite: false,
      dansHysteresis: tempEntreSeuils,
      statutTexte: etats.ventilOn ? 'Actif' : 'Arrêt',
      regleSketch: `ON si T > ${SEUILS_SKETCH.TEMP_HAUTE} °C · OFF si T < ${SEUILS_SKETCH.TEMP_BASSE} °C`,
      justification: etats.ventilOn
        ? tempEntreSeuils
          ? `Ventilation maintenue (hystérésis) jusqu’à redescendre sous ${SEUILS_SKETCH.TEMP_BASSE} °C.`
          : `Température élevée (${mesures.temperatureAir.toFixed(1)} °C > ${SEUILS_SKETCH.TEMP_HAUTE} °C) : extraction d’air active.`
        : tempEntreSeuils
          ? `Zone d’hystérésis (${SEUILS_SKETCH.TEMP_BASSE}–${SEUILS_SKETCH.TEMP_HAUTE} °C) : reste arrêté pour éviter les démarrages répétés.`
          : `Température normale (${mesures.temperatureAir.toFixed(1)} °C ≤ ${SEUILS_SKETCH.TEMP_BASSE} °C).`,
    },
    {
      cle: 'food',
      nom: 'Servo nourriture (SG90)',
      broche: 'GPIO19 · PIN_SERVO_FOOD',
      actif: etats.nourritureOn,
      bloqueSecurite: false,
      dansHysteresis: false,
      statutTexte: etats.nourritureOn ? 'Trappe ouverte (90°)' : 'Trappe fermée (0°)',
      regleSketch: `Ouverture ${SEUILS_SKETCH.FOOD_OUVERT_S} s toutes les ${SEUILS_SKETCH.FOOD_PERIODE_DEMO_S} s en démo (24 h en réel)`,
      justification: etats.nourritureOn
        ? `Cycle déclenché : servomoteur à 90° pendant ${SEUILS_SKETCH.FOOD_OUVERT_S} s pour libérer une dose.`
        : 'Trappe fermée à 0°, en attente du prochain cycle programmé.',
    },
  ];
}

/**
 * Fiches techniques affichées lorsqu'on clique sur un composant de la maquette 3D.
 */
export const FICHES_COMPOSANTS: Record<string, FicheComposant3D> = {
  esp32: {
    id: 'esp32',
    nom: 'Carte ESP32 DevKit V1',
    zone: 'Boîtier électronique (avant)',
    broche: 'Cerveau du système',
    alimentation: '5 V (VIN / USB) · Logique 3,3 V',
    role: 'Lit les 4 capteurs toutes les 2 s et pilote les 3 relais + 2 servomoteurs selon les seuils de sketch.ino.',
    detailSketch: 'Boucle non bloquante basée sur millis() avec hystérésis et temporisations.',
  },
  relais: {
    id: 'relais',
    nom: 'Module relais 4 canaux 5 V',
    zone: 'Boîtier électronique (avant)',
    broche: 'IN1: GPIO26 · IN2: GPIO27 · IN3: GPIO25',
    alimentation: '5 V externe (VCC / GND)',
    role: 'Isole et commande les charges de puissance 5 V (pompe irrigation, pompe brumisation, ventilateur).',
    detailSketch: 'RELAIS_ACTIF_BAS configuré dans sketch.ino selon le modèle réel.',
  },
  alim: {
    id: 'alim',
    nom: 'Alimentation externe 5 V / 3 A',
    zone: 'Boîtier électronique (avant)',
    broche: 'Rail +5 V et masse commune GND',
    alimentation: 'Secteur 5 V / 3 A',
    role: 'Fournit le courant nécessaire aux deux pompes, au ventilateur et aux servomoteurs sans surcharger l’ESP32.',
    detailSketch: 'Masse reliée à celle de l’ESP32 + condensateur 470 µF près des servos.',
  },
  sol: {
    id: 'sol',
    nom: 'Capteur d’humidité du sol capacitif',
    zone: 'Bac botanique (gauche)',
    broche: 'GPIO34 (PIN_SOL · ADC1)',
    alimentation: '3,3 V',
    role: 'Mesure l’humidité réelle du substrat des plantes. Sur capteur capacitif, une valeur haute signifie sol sec.',
    detailSketch: 'Moyenne de 8 lectures · SOL_SEC = 2800 · SOL_HUMIDE = 2000.',
  },
  ldr: {
    id: 'ldr',
    nom: 'Photorésistance LDR + 10 kΩ',
    zone: 'Portique d’ombrage (haut)',
    broche: 'GPIO35 (PIN_LDR · ADC1)',
    alimentation: '3,3 V (pont diviseur)',
    role: 'Mesure l’intensité lumineuse au-dessus du bac pour déclencher le déploiement ou le repli du voile d’ombrage.',
    detailSketch: 'LUX_FORT = 3000 (déploie) · LUX_FAIBLE = 2200 (replie).',
  },
  dht: {
    id: 'dht',
    nom: 'Capteur numérique DHT22',
    zone: 'Intérieur de l’enclos d’escargots',
    broche: 'GPIO4 (PIN_DHT)',
    alimentation: '3,3 V',
    role: 'Mesure la température (°C) et l’humidité de l’air (%) dans l’enclos pour piloter ventilation et brumisation.',
    detailSketch: 'Lu toutes les 2 s · HUM_BASSE = 60 % · TEMP_HAUTE = 32 °C.',
  },
  flotteur: {
    id: 'flotteur',
    nom: 'Capteur de niveau à flotteur',
    zone: 'Réservoir d’eau (arrière)',
    broche: 'GPIO32 (PIN_NIVEAU · INPUT_PULLUP)',
    alimentation: 'Contact fermé vers GND',
    role: 'Vérifie la présence d’eau dans la cuve et coupe immédiatement les deux pompes si le réservoir est vide.',
    detailSketch: 'LOW = eau présente (eauOK = true) · HIGH = réservoir vide.',
  },
  pompe_irrig: {
    id: 'pompe_irrig',
    nom: 'Mini-pompe d’irrigation 5 V',
    zone: 'Réservoir d’eau (gauche)',
    broche: 'Relais IN1 · GPIO26',
    alimentation: '5 V externe via COM/NO',
    role: 'Arrose le bac botanique uniquement lorsque le substrat est sec et que le niveau d’eau est suffisant.',
    detailSketch: 'Durée maximale 15 s (IRRIG_MAX) · Pause minimale 30 s (IRRIG_PAUSE).',
  },
  pompe_brume: {
    id: 'pompe_brume',
    nom: 'Mini-pompe de brumisation 5 V',
    zone: 'Réservoir d’eau (droite)',
    broche: 'Relais IN2 · GPIO27',
    alimentation: '5 V externe via COM/NO',
    role: 'Diffuse une fine brume dans l’enclos d’escargots par cycles courts afin d’éviter l’estivation sans noyer le sol.',
    detailSketch: 'Cycle court de 3 s (BRUME_ON) · Pause minimale 15 s (BRUME_PAUSE).',
  },
  ventilateur: {
    id: 'ventilateur',
    nom: 'Mini-ventilateur 5 V DC',
    zone: 'Flanc droit de l’enclos',
    broche: 'Relais IN3 · GPIO25',
    alimentation: '5 V externe via COM/NO',
    role: 'Évacue l’air chaud et renouvelle l’atmosphère interne lorsque la température de l’enclos devient excessive.',
    detailSketch: 'Hystérésis : ON > 32 °C (TEMP_HAUTE) · OFF < 29 °C (TEMP_BASSE).',
  },
  servo_ombre: {
    id: 'servo_ombre',
    nom: 'Servomoteur SG90 — Ombrage',
    zone: 'Portique du bac botanique',
    broche: 'GPIO18 (PIN_SERVO_OMBRE)',
    alimentation: '5 V externe · Signal PWM 3,3 V',
    role: 'Déploie le voile d’ombrage au-dessus des plantes sensibles lors des pics d’ensoleillement.',
    detailSketch: 'OMBRE_REPLIE = 0° · OMBRE_DEPLOYE = 90°.',
  },
  servo_food: {
    id: 'servo_food',
    nom: 'Servomoteur SG90 — Nourrissage',
    zone: 'Distributeur de l’enclos',
    broche: 'GPIO19 (PIN_SERVO_FOOD)',
    alimentation: '5 V externe · Signal PWM 3,3 V',
    role: 'Actionne la trappe du godet doseur pour déposer une ration de nourriture dans la mangeoire.',
    detailSketch: 'Ouverture à 90° pendant 1,5 s (FOOD_OUVERT) selon un cycle programmé.',
  },
  distributeur: {
    id: 'distributeur',
    nom: 'Trémie et mangeoire automatisée',
    zone: 'Enclos d’escargots (avant droit)',
    broche: 'Piloté par GPIO19',
    alimentation: 'Mécanique (trappe servo)',
    role: 'Stocke la nourriture sèche au-dessus de la mangeoire et libère une dose régulière sans oubli humain.',
    detailSketch: 'Cycle réglé à 30 s en démonstration (24 h en exploitation réelle).',
  },
  bac_botanique: {
    id: 'bac_botanique',
    nom: 'Bac botanique et végétaux',
    zone: 'Côté gauche de la maquette',
    broche: 'Surveillé par GPIO34 et GPIO35',
    alimentation: '—',
    role: 'Regroupe les espèces végétales sensibles protégées par l’irrigation ciblée et le voile d’ombrage automatique.',
    detailSketch: 'Substrat équipé du capteur capacitif et irrigué par la rampe supérieure.',
  },
  enclos_escargots: {
    id: 'enclos_escargots',
    nom: 'Enclos d’héliciculture',
    zone: 'Côté droit de la maquette',
    broche: 'Surveillé par GPIO4 (DHT22)',
    alimentation: '—',
    role: 'Maintient un microclimat frais et humide (brumisation, ventilation, nourrissage) pour éviter l’estivation des escargots.',
    detailSketch: 'Parois transparentes permettant l’observation du comportement et des capteurs.',
  },
  reservoir: {
    id: 'reservoir',
    nom: 'Réservoir d’alimentation hydrique',
    zone: 'Arrière de la maquette',
    broche: 'Surveillé par flotteur GPIO32',
    alimentation: '—',
    role: 'Alimente les deux mini-pompes immergées (irrigation et brumisation) avec détection de niveau bas.',
    detailSketch: 'Lorsque le niveau baisse sous le seuil, les deux pompes sont coupées.',
  },
};
