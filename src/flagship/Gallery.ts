import * as T from 'three'
import { pic, motion, find } from './common'
export type View = {
  zone: number
  focus: boolean
  x: number
  yaw: number
  pitch: number
}
export function gallery(
  canvas: HTMLCanvasElement,
  pin: HTMLElement,
  zones: string[][],
  view: View,
  fail: () => void,
  select: (i: number) => void,
) {
  const gl = new T.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'low-power',
    }),
    scene = new T.Scene(),
    camera = new T.PerspectiveCamera(57, 1, 0.1, 90)
  gl.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 700 ? 1.15 : 1.6))
  scene.background = new T.Color(0x132526)
  scene.fog = new T.FogExp2(0x142526, 0.016)
  const textures: T.Texture[] = [],
    loader = new T.TextureLoader(),
    mats = new Set<T.Material>(),
    cube = new T.BoxGeometry(),
    plane = new T.PlaneGeometry(),
    targets: T.Mesh[] = [],
    panels: T.Mesh[] = [],
    lights: T.PointLight[] = []
  let raf = 0,
    dead = false,
    visible = true,
    first = true,
    previous = 0
  const request = () => {
    if (!raf && !dead && visible && !document.hidden)
      raf = requestAnimationFrame(frame)
  }
  function texture(name: string) {
    const t = loader.load(pic(name), request, undefined, fail)
    t.colorSpace = T.SRGBColorSpace
    textures.push(t)
    return t
  }
  function mesh(
    geo: T.BufferGeometry,
    mat: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d = 1,
  ) {
    const m = new T.Mesh(geo, mat)
    m.position.set(x, y, z)
    m.scale.set(w, h, d)
    scene.add(m)
    mats.add(mat)
    return m
  }
  const solid = (color: number, map?: T.Texture) =>
    new T.MeshStandardMaterial({ color, map: map || null, roughness: 0.57 })
  const luminous = (color: number, map?: T.Texture) =>
    new T.MeshBasicMaterial({ color, map: map || null })
  const stone = texture('stone-grain'),
    wall = solid(0x446968, stone),
    trim = solid(0xb19666),
    glow = luminous(0xffe3af),
    dark = solid(0x1b2423),
    width = zones.length * 10
  scene.add(new T.HemisphereLight(0xfff3da, 0x708788, 1.6))
  mesh(cube, dark, width / 2 - 5, 5.4, 0, width, 0.3, 17)
  for (const x of [-5.1, width - 5]) {
    mesh(cube, wall, x, 2.6, 0, 0.22, 5.4, 17)
    for (let z = -3; z < 7; z += 0.24)
      mesh(cube, dark, x + (x < 0 ? 0.14 : -0.14), 2.6, z, 0.09, 5.3, 0.075)
  }
  for (let i = 0; i < zones.length; i++) {
    const x = i * 10,
      [, photo, id] = zones[i],
      p = find(id)!,
      art = texture(photo),
      product = texture(p.images[0] + '-sm')
    mesh(cube, wall, x, 2.6, -4.7, 10, 5.4, 0.4)
    mesh(cube, wall, x - 4.84, 2.6, -3.8, 0.32, 5.3, 1.6)
    mesh(cube, trim, x - 4.62, 2.6, -4, 0.035, 5.2, 0.05)
    mesh(cube, glow, x, 5.2, -3.5, 9.4, 0.028, 0.045)
    mesh(cube, dark, x - 1, 2.65, -4.4, 6.85, 4.42, 0.15)
    const mural = mesh(
      plane,
      luminous(0xffffff, art),
      x - 1,
      2.65,
      -4.31,
      6.72,
      4.3,
    )
    const stand = mesh(cube, wall, x + 3, 0.54, -2.7, 1.94, 1.08, 1.04)
    mesh(cube, trim, x + 3, 1.09, -2.7, 1.95, 0.025, 1.05)
    mesh(cube, glow, x + 3, 1.12, -2.7, 1.86, 0.018, 0.93)
    mesh(cube, dark, x + 3, 2.16, -2.72, 1.92, 2.03, 0.09)
    mesh(cube, luminous(0xffffff), x + 3, 2.16, -2.67, 1.87, 1.99, 0.008)
    const productMat = luminous(0xffffff, product)
    productMat.alphaTest = 0.15
    const panel = mesh(plane, productMat, x + 3, 2.16, -2.66, 1.86, 1.97)
    panels.push(panel)
    for (const m of [mural, stand, panel]) {
      m.userData.zone = i
      targets.push(m)
    }
    const light = new T.PointLight(0xffdb9e, 10, 7)
    light.position.set(x + 3, 3.85, -2)
    scene.add(light)
    lights.push(light)
    for (const m of [mural, panel]) {
      const mirror = mesh(
        plane,
        m.material as T.Material,
        m.position.x,
        -m.position.y,
        m.position.z,
        m.scale.x,
        -m.scale.y,
      )
      mirror.renderOrder = -1
    }
    for (let j = 0; j < 4; j++) {
      const floor = solid(0x77736a, stone)
      floor.transparent = true
      floor.opacity = 0.83
      const tile = mesh(plane, floor, x - 3.75 + j * 2.5, 0, 0, 2.49, 17)
      tile.rotation.x = -Math.PI / 2
    }
  }
  // Keep source proportions inside the illuminated display frames.
  function fit() {
    for (const m of panels) {
      const t = (m.material as T.MeshBasicMaterial).map
      if (!t?.image) continue
      const a = t.image.width / t.image.height
      m.scale.set(Math.min(1.86, 1.97 * a), Math.min(1.97, 1.86 / a), 1)
    }
  }
  const target = new T.Vector3(),
    point = new T.Vector3()
  camera.rotation.order = 'YXZ'
  function frame(now: number) {
    raf = 0
    fit()
    const v = view,
      i = v.zone,
      narrow = camera.aspect < 0.9,
      k =
        first || !motion()
          ? 1
          : 1 - Math.exp(-Math.min(0.06, (now - previous) / 1000) * 6)
    previous = now
    first = false
    target.set(
      i * 10 + (v.focus ? (narrow ? 3 : 4.15) : v.x + (narrow ? 1.64 : 0.75)),
      v.focus ? 2.1 : 1.7,
      v.focus ? (narrow ? 1.7 : 0.5) : narrow ? 5.55 : 2.6,
    )
    camera.position.lerp(target, k)
    const yaw = v.focus ? 0 : v.yaw + (narrow ? 0.01 : 0.18),
      pitch = v.focus ? 0.02 : v.pitch + 0.045
    camera.rotation.y += (yaw - camera.rotation.y) * k
    camera.rotation.x += (pitch - camera.rotation.x) * k
    panels.forEach((m, j) => {
      lights[j].intensity = v.focus ? (j === i ? 16 : 4) : 10
      ;(m.material as T.MeshBasicMaterial).color.setScalar(
        v.focus && j !== i ? 0.48 : 1,
      )
    })
    gl.render(scene, camera)
    point.copy(panels[i].position).project(camera)
    pin.style.left = 50 + point.x * 50 + '%'
    pin.style.top = 50 - point.y * 50 + '%'
    pin.style.visibility =
      Math.abs(point.x) > 0.92 || Math.abs(point.y) > 0.68
        ? 'hidden'
        : 'visible'
    if (
      camera.position.distanceTo(target) +
        Math.abs(yaw - camera.rotation.y) +
        Math.abs(pitch - camera.rotation.x) >
      0.001
    )
      request()
  }
  const resize = new ResizeObserver(() => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    gl.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    request()
  })
  resize.observe(canvas)
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
    request()
  })
  io.observe(canvas)
  const cast = new T.Raycaster()
  function click(e: MouseEvent) {
    if (e.defaultPrevented) return
    const b = canvas.getBoundingClientRect()
    cast.setFromCamera(
      new T.Vector2(
        ((e.clientX - b.left) / b.width) * 2 - 1,
        1 - ((e.clientY - b.top) / b.height) * 2,
      ),
      camera,
    )
    const hit = cast.intersectObjects(targets, false)[0]
    if (hit) select(hit.object.userData.zone)
  }
  canvas.addEventListener('click', click)
  canvas.addEventListener('webglcontextlost', fail)
  document.addEventListener('visibilitychange', request)
  request()
  return {
    request,
    dispose() {
      dead = true
      cancelAnimationFrame(raf)
      resize.disconnect()
      io.disconnect()
      canvas.removeEventListener('click', click)
      canvas.removeEventListener('webglcontextlost', fail)
      document.removeEventListener('visibilitychange', request)
      cube.dispose()
      plane.dispose()
      mats.forEach((m) => m.dispose())
      textures.forEach((t) => t.dispose())
      gl.dispose()
      gl.forceContextLoss()
    },
  }
}
