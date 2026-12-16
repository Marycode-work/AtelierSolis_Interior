import * as THREE from 'three';
import gsap from 'gsap';
import {
  createTravertineTextures,
  createPlasterTexture,
  createFloorTileTextures,
  createBoucleTextures,
  createRugTexture,
  createArtworkTexture,
  createLandscapeBackdropTexture,
} from './ProceduralTextures.js';

/**
 * Immersive 3D Luxury House Interior Salon
 * Features a sunlit architectural living room with panoramic steel-mullion windows,
 * sheer ivory drapes, circular woven rug, curved boucle sofa, arched bronze floor lamp,
 * travertine drum table, and a sweeping sculptural spiral plaster staircase rising into a ceiling oculus.
 */
export class HeroExperience {
  constructor(container, options = {}) {
    this.container = container;
    this.onAngleChange = options.onAngleChange || (() => {});
    this.onObjectSelect = options.onObjectSelect || (() => {});
    this.onLoaded = options.onLoaded || (() => {});

    this.isMobile = window.innerWidth < 768;
    this.prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.dustPoints = null;
    this.rafId = null;
    this.isPaused = false;
    this.isEntered = false;

    // 360° interior orbital rotation state (starts framing the signature reference composition)
    this.orbitAngle = 0.06;
    this.angularVelocity = 0;
    this.baseAutoSpeed = this.prefersReducedMotion ? 0 : 0.062;
    this.isDragging = false;
    this.dragStartX = 0;
    this.lastPointerX = 0;
    this.pointerMoved = false;

    // Mouse parallax
    this.mouseNDC = new THREE.Vector2(0, 0);
    this.parallaxTarget = new THREE.Vector2(0, 0);

    // Camera choreography state
    this.camState = {
      orbitRadius: this.isMobile ? 6.6 : 5.9,
      camY: 4.8, // Starts elevated near the oculus for the entry descent
      lookX: 0.2,
      lookY: 1.55,
      lookZ: -0.4,
      scrollOffset: 0,
    };

    this.activeFocus = 'overview';
    this.raycaster = new THREE.Raycaster();
    this.interactiveGroups = [];
    this.clock = new THREE.Clock();

    this.init();
  }

  init() {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#EFE7D8');
    this.scene.fog = new THREE.FogExp2('#E8DFCF', 0.014);

    this.camera = new THREE.PerspectiveCamera(this.isMobile ? 54 : 44, width / height, 0.1, 80);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isMobile,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this.isMobile ? 1.5 : 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;

    this.container.appendChild(this.renderer.domElement);

    this.buildMaterials();
    this.buildLighting();
    this.buildArchitecturalShell();
    this.buildSpiralStaircase();
    this.buildLivingRoomEnsemble();
    this.buildDustMotes();
    this.bindEvents();
    this.startLoop();

    requestAnimationFrame(() => {
      this.onLoaded();
    });
  }

