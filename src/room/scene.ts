// The 3D bedroom on the Room tab, built from simple shapes so there are no model files to load.
// The room is a cut-away diorama: floor, back wall (z = -3) and left wall (x = -3), viewed from the open front-right corner.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export type RoomItem = 'resume' | 'linkedin' | 'github' | 'projects' | 'skills' | 'hobbies';

export type RoomOptions = {
    onPick: (item: RoomItem) => void;
    onHover: (item: RoomItem | null, x: number, y: number) => void;
    reducedMotion: boolean;
};

const DISPLAY_FONT = "'Schibsted Grotesk', 'Helvetica Neue', Arial, sans-serif";
const MONO_FONT = "'IBM Plex Mono', ui-monospace, Menlo, monospace";

const COLORS = {
    wall: '#3a3470',
    wallSide: '#2f2a5e',
    trim: '#5a5290',
    wood: '#4a2c45',
    woodDark: '#2a1a2c',
    maple: '#d9b77e',
    plum: '#5a2d91',
    violet: '#7b4fd6',
    navy: '#1f2f6e',
    sheet: '#f6f3ec',
    black: '#1d1f1e',
    metal: '#9aa3a0',
};

const mat = (color: string, roughness = 0.8, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });

function box(w: number, h: number, d: number, material: THREE.Material, x: number, y: number, z: number) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
}

function canvasTexture(width: number, height: number, draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    draw(canvas.getContext('2d')!, width, height);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    return texture;
}

// Grey placeholder lines that read as body text on a sheet of paper.
function textLines(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, count: number, gap: number) {
    ctx.fillStyle = '#c9c4ba';
    for (let i = 0; i < count; i++) {
        const w = width * (i % 4 === 3 ? 0.55 : 0.8 + ((i * 37) % 20) / 100);
        ctx.fillRect(x, y + i * gap, Math.min(w, width), gap * 0.32);
    }
}

// ---------- Room shell ----------

function buildShell(scene: THREE.Scene) {
    const floorTexture = canvasTexture(512, 512, (ctx, w, h) => {
        ctx.fillStyle = '#4a3648';
        ctx.fillRect(0, 0, w, h);
        const plank = h / 8;
        for (let i = 0; i < 8; i++) {
            ctx.fillStyle = i % 2 ? '#48344a' : '#563f55';
            ctx.fillRect(0, i * plank, w, plank - 3);
            ctx.fillStyle = '#21161f';
            ctx.fillRect(((i * 197) % w), i * plank, 3, plank);
        }
    });
    floorTexture.wrapS = floorTexture.wrapT = THREE.RepeatWrapping;
    floorTexture.repeat.set(2, 2);
    const floor = box(6.15, 0.2, 6.15, new THREE.MeshStandardMaterial({ map: floorTexture, roughness: 0.7 }), -0.075, -0.1, -0.075);
    floor.castShadow = false;
    scene.add(floor);

    const back = mat(COLORS.wall, 0.95);
    const side = mat(COLORS.wallSide, 0.95);
    const H = 3.4;
    scene.add(box(6.15, H, 0.15, back, -0.075, H / 2, -3.075));

    // Left wall, built around a window opening (z -0.75..0.55, y 1.3..2.5).
    const wx = -3.075;
    scene.add(box(0.15, H, 2.25, side, wx, H / 2, -1.875));
    scene.add(box(0.15, H, 2.45, side, wx, H / 2, 1.775));
    scene.add(box(0.15, 1.3, 1.3, side, wx, 0.65, -0.1));
    scene.add(box(0.15, H - 2.5, 1.3, side, wx, (H + 2.5) / 2, -0.1));

    // Window frame, sill and glass.
    const trim = mat(COLORS.trim, 0.6);
    scene.add(box(0.2, 0.06, 1.42, trim, -2.98, 2.5, -0.1));
    scene.add(box(0.28, 0.06, 1.5, trim, -2.94, 1.28, -0.1));
    scene.add(box(0.2, 1.2, 0.06, trim, -2.98, 1.9, -0.78));
    scene.add(box(0.2, 1.2, 0.06, trim, -2.98, 1.9, 0.58));
    scene.add(box(0.12, 1.2, 0.04, trim, -3.0, 1.9, -0.1));
    scene.add(box(0.12, 0.04, 1.3, trim, -3.0, 1.9, -0.1));
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.2), new THREE.MeshBasicMaterial({ color: '#2b3f9a', transparent: true, opacity: 0.85 }));
    glass.position.set(-3.05, 1.9, -0.1);
    glass.rotation.y = Math.PI / 2;
    scene.add(glass);

    // Baseboards.
    scene.add(box(6.0, 0.12, 0.03, trim, 0, 0.06, -2.985));
    scene.add(box(0.03, 0.12, 6.0, trim, -2.985, 0.06, 0));

    // Rug.
    const rug = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.02, 48), mat(COLORS.navy, 1));
    rug.scale.z = 0.7;
    rug.position.set(0.2, 0.01, 0.4);
    rug.receiveShadow = true;
    scene.add(rug);
    const rugInner = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.022, 48), mat('#5b3aa6', 1));
    rugInner.scale.z = 0.7;
    rugInner.position.set(0.2, 0.012, 0.4);
    rugInner.receiveShadow = true;
    scene.add(rugInner);
}

