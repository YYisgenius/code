export class HandTracker {
    constructor(videoElement, onResultsCallback) {
        this.video = videoElement;
        this.onResults = onResultsCallback;
        this.hands = null;
        this.camera = null;
    }

    async init() {
        if (!window.Hands) {
            console.error("MediaPipe Hands not loaded");
            return;
        }

        this.hands = new window.Hands({
            locateFile: (file) => {
                return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
            }
        });

        this.hands.setOptions({
            maxNumHands: 1,
            modelComplexity: 1,
            minDetectionConfidence: 0.5,
            minTrackingConfidence: 0.5
        });

        this.hands.onResults(this.handleResults.bind(this));

        if (this.video && window.Camera) {
            this.camera = new window.Camera(this.video, {
                onFrame: async () => {
                    await this.hands.send({ image: this.video });
                },
                width: 640,
                height: 480
            });
            this.camera.start();
        }
    }

    handleResults(results) {
        // Detect Pinch
        // Detect Position
        // Callback({ x, y, isPinching })

        let data = null;

        if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
            const landmarks = results.multiHandLandmarks[0];

            // 4 = Thumb Tip, 8 = Index Tip
            const thumb = landmarks[4];
            const index = landmarks[8];

            // Calculate distance (Euclidean in 3D or just 2D)
            // Landmarks are 0-1, so distance is small
            const dx = thumb.x - index.x;
            const dy = thumb.y - index.y;
            const dz = thumb.z - index.z;
            const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);

            // Threshold for pinch (~0.05 to 0.1 usually)
            const isPinching = distance < 0.08;

            // Position to follow (use Index finger or center of palm)
            // Let's use Index tip for direct "drawing" feel
            const x = index.x;
            const y = index.y;

            data = { x, y, isPinching, distance };
        }

        if (this.onResults) {
            this.onResults(data);
        }
    }
}