  buildMaterials() {
    const travertine = createTravertineTextures(2, 2);
    const plaster = createPlasterTexture(3, 2, '#D7CCB9');
    const floorTex = createFloorTileTextures(6, 6);
    const boucle = createBoucleTextures(6, 6);
    const rugTex = createRugTexture();
    const artTex = createArtworkTexture();
    const skyTex = createLandscapeBackdropTexture();

    this.mats = {
      plaster: new THREE.MeshStandardMaterial({
        map: plaster,
        roughness: 0.88,
        metalness: 0.02,
      }),
      plasterWarm: new THREE.MeshStandardMaterial({
        map: createPlasterTexture(2, 2, '#E5DCCB'),
        roughness: 0.84,
        metalness: 0.02,
      }),
      floor: new THREE.MeshStandardMaterial({
        map: floorTex.map,
        roughnessMap: floorTex.roughnessMap,
        roughness: 0.42,
        metalness: 0.06,
      }),
      travertine: new THREE.MeshStandardMaterial({
        map: travertine.map,
        bumpMap: travertine.bumpMap,
        bumpScale: 0.03,
        roughness: 0.62,
        metalness: 0.04,
      }),
      boucle: new THREE.MeshStandardMaterial({
        map: boucle.map,
        bumpMap: boucle.bumpMap,
        bumpScale: 0.045,
        roughness: 0.95,
        metalness: 0.0,
      }),
      rug: new THREE.MeshStandardMaterial({
        map: rugTex,
        roughness: 0.96,
        metalness: 0.0,
      }),
      bronzeDark: new THREE.MeshStandardMaterial({
        color: '#2A231D',
        roughness: 0.36,
        metalness: 0.78,
      }),
      bronzeWarm: new THREE.MeshStandardMaterial({
        color: '#8C704E',
        roughness: 0.28,
        metalness: 0.86,
      }),
      walnutDark: new THREE.MeshStandardMaterial({
        color: '#3A2E25',
        roughness: 0.68,
        metalness: 0.08,
      }),
      curtain: new THREE.MeshStandardMaterial({
        color: '#F3ECE0',
        roughness: 0.9,
        transparent: true,
        opacity: 0.86,
        side: THREE.DoubleSide,
      }),
      art: new THREE.MeshStandardMaterial({
        map: artTex,
        roughness: 0.82,
      }),
      skyBackdrop: new THREE.MeshBasicMaterial({
        map: skyTex,
        side: THREE.BackSide,
      }),
      glass: new THREE.MeshPhysicalMaterial({
        color: '#FAF5EB',
        transparent: true,
        opacity: 0.14,
        roughness: 0.08,
        metalness: 0.1,
      }),
      foliage: new THREE.MeshStandardMaterial({
        color: '#4F5642',
        roughness: 0.85,
      }),
    };
  }

  buildLighting() {
    // Warm architectural daylight fill
    const hemi = new THREE.HemisphereLight('#FFF8EC', '#8A7B68', 1.15);
    this.scene.add(hemi);

    // Golden-hour sunlight streaming diagonally through the left panoramic windows
    const sun = new THREE.DirectionalLight('#FFEED4', 2.85);
    sun.position.set(-14, 7.5, -2.5);
    sun.target.position.set(1.5, 0, 0);
    sun.castShadow = true;
    const shadowSize = this.isMobile ? 1024 : 2048;
    sun.shadow.mapSize.set(shadowSize, shadowSize);
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 36;
    const d = 12;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0005;
    this.scene.add(sun);
    this.scene.add(sun.target);

    // Soft daylight pouring down through the spiral staircase ceiling oculus
    const oculusLight = new THREE.SpotLight('#FFF4DF', 2.4, 22, Math.PI / 3.4, 0.55, 1.2);
    oculusLight.position.set(2.5, 8.8, -1.8);
    oculusLight.target.position.set(2.2, 0.4, -1.5);
    this.scene.add(oculusLight);
    this.scene.add(oculusLight.target);

    // Gentle warm interior bounce near gallery artwork
    const fill = new THREE.PointLight('#F8E6CA', 1.1, 18, 1.5);
    fill.position.set(0.5, 3.8, -2.0);
    this.scene.add(fill);
  }

  buildArchitecturalShell() {
    // 1. Exterior Sunlit Garden Sky Cyclorama (seen outside panoramic windows)
    const skyCylinder = new THREE.Mesh(
      new THREE.CylinderGeometry(17.5, 17.5, 14, 48, 1, true),
      this.mats.skyBackdrop
    );
    skyCylinder.position.y = 4.5;
    skyCylinder.rotation.y = Math.PI * 0.42;
    this.scene.add(skyCylinder);

    // 2. Honed Limestone Tile Floor
    const floor = new THREE.Mesh(new THREE.CircleGeometry(13.5, 72), this.mats.floor);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);

    // 3. Ceiling Slab with Circular Mezzanine Oculus Cutout over Spiral Staircase
    const ceilingShape = new THREE.Shape();
    ceilingShape.absarc(0, 0, 12.6, 0, Math.PI * 2, false);
    const oculusHole = new THREE.Path();
    // Centered at x = 2.4, z = -1.6 (remember shape Y maps to -Z when rotated -PI/2)
    oculusHole.absarc(2.4, 1.6, 3.05, 0, Math.PI * 2, true);
    ceilingShape.holes.push(oculusHole);

