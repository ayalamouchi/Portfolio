import React, { useState, useEffect, useRef } from "react";
import * as THREE from "three";
import { Sun, Moon, Menu, X, Download, ArrowUp, Github, Linkedin, Mail, Phone, MapPin, Copy, Check, Maximize2 } from "lucide-react";

const IDS = ["apropos", "services", "projets", "competences", "parcours", "contact"];
const NAV = { fr: ["À propos", "Services", "Projets", "Compétences", "Parcours", "Me recruter"], en: ["About", "Services", "Projects", "Skills", "Journey", "Hire me"] };
const EMAIL = "ayalamouchi6@gmail.com";
const PHONE = "+216 54 670 520";
const LINKEDIN = "https://www.linkedin.com/in/aya-lamouchi-383ab72a2/";
const GITHUB = "https://github.com/ayalamouchi";
const go = (id) => {
  let node = document.getElementById(id === "contact" ? "contact-form" : id);
  let y = 0;
  while (node) { y += node.offsetTop; node = node.offsetParent; }
  window.scrollTo({ top: y - 105, behavior: "smooth" });
};
const card = "c-card rounded-3xl border border-white/10 bg-gradient-to-br from-[#172341] to-[#111a30] p-6 md:p-8 transition duration-300 hover:border-sky-400/50 hover:-translate-y-1";
const glow = "c-glow text-white rounded-3xl border border-white/15 bg-gradient-to-br from-[#14213f] via-[#203f72] to-[#2f6ea8] p-6 md:p-8 shadow-2xl shadow-sky-900/40";
const btn = "inline-flex items-center gap-2 rounded-full px-6 py-3 font-semibold transition hover:scale-105";
const chip = "rounded-full border border-white/15 bg-white/10 px-3 py-1 text-sm";

/* ---------- Bureau 3D ---------- */
// Écran animé : "draw" le redessine au fil du temps
function liveScreen(draw) {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 320;
  const g = c.getContext("2d");
  const map = new THREE.CanvasTexture(c);
  const update = (t) => {
    g.fillStyle = "#07142b"; g.fillRect(0, 0, 512, 320);
    draw(g, t);
    map.needsUpdate = true;
  };
  update(0);
  return { map, update };
}
const terminal = (g, t) => {
  const code = ["$ npm start", "@RestController", "docker compose up -d", "const ai = await analyze();", "SELECT * FROM certificats;", "git push origin main", "✓ Compiled successfully"];
  const n = Math.floor(t / 80);
  g.font = "22px monospace"; g.fillStyle = "#86efac";
  for (let i = 0; i < 9; i++) {
    const line = code[(Math.floor(n / 30) + i) % code.length];
    g.fillText(i === 8 ? line.slice(0, n % 30) + "_" : line, 18, 36 + i * 32);
  }
};
const bars = (g, t) => {
  g.fillStyle = "#cbd5e1"; g.font = "bold 24px sans-serif"; g.fillText("DATA & BI", 20, 36);
  for (let i = 0; i < 12; i++) {
    const h = 130 + 90 * Math.sin(t / 700 + i * 0.9);
    g.fillStyle = i % 4 === 3 ? "#fb923c" : "#38bdf8";
    g.fillRect(24 + i * 40, 300 - h, 24, h);
  }
};
const waves = (g, t) => {
  g.strokeStyle = "#1e3a6e"; g.lineWidth = 1;
  for (let i = 0; i < 512; i += 40) { g.strokeRect(i, 0, 40, 320); g.strokeRect(0, i, 512, 40); }
  g.fillStyle = "#cbd5e1"; g.font = "bold 24px sans-serif"; g.fillText("API / REQUESTS", 20, 36);
  ["#38bdf8", "#fb923c"].forEach((color, k) => {
    g.strokeStyle = color; g.lineWidth = 4; g.beginPath();
    for (let x = 0; x <= 512; x += 8) g.lineTo(x, 180 + k * 40 + 45 * Math.sin(x / 45 + t / 500 + k * 2) * Math.sin(x / 130 - t / 900));
    g.stroke();
  });
};

const OBJECTS = {
  fr: ["Aya", "Serveur", "Ordinateurs", "Bibliothèque", "Diplômes", "Porte"],
  en: ["Aya", "Server", "Computers", "Bookshelf", "Diplomas", "Door"],
};

// Retire les marges transparentes autour du personnage
function trim(e) {
  const img = e.target;
  if (img.src.startsWith("data:")) return;
  const c = document.createElement("canvas");
  const w = (c.width = img.naturalWidth), h = (c.height = img.naturalHeight);
  const g = c.getContext("2d");
  g.drawImage(img, 0, 0);
  const data = g.getImageData(0, 0, w, h).data;
  let x0 = w, x1 = 0, y0 = h, y1 = 0;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (data[(y * w + x) * 4 + 3] > 40) {
        x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      }
  if (x1 <= x0) return;
  const out = document.createElement("canvas");
  out.width = x1 - x0 + 1; out.height = y1 - y0 + 1;
  out.getContext("2d").drawImage(c, x0, y0, out.width, out.height, 0, 0, out.width, out.height);
  img.src = out.toDataURL();
}

