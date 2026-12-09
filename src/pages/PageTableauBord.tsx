import { useState } from 'react';

interface MesuresSimulees {
  humiditeSol: number;
  temperatureAir: number;
  humiditeAir: number;
  luminosite: number;
  niveauEauOk: boolean;
  cycleNourriture: boolean;
}

interface EtatActionneur {
  nom: string;
  broche: string;
  actif: boolean;
  bloqueSecurite?: boolean;
  statutTexte: string;
  justification: string;
}

const SEUILS_SIMULATION = {
  solBas: 35,
  lumiereForte: 75,
  airHumiditeBasse: 70,
  temperatureHaute: 30,
};

const PRESETS_SIMULATION: { id: string; libelle: string; valeurs: MesuresSimulees }[] = [
  {
    id: 'normal',
    libelle: 'Conditions normales',
    valeurs: {
      humiditeSol: 58,
      temperatureAir: 25,
      humiditeAir: 78,
      luminosite: 45,
      niveauEauOk: true,
      cycleNourriture: false,
    },
  },
  {
    id: 'soleil',
    libelle: 'Sol sec et fort soleil',
    valeurs: {
      humiditeSol: 22,
      temperatureAir: 28,
      humiditeAir: 74,
      luminosite: 88,
      niveauEauOk: true,
      cycleNourriture: false,
    },
  },
  {
    id: 'canicule',
    libelle: 'Enclos chaud et sec',
    valeurs: {
      humiditeSol: 50,
      temperatureAir: 34,
      humiditeAir: 52,
      luminosite: 68,
      niveauEauOk: true,
      cycleNourriture: false,
    },
  },
  {
    id: 'eau-basse',
    libelle: 'Réservoir vide (sécurité)',
    valeurs: {
      humiditeSol: 18,
      temperatureAir: 33,
      humiditeAir: 48,
      luminosite: 82,
      niveauEauOk: false,
      cycleNourriture: false,
    },
  },
];

/**
 * Calcule l'état logique des 5 actionneurs à partir des valeurs simulées.
 * Reproduit fidèlement les règles de décision prévues pour l'ESP32.
 */
function calculerEtatsActionneurs(mesures: MesuresSimulees): EtatActionneur[] {
  const besoinIrrigation = mesures.humiditeSol < SEUILS_SIMULATION.solBas;
  const irrigationActive = besoinIrrigation && mesures.niveauEauOk;

  const ombrageActif = mesures.luminosite > SEUILS_SIMULATION.lumiereForte;

  const besoinBrumisation = mesures.humiditeAir < SEUILS_SIMULATION.airHumiditeBasse;
  const brumisationActive = besoinBrumisation && mesures.niveauEauOk;

  const ventilationActive = mesures.temperatureAir > SEUILS_SIMULATION.temperatureHaute;

  return [
    {
      nom: 'Pompe d’irrigation (Relais IN1)',
      broche: 'GPIO26',
      actif: irrigationActive,
      bloqueSecurite: besoinIrrigation && !mesures.niveauEauOk,
      statutTexte: irrigationActive
        ? 'Active'
        : besoinIrrigation && !mesures.niveauEauOk
          ? 'Bloquée (eau basse)'
          : 'Arrêt',
      justification:
        besoinIrrigation && !mesures.niveauEauOk
          ? `Sol sous ${SEUILS_SIMULATION.solBas} %, mais flotteur GPIO32 en niveau bas : pompe protégée.`
          : irrigationActive
            ? `Humidité du sol (${mesures.humiditeSol} %) inférieure au seuil de ${SEUILS_SIMULATION.solBas} %.`
            : `Humidité du sol suffisante (${mesures.humiditeSol} % ≥ ${SEUILS_SIMULATION.solBas} %).`,
    },
    {
      nom: 'Servo ombrage (SG90)',
      broche: 'GPIO18',
      actif: ombrageActif,
      statutTexte: ombrageActif ? 'Voile déployé' : 'Voile replié',
      justification: ombrageActif
        ? `Luminosité (${mesures.luminosite} %) supérieure au seuil de ${SEUILS_SIMULATION.lumiereForte} %.`
        : `Ensoleillement modéré (${mesures.luminosite} % ≤ ${SEUILS_SIMULATION.lumiereForte} %).`,
    },
    {
      nom: 'Pompe de brumisation (Relais IN2)',
      broche: 'GPIO27',
      actif: brumisationActive,
      bloqueSecurite: besoinBrumisation && !mesures.niveauEauOk,
      statutTexte: brumisationActive
        ? 'Active (cycles courts)'
        : besoinBrumisation && !mesures.niveauEauOk
          ? 'Bloquée (eau basse)'
          : 'Arrêt',
      justification:
        besoinBrumisation && !mesures.niveauEauOk
          ? `Air sous ${SEUILS_SIMULATION.airHumiditeBasse} %, mais flotteur GPIO32 en niveau bas : pompe protégée.`
          : brumisationActive
            ? `Humidité de l’air (${mesures.humiditeAir} %) inférieure au seuil de ${SEUILS_SIMULATION.airHumiditeBasse} %.`
            : `Hygrométrie de l’enclos correcte (${mesures.humiditeAir} % ≥ ${SEUILS_SIMULATION.airHumiditeBasse} %).`,
    },
    {
      nom: 'Mini-ventilateur 5 V (Relais IN3)',
      broche: 'GPIO25',
      actif: ventilationActive,
      statutTexte: ventilationActive ? 'Actif' : 'Arrêt',
      justification: ventilationActive
        ? `Température enclos (${mesures.temperatureAir} °C) supérieure au seuil de ${SEUILS_SIMULATION.temperatureHaute} °C.`
        : `Température maîtrisée (${mesures.temperatureAir} °C ≤ ${SEUILS_SIMULATION.temperatureHaute} °C).`,
    },
    {
      nom: 'Servo nourriture (SG90)',
      broche: 'GPIO19',
      actif: mesures.cycleNourriture,
      statutTexte: mesures.cycleNourriture ? 'Trappe ouverte' : 'Trappe fermée',
      justification: mesures.cycleNourriture
        ? 'Cycle quotidien simulé déclenché : libération d’une dose dans la mangeoire.'
        : 'En attente du prochain cycle journalier programmé.',
    },
  ];
}

