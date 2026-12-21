// DOCK KIT: layered period costume kit for "The Metal Box Everyone Laughed At" (@mwone_ithenth)
// Plugged into draw.ts just like seakit.ts. Flat paint, crisp #160C0E ink, stitched cloth detail.
import type { CharSpec } from './draw';

const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return '#' + [f((n >> 16) & 255), f((n >> 8) & 255), f(n & 255)].map((v) => v.toString(16).padStart(2, '0')).join('');
};

export const isDock = (s: CharSpec) =>
  s.outfit === 'dockhost' || s.outfit === 'trucker' || s.outfit === 'dockboss' || s.outfit === 'stevedore';

export function dockBody(g: CanvasRenderingContext2D, s: CharSpec, L: string) {
  const dk = shade(s.coat, 0.7), lt = shade(s.coat, 1.18), ac = s.accent || '#D93A2B';
  g.lineCap = 'round'; g.lineJoin = 'round';

  if (s.outfit === 'dockhost') {
    // Mwon (@mwone_ithenth): dark slate overshirt over cream tee, rolled cuffs, brass snaps, red knit scarf tail
    // cream crewneck tee peeking at chest
    g.fillStyle = '#F2EDE2'; g.strokeStyle = L; g.lineWidth = 2.6;
    g.beginPath(); g.moveTo(110, 178); g.quadraticCurveTo(128, 172, 146, 178); g.lineTo(140, 290); g.lineTo(116, 290); g.closePath(); g.fill(); g.stroke();
    // open overshirt front panels
    g.fillStyle = s.coat;
    g.beginPath(); g.moveTo(112, 180); g.lineTo(116, 296); g.lineTo(66, 290); g.lineTo(68, 190); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(144, 180); g.lineTo(140, 296); g.lineTo(190, 290); g.lineTo(188, 190); g.closePath(); g.fill(); g.stroke();
    // stitched hem & pocket flaps
    g.strokeStyle = lt; g.lineWidth = 1.4; g.setLineDash([3, 3]);
    g.beginPath(); g.moveTo(72, 282); g.lineTo(112, 285); g.moveTo(144, 285); g.lineTo(184, 282); g.stroke();
    g.setLineDash([]);
    // chest pockets with brass snaps
    for (const px of [78, 152]) {
      g.fillStyle = dk; g.strokeStyle = L; g.lineWidth = 2.2;
      g.beginPath(); g.roundRect(px, 214, 26, 22, 3); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(px, 222); g.lineTo(px + 26, 222); g.stroke();
      g.fillStyle = '#D9B15F'; g.beginPath(); g.arc(px + 13, 219, 2.3, 0, 7); g.fill();
    }
    // panel snap buttons
    for (const yy of [205, 228, 250, 272]) {
      g.fillStyle = '#D9B15F'; g.strokeStyle = L; g.lineWidth = 1.2;
      g.beginPath(); g.arc(108, yy, 2.6, 0, 7); g.fill(); g.stroke();
    }
    // signature red knit scarf wrapped around collar + hanging tail
    g.fillStyle = ac; g.strokeStyle = L; g.lineWidth = 3.2;
    g.beginPath(); g.moveTo(82, 178); g.quadraticCurveTo(128, 198, 174, 178); g.quadraticCurveTo(180, 194, 166, 200);
    g.quadraticCurveTo(128, 216, 90, 200); g.quadraticCurveTo(76, 194, 82, 178); g.closePath(); g.fill(); g.stroke();
    // scarf knit stripes
    g.strokeStyle = shade(ac, 0.72); g.lineWidth = 2;
    for (let x = 96; x <= 160; x += 12) { g.beginPath(); g.moveTo(x, 184); g.lineTo(x + 2, 202); g.stroke(); }
    // hanging scarf end
    g.fillStyle = ac; g.strokeStyle = L; g.lineWidth = 3;
    g.beginPath(); g.moveTo(146, 196); g.lineTo(164, 196); g.lineTo(170, 258); g.lineTo(150, 260); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = '#F2EDE2'; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(150, 246); g.lineTo(169, 244); g.moveTo(150, 253); g.lineTo(169, 251); g.stroke();
    // belt
    g.fillStyle = '#2A1D18'; g.strokeStyle = L; g.lineWidth = 2.4;
    g.fillRect(68, 286, 120, 10); g.strokeRect(68, 286, 120, 10);
    g.fillStyle = '#C9A24B'; g.fillRect(120, 285, 16, 12); g.strokeRect(120, 285, 16, 12);
    return;
  }

  if (s.outfit === 'trucker') {
    // Malcom McLean: warm tan gabardine coat over white shirt, waistcoat & burgundy tie
    // white shirt V
    g.fillStyle = '#F6F2E8'; g.strokeStyle = L; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(108, 178); g.lineTo(128, 224); g.lineTo(148, 178); g.closePath(); g.fill(); g.stroke();
    // waistcoat
    g.fillStyle = '#4A3A2E';
    g.beginPath(); g.moveTo(106, 192); g.lineTo(128, 212); g.lineTo(150, 192); g.lineTo(148, 294); g.lineTo(108, 294); g.closePath(); g.fill(); g.stroke();
    // striped dark burgundy tie
    g.fillStyle = '#7A242D'; g.strokeStyle = L; g.lineWidth = 2;
    g.beginPath(); g.moveTo(123, 182); g.lineTo(133, 182); g.lineTo(136, 228); g.lineTo(128, 238); g.lineTo(120, 228); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(235,210,170,0.45)'; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(122, 198); g.lineTo(134, 206); g.moveTo(121, 214); g.lineTo(135, 222); g.stroke();
    // wide trench lapels
    g.fillStyle = lt; g.strokeStyle = L; g.lineWidth = 2.8;
    for (const k of [-1, 1]) {
      g.beginPath();
      g.moveTo(128 + k * 24, 178);
      g.lineTo(128 + k * 56, 194);
      g.lineTo(128 + k * 42, 212);
      g.lineTo(128 + k * 48, 220);
      g.lineTo(128 + k * 18, 250);
      g.lineTo(128 + k * 14, 194);
      g.closePath(); g.fill(); g.stroke();
    }
    // storm flap & double-breasted buttons
    g.fillStyle = dk; g.strokeStyle = L; g.lineWidth = 2;
    for (const yy of [232, 254, 276]) {
      for (const k of [-1, 1]) {
        g.beginPath(); g.arc(128 + k * 20, yy, 3.8, 0, 7); g.fill(); g.stroke();
      }
    }
    // belted waist
    g.fillStyle = dk; g.strokeStyle = L; g.lineWidth = 2.8;
    g.beginPath(); g.roundRect(62, 260, 132, 13, 3); g.fill(); g.stroke();
    g.fillStyle = '#3C2A1E'; g.fillRect(118, 258, 20, 17); g.strokeRect(118, 258, 20, 17);
    // crease lines
    g.strokeStyle = 'rgba(40,26,12,0.35)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(82, 228); g.quadraticCurveTo(76, 254, 80, 292); g.moveTo(174, 228); g.quadraticCurveTo(180, 254, 176, 292); g.stroke();
    return;
  }

  if (s.outfit === 'dockboss') {
    // Big Lou: heavy double-breasted navy peacoat, cream knit turtleneck, brass whistle on cord
    // turtleneck
    g.fillStyle = '#EAE0CC'; g.strokeStyle = L; g.lineWidth = 3;
    g.beginPath(); g.moveTo(104, 176); g.quadraticCurveTo(128, 168, 152, 176); g.lineTo(148, 200); g.quadraticCurveTo(128, 206, 108, 200); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(80,60,40,0.3)'; g.lineWidth = 1.4;
    for (let x = 110; x <= 146; x += 5) { g.beginPath(); g.moveTo(x, 176); g.lineTo(x, 198); g.stroke(); }
    // heavy peacoat collar
    g.fillStyle = dk; g.strokeStyle = L; g.lineWidth = 3;
    for (const k of [-1, 1]) {
      g.beginPath(); g.moveTo(128 + k * 20, 182); g.lineTo(128 + k * 54, 176); g.lineTo(128 + k * 50, 212); g.lineTo(128 + k * 14, 226); g.closePath(); g.fill(); g.stroke();
    }
    // brass double-breasted anchor buttons
    for (const yy of [224, 246, 268]) {
      for (const k of [-1, 1]) {
        g.fillStyle = '#D9A73A'; g.strokeStyle = L; g.lineWidth = 1.8;
        g.beginPath(); g.arc(128 + k * 22, yy, 5.2, 0, 7); g.fill(); g.stroke();
        g.fillStyle = '#FFF0B8'; g.beginPath(); g.arc(128 + k * 22 - 1.5, yy - 1.5, 1.8, 0, 7); g.fill();
      }
    }
    // leather belt
    g.fillStyle = '#2B1F18'; g.strokeStyle = L; g.lineWidth = 2.6;
    g.fillRect(60, 280, 136, 12); g.strokeRect(60, 280, 136, 12);
    g.fillStyle = '#D9A73A'; g.fillRect(118, 278, 20, 16); g.strokeRect(118, 278, 20, 16);
    // lanyard cord & brass whistle
    g.strokeStyle = '#E8D6A4'; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(108, 190); g.quadraticCurveTo(116, 240, 128, 248); g.quadraticCurveTo(140, 240, 148, 190); g.stroke();
    g.fillStyle = '#E8B838'; g.strokeStyle = L; g.lineWidth = 2;
    g.beginPath(); g.ellipse(128, 254, 7.5, 5, 0.15, 0, 7); g.fill(); g.stroke();
    g.fillRect(133, 249, 7, 4); g.strokeRect(133, 249, 7, 4);
    return;
  }

  // stevedore: flannel shirt, heavy suspenders, canvas work apron
  g.strokeStyle = dk; g.lineWidth = 2;
  for (let y = 192; y < 292; y += 16) { g.beginPath(); g.moveTo(64, y); g.lineTo(192, y); g.stroke(); }
  for (let x = 80; x < 190; x += 22) { g.beginPath(); g.moveTo(x, 180); g.lineTo(x, 294); g.stroke(); }
  // canvas apron
  g.fillStyle = '#C9BA98'; g.strokeStyle = L; g.lineWidth = 2.6;
  g.beginPath(); g.roundRect(88, 224, 80, 72, 4); g.fill(); g.stroke();
  // suspenders
  g.fillStyle = '#4A3828'; g.strokeStyle = L; g.lineWidth = 2.2;
  g.fillRect(92, 182, 10, 44); g.strokeRect(92, 182, 10, 44);
  g.fillRect(154, 182, 10, 44); g.strokeRect(154, 182, 10, 44);
  // brass clips
  g.fillStyle = '#D9A73A'; g.fillRect(91, 220, 12, 7); g.fillRect(153, 220, 12, 7);
}