function Workspace({ lang }) {
  const host = useRef(null);
  const figure = useRef(null);
  const [hover, setHover] = useState(null);
  const [full, setFull] = useState(false);
  const fullRef = useRef(false);
  const label = (id) => `${OBJECTS[lang][IDS.indexOf(id)]} → ${NAV[lang][IDS.indexOf(id)]}`;
  const jump = (id) => {
    setFull(false);
    document.body.style.overflow = "";
    go(id);
  };

  useEffect(() => {
    fullRef.current = full;
    document.body.style.overflow = full ? "hidden" : "";
    const esc = (e) => e.key === "Escape" && setFull(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [full]);

  useEffect(() => {
    const el = host.current;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(2);
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.set(0, 4.6, 11.5);
    camera.lookAt(0, 1.8, -1);
    scene.add(new THREE.AmbientLight(0x8fb4ff, 0.7));
    const sun = new THREE.DirectionalLight(0xffffff, 0.7);
    sun.position.set(4, 8, 6);
    scene.add(sun);
    const room = new THREE.Group();
    scene.add(room);

    const animated = [];
    const add = (geo, color, pos, parent = room, extra = {}) => {
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, ...extra }));
      m.position.set(...pos);
      parent.add(m);
      return m;
    };
    const box = (w, h, d, color, pos, parent, extra) => add(new THREE.BoxGeometry(w, h, d), color, pos, parent, extra);
    const glowing = { emissive: 0x38bdf8 };
    const zone = (id) => {
      const g = new THREE.Group();
      g.userData.id = id;
      room.add(g);
      return g;
    };
    const screen = (w, h, pos, draw, parent, ry = 0) => {
      const live = liveScreen(draw);
      const frame = new THREE.Group();
      frame.position.set(...pos);
      frame.rotation.y = ry;
      parent.add(frame);
      box(w + 0.12, h + 0.12, 0.08, 0x020617, [0, 0, -0.05], frame);
      frame.add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: live.map })));
      animated.push(live.update);
    };

    // Pièce large, avec grille et néons
    box(18, 0.2, 14, 0x0c1a3d, [0, -0.1, 2]);
    box(18, 8, 0.2, 0x0d1c4a, [0, 4, -3.6]);
    [-7.6, 7.6].forEach((x) => box(0.2, 8, 14, 0x0a173d, [x, 4, 2]));
    const grid = new THREE.GridHelper(18, 14, 0x2f6fd0, 0x2450a0);
    grid.position.y = 0.01;
    room.add(grid);
    [0.08, 5.2].forEach((y) => box(15, 0.04, 0.04, 0x38bdf8, [0, y, -3.48], room, glowing));
    [-7.48, 7.48].forEach((x) => box(0.04, 0.04, 12, 0x38bdf8, [x, 0.08, 2], room, glowing));

    screen(2.6, 1.5, [-7.4, 2.8, 0], waves, zone("projets"), Math.PI / 2);

    // Bibliothèque
    const shelf = zone("competences");
    box(2.2, 3.5, 0.5, 0x2a1d1a, [-4.9, 1.75, -3.25], shelf);
    const books = [0xf472b6, 0x38bdf8, 0xfacc15, 0x4ade80, 0xa78bfa, 0xf1f5f9, 0xef4444];
    for (let r = 0; r < 4; r++) {
      box(2, 0.07, 0.6, 0x5b4032, [-4.9, 0.25 + r * 0.82, -3.15], shelf);
      for (let i = 0; i < 11; i++) {
        const h = 0.45 + ((i * 7 + r) % 4) * 0.07;
        box(0.14, h, 0.3, books[(i * 3 + r) % 7], [-5.75 + i * 0.17, 0.29 + r * 0.82 + h / 2, -3.05], shelf);
      }
    }

    // Serveur à voyants clignotants et hologramme
    const server = zone("services");
    box(1.1, 3.2, 0.9, 0x070d1c, [-1.9, 1.6, -3], server);
    for (let i = 0; i < 11; i++) {
      box(0.9, 0.2, 0.03, 0x111c33, [-1.9, 0.35 + i * 0.26, -2.54], server);
      [0, 1, 2].forEach((k) => {
        const led = box(0.07, 0.05, 0.02, k ? 0x38bdf8 : 0x4ade80, [-2.25 + k * 0.14, 0.35 + i * 0.26, -2.51], server, { emissive: k ? 0x38bdf8 : 0x4ade80 });
        animated.push((t) => { led.visible = Math.sin(t / 200 + i * 7 + k * 3) > -0.6; });
      });
    }
    add(new THREE.CylinderGeometry(0.45, 0.55, 0.2, 32), 0x111c33, [-3, 0.1, -0.6], server);
    add(new THREE.CylinderGeometry(0.4, 0.3, 1.2, 32, 1, true), 0x38bdf8, [-3, 0.8, -0.6], server, { transparent: true, opacity: 0.12, emissive: 0x38bdf8, side: THREE.DoubleSide });
    const gem = add(new THREE.IcosahedronGeometry(0.3), 0x7dd3fc, [-3, 1.6, -0.6], server, { wireframe: true, ...glowing });
    const orbit = add(new THREE.TorusGeometry(0.48, 0.015, 8, 48), 0xfb923c, [-3, 1.6, -0.6], server, { emissive: 0xfb923c });
    animated.push((t) => { gem.rotation.y = t / 700; orbit.rotation.set(1.3 + Math.sin(t / 900) * 0.3, t / 1100, 0); });

    // Bureau, terminal, ordinateur portable, chaise, café
    const desk = zone("projets");
    box(3.6, 0.14, 1.5, 0xb57d4f, [0.9, 1.3, -2.6], desk);
    [-0.7, 2.5].forEach((x) => box(0.1, 1.3, 1.2, 0x1e293b, [x, 0.65, -2.6], desk));
    screen(1.4, 0.85, [0.4, 2.15, -2.9], terminal, desk);
    box(0.1, 0.4, 0.1, 0x475569, [0.4, 1.55, -2.95], desk);
    box(0.9, 0.05, 0.6, 0x94a3b8, [1.8, 1.4, -2.3], desk);
    screen(0.8, 0.5, [1.8, 1.7, -2.6], terminal, desk, -0.2);
    add(new THREE.CylinderGeometry(0.1, 0.09, 0.22, 20), 0xf8fafc, [-0.4, 1.48, -2.2], desk);
    [0, 1, 2].forEach((i) => {
      const steam = add(new THREE.SphereGeometry(0.04, 8, 8), 0xffffff, [-0.4, 1.7, -2.2], room, { transparent: true });
      animated.push((t) => {
        const k = (t / 1800 + i / 3) % 1;
        steam.position.set(-0.4 + Math.sin(k * 6) * 0.05, 1.65 + k * 0.6, -2.2);
        steam.material.opacity = 0.35 * (1 - k);
      });
    });
    box(0.85, 0.12, 0.8, 0x111827, [0.7, 0.8, -1.3]);
    box(0.85, 1.1, 0.12, 0x111827, [0.7, 1.4, -0.9]);
    add(new THREE.CylinderGeometry(0.07, 0.07, 0.75, 12), 0x64748b, [0.7, 0.4, -1.3]);
    add(new THREE.CylinderGeometry(0.45, 0.5, 0.08, 6), 0x1e293b, [0.7, 0.05, -1.3]);
    add(new THREE.TorusGeometry(1.3, 0.025, 8, 80), 0x38bdf8, [0.7, 0.04, -0.4], room, glowing).rotation.x = Math.PI / 2;

    // Fenêtre de nuit, diplômes, graphique
    screen(1.6, 1.5, [-0.4, 3.7, -3.42], (g, t) => {
      for (let i = 0; i < 40; i++) {
        g.fillStyle = `rgba(255,255,255,${0.5 + 0.5 * Math.sin(t / 500 + i)})`;
        g.fillRect((i * 97) % 512, (i * 53) % 190, 4, 4);
      }
      g.fillStyle = "#f8fafc"; g.beginPath(); g.arc(390, 70, 32, 0, 7); g.fill();
      for (let i = 0; i < 9; i++) { g.fillStyle = "#12244d"; g.fillRect(i * 58, 200 + (i % 3) * 30, 50, 120); g.fillStyle = "#fde68a"; g.fillRect(i * 58 + 18, 240 + (i % 3) * 20, 10, 12); }
    }, room);
    const certs = zone("parcours");
    [1.2, 2.25].forEach((x) => {
      box(0.85, 0.65, 0.06, 0xd4a853, [x, 3.8, -3.45], certs);
      box(0.72, 0.52, 0.07, 0xf8fafc, [x, 3.8, -3.44], certs);
      add(new THREE.CircleGeometry(0.08, 20), 0xdc2626, [x + 0.18, 3.66, -3.39], certs);
    });
    screen(2, 1.2, [4, 3.6, -3.42], bars, zone("contact"));

    // Bras robotique articulé
    const arm = zone("parcours");
    box(0.9, 1, 0.9, 0x070d1c, [4.5, 0.5, -1], arm);
    box(0.92, 0.06, 0.92, 0x38bdf8, [4.5, 0.85, -1], arm, glowing);
    const joint = (parent, y) => {
      const j = new THREE.Group();
      j.position.y = y;
      parent.add(j);
      add(new THREE.SphereGeometry(0.17, 20, 20), 0x0f172a, [0, 0, 0], j);
      add(new THREE.CylinderGeometry(0.09, 0.11, 0.9, 16), 0xe2e8f0, [0, 0.45, 0], j);
      return j;
    };
    const base = new THREE.Group();
    base.position.set(4.5, 0, -1);
    arm.add(base);
    const low = joint(base, 1.1);
    const high = joint(low, 0.9);
    box(0.3, 0.12, 0.12, 0x0f172a, [0, 0.95, 0], high);
    animated.push((t) => { base.rotation.y = Math.sin(t / 1800) * 0.8; low.rotation.z = 0.35 + Math.sin(t / 1100) * 0.2; high.rotation.z = -1 + Math.sin(t / 800) * 0.35; });

    // Porte et plante
    const door = zone("contact");
    box(1.7, 3.5, 0.12, 0x4a2f24, [6.3, 1.75, -3.45], door);
    [0.95, 2.5].forEach((y) => box(1.2, 1.2, 0.14, 0x3a241c, [6.3, y, -3.44], door));
    box(0.12, 0.12, 0.1, 0xfacc15, [5.7, 1.7, -3.34], door);
    box(1, 0.14, 0.1, 0x38bdf8, [6.3, 3.8, -3.45], door, glowing);
    add(new THREE.CylinderGeometry(0.22, 0.16, 0.45, 16), 0xf8fafc, [-0.9, 0.22, -2.4]);
    add(new THREE.DodecahedronGeometry(0.4, 1), 0x16a34a, [-0.9, 0.8, -2.4]);

    // Poussière lumineuse
    const dots = new THREE.BufferGeometry();
    dots.setAttribute("position", new THREE.Float32BufferAttribute(Array.from({ length: 450 }, (_, i) => (i % 3 === 1 ? Math.random() * 5 : (Math.random() - 0.5) * 12)), 3));
    const dust = new THREE.Points(dots, new THREE.PointsMaterial({ color: 0x7dd3fc, size: 0.035, transparent: true, opacity: 0.7 }));
    scene.add(dust);
    animated.push((t) => { dust.rotation.y = t / 30000; });
    [[-3, 2.5, 0], [4, 3, -1]].forEach((pos) => {
      const lamp = new THREE.PointLight(0x2f8fff, 0.9, 9);
      lamp.position.set(...pos);
      room.add(lamp);
    });

    // Aya : immobile, pieds au sol, avec son ombre
    const [ax, az] = [3, 0.4];
    add(new THREE.CircleGeometry(0.6, 32), 0x000000, [ax, 0.03, az], zone("apropos"), { transparent: true, opacity: 0.55 }).rotation.x = -Math.PI / 2;
    const feet = new THREE.Vector3();
    const head = new THREE.Vector3();
    const place = () => {
      room.updateMatrixWorld();
      camera.updateMatrixWorld();
      feet.set(ax, 0.03, az).applyMatrix4(room.matrixWorld).project(camera);
      head.set(ax, 3.6, az).applyMatrix4(room.matrixWorld).project(camera);
      const w = el.clientWidth, h = el.clientHeight, st = figure.current.style;
      st.left = `${((feet.x + 1) / 2) * w}px`;
      st.top = `${((1 - head.y) / 2) * h}px`;
      st.height = `${Math.max(0, ((head.y - feet.y) / 2) * h)}px`;
      st.visibility = feet.z < 1 && head.z < 1 ? "visible" : "hidden";
    };

    const ray = new THREE.Raycaster();
    const p = new THREE.Vector2();
    // La caméra tourne autour de la pièce
    const target = new THREE.Vector3(0, 1.8, -1);
    const home = { theta: 0, phi: 1.35, radius: 12.8 };
    const view = { ...home };
    const orbitCamera = () => {
      camera.position.setFromSphericalCoords(view.radius, view.phi, view.theta).add(target);
      camera.lookAt(target);
    };
    // Murs (et objets accrochés) masqués quand la caméra passe derrière
    room.updateMatrixWorld(true);
    const back = [], left = [], right = [];
    const at = new THREE.Vector3();
    room.traverse((o) => {
      if (!o.isMesh) return;
      o.getWorldPosition(at);
      if (at.z < -3.3) back.push(o);
      else if (at.x < -7.2) left.push(o);
      else if (at.x > 7.2) right.push(o);
    });
    const showWalls = () => {
      const c = camera.position;
      back.forEach((o) => { o.visible = c.z > -3.4; });
      left.forEach((o) => { o.visible = c.x > -7.4; });
      right.forEach((o) => { o.visible = c.x < 7.4; });
    };
    let drag = null;
    const pick = (e) => {
      const a = figure.current.getBoundingClientRect();
      if (e.clientX >= a.left && e.clientX <= a.right && e.clientY >= a.top && e.clientY <= a.bottom) return "apropos";
      const r = el.getBoundingClientRect();
      p.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(p, camera);
      let o = ray.intersectObjects(room.children, true).find((hit) => hit.object.visible)?.object;
      while (o && !o.userData.id) o = o.parent;
      return o?.userData.id || null;
    };
    const down = (e) => {
      drag = { x: e.clientX, y: e.clientY, theta: view.theta, phi: view.phi, moved: false };
      el.setPointerCapture(e.pointerId);
    };
    const move = (e) => {
      if (drag) {
        const dx = e.clientX - drag.x;
        const dy = e.clientY - drag.y;
        if (Math.abs(dx) + Math.abs(dy) > 5) drag.moved = true;
        view.theta = drag.theta - dx * 0.008;
        view.phi = Math.max(0.2, Math.min(1.5, drag.phi - dy * 0.006));
      }
      const id = pick(e);
      el.style.cursor = id || !fullRef.current ? "pointer" : "grab";
      setHover(id);
    };
    const up = (e) => {
      const id = drag && !drag.moved && pick(e);
      if (drag && !drag.moved) {
        if (!fullRef.current) setFull(true);
        else if (id) jump(id);
      }
      drag = null;
    };
    const cancel = () => { drag = null; setHover(null); };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointerleave", cancel);
    el.addEventListener("pointercancel", cancel);

    const wheel = (e) => {
      if (!fullRef.current) return;
      e.preventDefault();
      view.radius = Math.max(6, Math.min(19, view.radius + e.deltaY * 0.01));
    };
    el.addEventListener("wheel", wheel, { passive: false });

    const resize = new ResizeObserver(() => {
      if (!fullRef.current) Object.assign(view, home);
      const { clientWidth: w, clientHeight: h } = el;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.fov = Math.max(36, Math.min(65, (2 * Math.atan(6.8 / ((w / h) * 12)) * 180) / Math.PI));
      camera.updateProjectionMatrix();
    });
    resize.observe(el);
    renderer.setAnimationLoop((t) => {
      orbitCamera();
      showWalls();
      animated.forEach((f) => f(t));
      place();
      renderer.render(scene, camera);
    });

    return () => {
      renderer.setAnimationLoop(null);
      resize.disconnect();
      el.removeEventListener("wheel", wheel);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointerleave", cancel);
      el.removeEventListener("pointercancel", cancel);
      scene.traverse((o) => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose(); });
      renderer.dispose();
      el.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div className={`${full ? "fixed inset-0 z-[60] flex flex-col" : "relative h-[420px] rounded-3xl border border-white/15 shadow-2xl shadow-sky-500/20 lg:h-[500px]"} c-glow overflow-hidden bg-[#0b1530] text-white`}>
      {full && (
        <div className="p-5 pr-20">
          <h2 className="text-2xl font-extrabold md:text-3xl">{lang === "fr" ? "Explorez mon espace 3D" : "Explore my 3D workspace"}</h2>
          <p className="text-slate-400">{lang === "fr" ? "Glissez pour tourner la pièce, molette pour zoomer, cliquez sur un objet pour y aller." : "Drag to rotate, scroll to zoom, click an object to go there."}</p>
        </div>
      )}
      <div ref={host} className={`relative overflow-hidden ${full ? "min-h-0 flex-1" : "h-full w-full"}`} style={{ touchAction: full ? "none" : "pan-y" }}>
        <div ref={figure} className="absolute -translate-x-1/2">
          <img src="/aya-avatar.png" onLoad={trim} onError={(e) => { e.target.onerror = null; e.target.src = "/aya-photo.jpg"; }} alt="Aya" draggable="false" className="h-full w-auto max-w-none select-none" />
        </div>
      </div>
      <span className={`pointer-events-none absolute left-1/2 -translate-x-1/2 whitespace-nowrap ${full ? "top-28" : "top-4"} ${chip}`}>
        {hover ? label(hover) : lang === "fr" ? (full ? "Survolez un objet" : "Cliquez pour explorer") : full ? "Hover an object" : "Click to explore"}
      </span>
      <button aria-label={full ? "Fermer" : "Plein écran"} onClick={() => setFull(!full)} className="absolute right-4 top-4 rounded-full bg-white/10 p-3 hover:bg-white/20">
        {full ? <X size={18} /> : <Maximize2 size={18} />}
      </button>
      {full && (
        <div className="flex max-h-40 flex-wrap gap-2 overflow-y-auto p-4">
          {IDS.map((id) => (
            <button key={id} onClick={() => jump(id)} className={`${chip} hover:bg-sky-500/40`}>{label(id)}</button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------- Effets ---------- */
// Fond animé : réseau de points reliés qui réagit au curseur
function Stars() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current, g = c.getContext("2d");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const count = window.innerWidth < 768 ? 35 : 75;
    const dots = Array.from({ length: count }, () => ({ x: Math.random(), y: Math.random(), vx: (Math.random() - 0.5) * 0.00025, vy: (Math.random() - 0.5) * 0.00025 }));
    const mouse = { x: -999, y: -999 };
    const move = (e) => { mouse.x = e.clientX; mouse.y = e.clientY; };
    const leave = () => { mouse.x = -999; mouse.y = -999; };
    window.addEventListener("pointermove", move);
    document.addEventListener("pointerleave", leave);
    const line = (a, b, alpha) => {
      g.strokeStyle = `rgba(125,190,255,${alpha})`;
      g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
    };
    let raf;
    const draw = () => {
      if (c.width !== window.innerWidth || c.height !== window.innerHeight) { c.width = window.innerWidth; c.height = window.innerHeight; }
      g.clearRect(0, 0, c.width, c.height);
      const points = dots.map((d) => {
        if (!still) { d.x = (d.x + d.vx + 1) % 1; d.y = (d.y + d.vy + 1) % 1; }
        let x = d.x * c.width, y = d.y * c.height;
        // les points proches sont attirés vers le curseur
        const dist = Math.hypot(mouse.x - x, mouse.y - y);
        if (!still && dist < 180) {
          const pull = (1 - dist / 180) * 0.35;
          x += (mouse.x - x) * pull;
          y += (mouse.y - y) * pull;
        }
        return { x, y };
      });
      g.lineWidth = 1;
      points.forEach((a, i) => {
        points.slice(i + 1).forEach((b) => {
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 130) line(a, b, 0.18 * (1 - d / 130));
        });
        const m = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (m < 180) line(a, mouse, 0.45 * (1 - m / 180));
        g.fillStyle = "rgba(170,215,255,.65)";
        g.beginPath(); g.arc(a.x, a.y, 1.6, 0, 7); g.fill();
      });
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
    };
  }, []);
  return <canvas ref={ref} className="pointer-events-none fixed inset-0" />;
}

function Typing({ words }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const i = setInterval(() => setN((v) => v + 1), 90);
    return () => clearInterval(i);
  }, []);
  const cycle = words.reduce((s, w) => s + w.length + 18, 0);
  let k = n % cycle, w = 0;
  while (k >= words[w].length + 18) k -= words[w++].length + 18;
  return <p className="h-9 text-2xl font-bold italic text-sky-300">{words[w].slice(0, k)}<span className="animate-pulse">|</span></p>;
}

