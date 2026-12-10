import * as THREE from 'three';
import gsap from 'gsap';
import {
  createTravertineTextures,
  createPlasterTexture,
  createBoucleTextures,
} from './ProceduralTextures.js';

/**
 * Immersive 3D Architectural Rotunda & Rotating Interior Showroom
 * Inspired by the spatial 360° showroom mechanics of The Quarry House.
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
    this.turntable = null;
    this.dustPoints = null;
    this.rafId = null;
    this.isPaused = false;
    this.isEntered = false;

    // Rotation & Interaction state
    this.rotationY = 0.4;
    this.angularVelocity = 0;
    this.baseAutoSpeed = this.prefersReducedMotion ? 0 : 0.11;
    this.isDragging = false;
    this.dragStartX = 0;
    this.lastPointerX = 0;
    this.pointerMoved = false;

    // Mouse parallax
    this.mouseNDC = new THREE.Vector2(0, 0);
    this.parallaxTarget = new THREE.Vector2(0, 0);

    // Camera choreography state (animated by GSAP)
    this.camState = {
      x: 0,
      y: 11.5,
      z: 16.5,
      lookX: 0,
      lookY: 1.6,
      lookZ: 0,
      scrollOffsetZ: 0,
      scrollOffsetY: 0,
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
    this.scene.background = new THREE.Color('#191714');
    this.scene.fog = new THREE.FogExp2('#191714', 0.032);

    this.camera = new THREE.PerspectiveCamera(this.isMobile ? 50 : 40, width / height, 0.1, 100);
    this.camera.position.set(this.camState.x, this.camState.y, this.camState.z);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isMobile,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this.isMobile ? 1.5 : 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;

    this.container.appendChild(this.renderer.domElement);

    this.buildLighting();
    this.buildArchitectureAndCollection();
    this.buildDustMotes();
    this.bindEvents();
    this.startLoop();

    // Signal readiness after initial frame
    requestAnimationFrame(() => {
      this.onLoaded();
    });
  }

  buildLighting() {
    // Soft skylight / warm stone bounce
    const hemi = new THREE.HemisphereLight('#FAF5EB', '#3D362D', 0.95);
    this.scene.add(hemi);

    // Key architectural sunlight cutting diagonally across the colonnade
    const sun = new THREE.DirectionalLight('#FFF3DC', 2.45);
    sun.position.set(9.5, 13.5, 7.5);
    sun.castShadow = true;
    const shadowSize = this.isMobile ? 1024 : 2048;
    sun.shadow.mapSize.set(shadowSize, shadowSize);
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 36;
    const d = 11;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0004;
    this.scene.add(sun);

    // Cool-taupe rim light to sculpt vertical fluting & stone silhouettes
    const rim = new THREE.DirectionalLight('#D6CBB8', 0.85);
    rim.position.set(-10, 6, -9);
    this.scene.add(rim);

    // Warm inner sanctuary glow under the oculus
    const oculusFill = new THREE.PointLight('#F3DFBE', 1.4, 22, 1.6);
    oculusFill.position.set(0, 6.2, 0);
    this.scene.add(oculusFill);
  }

  buildArchitectureAndCollection() {
    this.turntable = new THREE.Group();
    this.scene.add(this.turntable);

    const travertine = createTravertineTextures(3, 3);
    const travertineFine = createTravertineTextures(1.5, 1.5);
    const plaster = createPlasterTexture(4, 2);
    const boucle = createBoucleTextures(5, 5);

    const matTravertine = new THREE.MeshStandardMaterial({
      map: travertine.map,
      bumpMap: travertine.bumpMap,
      bumpScale: 0.035,
      roughness: 0.68,
      metalness: 0.04,
    });

    const matTravertineSmooth = new THREE.MeshStandardMaterial({
      map: travertineFine.map,
      bumpMap: travertineFine.bumpMap,
      bumpScale: 0.015,
      roughness: 0.42,
      metalness: 0.05,
    });

    const matPlaster = new THREE.MeshStandardMaterial({
      map: plaster,
      roughness: 0.88,
      metalness: 0.02,
      color: '#EAE2D5',
    });

    const matBronze = new THREE.MeshStandardMaterial({
      color: '#6E5A44',
      roughness: 0.34,
      metalness: 0.84,
    });

    const matBoucle = new THREE.MeshStandardMaterial({
      map: boucle.map,
      bumpMap: boucle.bumpMap,
      bumpScale: 0.04,
      roughness: 0.94,
      metalness: 0.0,
    });

    const matAlabasterGlow = new THREE.MeshPhysicalMaterial({
      color: '#FBF5E9',
      emissive: '#EBD3AF',
      emissiveIntensity: 0.35,
      roughness: 0.25,
      transmission: 0.35,
      thickness: 0.8,
    });

    // Infinite dark studio ground plane receiving soft shadows
    const floorGround = new THREE.Mesh(
      new THREE.CircleGeometry(34, 64),
      new THREE.MeshStandardMaterial({
        color: '#191714',
        roughness: 0.92,
        metalness: 0.05,
      })
    );
    floorGround.rotation.x = -Math.PI / 2;
    floorGround.position.y = -0.35;
    floorGround.receiveShadow = true;
    this.scene.add(floorGround);

    // 1. Stepped Circular Architectural Plinth Stage
    const lowerStep = new THREE.Mesh(new THREE.CylinderGeometry(6.9, 7.1, 0.28, 72), matTravertine);
    lowerStep.position.y = -0.18;
    lowerStep.receiveShadow = true;
    lowerStep.castShadow = true;
    this.turntable.add(lowerStep);

    const upperDeck = new THREE.Mesh(new THREE.CylinderGeometry(5.85, 5.95, 0.22, 72), matTravertineSmooth);
    upperDeck.position.y = 0.06;
    upperDeck.receiveShadow = true;
    upperDeck.castShadow = true;
    this.turntable.add(upperDeck);

    // Recessed patinated bronze architectural inlay ring
    const bronzeInlay = new THREE.Mesh(new THREE.RingGeometry(4.2, 4.26, 72), matBronze);
    bronzeInlay.rotation.x = -Math.PI / 2;
    bronzeInlay.position.y = 0.175;
    this.turntable.add(bronzeInlay);

    // Central low circular mineral dais
    const centerDais = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.55, 0.16, 48), matTravertine);
    centerDais.position.y = 0.25;
    centerDais.receiveShadow = true;
    centerDais.castShadow = true;
    this.turntable.add(centerDais);

    // Central Sculptural Monolith Totem (Axis Mundi of the Rotunda)
    const monolithGroup = new THREE.Group();
    const totemBase = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.9, 0.95), matTravertine);
    totemBase.position.y = 1.25;
    totemBase.castShadow = true;
    totemBase.receiveShadow = true;
    monolithGroup.add(totemBase);

    const totemCap = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.9, 32), matPlaster);
    totemCap.position.y = 2.65;
    totemCap.castShadow = true;
    monolithGroup.add(totemCap);

    const totemOrb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 32, 32), matAlabasterGlow);
    totemOrb.position.y = 3.45;
    monolithGroup.add(totemOrb);
    this.turntable.add(monolithGroup);

    // 2. Perimeter Fluted Colonnade + Overhead Oculus Ring
    const colCount = 6;
    const colRadius = 5.15;
    for (let i = 0; i < colCount; i++) {
      const angle = (i / colCount) * Math.PI * 2 + Math.PI / 6;
      const cx = Math.cos(angle) * colRadius;
      const cz = Math.sin(angle) * colRadius;

      const colGroup = new THREE.Group();
      colGroup.position.set(cx, 0.17, cz);

      // Plinth block
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.34, 0.76), matTravertine);
      plinth.position.y = 0.17;
      plinth.castShadow = true;
      plinth.receiveShadow = true;
      colGroup.add(plinth);

      // Fluted limestone shaft (16-sided subtle fluting)
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 4.35, 16), matPlaster);
      shaft.position.y = 2.52;
      shaft.castShadow = true;
      shaft.receiveShadow = true;
      colGroup.add(shaft);

      // Capital abacus
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.22, 0.74), matTravertine);
      cap.position.y = 4.8;
      cap.castShadow = true;
      colGroup.add(cap);

      this.turntable.add(colGroup);
    }

    // Overhead circular stone architrave / oculus ring
    const oculusRing = new THREE.Mesh(new THREE.TorusGeometry(colRadius, 0.28, 16, 72), matTravertine);
    oculusRing.rotation.x = Math.PI / 2;
    oculusRing.position.y = 5.05;
    oculusRing.castShadow = true;
    this.turntable.add(oculusRing);

    // Suspended fine bronze chandelier ring inside oculus
    const bronzeChandelier = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.03, 12, 64), matBronze);
    bronzeChandelier.rotation.x = Math.PI / 2;
    bronzeChandelier.position.y = 4.2;
    this.turntable.add(bronzeChandelier);

    // Curved Distant Quarry/Plaster Horizon Screens (adds layered architectural parallax)
    const screenGeo = new THREE.CylinderGeometry(11.5, 11.5, 6.2, 48, 1, true, 0, Math.PI * 0.42);
    const screenMat = new THREE.MeshStandardMaterial({
      map: plaster,
      color: '#8D8170',
      roughness: 0.95,
      side: THREE.DoubleSide,
    });

    const screen1 = new THREE.Mesh(screenGeo, screenMat);
    screen1.position.y = 2.75;
    screen1.rotation.y = 0.6;
    screen1.receiveShadow = true;
    this.turntable.add(screen1);

    const screen2 = new THREE.Mesh(screenGeo, screenMat);
    screen2.position.y = 2.2;
    screen2.rotation.y = Math.PI + 0.9;
    screen2.receiveShadow = true;
    this.turntable.add(screen2);

    // =====================================================================
    // 3. CURATED INTERIOR DESIGN PIECES (Inspectable Hotspots)
    // =====================================================================
    const pieceRadius = 3.15;

    // PIECE 01: Apollonas Arch Console & Alabaster Vessel (Angle 0)
    const consoleGroup = this.createConsolePiece(matTravertineSmooth, matTravertine, matAlabasterGlow);
    consoleGroup.position.set(0, 0.17, pieceRadius);
    consoleGroup.userData.objectId = 'console';
    this.turntable.add(consoleGroup);
    this.interactiveGroups.push(consoleGroup);

    // PIECE 02: Solis Curved Boucle Daybed (Angle 2*PI/3)
    const loungeGroup = this.createLoungePiece(matBoucle, matBronze, matTravertineSmooth);
    const angle2 = (2 * Math.PI) / 3;
    loungeGroup.position.set(Math.sin(angle2) * pieceRadius, 0.17, Math.cos(angle2) * pieceRadius);
    loungeGroup.rotation.y = angle2;
    loungeGroup.userData.objectId = 'lounge';
    this.turntable.add(loungeGroup);
    this.interactiveGroups.push(loungeGroup);

    // PIECE 03: Brera Fluted Plinth & Opal Luminaire (Angle 4*PI/3)
    const luminaireGroup = this.createLuminairePiece(matTravertine, matBronze, matAlabasterGlow);
    const angle3 = (4 * Math.PI) / 3;
    luminaireGroup.position.set(Math.sin(angle3) * pieceRadius, 0.17, Math.cos(angle3) * pieceRadius);
    luminaireGroup.rotation.y = angle3;
    luminaireGroup.userData.objectId = 'luminaire';
    this.turntable.add(luminaireGroup);
    this.interactiveGroups.push(luminaireGroup);
  }

  createConsolePiece(matTop, matLegs, matVessel) {
    const group = new THREE.Group();

    // Sculptural arched legs
    const legGeo = new THREE.CylinderGeometry(0.22, 0.26, 0.85, 24);
    const legL = new THREE.Mesh(legGeo, matLegs);
    legL.position.set(-0.72, 0.425, 0);
    legL.castShadow = true;
    legL.receiveShadow = true;
    group.add(legL);

    const legR = new THREE.Mesh(legGeo, matLegs);
    legR.position.set(0.72, 0.425, 0);
    legR.castShadow = true;
    legR.receiveShadow = true;
    group.add(legR);

    // Monolithic cantilevered travertine top
    const topSlab = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 0.62), matTop);
    topSlab.position.set(0, 0.91, 0);
    topSlab.castShadow = true;
    topSlab.receiveShadow = true;
    group.add(topSlab);

    // Sculpted lathe alabaster vessel
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.14, 0.0),
      new THREE.Vector2(0.22, 0.18),
      new THREE.Vector2(0.19, 0.38),
      new THREE.Vector2(0.09, 0.48),
      new THREE.Vector2(0.11, 0.54),
    ];
    const vessel = new THREE.Mesh(new THREE.LatheGeometry(pts, 32), matVessel);
    vessel.position.set(-0.32, 0.98, 0.02);
    vessel.castShadow = true;
    group.add(vessel);

    // Stacked architectural travertine travertine book/block accent
    const accentBlock = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.32), matLegs);
    accentBlock.position.set(0.42, 1.03, 0);
    accentBlock.rotation.y = 0.18;
    accentBlock.castShadow = true;
    group.add(accentBlock);

    this.tagChildren(group, 'console');
    return group;
  }

  createLoungePiece(matBoucle, matBronze, matTable) {
    const group = new THREE.Group();

    // Recessed bronze plinth base
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.14, 0.92), matBronze);
    base.position.set(0, 0.07, 0);
    base.castShadow = true;
    base.receiveShadow = true;
    group.add(base);

    // Plush boucle seat mattress
    const seat = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.28, 1.02), matBoucle);
    seat.position.set(0, 0.28, 0);
    seat.castShadow = true;
    seat.receiveShadow = true;
    group.add(seat);

    // Curved sculptural backrest
    const backCurve = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.75, 24), matBoucle);
    backCurve.rotation.z = Math.PI / 2;
    backCurve.position.set(-0.15, 0.54, -0.32);
    backCurve.castShadow = true;
    group.add(backCurve);

    // Bolster cushion
    const bolster = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.72, 20), matBoucle);
    bolster.rotation.x = Math.PI / 2;
    bolster.position.set(0.86, 0.52, 0);
    bolster.castShadow = true;
    group.add(bolster);

    // Side monolithic travertine drum table
    const sideTable = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.48, 32), matTable);
    sideTable.position.set(1.45, 0.24, 0.15);
    sideTable.castShadow = true;
    sideTable.receiveShadow = true;
    group.add(sideTable);

    this.tagChildren(group, 'lounge');
    return group;
  }

  createLuminairePiece(matStone, matBronze, matOpal) {
    const group = new THREE.Group();

    // Fluted tall pedestal
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 1.35, 16), matStone);
    pedestal.position.set(0, 0.675, 0);
    pedestal.castShadow = true;
    pedestal.receiveShadow = true;
    group.add(pedestal);

    // Bronze collar
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.08, 28), matBronze);
    collar.position.set(0, 1.39, 0);
    group.add(collar);

    // Glowing opal glass globe
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.28, 32, 32), matOpal);
    globe.position.set(0, 1.66, 0);
    group.add(globe);

    // Real subtle warm luminaire glow
    const lampLight = new THREE.PointLight('#FFE2B8', 1.15, 6.5, 1.8);
    lampLight.position.set(0, 1.7, 0);
    group.add(lampLight);

    this.tagChildren(group, 'luminaire');
    return group;
  }

  tagChildren(group, id) {
    group.traverse((child) => {
      child.userData.objectId = id;
    });
  }

  buildDustMotes() {
    const count = this.isMobile ? 90 : 210;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 1.5 + Math.random() * 8.5;
      const theta = Math.random() * Math.PI * 2;
      positions[i * 3] = Math.cos(theta) * r;
      positions[i * 3 + 1] = 0.6 + Math.random() * 5.2;
      positions[i * 3 + 2] = Math.sin(theta) * r;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
      color: '#F5E8CE',
      size: 0.055,
      transparent: true,
      opacity: 0.45,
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
      this.camera.fov = this.isMobile ? 50 : 40;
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
        this.angularVelocity = dx * 0.0055;
        this.rotationY += dx * 0.0055;
        this.lastPointerX = e.clientX;
      }
    };

    this._onPointerUp = (e) => {
      if (this.isDragging && !this.pointerMoved) {
        // Click on 3D object raycast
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
   * Entry camera descent triggered when the user clicks Enter on the preloader
   */
  playIntro() {
    this.isEntered = true;
    const targetZ = this.isMobile ? 13.8 : 11.4;
    const targetY = this.isMobile ? 3.55 : 3.1;

    gsap.to(this.camState, {
      x: 0,
      y: targetY,
      z: targetZ,
      lookY: 1.55,
      duration: this.prefersReducedMotion ? 0.1 : 2.3,
      ease: 'power3.out',
    });

    // Subtle introductory turntable sweep
    gsap.to(this, {
      rotationY: this.rotationY + 0.65,
      duration: this.prefersReducedMotion ? 0.1 : 2.4,
      ease: 'power2.out',
    });
  }

  /**
   * Smoothly glide camera & turntable to inspect a curated interior piece
   */
  focusObject(id) {
    this.activeFocus = id;
    const baseZ = this.isMobile ? 13.8 : 11.4;
    const baseY = this.isMobile ? 3.55 : 3.1;

    if (id === 'overview') {
      gsap.to(this.camState, {
        x: 0,
        y: baseY,
        z: baseZ,
        lookX: 0,
        lookY: 1.55,
        lookZ: 0,
        duration: 1.4,
        ease: 'power3.inOut',
      });
      return;
    }

    // Desired turntable angle so the selected object faces front (+Z)
    const pieceAngles = {
      console: 0,
      lounge: -(2 * Math.PI) / 3,
      luminaire: -(4 * Math.PI) / 3,
    };

    const targetAngle = pieceAngles[id] ?? 0;
    // Shortest angular delta
    const currentNorm = ((this.rotationY % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    const targetNorm = ((targetAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    let delta = targetNorm - currentNorm;
    if (delta > Math.PI) delta -= Math.PI * 2;
    if (delta < -Math.PI) delta += Math.PI * 2;

    this.angularVelocity = 0;

    gsap.to(this, {
      rotationY: this.rotationY + delta,
      duration: 1.45,
      ease: 'power3.inOut',
    });

    gsap.to(this.camState, {
      x: this.isMobile ? 0 : -0.75,
      y: 2.05,
      z: this.isMobile ? 7.6 : 6.6,
      lookX: 0.25,
      lookY: 1.05,
      lookZ: 2.8,
      duration: 1.45,
      ease: 'power3.inOut',
    });
  }

  /**
   * Scroll-driven push-through choreography as user scrolls from Hero into Section 02
   */
  setScrollProgress(progress) {
    const p = Math.max(0, Math.min(1, progress));
    this.camState.scrollOffsetZ = -p * 4.4;
    this.camState.scrollOffsetY = p * 1.15;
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

      // Continuous rotation (paused/slowed gently when inspecting an individual piece)
      if (!this.isDragging) {
        const autoFactor = this.activeFocus === 'overview' ? 1 : 0.14;
        this.rotationY += (this.baseAutoSpeed * autoFactor + this.angularVelocity) * dt * 60 * 0.016;
        this.angularVelocity *= 0.935;
      }

      if (this.turntable) {
        this.turntable.rotation.y = this.rotationY;
      }

      // Report normalized 0-360 angle to compass HUD
      const deg = (((this.rotationY * 180) / Math.PI) % 360 + 360) % 360;
      this.onAngleChange(Math.round(deg));

      // Gentle mouse parallax
      const parallaxStrength = this.isMobile ? 0.18 : 0.55;
      this.parallaxTarget.x += (this.mouseNDC.x * parallaxStrength - this.parallaxTarget.x) * 0.05;
      this.parallaxTarget.y += (this.mouseNDC.y * (parallaxStrength * 0.45) - this.parallaxTarget.y) * 0.05;

      // Subtle breathing float on dust motes
      if (this.dustPoints && !this.prefersReducedMotion) {
        this.dustPoints.rotation.y = elapsed * 0.025;
        this.dustPoints.position.y = Math.sin(elapsed * 0.4) * 0.12;
      }

      this.camera.position.set(
        this.camState.x + this.parallaxTarget.x,
        this.camState.y + this.parallaxTarget.y + this.camState.scrollOffsetY,
        this.camState.z + this.camState.scrollOffsetZ
      );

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
