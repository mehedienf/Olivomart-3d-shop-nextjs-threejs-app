export interface WebGLSupportResult {
  supported: boolean;
  version: 0 | 1 | 2;
  reason?: string;
}

/**
 * Checks whether the current browser context can create a WebGL2 (or fallback WebGL1) context.
 */
export function detectWebGLSupport(): WebGLSupportResult {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { supported: false, version: 0, reason: 'No browser DOM environment available.' };
  }

  try {
    const canvas = document.createElement('canvas');
    const gl2 = canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false });
    if (gl2) {
      return { supported: true, version: 2 };
    }

    const gl1 =
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('experimental-webgl', { failIfMajorPerformanceCaveat: false });
    if (gl1) {
      return { supported: true, version: 1 };
    }

    return {
      supported: false,
      version: 0,
      reason: 'WebGL is disabled or unsupported on this device/browser.',
    };
  } catch (error) {
    return {
      supported: false,
      version: 0,
      reason: error instanceof Error ? error.message : 'Failed to initialize WebGL context.',
    };
  }
}