export function dockHat(g: CanvasRenderingContext2D, s: CharSpec, hx: number, hy: number, L: string): boolean {
  if (!isDock(s)) return false;
  const hc = s.hatCol ?? s.accent ?? '#D93A2B';
  const dk = shade(hc, 0.72), lt = shade(hc, 1.2);
  g.lineCap = 'round'; g.lineJoin = 'round';

  if (s.hat === 'beanie') {
    // Mwon's red knit beanie with ribbed cuff & subtle fold highlight
    g.fillStyle = hc; g.strokeStyle = L; g.lineWidth = 6;
    g.beginPath();
    g.moveTo(hx - 78, hy - 54);
    g.bezierCurveTo(hx - 88, hy - 146, hx + 88, hy - 146, hx + 78, hy - 54);
    g.closePath(); g.fill(); g.stroke();
    // small knit pom tuft
    g.fillStyle = lt; g.beginPath(); g.arc(hx, hy - 134, 16, 0, 7); g.fill(); g.stroke();
    // vertical knit ribs on crown
    g.strokeStyle = dk; g.lineWidth = 2.6;
    for (const k of [-46, -24, 0, 24, 46]) {
      g.beginPath(); g.moveTo(hx + k * 0.45, hy - 120); g.quadraticCurveTo(hx + k * 1.05, hy - 94, hx + k * 1.2, hy - 66); g.stroke();
    }
    // rolled ribbed cuff
    g.fillStyle = dk; g.strokeStyle = L; g.lineWidth = 5.5;
    g.beginPath(); g.roundRect(hx - 84, hy - 74, 168, 30, 14); g.fill(); g.stroke();
    g.strokeStyle = shade(hc, 0.56); g.lineWidth = 2.4;
    for (let x = hx - 68; x <= hx + 68; x += 14) { g.beginPath(); g.moveTo(x, hy - 71); g.lineTo(x, hy - 47); g.stroke(); }
    g.fillStyle = 'rgba(255,245,235,0.28)';
    g.beginPath(); g.ellipse(hx - 32, hy - 102, 16, 10, -0.45, 0, 7); g.fill();
    return true;
  }

  if (s.hat === 'fedora') {
    // Malcom McLean's crisp grey-blue 1950s fedora
    // wide brim
    g.fillStyle = dk; g.strokeStyle = L; g.lineWidth = 5.5;
    g.beginPath(); g.ellipse(hx, hy - 58, 114, 24, -0.02, 0, 7); g.fill(); g.stroke();
    // crown
    g.fillStyle = hc; g.strokeStyle = L; g.lineWidth = 5.5;
    g.beginPath();
    g.moveTo(hx - 70, hy - 60);
    g.lineTo(hx - 58, hy - 122);
    g.quadraticCurveTo(hx - 24, hy - 134, hx, hy - 118); // classic pinch dent
    g.quadraticCurveTo(hx + 24, hy - 134, hx + 58, hy - 122);
    g.lineTo(hx + 70, hy - 60);
    g.closePath(); g.fill(); g.stroke();
    // dark grosgrain ribbon band
    g.fillStyle = '#1E2532'; g.strokeStyle = L; g.lineWidth = 3;
    g.beginPath(); g.rect(hx - 68, hy - 78, 136, 16); g.fill(); g.stroke();
    // front brim snap shadow
    g.fillStyle = lt; g.strokeStyle = L; g.lineWidth = 4;
    g.beginPath(); g.moveTo(hx - 96, hy - 56); g.quadraticCurveTo(hx, hy - 40, hx + 96, hy - 56);
    g.quadraticCurveTo(hx, hy - 66, hx - 96, hy - 56); g.closePath(); g.fill(); g.stroke();
    return true;
  }

  if (s.hat === 'bossCap') {
    // Big Lou's mustard-yellow harbor boss peaked cap with glossy black visor
    g.fillStyle = hc; g.strokeStyle = L; g.lineWidth = 5.5;
    g.beginPath();
    g.moveTo(hx - 76, hy - 60);
    g.lineTo(hx - 90, hy - 102);
    g.quadraticCurveTo(hx, hy - 134, hx + 90, hy - 102);
    g.lineTo(hx + 76, hy - 60);
    g.closePath(); g.fill(); g.stroke();
    // band + brass anchor badge
    g.fillStyle = '#1C2332'; g.strokeStyle = L; g.lineWidth = 3.5;
    g.beginPath(); g.rect(hx - 78, hy - 78, 156, 20); g.fill(); g.stroke();
    g.fillStyle = '#E8B838'; g.strokeStyle = L; g.lineWidth = 2;
    g.beginPath(); g.arc(hx, hy - 86, 10, 0, 7); g.fill(); g.stroke();
    // glossy visor
    g.fillStyle = '#12151E'; g.strokeStyle = L; g.lineWidth = 5;
    g.beginPath(); g.moveTo(hx - 78, hy - 58); g.quadraticCurveTo(hx, hy - 34, hx + 78, hy - 58);
    g.quadraticCurveTo(hx, hy - 66, hx - 78, hy - 58); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.22)';
    g.beginPath(); g.ellipse(hx - 24, hy - 52, 20, 4, -0.1, 0, 7); g.fill();
    return true;
  }

  if (s.hat === 'flatcap') {
    // 1937 dockworker newsboy flat cap
    g.fillStyle = hc; g.strokeStyle = L; g.lineWidth = 5.5;
    g.beginPath();
    g.moveTo(hx - 82, hy - 64);
    g.quadraticCurveTo(hx - 86, hy - 114, hx, hy - 118);
    g.quadraticCurveTo(hx + 86, hy - 114, hx + 82, hy - 64);
    g.quadraticCurveTo(hx, hy - 50, hx - 82, hy - 64);
    g.closePath(); g.fill(); g.stroke();
    g.fillStyle = dk; g.strokeStyle = L; g.lineWidth = 4;
    g.beginPath(); g.moveTo(hx - 72, hy - 62); g.quadraticCurveTo(hx, hy - 42, hx + 72, hy - 62);
    g.quadraticCurveTo(hx, hy - 68, hx - 72, hy - 62); g.closePath(); g.fill(); g.stroke();
    return true;
  }

  return false;
}
