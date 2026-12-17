import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import type { Object3D } from 'three';
import modelUrl from '../imports/wicker_basket.glb?url';

let model: Object3D | null = null;
let modelPromise: Promise<Object3D> | null = null;

export const isWickerBasketModelLoaded = () => model !== null;

export const loadWickerBasketModel = (): Promise<Object3D> => {
  if (model) return Promise.resolve(model);
  if (modelPromise) return modelPromise;

  modelPromise = fetch(modelUrl, { cache: 'force-cache' })
    .then((response) => {
      if (!response.ok) {
        throw new Error(`Unable to load the 3D model (${response.status}).`);
      }
      return response.arrayBuffer();
    })
    .then(
      (data) =>
        new Promise<Object3D>((resolve, reject) => {
          new GLTFLoader().parse(
            data,
            new URL('.', window.location.href).href,
            (gltf) => resolve(gltf.scene),
            reject,
          );
        }),
    )
    .then((loadedModel) => {
      model = loadedModel;
      return loadedModel;
    })
    .catch((error: unknown) => {
      modelPromise = null;
      throw error;
    });

  return modelPromise;
};

export const WICKER_BASKET_WARMUP_EVENT = 'nova-wicker-basket-warmup';
