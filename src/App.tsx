import { useState } from 'react';
import { BarreNavigation } from './components/BarreNavigation';
import { PageAccueil } from './pages/PageAccueil';
import { PageMaquette3D } from './pages/PageMaquette3D';
import { PageCablage } from './pages/PageCablage';
import { PageTableauBord } from './pages/PageTableauBord';
import { PageEquipe } from './pages/PageEquipe';
import type { PageActive } from './data/projetData';

/**
 * Composant racine de l'application BotaniÉlevage IoT.
 * Gère la navigation entre les 5 pages du site.
 */
export default function App() {
  const [pageActive, setPageActive] = useState<PageActive>('accueil');

  return (
    <div className="flex min-h-screen flex-col bg-[#f7f8f6] text-[#16211a]">
      <BarreNavigation pageActive={pageActive} onChangerPage={setPageActive} />

      <main className="flex-1">
        {pageActive === 'accueil' && <PageAccueil onChangerPage={setPageActive} />}
        {pageActive === 'maquette' && <PageMaquette3D />}
        {pageActive === 'cablage' && <PageCablage />}
        {pageActive === 'tableau' && <PageTableauBord />}
        {pageActive === 'equipe' && <PageEquipe />}
      </main>

      <footer className="border-t border-[#e2e6e0] bg-white">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-2 px-4 py-5 text-xs text-[#4d5d53] sm:flex-row sm:items-center sm:px-6">
          <p>BotaniÉlevage IoT · Projet académique ESP32 · Groupe 8</p>
          <p>Prototype physique prioritaire · Site de présentation léger</p>
        </div>
      </footer>
    </div>
  );
}