    const ceilingGeo = new THREE.ExtrudeGeometry(ceilingShape, {
      depth: 0.42,
      bevelEnabled: false,
      curveSegments: 48,
    });
    const ceiling = new THREE.Mesh(ceilingGeo, this.mats.plaster);
    ceiling.rotation.x = -Math.PI / 2;
    ceiling.position.y = 5.95;
    ceiling.receiveShadow = true;
    ceiling.castShadow = true;
    this.scene.add(ceiling);

    // Upper mezzanine fluted ring visible inside the oculus opening
    const mezzanineWall = new THREE.Mesh(
      new THREE.CylinderGeometry(3.08, 3.08, 2.4, 48, 1, true),
      this.mats.plasterWarm
    );
    mezzanineWall.material = this.mats.plasterWarm.clone();
    mezzanineWall.material.side = THREE.DoubleSide;
    mezzanineWall.position.set(2.4, 7.2, -1.6);
    this.scene.add(mezzanineWall);

    // Soft glowing skylight cap at top of oculus drum
    const skylightCap = new THREE.Mesh(
      new THREE.CircleGeometry(3.2, 48),
      new THREE.MeshBasicMaterial({ color: '#FAF2E3' })
    );
    skylightCap.rotation.x = Math.PI / 2;
    skylightCap.position.set(2.4, 8.35, -1.6);
    this.scene.add(skylightCap);

    // 4. Curved Perimeter Walls (Leaving Panoramic Window Bay Open on the West/Left)
    // Open window span: roughly from angle 2.15 rad to 4.15 rad (around -X axis)
    const wallRadius = 11.4;
    const solidWallArc = Math.PI * 2 - 2.0; // ~245 deg solid architectural perimeter
    const solidWall = new THREE.Mesh(
      new THREE.CylinderGeometry(wallRadius, wallRadius, 6.2, 64, 1, true, -0.95, solidWallArc),
      this.mats.plaster
    );
    solidWall.material = this.mats.plaster.clone();
    solidWall.material.side = THREE.BackSide;
    solidWall.position.y = 3.05;
    solidWall.receiveShadow = true;
    this.scene.add(solidWall);

    // 5. Left Panoramic Black-Steel Window Wall & Sheer Ivory Curtains
    const windowStart = Math.PI - 0.95;
    const windowSpan = 1.95;
    const bayCount = 7;

    // Glass arc
    const glassArc = new THREE.Mesh(
      new THREE.CylinderGeometry(wallRadius - 0.08, wallRadius - 0.08, 5.9, 32, 1, true, windowStart, windowSpan),
      this.mats.glass
    );
    glassArc.material.side = THREE.DoubleSide;
    glassArc.position.y = 2.95;
    this.scene.add(glassArc);

