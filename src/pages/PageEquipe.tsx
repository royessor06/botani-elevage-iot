import { useEffect, useState } from 'react';
import {
  ETAPES_PROJET,
  MEMBRES_GROUPE_8,
} from '../data/projetData';

type StatutEtape = 'a_faire' | 'en_cours' | 'terminee';

const CLE_STOCKAGE_AVANCEMENT = 'botanielevage_avancement_etapes_v1';

const STATUTS_PAR_DEFAUT: StatutEtape[] = [
  'en_cours',
  'a_faire',
  'a_faire',
  'a_faire',
  'a_faire',
  'a_faire',
];

const LIBELLES_STATUT: Record<StatutEtape, string> = {
  a_faire: 'À faire',
  en_cours: 'En cours',
  terminee: 'Terminée',
};

const FILIERES = ['Toutes', 'GL', 'SIRI', 'IA', 'SI'] as const;

/**
 * Page « Équipe et avancement » :
 * - Liste officielle des 10 étudiants du Groupe 8 (issue du Cahier des charges)
 * - Suivi des 6 étapes de réalisation du prototype physique
 */
export function PageEquipe() {
  const [filiereActive, setFiliereActive] = useState<(typeof FILIERES)[number]>('Toutes');
  const [statuts, setStatuts] = useState<StatutEtape[]>(() => {
    try {
      const sauvegarde = window.localStorage.getItem(CLE_STOCKAGE_AVANCEMENT);
      if (sauvegarde) {
        const parsed = JSON.parse(sauvegarde);
        if (Array.isArray(parsed) && parsed.length === ETAPES_PROJET.length) {
          return parsed as StatutEtape[];
        }
      }
    } catch {
      // Ignore les erreurs de stockage navigateur
    }
    return STATUTS_PAR_DEFAUT;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(CLE_STOCKAGE_AVANCEMENT, JSON.stringify(statuts));
    } catch {
      // Ignore les erreurs de stockage navigateur
    }
  }, [statuts]);

  const changerStatutEtape = (index: number, nouveauStatut: StatutEtape) => {
    setStatuts((precedent) =>
      precedent.map((etat, i) => (i === index ? nouveauStatut : etat)),
    );
  };

  const reinitialiserStatuts = () => {
    setStatuts(STATUTS_PAR_DEFAUT);
  };

  const membresFiltres =
    filiereActive === 'Toutes'
      ? MEMBRES_GROUPE_8
      : MEMBRES_GROUPE_8.filter((m) => m.filiere === filiereActive);

  const nbTerminees = statuts.filter((s) => s === 'terminee').length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="max-w-3xl">
        <p className="text-sm font-medium text-[#4d5d53]">
          Cahier des charges · Groupe 8 · 10 étudiants
        </p>
        <h1 className="mt-1 text-2xl font-bold text-[#16211a] sm:text-4xl">
          Équipe et avancement du projet
        </h1>
        <p className="mt-2 text-base text-[#35443b]">
          Composition officielle du Groupe 8 et suivi des six phases de construction du
          prototype physique BotaniÉlevage IoT.
        </p>
      </div>

      {/* Section 1 : Les 10 membres du Groupe 8 */}
      <section className="mt-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-xl font-bold text-[#16211a] sm:text-2xl">
              Composition du Groupe 8 ({membresFiltres.length} membre
              {membresFiltres.length > 1 ? 's' : ''})
            </h2>
            <p className="mt-1 text-sm text-[#4d5d53]">
              Liste conforme au Cahier des charges officiel.
            </p>
          </div>

          <div
            className="flex flex-wrap gap-1.5"
            role="group"
            aria-label="Filtrer par filière"
          >
            {FILIERES.map((filiere) => {
              const estActif = filiereActive === filiere;
              return (
                <button
                  key={filiere}
                  type="button"
                  onClick={() => setFiliereActive(filiere)}
                  className={`min-h-10 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f6e43] sm:text-sm ${
                    estActif
                      ? 'border-[#1f6e43] bg-[#1f6e43] text-white'
                      : 'border-[#cfd6cc] bg-white text-[#16211a] hover:bg-[#eef4f0]'
                  }`}
                >
                  {filiere}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 overflow-x-auto rounded-xl border border-[#e2e6e0] bg-white">
          <table className="w-full min-w-[560px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#e2e6e0] bg-[#f7f8f6] text-xs font-semibold text-[#4d5d53]">
                <th className="px-4 py-3">N°</th>
                <th className="px-4 py-3">Matricule</th>
                <th className="px-4 py-3">Nom</th>
                <th className="px-4 py-3">Prénom(s)</th>
                <th className="px-4 py-3">Filière</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ecefe9]">
              {membresFiltres.map((membre) => (
                <tr key={`${membre.numero}-${membre.nom}`}>
                  <td className="px-4 py-3 font-mono text-xs tabular-nums text-[#4d5d53]">
                    {membre.numero}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs tabular-nums text-[#35443b]">
                    {membre.matricule}
                  </td>
                  <td className="px-4 py-3 font-semibold text-[#16211a]">
                    {membre.nom}
                  </td>
                  <td className="px-4 py-3 text-[#35443b]">{membre.prenoms}</td>
                  <td className="px-4 py-3 font-medium text-[#1f6e43]">
                    {membre.filiere}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 2 : Les 6 étapes de réalisation du prototype physique */}
      <section className="mt-12">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-xl font-bold text-[#16211a] sm:text-2xl">
              Étapes de réalisation du prototype physique
            </h2>
            <p className="mt-1 text-sm text-[#4d5d53]">
              <span className="font-mono tabular-nums">{nbTerminees}</span> sur{' '}
              <span className="font-mono tabular-nums">{ETAPES_PROJET.length}</span>{' '}
              étapes marquées comme terminées (mémorisé sur cet appareil pour votre
              suivi).
            </p>
          </div>
          <button
            type="button"
            onClick={reinitialiserStatuts}
            className="min-h-10 self-start whitespace-nowrap text-xs font-semibold text-[#4d5d53] underline-offset-4 hover:text-[#16211a] hover:underline sm:self-auto"
          >
            Réinitialiser le suivi
          </button>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {ETAPES_PROJET.map((etape, index) => {
            const statutActuel = statuts[index] ?? 'a_faire';
            return (
              <article
                key={etape.etape}
                className="flex flex-col justify-between rounded-xl border border-[#e2e6e0] bg-white p-6"
              >
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-xs font-semibold text-[#1f6e43]">
                      {etape.etape}
                    </p>
                    <span
                      className={`text-xs font-semibold ${
                        statutActuel === 'terminee'
                          ? 'text-[#1f6e43]'
                          : statutActuel === 'en_cours'
                            ? 'text-[#b4531f]'
                            : 'text-[#4d5d53]'
                      }`}
                    >
                      {LIBELLES_STATUT[statutActuel]}
                    </span>
                  </div>
                  <h3 className="mt-1 text-lg font-semibold text-[#16211a]">
                    {etape.phase}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#35443b]">
                    {etape.activites}
                  </p>
                </div>

                <div
                  className="mt-5 flex flex-wrap gap-1.5 border-t border-[#ecefe9] pt-4"
                  role="group"
                  aria-label={`Statut de ${etape.etape}`}
                >
                  {(['a_faire', 'en_cours', 'terminee'] as StatutEtape[]).map((s) => {
                    const estChoisi = statutActuel === s;
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => changerStatutEtape(index, s)}
                        className={`min-h-9 whitespace-nowrap rounded-md border px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f6e43] ${
                          estChoisi
                            ? 'border-[#16211a] bg-[#16211a] text-white'
                            : 'border-[#d6dcd3] bg-[#f7f8f6] text-[#35443b] hover:bg-[#e9eee7]'
                        }`}
                      >
                        {LIBELLES_STATUT[s]}
                      </button>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
