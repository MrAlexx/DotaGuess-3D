import * as THREE from 'three'

type Mode = { id: string; page: string; color: number }

function makeSurfaceTexture(base: string, grain: string, seed: number) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = base
  ctx.fillRect(0, 0, 512, 512)
  let value = seed
  const random = () => { value = (value * 1664525 + 1013904223) >>> 0; return value / 4294967296 }
  for (let i = 0; i < 18000; i++) {
    const x = random() * 512, y = random() * 512
    const s = .4 + random() * 2.2
    ctx.globalAlpha = .035 + random() * .12
    ctx.fillStyle = grain
    ctx.fillRect(x, y, s, s)
  }
  ctx.globalAlpha = 1
  for (let i = 0; i < 90; i++) {
    const x = random() * 512, y = random() * 512
    ctx.strokeStyle = grain
    ctx.globalAlpha = .035 + random() * .08
    ctx.lineWidth = .5 + random() * 1.5
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + (random() - .5) * 28, y + (random() - .5) * 28)
    ctx.stroke()
  }
  ctx.globalAlpha = 1
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  texture.anisotropy = 8
  return texture
}

export function createRealmWorld(
  host: HTMLDivElement,
  modes: Mode[],
  onSelect: (id: string) => void,
  onEnter: (page: any) => void,
  onSecret: () => void,
) {
  const scene = new THREE.Scene()
  scene.fog = new THREE.FogExp2(0x111820, .012)
  const camera = new THREE.PerspectiveCamera(35, 1, .1, 180)
  camera.position.set(0, 8.7, 19.6)

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.12
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.domElement.className = 'realm-canvas'
  renderer.domElement.setAttribute('aria-label', 'Інтерактивна арена DotaGuess — шість порталів випробувань')
  host.appendChild(renderer.domElement)

  scene.add(new THREE.HemisphereLight(0xc8d9d6, 0x17151a, 1.65))
  const sun = new THREE.DirectionalLight(0xffdfb0, 2.8)
  sun.position.set(-8, 15, 7)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.camera.left = -15; sun.shadow.camera.right = 15
  sun.shadow.camera.top = 15; sun.shadow.camera.bottom = -15
  scene.add(sun)
  const cold = new THREE.DirectionalLight(0x7296b9, 1.8)
  cold.position.set(10, 8, -10)
  scene.add(cold)
  const world = new THREE.Group()
  world.scale.setScalar(1.08)
  scene.add(world)

  const terrainMap = makeSurfaceTexture('#59654b', '#b6a77c', 31)
  const stoneMap = makeSurfaceTexture('#827866', '#d1c2a0', 91)
  const rockMap = makeSurfaceTexture('#343b3c', '#92918a', 151)
  const mat = (color: number, roughness = .88, metalness = 0, map?: THREE.Texture) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness, map })

  // The island now follows the square battlefield layout from ev5i4a1s88ke1.
  const islandShape = new THREE.Shape()
  islandShape.moveTo(-9.65, -6.15)
  islandShape.lineTo(9.65, -6.15)
  islandShape.quadraticCurveTo(10.15, -6.15, 10.15, -5.65)
  islandShape.lineTo(10.15, 5.65)
  islandShape.quadraticCurveTo(10.15, 6.15, 9.65, 6.15)
  islandShape.lineTo(-9.65, 6.15)
  islandShape.quadraticCurveTo(-10.15, 6.15, -10.15, 5.65)
  islandShape.lineTo(-10.15, -5.65)
  islandShape.quadraticCurveTo(-10.15, -6.15, -9.65, -6.15)
  const island = new THREE.Mesh(new THREE.ExtrudeGeometry(islandShape, {
    depth: 2.25, bevelEnabled: true, bevelSegments: 4, steps: 1, bevelSize: .22, bevelThickness: .2,
  }), mat(0x393a35, .96, .04, rockMap))
  island.rotation.x = -Math.PI / 2
  island.position.y = -2.45
  island.receiveShadow = true
  island.castShadow = true
  world.add(island)

  const lowerRim = new THREE.Mesh(new THREE.BoxGeometry(20.2, .16, 12.5), new THREE.MeshStandardMaterial({
    color: 0x5d5142, roughness: .58, metalness: .38, map: stoneMap, bumpMap: stoneMap, bumpScale: .055,
  }))
  lowerRim.position.set(0, -2.24, 0)
  world.add(lowerRim)

  const battlefieldTexture = new THREE.TextureLoader().load('/assets/arena/ancient-battlefield-map.png')
  battlefieldTexture.colorSpace = THREE.SRGBColorSpace
  battlefieldTexture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
  const terrain = new THREE.Mesh(new THREE.PlaneGeometry(20.25, 13.05), new THREE.MeshBasicMaterial({
    map: battlefieldTexture, transparent: true, alphaTest: .015, side: THREE.DoubleSide, depthWrite: true,
  }))
  terrain.rotation.x = -Math.PI / 2
  terrain.position.y = .045
  terrain.receiveShadow = true
  world.add(terrain)

  const edgeGlow = new THREE.Mesh(new THREE.PlaneGeometry(19.9, 12.8), new THREE.MeshBasicMaterial({
    color: 0x79c8bd, transparent: true, opacity: .035, blending: THREE.AdditiveBlending, depthWrite: false,
  }))
  edgeGlow.rotation.x = -Math.PI / 2
  edgeGlow.position.y = .055
  world.add(edgeGlow)

  // Five custom low-poly 3D rune relics, modelled from the Dota rune silhouettes.
  const runeColors = [0x54d86a, 0xe34b38, 0xf0bd58, 0x5aaeff, 0xa66bff]
  const runeAnchors = [
    [-8.9, 2.15, 1.35], [-6.6, 2.55, -4.45], [0, 2.85, -5.55], [6.6, 2.55, -4.45], [8.9, 2.15, 1.35],
  ] as const
  const runeGroups: THREE.Group[] = []
  const runeAuras: THREE.Mesh[] = []
  const runeMaterials = runeColors.map(color => new THREE.MeshStandardMaterial({
    color, emissive: color, emissiveIntensity: 1.25, roughness: .2, metalness: .58, flatShading: true,
  }))
  const runeCoreMaterials = runeColors.map(color => new THREE.MeshStandardMaterial({
    color: 0xffffff, emissive: color, emissiveIntensity: 2.1, roughness: .16, metalness: .42, transparent: true, opacity: .92,
  }))
  runeAnchors.forEach((anchor, i) => {
    const group = new THREE.Group()
    group.position.set(anchor[0], anchor[1], anchor[2])
    group.userData.floatPhase = i * 1.27
    world.add(group)
    const color = runeColors[i]
    // Fully modelled faceted rune: crystal body, crown shards and a metallic orbit.
    const bodyGeometry = i % 2 === 0 ? new THREE.OctahedronGeometry(.58, 0) : new THREE.DodecahedronGeometry(.52, 0)
    const body = new THREE.Mesh(bodyGeometry, runeMaterials[i])
    body.scale.set(.82, 1.22, .72)
    body.rotation.set(.18, .25 + i * .4, .12)
    body.castShadow = true
    group.add(body)
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(.29, 0), runeCoreMaterials[i])
    core.scale.set(.78, 1.35, .78)
    core.rotation.set(.2, -.3, .18)
    group.add(core)
    const crown = new THREE.Group()
    for (let shard = 0; shard < 4; shard++) {
      const spike = new THREE.Mesh(new THREE.TetrahedronGeometry(.23, 0), runeMaterials[i])
      const angle = shard * Math.PI / 2 + .35
      spike.position.set(Math.cos(angle) * .38, .34 + (shard % 2) * .08, Math.sin(angle) * .38)
      spike.scale.set(.62, 1.35, .62)
      spike.rotation.set(.2, angle, -.22)
      spike.castShadow = true
      crown.add(spike)
    }
    group.add(crown)
    const orbit = new THREE.Mesh(new THREE.TorusGeometry(.72, .035, 8, 48), new THREE.MeshStandardMaterial({
      color, emissive: color, emissiveIntensity: .85, metalness: .82, roughness: .28,
    }))
    orbit.rotation.x = Math.PI * .5
    orbit.rotation.y = .38 + i * .23
    group.add(orbit)
    const aura = new THREE.Mesh(new THREE.SphereGeometry(.78, 16, 12), new THREE.MeshBasicMaterial({
      color, transparent: true, opacity: .055, blending: THREE.AdditiveBlending, depthWrite: false,
    }))
    group.add(aura)
    runeAuras.push(aura)
    const light = new THREE.PointLight(color, 3.2, 4.8, 2)
    light.position.set(0, 0, .2)
    group.add(light)
    runeGroups.push(group)
  })

  // The former floating altar/core centerpiece is intentionally removed.
  void onSecret

  const loader = new THREE.TextureLoader()
  const gateTextures = [loader.load('/assets/twin-gates/radiant.webp'), loader.load('/assets/twin-gates/dire.webp')]
  gateTextures.forEach(texture => {
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
  })

  const gates: { id: string; group: THREE.Group; ring: THREE.Mesh; disc: THREE.Mesh; light: THREE.PointLight; angle: number }[] = []
  // Concave arc: the centre recedes from the viewer while both wings come forward.
  // Camera is on +Z, therefore the outer portals use larger Z values.
  const positions = [[-8.0, 2.35], [-4.8, -0.55], [-1.6, -4.05], [1.6, -4.05], [4.8, -0.55], [8.0, 2.35]] as const
  const ringShader = (color: number) => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(color) }, uPower: { value: .8 } },
    vertexShader: 'varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: 'varying vec2 vUv; uniform float uTime; uniform vec3 uColor; uniform float uPower; void main(){vec2 p=vUv-.5; float r=length(p); float edge=1.0-smoothstep(.20,.49,r); float core=exp(-r*8.0); float wave=.76+.16*sin(uTime*2.4+r*34.0)+.08*sin(uTime*5.2-r*22.0); float rays=pow(max(0.0,sin(atan(p.y,p.x)*13.0+uTime*1.7)),8.0); float alpha=(edge*.32+core*.4+rays*.14)*wave*uPower; vec3 col=mix(uColor,vec3(1.0),core*.5+rays*.15); gl_FragColor=vec4(col,alpha);}',
  })

  modes.forEach((mode, index) => {
    const group = new THREE.Group()
    // Map surface is y=.045; align each plinth's bottom face exactly to it.
    group.position.set(positions[index][0], .245, positions[index][1])
    group.rotation.y = (index - (modes.length - 1) / 2) * -.06
    world.add(group)
    const texture = gateTextures[index === 0 || index === 2 || index === 4 ? 0 : 1]
    const portalScale = .92
    const image = new THREE.Mesh(new THREE.PlaneGeometry(3.75 * portalScale, 4.25 * portalScale), new THREE.MeshBasicMaterial({
      map: texture, transparent: true, alphaTest: .035, side: THREE.DoubleSide, depthWrite: false,
    }))
    image.position.set(0, 2.13 * portalScale, 0)
    group.add(image)
    const tint = new THREE.Mesh(new THREE.PlaneGeometry(2.1 * portalScale, 2.35 * portalScale), ringShader(mode.color))
    tint.position.set(0, 2.1 * portalScale, .12); group.add(tint)
    const halo = new THREE.Mesh(new THREE.TorusGeometry(1.03, .055, 12, 72), new THREE.MeshBasicMaterial({
      color: mode.color, transparent: true, opacity: .48, blending: THREE.AdditiveBlending, depthWrite: false,
    }))
    halo.position.set(0, 2.12 * portalScale, .18); halo.scale.set(portalScale, 1.12 * portalScale, 1); group.add(halo)
    const inner = new THREE.Mesh(new THREE.CircleGeometry(.9, 64), new THREE.MeshBasicMaterial({
      color: mode.color, transparent: true, opacity: .12, blending: THREE.AdditiveBlending, depthWrite: false,
    }))
    inner.position.set(0, 2.1 * portalScale, .24); inner.scale.setScalar(portalScale); group.add(inner)
    const lamp = new THREE.PointLight(mode.color, 7, 5.5, 2)
    lamp.position.set(0, 2.1 * portalScale, .7); group.add(lamp)
    const base = new THREE.Mesh(new THREE.CylinderGeometry(.82, 1.12, .2, 8), mat(0x554b3e, .62, .25, stoneMap))
    base.position.y = -.1; base.castShadow = true; base.receiveShadow = true; group.add(base)
    const groundHalo = new THREE.Mesh(new THREE.TorusGeometry(1.02, .045, 8, 48), new THREE.MeshBasicMaterial({
      color: mode.color, transparent: true, opacity: .42, blending: THREE.AdditiveBlending, depthWrite: false,
    }))
    groundHalo.rotation.x = Math.PI / 2
    groundHalo.position.set(0, -.18, 0)
    group.add(groundHalo)
    gates.push({ id: mode.id, group, ring: tint, disc: inner, light: lamp, angle: index / modes.length * Math.PI * 2 })
  })

  const particleCount = 340
  const particlePositions = new Float32Array(particleCount * 3)
  const particleColors = new Float32Array(particleCount * 3)
  for (let i = 0; i < particleCount; i++) {
    particlePositions[i * 3] = (Math.random() - .5) * 22
    particlePositions[i * 3 + 1] = .15 + Math.random() * 4.8
    particlePositions[i * 3 + 2] = (Math.random() - .5) * 15
    const color = new THREE.Color(runeColors[i % runeColors.length])
    particleColors[i * 3] = color.r; particleColors[i * 3 + 1] = color.g; particleColors[i * 3 + 2] = color.b
  }
  const particleGeometry = new THREE.BufferGeometry()
  particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3))
  particleGeometry.setAttribute('color', new THREE.BufferAttribute(particleColors, 3))
  const particles = new THREE.Points(particleGeometry, new THREE.PointsMaterial({
    size: .058, vertexColors: true, transparent: true, opacity: .62, blending: THREE.AdditiveBlending, depthWrite: false,
  }))
  world.add(particles)

  const raycaster = new THREE.Raycaster()
  const pointer = new THREE.Vector2(9, 9)
  let pointerX = 0, pointerY = 0, hovered = 'classic'
  const targets = gates.flatMap(gate => gate.group.children)
  const move = (event: PointerEvent) => {
    const rect = renderer.domElement.getBoundingClientRect()
    pointer.x = (event.clientX - rect.left) / rect.width * 2 - 1
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
    pointerX = pointer.x; pointerY = pointer.y
    raycaster.setFromCamera(pointer, camera)
    const hit = raycaster.intersectObjects(targets, false)[0]
    const gate = hit && gates.find(item => item.group.children.includes(hit.object as THREE.Object3D))
    renderer.domElement.style.cursor = hit ? 'pointer' : 'grab'
    if (gate && hovered !== gate.id) { hovered = gate.id; onSelect(gate.id) }
  }
  const click = () => {
    raycaster.setFromCamera(pointer, camera)
    const hit = raycaster.intersectObjects(targets, false)[0]
    if (hit) {
      const gate = gates.find(item => item.group.children.includes(hit.object as THREE.Object3D))
      if (gate) {
        onSelect(gate.id)
        const mode = modes.find(item => item.id === gate.id)
        if (mode) onEnter(mode.page)
      }
    }
  }
  const leave = () => { pointer.set(9, 9); pointerX = 0; pointerY = 0; renderer.domElement.style.cursor = 'grab' }
  renderer.domElement.addEventListener('pointermove', move)
  renderer.domElement.addEventListener('pointerleave', leave)
  renderer.domElement.addEventListener('click', click)

  const resize = () => {
    const width = Math.max(1, host.clientWidth), height = Math.max(1, host.clientHeight)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    renderer.setSize(width, height, false)
  }
  const observer = new ResizeObserver(resize)
  observer.observe(host); resize()
  const clock = new THREE.Clock()
  let frame = 0
  const animate = () => {
    frame = requestAnimationFrame(animate)
    const time = clock.getElapsedTime()
    particles.rotation.y = time * .012
    particles.position.y = Math.sin(time * .3) * .1
    gates.forEach(gate => {
      const active = gate.id === hovered
      gate.ring.rotation.z = time * .18
      ;(gate.ring.material as THREE.ShaderMaterial).uniforms.uTime.value = time
      ;(gate.ring.material as THREE.ShaderMaterial).uniforms.uPower.value = active ? 1.3 : .78
      ;(gate.disc.material as THREE.MeshBasicMaterial).opacity = active ? .26 : .11 + Math.sin(time * 2 + gate.angle) * .035
      gate.light.intensity = active ? 15 : 6 + Math.sin(time * 1.6 + gate.angle) * 1.1
      gate.group.position.y = .245
    })
    runeGroups.forEach((group, index) => {
      const phase = group.userData.floatPhase as number
      group.position.y = runeAnchors[index][1] + Math.sin(time * .72 + phase) * .22
      group.rotation.z = Math.sin(time * .34 + phase) * .075
      group.rotation.y += .0018 * (index % 2 ? -1 : 1)
      ;(runeAuras[index].material as THREE.MeshBasicMaterial).opacity = .035 + (Math.sin(time * 1.7 + phase) + 1) * .025
    })
    camera.position.x += (pointerX * .35 - camera.position.x) * .018
    camera.position.y += (8.7 - pointerY * .18 - camera.position.y) * .018
    camera.lookAt(pointerX * .22, -.15, 0)
    renderer.render(scene, camera)
  }
  animate()

  const cleanup = () => {
    cancelAnimationFrame(frame)
    observer.disconnect()
    renderer.domElement.removeEventListener('pointermove', move)
    renderer.domElement.removeEventListener('pointerleave', leave)
    renderer.domElement.removeEventListener('click', click)
    scene.traverse(object => {
      if (object instanceof THREE.Mesh || object instanceof THREE.Points) {
        object.geometry.dispose()
        const material = object.material
        if (Array.isArray(material)) material.forEach(item => item.dispose())
        else material.dispose()
      }
    })
    gateTextures.forEach(texture => texture.dispose())

    battlefieldTexture.dispose()
    terrainMap.dispose(); stoneMap.dispose(); rockMap.dispose()
    renderer.dispose()
    renderer.domElement.remove()
  }
  return { cleanup, setHover: (id: string) => { hovered = id } }
}

