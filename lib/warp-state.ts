// Shared mutable state between the scrubbed master timeline and the lazily
// loaded WebGL warp engine. The timeline tweens these numbers; the shader
// reads them every frame. Keeping it a plain module singleton avoids any
// React re-render traffic at 60fps.
export const warpState = {
  /** 0..1 melt progress between the suitcase interior and the lounge */
  p: 0,
  /** 0..1 intensity bump for chromatic aberration / fever tint */
  boost: 0,
};
