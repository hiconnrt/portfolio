import { PlaneGeometry, ShaderMaterial, Mesh, Texture } from 'three'
import noise from './shaders/noise.glsl?raw'
export function quad(fragment, values) {
  const uniforms = Object.fromEntries(
    Object.entries(values).map(([key, value]) => [key, { value }]),
  )
  const material = new ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: noise + fragment,
  })
  const mesh = new Mesh(new PlaneGeometry(2, 2), material)
  mesh.frustumCulled = false
  return {
    mesh,
    uniforms,
    dispose() {
      material.dispose()
      mesh.geometry.dispose()
    },
  }
}
export function texture(img) {
  const t = new Texture(img)
  t.needsUpdate = true
  return t
}
