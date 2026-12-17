// Optional sibling files may be absent when serving only this directory.
self.onmessage = async ({ data }) => {
  try {
    const aerial = data === 'aerial';
    const path = aerial
      ? '../site-reference/rinconada-satellite-overview.png'
      : '../../comparison/simcity-kernel.json';
    const res = await fetch(new URL(path, import.meta.url), {
      cache: 'no-cache',
      signal: AbortSignal.timeout(4500),
    });
    if (res.ok) {
      if (aerial) {
        const bitmap = await createImageBitmap(await res.blob());
        self.postMessage(bitmap, [bitmap]);
      } else self.postMessage(await res.json());
      return;
    }
  } catch {}
  self.postMessage(null);
};
