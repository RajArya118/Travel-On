import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { Destination, QualityMode } from '../types/travel';

interface RouteGlobeProps {
  destinations: Destination[];
  selectedId: string;
  onSelect: (id: string) => void;
  quality: QualityMode;
}

function latLngToVector3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -(radius * Math.sin(phi) * Math.cos(theta)),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

export const InteractiveRouteGlobe: React.FC<RouteGlobeProps> = ({
  destinations,
  selectedId,
  onSelect,
  quality
}) => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 520;
    const height = container.clientHeight || 420;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, quality === 'ultra' ? 2 : 1.25));
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0.5, 5.4);

    scene.add(new THREE.AmbientLight(0xffffff, 1.1));
    const dirLight = new THREE.DirectionalLight(0x38bdf8, 1.8);
    dirLight.position.set(4, 4, 4);
    scene.add(dirLight);

    const globeGroup = new THREE.Group();
    scene.add(globeGroup);

    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(1.75, 48, 48),
      new THREE.MeshStandardMaterial({
        color: 0x0b2d48,
        roughness: 0.45,
        metalness: 0.25
      })
    );
    globeGroup.add(sphere);

    const wire = new THREE.Mesh(
      new THREE.SphereGeometry(1.765, 24, 24),
      new THREE.MeshBasicMaterial({
        color: 0x087eaa,
        wireframe: true,
        transparent: true,
        opacity: 0.28
      })
    );
    globeGroup.add(wire);

    const markerMeshes: { mesh: THREE.Mesh; id: string }[] = [];
    const points = destinations.map((d) => ({
      dest: d,
      pos: latLngToVector3(d.lat, d.lng, 1.78)
    }));

    points.forEach(({ dest, pos }) => {
      const isSelected = dest.id === selectedId;
      const marker = new THREE.Mesh(
        new THREE.SphereGeometry(isSelected ? 0.075 : 0.048, 16, 16),
        new THREE.MeshBasicMaterial({ color: isSelected ? 0xff8a45 : 0x38bdf8 })
      );
      marker.position.copy(pos);
      globeGroup.add(marker);
      markerMeshes.push({ mesh: marker, id: dest.id });
    });

    // Flight Arcs connecting destinations
    for (let i = 0; i < points.length - 1; i++) {
      const start = points[i].pos;
      const end = points[i + 1].pos;
      const mid = start.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(2.32);
      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      const arcGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(36));
      const arcMat = new THREE.LineBasicMaterial({
        color: points[i].dest.id === selectedId || points[i + 1].dest.id === selectedId ? 0xff8a45 : 0x38bdf8,
        transparent: true,
        opacity: 0.65
      });
      globeGroup.add(new THREE.Line(arcGeo, arcMat));
    }

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const handleClick = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(markerMeshes.map((m) => m.mesh));
      if (hits.length > 0) {
        const found = markerMeshes.find((m) => m.mesh === hits[0].object);
        if (found) onSelect(found.id);
      }
    };
    renderer.domElement.addEventListener('click', handleClick);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 520;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    let animId = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      globeGroup.rotation.y += 0.0035;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      renderer.domElement.removeEventListener('click', handleClick);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [destinations, selectedId, onSelect, quality]);

  return (
    <div
      ref={mountRef}
      className="w-full h-[380px] sm:h-[440px] cursor-pointer"
      title="Click any glowing destination beacon on the 3D globe"
    />
  );
};