function useSeen() {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold: 0.05 });
    o.observe(ref.current);
    return () => o.disconnect();
  }, []);
  return [ref, seen];
}

function Reveal({ i = 0, children }) {
  const [ref, seen] = useSeen();
  return <div ref={ref} style={{ transitionDelay: `${(i % 4) * 120}ms` }} className={`transition duration-700 ${seen ? "translate-y-0 opacity-100" : "translate-y-12 opacity-0"}`}>{children}</div>;
}

// Image facultative : masquée tant que le fichier n'existe pas
function Art({ src, className }) {
  const [missing, setMissing] = useState(false);
  return missing ? null : <img src={src} alt="" onLoad={trim} onError={() => setMissing(true)} className={className} />;
}

function Section({ id, title, art, children }) {
  const [ref, seen] = useSeen();
  return (
    <section id={id} ref={ref} className={`relative mx-auto max-w-7xl scroll-mt-24 px-6 py-20 transition duration-1000 ${seen ? "translate-y-0 opacity-100" : "translate-y-10 opacity-0"}`}>
      <div className="mb-10 flex flex-col items-center justify-between gap-6 md:flex-row">
        <h2 className="max-w-3xl text-4xl font-extrabold leading-tight md:text-6xl">{title}</h2>
        {art && <Art src={`/aya-${art}.png`} className="h-72 w-auto max-w-full shrink-0 object-contain md:h-96 md:max-w-[40%]" />}
      </div>
      {children}
    </section>
  );
}