// ---------- Furniture ----------

function buildBed(scene: THREE.Scene) {
    const wood = mat(COLORS.wood, 0.7);
    scene.add(box(1.5, 0.95, 0.08, wood, -2.2, 0.475, -2.95));
    scene.add(box(1.5, 0.3, 2.15, wood, -2.2, 0.15, -1.85));
    scene.add(box(1.4, 0.22, 2.05, mat('#cfc3ee', 0.9), -2.2, 0.41, -1.85));
    const blanket = new THREE.Mesh(new RoundedBoxGeometry(1.46, 0.08, 1.45, 3, 0.03), mat(COLORS.plum, 0.95));
    blanket.position.set(-2.2, 0.55, -1.5);
    blanket.castShadow = blanket.receiveShadow = true;
    scene.add(blanket);
    for (const x of [-2.52, -1.88]) {
        const pillow = new THREE.Mesh(new RoundedBoxGeometry(0.55, 0.14, 0.34, 4, 0.06), mat('#b7a3ea', 0.9));
        pillow.position.set(x, 0.6, -2.62);
        pillow.castShadow = true;
        scene.add(pillow);
    }
}

function buildDesk(scene: THREE.Scene) {
    const wood = mat('#3b3358', 0.6);
    scene.add(box(1.8, 0.06, 0.78, wood, 1.5, 0.78, -2.58));
    const leg = mat(COLORS.black, 0.5, 0.3);
    for (const [x, z] of [[0.66, -2.9], [2.34, -2.9], [0.66, -2.25], [2.34, -2.25]]) scene.add(box(0.05, 0.75, 0.05, leg, x, 0.375, z));

    // Keyboard and mouse.
    scene.add(box(0.56, 0.025, 0.17, mat('#2b2e2d', 0.5), 1.6, 0.825, -2.32));
    const mouse = new THREE.Mesh(new RoundedBoxGeometry(0.07, 0.03, 0.11, 2, 0.015), mat('#2b2e2d', 0.5));
    mouse.position.set(2.02, 0.825, -2.3);
    scene.add(mouse);

    // Desk lamp with a warm light.
    const lampMat = mat(COLORS.violet, 0.5, 0.2);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.03, 24), lampMat);
    base.position.set(2.2, 0.825, -2.8);
    scene.add(base);
    const arm = box(0.025, 0.55, 0.025, lampMat, 2.2, 1.09, -2.8);
    scene.add(arm);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.16, 24, 1, true), lampMat);
    shade.material.side = THREE.DoubleSide;
    shade.position.set(2.16, 1.36, -2.72);
    shade.rotation.x = 0.5;
    shade.rotation.z = 0.3;
    scene.add(shade);
    const bulb = new THREE.PointLight(WARM, 2.6, 3.5, 1.6);
    bulb.position.set(2.12, 1.28, -2.66);
    scene.add(bulb);

    // Mug.
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.1, 20), mat('#f2efe8', 0.4));
    mug.position.set(0.82, 0.86, -2.25);
    mug.castShadow = true;
    scene.add(mug);

    // Chair.
    const seatMat = mat('#24204a', 0.8);
    scene.add(box(0.55, 0.07, 0.52, seatMat, 1.55, 0.52, -1.85));
    scene.add(box(0.55, 0.6, 0.07, seatMat, 1.55, 0.9, -1.58));
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.42, 12), mat(COLORS.metal, 0.4, 0.6));
    pole.position.set(1.55, 0.27, -1.85);
    scene.add(pole);
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.04, 5), mat(COLORS.black, 0.5));
    foot.position.set(1.55, 0.04, -1.85);
    scene.add(foot);
}

