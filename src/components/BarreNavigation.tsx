import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { PageActive } from '../data/projetData';

interface BarreNavigationProps {
  pageActive: PageActive;
  onChangerPage: (page: PageActive) => void;
}

const LIENS_NAVIGATION: { id: PageActive; libelle: string }[] = [
  { id: 'accueil', libelle: 'Accueil' },
  { id: 'maquette', libelle: 'Maquette 3D' },
  { id: 'cablage', libelle: 'Câblage' },
  { id: 'tableau', libelle: 'Tableau de bord' },
  { id: 'equipe', libelle: 'Équipe' },
];

/**
 * Barre de navigation supérieure à 3 zones (titre, liens de pages, action principale).
 * Compatible ordinateur et téléphone avec cibles tactiles d'au moins 44 px.
 */
export function BarreNavigation({ pageActive, onChangerPage }: BarreNavigationProps) {
  const [menuOuvert, setMenuOuvert] = useState(false);

  const selectionnerPage = (page: PageActive) => {
    onChangerPage(page);
    setMenuOuvert(false);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#e2e6e0] bg-[#f7f8f6]">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3 sm:px-6">
        {/* Zone 1 : Nom du projet sur une ligne */}
        <button
          type="button"
          onClick={() => selectionnerPage('accueil')}
          className="min-h-11 shrink-0 whitespace-nowrap text-left font-serif text-xl font-bold tracking-tight text-[#16211a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f6e43]"
        >
          BotaniÉlevage IoT
        </button>

        {/* Zone 2 : Liens de navigation sur ordinateur */}
        <nav
          aria-label="Navigation principale"
          className="hidden items-center gap-6 md:flex"
        >
          {LIENS_NAVIGATION.map((lien) => {
            const estActif = pageActive === lien.id;
            return (
              <button
                key={lien.id}
                type="button"
                onClick={() => selectionnerPage(lien.id)}
                aria-current={estActif ? 'page' : undefined}
                className={`min-h-11 shrink-0 whitespace-nowrap border-b-2 px-1 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f6e43] ${
                  estActif
                    ? 'border-[#1f6e43] text-[#16211a]'
                    : 'border-transparent text-[#4d5d53] hover:text-[#16211a]'
                }`}
              >
                {lien.libelle}
              </button>
            );
          })}
        </nav>

        {/* Zone 3 : Action principale sur ordinateur + bouton menu sur mobile */}
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={() => selectionnerPage('maquette')}
            className="hidden min-h-11 shrink-0 whitespace-nowrap rounded-lg bg-[#1f6e43] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#175534] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f6e43] sm:inline-flex sm:items-center"
          >
            Explorer la 3D
          </button>

          <button
            type="button"
            onClick={() => setMenuOuvert((prev) => !prev)}
            aria-expanded={menuOuvert}
            aria-label={menuOuvert ? 'Fermer le menu' : 'Ouvrir le menu'}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-[#d6dcd3] bg-white text-[#16211a] md:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f6e43]"
          >
            {menuOuvert ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Menu déroulant sur téléphone */}
      {menuOuvert && (
        <nav
          aria-label="Menu mobile"
          className="border-t border-[#e2e6e0] bg-white px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {LIENS_NAVIGATION.map((lien) => {
              const estActif = pageActive === lien.id;
              return (
                <button
                  key={lien.id}
                  type="button"
                  onClick={() => selectionnerPage(lien.id)}
                  aria-current={estActif ? 'page' : undefined}
                  className={`min-h-11 w-full rounded-lg px-3 py-2.5 text-left text-base font-medium transition-colors ${
                    estActif
                      ? 'bg-[#eef4f0] text-[#1f6e43]'
                      : 'text-[#16211a] hover:bg-[#f7f8f6]'
                  }`}
                >
                  {lien.libelle}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
