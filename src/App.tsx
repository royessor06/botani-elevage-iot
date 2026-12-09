import { useState } from 'react';
import { BarreNavigation } from './components/BarreNavigation';
import { PageAccueil } from './pages/PageAccueil';
import { PageMaquette3D } from './pages/PageMaquette3D';
import { PageCablage } from './pages/PageCablage';
import { PageTableauBord } from './pages/PageTableauBord';
import { PageEquipe } from './pages/PageEquipe';
import type { PageActive } from './data/projetData';
import {
  AUTOMATES_INITIAUX,
  MESURES_INITIALES,
  calculerAutomatesAvecHysteresis,
  type EtatsAutomates,
  type MesuresSimulees,
} from './data/simulationLogic';

/**
 * Composant racine de l'application BotaniÉlevage IoT.
 * Partage l'état simulé entre le Tableau de bord et la Maquette 3D
 * en appliquant exactement les seuils et l'hystérésis de `sketch.ino`.
 */
export default function App() {
  const [pageActive, setPageActive] = useState<PageActive>('accueil');
  const [mesures, setMesures] = useState<MesuresSimulees>(MESURES_INITIALES);
  const [automates, setAutomates] = useState<EtatsAutomates>(AUTOMATES_INITIAUX);

  const mettreAJourMesures = (
    maj: MesuresSimulees | ((precedent: MesuresSimulees) => MesuresSimulees),
  ) => {
    setMesures((precedentes) => {
      const suivantes = typeof maj === 'function' ? maj(precedentes) : maj;
      setAutomates((etatPrecedent) =>
        calculerAutomatesAvecHysteresis(suivantes, etatPrecedent),
      );
      return suivantes;
    });
  };

  const basculerActionneurDepuis3D = (
    cle: 'irr' | 'shade' | 'mist' | 'fan' | 'food',
  ) => {
    mettreAJourMesures((precedentes) => {
      if (cle === 'irr') {
        return { ...precedentes, sol: automates.irrigOn ? 1700 : 3250 };
      }
      if (cle === 'shade') {
        return { ...precedentes, lux: automates.ombreDeploye ? 1600 : 3450 };
      }
      if (cle === 'mist') {
        return { ...precedentes, humiditeAir: automates.brumeOn ? 84 : 52 };
      }
      if (cle === 'fan') {
        return { ...precedentes, temperatureAir: automates.ventilOn ? 26.0 : 34.5 };
      }
      return { ...precedentes, nourritureActive: !precedentes.nourritureActive };
    });
  };

  const reinitialiserSimulation = () => {
    setMesures(MESURES_INITIALES);
    setAutomates(AUTOMATES_INITIAUX);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#f7f8f6] text-[#16211a]">
      <BarreNavigation pageActive={pageActive} onChangerPage={setPageActive} />

      <main className="flex-1">
        {pageActive === 'accueil' && <PageAccueil onChangerPage={setPageActive} />}
        {pageActive === 'maquette' && (
          <PageMaquette3D
            mesures={mesures}
            automates={automates}
            onBasculerActionneur={basculerActionneurDepuis3D}
            onBasculerEau={() =>
              mettreAJourMesures((m) => ({ ...m, eauOK: !m.eauOK }))
            }
            onToutArreter={reinitialiserSimulation}
            onOuvrirTableauBord={() => setPageActive('tableau')}
          />
        )}
        {pageActive === 'cablage' && <PageCablage />}
        {pageActive === 'tableau' && (
          <PageTableauBord
            mesures={mesures}
            automates={automates}
            onChangerMesures={mettreAJourMesures}
            onOuvrirMaquette3D={() => setPageActive('maquette')}
          />
        )}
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
