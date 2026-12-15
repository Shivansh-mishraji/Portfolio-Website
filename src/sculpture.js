import * as THREE from 'three'

function mount(stage) {
  const canvas = stage.querySelector('canvas')
  const button = stage.querySelector('button')
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (!context) return

  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true })
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(37, 1, 0.1, 30)
  camera.position.z = 9
  const geometry = new THREE.TorusKnotGeometry(1.42, 0.41, 640, 48, 2, 3)
  const material = new THREE.ShaderMaterial({
    vertexShader: `
      varying vec3 N, P;
      varying float phase;
      void main() {
        phase = uv.x * 100.0 * 6.283185;
        N = normalMatrix * normal;
        P = (modelViewMatrix * vec4(position + normal * 0.018*cos(phase),1.)).xyz;
        gl_Position = projectionMatrix * vec4(P,1.);
      }`,
    fragmentShader: `
      varying vec3 N, P;
      varying float phase;
      void main() {
        vec3 n = normalize(N);
        vec3 v = normalize(-P);
        vec3 tangent = normalize(cross(n, dFdy(phase)*dFdx(P)-dFdx(phase)*dFdy(P)));
        n = normalize(n + 0.57*tangent*sin(phase));
        vec3 r = reflect(-v,n);
        float rim = pow(1.-abs(dot(normalize(N),v)),2.);
        vec3 tint = mix(vec3(.49,.26,.95),vec3(.32,.73,1.),smoothstep(-.4,2.,P.x-.46*P.y));
        float light = max(0.,dot(n,normalize(vec3(-.6,.8,.9))));
        float strip = exp(-7.*abs(r.x*.78 + r.y*.60 - .2));
        float strip2 = exp(-10.*abs(r.x*.6-r.y*.78+.66));
        vec3 c = vec3(.047,.038,.12) + tint*(.14+.58*light+.68*rim);
        c += vec3(.90,.84,1.)*strip*.85 + mix(tint,vec3(1.),.35)*strip2*.85;
        gl_FragColor = vec4(c*(.89+.11*cos(phase)),1.);
      }`
  })
  const knot = new THREE.Mesh(geometry, material)
  knot.rotation.set(-.23, -.30, .29)
  scene.add(knot)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let playing = !reduced.matches
  let visible = true
  let previous = 0
  let frame
  let drag

  function draw() {
    renderer.render(scene, camera)
  }
  function animate(now) {
    if (now - previous >= 32) {
      if (!drag) knot.rotation.y += Math.min(now - previous, 50) * .00012
      previous = now
      draw()
    }
    frame = requestAnimationFrame(animate)
  }
  function sync() {
    cancelAnimationFrame(frame)
    button.textContent = playing ? 'Ⅱ' : '▶'
    button.setAttribute('aria-label', playing ? 'Pause rotation' : 'Play rotation')
    if (playing && visible && !document.hidden && !context.isContextLost()) {
      frame = requestAnimationFrame(animate)
    }
  }
  new ResizeObserver(() => {
    const { clientWidth: width, clientHeight: height } = canvas
    if (!width || !height) return
    camera.aspect = width / height
    camera.position.z = 8.6 / Math.min(1, camera.aspect)
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6))
    renderer.setSize(width, height, false)
    draw()
    stage.classList.add('ready')
  }).observe(canvas)
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    sync()
  }).observe(stage)
  canvas.tabIndex = 0
  canvas.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return
    drag = e
    canvas.setPointerCapture(e.pointerId)
  })
  canvas.addEventListener('pointermove', e => {
    if (drag?.pointerId !== e.pointerId) return
    knot.rotation.y += (e.clientX - drag.clientX) * .009
    knot.rotation.x += (e.clientY - drag.clientY) * .009
    drag = e
    draw()
  })
  canvas.addEventListener('lostpointercapture', () => { drag = null })
  canvas.addEventListener('keydown', e => {
    const delta = {ArrowLeft: [-1,0], ArrowRight: [1,0], ArrowUp: [0,-1], ArrowDown: [0,1]}[e.key]
    if (!delta) return
    e.preventDefault()
    knot.rotation.y += delta[0] * .15
    knot.rotation.x += delta[1] * .15
    draw()
  })
  button.addEventListener('click', () => { playing = !playing; sync() })
  reduced.addEventListener('change', () => { playing = !reduced.matches; sync() })
  document.addEventListener('visibilitychange', sync)
  canvas.addEventListener('webglcontextlost', () => {
    stage.classList.remove('ready')
    sync()
  })
  canvas.addEventListener('webglcontextrestored', () => {
    draw()
    stage.classList.add('ready')
    sync()
  })
  sync()
}

const stage = document.querySelector('.sculpture')
if (stage) mount(stage)
