import {
  AUTOMATISATIONS,
  GRANDEURS_PHYSIQUES,
  PROBLEMES_RESOLUS,
  type PageActive,
} from '../data/projetData';

interface PageAccueilProps {
  onChangerPage: (page: PageActive) => void;
}

/**
 * Page d'accueil du site BotaniÉlevage IoT.
 * Présente le contexte, les problèmes résolus, la solution ESP32 et les 5 automatisations.
 */
export function PageAccueil({ onChangerPage }: PageAccueilProps) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      {/* Section de présentation principale */}
      <section className="grid gap-10 border-b border-[#e2e6e0] pb-12 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7">
          <p className="text-sm font-medium text-[#4d5d53]">
            Projet académique IoT · Groupe 8 · Prototype ESP32 DevKit V1
          </p>
          <h1 className="mt-3 text-balance text-3xl font-bold leading-tight tracking-tight text-[#16211a] sm:text-5xl">
            Un microclimat autonome pour le jardin botanique et l’élevage d’escargots
          </h1>
          <p className="mt-5 max-w-[65ch] text-base leading-relaxed text-[#35443b] sm:text-lg">
            BotaniÉlevage IoT associe un bac botanique et un enclos d’héliciculture autour
            d’une régulation physique directe. Des capteurs mesurent en continu l’état du
            sol, de l’air, de la lumière et du réservoir afin de déclencher automatiquement
            cinq actionneurs sans intervention humaine constante.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onChangerPage('maquette')}
              className="min-h-11 whitespace-nowrap rounded-lg bg-[#1f6e43] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#175534] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f6e43]"
            >
              Ouvrir la maquette 3D
            </button>
            <button
              type="button"
              onClick={() => onChangerPage('cablage')}
              className="min-h-11 whitespace-nowrap rounded-lg border border-[#cfd6cc] bg-white px-5 py-2.5 text-sm font-semibold text-[#16211a] transition-colors hover:bg-[#f0f3ee] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f6e43]"
            >
              Consulter le câblage ESP32
            </button>
          </div>
        </div>

        {/* Synthèse de la problématique centrale */}
        <aside className="rounded-xl border border-[#e2e6e0] bg-white p-6 sm:p-8 lg:col-span-5">
          <p className="text-sm font-semibold text-[#1f6e43]">Question centrale</p>
          <p className="mt-3 text-base leading-relaxed text-[#16211a]">
            Comment concevoir un système intelligent, autonome et économique capable de
            mesurer en continu les paramètres environnementaux d’un jardin botanique et d’un
            enclos d’escargots afin d’exécuter automatiquement les actions physiques
            nécessaires à leur équilibre ?
          </p>
          <dl className="mt-6 grid grid-cols-3 gap-4 border-t border-[#e2e6e0] pt-5">
            <div>
              <dt className="text-xs text-[#4d5d53]">Capteurs</dt>
              <dd className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#16211a]">
                4
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#4d5d53]">Actions</dt>
              <dd className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#16211a]">
                5
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#4d5d53]">Étudiants</dt>
              <dd className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#16211a]">
                10
              </dd>
            </div>
          </dl>
        </aside>
      </section>

      {/* Section 1 : Les difficultés de la gestion manuelle */}
      <section className="border-b border-[#e2e6e0] py-12">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold text-[#16211a] sm:text-3xl">
            Problèmes résolus sur le terrain
          </h2>
          <p className="mt-2 text-base text-[#4d5d53]">
            En climat tropical, les écarts rapides de température, d’hygrométrie et
            d’ensoleillement rendent le pilotage manuel imprécis.
          </p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {PROBLEMES_RESOLUS.map((item) => (
            <article
              key={item.numero}
              className="rounded-xl border border-[#e2e6e0] bg-white p-6"
            >
              <p className="text-xs font-medium text-[#4d5d53]">
                {item.numero} · {item.zone}
              </p>
              <h3 className="mt-2 text-lg font-semibold leading-snug text-[#16211a]">
                {item.titre}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#35443b]">
                {item.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Section 2 : Les 5 automatisations physiques */}
      <section className="border-b border-[#e2e6e0] py-12">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold text-[#16211a] sm:text-3xl">
              Les 5 automatisations du prototype
            </h2>
            <p className="mt-2 text-base text-[#4d5d53]">
              Le cœur du projet privilégie l’action physique locale et autonome pilotée
              par l’ESP32, avec blocage de sécurité sur niveau d’eau bas.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onChangerPage('tableau')}
            className="min-h-11 self-start whitespace-nowrap text-sm font-semibold text-[#1f6e43] underline-offset-4 hover:underline sm:self-auto"
          >
            Simuler les seuils dans le tableau de bord
          </button>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {AUTOMATISATIONS.map((auto) => (
            <article
              key={auto.numero}
              className="rounded-xl border border-[#e2e6e0] bg-white p-6"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-lg font-semibold text-[#16211a]">
                  {auto.numero}. {auto.titre}
                </h3>
                <span className="text-xs font-medium text-[#4d5d53]">{auto.zone}</span>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-[#35443b]">{auto.regle}</p>

              <dl className="mt-4 grid gap-2 border-t border-[#ecefe9] pt-4 text-xs sm:grid-cols-2">
                <div>
                  <dt className="text-[#4d5d53]">Capteur ({auto.brocheCapteur})</dt>
                  <dd className="mt-0.5 font-medium text-[#16211a]">{auto.capteur}</dd>
                </div>
                <div>
                  <dt className="text-[#4d5d53]">
                    Actionneur ({auto.brocheActionneur})
                  </dt>
                  <dd className="mt-0.5 font-medium text-[#16211a]">{auto.actionneur}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      </section>

      {/* Section 3 : Tableau récapitulatif des grandeurs mesurées */}
      <section className="pt-12">
        <h2 className="text-2xl font-bold text-[#16211a] sm:text-3xl">
          Grandeurs physiques mesurées
        </h2>
        <p className="mt-2 max-w-2xl text-base text-[#4d5d53]">
          Chaque capteur est raccordé conformément au schéma Wokwi du projet sur une
          alimentation logique de 3,3 V ou par contact vers la masse.
        </p>

        <div className="mt-6 overflow-x-auto rounded-xl border border-[#e2e6e0] bg-white">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#e2e6e0] bg-[#f7f8f6] text-xs font-semibold text-[#4d5d53]">
                <th className="px-4 py-3">Grandeur</th>
                <th className="px-4 py-3">Zone</th>
                <th className="px-4 py-3">Capteur</th>
                <th className="px-4 py-3">Broche ESP32</th>
                <th className="px-4 py-3">Objectif</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ecefe9]">
              {GRANDEURS_PHYSIQUES.map((ligne) => (
                <tr key={ligne.grandeur}>
                  <td className="px-4 py-3.5 font-semibold text-[#16211a]">
                    {ligne.grandeur}
                  </td>
                  <td className="px-4 py-3.5 text-[#35443b]">{ligne.zone}</td>
                  <td className="px-4 py-3.5 text-[#35443b]">{ligne.capteur}</td>
                  <td className="px-4 py-3.5 font-mono text-xs font-medium text-[#1f6e43]">
                    {ligne.brocheEsp32}
                  </td>
                  <td className="px-4 py-3.5 text-[#35443b]">{ligne.objectif}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
