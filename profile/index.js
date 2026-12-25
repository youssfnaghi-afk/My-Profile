/* =========================================
   START THREE.JS - CRYSTAL TECH ORBIT
========================================= */
import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js')
.then((THREE) => {
    const container = document.getElementById("sec1-3d");
    if (!container) return;

    // 1 - SCENE & CAMERA
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);

    // 2 - RENDERER
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    // 3 - MAIN GROUP
    const mainGroup = new THREE.Group();
    scene.add(mainGroup);

    // 4 - LIGHTING
    scene.add(new THREE.AmbientLight(0x7b8cff, 1.5));
    [[0x00cfff, 40, -3, 2, 3], [0xb000ff, 45, 3, -2, 3], [0xffffff, 20, 0, 3, 4]]
        .forEach(([color, power, x, y, z]) => {
            const light = new THREE.PointLight(color, power, 10);
            light.position.set(x, y, z);
            mainGroup.add(light);
        });

    const additive = (color, opacity) => ({
        color, opacity, transparent: true, depthWrite: false,
        blending: THREE.AdditiveBlending
    });

    // 5 - CRYSTAL SPHERE
    const sphereGeometry = new THREE.IcosahedronGeometry(1.5, 2);
    const sphere = new THREE.Mesh(sphereGeometry, new THREE.MeshPhysicalMaterial({
        color: 0x6a4dff, emissive: 0x23127a, metalness: 0.25, roughness: 0.15,
        transparent: true, opacity: 0.3, depthWrite: false,
        clearcoat: 1, iridescence: 1, flatShading: true
    }));
    mainGroup.add(sphere);

    // 6 - OUTER GLOW RIM (الحافة المنورة)
    const rim = new THREE.Mesh(
        new THREE.SphereGeometry(1.52, 64, 64),
        new THREE.ShaderMaterial({
            transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
            vertexShader: `
                varying vec3 n; varying float px;
                void main() {
                    n = normalize(normalMatrix * normal);
                    px = position.x;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }`,
            fragmentShader: `
                varying vec3 n; varying float px;
                void main() {
                    float a = pow(1.0 - abs(n.z), 2.5);
                    vec3 col = mix(vec3(0.0, 0.8, 1.0), vec3(0.7, 0.15, 1.0),
                                   smoothstep(-1.2, 1.2, px));
                    gl_FragColor = vec4(col, a);
                }`
        })
    );
    mainGroup.add(rim);

    // 7 - CRYSTAL EDGES
    const sphereEdges = new THREE.LineSegments(
        new THREE.WireframeGeometry(sphereGeometry),
        new THREE.LineBasicMaterial(additive(0x54dfff, 0.3))
    );
    mainGroup.add(sphereEdges);

    // 8 - CENTRAL CUBES (مكعب جوه مكعب)
    function glassCube(size, color, opacity) {
        const geometry = new THREE.BoxGeometry(size, size, size);
        const cube = new THREE.Mesh(geometry, new THREE.MeshPhysicalMaterial({
            color, emissive: color, emissiveIntensity: 0.4, roughness: 0.1,
            transparent: true, opacity, depthWrite: false, clearcoat: 1
        }));
        cube.add(new THREE.LineSegments(
            new THREE.EdgesGeometry(geometry),
            new THREE.LineBasicMaterial(additive(0xcfeaff, 0.9))
        ));
        return cube;
    }
    const isoX = Math.atan(1 / Math.SQRT2), isoY = Math.PI / 4;
    const outerCube = glassCube(0.9, 0x2f6bff, 0.2);
    const coreCube = glassCube(0.45, 0x8a6bff, 0.75);
    outerCube.rotation.set(isoX, isoY, 0);
    coreCube.rotation.set(isoX, isoY, 0);
    mainGroup.add(outerCube, coreCube);

    // 9 - NEON ORBITS
    const orbits = [];
    function createOrbit(color, width, height, tilt, thickness) {
        const curve = new THREE.CatmullRomCurve3(
            Array.from({ length: 64 }, (_, i) => {
                const a = i / 64 * Math.PI * 2;
                return new THREE.Vector3(
                    Math.cos(a) * width, Math.sin(a) * height, Math.sin(a) * 1.6
                );
            }), true
        );
        const group = new THREE.Group();
        group.rotation.z = tilt;
        [[1, 1], [3, 0.22], [7, 0.07]].forEach(([size, opacity]) => {
            group.add(new THREE.Mesh(
                new THREE.TubeGeometry(curve, 200, thickness * size, 8, true),
                new THREE.MeshBasicMaterial(additive(color, opacity))
            ));
        });
        const spark = new THREE.Mesh(
            new THREE.SphereGeometry(0.04, 12, 12),
            new THREE.MeshBasicMaterial({ color: 0xffffff })
        );
        group.add(spark);
        mainGroup.add(group);
        orbits.push({ curve, spark, offset: orbits.length * 0.27 });
    }
    createOrbit(0x12d8ff, 2.2, 0.72, -0.98, 0.014);
    createOrbit(0xd000ff, 2.15, 0.7, 0.98, 0.014);
    createOrbit(0xb53cff, 2.5, 0.72, 0.3, 0.012);
    createOrbit(0x398cff, 2.65, 0.6, 0.06, 0.008);

    // 10 - GLASS TECH CUBES
    function createTechCube(label, color, x, y, turn) {
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 512;
        const ctx = canvas.getContext("2d");
        ctx.font = `bold ${label.length > 3 ? 144 : 200}px Arial`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.shadowColor = "#ffffff";
        ctx.shadowBlur = 28;
        ctx.fillStyle = "#ffffff";
        ctx.fillText(label, 256, 268);
        const texture = new THREE.CanvasTexture(canvas);
        texture.colorSpace = THREE.SRGBColorSpace;

        const cube = glassCube(0.72, color, 0.45);
        const text = new THREE.Mesh(
            new THREE.PlaneGeometry(0.72, 0.72),
            new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false })
        );
        text.position.z = 0.365;
        cube.add(text);
        cube.position.set(x, y, 0);
        mainGroup.add(cube);
        return { cube, y, turn };
    }
    const techCubes = [
        createTechCube("HTML", 0x2f6bff, -2.55, 1.1, 0.5),
        createTechCube("CSS", 0xb04cff, 2.15, 1.9, -0.5),
        createTechCube("JS", 0x438cff, 2.05, -1.4, -0.45)
    ];

    // 11 - SMALL FLOATING CRYSTALS
    const crystals = [[-3.3, 0.4], [0.45, 2.05], [2.95, 0.15], [-1.65, -1.95]].map(([x, y]) => {
        const crystal = glassCube(0.22, 0x9b4cff, 0.7);
        crystal.position.set(x, y, 0);
        crystal.rotation.set(isoX, isoY, 0);
        mainGroup.add(crystal);
        return { crystal, y };
    });

    // 12 - STAR PARTICLES
    const starPositions = [];
    for (let i = 0; i < 350; i++) {
        starPositions.push(
            (Math.random() - 0.5) * 12,
            (Math.random() - 0.5) * 9,
            -Math.random() * 4
        );
    }
    const starGeometry = new THREE.BufferGeometry();
    starGeometry.setAttribute("position", new THREE.Float32BufferAttribute(starPositions, 3));
    scene.add(new THREE.Points(starGeometry, new THREE.PointsMaterial({
        color: 0x91aaff, size: 0.025, transparent: true, opacity: 0.85
    })));

    // 13 - MOUSE INTERACTION
    let mouseX = 0, mouseY = 0;
    container.addEventListener("pointermove", (event) => {
        const rect = container.getBoundingClientRect();
        mouseX = (event.clientX - rect.left) / rect.width - 0.5;
        mouseY = (event.clientY - rect.top) / rect.height - 0.5;
    });
    container.addEventListener("pointerleave", () => { mouseX = 0; mouseY = 0; });

    // 14 - ANIMATION
    const clock = new THREE.Clock();
    function animate() {
        requestAnimationFrame(animate);
        const time = clock.getElapsedTime();

        mainGroup.rotation.y += (mouseX * 0.3 - mainGroup.rotation.y) * 0.03;
        mainGroup.rotation.x += (mouseY * 0.2 - mainGroup.rotation.x) * 0.03;

        sphere.rotation.y = sphereEdges.rotation.y = time * 0.12;
        coreCube.position.y = outerCube.position.y = Math.sin(time * 1.5) * 0.05;

        orbits.forEach(({ curve, spark, offset }) => {
            spark.position.copy(curve.getPointAt((time * 0.09 + offset) % 1));
        });
        techCubes.forEach(({ cube, y, turn }, i) => {
            cube.position.y = y + Math.sin(time * 1.3 + i) * 0.12;
            cube.rotation.set(0.3, turn + Math.sin(time * 0.7 + i) * 0.15, 0.06);
        });
        crystals.forEach(({ crystal, y }, i) => {
            crystal.position.y = y + Math.sin(time + i * 1.7) * 0.08;
        });

        renderer.render(scene, camera);
    }

    // 15 - RESPONSIVE
    function resize() {
        const width = container.clientWidth;
        const height = container.clientHeight;
        if (!width || !height) return;
        camera.aspect = width / height;
        camera.position.z = Math.max(2.6, 3.55 / camera.aspect) / Math.tan(Math.PI / 9);
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
    }
    new ResizeObserver(resize).observe(container);
    resize();
    animate();
})
.catch((error) => {
    console.error("Three.js Error:", error);
});
/* =========================================
   END THREE.JS
========================================= */