export function usePrefersReducedMotion(): boolean {
  return typeof window !== "undefined"
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;
}

export function useIsWebGL(): boolean {
  if (typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return !!(
      canvas.getContext("webgl2") ||
      canvas.getContext("webgl") ||
      canvas.getContext("experimental-webgl")
    );
  } catch {
    return false;
  }
}

export function disposeScene(scene: { traverse?: (cb: (o: unknown) => void) => void }) {
  // helper for explicit cleanup of geometries/materials
  scene.traverse?.((obj) => {
    const o = obj as { geometry?: { dispose(): void }; material?: unknown };
    o.geometry?.dispose();
    const mat = o.material;
    if (Array.isArray(mat)) mat.forEach((m) => (m as { dispose(): void }).dispose());
    else (mat as { dispose?: () => void } | undefined)?.dispose?.();
  });
}
