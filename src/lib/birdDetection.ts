import type { ObjectDetection } from "@tensorflow-models/coco-ssd";

export type CropRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

let modelPromise: Promise<ObjectDetection> | null = null;

async function getModel() {
  if (!modelPromise) {
    modelPromise = (async () => {
      const tf = await import("@tensorflow/tfjs");

      await tf.ready();

      const cocoSsd = await import("@tensorflow-models/coco-ssd");

      return cocoSsd.load({
        base: "lite_mobilenet_v2",
      });
    })().catch((error) => {
      modelPromise = null;
      throw error;
    });
  }

  return modelPromise;
}

export async function detectBird(source: ImageBitmap) {
  const model = await getModel();

  const scale = Math.min(1, 1200 / Math.max(source.width, source.height));

  const canvas = document.createElement("canvas");

  canvas.width = Math.max(1, Math.round(source.width * scale));
  canvas.height = Math.max(1, Math.round(source.height * scale));

  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("No se ha podido crear el contexto del canvas.");
  }

  context.drawImage(source, 0, 0, canvas.width, canvas.height);

  const predictions = await model.detect(canvas);

  const bird = predictions
    .filter((prediction) => prediction.class === "bird")
    .sort((a, b) => b.score - a.score)[0];

  if (!bird) {
    return null;
  }

  const [x, y, width, height] = bird.bbox;

  const scaleX = source.width / canvas.width;
  const scaleY = source.height / canvas.height;

  return {
    x: x * scaleX,
    y: y * scaleY,
    width: width * scaleX,
    height: height * scaleY,
    confidence: bird.score,
  };
}

export function getBirdCrop(source: ImageBitmap, bird: CropRect): CropRect {
  const size = Math.floor(Math.min(source.width / 4, source.height / 3));

  const width = size * 4;
  const height = size * 3;

  const centerX = bird.x + bird.width / 2;
  const centerY = bird.y + bird.height / 2;

  const topMargin = bird.height * 0.1;

  const preferredY = Math.min(centerY - height / 2, bird.y - topMargin);

  const x = Math.round(
    Math.max(0, Math.min(centerX - width / 2, source.width - width)),
  );

  const y = Math.round(
    Math.max(0, Math.min(preferredY, source.height - height)),
  );

  return { x, y, width, height };
}
