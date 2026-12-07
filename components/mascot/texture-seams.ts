import { LinearFilter, Mesh, MeshStandardMaterial, type Object3D } from "three";

/**
 * Meshy packs a model's UV islands edge to edge, so the smaller mipmap levels bleed the gaps
 * into thin light lines once the model is drawn small (the Shiba's face, the fox's neck,
 * Pipo's cap). Sampling the full texture (no mipmaps) keeps the seams invisible. Meant for
 * the few characters on screen, not for every tree: without mipmaps distant detail shimmers.
 */
export function sampleWithoutMipmaps(root: Object3D): void {
  root.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    const materials = Array.isArray(node.material) ? node.material : [node.material];
    for (const material of materials) {
      if (!(material instanceof MeshStandardMaterial)) continue;
      const textures = [
        material.map,
        material.normalMap,
        material.roughnessMap,
        material.metalnessMap,
      ];
      for (const texture of textures) {
        if (!texture) continue;
        texture.generateMipmaps = false;
        texture.minFilter = LinearFilter;
        texture.needsUpdate = true;
      }
    }
  });
}
