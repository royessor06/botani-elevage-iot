import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RotateCcw, X } from 'lucide-react';
import { construireMaquette, type MaquetteRefs } from '../three/construireMaquette';
import {
  FICHES_COMPOSANTS,
  SEUILS_SKETCH,
  type EtatsAutomates,
  type FicheComposant3D,
  type MesuresSimulees,
} from '../data/simulationLogic';

interface PageMaquette3DProps {
  mesures: MesuresSimulees;
  automates: EtatsAutomates;
  onBasculerActionneur: (cle: 'irr' | 'shade' | 'mist' | 'fan' | 'food') => void;
  onBasculerEau: () => void;
  onToutArreter: () => void;
  onOuvrirTableauBord: () => void;
}

interface VueCamera {
  id: string;
  libelle: string;
  position: [number, number, number];
  cible: [number, number, number];
}

type CleScenario = 'irr' | 'shade' | 'mist' | 'fan' | 'food';

interface InfoScenario {
  id: CleScenario | 'wire' | 'lab';
  libelle: string;
  detail: string;
  broches: string;
}

const VUES_CAMERA: VueCamera[] = [
  {
    id: 'globale',
    libelle: 'Vue globale',
    position: [9.5, 8.2, 13.5],
    cible: [0, 1.3, 0],
  },
  {
    id: 'jardin',
    libelle: 'Bac botanique',
    position: [-7.5, 5.8, 8.2],
    cible: [-2.7, 1.6, 0],
  },
  {
    id: 'enclos',
    libelle: 'Enclos escargots',
    position: [8.2, 5.2, 8.4],
    cible: [2.7, 1.2, 0.2],
  },
  {
    id: 'boitier',
    libelle: 'Boîtier ESP32 & Réservoir',
    position: [3.2, 4.8, 9.2],
    cible: [0.4, 0.8, 1.2],
  },
];

const SCENARIOS_DISPONIBLES: InfoScenario[] = [
  {
    id: 'irr',
    libelle: 'Arrosage',
    broches: `Sol GPIO34 > ${SEUILS_SKETCH.SOL_SEC} → IN1 (GPIO26) · Max ${SEUILS_SKETCH.IRRIG_MAX_S} s`,
    detail: `Quand la lecture capacitive dépasse SOL_SEC (${SEUILS_SKETCH.SOL_SEC}) et que le flotteur GPIO32 confirme la présence d’eau, la pompe arrose jusqu’à SOL_HUMIDE (${SEUILS_SKETCH.SOL_HUMIDE}).`,
  },
  {
    id: 'shade',
    libelle: 'Ombrage',
    broches: `LDR GPIO35 > ${SEUILS_SKETCH.LUX_FORT} → Servo (GPIO18)`,
    detail: `Quand la luminosité dépasse LUX_FORT (${SEUILS_SKETCH.LUX_FORT}), le servomoteur passe à 90° pour déployer la toile ; il se replie à 0° sous LUX_FAIBLE (${SEUILS_SKETCH.LUX_FAIBLE}).`,
  },
  {
    id: 'mist',
    libelle: 'Brumisation',
    broches: `DHT22 GPIO4 < ${SEUILS_SKETCH.HUM_BASSE} % → IN2 (GPIO27) · ${SEUILS_SKETCH.BRUME_ON_S} s`,
    detail: `Quand l’humidité de l’air passe sous HUM_BASSE (${SEUILS_SKETCH.HUM_BASSE} %) avec eau OK, la pompe diffuse une brume par cycles de ${SEUILS_SKETCH.BRUME_ON_S} s (pause ${SEUILS_SKETCH.BRUME_PAUSE_S} s) jusqu’à ${SEUILS_SKETCH.HUM_HAUTE} %.`,
  },
  {
    id: 'fan',
    libelle: 'Ventilation',
    broches: `DHT22 GPIO4 > ${SEUILS_SKETCH.TEMP_HAUTE} °C → IN3 (GPIO25)`,
    detail: `Si la température de l’enclos dépasse TEMP_HAUTE (${SEUILS_SKETCH.TEMP_HAUTE} °C), le ventilateur démarre et reste actif jusqu’à repasser sous TEMP_BASSE (${SEUILS_SKETCH.TEMP_BASSE} °C).`,
  },
  {
    id: 'food',
    libelle: 'Nourrissage',
    broches: `Cycle ${SEUILS_SKETCH.FOOD_PERIODE_DEMO_S} s démo → Servo (GPIO19)`,
    detail: `À chaque cycle programmé, le servomoteur ouvre la trappe à 90° pendant ${SEUILS_SKETCH.FOOD_OUVERT_S} s puis la referme à 0°.`,
  },
  {
    id: 'wire',
    libelle: 'Câblage 3D',
    broches: 'Fils fidèles à diagram.json',
    detail:
      'Code couleur : orange (DHT22 / sol), violet (LDR), vert (flotteur), jaune (PWM servos), bleu (commandes relais), corail (puissance pompes/ventilo), rouge/noir (5 V et GND).',
  },
  {
    id: 'lab',
    libelle: 'Étiquettes',
    broches: '13 composants repérés',
    detail:
      'Affiche le nom et la broche ESP32 de chaque capteur, actionneur et carte directement au-dessus de son emplacement 3D.',
  },
];

