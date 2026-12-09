import {
  PRESETS_SIMULATION,
  SEUILS_SKETCH,
  decrireActionneurs,
  type EtatsAutomates,
  type MesuresSimulees,
} from '../data/simulationLogic';

interface PageTableauBordProps {
  mesures: MesuresSimulees;
  automates: EtatsAutomates;
  onChangerMesures: (
    maj: MesuresSimulees | ((precedent: MesuresSimulees) => MesuresSimulees),
  ) => void;
  onOuvrirMaquette3D: () => void;
}

/**
 * Tableau de bord interactif synchronisé avec la Maquette 3D.
 * Tous les seuils et l'hystérésis proviennent exactement de `sketch.ino`.
 */
export function PageTableauBord({
  mesures,
  automates,
  onChangerMesures,
  onOuvrirMaquette3D,
}: PageTableauBordProps) {
  const etatsActionneurs = decrireActionneurs(mesures, automates);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="max-w-3xl">
          <p className="text-sm font-medium text-[#4d5d53]">
            Simulation alignée sur sketch.ino · Synchronisée avec la Maquette 3D
          </p>
          <h1 className="mt-1 text-2xl font-bold text-[#16211a] sm:text-4xl">
            Tableau de bord (valeurs simulées)
          </h1>
        </div>
        <button
          type="button"
          onClick={onOuvrirMaquette3D}
          className="min-h-11 self-start whitespace-nowrap rounded-lg bg-[#1f6e43] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#175534] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f6e43] sm:self-auto"
        >
          Voir l’effet sur la Maquette 3D
        </button>
      </div>

      {/* Avertissement explicite indiquant que les données sont simulées */}
      <div
        role="note"
        className="mt-5 rounded-xl border border-[#e0c89c] bg-[#fdf8ed] px-5 py-4 text-sm text-[#4f3a12]"
      >
        <p className="font-semibold">
          Données simulées localement (non connectées à un ESP32 réel)
        </p>
        <p className="mt-1 leading-relaxed">
          Les curseurs utilisent les mêmes valeurs brutes ADC (0–4095) et les mêmes
          zones d’hystérésis que votre programme <span className="font-mono text-xs">sketch.ino</span>.
          Toute modification ici anime directement les actionneurs et le niveau d’eau
          dans la Maquette 3D.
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
            onClick={() => onChangerMesures(preset.mesures)}
            className="min-h-11 whitespace-nowrap rounded-lg border border-[#cfd6cc] bg-white px-4 py-2 text-sm font-semibold text-[#16211a] transition-colors hover:bg-[#eef4f0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f6e43]"
          >
            {preset.libelle}
          </button>
        ))}
      </div>

      {/* Grille principale : Capteurs simulés à gauche, Actionneurs calculés à droite */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Colonne gauche : curseurs des capteurs simulés (plages exactes sketch.ino) */}
        <section className="rounded-xl border border-[#e2e6e0] bg-white p-6 lg:col-span-6">
          <h2 className="text-lg font-bold text-[#16211a]">
            Entrées capteurs simulées
          </h2>
          <p className="mt-1 text-xs text-[#4d5d53]">
            Plages et seuils exacts définis dans <span className="font-mono">sketch.ino</span>.
          </p>

          <div className="mt-6 space-y-5">
            {/* Humidité du sol (ADC 0..4095, sec = valeur haute) */}
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <label htmlFor="sim-sol" className="text-sm font-semibold text-[#16211a]">
                  Sol capacitif GPIO34 (sec = valeur haute)
                </label>
                <span className="font-mono text-sm font-semibold tabular-nums text-[#1f6e43]">
                  {mesures.sol} / 4095
                </span>
              </div>
              <input
                id="sim-sol"
                type="range"
                min={0}
                max={4095}
                step={25}
                value={mesures.sol}
                onChange={(e) =>
                  onChangerMesures((m) => ({ ...m, sol: Number(e.target.value) }))
                }
                className="mt-2 h-2 w-full cursor-pointer accent-[#1f6e43]"
              />
              <p className="mt-1 text-xs text-[#4d5d53]">
                Déclenche au-dessus de SOL_SEC ({SEUILS_SKETCH.SOL_SEC}) · Coupe sous
                SOL_HUMIDE ({SEUILS_SKETCH.SOL_HUMIDE})
              </p>
            </div>

            {/* Luminosité LDR (ADC 0..4095) */}
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <label htmlFor="sim-ldr" className="text-sm font-semibold text-[#16211a]">
                  Luminosité LDR GPIO35 (ADC 12 bits)
                </label>
                <span className="font-mono text-sm font-semibold tabular-nums text-[#1f6e43]">
                  {mesures.lux} / 4095
                </span>
              </div>
              <input
                id="sim-ldr"
                type="range"
                min={0}
                max={4095}
                step={25}
                value={mesures.lux}
                onChange={(e) =>
                  onChangerMesures((m) => ({ ...m, lux: Number(e.target.value) }))
                }
                className="mt-2 h-2 w-full cursor-pointer accent-[#1f6e43]"
              />
              <p className="mt-1 text-xs text-[#4d5d53]">
                Déploie au-dessus de LUX_FORT ({SEUILS_SKETCH.LUX_FORT}) · Replie sous
                LUX_FAIBLE ({SEUILS_SKETCH.LUX_FAIBLE})
              </p>
            </div>

            {/* Humidité de l'air DHT22 */}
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
                step={1}
                value={mesures.humiditeAir}
                onChange={(e) =>
                  onChangerMesures((m) => ({ ...m, humiditeAir: Number(e.target.value) }))
                }
                className="mt-2 h-2 w-full cursor-pointer accent-[#1f6e43]"
              />
              <p className="mt-1 text-xs text-[#4d5d53]">
                Déclenche sous HUM_BASSE ({SEUILS_SKETCH.HUM_BASSE} %) · Coupe au-dessus de
                HUM_HAUTE ({SEUILS_SKETCH.HUM_HAUTE} %)
              </p>
            </div>

            {/* Température de l'air DHT22 */}
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <label htmlFor="sim-temp" className="text-sm font-semibold text-[#16211a]">
                  Température enclos DHT22 (GPIO4)
                </label>
                <span className="font-mono text-sm font-semibold tabular-nums text-[#1f6e43]">
                  {mesures.temperatureAir.toFixed(1)} °C
                </span>
              </div>
              <input
                id="sim-temp"
                type="range"
                min={18}
                max={42}
                step={0.5}
                value={mesures.temperatureAir}
                onChange={(e) =>
                  onChangerMesures((m) => ({
                    ...m,
                    temperatureAir: Number(e.target.value),
                  }))
                }
                className="mt-2 h-2 w-full cursor-pointer accent-[#1f6e43]"
              />
              <p className="mt-1 text-xs text-[#4d5d53]">
                Démarre au-dessus de TEMP_HAUTE ({SEUILS_SKETCH.TEMP_HAUTE} °C) · Coupe sous
                TEMP_BASSE ({SEUILS_SKETCH.TEMP_BASSE} °C)
              </p>
            </div>

            {/* Interrupteurs : Flotteur & Cycle de nourrissage */}
            <div className="grid gap-3 border-t border-[#ecefe9] pt-5 sm:grid-cols-2">
              <button
                type="button"
                aria-pressed={mesures.eauOK}
                onClick={() =>
                  onChangerMesures((m) => ({ ...m, eauOK: !m.eauOK }))
                }
                className={`min-h-11 rounded-lg border px-4 py-2.5 text-left text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f6e43] ${
                  mesures.eauOK
                    ? 'border-[#1f6e43] bg-[#eef4f0] text-[#16211a]'
                    : 'border-[#b4531f] bg-[#fdf3ee] text-[#7a3511]'
                }`}
              >
                <span className="block text-xs font-normal text-[#4d5d53]">
                  PIN_NIVEAU (GPIO32 · INPUT_PULLUP)
                </span>
                {mesures.eauOK ? 'LOW : Eau présente (OK)' : 'HIGH : Réservoir vide'}
              </button>

              <button
                type="button"
                aria-pressed={mesures.nourritureActive}
                onClick={() =>
                  onChangerMesures((m) => ({
                    ...m,
                    nourritureActive: !m.nourritureActive,
                  }))
                }
                className={`min-h-11 rounded-lg border px-4 py-2.5 text-left text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f6e43] ${
                  mesures.nourritureActive
                    ? 'border-[#1f6e43] bg-[#1f6e43] text-white'
                    : 'border-[#cfd6cc] bg-[#f7f8f6] text-[#16211a]'
                }`}
              >
                <span
                  className={`block text-xs font-normal ${
                    mesures.nourritureActive ? 'text-white/85' : 'text-[#4d5d53]'
                  }`}
                >
                  FOOD_PERIODE ({SEUILS_SKETCH.FOOD_PERIODE_DEMO_S} s démo)
                </span>
                {mesures.nourritureActive
                  ? 'Cycle nourriture : Actif'
                  : 'Cycle nourriture : En attente'}
              </button>
            </div>
          </div>
        </section>

        {/* Colonne droite : état simulé des 5 actionneurs avec hystérésis */}
        <section className="rounded-xl border border-[#e2e6e0] bg-white p-6 lg:col-span-6">
          <h2 className="text-lg font-bold text-[#16211a]">
            État calculé des 5 actionneurs (hystérésis incluse)
          </h2>
          <p className="mt-1 text-xs text-[#4d5d53]">
            Reproduit exactement <span className="font-mono">gererIrrigation</span>,{' '}
            <span className="font-mono">gererOmbrage</span>,{' '}
            <span className="font-mono">gererBrume</span>,{' '}
            <span className="font-mono">gererVentilation</span> et{' '}
            <span className="font-mono">gererNourriture</span>.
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
                <p className="mt-1 font-mono text-[11px] text-[#4d5d53]">
                  {act.regleSketch}
                </p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
