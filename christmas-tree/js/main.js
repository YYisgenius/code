import { Scene3D } from './scene.js';
import { HandTracker } from './hand-tracking.js';

window.addEventListener('load', async () => {
    const loadingScreen = document.getElementById('loading');
    const videoElement = document.querySelector('.input_video');
    const container = document.getElementById('canvas-container');

    // 1. Setup Scene
    const scene = new Scene3D(container);

    // State buffer
    let latestHandData = null;

    // 2. Setup Hand Tracking
    const tracker = new HandTracker(videoElement, (data) => {
        latestHandData = data;
        if (loadingScreen && data) {
            loadingScreen.style.display = 'none';
        }
    });

    await tracker.init();

    // 3. Animation Loop
    function animate() {
        requestAnimationFrame(animate);
        scene.update(latestHandData);
    }

    animate();
});