// Vecteurs réutilisés hors de la boucle d'animation
const _posCible = new THREE.Vector3();
const _targetCible = new THREE.Vector3();
const _projVec = new THREE.Vector3();
const _pointerNdc = new THREE.Vector2();

/**
 * Page présentant la maquette 3D interactive synchronisée avec le Tableau de bord,
 * les 5 scénarios issus de `sketch.ino`, et la fiche technique au clic sur un composant.
 */
export function PageMaquette3D({
  mesures,
  automates,
  onBasculerActionneur,
  onBasculerEau,
  onToutArreter,
  onOuvrirTableauBord,
}: PageMaquette3DProps) {
  const conteneurRef = useRef<HTMLDivElement | null>(null);
  const maquetteRef = useRef<MaquetteRefs | null>(null);
  const labelRefs = useRef<(HTMLDivElement | null)[]>([]);

  const transitionRef = useRef<{
    active: boolean;
    position: [number, number, number];
    cible: [number, number, number];
  }>({
    active: false,
    position: VUES_CAMERA[0].position,
    cible: VUES_CAMERA[0].cible,
  });

  const [afficherCablage, setAfficherCablage] = useState(false);
  const [afficherEtiquettes, setAfficherEtiquettes] = useState(false);
  const [infoSelectionnee, setInfoSelectionnee] = useState<InfoScenario | null>(null);
  const [ficheComposant, setFicheComposant] = useState<FicheComposant3D | null>(null);

  // Refs synchronisées pour que la boucle WebGL lise l'état partagé sans recréer la scène
  const etat3dRef = useRef({ automates, eauOK: mesures.eauOK });
  etat3dRef.current = { automates, eauOK: mesures.eauOK };

  const etiquettesVisiblesRef = useRef(afficherEtiquettes);
  etiquettesVisiblesRef.current = afficherEtiquettes;

  const demanderRenduRef = useRef<() => void>(() => {});
  const [vueActive, setVueActive] = useState<string>('globale');
  const [erreurWebgl, setErreurWebgl] = useState<string | null>(null);

  // Déclencher un rendu dès que l'état simulé (Tableau de bord ou boutons 3D) change
  useEffect(() => {
    demanderRenduRef.current();
  }, [automates, mesures.eauOK]);

  const selectionnerVue = (vue: VueCamera) => {
    setVueActive(vue.id);
    transitionRef.current = {
      active: true,
      position: vue.position,
      cible: vue.cible,
    };
    demanderRenduRef.current();
  };

  const basculerOption = (info: InfoScenario) => {
    if (info.id === 'wire') {
      const prochain = !afficherCablage;
      setAfficherCablage(prochain);
      if (maquetteRef.current) {
        maquetteRef.current.groupeFils.visible = prochain;
      }
      setInfoSelectionnee(prochain ? info : null);
      demanderRenduRef.current();
      return;
    }

    if (info.id === 'lab') {
      const prochain = !afficherEtiquettes;
      setAfficherEtiquettes(prochain);
      etiquettesVisiblesRef.current = prochain;
      setInfoSelectionnee(prochain ? info : null);
      demanderRenduRef.current();
      return;
    }

    onBasculerActionneur(info.id);
    setInfoSelectionnee(info);
  };

  const estScenarioActif = (id: CleScenario) => {
    if (id === 'irr') return automates.irrigOn;
    if (id === 'shade') return automates.ombreDeploye;
    if (id === 'mist') return automates.brumeOn;
    if (id === 'fan') return automates.ventilOn;
    return automates.nourritureOn;
  };

  const nbScenariosActifs = [
    automates.irrigOn,
    automates.ombreDeploye,
    automates.brumeOn,
    automates.ventilOn,
    automates.nourritureOn,
  ].filter(Boolean).length;

  useEffect(() => {
    const conteneur = conteneurRef.current;
    if (!conteneur) return;

    const estWebglLogiciel = (() => {
      try {
        const testCanvas = document.createElement('canvas');
        const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !estWebglLogiciel,
        powerPreference: 'high-performance',
      });
    } catch {
      setErreurWebgl(
        'Votre navigateur ne parvient pas à initialiser WebGL pour afficher la maquette 3D.',
      );
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setPixelRatio(
      estWebglLogiciel ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    );
    renderer.shadowMap.enabled = !estWebglLogiciel;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    conteneur.appendChild(canvas);

    const scene = new THREE.Scene();
    const couleurFond = 0xedf1eb;
    scene.background = new THREE.Color(couleurFond);
    scene.fog = new THREE.Fog(couleurFond, 24, 52);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(
      40,
      Math.max(1, conteneur.clientWidth) / Math.max(1, conteneur.clientHeight),
      0.1,
      100,
    );
    camera.position.set(...VUES_CAMERA[0].position);

    const controls = new OrbitControls(camera, canvas);
    controls.target.set(...VUES_CAMERA[0].cible);
    controls.enableDamping = !estWebglLogiciel;
    controls.dampingFactor = 0.07;
    controls.minDistance = 6;
    controls.maxDistance = 28;
    controls.minPolarAngle = 0.2;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;
    controls.update();

    const lumiereCiel = new THREE.HemisphereLight(0xeef5ff, 0x6b5e4c, 0.65);
    scene.add(lumiereCiel);

    const lumierePrincipale = new THREE.DirectionalLight(0xfff4e0, 1.35);
    lumierePrincipale.position.set(8, 13, 9);
    lumierePrincipale.castShadow = !estWebglLogiciel;
    lumierePrincipale.shadow.mapSize.set(1024, 1024);
    lumierePrincipale.shadow.camera.near = 1;
    lumierePrincipale.shadow.camera.far = 35;
    lumierePrincipale.shadow.camera.left = -9;
    lumierePrincipale.shadow.camera.right = 9;
    lumierePrincipale.shadow.camera.top = 9;
    lumierePrincipale.shadow.camera.bottom = -9;
    lumierePrincipale.shadow.bias = -0.0005;
    lumierePrincipale.shadow.normalBias = 0.02;
    scene.add(lumierePrincipale);

    const lumiereContour = new THREE.DirectionalLight(0xd9ecff, 0.45);
    lumiereContour.position.set(-8, 6, -9);
    scene.add(lumiereContour);

    const solGeo = new THREE.PlaneGeometry(40, 40);
    const solMat = new THREE.MeshStandardMaterial({
      color: 0xe3e8e0,
      roughness: 0.95,
      metalness: 0,
    });
    const solMesh = new THREE.Mesh(solGeo, solMat);
    solMesh.rotation.x = -Math.PI / 2;
    solMesh.position.y = -0.31;
    solMesh.receiveShadow = true;
    scene.add(solMesh);

    const maquette = construireMaquette();
    maquetteRef.current = maquette;
    scene.add(maquette.racine);

    if (!estWebglLogiciel) {
      renderer.compile(scene, camera);
    }

    // Raycaster pour afficher la fiche technique au clic sur un composant 3D
    const raycaster = new THREE.Raycaster();
    let debutClicX = 0;
    let debutClicY = 0;

    const onPointerDown = (e: PointerEvent) => {
      debutClicX = e.clientX;
      debutClicY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      const distance = Math.hypot(e.clientX - debutClicX, e.clientY - debutClicY);
      // Ignorer si l'utilisateur était en train de faire pivoter la maquette
      if (distance >= 6) return;

      const rect = canvas.getBoundingClientRect();
      _pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(_pointerNdc, camera);
      const touches = raycaster.intersectObjects(maquette.objetsCliquables, false);
      if (touches.length > 0) {
        const idComposant = touches[0].object.userData.composantId as string | undefined;
        if (idComposant && FICHES_COMPOSANTS[idComposant]) {
          setFicheComposant(FICHES_COMPOSANTS[idComposant]);
        }
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerup', onPointerUp);

    let frameId = 0;
    let timeoutId = 0;
    let renduEnCours = false;
    let renduEnAttente = false;
    let dernierTemps = performance.now();

    const apresDessin = (suite: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const verifier = () => {
          const etat = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
          if (etat === gl.UNSIGNALED) {
            timeoutId = window.setTimeout(verifier, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            timeoutId = window.setTimeout(suite, 80);
          }
        };
        timeoutId = window.setTimeout(verifier, 5);
      } else {
        timeoutId = window.setTimeout(suite, 80);
      }
    };

    const projeterEtiquettes = () => {
      if (!etiquettesVisiblesRef.current) return;
      const largeur = conteneur.clientWidth;
      const hauteur = conteneur.clientHeight;
      maquette.etiquettes.forEach((etiq, index) => {
        const el = labelRefs.current[index];
        if (!el) return;
        _projVec.copy(etiq.position).project(camera);
        if (_projVec.z < 1) {
          el.style.left = `${(_projVec.x * 0.5 + 0.5) * largeur}px`;
          el.style.top = `${(-_projVec.y * 0.5 + 0.5) * hauteur}px`;
          el.style.opacity = '1';
        } else {
          el.style.opacity = '0';
        }
      });
    };

    const demanderRendu = () => {
      if (renduEnCours) {
        renduEnAttente = true;
        return;
      }
      renduEnCours = true;
      frameId = requestAnimationFrame((maintenant) => {
        renduEnAttente = false;
        const dt = Math.min(0.05, Math.max(0.001, (maintenant - dernierTemps) / 1000));
        dernierTemps = maintenant;

        let continuer = false;
        const { automates: sc, eauOK } = etat3dRef.current;

        // 1. Transition douce de caméra
        if (transitionRef.current.active) {
          _posCible.set(...transitionRef.current.position);
          _targetCible.set(...transitionRef.current.cible);

          const facteur = 1 - Math.exp(-6 * dt);
          camera.position.lerp(_posCible, facteur);
          controls.target.lerp(_targetCible, facteur);

          if (
            camera.position.distanceTo(_posCible) < 0.04 &&
            controls.target.distanceTo(_targetCible) < 0.04
          ) {
            camera.position.copy(_posCible);
            controls.target.copy(_targetCible);
            transitionRef.current.active = false;
          } else {
            continuer = true;
          }
        }

        if (controls.update()) {
          continuer = true;
        }

        // 2. Niveau d'eau visuel dans le réservoir + position du flotteur
        const cibleNiveau = eauOK ? 1.0 : 0.14;
        if (Math.abs(maquette.volumeEau.scale.y - cibleNiveau) > 0.005) {
          const s = THREE.MathUtils.damp(
            maquette.volumeEau.scale.y,
            cibleNiveau,
            6,
            dt,
          );
          maquette.volumeEau.scale.y = s;
          maquette.volumeEau.position.y = 0.5 * s;
          continuer = true;
        } else {
          maquette.volumeEau.scale.y = cibleNiveau;
          maquette.volumeEau.position.y = 0.5 * cibleNiveau;
        }

        const cibleFlotteur = eauOK ? 1.0 : 0.72;
        if (Math.abs(maquette.flotteurEau.position.y - cibleFlotteur) > 0.003) {
          maquette.flotteurEau.position.y = THREE.MathUtils.damp(
            maquette.flotteurEau.position.y,
            cibleFlotteur,
            6,
            dt,
          );
          continuer = true;
        } else {
          maquette.flotteurEau.position.y = cibleFlotteur;
        }

        // 3. Animation de la toile d'ombrage (GPIO18)
        const cibleToile = sc.ombreDeploye ? 1 : 0.08;
        if (Math.abs(maquette.toileOmbrage.scale.x - cibleToile) > 0.002) {
          maquette.toileOmbrage.scale.x = THREE.MathUtils.damp(
            maquette.toileOmbrage.scale.x,
            cibleToile,
            6,
            dt,
          );
          continuer = true;
        } else {
          maquette.toileOmbrage.scale.x = cibleToile;
        }

        // 4. Animation de la trappe de nourriture (GPIO19)
        const cibleTrappe = sc.nourritureOn ? -1.15 : 0;
        if (Math.abs(maquette.trappeNourriture.rotation.z - cibleTrappe) > 0.005) {
          maquette.trappeNourriture.rotation.z = THREE.MathUtils.damp(
            maquette.trappeNourriture.rotation.z,
            cibleTrappe,
            8,
            dt,
          );
          continuer = true;
        } else {
          maquette.trappeNourriture.rotation.z = cibleTrappe;
        }

        // 5. Rotation du ventilateur (GPIO25)
        if (sc.ventilOn) {
          maquette.palesVentilateur.rotation.x += dt * 16;
          continuer = true;
        }

        // 6. Gouttes d'irrigation (GPIO26)
        maquette.gouttesIrrigation.forEach((goutte, index) => {
          if (sc.irrigOn) {
            goutte.position.y -= dt * 3.1;
            if (goutte.position.y < 1.28 || goutte.position.y > 2.7) {
              goutte.position.set(
                -2.7 + ((index % 5) - 2) * 0.35 + (Math.random() - 0.5) * 0.25,
                2.55 - Math.random() * 0.6,
                -0.2 + (Math.random() - 0.5) * 1.1,
              );
            }
          } else {
            goutte.position.y = -9;
          }
        });
        if (sc.irrigOn) continuer = true;

        // 7. Granulés de nourriture (GPIO19)
        maquette.granulesNourriture.forEach((granule) => {
          if (sc.nourritureOn) {
            granule.position.y -= dt * 2.2;
            if (granule.position.y < 0.32 || granule.position.y > 2.3) {
              granule.position.set(
                2.7 + (Math.random() - 0.5) * 0.28,
                2.25 - Math.random() * 1.1,
                1.2 + (Math.random() - 0.5) * 0.28,
              );
            }
          } else {
            granule.position.y = -9;
          }
        });
        if (sc.nourritureOn) continuer = true;

        // 8. Particules de brume dans l'enclos (GPIO27)
        const cibleBrume = sc.brumeOn ? 0.85 : 0;
        if (Math.abs(maquette.materiauBrume.opacity - cibleBrume) > 0.01) {
          maquette.materiauBrume.opacity = THREE.MathUtils.damp(
            maquette.materiauBrume.opacity,
            cibleBrume,
            5,
            dt,
          );
          continuer = true;
        } else {
          maquette.materiauBrume.opacity = cibleBrume;
        }

        if (sc.brumeOn) {
          const attr = maquette.particulesBrume.geometry.attributes
            .position as THREE.BufferAttribute;
          const arr = maquette.positionsBrume;
          for (let i = 0; i < arr.length / 3; i += 1) {
            arr[i * 3 + 1] += dt * (0.14 + (i % 3) * 0.08);
            arr[i * 3] += Math.sin(maintenant / 700 + i) * 0.003;
            if (arr[i * 3 + 1] > 2.1) {
              arr[i * 3 + 1] = 0.25;
            }
          }
          attr.needsUpdate = true;
          continuer = true;
        }

        renderer.render(scene, camera);
        projeterEtiquettes();

        const terminer = () => {
          renduEnCours = false;
          if (renduEnAttente || continuer) {
            demanderRendu();
          }
        };

        if (estWebglLogiciel) {
          apresDessin(terminer);
        } else {
          terminer();
        }
      });
    };

    demanderRenduRef.current = demanderRendu;

    const onDebutInteraction = () => {
      transitionRef.current.active = false;
    };
    controls.addEventListener('start', onDebutInteraction);
    controls.addEventListener('change', demanderRendu);

    const mettreAJourTaille = () => {
      const largeur = conteneur.clientWidth;
      const hauteur = conteneur.clientHeight;
      if (!largeur || !hauteur) return;
      camera.aspect = largeur / hauteur;
      camera.updateProjectionMatrix();
      renderer.setSize(largeur, hauteur);
      demanderRendu();
    };

    const observateur = new ResizeObserver(mettreAJourTaille);
    observateur.observe(conteneur);
    mettreAJourTaille();

    const onContextePerdu = (e: Event) => {
      e.preventDefault();
      setErreurWebgl('Le contexte graphique 3D a été interrompu.');
    };
    const onContexteRestaure = () => {
      setErreurWebgl(null);
      demanderRendu();
    };
    canvas.addEventListener('webglcontextlost', onContextePerdu);
    canvas.addEventListener('webglcontextrestored', onContexteRestaure);

    demanderRendu();

    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(timeoutId);
      observateur.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerup', onPointerUp);
      controls.removeEventListener('start', onDebutInteraction);
      controls.removeEventListener('change', demanderRendu);
      canvas.removeEventListener('webglcontextlost', onContextePerdu);
      canvas.removeEventListener('webglcontextrestored', onContexteRestaure);
      controls.dispose();
      maquette.nettoyerRessources();
      maquetteRef.current = null;
      solGeo.dispose();
      solMat.dispose();
      envTexture.dispose();
      renderer.dispose();
      if (canvas.parentNode === conteneur) {
        conteneur.removeChild(canvas);
      }
    };
  }, []);

  const etiquettesStatiques = maquetteRef.current?.etiquettes ?? [
    { id: 'esp32', nom: 'ESP32 DevKit V1', broche: 'Cerveau' },
    { id: 'relais', nom: 'Relais 4 canaux', broche: 'G25-G27' },
    { id: 'alim', nom: 'Alim. 5 V / 3 A', broche: 'Externe' },
    { id: 'sol', nom: 'Capteur sol', broche: 'GPIO34' },
    { id: 'dht', nom: 'DHT22', broche: 'GPIO4' },
    { id: 'ldr', nom: 'LDR + 10 kΩ', broche: 'GPIO35' },
    { id: 'flotteur', nom: 'Flotteur eau', broche: 'GPIO32' },
    { id: 'p_irr', nom: 'Pompe irrigation', broche: 'IN1 · G26' },
    { id: 'p_bru', nom: 'Pompe brumisation', broche: 'IN2 · G27' },
    { id: 'vent', nom: 'Ventilateur', broche: 'IN3 · G25' },
    { id: 's_omb', nom: 'Servo ombrage', broche: 'GPIO18' },
    { id: 's_nou', nom: 'Servo nourriture', broche: 'GPIO19' },
    { id: 'dist', nom: 'Distributeur', broche: 'Mangeoire' },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-[#4d5d53]">
            Synchronisée avec le Tableau de bord · Cliquer un composant 3D pour sa fiche
          </p>
          <h1 className="mt-1 text-2xl font-bold text-[#16211a] sm:text-4xl">
            Maquette 3D interactive
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onOuvrirTableauBord}
            className="min-h-11 whitespace-nowrap rounded-lg border border-[#cfd6cc] bg-white px-4 py-2 text-sm font-medium text-[#16211a] transition-colors hover:bg-[#f0f3ee] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f6e43]"
          >
            Régler les valeurs simulées
          </button>
          <button
            type="button"
            onClick={() => selectionnerVue(VUES_CAMERA[0])}
            className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-lg border border-[#cfd6cc] bg-white px-4 py-2 text-sm font-medium text-[#16211a] transition-colors hover:bg-[#f0f3ee] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f6e43]"
          >
            <RotateCcw className="h-4 w-4" />
            Réinitialiser la vue
          </button>
        </div>
      </div>

      {/* Conteneur de la scène 3D + barre de caméra + boutons de scénarios */}
      <div className="mt-6 overflow-hidden rounded-xl border border-[#d6dcd3] bg-[#edf1eb]">
        <div className="relative">
          {erreurWebgl ? (
            <div className="flex h-[420px] items-center justify-center p-6 text-center text-sm text-[#35443b]">
              {erreurWebgl}
            </div>
          ) : (
            <div
              ref={conteneurRef}
              className="h-[56vh] min-h-[340px] max-h-[560px] w-full cursor-grab touch-none active:cursor-grabbing"
              aria-label="Maquette 3D interactive de BotaniÉlevage IoT"
            />
          )}

          {/* Étiquettes projetées en 2D au-dessus des composants 3D */}
          {afficherEtiquettes && !erreurWebgl && (
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              {etiquettesStatiques.map((etiq, index) => (
                <div
                  key={etiq.id}
                  ref={(el) => {
                    labelRefs.current[index] = el;
                  }}
                  style={{ transform: 'translate(-50%, -120%)', opacity: 0 }}
                  className="absolute whitespace-nowrap rounded border border-[#cfd6cc] bg-white/95 px-2 py-0.5 text-[11px] font-medium text-[#16211a] shadow-sm"
                >
                  <span>{etiq.nom}</span>{' '}
                  <span className="font-mono text-[#1f6e43]">{etiq.broche}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Barre des angles de caméra */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#d6dcd3] bg-white px-4 py-3">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Angles de caméra">
            {VUES_CAMERA.map((vue) => {
              const estActif = vueActive === vue.id;
              return (
                <button
                  key={vue.id}
                  type="button"
                  onClick={() => selectionnerVue(vue)}
                  className={`min-h-10 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f6e43] sm:text-sm ${
                    estActif
                      ? 'bg-[#16211a] text-white'
                      : 'border border-[#d6dcd3] bg-[#f7f8f6] text-[#16211a] hover:bg-[#e9eee7]'
                  }`}
                >
                  {vue.libelle}
                </button>
              );
            })}
          </div>

          <p className="text-xs text-[#4d5d53]">
            Glisser : pivoter · Molette : zoomer · Cliquer un objet : voir sa fiche
          </p>
        </div>

        {/* Fiche composant affichée au clic sur un objet 3D */}
        {ficheComposant && (
          <div className="border-t border-[#cfe0d5] bg-[#eef4f0] px-4 py-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#1f6e43]">
                  Composant sélectionné · {ficheComposant.zone}
                </p>
                <h2 className="mt-0.5 text-base font-bold text-[#16211a]">
                  {ficheComposant.nom}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setFicheComposant(null)}
                aria-label="Fermer la fiche composant"
                className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-lg border border-[#c3d5c9] bg-white text-[#16211a] hover:bg-[#f7f8f6]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[#35443b]">
              {ficheComposant.role}
            </p>
            <dl className="mt-3 grid gap-3 border-t border-[#d8e6dd] pt-3 text-xs sm:grid-cols-3">
              <div>
                <dt className="text-[#4d5d53]">Brochage ESP32</dt>
                <dd className="mt-0.5 font-mono font-semibold text-[#16211a]">
                  {ficheComposant.broche}
                </dd>
              </div>
              <div>
                <dt className="text-[#4d5d53]">Alimentation</dt>
                <dd className="mt-0.5 font-medium text-[#16211a]">
                  {ficheComposant.alimentation}
                </dd>
              </div>
              <div>
                <dt className="text-[#4d5d53]">Dans sketch.ino</dt>
                <dd className="mt-0.5 font-medium text-[#16211a]">
                  {ficheComposant.detailSketch}
                </dd>
              </div>
            </dl>
          </div>
        )}

        {/* Barre de simulation des 5 scénarios + état réservoir + câblage 3D + étiquettes */}
        <div className="border-t border-[#e2e6e0] bg-[#f7f8f6] px-4 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#4d5d53]">
              <span className="font-semibold text-[#16211a]">
                Mesures simulées en cours :
              </span>
              <span className="font-mono tabular-nums">Sol {mesures.sol}</span>
              <span className="font-mono tabular-nums">LDR {mesures.lux}</span>
              <span className="font-mono tabular-nums">
                Air {mesures.humiditeAir}% · {mesures.temperatureAir.toFixed(1)}°C
              </span>
              <span
                className={`font-semibold ${
                  mesures.eauOK ? 'text-[#1f6e43]' : 'text-[#b4531f]'
                }`}
              >
                {mesures.eauOK ? 'Eau OK' : 'Réservoir vide'}
              </span>
            </div>

            {nbScenariosActifs > 0 && (
              <button
                type="button"
                onClick={() => {
                  onToutArreter();
                  setInfoSelectionnee(null);
                }}
                className="min-h-9 whitespace-nowrap text-xs font-semibold text-[#b4531f] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f6e43]"
              >
                Tout arrêter ({nbScenariosActifs} actif{nbScenariosActifs > 1 ? 's' : ''})
              </button>
            )}
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {SCENARIOS_DISPONIBLES.map((item) => {
              const estActif =
                item.id === 'wire'
                  ? afficherCablage
                  : item.id === 'lab'
                    ? afficherEtiquettes
                    : estScenarioActif(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={estActif}
                  onClick={() => basculerOption(item)}
                  className={`min-h-11 whitespace-nowrap rounded-lg border px-3.5 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f6e43] ${
                    estActif
                      ? 'border-[#1f6e43] bg-[#1f6e43] text-white'
                      : 'border-[#cfd6cc] bg-white text-[#16211a] hover:bg-[#eef4f0]'
                  }`}
                >
                  {item.libelle}
                  {estActif ? ' · Actif' : ''}
                </button>
              );
            })}

            <button
              type="button"
              aria-pressed={!mesures.eauOK}
              onClick={onBasculerEau}
              className={`min-h-11 whitespace-nowrap rounded-lg border px-3.5 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f6e43] ${
                !mesures.eauOK
                  ? 'border-[#b4531f] bg-[#b4531f] text-white'
                  : 'border-[#cfd6cc] bg-white text-[#16211a] hover:bg-[#fdf3ee]'
              }`}
            >
              {mesures.eauOK ? 'Simuler réservoir vide' : 'Réservoir vide · Actif'}
            </button>
          </div>

          {/* Alerte visuelle si réservoir vide bloque une demande d'eau */}
          {!mesures.eauOK &&
            (mesures.sol > SEUILS_SKETCH.SOL_SEC ||
              mesures.humiditeAir < SEUILS_SKETCH.HUM_BASSE) && (
              <div
                role="status"
                className="mt-3 rounded-lg border border-[#e3b8a0] bg-[#fdf3ee] px-4 py-2.5 text-sm font-medium text-[#7a3511]"
              >
                Sécurité flotteur (GPIO32) : le réservoir est vide, les pompes
                d’irrigation et de brumisation restent bloquées malgré la demande.
              </div>
            )}

          {/* Explication de la règle de déclenchement */}
          <div className="mt-3 rounded-lg border border-[#e2e6e0] bg-white p-4">
            {infoSelectionnee ? (
              <div>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-sm font-semibold text-[#16211a]">
                    {infoSelectionnee.libelle}
                  </p>
                  <p className="font-mono text-xs text-[#1f6e43]">
                    {infoSelectionnee.broches}
                  </p>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-[#35443b]">
                  {infoSelectionnee.detail}
                </p>
              </div>
            ) : (
              <p className="text-sm text-[#4d5d53]">
                Activez un scénario, ajustez les capteurs dans le Tableau de bord ou
                cliquez directement sur un élément de la maquette 3D pour afficher sa
                fiche technique.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