function buildPlant(scene: THREE.Scene) {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.36, 24), mat('#3d5aa8', 0.8));
    pot.position.set(-0.45, 0.18, -2.62);
    pot.castShadow = true;
    scene.add(pot);
    const leafMat = mat('#3f7d4f', 0.9);
    const leaves: [number, number, number, number][] = [[0, 0.62, 0, 0.26], [0.12, 0.8, 0.05, 0.2], [-0.1, 0.78, -0.06, 0.22], [0.02, 0.98, -0.02, 0.17]];
    for (const [x, y, z, r] of leaves) {
        const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), leafMat);
        leaf.position.set(-0.45 + x, y, -2.62 + z);
        leaf.castShadow = true;
        scene.add(leaf);
    }
}

// ---------- Mood lighting ----------

const WARM = '#ffa95e';

// A glowing material for bulbs, flames and lit shades.
const glow = (color: string, intensity = 2) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity, roughness: 1 });

function warmLight(intensity: number, distance: number, x: number, y: number, z: number) {
    const light = new THREE.PointLight(WARM, intensity, distance, 1.6);
    light.position.set(x, y, z);
    return light;
}

// Nightstand with a lava lamp. Returns the wax blobs so they can drift up and down.
function buildNightstand(scene: THREE.Scene) {
    scene.add(box(0.42, 0.46, 0.38, mat(COLORS.wood, 0.7), -1.17, 0.23, -2.74));
    const x = -1.17, z = -2.76;
    const chrome = mat('#8d86b8', 0.25, 0.9);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 0.14, 24), chrome);
    base.position.set(x, 0.53, z);
    const glass = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.075, 0.32, 24),
        new THREE.MeshStandardMaterial({ color: '#7a2cff', emissive: '#5a1fd0', emissiveIntensity: 1.2, transparent: true, opacity: 0.85, roughness: 0.2 }),
    );
    glass.position.set(x, 0.76, z);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.048, 0.07, 24), chrome);
    cap.position.set(x, 0.955, z);
    scene.add(base, glass, cap);
    const wax = glow('#ff5e8a', 2.6);
    const blobs = [0.034, 0.026, 0.03, 0.022].map((r, i) => {
        const blob = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), wax);
        blob.position.set(x + (i % 2 ? 0.012 : -0.01), 0.66 + i * 0.06, z);
        blob.userData.phase = i * 1.7;
        scene.add(blob);
        return blob;
    });
    const light = new THREE.PointLight('#c65bff', 2, 3.2, 1.6);
    light.position.set(x, 0.8, z + 0.2);
    scene.add(light);
    return blobs;
}

function buildFloorLamp(scene: THREE.Scene) {
    const dark = mat(COLORS.black, 0.5, 0.3);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.04, 24), dark);
    base.position.set(-2.62, 0.02, 0.72);
    scene.add(base, box(0.03, 1.5, 0.03, dark, -2.62, 0.77, 0.72));
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.25, 0.32, 24, 1, true), glow('#ffd6a8', 0.8));
    shade.material.side = THREE.DoubleSide;
    shade.position.set(-2.62, 1.62, 0.72);
    scene.add(shade, warmLight(2.4, 4.5, -2.5, 1.55, 0.9));
}

function buildCandles(scene: THREE.Scene) {
    const wax = mat('#f4ead8', 0.8);
    const flame = glow('#ffb347', 3);
    for (const [z, h] of [[-0.55, 0.12], [-0.42, 0.08], [0.32, 0.1]]) {
        const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, h, 16), wax);
        candle.position.set(-2.92, 1.31 + h / 2, z);
        const tip = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), flame);
        tip.scale.y = 1.8;
        tip.position.set(-2.92, 1.31 + h + 0.025, z);
        scene.add(candle, tip);
    }
    scene.add(warmLight(0.8, 2, -2.75, 1.5, -0.2));
}

// String lights draped along the tops of both walls. Returns the bulb materials so they can twinkle.
function buildFairyLights(scene: THREE.Scene) {
    const materials = [glow('#ffb35c', 2.5), glow('#ffd27a', 2.5)];
    const bulb = new THREE.SphereGeometry(0.028, 8, 8);
    const wire = new THREE.LineBasicMaterial({ color: '#3a2a1e' });
    const strand = (from: THREE.Vector3, to: THREE.Vector3, swags: number, count: number) => {
        const points: THREE.Vector3[] = [];
        for (let i = 0; i <= count; i++) {
            const t = i / count;
            const p = from.clone().lerp(to, t);
            p.y -= Math.abs(Math.sin(t * Math.PI * swags)) * 0.22;
            points.push(p);
            if (i % 2 === 1) {
                const light = new THREE.Mesh(bulb, materials[(i >> 1) % 2]);
                light.position.copy(p).add(new THREE.Vector3(0, -0.035, 0));
                scene.add(light);
            }
        }
        scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), wire));
    };
    strand(new THREE.Vector3(-2.9, 3.15, -2.92), new THREE.Vector3(2.95, 3.15, -2.92), 3, 60);
    strand(new THREE.Vector3(-2.92, 3.15, -2.9), new THREE.Vector3(-2.92, 3.15, 2.95), 3, 60);
    scene.add(warmLight(1.8, 4.5, -1.5, 2.8, -2.6), warmLight(1.8, 4.5, 1.5, 2.8, -2.6), warmLight(1.8, 4.5, -2.6, 2.8, 1.2));
    return materials;
}

