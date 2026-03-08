// Minecraft Clone - main.js
// Minimal 3D world with block placement/removal

const container = document.getElementById('game-container');
let camera, scene, renderer;
let controls = { forward: false, backward: false, left: false, right: false };
let player = { x: 0, y: 2, z: 5 };
const blocks = [];

init();
animate();

function init() {
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x87ceeb);

  camera = new THREE.PerspectiveCamera(75, window.innerWidth / (window.innerHeight * 0.8), 0.1, 100);
  camera.position.set(player.x, player.y, player.z);

  renderer = new THREE.WebGLRenderer();
  renderer.setSize(window.innerWidth, window.innerHeight * 0.8);
  container.appendChild(renderer.domElement);

  // Add ground
  const groundGeo = new THREE.BoxGeometry(20, 1, 20);
  const groundMat = new THREE.MeshLambertMaterial({ color: 0x228B22 });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.position.y = -0.5;
  scene.add(ground);

  // Add light
  const light = new THREE.DirectionalLight(0xffffff, 1);
  light.position.set(10, 20, 10);
  scene.add(light);

  // Add some blocks
  for (let x = -2; x <= 2; x++) {
    for (let z = -2; z <= 2; z++) {
      addBlock(x, 0, z);
    }
  }

  // Event listeners
  window.addEventListener('resize', onWindowResize);
  document.addEventListener('keydown', onKeyDown);
  document.addEventListener('keyup', onKeyUp);
  renderer.domElement.addEventListener('mousedown', onMouseDown);
}

function addBlock(x, y, z) {
  const geometry = new THREE.BoxGeometry(1, 1, 1);
  const material = new THREE.MeshLambertMaterial({ color: 0x8B4513 });
  const block = new THREE.Mesh(geometry, material);
  block.position.set(x, y, z);
  scene.add(block);
  blocks.push(block);
}

function removeBlock(block) {
  scene.remove(block);
  const idx = blocks.indexOf(block);
  if (idx > -1) blocks.splice(idx, 1);
}

function onWindowResize() {
  camera.aspect = window.innerWidth / (window.innerHeight * 0.8);
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight * 0.8);
}

function onKeyDown(e) {
  if (e.code === 'KeyW') controls.forward = true;
  if (e.code === 'KeyS') controls.backward = true;
  if (e.code === 'KeyA') controls.left = true;
  if (e.code === 'KeyD') controls.right = true;
}

function onKeyUp(e) {
  if (e.code === 'KeyW') controls.forward = false;
  if (e.code === 'KeyS') controls.backward = false;
  if (e.code === 'KeyA') controls.left = false;
  if (e.code === 'KeyD') controls.right = false;
}

function onMouseDown(e) {
  // Raycast to find block
  const mouse = new THREE.Vector2();
  mouse.x = (e.offsetX / renderer.domElement.clientWidth) * 2 - 1;
  mouse.y = -(e.offsetY / renderer.domElement.clientHeight) * 2 + 1;

  const raycaster = new THREE.Raycaster();
  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObjects(blocks);

  if (intersects.length > 0) {
    // Remove block
    removeBlock(intersects[0].object);
  } else {
    // Place block in front of camera
    const dir = new THREE.Vector3();
    camera.getWorldDirection(dir);
    const pos = camera.position.clone().add(dir.multiplyScalar(2));
    addBlock(Math.round(pos.x), Math.round(pos.y), Math.round(pos.z));
  }
}

function animate() {
  requestAnimationFrame(animate);
  updatePlayer();
  renderer.render(scene, camera);
}

function updatePlayer() {
  let speed = 0.1;
  let dir = new THREE.Vector3();
  camera.getWorldDirection(dir);
  if (controls.forward) camera.position.add(dir.clone().multiplyScalar(speed));
  if (controls.backward) camera.position.add(dir.clone().multiplyScalar(-speed));
  if (controls.left) camera.position.x -= speed;
  if (controls.right) camera.position.x += speed;
}