    // Steel vertical mullions casting crisp architectural shadows
    for (let i = 0; i <= bayCount; i++) {
      const theta = windowStart + (i / bayCount) * windowSpan;
      const mx = Math.sin(theta) * (wallRadius - 0.12);
      const mz = Math.cos(theta) * (wallRadius - 0.12);
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.11, 6.0, 0.16), this.mats.bronzeDark);
      mullion.position.set(mx, 3.0, mz);
      mullion.rotation.y = theta;
      mullion.castShadow = true;
      this.scene.add(mullion);
    }

    // Top & bottom window transoms
    const transomTop = new THREE.Mesh(
      new THREE.TorusGeometry(wallRadius - 0.1, 0.09, 8, 48, windowSpan),
      this.mats.bronzeDark
    );
    transomTop.rotation.x = Math.PI / 2;
    transomTop.rotation.z = Math.PI / 2 - (windowStart + windowSpan);
    transomTop.position.y = 5.88;
    this.scene.add(transomTop);

    // Sheer Flowing Ivory Drapes flanking both ends of the panoramic window bay
    this.buildCurtainCluster(windowStart + 0.04, 0.28, wallRadius - 0.42);
    this.buildCurtainCluster(windowStart + windowSpan - 0.32, 0.28, wallRadius - 0.42);

    // 6. Framed Minimalist Plaster Diptych Artwork on Back Wall
    const artGroup = new THREE.Group();
    artGroup.position.set(-0.2, 2.95, -9.85);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.65, 0.08), this.mats.walnutDark);
    frame.castShadow = true;
    artGroup.add(frame);

    const canvasMesh = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 2.45), this.mats.art);
    canvasMesh.position.z = 0.05;
    artGroup.add(canvasMesh);
    this.scene.add(artGroup);

    // Architectural dark bronze wall paneling on far right wall + bronze totem sculpture on plinth
    const panelGroup = new THREE.Group();
    panelGroup.position.set(8.6, 3.0, -4.6);
    panelGroup.rotation.y = -Math.PI / 3;
    const panelWall = new THREE.Mesh(new THREE.BoxGeometry(5.6, 6.0, 0.18), this.mats.walnutDark);
    panelWall.receiveShadow = true;
    panelGroup.add(panelWall);
    this.scene.add(panelGroup);

    // Sculptural Bronze Amphora on Travertine Plinth (far right detail from reference)
    const totemGroup = new THREE.Group();
    totemGroup.position.set(6.8, 0, -3.2);
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.05, 0.68), this.mats.travertine);
    plinth.position.y = 0.525;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    totemGroup.add(plinth);

    const amphoraPts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.16, 0),
      new THREE.Vector2(0.24, 0.35),
      new THREE.Vector2(0.2, 0.72),
      new THREE.Vector2(0.08, 0.92),
      new THREE.Vector2(0.15, 1.08),
    ];
    const amphora = new THREE.Mesh(new THREE.LatheGeometry(amphoraPts, 28), this.mats.bronzeWarm);
    amphora.position.y = 1.05;
    amphora.castShadow = true;
    totemGroup.add(amphora);
    this.scene.add(totemGroup);

    // 7. South-Side Monolithic Limestone Hearth & Architectural Shelving (completes 360° room)
    const hearthGroup = new THREE.Group();
    hearthGroup.position.set(0.4, 0, 9.7);
    hearthGroup.rotation.y = Math.PI;
    const hearthBlock = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.45, 0.95), this.mats.travertine);
    hearthBlock.position.y = 0.725;
    hearthBlock.castShadow = true;
    hearthBlock.receiveShadow = true;
    hearthGroup.add(hearthBlock);

    const chimneyBreast = new THREE.Mesh(new THREE.BoxGeometry(2.3, 4.6, 0.72), this.mats.plasterWarm);
    chimneyBreast.position.set(0, 3.7, -0.1);
    chimneyBreast.castShadow = true;
    hearthGroup.add(chimneyBreast);

    const firebox = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.55, 0.5), this.mats.bronzeDark);
    firebox.position.set(0, 0.52, 0.25);
    hearthGroup.add(firebox);
    this.scene.add(hearthGroup);
  }

  buildCurtainCluster(startAngle, arcSpan, radius) {
    const folds = 12;
    for (let i = 0; i < folds; i++) {
      const theta = startAngle + (i / folds) * arcSpan;
      const x = Math.sin(theta) * radius;
      const z = Math.cos(theta) * radius;
      const pleat = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 5.95, 10), this.mats.curtain);
      pleat.position.set(x, 2.975, z);
      pleat.scale.set(1, 1, 0.55);
      pleat.rotation.y = theta;
      pleat.castShadow = true;
      this.scene.add(pleat);
    }
  }

  buildSpiralStaircase() {
    const stairGroup = new THREE.Group();
    stairGroup.position.set(2.4, 0, -1.6);
    stairGroup.userData.objectId = 'staircase';

    const steps = 24;
    const innerR = 1.65;
    const outerR = 3.05;
    const totalHeight = 6.0;
    const startAngle = Math.PI * 0.48;
    const totalSweep = Math.PI * 1.42;

    const innerPts = [];
    const outerPts = [];

    for (let i = 0; i < steps; i++) {
      const t = i / (steps - 1);
      const angle = startAngle - t * totalSweep;
      const y = t * totalHeight;

      const midR = (innerR + outerR) / 2;
      const treadWidth = outerR - innerR;
      const treadDepth = (midR * totalSweep) / steps + 0.14;

      const tread = new THREE.Mesh(
        new THREE.BoxGeometry(treadWidth, 0.22, treadDepth),
        this.mats.plasterWarm
      );
      tread.position.set(Math.cos(angle) * midR, y + 0.11, Math.sin(angle) * midR);
      tread.rotation.y = -angle;
      tread.castShadow = true;
      tread.receiveShadow = true;
      stairGroup.add(tread);

      innerPts.push(new THREE.Vector3(Math.cos(angle) * innerR, y + 0.72, Math.sin(angle) * innerR));
      outerPts.push(new THREE.Vector3(Math.cos(angle) * outerR, y + 0.72, Math.sin(angle) * outerR));
    }

    // Sweeping Sculptural Ribbon Balustrades (Inner & Outer)
    const innerCurve = new THREE.CatmullRomCurve3(innerPts);
    const outerCurve = new THREE.CatmullRomCurve3(outerPts);

    const railGeoInner = new THREE.TubeGeometry(innerCurve, 64, 0.08, 10, false);
    const railInner = new THREE.Mesh(railGeoInner, this.mats.plasterWarm);
    railInner.scale.set(1, 5.2, 1);
    railInner.position.y = -3.0;
    railInner.castShadow = true;
    stairGroup.add(railInner);

    // Use ribbon-like extruded balustrades cleanly via smooth stacked tube sweeps
    for (let offset = -0.45; offset <= 0.45; offset += 0.15) {
      const ribbonIn = new THREE.Mesh(
        new THREE.TubeGeometry(innerCurve, 56, 0.09, 8, false),
        this.mats.plasterWarm
      );
      ribbonIn.position.y = offset;
      ribbonIn.castShadow = true;
      ribbonIn.receiveShadow = true;
      stairGroup.add(ribbonIn);

      const ribbonOut = new THREE.Mesh(
        new THREE.TubeGeometry(outerCurve, 56, 0.09, 8, false),
        this.mats.plasterWarm
      );
      ribbonOut.position.y = offset;
      ribbonOut.castShadow = true;
      ribbonOut.receiveShadow = true;
      stairGroup.add(ribbonOut);
    }

    this.tagChildren(stairGroup, 'staircase');
    this.scene.add(stairGroup);
    this.interactiveGroups.push(stairGroup);
  }

  buildLivingRoomEnsemble() {
    // 1. Large Circular Woven Rug anchoring the center salon
    const rug = new THREE.Mesh(new THREE.CylinderGeometry(4.15, 4.18, 0.03, 72), this.mats.rug);
    rug.position.set(-0.35, 0.015, -0.3);
    rug.receiveShadow = true;
    this.scene.add(rug);

    // 2. PIECE 01: Curved Boucle Sofa + Ottoman Pouf + Travertine Drum Coffee Table
    const loungeGroup = new THREE.Group();
    loungeGroup.userData.objectId = 'lounge';

    // Curved crescent sofa seat segments arranged along an arc
    const sofaArcCount = 11;
    for (let i = 0; i < sofaArcCount; i++) {
      const t = (i / (sofaArcCount - 1) - 0.5) * 1.35;
      const r = 2.05;
      const sx = Math.sin(t) * r + 0.15;
      const sz = -Math.cos(t) * r - 0.25;

      // Plush seat cushion
      const seatSeg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.46, 0.44, 0.42, 24),
        this.mats.boucle
      );
      seatSeg.position.set(sx, 0.24, sz);
      seatSeg.scale.set(1.05, 1, 1.12);
      seatSeg.castShadow = true;
      seatSeg.receiveShadow = true;
      loungeGroup.add(seatSeg);

      // Curved wraparound bolster backrest
      const backX = Math.sin(t) * (r + 0.38) + 0.15;
      const backZ = -Math.cos(t) * (r + 0.38) - 0.25;
      const backSeg = new THREE.Mesh(new THREE.SphereGeometry(0.36, 20, 18), this.mats.boucle);
      backSeg.position.set(backX, 0.58, backZ);
      backSeg.scale.set(1.05, 1.15, 0.92);
      backSeg.castShadow = true;
      backSeg.receiveShadow = true;
      loungeGroup.add(backSeg);
    }

    // Detached Organic Boucle Ottoman Pouf on right end of sofa
    const pouf = new THREE.Mesh(new THREE.SphereGeometry(0.54, 28, 22), this.mats.boucle);
    pouf.position.set(1.65, 0.28, -0.7);
    pouf.scale.set(1.15, 0.62, 1.0);
    pouf.castShadow = true;
    pouf.receiveShadow = true;
    loungeGroup.add(pouf);

    // Sculpted Boucle Lounge Armchair on left side of rug
    const chairGroup = new THREE.Group();
    chairGroup.position.set(-2.55, 0, 0.25);
    chairGroup.rotation.y = 0.72;
    const chairSeat = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.48, 0.42, 28), this.mats.boucle);
    chairSeat.position.y = 0.23;
    chairSeat.castShadow = true;
    chairSeat.receiveShadow = true;
    chairGroup.add(chairSeat);
    const chairBack = new THREE.Mesh(new THREE.SphereGeometry(0.52, 24, 20), this.mats.boucle);
    chairBack.position.set(0, 0.58, -0.22);
    chairBack.scale.set(1.08, 1.0, 0.78);
    chairBack.castShadow = true;
    chairGroup.add(chairBack);
    loungeGroup.add(chairGroup);

    // Low Monolithic Travertine Drum Coffee Table
    const tableDrum = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 0.95, 0.42, 48),
      this.mats.travertine
    );
    tableDrum.position.set(-0.2, 0.22, -0.45);
    tableDrum.castShadow = true;
    tableDrum.receiveShadow = true;
    loungeGroup.add(tableDrum);

    // Ceramic Bronze Vase + Organic Foliage Branches on Table
    const vasePts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.11, 0),
      new THREE.Vector2(0.18, 0.14),
      new THREE.Vector2(0.14, 0.28),
      new THREE.Vector2(0.06, 0.34),
      new THREE.Vector2(0.08, 0.39),
    ];
    const vase = new THREE.Mesh(new THREE.LatheGeometry(vasePts, 24), this.mats.bronzeDark);
    vase.position.set(-0.52, 0.43, -0.35);
    vase.castShadow = true;
    loungeGroup.add(vase);

    // Botanical stems & leaves
    for (let b = 0; b < 6; b++) {
      const ang = (b / 6) * Math.PI * 2;
      const branch = new THREE.Mesh(
        new THREE.CylinderGeometry(0.008, 0.012, 0.65, 6),
        this.mats.walnutDark
      );
      branch.position.set(-0.52 + Math.cos(ang) * 0.08, 0.96, -0.35 + Math.sin(ang) * 0.08);
      branch.rotation.z = Math.cos(ang) * 0.35;
      branch.rotation.x = Math.sin(ang) * 0.35;
      loungeGroup.add(branch);

      for (let l = 0; l < 4; l++) {
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), this.mats.foliage);
        leaf.scale.set(1.2, 0.4, 0.8);
        leaf.position.set(
          -0.52 + Math.cos(ang) * (0.14 + l * 0.04),
          0.92 + l * 0.11,
          -0.35 + Math.sin(ang) * (0.14 + l * 0.04)
        );
        loungeGroup.add(leaf);
      }
    }

    // Stacked architectural linen books on table
    const book1 = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.045, 0.26), this.mats.plasterWarm);
    book1.position.set(0.15, 0.45, -0.45);
    book1.rotation.y = 0.25;
    book1.castShadow = true;
    loungeGroup.add(book1);

    this.tagChildren(loungeGroup, 'lounge');
    this.scene.add(loungeGroup);
    this.interactiveGroups.push(loungeGroup);

    // 3. PIECE 03: Sweeping Arched Black-Bronze Dome Floor Lamp
    const lampGroup = new THREE.Group();
    lampGroup.userData.objectId = 'luminaire';

    const lampBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.26, 0.08, 28),
      this.mats.bronzeDark
    );
    lampBase.position.set(-3.45, 0.04, -0.65);
    lampBase.castShadow = true;
    lampGroup.add(lampBase);

    const arcCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-3.45, 0.08, -0.65),
      new THREE.Vector3(-3.48, 1.65, -0.58),
      new THREE.Vector3(-3.05, 2.55, -0.35),
      new THREE.Vector3(-2.35, 2.38, -0.08),
    ]);
    const stem = new THREE.Mesh(new THREE.TubeGeometry(arcCurve, 36, 0.022, 10, false), this.mats.bronzeDark);
    stem.castShadow = true;
    lampGroup.add(stem);

    // Dome shade
    const domeGeo = new THREE.SphereGeometry(0.34, 32, 18, 0, Math.PI * 2, 0, Math.PI * 0.54);
    const dome = new THREE.Mesh(domeGeo, this.mats.bronzeDark);
    dome.position.set(-2.35, 2.18, -0.08);
    dome.castShadow = true;
    lampGroup.add(dome);

    // Warm luminous diffuser inside dome
    const glowCap = new THREE.Mesh(
      new THREE.CircleGeometry(0.32, 24),
      new THREE.MeshBasicMaterial({ color: '#FFF0D2' })
    );
    glowCap.rotation.x = Math.PI / 2;
    glowCap.position.set(-2.35, 2.16, -0.08);
    lampGroup.add(glowCap);

    // Real warm reading spotlight
    const lampSpot = new THREE.PointLight('#FFE2B3', 1.65, 5.5, 1.7);
    lampSpot.position.set(-2.35, 1.98, -0.08);
    lampGroup.add(lampSpot);

    this.tagChildren(lampGroup, 'luminaire');
    this.scene.add(lampGroup);
    this.interactiveGroups.push(lampGroup);
  }

  tagChildren(group, id) {
    group.traverse((child) => {
      child.userData.objectId = id;
    });
  }

  buildDustMotes() {
    const count = this.isMobile ? 75 : 170;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 0.8 + Math.random() * 6.5;
      const theta = Math.random() * Math.PI * 2;
      positions[i * 3] = Math.cos(theta) * r;
      positions[i * 3 + 1] = 0.7 + Math.random() * 4.4;
      positions[i * 3 + 2] = Math.sin(theta) * r;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
      color: '#FFF4DC',
      size: 0.042,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });

    this.dustPoints = new THREE.Points(geo, mat);
    this.scene.add(this.dustPoints);
  }

  bindEvents() {
    this._onResize = () => {
      if (!this.renderer || !this.camera) return;
      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;
      this.isMobile = w < 768;
      this.camera.fov = this.isMobile ? 54 : 44;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    };
    window.addEventListener('resize', this._onResize);

    const dom = this.container;

    this._onPointerDown = (e) => {
      this.isDragging = true;
      this.pointerMoved = false;
      this.dragStartX = e.clientX;
      this.lastPointerX = e.clientX;
      dom.classList.add('is-dragging');
    };

    this._onPointerMove = (e) => {
      const rect = dom.getBoundingClientRect();
      this.mouseNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.mouseNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (this.isDragging) {
        const dx = e.clientX - this.lastPointerX;
        if (Math.abs(e.clientX - this.dragStartX) > 4) {
          this.pointerMoved = true;
        }
        this.angularVelocity = -dx * 0.0045;
        this.orbitAngle -= dx * 0.0045;
        this.lastPointerX = e.clientX;
      }
    };

    this._onPointerUp = (e) => {
      if (this.isDragging && !this.pointerMoved) {
        const rect = dom.getBoundingClientRect();
        const clickNDC = new THREE.Vector2(
          ((e.clientX - rect.left) / rect.width) * 2 - 1,
          -((e.clientY - rect.top) / rect.height) * 2 + 1
        );
        this.raycaster.setFromCamera(clickNDC, this.camera);
        const hits = this.raycaster.intersectObjects(this.interactiveGroups, true);
        if (hits.length > 0) {
          const hitId = hits[0].object.userData.objectId;
          if (hitId) {
            this.focusObject(hitId);
            this.onObjectSelect(hitId);
          }
        }
      }
      this.isDragging = false;
      dom.classList.remove('is-dragging');
    };

    dom.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
  }

  /**
   * Smooth cinematic descent from the ceiling oculus into the signature living salon framing
   */
  playIntro() {
    this.isEntered = true;
    const targetRadius = this.isMobile ? 6.6 : 5.95;

    gsap.to(this.camState, {
      orbitRadius: targetRadius,
      camY: this.isMobile ? 2.15 : 1.92,
      lookX: 0.25,
      lookY: 1.48,
      lookZ: -0.65,
      duration: this.prefersReducedMotion ? 0.1 : 2.35,
      ease: 'power3.out',
    });

    gsap.to(this, {
      orbitAngle: 0.08,
      duration: this.prefersReducedMotion ? 0.1 : 2.35,
      ease: 'power2.out',
    });
  }

  /**
   * Smooth GSAP camera glide to inspect architectural zones in the house interior
   */
  focusObject(id) {
    this.activeFocus = id;
    const baseRadius = this.isMobile ? 6.6 : 5.95;
    const baseY = this.isMobile ? 2.15 : 1.92;

    if (id === 'overview') {
      gsap.to(this.camState, {
        orbitRadius: baseRadius,
        camY: baseY,
        lookX: 0.25,
        lookY: 1.48,
        lookZ: -0.65,
        duration: 1.45,
        ease: 'power3.inOut',
      });
      return;
    }

    const targets = {
      lounge: {
        angle: 0.28,
        orbitRadius: 4.15,
        camY: 1.45,
        lookX: -0.2,
        lookY: 0.65,
        lookZ: -0.5,
      },
      staircase: {
        angle: -0.55,
        orbitRadius: 5.2,
        camY: 1.85,
        lookX: 2.25,
        lookY: 2.85,
        lookZ: -1.45,
      },
      luminaire: {
        angle: 0.85,
        orbitRadius: 4.35,
        camY: 1.55,
        lookX: -2.45,
        lookY: 1.45,
        lookZ: -0.15,
      },
    };

    const t = targets[id];
    if (!t) return;

    const currentNorm = ((this.orbitAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    const targetNorm = ((t.angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    let delta = targetNorm - currentNorm;
    if (delta > Math.PI) delta -= Math.PI * 2;
    if (delta < -Math.PI) delta += Math.PI * 2;

    this.angularVelocity = 0;

    gsap.to(this, {
      orbitAngle: this.orbitAngle + delta,
      duration: 1.5,
      ease: 'power3.inOut',
    });

    gsap.to(this.camState, {
      orbitRadius: t.orbitRadius,
      camY: t.camY,
      lookX: t.lookX,
      lookY: t.lookY,
      lookZ: t.lookZ,
      duration: 1.5,
      ease: 'power3.inOut',
    });
  }

  /**
   * Scroll-driven gentle forward push into the living room as user scrolls to Section 02
   */
  setScrollProgress(progress) {
    const p = Math.max(0, Math.min(1, progress));
    this.camState.scrollOffset = p * 2.2;
  }

  setPaused(paused) {
    this.isPaused = paused;
  }

  startLoop() {
    const tick = () => {
      this.rafId = requestAnimationFrame(tick);
      if (this.isPaused) return;

      const dt = Math.min(this.clock.getDelta(), 0.05);
      const elapsed = this.clock.getElapsedTime();

      if (!this.isDragging) {
        const autoFactor = this.activeFocus === 'overview' ? 1 : 0.12;
        this.orbitAngle += (this.baseAutoSpeed * autoFactor + this.angularVelocity) * dt * 60 * 0.016;
        this.angularVelocity *= 0.93;
      }

      const deg = (((this.orbitAngle * 180) / Math.PI) % 360 + 360) % 360;
      this.onAngleChange(Math.round(deg));

      const parallaxStrength = this.isMobile ? 0.14 : 0.42;
      this.parallaxTarget.x += (this.mouseNDC.x * parallaxStrength - this.parallaxTarget.x) * 0.05;
      this.parallaxTarget.y += (this.mouseNDC.y * (parallaxStrength * 0.4) - this.parallaxTarget.y) * 0.05;

      if (this.dustPoints && !this.prefersReducedMotion) {
        this.dustPoints.rotation.y = elapsed * 0.02;
      }

      const r = Math.max(2.2, this.camState.orbitRadius - this.camState.scrollOffset);
      const camX = this.camState.lookX + Math.sin(this.orbitAngle) * r + this.parallaxTarget.x;
      const camZ = this.camState.lookZ + Math.cos(this.orbitAngle) * r;
      const camY = this.camState.camY + this.parallaxTarget.y + this.camState.scrollOffset * 0.28;

      this.camera.position.set(camX, camY, camZ);
      this.camera.lookAt(this.camState.lookX, this.camState.lookY, this.camState.lookZ);
      this.renderer.render(this.scene, this.camera);
    };

    tick();
  }

  dispose() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    if (this.renderer) {
      this.renderer.dispose();
    }
  }
}