// ---------- Clickable items ----------

function frame(width: number, height: number, texture: THREE.Texture) {
    const group = new THREE.Group();
    const border = 0.06;
    const wood = mat(COLORS.woodDark, 0.6);
    group.add(box(width + border * 2, height + border * 2, 0.05, wood, 0, 0, 0));
    const paper = new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshStandardMaterial({ map: texture, roughness: 0.9 }));
    paper.position.z = 0.027;
    group.add(paper);
    return group;
}

function buildResumeFrame() {
    const texture = canvasTexture(620, 840, (ctx, w, h) => {
        ctx.fillStyle = COLORS.sheet;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#13201c';
        ctx.font = `800 92px ${DISPLAY_FONT}`;
        ctx.textAlign = 'center';
        ctx.fillText('Resume', w / 2, 150);
        ctx.fillStyle = COLORS.plum;
        ctx.fillRect(w / 2 - 70, 185, 140, 8);
        ctx.fillStyle = '#586662';
        ctx.font = `500 34px ${DISPLAY_FONT}`;
        ctx.fillText('Joel Lozano', w / 2, 255);
        textLines(ctx, 70, 320, w - 140, 13, 38);
        ctx.fillStyle = COLORS.plum;
        ctx.font = `700 30px ${DISPLAY_FONT}`;
        ctx.fillText('Click to open  ↗', w / 2, h - 50);
    });
    const group = frame(0.62, 0.84, texture);
    group.position.set(-2.25, 1.9, -2.97);
    return group;
}

