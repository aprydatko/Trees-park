 import * as THREE from 'three';
 import { OrbitControls } from "three/addons/controls/OrbitControls.js";
 import { GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

const scene = new THREE.Scene();
const canvas = document.getElementById('experience-canvas');

const sizes = {
    width: window.innerWidth,
    height: window.innerHeight
}

// Physics stuff
let character = {
  instance: null,
  moveDistance: 3,
  jumpHeight: 1,
  isMoving: false,
  moveDuration: 0.2
}

// Renderer Stuff
const renderer = new THREE.WebGLRenderer({  canvas: canvas, antialias: true });
renderer.setSize( sizes.width, sizes.height );
renderer.setPixelRatio( Math.min(window.devicePixelRatio, 2) );
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.enabled = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.75;

// Some of our DOM elements, others are scattered in the file
const modal = document.querySelector('.modal');
const modalTitle = document.querySelector('.modal-title');
const modalProjectDescription = document.querySelector('.modal-project-description');
const modalExitButton = document.querySelector('.modal-exit-button');
const modalVisitProjectButton = document.querySelector('.modal-project-visit-button');

// Modal stuff
const modalContent = {
  Project_1: {
    title: "Red Fox",
    content: "A fox is a small, agile mammal known for its reddish fur, bushy tail, and sharp intelligence. Foxes are adaptable animals, living in forests, grasslands, mountains, and even cities. They are omnivores, eating rodents, insects, fruits, and sometimes scavenging. Foxes are mostly solitary and move quietly, using their keen hearing to detect prey underground. Their playful behavior and clever nature have made them well-known in stories and folklore around the world..",
    link: "https://en.wikipedia.org/wiki/Fox"
  },
  Project_2: {
    title: "Power Wolf",
    content: "Wolves are highly social, intelligent predators known for living and hunting in packs. They communicate through vocalizations like howls, as well as body language and scent marking. Wolves are skilled hunters, often working together to take down prey such as deer or elk. They play an important role in maintaining healthy ecosystems by keeping animal populations in balance. Despite their fierce reputation, wolves are shy around humans and prefer to avoid contact.",
    link: "https://en.wikipedia.org/wiki/Wolf"
  },
  Project_3: {
    title: "Brown Bear",
    content: "A bear is a large, strong mammal known for its thick fur, powerful build, and keen sense of smell. Most bears are omnivores, eating plants, insects, and meat. They can be found in forests, mountains, and Arctic regions. Despite their size, many bears are good climbers and swimmers. They often appear calm but can be very protective, especially of their cubs.",
    link: "https://en.wikipedia.org/wiki/Bear"
  },
};

function showModal(id) {
  const content = modalContent[id];
  if (content) {
    modalTitle.textContent = content.title;
    modalProjectDescription.textContent = content.content;
    
    if (content.link) {
      modalVisitProjectButton.href = content.link;
      modalVisitProjectButton.classList.remove('hidden');
    } else {
      modalVisitProjectButton.classList.add('hidden');
    }

    modal.classList.remove('hidden');
  }
}

function hideModal() {
  modal.classList.add('hidden');
}

// Our Intersecting objects
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

let intersectObject = "";
const intersectObjects = [];
const intersectObjectsNames = ['Project_1', 'Project_2', 'Project_3'];

// Loading screen and loading manager
const loadingScreen = document.getElementById("loadingScreen");
const manager = new THREE.LoadingManager();

manager.onLoad = function () {
  gsap.to(loadingScreen, {
    opacity: 0,
    duration: 0.5,
    onComplete: () => {
      loadingScreen.remove();
    },
  });
};

// GLTF Loader
const loader = new GLTFLoader(manager);

loader.load( './Portfolio.glb', function ( glb ) {
  glb.scene.traverse( function ( child ) {
    if (intersectObjectsNames.includes(child.name)) {
        intersectObjects.push(child);
    }

    if ( child.isMesh ) {
        child.castShadow = true;
        child.receiveShadow = true;
    }

    if (child.name === "Character") {
        character.instance = child;
    }
    });
  scene.add( glb.scene );
}, undefined, function ( error ) {
  console.error( error );
} );

// Lighting and Enviornment Stuff
const sun = new THREE.DirectionalLight(0xffffff);
sun.castShadow = true;
sun.position.set(75, 80, -30);
sun.target.position.set(50, 0, 0);
sun.shadow.mapSize.width = 2048;
sun.shadow.mapSize.height = 2048;
sun.shadow.camera.left = -100;
sun.shadow.camera.right = 100;
sun.shadow.camera.top = 100;
sun.shadow.camera.bottom = -100;
sun.shadow.normalBias = 0.2;
scene.add(sun);

const light = new THREE.AmbientLight(0x404040, 3);
scene.add(light);

// Camera Stuff
const aspect = sizes.width / sizes.height;
const camera = new THREE.OrthographicCamera( -aspect * 50, aspect * 50, 50, -50, 1, 1000 );

camera.position.x = 13;
camera.position.y = 39;
camera.position.z = 67;

const controls = new OrbitControls( camera, renderer.domElement );
controls.update();

const cameraOffset = new THREE.Vector3(13, 39, 67);
camera.zoom = 2.2;
camera.updateProjectionMatrix();

// Handle when window resizes
function onResize() {
    sizes.width = window.innerWidth;
    sizes.height = window.innerHeight;
    const aspect = sizes.width / sizes.height;

    camera.left = -aspect * 50; 
    camera.right = aspect * 50; 
    camera.top = 50; 
    camera.bottom = -50;
    camera.updateProjectionMatrix();

    renderer.setSize( sizes.width, sizes.height );
    renderer.setPixelRatio( Math.min(window.devicePixelRatio, 2) );
}

function onPointerMove( event ) {
    pointer.x = ( event.clientX / window.innerWidth ) * 2 - 1;
    pointer.y = - ( event.clientY / window.innerHeight ) * 2 + 1;
}

function onClick() {
  if (intersectObject !== "") {
    showModal(intersectObject);
  }
}

function moveCharacter(targetPosition, targetRotation) {
  character.isMoving = true;

  const t1 = gsap.timeline({
    onComplete: () => {
      character.isMoving = false
    }
  });

  t1.to(character.instance.position, {
    x: targetPosition.x,
    z: targetPosition.z,
    duration: character.moveDuration
  });

  t1.to(character.instance.rotation, {
    y: targetRotation,
    duration: character.moveDuration
  }, 0);

  t1.to(character.instance.position, {
    y: character.instance.position.y + character.jumpHeight,
    duration: character.moveDuration / 2,
    yoyo: true,
    repeat: 1
  }, 0);
}

function onKeyDown(event) {
  if (character.isMoving) return;

  const targetPosition = new THREE.Vector3().copy(character.instance.position);
  let targetRotation = 0;

  switch(event.key.toLowerCase()) {
    case "w":
    case "arrowup":
      targetPosition.z -= character.moveDistance;
      targetRotation =  Math.PI;
      break;
    case "s":
    case "arrowdown":
      targetPosition.z += character.moveDistance;
      targetRotation = 0
      break;
    case "a":
    case "arrowleft":
      targetPosition.x -= character.moveDistance;
      targetRotation = -Math.PI / 2
      break;
    case "d":
    case "arrowright":
      targetPosition.x += character.moveDistance;
      targetRotation = Math.PI / 2
      break;
    default:
      return null;
  }

  moveCharacter(targetPosition, targetRotation);
}

modalExitButton.addEventListener('click', hideModal);
window.addEventListener('resize', onResize);
window.addEventListener('click', onClick);
window.addEventListener('pointermove', onPointerMove);
window.addEventListener('keydown', onKeyDown);

function animate() {
   if (character.instance) {
    const targetCameraPosition = new THREE.Vector3(
      character.instance.position.x + cameraOffset.x - 20,
      cameraOffset.y,
      character.instance.position.z + cameraOffset.z + 30
    );
    camera.position.copy(targetCameraPosition);
    camera.lookAt(
      character.instance.position.x + 10,
      camera.position.y - 39,
      character.instance.position.z + 10
    );
  }

  raycaster.setFromCamera(pointer, camera);

  const intersects = raycaster.intersectObjects(intersectObjects);

  if (intersects.length > 0) {
    document.body.style.cursor = 'pointer';
  } else {
    document.body.style.cursor = 'default';
    intersectObject = "";
  } 

  for (let i = 0; i < intersects.length; i++) {
      intersectObject = intersects[i].object.parent.name;
  }

  renderer.render( scene, camera );
}
renderer.setAnimationLoop( animate );