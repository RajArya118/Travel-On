import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { QualityMode } from '../types/travel';

interface HeroEarthProps {
  quality: QualityMode;
  reducedMotion: boolean;
}

function createProceduralEarthTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const oceanGrad = ctx.createLinearGradient(0, 0, 0, 512);
  oceanGrad.addColorStop(0, '#093452');
  oceanGrad.addColorStop(0.5, '#087EAA');
  oceanGrad.addColorStop(1, '#06263D');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, 1024, 512);

  // Latitude/Longitude technical grid
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= 1024; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }
  for (let y = 0; y <= 512; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    ctx.stroke();
  }

  // Stylized continents
  const continents = [
    { x: 220, y: 170, rx: 95, ry: 55, rot: -0.2 }, // North America
    { x: 300, y: 330, rx: 52, ry: 85, rot: 0.15 }, // South America
    { x: 520, y: 155, rx: 68, ry: 42, rot: 0.05 }, // Europe
    { x: 545, y: 285, rx: 65, ry: 82, rot: -0.1 }, // Africa
    { x: 720, y: 185, rx: 135, ry: 68, rot: 0.08 }, // Asia
    { x: 820, y: 365, rx: 54, ry: 36, rot: -0.15 } // Australia
  ];

  continents.forEach((c) => {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.rot);
    const landGrad = ctx.createRadialGradient(0, 0, 10, 0, 0, Math.max(c.rx, c.ry));
    landGrad.addColorStop(0, '#E8D8BE');
    landGrad.addColorStop(0.7, '#B8C4A8');
    landGrad.addColorStop(1, '#5D8A7B');
    ctx.fillStyle = landGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, c.rx, c.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export const HeroEarth: React.FC<HeroEarthProps> = ({ quality, reducedMotion }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: quality === 'ultra', alpha: true, powerPreference: 'high-performance' });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, quality === 'ultra' ? 2 : 1.25));
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.2, 6.2);

    const ambient = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambient);

    const sunLight = new THREE.DirectionalLight(0xfff4e4, 2.2);
    sunLight.position.set(5, 3, 5);
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.1);
    rimLight.position.set(-5, -2, -3);
    scene.add(rimLight);

    const worldGroup = new THREE.Group();
    worldGroup.position.set(1.55, -0.1, 0);
    scene.add(worldGroup);

    const segments = quality === 'ultra' ? 64 : 32;
    const earthGeo = new THREE.SphereGeometry(1.85, segments, segments);
    const earthMat = new THREE.MeshStandardMaterial({
      map: createProceduralEarthTexture(),
      roughness: 0.55,
      metalness: 0.12
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    worldGroup.add(earthMesh);

    // Atmospheric Fresnel Glow Shell
    const atmoGeo = new THREE.SphereGeometry(1.98, segments, segments);
    const atmoMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.14,
      side: THREE.BackSide
    });
    worldGroup.add(new THREE.Mesh(atmoGeo, atmoMat));

    // Drifting Cloud Puffs
    const cloudsGroup = new THREE.Group();
    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.72,
      roughness: 0.9
    });
    const cloudCount = quality === 'ultra' ? 18 : 8;
    for (let i = 0; i < cloudCount; i++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.11 + (i % 3) * 0.04, 12, 12), cloudMat);
      const phi = Math.acos(-1 + (2 * i) / cloudCount);
      const theta = Math.sqrt(cloudCount * Math.PI) * phi;
      const r = 2.02;
      puff.position.set(
        r * Math.cos(theta) * Math.sin(phi),
        r * Math.sin(theta) * Math.sin(phi),
        r * Math.cos(phi)
      );
      puff.scale.set(1.8, 0.65, 1.2);
      cloudsGroup.add(puff);
    }
    worldGroup.add(cloudsGroup);

    // Stylized 3D Airplane Orbiting Earth
    const planePivot = new THREE.Group();
    planePivot.rotation.z = 0.38;
    worldGroup.add(planePivot);

    const airplane = new THREE.Group();
    const fuselage = new THREE.Mesh(
      new THREE.ConeGeometry(0.06, 0.34, 12),
      new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.4, roughness: 0.2 })
    );
    fuselage.rotation.x = Math.PI / 2;
    airplane.add(fuselage);

    const wings = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.015, 0.09),
      new THREE.MeshStandardMaterial({ color: 0xff8a45, metalness: 0.3, roughness: 0.3 })
    );
    airplane.add(wings);

    airplane.position.set(2.35, 0, 0);
    planePivot.add(airplane);

    // Subtle Starfield Particles
    const starCount = quality === 'ultra' ? 260 : 90;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount * 3; i++) {
      starPos[i] = (Math.random() - 0.5) * 18;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({ color: 0xbae6fd, size: 0.035, transparent: true, opacity: 0.7 });
    scene.add(new THREE.Points(starGeo, starMat));

    let mouseX = 0;
    let mouseY = 0;
    const handlePointerMove = (e: PointerEvent) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 0.45;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 0.3;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      worldGroup.position.x = w < 768 ? 0 : 1.55;
      worldGroup.position.y = w < 768 ? -0.85 : -0.1;
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    let animId = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      if (!reducedMotion) {
        earthMesh.rotation.y = elapsed * 0.14;
        cloudsGroup.rotation.y = elapsed * 0.19;
        planePivot.rotation.y = elapsed * 0.55;
        airplane.rotation.z = Math.sin(elapsed * 2) * 0.12;
      }

      camera.position.x += (mouseX - camera.position.x) * 0.05;
      camera.position.y += (-mouseY + 0.2 - camera.position.y) * 0.05;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [quality, reducedMotion]);

  if (webglFailed) {
    return (
      <div className="absolute inset-0 bg-gradient-to-br from-[#071827] via-[#0B2D48] to-[#087EAA] opacity-90" />
    );
  }

  return <div ref={containerRef} className="absolute inset-0 pointer-events-none" aria-hidden="true" />;
};
