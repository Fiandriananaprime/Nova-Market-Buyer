import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  isWickerBasketModelLoaded,
  loadWickerBasketModel,
} from '../../lib/wickerBasketModel';

const START_AZIMUTH = THREE.MathUtils.degToRad(10);
const INTRO_DURATION = 1600;
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

export const WickerBasketViewer = ({
  onReady,
  animateIntro = true,
}: {
  onReady?: () => void;
  animateIntro?: boolean;
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>(() =>
    isWickerBasketModelLoaded() ? 'ready' : 'loading',
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }

    let active = true;
    let frame = 0;
    let model: THREE.Object3D | null = null;
    let introStart: number | null = null;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.set(0, 0.25, 3.8);

    const baseRadius = Math.hypot(camera.position.x, camera.position.z);
    const setAzimuth = (angle: number) => {
      camera.position.x = Math.sin(angle) * baseRadius;
      camera.position.z = Math.cos(angle) * baseRadius;
    };
    if (!prefersReducedMotion && animateIntro) {
      setAzimuth(START_AZIMUTH);
    }

    scene.add(new THREE.HemisphereLight(0xffffff, 0x8c7560, 2.2));

    const keyLight = new THREE.DirectionalLight(0xffffff, 3);
    keyLight.position.set(3, 5, 4);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xcbdcff, 1.5);
    fillLight.position.set(-4, 1, -3);
    scene.add(fillLight);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch (error) {
      console.error('Unable to initialize the 3D model viewer.', error);
      setStatus('error');
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);

    controls.enableDamping = true;
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.autoRotate = false;
    controls.minAzimuthAngle = -Math.PI / 4;
    controls.maxAzimuthAngle = Math.PI / 4;
    controls.minPolarAngle = Math.PI / 3;
    controls.maxPolarAngle = (2 * Math.PI) / 3;

    const cancelIntro = () => {
      introStart = null;
    };
    controls.addEventListener('start', cancelIntro);

    const resizeObserver = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width === 0 || height === 0) {
        return;
      }

      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    });
    resizeObserver.observe(container);

    const render = () => {
      if (!active) {
        return;
      }

      frame = window.requestAnimationFrame(render);

      if (introStart !== null) {
        const progress = Math.min(
          (performance.now() - introStart) / INTRO_DURATION,
          1,
        );
        setAzimuth(START_AZIMUTH * (1 - easeOutCubic(progress)));
        if (progress === 1) {
          introStart = null;
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };
    render();

    void loadWickerBasketModel()
      .then((loadedModel) => {
        if (!active) {
          return;
        }

        model = loadedModel.clone(true);
        const bounds = new THREE.Box3().setFromObject(model);
        const size = bounds.getSize(new THREE.Vector3());
        const center = bounds.getCenter(new THREE.Vector3());
        model.position.sub(center);

        const largestDimension = Math.max(size.x, size.y, size.z);
        if (largestDimension > 0) {
          model.scale.setScalar(1.7 / largestDimension);
        }
        model.rotation.x = THREE.MathUtils.degToRad(10);
        scene.add(model);
        controls.target.set(0, 0, 0);
        controls.update();
        setStatus('ready');
        onReady?.();

        // L'animation démarre une fois le modèle chargé
        if (!prefersReducedMotion && animateIntro) {
          introStart = performance.now();
        }
      })
      .catch((error: unknown) => {
        console.error('Unable to load the hero 3D model.', error);
        if (active) {
          setStatus('error');
        }
      });

    return () => {
      active = false;
      window.cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      controls.removeEventListener('start', cancelIntro);
      controls.dispose();
      if (model) {
        scene.remove(model);
      }
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [animateIntro, onReady]);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 overflow-hidden rounded-[32px]"
      role="group"
      aria-label="Modèle 3D d’un panier tressé"
    >
      {status === 'loading' && (
        <span
          className="absolute inset-0 z-[1] grid place-items-center text-sm text-[var(--color-ink-secondary)]"
          role="status"
        >
          Chargement du modèle 3D…
        </span>
      )}
      {status === 'error' && (
        <span
          className="absolute inset-0 z-[1] grid place-items-center text-sm text-[var(--color-ink-secondary)]"
          role="alert"
        >
          Le modèle 3D n’a pas pu être chargé.
        </span>
      )}
    </div>
  );
};