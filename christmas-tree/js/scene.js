import * as THREE from 'three';

export class Scene3D {
    constructor(container) {
        this.container = container;
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(75, this.width / this.height, 0.1, 1000);
        this.camera.position.z = 5;
        
        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setSize(this.width, this.height);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.container.appendChild(this.renderer.domElement);
        
        this.particles = null;
        this.particleCount = 4000;
        this.dummy = new THREE.Object3D();
        
        // Attributes for particles
        this.positions = new Float32Array(this.particleCount * 3);
        this.targetPositions = new Float32Array(this.particleCount * 3);
        this.colors = new Float32Array(this.particleCount * 3);
        
        this.initParticles();
        this.addLights();
        
        // State
        this.isTree = false;
        this.handPosition = new THREE.Vector3(0, 0, 0);
        
        window.addEventListener('resize', this.onWindowResize.bind(this));
    }
    
    addLights() {
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        this.scene.add(ambientLight);
        
        const pointLight = new THREE.PointLight(0xffffff, 1);
        pointLight.position.set(5, 5, 5);
        this.scene.add(pointLight);
    }
    
    initParticles() {
        const geometry = new THREE.BufferGeometry();
        
        // Initialize random positions (scattered)
        for (let i = 0; i < this.particleCount; i++) {
            const x = (Math.random() - 0.5) * 10;
            const y = (Math.random() - 0.5) * 10;
            const z = (Math.random() - 0.5) * 5; // flatter depth
            
            this.positions[i * 3] = x;
            this.positions[i * 3 + 1] = y;
            this.positions[i * 3 + 2] = z;
            
            this.colors[i * 3] = 1;
            this.colors[i * 3 + 1] = 1;
            this.colors[i * 3 + 2] = 1;
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(this.colors, 3));
        
        // Simple circle texture or standard material
        const material = new THREE.PointsMaterial({
            size: 0.1,
            vertexColors: true,
            blending: THREE.AdditiveBlending,
            depthTest: false,
            transparent: true
        });
        
        this.particles = new THREE.Points(geometry, material);
        this.scene.add(this.particles);
        
        // Calculate Tree Targets immediately
        this.treeTargets = this.calculateTreePositions();
        // Calculate Scatter Targets (random cloud)
        this.scatterTargets = this.calculateScatterPositions();
    }
    
    calculateTreePositions() {
        const targets = new Float32Array(this.particleCount * 3);
        for (let i = 0; i < this.particleCount; i++) {
            // Spiral Cone
            const t = i / this.particleCount; // 0 to 1
            const spiral = t * 20 * Math.PI; // number of turns
            const radius = 2.5 * (1 - t); // radius gets smaller at top
            const height = t * 5 - 2.5; // -2.5 to 2.5
            
            const x = Math.cos(spiral) * radius;
            const y = height;
            const z = Math.sin(spiral) * radius;
            
            targets[i * 3] = x;
            targets[i * 3 + 1] = y;
            targets[i * 3 + 2] = z;
        }
        return targets;
    }
    
    calculateScatterPositions() {
        const targets = new Float32Array(this.particleCount * 3);
        for (let i = 0; i < this.particleCount; i++) {
            targets[i * 3] = (Math.random() - 0.5) * 15;
            targets[i * 3 + 1] = (Math.random() - 0.5) * 15;
            targets[i * 3 + 2] = (Math.random() - 0.5) * 10;
        }
        return targets;
    }
    
    update(handData) {
        if (!handData) return;
        
        // Update State based on pinch
        this.isTree = handData.isPinching;
        
        // Map hand position (0-1) to World Space (-viewport to +viewport)
        // Hand coordinates: x: 0 (left) -> 1 (right), y: 0 (top) -> 1 (bottom)
        const targetX = (1 - handData.x) * 10 - 5; // Mirror x
        const targetY = (1 - handData.y) * 8 - 4; // Invert y
        
        // Smoothly move the group or adjust target calculation?
        // Easiest is to move the whole particle system or apply offset to targets.
        // Let's move the particle system container for direct following.
        // Smooth damping
        this.particles.position.x += (targetX - this.particles.position.x) * 0.1;
        this.particles.position.y += (targetY - this.particles.position.y) * 0.1;
        
        // Update Particles
        const positions = this.particles.geometry.attributes.position.array;
        const targetSource = this.isTree ? this.treeTargets : this.scatterTargets;
        
        // Color transition
        const colors = this.particles.geometry.attributes.color.array;
        
        for (let i = 0; i < this.particleCount; i++) {
            const px = positions[i * 3];
            const py = positions[i * 3 + 1];
            const pz = positions[i * 3 + 2];
            
            const tx = targetSource[i * 3];
            const ty = targetSource[i * 3 + 1];
            const tz = targetSource[i * 3 + 2];
            
            // Lerp position
            positions[i * 3] += (tx - px) * 0.05;
            positions[i * 3 + 1] += (ty - py) * 0.05;
            positions[i * 3 + 2] += (tz - pz) * 0.05;
            
            // Color: Green/Red/Gold for Tree, Blue/White for Scatter
            if (this.isTree) {
                // Mix random green/red/gold
                // Let's just make it Greenish
                const r = this.isTree ? (Math.random() > 0.8 ? 1 : 0.1) : 0.5;
                const g = this.isTree ? (Math.random() > 0.8 ? 0.8 : 1) : 0.5;
                const b = this.isTree ? 0.1 : 1;
                
                 // Simple lerp for color is expensive per frame with random, let's precalc or just shift
                 // For now, let's just shift based on state (simpler)
                 colors[i * 3] += (r - colors[i * 3]) * 0.05;
                 colors[i * 3 + 1] += (g - colors[i * 3 + 1]) * 0.05;
                 colors[i * 3 + 2] += (b - colors[i * 3 + 2]) * 0.05;
            } else {
                 colors[i * 3] += (0.8 - colors[i * 3]) * 0.05;
                 colors[i * 3 + 1] += (0.9 - colors[i * 3 + 1]) * 0.05;
                 colors[i * 3 + 2] += (1.0 - colors[i * 3 + 2]) * 0.05;
            }
        }
        
        this.particles.geometry.attributes.position.needsUpdate = true;
        this.particles.geometry.attributes.color.needsUpdate = true;
        
        // Rotate tree slightly if formed
        if (this.isTree) {
            this.particles.rotation.y += 0.01;
        } else {
             this.particles.rotation.y *= 0.95;
        }
        
        this.renderer.render(this.scene, this.camera);
    }
    
    onWindowResize() {
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.camera.aspect = this.width / this.height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(this.width, this.height);
    }
}
