/* 
   CC Time Palace - Three.js Advanced dual-engine 3D Watch Renderer
   - Renders a stunning procedural Timex Chronograph watch instantly as a bulletproof fallback.
   - Concurrently attempts to load a premium, physical ChronographWatch.glb 3D model using GLTFLoader.
   - Incorporates real-time ticking watch hands, floating light particles, mouse cursor tilt hover tracking, and scroll-responsive scaling.
*/

document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('canvas-3d-hero');
    if (!container) return;

    // Check WebGL support
    function isWebGLSupported() {
        try {
            const canvas = document.createElement('canvas');
            return !!(window.WebGLRenderingContext && (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')));
        } catch (e) {
            return false;
        }
    }

    if (!isWebGLSupported()) {
        console.warn('WebGL not supported. Displaying fallback background.');
        container.style.background = 'radial-gradient(circle, rgba(166, 189, 143, 0.2) 0%, rgba(255, 255, 255, 0) 70%)';
        return;
    }

    // Scene Setup
    const scene = new THREE.Scene();
    
    // Camera
    const camera = new THREE.PerspectiveCamera(40, container.clientWidth / container.clientHeight, 0.1, 1000);
    camera.position.z = 7.5;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; // Cinematic color tone mapping
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // Watch Node Pointer (Active watch being animated)
    let activeWatchGroup = new THREE.Group();
    scene.add(activeWatchGroup);

    // ----------------------------------------------------
    // LIGHTING SYSTEM
    // ----------------------------------------------------
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.55);
    keyLight.position.set(6, 8, 5);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xA6BD8F, 0.75); // Sage green fill light
    fillLight.position.set(-6, -3, 3);
    scene.add(fillLight);

    const goldSpecLight = new THREE.SpotLight(0xfff3d3, 2.2, 14, Math.PI / 4, 0.5, 1);
    goldSpecLight.position.set(0, 5, 5);
    goldSpecLight.target = activeWatchGroup;
    scene.add(goldSpecLight);

    // ----------------------------------------------------
    // BUILD 3D PROCEDURAL WATCH (INSTANT FALLBACK)
    // ----------------------------------------------------
    const proceduralWatchGroup = new THREE.Group();

    // Materials
    const steelMaterial = new THREE.MeshStandardMaterial({
        color: 0xdddddd,
        metalness: 0.95,
        roughness: 0.12,
        name: 'steel'
    });

    const darkSteelMaterial = new THREE.MeshStandardMaterial({
        color: 0x222222,
        metalness: 0.8,
        roughness: 0.35
    });

    const glassMaterial = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.22,
        roughness: 0.05,
        metalness: 0.1,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        transmission: 0.9,
        thickness: 0.3
    });

    // High Fidelity Dial Canvas Texture
    const dialCanvas = document.createElement('canvas');
    dialCanvas.width = 512;
    dialCanvas.height = 512;
    const ctx = dialCanvas.getContext('2d');

    // Draw the Dial Face on canvas
    ctx.fillStyle = '#032539'; // Deep emerald green
    ctx.beginPath();
    ctx.arc(256, 256, 256, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#C5A880';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(256, 256, 240, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(232, 233, 228, 0.4)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 60; i++) {
        const angle = (i * Math.PI) / 30;
        const isHour = i % 5 === 0;
        const length = isHour ? 15 : 8;
        ctx.lineWidth = isHour ? 3 : 1.5;
        if (isHour) ctx.strokeStyle = '#C5A880';
        else ctx.strokeStyle = 'rgba(232, 233, 228, 0.4)';

        const startX = 256 + Math.sin(angle) * 235;
        const startY = 256 - Math.cos(angle) * 235;
        const endX = 256 + Math.sin(angle) * (235 - length);
        const endY = 256 - Math.cos(angle) * (235 - length);

        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(endX, endY);
        ctx.stroke();
    }

    // Mini Chrono Dials
    const drawSubDial = (x, y, label) => {
        ctx.strokeStyle = 'rgba(166, 189, 143, 0.4)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y, 45, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(232, 233, 228, 0.2)';
        ctx.lineWidth = 1;
        for (let i = 0; i < 12; i++) {
            const angle = (i * Math.PI) / 6;
            const sx = x + Math.sin(angle) * 40;
            const sy = y - Math.cos(angle) * 40;
            const ex = x + Math.sin(angle) * 35;
            const ey = y - Math.cos(angle) * 35;
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo(ex, ey);
            ctx.stroke();
        }

        ctx.fillStyle = '#A6BD8F';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(label, x, y + 25);
    };

    drawSubDial(160, 256, 'SEC');
    drawSubDial(352, 256, 'MIN');
    drawSubDial(256, 336, '24H');

    // Hour Markers
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 36px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    const hourNumbers = [
        { num: '1', x: 350, y: 110 }, { num: '2', x: 410, y: 170 },
        { num: '4', x: 410, y: 340 }, { num: '5', x: 350, y: 400 },
        { num: '7', x: 160, y: 400 }, { num: '8', x: 100, y: 340 },
        { num: '10', x: 100, y: 170 }, { num: '11', x: 160, y: 110 }
    ];

    hourNumbers.forEach(item => { ctx.fillText(item.num, item.x, item.y); });

    // Logo text
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 38px sans-serif';
    ctx.letterSpacing = '5px';
    ctx.textAlign = 'center';
    ctx.fillText('TIMEX', 256, 145);

    ctx.fillStyle = '#C5A880';
    ctx.font = '500 13px sans-serif';
    ctx.fillText('CHRONOGRAPH', 256, 172);

    ctx.fillStyle = 'rgba(232, 233, 228, 0.6)';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('100M WATER RESISTANT', 256, 420);

    const dialTexture = new THREE.CanvasTexture(dialCanvas);
    const dialMaterial = new THREE.MeshStandardMaterial({
        map: dialTexture,
        metalness: 0.1,
        roughness: 0.3
    });

    // Casing Outer
    const casing = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.38, 64), steelMaterial);
    casing.rotation.x = Math.PI / 2;
    proceduralWatchGroup.add(casing);

    // Bezel insert
    const bezel = new THREE.Mesh(new THREE.CylinderGeometry(1.54, 1.6, 0.08, 64), steelMaterial);
    bezel.position.z = 0.20;
    bezel.rotation.x = Math.PI / 2;
    proceduralWatchGroup.add(bezel);

    const bezelRing = new THREE.Mesh(new THREE.CylinderGeometry(1.52, 1.52, 0.04, 64), darkSteelMaterial);
    bezelRing.position.z = 0.23;
    bezelRing.rotation.x = Math.PI / 2;
    proceduralWatchGroup.add(bezelRing);

    // Dial face mesh
    const dialMesh = new THREE.Mesh(new THREE.CylinderGeometry(1.44, 1.44, 0.04, 64), dialMaterial);
    dialMesh.position.z = 0.22;
    dialMesh.rotation.x = Math.PI / 2;
    dialMesh.rotation.y = Math.PI;
    proceduralWatchGroup.add(dialMesh);

    // Lugs
    const createLug = (x, y, rotZ) => {
        const lugGeom = new THREE.BoxGeometry(0.18, 0.44, 0.28);
        const lug = new THREE.Mesh(lugGeom, steelMaterial);
        lug.position.set(x, y, -0.04);
        lug.rotation.z = rotZ;
        lug.rotation.x = 0.1;
        proceduralWatchGroup.add(lug);
    };
    createLug(-0.75, 1.58, -0.22);
    createLug(0.75, 1.58, 0.22);
    createLug(-0.75, -1.58, 0.22);
    createLug(0.75, -1.58, -0.22);

    // Crowns & Pushers
    const crownMain = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.22, 24), steelMaterial);
    crownMain.position.set(1.68, 0, 0);
    crownMain.rotation.z = Math.PI / 2;
    proceduralWatchGroup.add(crownMain);

    const angleP1 = Math.PI / 6;
    const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.18, 16), steelMaterial);
    p1.position.set(Math.cos(angleP1) * 1.62, Math.sin(angleP1) * 1.62, 0);
    p1.rotation.z = angleP1;
    proceduralWatchGroup.add(p1);

    const angleP2 = -Math.PI / 6;
    const p2 = p1.clone();
    p2.position.set(Math.cos(angleP2) * 1.62, Math.sin(angleP2) * 1.62, 0);
    p2.rotation.z = angleP2;
    proceduralWatchGroup.add(p2);

    // Metal Link Bracelet Straps
    const strapGroup = new THREE.Group();
    const createStrapLink = (y, z) => {
        const segment = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.26, 0.08), steelMaterial);
        segment.position.set(0, y, z);
        const detail = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.28, 0.09), darkSteelMaterial);
        detail.position.set(0, y, z);
        strapGroup.add(segment);
        strapGroup.add(detail);
    };

    for (let i = 0; i < 9; i++) {
        createStrapLink(1.76 + (i * 0.25), -0.1 - (Math.pow(i, 1.8) * 0.05));
        createStrapLink(-1.76 - (i * 0.25), -0.1 - (Math.pow(i, 1.8) * 0.05));
    }
    proceduralWatchGroup.add(strapGroup);

    // Watch ticking hands
    const hourHandGroup = new THREE.Group();
    const hourHandMesh = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.58, 0.015), steelMaterial);
    hourHandMesh.position.y = 0.24;
    hourHandGroup.add(hourHandMesh);
    hourHandGroup.position.z = 0.25;
    proceduralWatchGroup.add(hourHandGroup);

    const minHandGroup = new THREE.Group();
    const minHandMesh = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.88, 0.015), steelMaterial);
    minHandMesh.position.y = 0.38;
    minHandGroup.add(minHandMesh);
    minHandGroup.position.z = 0.26;
    proceduralWatchGroup.add(minHandGroup);

    const secHandGroup = new THREE.Group();
    const secHandMesh = new THREE.Mesh(new THREE.BoxGeometry(0.018, 1.05, 0.01), new THREE.MeshBasicMaterial({ color: 0x032539 })); // Highlight emerald color seconds hand
    secHandMesh.position.y = 0.44;
    secHandGroup.add(secHandMesh);
    secHandGroup.position.z = 0.27;
    proceduralWatchGroup.add(secHandGroup);

    // sub-dial micro needles
    const sub1Hand = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.3, 0.01), new THREE.MeshBasicMaterial({color: 0x032539}));
    sub1Hand.position.set(-0.78, 0, 0.24);
    proceduralWatchGroup.add(sub1Hand);

    const sub2Hand = sub1Hand.clone();
    sub2Hand.position.set(0.75, 0, 0.24);
    proceduralWatchGroup.add(sub2Hand);

    const sub3Hand = sub1Hand.clone();
    sub3Hand.position.set(0, -0.62, 0.24);
    proceduralWatchGroup.add(sub3Hand);

    // Central pin cap
    const centralCap = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.08, 16), steelMaterial);
    centralCap.position.z = 0.28;
    centralCap.rotation.x = Math.PI / 2;
    proceduralWatchGroup.add(centralCap);

    // Crystal Glass Dome
    const glassCover = new THREE.Mesh(new THREE.CylinderGeometry(1.46, 1.46, 0.06, 64), glassMaterial);
    glassCover.position.z = 0.29;
    glassCover.rotation.x = Math.PI / 2;
    proceduralWatchGroup.add(glassCover);

    // Setup initial coordinates
    proceduralWatchGroup.rotation.x = 0.45;
    proceduralWatchGroup.rotation.y = -0.35;
    proceduralWatchGroup.scale.set(1.25, 1.25, 1.25);

    // Add procedural watch to active slot instantly
    activeWatchGroup.add(proceduralWatchGroup);

    // ----------------------------------------------------
    // GLTF 3D MODEL LOADER (UPGRADE ENGINE)
    // ----------------------------------------------------
    let loadedWatchModel = null;
    let gltfWrapper = null;

    if (typeof THREE.GLTFLoader !== 'undefined') {
        const gltfLoader = new THREE.GLTFLoader();
        
        gltfLoader.load(
            'Assets/Models/ChronographWatch.glb',
            (gltf) => {
                console.log('Successfully loaded ChronographWatch GLB Model!');

                // Remove the procedural watch fallback from active list
                activeWatchGroup.remove(proceduralWatchGroup);

                // Setup the loaded GLTF model
                loadedWatchModel = gltf.scene;

                // Scale and Center the custom 3D model
                const box = new THREE.Box3().setFromObject(loadedWatchModel);
                const size = box.getSize(new THREE.Vector3());
                const maxDim = Math.max(size.x, size.y, size.z);
                const scaleFactor = 3.6 / maxDim; // Fit nicely in canvas frame
                loadedWatchModel.scale.set(scaleFactor, scaleFactor, scaleFactor);

                const center = box.getCenter(new THREE.Vector3());
                loadedWatchModel.position.x = -center.x * scaleFactor;
                loadedWatchModel.position.y = -center.y * scaleFactor;
                loadedWatchModel.position.z = -center.z * scaleFactor;

                // Apply luxury materials and physical reflections
                loadedWatchModel.traverse((node) => {
                    if (node.isMesh) {
                        node.castShadow = true;
                        node.receiveShadow = true;

                        if (node.material) {
                            // Boost surface details
                            node.material.roughness = Math.max(node.material.roughness * 0.4, 0.08);
                            node.material.metalness = Math.max(node.material.metalness, 0.9);
                            
                            // Check if it's the glass crystal casing
                            if (node.name.toLowerCase().includes('glass') || node.material.name.toLowerCase().includes('glass')) {
                                node.material = new THREE.MeshPhysicalMaterial({
                                    color: 0xffffff,
                                    transparent: true,
                                    opacity: 0.25,
                                    roughness: 0.02,
                                    transmission: 0.95,
                                    thickness: 0.4,
                                    clearcoat: 1.0
                                });
                            }
                        }
                    }
                });

                // Create wrapper node to allow unified mouse tilt and scroll rotations
                gltfWrapper = new THREE.Group();
                gltfWrapper.add(loadedWatchModel);

                gltfWrapper.rotation.x = 0.45;
                gltfWrapper.rotation.y = -0.35;

                // Add to active group
                activeWatchGroup.add(gltfWrapper);
            },
            (xhr) => {
                // Progress logs
                console.log((xhr.loaded / xhr.total * 100) + '% model loaded');
            },
            (error) => {
                console.warn('Failed to load local watch.glb, keeping the fallback Timex.', error);
            }
        );
    }

    // ----------------------------------------------------
    // BACKGROUND AMBIENT PARTICLES
    // ----------------------------------------------------
    const particleCount = 75;
    const particleGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const velocities = [];

    for (let i = 0; i < particleCount; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 12;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 8;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 4 - 2.5;

        velocities.push({
            x: (Math.random() - 0.5) * 0.003,
            y: Math.random() * 0.004 + 0.002,
            z: (Math.random() - 0.5) * 0.002
        });
    }

    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    // Particle texture brush
    const pCanvas = document.createElement('canvas');
    pCanvas.width = 16;
    pCanvas.height = 16;
    const pCtx = pCanvas.getContext('2d');
    const grad = pCtx.createRadialGradient(8, 8, 0, 8, 8, 8);
    grad.addColorStop(0, 'rgba(166, 189, 143, 0.95)'); // Sage green particles
    grad.addColorStop(1, 'rgba(166, 189, 143, 0)');
    pCtx.fillStyle = grad;
    pCtx.fillRect(0, 0, 16, 16);

    const particleTexture = new THREE.CanvasTexture(pCanvas);
    const particleMaterial = new THREE.PointsMaterial({
        size: 0.15,
        map: particleTexture,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });

    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    // Mouse movement coordinates
    let targetX = 0;
    let targetY = 0;
    let mouseX = 0;
    let mouseY = 0;

    const windowHalfX = window.innerWidth / 2;
    const windowHalfY = window.innerHeight / 2;

    document.addEventListener('mousemove', (event) => {
        mouseX = (event.clientX - windowHalfX) * 0.00015;
        mouseY = (event.clientY - windowHalfY) * 0.00015;
    });

    // Scroll percentage tracker
    let scrollPercent = 0;
    window.addEventListener('scroll', () => {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        if (docHeight > 0) {
            scrollPercent = scrollTop / docHeight;
        }
    });

    // Handle view size shifts
    window.addEventListener('resize', () => {
        const width = container.clientWidth;
        const height = container.clientHeight;

        camera.aspect = width / height;
        camera.updateProjectionMatrix();

        renderer.setSize(width, height);
    });

    // ----------------------------------------------------
    // ANIMATION & INTERACTION FRAME LOOP
    // ----------------------------------------------------
    const clock = new THREE.Clock();

    const animate = () => {
        requestAnimationFrame(animate);

        const elapsedTime = clock.getElapsedTime();

        // 1. If fallback is active, tick the hands
        const date = new Date();
        const hrs = date.getHours() % 12;
        const mins = date.getMinutes();
        const secs = date.getSeconds();
        const msecs = date.getMilliseconds();

        const secAngle = ((secs + msecs / 1000) * Math.PI) / 30;
        const minAngle = ((mins + secs / 60) * Math.PI) / 30;
        const hrAngle = ((hrs + mins / 60) * Math.PI) / 6;

        secHandGroup.rotation.z = -secAngle;
        minHandGroup.rotation.z = -minAngle;
        hourHandGroup.rotation.z = -hrAngle;

        sub1Hand.rotation.z = elapsedTime * 0.1;
        sub2Hand.rotation.z = -elapsedTime * 0.05;
        sub3Hand.rotation.z = elapsedTime * 0.02;

        // 2. Mouse Move Lerping (Sleek watch interactive angle)
        targetX = mouseX;
        targetY = mouseY;

        // Select which node pointer to rotate
        const currentTarget = gltfWrapper || proceduralWatchGroup;
        
        currentTarget.rotation.y += (targetX - currentTarget.rotation.y - 0.35) * 0.05;
        currentTarget.rotation.x += (targetY - currentTarget.rotation.x + 0.45) * 0.05;

        // 3. Scroll Interactions: scale down and rotate watch on scroll
        currentTarget.rotation.z = elapsedTime * 0.03 + scrollPercent * 2.2;
        
        const scaleVal = 1.25 - scrollPercent * 0.55;
        if (scaleVal > 0.65) {
            activeWatchGroup.scale.set(scaleVal, scaleVal, scaleVal);
        }

        // Float ambient background particles
        const positionsArr = particles.geometry.attributes.position.array;
        for (let i = 0; i < particleCount; i++) {
            positionsArr[i * 3 + 1] += velocities[i].y;
            positionsArr[i * 3] += velocities[i].x;
            positionsArr[i * 3 + 2] += velocities[i].z;

            // Reset particle on Y boundary threshold
            if (positionsArr[i * 3 + 1] > 4) {
                positionsArr[i * 3 + 1] = -4;
                positionsArr[i * 3] = (Math.random() - 0.5) * 12;
            }
        }
        particles.geometry.attributes.position.needsUpdate = true;

        renderer.render(scene, camera);
    };

    animate();
});
