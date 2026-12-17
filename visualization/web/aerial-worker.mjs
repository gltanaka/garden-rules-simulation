// Decode off the rendering thread. A standalone deployment can omit this
// sibling asset, so absence or an HTML fallback is a normal result.
self.onmessage = async () => {
  try {
    const url = new URL('../site-reference/rinconada-aerial-ground.png', import.meta.url);
    const response = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (response.ok) {
      const bitmap = await createImageBitmap(await response.blob(), { imageOrientation: 'flipY' });
      self.postMessage(bitmap, [bitmap]);
      return;
    }
  } catch {
    /* keep the procedural surround */
  }
  self.postMessage(null);
};
