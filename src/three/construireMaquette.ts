import * as THREE from 'three';

export interface EtiquetteComposant {
  id: string;
  nom: string;
  broche: string;
  position: THREE.Vector3;
}

/**
 * Références vers les pièces animées, particules, fils 3D, étiquettes et cibles cliquables.
 */
export interface MaquetteRefs {
  racine: THREE.Group;
  toileOmbrage: THREE.Group;
  palesVentilateur: THREE.Group;
  trappeNourriture: THREE.Group;
  volumeEau: THREE.Mesh;
  flotteurEau: THREE.Mesh;
  gouttesIrrigation: THREE.Mesh[];
  particulesBrume: THREE.Points;
  materiauBrume: THREE.PointsMaterial;
  positionsBrume: Float32Array;
  granulesNourriture: THREE.Mesh[];
  groupeFils: THREE.Group;
  etiquettes: EtiquetteComposant[];
  objetsCliquables: THREE.Object3D[];
  nettoyerRessources: () => void;
}

/**
 * Construit l'ensemble de la maquette 3D BotaniÉlevage IoT
 * uniquement à partir de formes géométriques simples (boîtes, cylindres, sphères, tores, tubes).
 */
export function construireMaquette(): MaquetteRefs {
  const racine = new THREE.Group();

  // Mémorisation des géométries et matériaux pour libérer la mémoire proprement à la fermeture
  const geometries: THREE.BufferGeometry[] = [];
  const materiaux: THREE.Material[] = [];
  const objetsCliquables: THREE.Object3D[] = [];

  const enregistrerCliquable = (objet: THREE.Object3D, composantId: string) => {
    objet.userData.composantId = composantId;
    objetsCliquables.push(objet);
    return objet;
  };

  const creerMateriau = (
    couleur: number,
    options: {
      rugosite?: number;
      metal?: number;
      opacite?: number;
      transparent?: boolean;
      profondeur?: boolean;
    } = {},
  ) => {
    const mat = new THREE.MeshStandardMaterial({
      color: couleur,
      roughness: options.rugosite ?? 0.72,
      metalness: options.metal ?? 0.05,
      transparent: options.transparent ?? false,
      opacity: options.opacite ?? 1,
      depthWrite: options.profondeur ?? true,
    });
    materiaux.push(mat);
    return mat;
  };

  const ajouterBoite = (
    w: number,
    h: number,
    d: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    parent: THREE.Object3D = racine,
    ombre = true,
  ) => {
    const geo = new THREE.BoxGeometry(w, h, d);
    geometries.push(geo);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = ombre;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  const ajouterCylindre = (
    rHaut: number,
    rBas: number,
    h: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    parent: THREE.Object3D = racine,
    segments = 20,
  ) => {
    const geo = new THREE.CylinderGeometry(rHaut, rBas, h, segments);
    geometries.push(geo);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  const ajouterSphere = (
    rayon: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    parent: THREE.Object3D = racine,
    ombre = true,
  ) => {
    const geo = new THREE.SphereGeometry(rayon, 14, 12);
    geometries.push(geo);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = ombre;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  const ajouterTuyau = (
    points: THREE.Vector3[],
    mat: THREE.Material,
    rayon = 0.05,
    parent: THREE.Object3D = racine,
    ombre = true,
  ) => {
    const courbe = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.12);
    const geo = new THREE.TubeGeometry(courbe, 44, rayon, 8, false);
    geometries.push(geo);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = ombre;
    parent.add(mesh);
    return mesh;
  };

  // --- Palette de matériaux physiques ---
  const matSocle = creerMateriau(0x8b7964, { rugosite: 0.85 });
  const matBoisBac = creerMateriau(0x9e7449, { rugosite: 0.8 });
  const matTerreau = creerMateriau(0x463020, { rugosite: 0.95 });
  const matTige = creerMateriau(0x3a6a2a, { rugosite: 0.78 });
  const matsFeuilles = [
    creerMateriau(0x43a047, { rugosite: 0.7 }),
    creerMateriau(0x2e7d32, { rugosite: 0.74 }),
    creerMateriau(0x66bb6a, { rugosite: 0.68 }),
  ];
  const matSubstratEnclos = creerMateriau(0x5a4030, { rugosite: 0.94 });
  const matVerre = creerMateriau(0xa8d8ff, {
    rugosite: 0.15,
    metal: 0.05,
    transparent: true,
    opacite: 0.2,
    profondeur: false,
  });
  const matEau = creerMateriau(0x3b8fd9, {
    rugosite: 0.15,
    transparent: true,
    opacite: 0.68,
    profondeur: false,
  });
  const matMetal = creerMateriau(0x687078, { rugosite: 0.35, metal: 0.75 });
  const matNoirMat = creerMateriau(0x222629, { rugosite: 0.65, metal: 0.15 });
  const matBlanc = creerMateriau(0xf2f4f2, { rugosite: 0.45 });
  const matOrange = creerMateriau(0xf57c00, { rugosite: 0.45 });
  const matBleuServo = creerMateriau(0x1565c0, { rugosite: 0.4, metal: 0.1 });
  const matRouge = creerMateriau(0xd32f2f, { rugosite: 0.4 });
  const matToile = creerMateriau(0x2c4a3a, {
    rugosite: 0.88,
    transparent: true,
    opacite: 0.84,
    profondeur: false,
  });
  const matTuyau1 = creerMateriau(0x1e88e5, { rugosite: 0.4 });
  const matTuyau2 = creerMateriau(0x42a5f5, { rugosite: 0.4 });
  const matTremie = creerMateriau(0xffb300, { rugosite: 0.42 });
  const matEsp = creerMateriau(0x1c1e2e, { rugosite: 0.55, metal: 0.1 });
  const matCapotEsp = creerMateriau(0xffffff, {
    rugosite: 0.2,
    transparent: true,
    opacite: 0.16,
    profondeur: false,
  });
  const matGoutte = creerMateriau(0x4fc3f7, { rugosite: 0.2 });
  const matGranule = creerMateriau(0xa1744a, { rugosite: 0.78 });

  // 1. Socle en bois
  ajouterBoite(11.6, 0.3, 7.4, matSocle, 0, -0.15, 0);

  // 2. Bac botanique (côté gauche : x = -2.7)
  enregistrerCliquable(
    ajouterBoite(4.4, 1.2, 4.6, matBoisBac, -2.7, 0.6, 0),
    'bac_botanique',
  );
  enregistrerCliquable(
    ajouterBoite(4.1, 0.06, 4.3, matTerreau, -2.7, 1.21, 0),
    'bac_botanique',
  );

  const positionsPlantes: [number, number][] = [
    [-3.8, -1.2],
    [-2.7, 0.2],
    [-1.6, -1.3],
    [-3.6, 1.3],
    [-1.7, 1.2],
    [-2.7, -0.35],
  ];
  positionsPlantes.forEach(([px, pz], idx) => {
    const hauteur = 0.58 + (idx % 2) * 0.26;
    enregistrerCliquable(
      ajouterCylindre(0.04, 0.05, hauteur, matTige, px, 1.22 + hauteur / 2, pz),
      'bac_botanique',
    );
    const matFeuille = matsFeuilles[idx % matsFeuilles.length];
    enregistrerCliquable(
      ajouterSphere(0.35 + (idx % 3) * 0.07, matFeuille, px, 1.28 + hauteur, pz),
      'bac_botanique',
    );
    enregistrerCliquable(
      ajouterSphere(0.22, matFeuille, px + 0.18, 1.15 + hauteur, pz + 0.12),
      'bac_botanique',
    );
  });

  // Capteur d'humidité du sol capacitif (GPIO34)
  enregistrerCliquable(
    ajouterBoite(0.28, 0.9, 0.05, matNoirMat, -3.5, 1.18, 1.4),
    'sol',
  );
  enregistrerCliquable(
    ajouterBoite(0.3, 0.24, 0.1, matOrange, -3.5, 1.72, 1.4),
    'sol',
  );

  // 3. Portique et dispositif d'ombrage motorisé (au-dessus du bac botanique)
  const poteauxOmbrage: [number, number][] = [
    [-4.9, -2.3],
    [-4.9, 2.3],
    [-0.5, -2.3],
    [-0.5, 2.3],
  ];
  poteauxOmbrage.forEach(([px, pz]) => {
    ajouterCylindre(0.06, 0.06, 3.7, matMetal, px, 1.85, pz);
  });
  ajouterBoite(4.4, 0.06, 0.06, matMetal, -2.7, 3.72, -2.3);
  ajouterBoite(4.4, 0.06, 0.06, matMetal, -2.7, 3.72, 2.3);

  // Toile d'ombrage repliée par défaut (scale.x = 0.08)
  const toileOmbrage = new THREE.Group();
  toileOmbrage.position.set(-4.9, 3.7, 0);
  toileOmbrage.scale.x = 0.08;
  racine.add(toileOmbrage);
  const toileMesh = ajouterBoite(4.4, 0.04, 4.6, matToile, 2.2, 0, 0, toileOmbrage, false);
  toileMesh.renderOrder = 3;
  enregistrerCliquable(toileMesh, 'servo_ombre');

  // Servomoteur SG90 ombrage (GPIO18) + Photorésistance LDR (GPIO35)
  enregistrerCliquable(
    ajouterBoite(0.46, 0.38, 0.34, matBleuServo, -4.9, 3.5, 2.3),
    'servo_ombre',
  );
  enregistrerCliquable(
    ajouterBoite(0.22, 0.08, 0.16, matBlanc, -4.9, 3.75, 2.3),
    'servo_ombre',
  );
  enregistrerCliquable(
    ajouterCylindre(0.12, 0.12, 0.06, matRouge, -0.5, 3.75, 2.3),
    'ldr',
  );

  // 4. Enclos d'escargots (côté droit : x = +2.7)
  enregistrerCliquable(
    ajouterBoite(4.2, 0.2, 4.4, matSubstratEnclos, 2.7, 0.1, 0),
    'enclos_escargots',
  );
  const paroisEnclos = ajouterBoite(4.4, 2.2, 4.6, matVerre, 2.7, 1.1, 0, racine, false);
  paroisEnclos.renderOrder = 2;

  const aretesEnclosGeo = new THREE.EdgesGeometry(paroisEnclos.geometry);
  geometries.push(aretesEnclosGeo);
  const aretesEnclosMat = new THREE.LineBasicMaterial({ color: 0x3b6782 });
  materiaux.push(aretesEnclosMat);
  const aretesEnclos = new THREE.LineSegments(aretesEnclosGeo, aretesEnclosMat);
  aretesEnclos.position.copy(paroisEnclos.position);
  racine.add(aretesEnclos);

  const matCorpsEscargot = creerMateriau(0xd9c9a8, { rugosite: 0.78 });
  const matCoquilleEscargot = creerMateriau(0x8d5a2b, { rugosite: 0.58 });
  const positionsEscargots: [number, number][] = [
    [1.6, -1.0],
    [3.4, 0.4],
    [2.3, 1.5],
    [3.7, -1.4],
    [1.8, 0.8],
  ];
  positionsEscargots.forEach(([ex, ez]) => {
    const escargot = new THREE.Group();
    escargot.position.set(ex, 0.28, ez);
    escargot.rotation.y = ex * 1.7;
    racine.add(escargot);

    const corps = ajouterSphere(0.15, matCorpsEscargot, 0, 0, 0, escargot);
    corps.scale.set(1.85, 0.48, 0.75);
    enregistrerCliquable(corps, 'enclos_escargots');
    enregistrerCliquable(
      ajouterSphere(0.19, matCoquilleEscargot, -0.04, 0.14, 0, escargot),
      'enclos_escargots',
    );
  });

  // Capteur DHT22 (GPIO4) sur la paroi de l'enclos
  enregistrerCliquable(
    ajouterBoite(0.32, 0.48, 0.18, matBlanc, 2.0, 1.0, 1.6),
    'dht',
  );

  // Ventilateur 5 V (GPIO25 via relais IN3)
  const palesVentilateur = new THREE.Group();
  palesVentilateur.position.set(4.95, 1.3, 0);
  racine.add(palesVentilateur);

  const carterGeo = new THREE.TorusGeometry(0.55, 0.06, 10, 26);
  geometries.push(carterGeo);
  const carterMesh = new THREE.Mesh(carterGeo, matNoirMat);
  carterMesh.rotation.y = Math.PI / 2;
  carterMesh.position.copy(palesVentilateur.position);
  carterMesh.castShadow = true;
  racine.add(carterMesh);
  enregistrerCliquable(carterMesh, 'ventilateur');

  enregistrerCliquable(
    ajouterCylindre(0.12, 0.12, 0.12, matNoirMat, 0, 0, 0, palesVentilateur),
    'ventilateur',
  );
  for (let i = 0; i < 3; i += 1) {
    const pale = ajouterBoite(0.04, 0.92, 0.18, matNoirMat, 0, 0, 0, palesVentilateur);
    pale.rotation.x = (i * Math.PI) / 3;
    enregistrerCliquable(pale, 'ventilateur');
  }

  // 5. Réservoir d'eau, 2 pompes, flotteur et tuyaux (arrière : z = -2.6)
  const cuve = ajouterBoite(2.4, 1.6, 1.2, matVerre, 0, 0.8, -2.6, racine, false);
  cuve.renderOrder = 2;
  const aretesCuveGeo = new THREE.EdgesGeometry(cuve.geometry);
  geometries.push(aretesCuveGeo);
  const aretesCuve = new THREE.LineSegments(aretesCuveGeo, aretesEnclosMat);
  aretesCuve.position.copy(cuve.position);
  racine.add(aretesCuve);

  const volumeEau = ajouterBoite(2.2, 1.0, 1.0, matEau, 0, 0.5, -2.6, racine, false);
  volumeEau.renderOrder = 1;

  // Pompes immergées + capteur à flotteur (GPIO32)
  enregistrerCliquable(
    ajouterCylindre(0.2, 0.2, 0.45, matNoirMat, -0.5, 0.45, -2.6),
    'pompe_irrig',
  );
  enregistrerCliquable(
    ajouterCylindre(0.2, 0.2, 0.45, matNoirMat, 0.5, 0.45, -2.6),
    'pompe_brume',
  );
  enregistrerCliquable(
    ajouterCylindre(0.02, 0.02, 0.65, matMetal, 0.9, 1.05, -2.6),
    'flotteur',
  );
  const flotteurEau = ajouterCylindre(0.12, 0.12, 0.1, matOrange, 0.9, 1.0, -2.6);
  enregistrerCliquable(flotteurEau, 'flotteur');

  enregistrerCliquable(
    ajouterTuyau(
      [
        new THREE.Vector3(-0.5, 0.7, -2.6),
        new THREE.Vector3(-0.5, 2.4, -2.6),
        new THREE.Vector3(-2.7, 2.6, -2.2),
        new THREE.Vector3(-2.7, 2.6, -0.2),
      ],
      matTuyau1,
    ),
    'pompe_irrig',
  );

  enregistrerCliquable(
    ajouterTuyau(
      [
        new THREE.Vector3(0.5, 0.7, -2.6),
        new THREE.Vector3(0.5, 2.8, -2.6),
        new THREE.Vector3(2.7, 2.8, -2.3),
        new THREE.Vector3(2.7, 2.8, -0.6),
        new THREE.Vector3(2.7, 2.0, -0.6),
      ],
      matTuyau2,
    ),
    'pompe_brume',
  );

  // 6. Distributeur automatique de nourriture (GPIO19)
  enregistrerCliquable(
    ajouterCylindre(0.68, 0.25, 1.0, matTremie, 2.7, 2.75, 1.2),
    'distributeur',
  );
  const trappeNourriture = new THREE.Group();
  trappeNourriture.position.set(2.45, 2.2, 1.2);
  racine.add(trappeNourriture);
  enregistrerCliquable(
    ajouterBoite(0.5, 0.05, 0.5, matNoirMat, 0.25, 0, 0, trappeNourriture),
    'distributeur',
  );
  enregistrerCliquable(
    ajouterBoite(0.46, 0.38, 0.34, matBleuServo, 3.5, 2.5, 1.2),
    'servo_food',
  );
  enregistrerCliquable(
    ajouterCylindre(0.45, 0.35, 0.12, matBlanc, 2.7, 0.26, 1.2),
    'distributeur',
  );

  // 7. Boîtier électronique (ESP32, module relais 4 canaux, alimentation 5 V / 3 A)
  const capot = ajouterBoite(4.4, 1.0, 1.1, matCapotEsp, 0, 0.5, 3.0, racine, false);
  capot.renderOrder = 2;
  const aretesCapotGeo = new THREE.EdgesGeometry(capot.geometry);
  geometries.push(aretesCapotGeo);
  const aretesCapot = new THREE.LineSegments(aretesCapotGeo, aretesEnclosMat);
  aretesCapot.position.copy(capot.position);
  racine.add(aretesCapot);

  enregistrerCliquable(
    ajouterBoite(1.1, 0.1, 0.55, matEsp, -0.9, 0.2, 3.0),
    'esp32',
  );
  enregistrerCliquable(
    ajouterBoite(0.48, 0.12, 0.34, matMetal, -0.9, 0.31, 3.0),
    'esp32',
  );

  enregistrerCliquable(
    ajouterBoite(1.5, 0.1, 0.7, matBleuServo, 0.8, 0.2, 3.0),
    'relais',
  );
  for (let i = 0; i < 4; i += 1) {
    enregistrerCliquable(
      ajouterBoite(0.28, 0.3, 0.3, matTuyau1, 0.3 + i * 0.32, 0.4, 3.0),
      'relais',
    );
  }

  enregistrerCliquable(
    ajouterBoite(0.85, 0.5, 0.52, matNoirMat, 3.5, 0.25, 3.0),
    'alim',
  );

  // 8. Gouttes d'irrigation, particules de brume et granulés de nourriture
  const gouttesIrrigation: THREE.Mesh[] = [];
  for (let i = 0; i < 14; i += 1) {
    const goutte = ajouterSphere(0.05, matGoutte, -2.7, -9, -0.2, racine, false);
    gouttesIrrigation.push(goutte);
  }

  const nombreBrume = 90;
  const positionsBrume = new Float32Array(nombreBrume * 3);
  for (let i = 0; i < nombreBrume; i += 1) {
    positionsBrume[i * 3] = 1.0 + Math.random() * 3.4;
    positionsBrume[i * 3 + 1] = 0.25 + Math.random() * 1.85;
    positionsBrume[i * 3 + 2] = -1.5 + Math.random() * 3.0;
  }
  const geoBrume = new THREE.BufferGeometry();
  geoBrume.setAttribute('position', new THREE.BufferAttribute(positionsBrume, 3));
  geometries.push(geoBrume);

  const materiauBrume = new THREE.PointsMaterial({
    color: 0xe3f2fd,
    size: 0.1,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  materiaux.push(materiauBrume);
  const particulesBrume = new THREE.Points(geoBrume, materiauBrume);
  racine.add(particulesBrume);

  const granulesNourriture: THREE.Mesh[] = [];
  for (let i = 0; i < 8; i += 1) {
    const granule = ajouterSphere(0.06, matGranule, 2.7, -9, 1.2, racine, false);
    granulesNourriture.push(granule);
  }

  // 9. Fils de câblage 3D fidèles au code couleur de diagram.json
  const groupeFils = new THREE.Group();
  groupeFils.visible = false;
  racine.add(groupeFils);

  const matFilOrange = creerMateriau(0xf57c00, { rugosite: 0.5 });
  const matFilViolet = creerMateriau(0x8e24aa, { rugosite: 0.5 });
  const matFilVert = creerMateriau(0x2e7d32, { rugosite: 0.5 });
  const matFilJaune = creerMateriau(0xfbc02d, { rugosite: 0.5 });
  const matFilBleu = creerMateriau(0x1565c0, { rugosite: 0.5 });
  const matFilPuissance = creerMateriau(0xff7043, { rugosite: 0.5 });
  const matFilRouge = creerMateriau(0xd32f2f, { rugosite: 0.5 });
  const matFilNoir = creerMateriau(0x222629, { rugosite: 0.5 });

  const connexionsFils: [THREE.Vector3, THREE.Vector3, THREE.Material, number][] = [
    [new THREE.Vector3(-1.25, 0.3, 2.85), new THREE.Vector3(-3.5, 1.0, 1.4), matFilOrange, 2.3],
    [new THREE.Vector3(-1.1, 0.3, 2.85), new THREE.Vector3(2.0, 1.0, 1.6), matFilOrange, 2.5],
    [new THREE.Vector3(-0.95, 0.3, 2.85), new THREE.Vector3(-0.5, 3.75, 2.3), matFilViolet, 4.1],
    [new THREE.Vector3(-0.8, 0.3, 2.85), new THREE.Vector3(0.9, 1.05, -2.6), matFilVert, 2.7],
    [new THREE.Vector3(-0.65, 0.3, 2.85), new THREE.Vector3(-4.9, 3.5, 2.3), matFilJaune, 3.9],
    [new THREE.Vector3(-0.55, 0.3, 2.85), new THREE.Vector3(3.5, 2.5, 1.2), matFilJaune, 3.4],
    [new THREE.Vector3(-0.5, 0.3, 3.15), new THREE.Vector3(0.3, 0.4, 3.15), matFilBleu, 0.9],
    [new THREE.Vector3(-0.4, 0.3, 3.15), new THREE.Vector3(0.62, 0.4, 3.15), matFilBleu, 0.8],
    [new THREE.Vector3(-0.3, 0.3, 3.15), new THREE.Vector3(0.94, 0.4, 3.15), matFilBleu, 0.7],
    [new THREE.Vector3(0.3, 0.4, 2.8), new THREE.Vector3(-0.5, 0.45, -2.6), matFilPuissance, 3.0],
    [new THREE.Vector3(0.62, 0.4, 2.8), new THREE.Vector3(0.5, 0.45, -2.6), matFilPuissance, 3.1],
    [new THREE.Vector3(0.94, 0.4, 2.8), new THREE.Vector3(4.95, 1.3, 0), matFilPuissance, 3.2],
    [new THREE.Vector3(3.5, 0.5, 3.0), new THREE.Vector3(1.4, 0.3, 3.1), matFilRouge, 1.3],
    [new THREE.Vector3(3.7, 0.5, 3.0), new THREE.Vector3(1.5, 0.3, 3.1), matFilNoir, 1.2],
    [new THREE.Vector3(3.5, 0.5, 2.9), new THREE.Vector3(3.5, 2.5, 1.2), matFilRouge, 1.6],
  ];

  connexionsFils.forEach(([depart, arrivee, materiau, hauteur]) => {
    ajouterTuyau(
      [
        depart,
        new THREE.Vector3(depart.x, hauteur, depart.z),
        new THREE.Vector3(arrivee.x, hauteur, arrivee.z),
        arrivee,
      ],
      materiau,
      0.028,
      groupeFils,
      false,
    );
  });

  // 10. Liste des étiquettes 3D des 13 composants
  const etiquettes: EtiquetteComposant[] = [
    { id: 'esp32', nom: 'ESP32 DevKit V1', broche: 'Cerveau', position: new THREE.Vector3(-0.9, 0.55, 3.0) },
    { id: 'relais', nom: 'Relais 4 canaux', broche: 'G25-G27', position: new THREE.Vector3(0.8, 0.65, 3.0) },
    { id: 'alim', nom: 'Alim. 5 V / 3 A', broche: 'Externe', position: new THREE.Vector3(3.5, 0.65, 3.0) },
    { id: 'sol', nom: 'Capteur sol', broche: 'GPIO34', position: new THREE.Vector3(-3.5, 1.95, 1.4) },
    { id: 'dht', nom: 'DHT22', broche: 'GPIO4', position: new THREE.Vector3(2.0, 1.35, 1.6) },
    { id: 'ldr', nom: 'LDR + 10 kΩ', broche: 'GPIO35', position: new THREE.Vector3(-0.5, 3.95, 2.3) },
    { id: 'flotteur', nom: 'Flotteur eau', broche: 'GPIO32', position: new THREE.Vector3(0.9, 1.45, -2.6) },
    { id: 'p_irr', nom: 'Pompe irrigation', broche: 'IN1 · G26', position: new THREE.Vector3(-0.5, 0.85, -2.6) },
    { id: 'p_bru', nom: 'Pompe brumisation', broche: 'IN2 · G27', position: new THREE.Vector3(0.5, 0.85, -2.6) },
    { id: 'vent', nom: 'Ventilateur', broche: 'IN3 · G25', position: new THREE.Vector3(4.95, 1.95, 0) },
    { id: 's_omb', nom: 'Servo ombrage', broche: 'GPIO18', position: new THREE.Vector3(-4.9, 3.95, 2.3) },
    { id: 's_nou', nom: 'Servo nourriture', broche: 'GPIO19', position: new THREE.Vector3(3.5, 2.85, 1.2) },
    { id: 'dist', nom: 'Distributeur', broche: 'Mangeoire', position: new THREE.Vector3(2.7, 3.4, 1.2) },
  ];

  const nettoyerRessources = () => {
    geometries.forEach((g) => g.dispose());
    materiaux.forEach((m) => m.dispose());
  };

  return {
    racine,
    toileOmbrage,
    palesVentilateur,
    trappeNourriture,
    volumeEau,
    flotteurEau,
    gouttesIrrigation,
    particulesBrume,
    materiauBrume,
    positionsBrume,
    granulesNourriture,
    groupeFils,
    etiquettes,
    objetsCliquables,
    nettoyerRessources,
  };
}