function buildLogoFrame(kind: 'linkedin' | 'github') {
    const texture = canvasTexture(512, 512, (ctx, w, h) => {
        ctx.fillStyle = COLORS.sheet;
        ctx.fillRect(0, 0, w, h);
        ctx.textAlign = 'center';
        if (kind === 'linkedin') {
            ctx.fillStyle = '#0a66c2';
            ctx.beginPath();
            ctx.roundRect(w / 2 - 110, 70, 220, 220, 34);
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.font = `800 170px ${DISPLAY_FONT}`;
            ctx.fillText('in', w / 2, 245);
        } else {
            ctx.fillStyle = '#1d1f1e';
            ctx.beginPath();
            ctx.arc(w / 2, 180, 112, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = COLORS.sheet;
            ctx.font = `700 120px ${MONO_FONT}`;
            ctx.fillText('</>', w / 2, 222);
        }
        ctx.fillStyle = '#13201c';
        ctx.font = `800 64px ${DISPLAY_FONT}`;
        ctx.fillText(kind === 'linkedin' ? 'LinkedIn' : 'GitHub', w / 2, 400);
        ctx.fillStyle = '#586662';
        ctx.font = `500 30px ${DISPLAY_FONT}`;
        ctx.fillText(kind === 'linkedin' ? '/in/joelalozano' : '@joel-lozano', w / 2, 455);
    });
    const group = frame(0.46, 0.46, texture);
    group.position.set(-1.15, kind === 'linkedin' ? 2.2 : 1.55, -2.97);
    return group;
}

function buildComputer() {
    const group = new THREE.Group();
    const dark = mat('#222625', 0.4, 0.3);
    const screenTexture = canvasTexture(1000, 600, (ctx, w, h) => {
        ctx.fillStyle = '#0f1412';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#1b2522';
        ctx.fillRect(0, 0, w, 54);
        for (const [i, c] of ['#e0705a', '#e8c25a', '#6ccab3'].entries()) {
            ctx.fillStyle = c;
            ctx.beginPath();
            ctx.arc(36 + i * 34, 27, 10, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.font = `500 34px ${MONO_FONT}`;
        ctx.fillStyle = '#6ccab3';
        ctx.fillText('~/joel $ ls projects/', 50, 140);
        ctx.fillStyle = '#cfd8d3';
        ctx.fillText('message-board   article-generator', 50, 195);
        ctx.fillText('jamtrackd       ...', 50, 245);
        ctx.font = `800 96px ${DISPLAY_FONT}`;
        ctx.fillStyle = '#ffffff';
        ctx.fillText('Projects', 50, 420);
        ctx.font = `700 40px ${DISPLAY_FONT}`;
        ctx.fillStyle = '#dbe85e';
        ctx.fillText('Click to open  →', 54, 500);
    });
    group.add(box(1.04, 0.62, 0.04, dark, 0, 0, 0));
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 0.56), new THREE.MeshBasicMaterial({ map: screenTexture, toneMapped: false }));
    screen.position.z = 0.021;
    group.add(screen);
    group.add(box(0.06, 0.32, 0.04, dark, 0, -0.42, -0.04));
    group.add(box(0.3, 0.02, 0.18, dark, 0, -0.57, 0));
    group.position.set(1.6, 1.38, -2.8);
    // A faint glow from the screen onto the desk.
    const glow = new THREE.PointLight('#9fe3d0', 0.6, 1.6, 2);
    glow.position.set(0, 0, 0.3);
    group.add(glow);
    return group;
}

function buildToolbox() {
    const group = new THREE.Group();
    const red = mat('#c8432b', 0.45, 0.35);
    const metal = mat(COLORS.metal, 0.3, 0.8);
    group.add(box(0.64, 0.3, 0.34, red, 0, 0.15, 0));
    group.add(box(0.66, 0.08, 0.36, red, 0, 0.34, 0));
    // Handle: two posts and a grip.
    group.add(box(0.03, 0.08, 0.03, metal, -0.16, 0.42, 0));
    group.add(box(0.03, 0.08, 0.03, metal, 0.16, 0.42, 0));
    group.add(box(0.36, 0.035, 0.05, mat(COLORS.black, 0.6), 0, 0.47, 0));
    // Latches.
    for (const x of [-0.24, 0.24]) group.add(box(0.06, 0.07, 0.015, metal, x, 0.29, 0.177));
    // Label plate on the front.
    const label = canvasTexture(400, 140, (ctx, w, h) => {
        ctx.fillStyle = COLORS.sheet;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#13201c';
        ctx.font = `800 78px ${DISPLAY_FONT}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('SKILLS', w / 2, h / 2 + 4);
    });
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.105), new THREE.MeshStandardMaterial({ map: label, roughness: 0.8 }));
    plate.position.set(0, 0.14, 0.171);
    group.add(plate);
    // A wrench resting on the lid.
    const wrench = new THREE.Group();
    wrench.add(box(0.26, 0.012, 0.035, metal, 0, 0, 0));
    const jaw = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.012, 8, 16, Math.PI * 1.4), metal);
    jaw.rotation.x = Math.PI / 2;
    jaw.position.x = 0.15;
    wrench.add(jaw);
    wrench.position.set(-0.05, 0.39, 0.1);
    wrench.rotation.y = 0.3;
    group.add(wrench);
    // Front faces the open corner of the room, toward the camera.
    group.position.set(2.35, 0, -1.15);
    group.rotation.y = Math.PI / 4 - 0.25;
    return group;
}

function bassBodyShape() {
    const s = new THREE.Shape();
    s.moveTo(0, -0.24);
    s.bezierCurveTo(0.17, -0.24, 0.22, -0.12, 0.16, -0.02);
    s.bezierCurveTo(0.12, 0.04, 0.13, 0.1, 0.17, 0.17);
    s.bezierCurveTo(0.19, 0.22, 0.14, 0.26, 0.1, 0.22);
    s.bezierCurveTo(0.07, 0.19, 0.05, 0.16, 0.035, 0.15);
    s.lineTo(-0.035, 0.15);
    s.bezierCurveTo(-0.06, 0.17, -0.09, 0.19, -0.11, 0.18);
    s.bezierCurveTo(-0.15, 0.16, -0.14, 0.1, -0.12, 0.06);
    s.bezierCurveTo(-0.1, 0.02, -0.22, -0.08, -0.17, -0.17);
    s.bezierCurveTo(-0.13, -0.23, -0.06, -0.24, 0, -0.24);
    return s;
}

function buildBass() {
    const bass = new THREE.Group();
    const bodyGeo = new THREE.ExtrudeGeometry(bassBodyShape(), { depth: 0.05, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 3, curveSegments: 24 });
    const body = new THREE.Mesh(bodyGeo, mat('#9c2f22', 0.35, 0.1));
    body.position.z = -0.025;
    body.castShadow = true;
    bass.add(body);
    const black = mat(COLORS.black, 0.5);
    bass.add(box(0.1, 0.035, 0.012, black, 0, 0.0, 0.036));
    bass.add(box(0.1, 0.035, 0.012, black, 0, -0.08, 0.036));
    bass.add(box(0.12, 0.03, 0.015, mat(COLORS.metal, 0.3, 0.8), 0, -0.17, 0.036));
    const maple = mat(COLORS.maple, 0.5);
    bass.add(box(0.05, 0.78, 0.03, maple, 0, 0.53, 0.02));
    bass.add(box(0.045, 0.74, 0.004, mat('#4a2c1a', 0.6), 0, 0.53, 0.037));
    bass.add(box(0.09, 0.17, 0.025, maple, 0.01, 1.0, 0.015));
    const metal = mat(COLORS.metal, 0.3, 0.8);
    for (let i = 0; i < 4; i++) {
        const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.04, 8), metal);
        peg.rotation.x = Math.PI / 2;
        peg.position.set(-0.025 + (i % 2) * 0.07, 0.94 + Math.floor(i / 2) * 0.09, 0.04);
        bass.add(peg);
        bass.add(box(0.002, 1.08, 0.002, metal, -0.015 + i * 0.01, 0.38, 0.042));
    }
    // Inner group faces the room (+x); outer group leans the neck back against the left wall.
    bass.rotation.y = Math.PI / 2;
    bass.position.y = 0.24;
    const lean = new THREE.Group();
    lean.add(bass);
    lean.scale.setScalar(1.3);
    lean.rotation.z = 0.2;
    lean.position.set(-2.62, 0, 1.25);

    // A small practice amp beside it.
    const amp = new THREE.Group();
    amp.add(box(0.42, 0.42, 0.3, mat('#2b2e2d', 0.7), 0, 0.21, 0));
    const grille = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.26), mat('#4b4f4d', 1));
    grille.position.set(0, 0.18, 0.151);
    amp.add(grille);
    amp.add(box(0.36, 0.05, 0.02, mat('#c9c4ba', 0.5), 0, 0.37, 0.15));
    amp.rotation.y = Math.PI / 2 - 0.4;
    amp.position.set(-2.55, 0, 2.05);

    const group = new THREE.Group();
    group.add(lean, amp);
    return group;
}

// A cylinder running from point a to point b, for bike frame tubes.
function tube(a: THREE.Vector3, b: THREE.Vector3, radius: number, material: THREE.Material) {
    const dir = b.clone().sub(a);
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, dir.length(), 10), material);
    mesh.position.copy(a).add(b).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    mesh.castShadow = true;
    return mesh;
}

// Mountain bike on its kickstand on the right side of the room, turned side-on to the starting camera.
function buildBike() {
    const bike = new THREE.Group();
    const frame = mat('#3b6cff', 0.35, 0.3);
    const dark = mat(COLORS.black, 0.7);
    const v = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);
    const rear = v(-0.52, 0), front = v(0.55, 0), crank = v(-0.05, -0.05);
    const seat = v(-0.2, 0.5), headTop = v(0.38, 0.53), headBottom = v(0.43, 0.33);
    for (const axle of [rear, front]) {
        const tire = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.045, 10, 40), dark);
        tire.position.copy(axle);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.012, 6, 32), mat(COLORS.metal, 0.3, 0.8));
        rim.position.copy(axle);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.08, 12), dark);
        hub.rotation.x = Math.PI / 2;
        hub.position.copy(axle);
        bike.add(tire, rim, hub);
    }
    bike.add(
        tube(crank, seat, 0.022, frame),
        tube(seat, headTop, 0.022, frame),
        tube(crank, headBottom, 0.026, frame),
        tube(crank, rear, 0.016, frame),
        tube(seat, rear, 0.014, frame),
        tube(headTop, headBottom, 0.025, frame),
        tube(headBottom, front, 0.018, dark),
        tube(headTop, v(0.34, 0.66), 0.016, dark),
        tube(v(0.34, 0.66, -0.26), v(0.34, 0.66, 0.26), 0.014, dark),
        tube(seat, v(-0.23, 0.6), 0.012, dark),
    );
    const saddle = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.04, 0.09, 2, 0.02), dark);
    saddle.position.set(-0.24, 0.63, 0);
    const chainring = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.01, 20), mat(COLORS.metal, 0.3, 0.8));
    chainring.rotation.x = Math.PI / 2;
    chainring.position.set(-0.05, -0.05, 0.04);
    bike.add(saddle, chainring);
    // Kickstand down to the floor on the side the bike leans toward.
    bike.add(tube(v(-0.12, -0.05, 0.03), v(-0.3, -0.355, 0.12), 0.012, dark));
    // Wheels sit on the floor (axle height = tire radius); a slight lean rests it on the stand.
    bike.position.set(2.15, 0.355, 0.75);
    bike.rotation.set(0, Math.PI / 4, 0);
    bike.rotateX(0.1);
    return bike;
}

// Soccer ball: black patches centered on the 12 vertices of an icosahedron, painted into the sphere's texture.
function buildSoccerBall() {
    const patches = new THREE.IcosahedronGeometry(1, 0);
    const pos = patches.attributes.position;
    const centers: THREE.Vector3[] = [];
    for (let i = 0; i < pos.count; i++) {
        const c = new THREE.Vector3().fromBufferAttribute(pos, i).normalize();
        if (!centers.some((d) => d.distanceTo(c) < 1e-3)) centers.push(c);
    }
    patches.dispose();
    const texture = canvasTexture(512, 256, (ctx, w, h) => {
        const image = ctx.createImageData(w, h);
        const dir = new THREE.Vector3();
        for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
                const phi = (x / w) * Math.PI * 2;
                const theta = (y / h) * Math.PI;
                dir.set(-Math.cos(phi) * Math.sin(theta), Math.cos(theta), Math.sin(phi) * Math.sin(theta));
                const nearest = Math.max(...centers.map((c) => c.dot(dir)));
                const shade = nearest > 0.94 ? 30 : nearest > 0.93 ? 120 : 245;
                const i = (y * w + x) * 4;
                image.data[i] = image.data[i + 1] = image.data[i + 2] = shade;
                image.data[i + 3] = 255;
            }
        }
        ctx.putImageData(image, 0, 0);
    });
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.15, 32, 24), new THREE.MeshStandardMaterial({ map: texture, roughness: 0.5 }));
    ball.position.set(-1.25, 0.15, 1.75);
    ball.rotation.set(0.4, 0.8, 0);
    ball.castShadow = true;
    return ball;
}

// Everything that opens the hobbies panel.
function buildHobbies() {
    const group = new THREE.Group();
    group.add(buildBass(), buildBike(), buildSoccerBall());
    return group;
}

// ---------- Scene ----------

export function createRoom(container: HTMLElement, { onPick, onHover, reducedMotion }: RoomOptions) {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    const target = new THREE.Vector3(0, 1.1, -0.6);
    // Look in from the open front-right corner; resize() sets the distance.
    camera.position.copy(target).add(new THREE.Vector3(1, 0.62, 1));

    // Warm, low ambient light plus a soft key from almost straight above: furniture still gets
    // small contact shadows, but the walls don't throw a big shadow across the floor.
    scene.add(new THREE.HemisphereLight('#a596ff', '#2a2050', 1.7));
    const key = new THREE.DirectionalLight('#b3a6ff', 1.1);
    key.position.set(1.5, 10, 2.5);
    key.target.position.set(0, 0, -0.5);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = key.shadow.camera.bottom = -4;
    key.shadow.camera.right = key.shadow.camera.top = 4;
    key.shadow.bias = -0.0005;
    key.shadow.radius = 6;
    scene.add(key, key.target);

    buildShell(scene);
    buildBed(scene);
    buildDesk(scene);
    buildPlant(scene);
    const lavaBlobs = buildNightstand(scene);
    buildFloorLamp(scene);
    buildCandles(scene);
    const fairyLights = buildFairyLights(scene);

    // Each clickable item gets its own materials so hover highlighting doesn't leak to shared ones.
    const items: [RoomItem, THREE.Object3D][] = [
        ['resume', buildResumeFrame()],
        ['linkedin', buildLogoFrame('linkedin')],
        ['github', buildLogoFrame('github')],
        ['projects', buildComputer()],
        ['skills', buildToolbox()],
        ['hobbies', buildHobbies()],
    ];
    const pickable: THREE.Object3D[] = [];
    for (const [item, object] of items) {
        object.traverse((child) => {
            child.userData.item = item;
            if (child instanceof THREE.Mesh) {
                child.material = (child.material as THREE.Material).clone();
                child.castShadow = true;
            }
        });
        scene.add(object);
        pickable.push(object);
    }

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(target);
    controls.enableDamping = !reducedMotion;
    controls.enablePan = false;
    controls.minAzimuthAngle = 0.05;
    controls.maxAzimuthAngle = Math.PI / 2 - 0.1;
    controls.minPolarAngle = 0.55;
    controls.maxPolarAngle = 1.4;
    controls.rotateSpeed = 0.6;

    // Frame the room for the current aspect ratio: portrait screens need the camera further back.
    // The first real size also starts the intro: the camera begins a little off its resting spot and settles in.
    let resting: THREE.Vector3 | null = null;
    let intro = reducedMotion ? 1 : 0;
    const resize = () => {
        const { clientWidth: w, clientHeight: h } = container;
        if (!w || !h) return;
        renderer.setSize(w, h);
        camera.aspect = w / h;
        // Keep about 7.8 units of room in view across the width, so narrow screens see the whole room.
        const halfTan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
        const distance = Math.max(10.3, 3.9 / (halfTan * camera.aspect));
        controls.minDistance = distance * 0.6;
        controls.maxDistance = distance * 1.2;
        const offset = camera.position.clone().sub(target).setLength(distance);
        camera.position.copy(target).add(offset);
        camera.updateProjectionMatrix();
        if (!resting && intro < 1) {
            resting = camera.position.clone();
            camera.position.sub(target).applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.35).multiplyScalar(1.12).add(target);
        }
    };
    const observer = new ResizeObserver(resize);
    observer.observe(container);
    resize();

    // Hover and click via raycasting. A press that drags more than a few pixels is a camera move, not a click.
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let hovered: RoomItem | null = null;
    let down: { x: number; y: number } | null = null;

    const itemAt = (event: PointerEvent): RoomItem | null => {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
        raycaster.setFromCamera(pointer, camera);
        // Only solid meshes count: the string-light wires are Lines, which raycast with a wide
        // tolerance and would otherwise swallow clicks on the frames below them.
        const hit = raycaster.intersectObjects(scene.children, true).find((h) => h.object instanceof THREE.Mesh);
        return (hit?.object.userData.item as RoomItem | undefined) ?? null;
    };

    const setHighlight = (item: RoomItem | null) => {
        for (const object of pickable) {
            const on = object.userData.item === item;
            object.traverse((child) => {
                if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) child.material.emissive.setHex(on ? 0x3a3424 : 0x000000);
            });
        }
    };

    const onMove = (event: PointerEvent) => {
        if (event.pointerType !== 'mouse') return;
        const item = itemAt(event);
        if (item !== hovered) {
            hovered = item;
            setHighlight(item);
            renderer.domElement.style.cursor = item ? 'pointer' : 'grab';
        }
        const rect = container.getBoundingClientRect();
        onHover(item, event.clientX - rect.left, event.clientY - rect.top);
    };
    const onLeave = () => {
        hovered = null;
        setHighlight(null);
        onHover(null, 0, 0);
    };
    const onDown = (event: PointerEvent) => {
        down = { x: event.clientX, y: event.clientY };
    };
    const onUp = (event: PointerEvent) => {
        if (!down || Math.hypot(event.clientX - down.x, event.clientY - down.y) > 6) return;
        down = null;
        const item = itemAt(event);
        if (item) onPick(item);
    };
    const canvas = renderer.domElement;
    canvas.style.cursor = 'grab';
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerleave', onLeave);
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointerup', onUp);

    let frameId = 0;
    const render = () => {
        frameId = requestAnimationFrame(render);
        if (intro < 1 && resting) {
            intro = Math.min(1, intro + 0.012);
            camera.position.lerp(resting, 0.06);
        }
        if (!reducedMotion) {
            const t = performance.now() / 1000;
            fairyLights.forEach((m, i) => (m.emissiveIntensity = 2.2 + Math.sin(t * 1.6 + i * Math.PI) * 0.5));
            for (const blob of lavaBlobs) {
                const p = blob.userData.phase as number;
                blob.position.y = 0.76 + Math.sin(t * 0.45 + p) * 0.1;
                blob.scale.y = 1 + Math.sin(t * 0.9 + p) * 0.25;
            }
        }
        controls.update();
        renderer.render(scene, camera);
    };
    render();

    return () => {
        cancelAnimationFrame(frameId);
        observer.disconnect();
        controls.dispose();
        canvas.removeEventListener('pointermove', onMove);
        canvas.removeEventListener('pointerleave', onLeave);
        canvas.removeEventListener('pointerdown', onDown);
        canvas.removeEventListener('pointerup', onUp);
        scene.traverse((child) => {
            if (!(child instanceof THREE.Mesh || child instanceof THREE.Line)) return;
            child.geometry.dispose();
            const material = child.material as THREE.MeshStandardMaterial;
            material.map?.dispose();
            material.dispose();
        });
        renderer.dispose();
        canvas.remove();
    };
}