/**
 * Tableau de bord interactif utilisant uniquement des valeurs simulées localement.
 * Permet de démontrer devant le jury la logique de déclenchement de l'ESP32.
 */
export function PageTableauBord() {
  const [mesures, setMesures] = useState<MesuresSimulees>(PRESETS_SIMULATION[0].valeurs);
  const etatsActionneurs = calculerEtatsActionneurs(mesures);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="max-w-3xl">
        <p className="text-sm font-medium text-[#4d5d53]">
          Simulation logique locale · Sans connexion ESP32
        </p>
        <h1 className="mt-1 text-2xl font-bold text-[#16211a] sm:text-4xl">
          Tableau de bord (valeurs simulées)
        </h1>
      </div>

      {/* Avertissement explicite indiquant que les données sont simulées */}
      <div
        role="note"
        className="mt-5 rounded-xl border border-[#e0c89c] bg-[#fdf8ed] px-5 py-4 text-sm text-[#4f3a12]"
      >
        <p className="font-semibold">
          Données simulées à des fins de démonstration pédagogique
        </p>
        <p className="mt-1 leading-relaxed">
          Les valeurs ci-dessous ne proviennent pas d’un ESP32 connecté en direct.
          Déplacez les curseurs ou choisissez un scénario pour observer comment le
          programme réagit et protège les pompes lorsque le réservoir est vide.
        </p>
      </div>

      {/* Boutons de scénarios rapides */}
      <div
        className="mt-6 flex flex-wrap gap-2"
        role="group"
        aria-label="Scénarios de simulation préconfigurés"
      >
        {PRESETS_SIMULATION.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => setMesures(preset.valeurs)}
            className="min-h-11 whitespace-nowrap rounded-lg border border-[#cfd6cc] bg-white px-4 py-2 text-sm font-semibold text-[#16211a] transition-colors hover:bg-[#eef4f0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f6e43]"
          >
            {preset.libelle}
          </button>
        ))}
      </div>

      {/* Grille principale : Capteurs simulés à gauche, Actionneurs calculés à droite */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Colonne gauche : curseurs des capteurs simulés */}
        <section className="rounded-xl border border-[#e2e6e0] bg-white p-6 lg:col-span-6">
          <h2 className="text-lg font-bold text-[#16211a]">
            Entrées capteurs simulées
          </h2>
          <p className="mt-1 text-xs text-[#4d5d53]">
            Seuils d’exemple utilisés ici (étalonnables sur le prototype réel).
          </p>

          <div className="mt-6 space-y-5">
            {/* Humidité du sol */}
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <label htmlFor="sim-sol" className="text-sm font-semibold text-[#16211a]">
                  Humidité du sol (GPIO34)
                </label>
                <span className="font-mono text-sm font-semibold tabular-nums text-[#1f6e43]">
                  {mesures.humiditeSol} %
                </span>
              </div>
              <input
                id="sim-sol"
                type="range"
                min={0}
                max={100}
                value={mesures.humiditeSol}
                onChange={(e) =>
                  setMesures((m) => ({ ...m, humiditeSol: Number(e.target.value) }))
                }
                className="mt-2 h-2 w-full cursor-pointer accent-[#1f6e43]"
              />
              <p className="mt-1 text-xs text-[#4d5d53]">
                Déclenche l’arrosage sous {SEUILS_SIMULATION.solBas} %
              </p>
            </div>

            {/* Luminosité */}
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <label htmlFor="sim-ldr" className="text-sm font-semibold text-[#16211a]">
                  Luminosité LDR (GPIO35)
                </label>
                <span className="font-mono text-sm font-semibold tabular-nums text-[#1f6e43]">
                  {mesures.luminosite} %
                </span>
              </div>
              <input
                id="sim-ldr"
                type="range"
                min={0}
                max={100}
                value={mesures.luminosite}
                onChange={(e) =>
                  setMesures((m) => ({ ...m, luminosite: Number(e.target.value) }))
                }
                className="mt-2 h-2 w-full cursor-pointer accent-[#1f6e43]"
              />
              <p className="mt-1 text-xs text-[#4d5d53]">
                Déploie le voile d’ombrage au-dessus de {SEUILS_SIMULATION.lumiereForte} %
              </p>
            </div>

            {/* Humidité de l'air */}
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <label htmlFor="sim-air" className="text-sm font-semibold text-[#16211a]">
                  Humidité de l’air DHT22 (GPIO4)
                </label>
                <span className="font-mono text-sm font-semibold tabular-nums text-[#1f6e43]">
                  {mesures.humiditeAir} %
                </span>
              </div>
              <input
                id="sim-air"
                type="range"
                min={20}
                max={100}
                value={mesures.humiditeAir}
                onChange={(e) =>
                  setMesures((m) => ({ ...m, humiditeAir: Number(e.target.value) }))
                }
                className="mt-2 h-2 w-full cursor-pointer accent-[#1f6e43]"
              />
              <p className="mt-1 text-xs text-[#4d5d53]">
                Déclenche la brumisation sous {SEUILS_SIMULATION.airHumiditeBasse} %
              </p>
            </div>

            {/* Température de l'air */}
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <label htmlFor="sim-temp" className="text-sm font-semibold text-[#16211a]">
                  Température enclos DHT22 (GPIO4)
                </label>
                <span className="font-mono text-sm font-semibold tabular-nums text-[#1f6e43]">
                  {mesures.temperatureAir} °C
                </span>
              </div>
              <input
                id="sim-temp"
                type="range"
                min={15}
                max={45}
                value={mesures.temperatureAir}
                onChange={(e) =>
                  setMesures((m) => ({ ...m, temperatureAir: Number(e.target.value) }))
                }
                className="mt-2 h-2 w-full cursor-pointer accent-[#1f6e43]"
              />
              <p className="mt-1 text-xs text-[#4d5d53]">
                Active la ventilation au-dessus de {SEUILS_SIMULATION.temperatureHaute} °C
              </p>
            </div>

            {/* Interrupteurs : Flotteur & Cycle de nourrissage */}
            <div className="grid gap-3 border-t border-[#ecefe9] pt-5 sm:grid-cols-2">
              <button
                type="button"
                aria-pressed={mesures.niveauEauOk}
                onClick={() =>
                  setMesures((m) => ({ ...m, niveauEauOk: !m.niveauEauOk }))
                }
                className={`min-h-11 rounded-lg border px-4 py-2.5 text-left text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f6e43] ${
                  mesures.niveauEauOk
                    ? 'border-[#1f6e43] bg-[#eef4f0] text-[#16211a]'
                    : 'border-[#b4531f] bg-[#fdf3ee] text-[#7a3511]'
                }`}
              >
                <span className="block text-xs font-normal text-[#4d5d53]">
                  Flotteur (GPIO32)
                </span>
                {mesures.niveauEauOk ? 'Réservoir : Niveau OK' : 'Réservoir : Niveau BAS'}
              </button>

              <button
                type="button"
                aria-pressed={mesures.cycleNourriture}
                onClick={() =>
                  setMesures((m) => ({ ...m, cycleNourriture: !m.cycleNourriture }))
                }
                className={`min-h-11 rounded-lg border px-4 py-2.5 text-left text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f6e43] ${
                  mesures.cycleNourriture
                    ? 'border-[#1f6e43] bg-[#1f6e43] text-white'
                    : 'border-[#cfd6cc] bg-[#f7f8f6] text-[#16211a]'
                }`}
              >
                <span
                  className={`block text-xs font-normal ${
                    mesures.cycleNourriture ? 'text-white/85' : 'text-[#4d5d53]'
                  }`}
                >
                  Cycle programmé
                </span>
                {mesures.cycleNourriture ? 'Nourrissage : En cours' : 'Nourrissage : En attente'}
              </button>
            </div>
          </div>
        </section>

        {/* Colonne droite : état simulé des 5 actionneurs */}
        <section className="rounded-xl border border-[#e2e6e0] bg-white p-6 lg:col-span-6">
          <h2 className="text-lg font-bold text-[#16211a]">
            État calculé des 5 actionneurs (simulé)
          </h2>
          <p className="mt-1 text-xs text-[#4d5d53]">
            Mise à jour instantanée selon les règles de décision de l’ESP32.
          </p>

          <div className="mt-5 divide-y divide-[#ecefe9]">
            {etatsActionneurs.map((act) => (
              <article key={act.broche} className="py-4 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h3 className="font-sans text-sm font-semibold text-[#16211a]">
                      {act.nom}
                    </h3>
                    <p className="font-mono text-xs text-[#4d5d53]">{act.broche}</p>
                  </div>

                  <span
                    className={`text-sm font-semibold ${
                      act.actif
                        ? 'text-[#1f6e43]'
                        : act.bloqueSecurite
                          ? 'text-[#b4531f]'
                          : 'text-[#4d5d53]'
                    }`}
                  >
                    {act.statutTexte}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#35443b]">
                  {act.justification}
                </p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
