// Jumpscare: der Kopf des Monsters schießt direkt vor die Kamera (auch in VR)
import * as THREE from 'three';
import { scream } from './audio.js';

let face = null, age = 0;
export function jumpscare(camera, head) {
  if (face) return;
  face = new THREE.Group(); age = 0;
  const copy = head.clone(); copy.visible = true; copy.position.set(0, 0, 0); copy.rotation.set(0, Math.PI, 0); copy.scale.setScalar(1);
  const light = new THREE.PointLight(0xff2010, 4, 3); light.position.set(0, -0.3, 0.45);
  face.add(copy, light); camera.add(face); scream(); setTimeout(scream, 350);
  document.body.classList.add('scare'); setTimeout(() => document.body.classList.remove('scare'), 1400);
}
export function updateScare(dt) {
  if (!face) return;
  age += dt;
  const k = Math.min(1, age / 0.12), shake = 0.035;          // blitzschnell heran, dann zittern
  face.children[1].intensity = Math.random() * 9;
  face.position.set((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake, -2.5 + k * 1.95 + Math.abs(Math.sin(age * 11)) * 0.12);   // schnappt mehrmals zu
  face.rotation.z = (Math.random() - 0.5) * 0.25;
  face.scale.setScalar(1 + k * 0.5);
  if (age > 1.4) { face.removeFromParent(); face = null; }
}

// Kopf ab: rote Fontäne, Tropfen und rotes Bild (die Kamera dreht sich nicht, damit in VR niemandem schlecht wird)
let blood = null;
const dropGeo = new THREE.SphereGeometry(1, 8, 6);
const red = color => new THREE.MeshBasicMaterial({ color, transparent: true, depthTest: false, fog: false, toneMapped: false });
export function headRip(camera) {
  if (blood) return;
  const group = new THREE.Group(), veil = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), red(0x6a0005));
  veil.material.side = THREE.BackSide; veil.material.opacity = 0; veil.renderOrder = 999;
  const mats = [red(0xc4000c), red(0x8a0008)];
  const drops = Array.from({ length: 220 }, (_, i) => {
    const m = new THREE.Mesh(dropGeo, mats[i % 2]); m.renderOrder = 1000; m.visible = false; group.add(m);
    // Start unten am Hals, spritzt in Schüben nach oben
    return { m, start: Math.random() * 1.1, size: 0.006 + Math.random() ** 3 * 0.022, p: new THREE.Vector3((Math.random() - 0.5) * 0.12, -0.42, -0.7),
      v: new THREE.Vector3((Math.random() - 0.5) * 0.9, 0.7 + Math.random() * 1.1, (Math.random() - 0.5) * 0.3) };
  });
  group.add(veil); camera.add(group); blood = { group, veil, mats, drops, t: -0.5 };
}
export function updateBlood(dt) {
  if (!blood) return;
  const t = blood.t += dt, fade = Math.max(0, Math.min(1, (2.8 - t) / 0.8));
  blood.veil.material.opacity = Math.max(0, Math.min(0.55, t)) * fade;
  for (const m of blood.mats) m.opacity = fade;
  for (const d of blood.drops) {
    if (t < d.start - 0.5) continue;
    d.m.visible = true; d.v.y -= 2.4 * dt; d.p.addScaledVector(d.v, dt); d.m.position.copy(d.p);
    d.m.scale.set(d.size, d.size * (1 + Math.min(2.5, Math.abs(d.v.y) * 1.6)), d.size);     // Tropfen ziehen sich in die Länge
  }
  if (t > 2.8) {
    blood.group.removeFromParent(); blood.veil.geometry.dispose(); blood.veil.material.dispose();
    for (const m of blood.mats) m.dispose(); blood = null;
  }
}
