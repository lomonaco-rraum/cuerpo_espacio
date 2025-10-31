import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.module.js';
import { OBJLoader } from 'https://cdn.jsdelivr.net/npm/three@0.149.0/examples/jsm/loaders/OBJLoader.js';
import * as turf from 'https://cdn.jsdelivr.net/npm/@turf/turf@6/+esm';

window.onload = () => {
  function activarNube() {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0xeeeeee, 1); // fondo gris para verificar canvas
    document.body.appendChild(renderer.domElement);

    const loader = new OBJLoader();
    loader.load(
      'cuerpo_espacio.obj',
      obj => {
        console.log("✅ OBJ cargado correctamente");
        obj.scale.set(0.1, 0.1, 0.1);
        obj.position.set(0, 0, 0);
        scene.add(obj);

        camera.position.z = 30;

        let prevX = window.innerWidth / 2;
        let prevY = window.innerHeight / 2;

        function animate() {
          requestAnimationFrame(animate);

          const velocidad = Math.sqrt(
            Math.pow(window.innerWidth / 2 - prevX, 2) +
            Math.pow(window.innerHeight / 2 - prevY, 2)
          );

          obj.children.forEach(p => {
            if (p instanceof THREE.Points || p instanceof THREE.Mesh) {
              p.position.x += (Math.random() - 0.5) * velocidad * 0.001;
              p.position.y += (Math.random() - 0.5) * velocidad * 0.001;
              p.position.z += (Math.random() - 0.5) * velocidad * 0.001;
            }
          });

          prevX = window.innerWidth / 2;
          prevY = window.innerHeight / 2;

          renderer.render(scene, camera);
        }

        animate();
      },
      undefined,
      error => {
        console.error("❌ Error al cargar el OBJ:", error);
      }
    );
  }

  fetch('cuerpo_espacio.geojson')
    .then(res => res.json())
    .then(zonas => {
      navigator.geolocation.getCurrentPosition(pos => {
        const punto = turf.point([pos.coords.longitude, pos.coords.latitude]);

        let dentro = false;
        for (let feature of zonas.features) {
          if (turf.booleanPointInPolygon(punto, feature)) {
            dentro = true;
            break;
          }
        }

        if (dentro) {
          console.log("✅ Estás dentro del campo vibrante");
          activarNube();
        } else {
          console.log("⚠️ Estás fuera del campo vibrante");
          document.body.innerHTML = "<p style='font-family:Cutive Mono; color:#999; text-align:center; margin-top:40vh;'>Estás fuera del campo vibrante.</p>";
        }
      }, err => {
        console.error("❌ Error de geolocalización:", err);
        document.body.innerHTML = "<p style='font-family:Cutive Mono; color:#999; text-align:center; margin-top:40vh;'>No se pudo acceder a tu ubicación.</p>";
      });
    });
};