function Timeline({ jobs }) {
  const [on, setOn] = useState(0);
  const items = useRef([]);
  useEffect(() => {
    const o = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setOn(Number(e.target.dataset.i))), { rootMargin: "-45% 0px -45% 0px" });
    items.current.forEach((n) => o.observe(n));
    return () => o.disconnect();
  }, []);
  const [date, , place, , logo] = jobs[on];
  return (
    <div className="grid gap-8 lg:grid-cols-[420px_1fr]">
      <aside className="hidden self-start text-center lg:sticky lg:top-28 lg:block">
        <Art src="/aya-travail.png" className="mx-auto h-[min(21rem,42vh)] w-auto max-w-full object-contain" />
        <p className="mt-3 text-xl font-bold">{place}</p>
        <p className="text-slate-400">{date}</p>
        <div className="mt-4 flex h-28 items-center justify-center rounded-2xl bg-white p-4 text-2xl font-black text-slate-800">
          <Art key={logo} src={logo} className="max-h-full max-w-full object-contain" />
        </div>
      </aside>
      <ol className="space-y-8">
        {jobs.map(([d, role, company, desc, img], i) => (
          <li key={d} data-i={i} ref={(n) => (items.current[i] = n)} className="relative pl-14">
            <span className={`absolute left-4 top-10 h-full w-0.5 transition-colors duration-500 ${i < on ? "bg-sky-500" : "bg-slate-500/30"}`} />
            <span className={`absolute left-0 top-2 flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold transition duration-500 ${i <= on ? "scale-110 bg-sky-500 text-white" : "bg-slate-500/30"}`}>{i + 1}</span>
            <Reveal>
              <div className={`${card} ${i === on ? "!border-sky-400" : ""}`}>
                <p className="text-sm text-sky-300">{d}</p>
                <h3 className="text-xl font-bold">{role}</h3>
                <p className="font-semibold">{company}</p>
                <p className="mt-2 text-slate-300">{desc}</p>
                <Art src={img} className="mt-4 h-10 w-auto rounded bg-white p-1 lg:hidden" />
              </div>
            </Reveal>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ---------- Page ---------- */
export default function App() {
  const [lang, setLang] = useState("fr");
  const [menu, setMenu] = useState(false);
  const [active, setActive] = useState("");
  const [top, setTop] = useState(false);
  const [copied, setCopied] = useState("");
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [light, setLight] = useState(() => {
    try { return localStorage.getItem("theme") === "light"; } catch { return false; }
  });
  useEffect(() => {
    try { localStorage.setItem("theme", light ? "light" : "dark"); } catch {}
  }, [light]);
  const [progress, setProgress] = useState(0);
  const [avatar, setAvatar] = useState("/aya-avatar.png");
  const t = (fr, en) => (lang === "fr" ? fr : en);
  const cv = t("/cv-fr.pdf", "/cv-en.pdf");

  useEffect(() => {
    const onScroll = () => {
      setTop(window.scrollY > 600);
      setProgress((window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight)) * 100);
      setActive(IDS.filter((id) => document.getElementById(id).getBoundingClientRect().top < 200).pop() || "");
    };
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const copy = (v) => navigator.clipboard?.writeText(v).then(() => { setCopied(v); setTimeout(() => setCopied(""), 1500); });
  const send = (e) => {
    e.preventDefault();
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(form.subject)}&body=${encodeURIComponent(`${form.message}\n\n${form.name} (${form.email})`)}`;
  };
  const field = (key, label, type = "text") => (
    <label className="block text-sm text-slate-300">
      {label}
      {React.createElement(type === "area" ? "textarea" : "input", {
        required: true, value: form[key], rows: 5, type: type === "area" ? undefined : type,
        onChange: (e) => setForm({ ...form, [key]: e.target.value }),
        className: "mt-1 w-full rounded-xl border border-white/10 bg-[#0e172b] p-3 text-white outline-none focus:border-sky-400",
      })}
    </label>
  );

  const projects = [
    ["Smartfuture", t("Plateforme en production : IA, anti-fraude biométrique, Stripe, portfolio automatique.", "Live platform: AI, biometric anti-fraud, Stripe, automatic portfolios."), "Angular · Spring Boot · MySQL · Redis · Docker", "https://smartfuture.tn/images/partage-smartfuture.jpg", "", "https://smartfuture.tn/"],
    ["HealthyfiTN", t("Santé numérique : rendez-vous, suivi, analyse de repas par IA et chatbot.", "Digital health: appointments, tracking, AI meal analysis and chatbot."), "Angular · Spring Boot · Kotlin · Python", "/health.png", "https://github.com/rayenbenzid1/VIRTUAL-DOCTOR-ANGULAR"],
    ["Smart-Learn", t("Apprentissage avec IA : quiz, parcours adaptatifs, gamification.", "AI learning: quizzes, adaptive paths, gamification."), "Flutter · Spring Boot · MySQL · Gemini API", "/project2.png", "https://github.com/AmineAdded/Smart-Learn"],
    ["SITE Conference", t("Inscriptions, paiement en ligne, badges et certificats.", "Registration, online payment, badges and certificates."), "TypeScript · Laravel · MySQL", "/conference.png", "https://github.com/AmineAdded/SITE_Conference.git"],
    ["Mazroub", t("Réservation et suivi de trajets avec gestion des rôles.", "Trip booking and tracking with roles."), "Laravel · Spring Boot · Vue.js · MongoDB", "/project.png"],
    ["BusGameSimulator", t("Simulation graphique du transport urbain.", "Graphical urban transport simulation."), "C · SDL 1.2", "/project3.png", "", "https://youtu.be/YNaWm81Q88c"],
    ["Codeforces", t("Résolution de problèmes algorithmiques.", "Solving algorithmic problems."), "Algorithms · Problem Solving", "/project1.png"],
  ];
  const skills = [
    [t("Langages", "Languages"), "C, Java, PHP, Python, JavaScript, TypeScript, Kotlin, Dart"],
    ["Frameworks", "Angular, Vue.js, Laravel, Spring Boot, Flutter, React"],
    [t("Bases de données", "Databases"), "Redis, MongoDB, MySQL, SQL"],
    ["UI/UX", "Figma, Adobe XD, Tailwind CSS, Bootstrap"],
    [t("Outils", "Tools"), "Git, GitHub, VS Code, IntelliJ IDEA, Postman"],
    [t("IA et données", "AI and data"), "DeepSeek, Mistral AI (OCR), MediaPipe, Face-api.js"],
    ["DevOps", "Docker, Traefik, Nginx, VPS Linux, CI/CD"],
    [t("Langues", "Spoken languages"), t("Arabe (natif), Français (maîtrise), Anglais (B2), Espagnol (élémentaire)", "Arabic (native), French (fluent), English (B2), Spanish (elementary)")],
  ];
  const jobs = [
    [t("juil. – nov. 2026", "Jul – Nov 2026"), t("Développeuse Full-Stack", "Full-Stack Developer"), "Smartfuture, Tunis", t("Plateforme Certibook, déploiement (Docker, Traefik, Flyway) et maintenance de Smartfuture.", "Certibook platform, deployment (Docker, Traefik, Flyway) and Smartfuture maintenance."), "/logo-smartfuture.png"],
    [t("févr. – mai 2026", "Feb – May 2026"), t("Stage de fin d’études", "Final year internship"), "Smartfuture, Tunis", t("Plateforme de transformation digitale : modules IA, cycle B2B, mise en production (Angular 17, Spring Boot 3, MySQL, Redis).", "Digital transformation platform: AI modules, B2B cycle, production (Angular 17, Spring Boot 3, MySQL, Redis)."), "/logo-smartfuture.png"],
    [t("janv. – févr. 2025", "Jan – Feb 2025"), t("Stage de perfectionnement", "Advanced internship"), "PLM Resources", t("PLM Academy : certificats par examen (PHP, MySQL).", "PLM Academy: exam-based certificates (PHP, MySQL)."), "/logo-plm.png"],
    [t("janv. – févr. 2024", "Jan – Feb 2024"), t("Stage d’initiation", "Introductory internship"), "STEG", t("Découverte du développement web en entreprise.", "Introduction to professional web development."), "/logo-steg.png"],
  ];
  const certs = [
    [t("CodeItUp, 2e place", "CodeItUp, 2nd place"), "CodeItUp", "/cert-codeitup.jpeg"],
    [t("Gagnante SITE2025", "SITE2025 Winner"), "ISET Bizerte · 2025", "/cert-site2025.jpg"],
    ["Bus Game Simulator", "ISET Bizerte · 2025", "/mini projet.jpg"],
    ["EF SET B2", "EF SET · 2024", "/cert-efset.png"],
    ["IEEE Xtreme 18.0", "IEEE · 2024", "/cert-ieee-xtreme.png"],
    [t("Vice-présidente CS Chapter", "CS Chapter Vice President"), "IEEE ISET Bizerte · 2024-2025", "/cert-ieee-vp.png"],
    [t("Membre active IEEE", "Active IEEE member"), t("Depuis 2023", "Since 2023"), "/cert-ieee-member.png"],
  ];
  const hide = (e) => { e.target.style.visibility = "hidden"; };

  return (
    <div className={`min-h-screen overflow-x-clip transition-colors duration-500 ${light ? "light bg-[#f6f9ff] text-slate-900" : "bg-[#0e1526] text-slate-100"}`}>
      <div className="fixed left-0 top-0 z-[55] h-1 bg-gradient-to-r from-sky-400 to-fuchsia-400" style={{ width: `${progress}%` }} />
      <style>{`html{scroll-behavior:smooth}@keyframes float{50%{transform:translateY(-16px)}}.float{animation:float 5s ease-in-out infinite}@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
.marquee{animation:marquee 35s linear infinite}@keyframes marquee{to{transform:translateX(-50%)}}
.light nav,.light nav [class*="bg-[#131d35]"],.light .c-card{background:#fff;border-color:#dbe4f5}
.light nav [class*="bg-white/15"]{background:#dbeafe}
.light [class*="text-slate-400"],.light [class*="text-slate-300"]{color:#475569}
.light [class*="text-sky-300"]{color:#1d4ed8}
.light .c-card [class*="border-white"],.light [class*="border-white/15"]{border-color:#cbd5e1}
.light .c-glow [class*="text-slate-"]{color:#cbd5e1}
.light .c-glow [class*="text-sky-300"]{color:#7dd3fc}
.light .c-glow [class*="border-white"]{border-color:rgba(255,255,255,.2)}
.light canvas.fixed{filter:invert(1) hue-rotate(180deg)}
.light .c-glow a[class*="text-slate-900"]{color:#0f172a;border:1px solid #cbd5e1}
.light .c-form{background:#fff;color:#0f172a;border-color:#dbe4f5}
.light .c-glow.c-form label{color:#334155}
.light .c-form input,.light .c-form textarea{background:#f1f5f9;color:#0f172a;border-color:#cbd5e1}
.light .c-form input:focus,.light .c-form textarea:focus{border-color:#0284c7}
.light .c-glow.c-form button{background:linear-gradient(90deg,#0369a1,#0ea5e9);color:#fff}`}</style>
      <Stars />

      <nav className="fixed inset-x-3 top-3 z-50 mx-auto max-w-7xl rounded-2xl border border-white/10 bg-[#131d35]/80 p-3 backdrop-blur-xl">
        <div className="flex items-center justify-between gap-3">
          <button onClick={() => window.scrollTo(0, 0)} className="rounded-xl border-2 border-sky-400 px-3 py-2 font-black">A·L</button>
          <div className={`${menu ? "flex" : "hidden"} absolute inset-x-0 top-full mt-2 flex-col rounded-2xl bg-[#131d35] p-2 lg:static lg:mt-0 lg:flex lg:flex-row lg:bg-white/5`}>
            {IDS.map((id, i) => (
              <button key={id} onClick={() => { setMenu(false); go(id); }} className={`rounded-xl px-4 py-2 font-medium transition ${id === "contact" ? "bg-gradient-to-r from-sky-700 to-sky-500 text-white" : active === id ? "bg-white/15" : "text-slate-400 hover:text-white"}`}>{NAV[lang][i]}</button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setLang(t("en", "fr"))} className={chip}>{t("EN", "FR")}</button>
            <button aria-label={t("Changer de thème", "Toggle theme")} onClick={() => setLight(!light)} className="rounded-full border border-sky-400 p-2 transition hover:rotate-45">{light ? <Moon size={18} /> : <Sun size={18} />}</button>
            <button aria-label="Menu" onClick={() => setMenu(!menu)} className="p-2 lg:hidden">{menu ? <X /> : <Menu />}</button>
          </div>
        </div>
      </nav>

      <header className="relative mx-auto grid min-h-screen max-w-7xl items-center gap-8 px-6 pb-12 pt-28 lg:grid-cols-[1.3fr_1.4fr_1.2fr]">
        <img src={avatar} onError={() => setAvatar("/aya-photo.jpg")} alt="Aya Lamouchi" onLoad={trim} className="mx-auto h-96 w-full object-contain lg:h-[min(32rem,70vh)]" />
        <div className="space-y-5">
          <p className="text-xl text-slate-400">{t("Bonjour, je suis", "Hi, I’m")}</p>
          <h1 className="text-6xl font-black leading-none xl:text-7xl">Aya<br />Lamouchi<span className="text-sky-400">.</span></h1>
          <Typing words={[t("Développeuse Full-Stack", "Full-Stack Developer"), t("Passionnée d’IA", "AI Enthusiast"), "Data & BI"]} />
          <p className="text-lg text-slate-400">{t("Je construis des plateformes web intégrant l’IA. Étudiante en Mastère Data Analysis & Business Intelligence à l’ISET Bizerte.", "I build AI-powered web platforms. Master’s student in Data Analysis & Business Intelligence at ISET Bizerte.")}</p>
          <div className="flex flex-wrap gap-3">
            <button onClick={() => go("projets")} className={`${btn} bg-gradient-to-r from-sky-700 to-sky-500 text-white`}>{t("Voir mes projets", "View my projects")}</button>
            <a href={cv} download className={`${btn} bg-white text-slate-900`}><Download size={18} />{t("Télécharger mon CV", "Download my CV")}</a>
            <button onClick={() => go("contact")} className={`${btn} border border-sky-400/50 text-sky-300`}>{t("Travaillons ensemble", "Let’s work together")}</button>
          </div>
          <div className="flex flex-wrap gap-2">
            {[t("Participante aux hackathons", "Hackathon participant"), t("Membre active IEEE", "Active IEEE member")].map((x) => <span key={x} className={chip}>{x}</span>)}
          </div>
        </div>
        <Workspace lang={lang} />
      </header>

      <Section id="apropos" art="apropos" title={t("Développeuse par formation, curieuse par nature.", "Developer by training, curious by nature.")}>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className={glow}>
            <p className="text-lg leading-relaxed">{t("Diplômée d’une Licence en Développement des Systèmes d’Information, j’ai conçu et déployé chez Smartfuture des plateformes web intégrant l’IA, avec une architecture hexagonale et une infrastructure DevOps.", "With a Bachelor’s in Information Systems Development, I designed and deployed AI-powered web platforms at Smartfuture, using hexagonal architecture and DevOps practices.")}</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[[t("Basée à", "Based in"), t("Bizerte, Tunisie", "Bizerte, Tunisia")], [t("Formation", "Studying"), t("Mastère DABI", "DABI Master’s")], [t("Expérience", "Experience"), t("4 expériences depuis 2024", "4 roles since 2024")], [t("Langues", "Languages"), "AR · FR · EN · ES"]].map(([a, b]) => (
              <div key={a} className={card}><p className="text-sm text-slate-400">{a}</p><p className="font-bold text-sky-300">{b}</p></div>
            ))}
          </div>
        </div>
      </Section>

      <Section id="services" art="services" title={t("Ce que je peux construire pour vous.", "What I can build for you.")}>
        <div className="grid gap-6 md:grid-cols-3">
          {[[t("Web Full-Stack", "Full-Stack web"), t("Interfaces responsives, API, bases de données et authentification.", "Responsive front ends, APIs, databases and authentication.")], [t("IA et données", "AI and data"), t("Modules IA, OCR, vision par ordinateur et analyse de données.", "AI modules, OCR, computer vision and data analysis.")], ["DevOps", t("Déploiement avec Docker, Traefik, Nginx sur VPS Linux, CI/CD.", "Deployment with Docker, Traefik, Nginx on Linux VPS, CI/CD.")]].map(([a, b], i) => (
            <div key={a} className={i ? card : glow}><h3 className="mb-3 text-2xl font-bold">{a}</h3><p className="text-slate-300">{b}</p></div>
          ))}
        </div>
      </Section>

      <Section id="projets" art="projets" title={t("Des projets qui prennent vie.", "Projects brought to life.")}>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.map(([name, desc, tech, img, repo, demo]) => (
            <Reveal key={name}><article className={`${card} group relative h-full`}>
              {(demo || repo) && <a href={demo || repo} target="_blank" rel="noreferrer" aria-label={name} className="absolute inset-0 z-10 rounded-3xl" />}
              <div className="mb-4 h-44 overflow-hidden rounded-2xl bg-sky-900/30"><img src={img} alt={name} onError={hide} className="h-full w-full object-cover transition duration-500 group-hover:scale-110" /></div>
              <h3 className="text-2xl font-bold">{name}</h3>
              <p className="my-2 text-slate-300">{desc}</p>
              <p className="text-sm text-sky-300">{tech}</p>
              <div className="relative z-20 mt-3 flex w-fit gap-4 font-semibold">
                {repo && <a href={repo} target="_blank" rel="noreferrer" className="hover:text-sky-300">GitHub</a>}
                {demo && <a href={demo} target="_blank" rel="noreferrer" className="hover:text-sky-300">{t("Démo", "Demo")}</a>}
              </div>
            </article></Reveal>
          ))}
        </div>
      </Section>

      <Section id="competences" art="competences" title={t("Ma boîte à outils.", "My toolbox.")}>
        <div className="mb-8 overflow-hidden">
          <div className="marquee flex w-max">
            {[0, 1].flatMap((n) => skills.slice(0, 5).flatMap(([, list]) => list.split(", ")).map((x) => <span key={n + x} className={`${card} mr-3 whitespace-nowrap !rounded-full !px-5 !py-2 font-semibold`}>{x}</span>))}
          </div>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {skills.map(([name, list], i) => (
            <Reveal key={name} i={i}><div className={`${card} h-full`}>
              <h3 className="mb-4 text-xl font-bold">{name}</h3>
              <div className="flex flex-wrap gap-2">{list.split(", ").map((s) => <span key={s} className={`${chip} transition hover:bg-sky-500/40`}>{s}</span>)}</div>
            </div></Reveal>
          ))}
        </div>
      </Section>

      <Section id="parcours" art="diplome" title={t("Là où j’ai appris, et ce que j’ai prouvé.", "Where I learned, and what I’ve proven.")}>
        <Timeline jobs={jobs} />
        <h3 className="mb-6 mt-14 text-3xl font-bold">Certifications</h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {certs.map(([name, by, img]) => (
            <a key={name} href={img} target="_blank" rel="noreferrer" className={card}>
              <img src={img} alt={name} onError={hide} className="mb-3 h-32 w-full rounded-xl object-cover" />
              <p className="font-bold">{name}</p><p className="text-sm text-slate-400">{by}</p>
            </a>
          ))}
        </div>
      </Section>

      <div className="relative mx-auto max-w-7xl px-6">
        <Reveal>
          <div className={glow}>
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-3xl font-extrabold md:text-4xl">{t("L’essentiel en trente secondes.", "Everything in thirty seconds.")}</h2>
              <Art src="/aya-resume.png" className="hidden h-60 w-auto max-w-[40%] object-contain sm:block" />
            </div>
            <div className="my-6 grid gap-4 md:grid-cols-2">
              {[[t("Profil", "Profile"), t("Développeuse Full-Stack, étudiante en Mastère DABI", "Full-Stack developer, DABI Master’s student")], [t("Expérience", "Experience"), t("4 expériences depuis 2024, dont Smartfuture", "4 roles since 2024, including Smartfuture")], [t("Ouverte à", "Open to"), t("Opportunités et collaborations en Full-Stack, IA et Data", "Full-Stack, AI and Data opportunities")], [t("Basée à", "Based in"), t("Bizerte, Tunisie", "Bizerte, Tunisia")]].map(([a, b]) => (
                <div key={a} className="rounded-2xl border border-white/20 bg-white/10 p-4"><p className="font-bold">{a}</p><p className="text-slate-300">{b}</p></div>
              ))}
            </div>
            <a href={cv} download className={`${btn} bg-white text-slate-900`}><Download size={18} />{t("CV (français)", "CV (English)")}</a>
          </div>
        </Reveal>
      </div>

      <Section id="contact" art="contact" title={t("Construisons quelque chose ensemble.", "Let’s build something together.")}>
        <div id="contact-form" className="grid gap-6 lg:grid-cols-2">
          <div className={`${card} space-y-4`}>
            {[[Mail, EMAIL], [Phone, PHONE]].map(([Icon, v]) => (
              <div key={v} className="flex items-center gap-3 rounded-2xl border border-white/10 p-4">
                <Icon className="shrink-0 text-sky-400" />
                <span className="flex-1 break-all font-semibold">{v}</span>
                <button aria-label={t("Copier", "Copy")} onClick={() => copy(v)} className={chip}>{copied === v ? <Check size={16} /> : <Copy size={16} />}</button>
              </div>
            ))}
            {[[Linkedin, "LinkedIn", LINKEDIN], [Github, "GitHub", GITHUB]].map(([Icon, name, url]) => (
              <a key={name} href={url} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-2xl border border-white/10 p-4 hover:border-sky-400"><Icon className="text-sky-400" />{name}</a>
            ))}
            <p className="flex items-center gap-3 p-4"><MapPin className="text-sky-400" />{t("Bizerte, Tunisie", "Bizerte, Tunisia")}</p>
          </div>
          <form onSubmit={send} className={`${glow} c-form space-y-4`}>
            {field("name", t("Nom", "Name"))}
            {field("email", "Email", "email")}
            {field("subject", t("Sujet", "Subject"))}
            {field("message", "Message", "area")}
            <button type="submit" className={`${btn} bg-white text-slate-900`}>{t("Envoyer par email", "Send by email")}</button>
          </form>
        </div>
      </Section>

      <footer className="relative border-t border-white/10 py-8 text-center text-slate-400">© 2026 Aya Lamouchi</footer>
      {top && <button aria-label={t("Haut de page", "Back to top")} onClick={() => window.scrollTo(0, 0)} className="fixed bottom-6 right-6 z-40 rounded-full border border-sky-400 bg-[#131d35] p-4 text-white"><ArrowUp /></button>}
    </div>
  );
}