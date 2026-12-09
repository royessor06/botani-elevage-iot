import { useState } from 'react';
import {
  CONSIGNES_SECURITE_ELECTRIQUE,
  LIGNES_BROCHAGE,
} from '../data/projetData';

type FiltreCablage = 'tout' | 'capteur' | 'relais' | 'servo';

const FILTRES_CABLAGE: { id: FiltreCablage; libelle: string }[] = [
  { id: 'tout', libelle: 'Tout afficher' },
  { id: 'capteur', libelle: 'Capteurs (3,3 V / GND)' },
  { id: 'relais', libelle: 'Relais & pompes (5 V)' },
  { id: 'servo', libelle: 'Servomoteurs (5 V)' },
];

/**
 * Page de câblage fidèle au fichier Wokwi `diagram.json`.
 * Affiche le schéma vectoriel interactif, le tableau de brochage et les règles de sécurité.
 */
export function PageCablage() {
  const [filtreActif, setFiltreActif] = useState<FiltreCablage>('tout');

  const opaciteGroupe = (groupe: Exclude<FiltreCablage, 'tout'>) =>
    filtreActif === 'tout' || filtreActif === groupe ? 1 : 0.18;

  const lignesFiltrees =
    filtreActif === 'tout'
      ? LIGNES_BROCHAGE
      : LIGNES_BROCHAGE.filter((ligne) => ligne.categorie === filtreActif);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="max-w-3xl">
        <p className="text-sm font-medium text-[#4d5d53]">
          Brochage exact issu de diagram.json · ESP32 DevKit V1
        </p>
        <h1 className="mt-1 text-2xl font-bold text-[#16211a] sm:text-4xl">
          Schéma de câblage et brochage
        </h1>
        <p className="mt-2 text-base text-[#35443b]">
          Chaque capteur et actionneur reprend les broches GPIO validées dans la
          simulation Wokwi, avec alimentation externe 5 V / 3 A séparée pour la
          puissance sur la maquette réelle.
        </p>
      </div>

      {/* Filtres pour isoler facilement chaque famille de câbles devant le jury */}
      <div
        className="mt-6 flex flex-wrap gap-2"
        role="group"
        aria-label="Filtrer les circuits du schéma"
      >
        {FILTRES_CABLAGE.map((filtre) => {
          const estActif = filtreActif === filtre.id;
          return (
            <button
              key={filtre.id}
              type="button"
              onClick={() => setFiltreActif(filtre.id)}
              className={`min-h-11 whitespace-nowrap rounded-lg border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f6e43] ${
                estActif
                  ? 'border-[#1f6e43] bg-[#1f6e43] text-white'
                  : 'border-[#cfd6cc] bg-white text-[#16211a] hover:bg-[#eef4f0]'
              }`}
            >
              {filtre.libelle}
            </button>
          );
        })}
      </div>

      {/* Schéma vectoriel SVG fidèle au câblage */}
      <section className="mt-6 rounded-xl border border-[#e2e6e0] bg-white p-4 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4">
          <h2 className="text-lg font-semibold text-[#16211a]">
            Schéma électrique de l’ESP32 DevKit V1
          </h2>
          <p className="text-xs text-[#4d5d53]">
            Rouge : alim. · Noir : GND · Orange/Violet/Vert : capteurs · Bleu : relais ·
            Jaune : servos
          </p>
        </div>

        <div className="overflow-x-auto">
          <svg
            viewBox="0 0 840 490"
            role="img"
            aria-label="Schéma de câblage complet de l’ESP32 DevKit V1 et des périphériques BotaniÉlevage IoT"
            className="h-auto w-full min-w-[680px] rounded-lg border border-[#ecefe9] bg-[#f7f8f6]"
          >
            {/* Carte centrale ESP32 DevKit V1 */}
            <rect
              x="310"
              y="90"
              width="160"
              height="360"
              rx="8"
              fill="#ffffff"
              stroke="#16211a"
              strokeWidth="2"
            />
            <text
              x="390"
              y="265"
              textAnchor="middle"
              fontSize="14"
              fontWeight="700"
              fill="#16211a"
            >
              ESP32 DevKit V1
            </text>
            <text x="390" y="284" textAnchor="middle" fontSize="11" fill="#4d5d53">
              Wi-Fi / Bluetooth
            </text>

            {/* Alimentation 5 V / 3 A (toujours visible comme référence commune) */}
            <rect
              x="535"
              y="36"
              width="150"
              height="52"
              rx="6"
              fill="#ffffff"
              stroke="#16211a"
              strokeWidth="1.5"
            />
            <text
              x="610"
              y="59"
              textAnchor="middle"
              fontSize="12"
              fontWeight="700"
              fill="#16211a"
            >
              Alim. 5 V / 3 A
            </text>
            <text x="610" y="75" textAnchor="middle" fontSize="10" fill="#4d5d53">
              Externe (charges 5 V)
            </text>

            {/* Rails communs 5V et GND à droite */}
            <polyline
              fill="none"
              stroke="#d32f2f"
              strokeWidth="2"
              points="535,54 516,54 516,405"
            />
            <text x="520" y="48" fontSize="10" fontWeight="700" fill="#d32f2f">
              5V
            </text>
            <polyline
              fill="none"
              stroke="#222629"
              strokeWidth="2"
              points="535,74 500,74 500,430"
            />
            <text x="472" y="70" fontSize="10" fontWeight="700" fill="#222629">
              GND
            </text>

            {/* Alimentation VIN et GND de l'ESP32 */}
            <line x1="470" y1="120" x2="516" y2="120" stroke="#d32f2f" strokeWidth="2" />
            <circle cx="516" cy="120" r="3.5" fill="#d32f2f" />
            <text x="462" y="124" textAnchor="end" fontSize="10" fill="#16211a">
              VIN
            </text>

            <line x1="470" y1="430" x2="500" y2="430" stroke="#222629" strokeWidth="2" />
            <circle cx="500" cy="430" r="3.5" fill="#222629" />
            <text x="462" y="434" textAnchor="end" fontSize="10" fill="#16211a">
              GND.2
            </text>

            {/* GROUPE CAPTEURS (côté gauche) */}
            <g style={{ opacity: opaciteGroupe('capteur'), transition: 'opacity 180ms ease' }}>
              {/* Rails 3V3 et GND.1 à gauche */}
              <polyline
                fill="none"
                stroke="#d32f2f"
                strokeWidth="2"
                points="310,112 195,112 195,305"
              />
              <text x="200" y="106" fontSize="10" fontWeight="700" fill="#d32f2f">
                3V3
              </text>
              <polyline
                fill="none"
                stroke="#222629"
                strokeWidth="2"
                points="310,430 170,430 170,164"
              />
              <text x="174" y="424" fontSize="10" fontWeight="700" fill="#222629">
                GND.1
              </text>

              {/* 1. DHT22 (GPIO4) */}
              <rect
                x="24"
                y="120"
                width="120"
                height="52"
                rx="6"
                fill="#ffffff"
                stroke="#16211a"
                strokeWidth="1.5"
              />
              <text x="84" y="143" textAnchor="middle" fontSize="12" fontWeight="700" fill="#16211a">
                DHT22
              </text>
              <text x="84" y="159" textAnchor="middle" fontSize="10" fill="#4d5d53">
                Air T° &amp; H%
              </text>
              <line x1="144" y1="130" x2="195" y2="130" stroke="#d32f2f" strokeWidth="2" />
              <circle cx="195" cy="130" r="3" fill="#d32f2f" />
              <polyline
                fill="none"
                stroke="#e65100"
                strokeWidth="2.2"
                points="144,146 250,146 250,146 310,146"
              />
              <line x1="144" y1="162" x2="170" y2="162" stroke="#222629" strokeWidth="2" />
              <circle cx="170" cy="162" r="3" fill="#222629" />
              <text x="318" y="150" fontSize="10" fontWeight="700" fill="#1f6e43">
                GPIO4
              </text>
              <text x="150" y="142" fontSize="9" fill="#4d5d53">
                SDA
              </text>

              {/* 2. Humidité du sol (GPIO34) */}
              <rect
                x="24"
                y="196"
                width="120"
                height="52"
                rx="6"
                fill="#ffffff"
                stroke="#16211a"
                strokeWidth="1.5"
              />
              <text x="84" y="219" textAnchor="middle" fontSize="12" fontWeight="700" fill="#16211a">
                Humidité sol
              </text>
              <text x="84" y="235" textAnchor="middle" fontSize="10" fill="#4d5d53">
                Capacitif
              </text>
              <line x1="144" y1="206" x2="195" y2="206" stroke="#d32f2f" strokeWidth="2" />
              <circle cx="195" cy="206" r="3" fill="#d32f2f" />
              <polyline
                fill="none"
                stroke="#e65100"
                strokeWidth="2.2"
                points="144,222 260,222 260,192 310,192"
              />
              <line x1="144" y1="238" x2="170" y2="238" stroke="#222629" strokeWidth="2" />
              <circle cx="170" cy="238" r="3" fill="#222629" />
              <text x="318" y="196" fontSize="10" fontWeight="700" fill="#1f6e43">
                GPIO34
              </text>
              <text x="150" y="218" fontSize="9" fill="#4d5d53">
                SIG
              </text>

              {/* 3. LDR + 10 kΩ (GPIO35) */}
              <rect
                x="24"
                y="272"
                width="120"
                height="52"
                rx="6"
                fill="#ffffff"
                stroke="#16211a"
                strokeWidth="1.5"
              />
              <text x="84" y="295" textAnchor="middle" fontSize="12" fontWeight="700" fill="#16211a">
                LDR + 10 kΩ
              </text>
              <text x="84" y="311" textAnchor="middle" fontSize="10" fill="#4d5d53">
                Luminosité
              </text>
              <line x1="144" y1="282" x2="195" y2="282" stroke="#d32f2f" strokeWidth="2" />
              <circle cx="195" cy="282" r="3" fill="#d32f2f" />
              <polyline
                fill="none"
                stroke="#7b1fa2"
                strokeWidth="2.2"
                points="144,298 272,298 272,238 310,238"
              />
              <line x1="144" y1="314" x2="170" y2="314" stroke="#222629" strokeWidth="2" />
              <circle cx="170" cy="314" r="3" fill="#222629" />
              <text x="318" y="242" fontSize="10" fontWeight="700" fill="#1f6e43">
                GPIO35
              </text>
              <text x="150" y="294" fontSize="9" fill="#4d5d53">
                AO
              </text>

              {/* 4. Flotteur niveau d'eau (GPIO32) */}
              <rect
                x="24"
                y="348"
                width="120"
                height="52"
                rx="6"
                fill="#ffffff"
                stroke="#16211a"
                strokeWidth="1.5"
              />
              <text x="84" y="371" textAnchor="middle" fontSize="12" fontWeight="700" fill="#16211a">
                Flotteur eau
              </text>
              <text x="84" y="387" textAnchor="middle" fontSize="10" fill="#4d5d53">
                INPUT_PULLUP
              </text>
              <polyline
                fill="none"
                stroke="#2e7d32"
                strokeWidth="2.2"
                points="144,366 284,366 284,284 310,284"
              />
              <line x1="144" y1="390" x2="170" y2="390" stroke="#222629" strokeWidth="2" />
              <circle cx="170" cy="390" r="3" fill="#222629" />
              <text x="318" y="288" fontSize="10" fontWeight="700" fill="#1f6e43">
                GPIO32
              </text>
              <text x="150" y="362" fontSize="9" fill="#4d5d53">
                Contact
              </text>
            </g>

            {/* GROUPE RELAIS & CHARGES 5 V (côté droit haut) */}
            <g style={{ opacity: opaciteGroupe('relais'), transition: 'opacity 180ms ease' }}>
              <rect
                x="535"
                y="138"
                width="115"
                height="156"
                rx="6"
                fill="#ffffff"
                stroke="#16211a"
                strokeWidth="1.5"
              />
              <text x="592" y="158" textAnchor="middle" fontSize="11" fontWeight="700" fill="#16211a">
                Relais 4 canaux
              </text>
              <text x="592" y="172" textAnchor="middle" fontSize="10" fill="#4d5d53">
                Module 5 V
              </text>

              <line x1="516" y1="150" x2="535" y2="150" stroke="#d32f2f" strokeWidth="2" />
              <circle cx="516" cy="150" r="3" fill="#d32f2f" />
              <line x1="500" y1="282" x2="535" y2="282" stroke="#222629" strokeWidth="2" />
              <circle cx="500" cy="282" r="3" fill="#222629" />

              {/* IN1 -> GPIO26 -> Pompe irrigation */}
              <line x1="470" y1="190" x2="535" y2="190" stroke="#1565c0" strokeWidth="2.2" />
              <text x="462" y="194" textAnchor="end" fontSize="10" fontWeight="700" fill="#1f6e43">
                GPIO26
              </text>
              <text x="542" y="194" fontSize="10" fill="#16211a">
                IN1
              </text>
              <rect
                x="695"
                y="172"
                width="125"
                height="34"
                rx="6"
                fill="#ffffff"
                stroke="#16211a"
                strokeWidth="1.5"
              />
              <text x="757" y="193" textAnchor="middle" fontSize="11" fontWeight="600" fill="#16211a">
                Pompe irrigation
              </text>
              <line x1="650" y1="190" x2="695" y2="190" stroke="#ff7043" strokeWidth="2.2" />

              {/* IN2 -> GPIO27 -> Pompe brumisation */}
              <line x1="470" y1="230" x2="535" y2="230" stroke="#1565c0" strokeWidth="2.2" />
              <text x="462" y="234" textAnchor="end" fontSize="10" fontWeight="700" fill="#1f6e43">
                GPIO27
              </text>
              <text x="542" y="234" fontSize="10" fill="#16211a">
                IN2
              </text>
              <rect
                x="695"
                y="214"
                width="125"
                height="34"
                rx="6"
                fill="#ffffff"
                stroke="#16211a"
                strokeWidth="1.5"
              />
              <text x="757" y="235" textAnchor="middle" fontSize="11" fontWeight="600" fill="#16211a">
                Pompe brumisation
              </text>
              <line x1="650" y1="230" x2="695" y2="230" stroke="#ff7043" strokeWidth="2.2" />

              {/* IN3 -> GPIO25 -> Ventilateur */}
              <line x1="470" y1="270" x2="535" y2="270" stroke="#1565c0" strokeWidth="2.2" />
              <text x="462" y="274" textAnchor="end" fontSize="10" fontWeight="700" fill="#1f6e43">
                GPIO25
              </text>
              <text x="542" y="274" fontSize="10" fill="#16211a">
                IN3
              </text>
              <rect
                x="695"
                y="256"
                width="125"
                height="34"
                rx="6"
                fill="#ffffff"
                stroke="#16211a"
                strokeWidth="1.5"
              />
              <text x="757" y="277" textAnchor="middle" fontSize="11" fontWeight="600" fill="#16211a">
                Ventilateur 5 V
              </text>
              <line x1="650" y1="270" x2="695" y2="270" stroke="#ff7043" strokeWidth="2.2" />

              <text x="535" y="312" fontSize="10" fill="#4d5d53">
                COM ← +5 V externe · NO → charge (+) · charge (−) → GND + diode 1N4007
              </text>
            </g>

            {/* GROUPE SERVOMOTEURS (côté droit bas) */}
            <g style={{ opacity: opaciteGroupe('servo'), transition: 'opacity 180ms ease' }}>
              {/* Servo ombrage (GPIO18) */}
              <rect
                x="555"
                y="336"
                width="145"
                height="36"
                rx="6"
                fill="#ffffff"
                stroke="#16211a"
                strokeWidth="1.5"
              />
              <text x="627" y="358" textAnchor="middle" fontSize="11" fontWeight="600" fill="#16211a">
                Servo ombrage (SG90)
              </text>
              <line x1="470" y1="352" x2="555" y2="352" stroke="#eab308" strokeWidth="2.4" />
              <text x="462" y="356" textAnchor="end" fontSize="10" fontWeight="700" fill="#1f6e43">
                GPIO18
              </text>
              <line x1="516" y1="344" x2="555" y2="344" stroke="#d32f2f" strokeWidth="2" />
              <circle cx="516" cy="344" r="3" fill="#d32f2f" />
              <line x1="500" y1="364" x2="555" y2="364" stroke="#222629" strokeWidth="2" />
              <circle cx="500" cy="364" r="3" fill="#222629" />

              {/* Servo nourriture (GPIO19) */}
              <rect
                x="555"
                y="386"
                width="145"
                height="36"
                rx="6"
                fill="#ffffff"
                stroke="#16211a"
                strokeWidth="1.5"
              />
              <text x="627" y="408" textAnchor="middle" fontSize="11" fontWeight="600" fill="#16211a">
                Servo nourriture (SG90)
              </text>
              <line x1="470" y1="402" x2="555" y2="402" stroke="#eab308" strokeWidth="2.4" />
              <text x="462" y="406" textAnchor="end" fontSize="10" fontWeight="700" fill="#1f6e43">
                GPIO19
              </text>
              <line x1="516" y1="394" x2="555" y2="394" stroke="#d32f2f" strokeWidth="2" />
              <circle cx="516" cy="394" r="3" fill="#d32f2f" />
              <line x1="500" y1="414" x2="555" y2="414" stroke="#222629" strokeWidth="2" />
              <circle cx="500" cy="414" r="3" fill="#222629" />

              <text x="555" y="446" fontSize="10" fill="#4d5d53">
                Condensateur 470 µF entre +5 V et GND près des servos
              </text>
            </g>
          </svg>
        </div>
      </section>

      {/* Tableau de brochage détaillé */}
      <section className="mt-10">
        <h2 className="text-xl font-bold text-[#16211a] sm:text-2xl">
          Tableau de brochage ({lignesFiltrees.length} liaison
          {lignesFiltrees.length > 1 ? 's' : ''})
        </h2>

        <div className="mt-4 overflow-x-auto rounded-xl border border-[#e2e6e0] bg-white">
          <table className="w-full min-w-[700px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#e2e6e0] bg-[#f7f8f6] text-xs font-semibold text-[#4d5d53]">
                <th className="px-4 py-3">Élément</th>
                <th className="px-4 py-3">Repère Wokwi</th>
                <th className="px-4 py-3">Broche ESP32</th>
                <th className="px-4 py-3">Alimentation</th>
                <th className="px-4 py-3">Fil signal</th>
                <th className="px-4 py-3">Remarque technique</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ecefe9]">
              {lignesFiltrees.map((ligne) => (
                <tr key={ligne.id}>
                  <td className="px-4 py-3.5 font-semibold text-[#16211a]">
                    {ligne.composant}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs text-[#4d5d53]">
                    {ligne.identifiantWokwi}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs font-semibold text-[#1f6e43]">
                    {ligne.brocheEsp32}
                  </td>
                  <td className="px-4 py-3.5 text-[#35443b]">{ligne.alimentation}</td>
                  <td className="px-4 py-3.5 text-[#35443b]">{ligne.couleurSignal}</td>
                  <td className="px-4 py-3.5 text-[#35443b]">{ligne.remarque}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Consignes de sécurité et différence Wokwi vs maquette réelle */}
      <section className="mt-10 grid gap-6 md:grid-cols-2">
        <article className="rounded-xl border border-[#e2e6e0] bg-white p-6">
          <h2 className="text-lg font-bold text-[#16211a]">
            Règles de sécurité électrique
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#35443b]">
            {CONSIGNES_SECURITE_ELECTRIQUE.map((regle) => (
              <li key={regle} className="flex gap-2.5">
                <span aria-hidden="true" className="font-bold text-[#1f6e43]">
                  •
                </span>
                <span>{regle}</span>
              </li>
            ))}
          </ul>
        </article>

        <article className="rounded-xl border border-[#e2e6e0] bg-white p-6">
          <h2 className="text-lg font-bold text-[#16211a]">
            Simulation Wokwi vs prototype physique
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#35443b]">
            Dans la simulation Wokwi (<span className="font-mono text-xs">diagram.json</span>),
            le capteur d’humidité du sol est modélisé par un potentiomètre (
            <span className="font-mono text-xs">sol</span>) et le flotteur par un
            interrupteur à glissière (<span className="font-mono text-xs">niv</span>),
            avec les relais et servos reliés à la broche 5 V de la carte virtuelle.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-[#35443b]">
            Sur le prototype réel, les mêmes broches GPIO sont conservées, mais les
            charges 5 V (relais, pompes, ventilateur, servomoteurs) sont impérativement
            alimentées par le bloc secteur externe <strong>5 V / 3 A</strong> avec masse
            commune.
          </p>
        </article>
      </section>
    </div>
  );
}
