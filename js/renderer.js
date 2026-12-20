// Crisp Outlined Boutique Coffee Shop Renderer (Slate-Teal / Ivory / Terracotta / Lime Palette)
// + Biomechanically Realistic Animated Flat-Vector Pedestrians

export class StreetRenderer {
  constructor(canvas, engine) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.engine = engine;
    this.animTime = 0;
    this.snowFlakes = Array.from({ length: 85 }, () => ({
      x: Math.random() * 840,
      y: Math.random() * 400,
      r: 1.5 + Math.random() * 2.4,
      speed: 26 + Math.random() * 34,
      drift: Math.random() * Math.PI * 2
    }));
    this.clouds = [
      { x: 92, y: 74, scale: 1.0, speed: 7 },
      { x: 325, y: 42, scale: 1.15, speed: 5.5 },
      { x: 660, y: 66, scale: 0.9, speed: 8.5 }
    ];
  }

  render(dt) {
    this.animTime += dt;
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const weather = this.engine.getTodayWeather();
    const dayProgress = Math.min(1, this.engine.dayTime / this.engine.dayDurationMin);

    ctx.clearRect(0, 0, w, h);

    // 1. Crisp bright sky backdrop matching the turquoise-sky / clean studio vibe
    const skyGrad = ctx.createLinearGradient(0, 0, 0, 260);
    if (dayProgress > 0.78 && weather.id !== 'snow') {
      skyGrad.addColorStop(0, '#5a80a8');
      skyGrad.addColorStop(0.55, '#c79a8c');
      skyGrad.addColorStop(1, '#fce0ba');
    } else if (weather.id === 'snow') {
      skyGrad.addColorStop(0, '#a8c8df');
      skyGrad.addColorStop(1, '#eaf5fc');
    } else if (weather.id === 'cold') {
      skyGrad.addColorStop(0, '#9bd5ee');
      skyGrad.addColorStop(1, '#e4f7fd');
    } else if (weather.id === 'hot') {
      skyGrad.addColorStop(0, '#f5a85b');
      skyGrad.addColorStop(1, '#fff3cc');
    } else {
      skyGrad.addColorStop(0, '#8fe6fa');
      skyGrad.addColorStop(1, '#e5faff');
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, 265);

    // Signature turquoise circle accent behind the café (subtle nod to the attached image!)
    if (weather.id !== 'hot') {
      ctx.fillStyle =
        weather.id === 'snow'
          ? 'rgba(175, 218, 240, 0.45)'
          : 'rgba(104, 224, 248, 0.42)';
      ctx.beginPath();
      ctx.arc(420, 212, 168, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sun / Warm glow
    if (weather.id === 'warm' || weather.id === 'hot' || weather.id === 'mild') {
      const sunX = 110 + dayProgress * 620;
      const sunY = 72 - Math.sin(dayProgress * Math.PI) * 32;
      const glowRadius = weather.id === 'hot' ? 76 : 44;
      const sunGrad = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, glowRadius);
      sunGrad.addColorStop(0, '#fffce6');
      sunGrad.addColorStop(0.45, weather.id === 'hot' ? 'rgba(255,152,48,0.82)' : 'rgba(255,232,125,0.62)');
      sunGrad.addColorStop(1, 'rgba(255,232,125,0)');
      ctx.fillStyle = sunGrad;
      ctx.beginPath();
      ctx.arc(sunX, sunY, glowRadius, 0, Math.PI * 2);
      ctx.fill();

      if (weather.temp >= 32) {
        ctx.save();
        ctx.translate(sunX, sunY);
        ctx.rotate(this.animTime * 0.22);
        ctx.strokeStyle = 'rgba(255, 224, 130, 0.78)';
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        for (let i = 0; i < 10; i++) {
          const ang = (i / 10) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * 28, Math.sin(ang) * 28);
          ctx.lineTo(Math.cos(ang) * 42, Math.sin(ang) * 42);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    // Crisp clouds
    this.drawClouds(ctx, dt, weather);

    // 2. Clean pastel neighborhood silhouettes & bold outlined lime bushes
    this.drawBackgroundBuildings(ctx, weather);
    this.drawOutlinedBushes(ctx, weather);

    // 3. Clean Sidewalk & Street (exact placement preserved)
    const walkGrad = ctx.createLinearGradient(0, 255, 0, 362);
    walkGrad.addColorStop(0, '#eef3f4');
    walkGrad.addColorStop(1, '#d7e0e2');
    ctx.fillStyle = walkGrad;
    ctx.fillRect(0, 255, w, 107);

    // Crisp baseline horizon line matching the photo's clean ground line
    ctx.strokeStyle = '#1f2428';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 257);
    ctx.lineTo(w, 257);
    ctx.stroke();

    // Subtle sidewalk paving seams
    ctx.strokeStyle = 'rgba(72, 96, 98, 0.14)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, 294);
    ctx.lineTo(w, 294);
    ctx.moveTo(0, 330);
    ctx.lineTo(w, 330);
    ctx.stroke();
    for (let x = -20; x < w + 40; x += 72) {
      ctx.beginPath();
      ctx.moveTo(x, 258);
      ctx.lineTo(x - 16, 362);
      ctx.stroke();
    }

    // Slate-teal curb matching the café trim
    ctx.fillStyle = '#5b7779';
    ctx.fillRect(0, 357, w, 8);
    ctx.strokeStyle = '#1f2428';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, 357);
    ctx.lineTo(w, 357);
    ctx.stroke();

    // Road
    ctx.fillStyle = '#425257';
    ctx.fillRect(0, 365, w, 35);
    ctx.strokeStyle = '#f6d27a';
    ctx.setLineDash([28, 24]);
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(0, 384);
    ctx.lineTo(w, 384);
    ctx.stroke();
    ctx.setLineDash([]);

    // 4. Outlined Lime Trees & Matching Slate-Teal Street Lamps (same positions!)
    this.drawBoutiqueTree(ctx, 88, 258, weather, 1.0);
    this.drawStreetLamp(ctx, 184, 258, dayProgress);
    this.drawStreetLamp(ctx, 666, 258, dayProgress);
    this.drawBoutiqueTree(ctx, 758, 258, weather, 0.94);

    // 5. The Exact Attached-Photo Style Boutique Coffee Shop (centered in place!)
    this.drawCafeStorefront(ctx, dayProgress, weather);

    // 6. Biomechanically Realistic Animated Pedestrians (sorted by Y for depth)
    const sortedPeds = [...this.engine.pedestrians].sort((a, b) => a.y - b.y);
    for (const p of sortedPeds) {
      this.drawRealisticPedestrian(ctx, p, dt, weather);
    }

    // 7. Thought bubbles (reaction bubbles OR craving bubbles)
    for (const p of sortedPeds) {
      if (p.bubbleText && p.bubbleTimer > 0) {
        this.drawThoughtBubble(ctx, p);
      } else if (p.cravingText && p.state !== 'leaving') {
        this.drawCravingBubble(ctx, p);
      }
    }

    // 8. Floating cash texts
    for (const ft of this.engine.floatingTexts) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, ft.life);
      ctx.font = '800 15.5px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }

    // 9. Weather effects: Snow when <= 4°C, heat indicators when >= 30°C
    if (weather.temp <= 4) {
      this.drawSnow(ctx, dt);
    } else if (weather.temp >= 30) {
      this.drawHeatIndicators(ctx, weather.temp);
    }
  }

  drawClouds(ctx, dt, weather) {
    ctx.fillStyle = weather.id === 'snow' ? 'rgba(248, 252, 255, 0.94)' : 'rgba(255, 255, 255, 0.92)';
    for (const c of this.clouds) {
      c.x += c.speed * dt;
      if (c.x > 920) c.x = -120;
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.scale(c.scale, c.scale);
      ctx.beginPath();
      ctx.moveTo(-40, 0);
      ctx.arc(-22, 0, 13, Math.PI, 0);
      ctx.arc(-3, -6, 18, Math.PI * 1.05, Math.PI * 1.95);
      ctx.arc(19, -2, 14, Math.PI * 1.1, 0);
      ctx.lineTo(40, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  drawBackgroundBuildings(ctx, weather) {
    const buildings = [
      { x: 6, w: 92, h: 126, color: '#d7ecf2', roof: '#b5d5de' },
      { x: 110, w: 76, h: 150, color: '#e2f0f2', roof: '#c0dade' },
      { x: 196, w: 62, h: 108, color: '#d9ebf0', roof: '#b8d3db' },
      { x: 582, w: 82, h: 136, color: '#d9ebf0', roof: '#b8d3db' },
      { x: 674, w: 92, h: 156, color: '#e2f0f2', roof: '#c0dade' },
      { x: 774, w: 64, h: 114, color: '#d7ecf2', roof: '#b5d5de' }
    ];
    for (const b of buildings) {
      const y = 257 - b.h;
      ctx.fillStyle = b.color;
      ctx.fillRect(b.x, y, b.w, b.h);
      ctx.fillStyle = b.roof;
      ctx.fillRect(b.x - 2, y - 4, b.w + 4, 6);
      if (weather.temp <= 4) {
        ctx.fillStyle = 'rgba(255,255,255,0.88)';
        ctx.fillRect(b.x - 2, y - 7, b.w + 4, 3.5);
      }
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      for (let wy = y + 18; wy < 228; wy += 25) {
        for (let wx = b.x + 12; wx < b.x + b.w - 16; wx += 22) {
          ctx.fillRect(wx, wy, 12, 14);
        }
      }
    }
  }

  drawOutlinedBushes(ctx, weather) {
    // Signature lime-green rounded bushes with crisp dark outlines from the attached photo!
    const fill = weather.temp <= 4 ? '#78ab8e' : '#85bf40';
    const highlight = weather.temp <= 4 ? '#a0ccb3' : '#a8db63';

    const drawBushMound = (cx, r1, ox, r2) => {
      ctx.save();
      ctx.fillStyle = fill;
      ctx.strokeStyle = '#1f2428';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(cx, 257, r1, Math.PI, 0);
      ctx.arc(cx + ox, 257, r2, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Clean bright highlight arc along top-left edge (just like the photo!)
      ctx.strokeStyle = highlight;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx, 257, r1 - 4.5, Math.PI * 1.12, Math.PI * 1.55);
      ctx.stroke();
      ctx.restore();
    };

    // Left bushes hugging the café & street edge
    drawBushMound(254, 48, -44, 30);
    // Right bushes hugging the café & cactus
    drawBushMound(582, 48, 44, 28);
    // Far left & right edge greenery
    drawBushMound(40, 28, 30, 18);
    drawBushMound(804, 30, -28, 20);
  }

  drawBoutiqueTree(ctx, x, baseY, weather, scale = 1.0) {
    ctx.save();
    ctx.translate(x, baseY);
    ctx.scale(scale, scale);

    const leafFill = weather.temp <= 4 ? '#6fa386' : '#85bf40';
    const leafShade = weather.temp <= 4 ? '#55876c' : '#6ca330';
    const leafHighlight = weather.temp <= 4 ? '#9ac7ae' : '#a9dc65';

    // Outlined timber trunk
    ctx.fillStyle = '#b46a3a';
    ctx.strokeStyle = '#1f2428';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-6.5, -62, 13, 62, 3);
    ctx.fill();
    ctx.stroke();

    // Canopy silhouette (crisp dark outline + lime fill matching the photo's bushes!)
    const drawCanopyPath = () => {
      ctx.beginPath();
      ctx.arc(0, -84, 30, 0, Math.PI * 2);
      ctx.arc(-22, -68, 21, 0, Math.PI * 2);
      ctx.arc(22, -68, 21, 0, Math.PI * 2);
      ctx.arc(0, -64, 24, 0, Math.PI * 2);
    };

    // Outer dark ink stroke
    ctx.save();
    ctx.strokeStyle = '#1f2428';
    ctx.lineWidth = 4.4;
    drawCanopyPath();
    ctx.stroke();
    ctx.restore();

    // Fill lime green
    ctx.fillStyle = leafFill;
    drawCanopyPath();
    ctx.fill();

    // Bottom shadow crescent
    ctx.fillStyle = leafShade;
    ctx.beginPath();
    ctx.arc(4, -62, 18, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.fill();

    // Top-left bright rim highlight
    ctx.strokeStyle = leafHighlight;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-4, -84, 24, Math.PI * 1.08, Math.PI * 1.55);
    ctx.stroke();

    if (weather.temp <= 4) {
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.beginPath();
      ctx.arc(0, -104, 16, Math.PI, 0);
      ctx.fill();
    }

    ctx.restore();
  }

  drawStreetLamp(ctx, x, baseY, dayProgress) {
    // Outlined slate-teal lamppost matching the photo's wall sconce lamps!
    ctx.fillStyle = '#5b7779';
    ctx.strokeStyle = '#1f2428';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x - 3, baseY - 94, 6, 94, 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.roundRect(x - 7, baseY - 8, 14, 8, 2);
    ctx.fill();
    ctx.stroke();

    // Curved arm
    ctx.strokeStyle = '#1f2428';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, baseY - 92);
    ctx.quadraticCurveTo(x, baseY - 106, x + 14, baseY - 103);
    ctx.stroke();
    ctx.strokeStyle = '#5b7779';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Lantern glass
    ctx.fillStyle = '#fffef0';
    ctx.strokeStyle = '#1f2428';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 7, baseY - 101);
    ctx.lineTo(x + 21, baseY - 101);
    ctx.lineTo(x + 18, baseY - 89);
    ctx.lineTo(x + 10, baseY - 89);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Warm copper roof cap + finial
    ctx.fillStyle = '#b46236';
    ctx.beginPath();
    ctx.moveTo(x + 4, baseY - 101);
    ctx.lineTo(x + 14, baseY - 110);
    ctx.lineTo(x + 24, baseY - 101);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + 14, baseY - 112, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const glowAlpha = dayProgress > 0.65 ? 0.55 : 0.22;
    const rad = ctx.createRadialGradient(x + 14, baseY - 95, 2, x + 14, baseY - 95, 25);
    rad.addColorStop(0, `rgba(255, 245, 175, ${glowAlpha})`);
    rad.addColorStop(1, 'rgba(255, 245, 175, 0)');
    ctx.fillStyle = rad;
    ctx.beginPath();
    ctx.arc(x + 14, baseY - 95, 25, 0, Math.PI * 2);
    ctx.fill();
  }

  drawCafeStorefront(ctx, dayProgress, weather) {
    // Exact center placement: x=268..572, y=104..258 — styled directly from the attached photo!
    const x = 268;
    const y = 104;
    const w = 304;
    const h = 154;
    const ink = '#1f2428';

    // --- Grey Roof Vent Pipe (left of rooftop sign, straight from photo!) ---
    ctx.fillStyle = '#dce4e6';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(x + 16, y - 34, 18, 28, [6, 2, 0, 0]);
    ctx.fill();
    ctx.stroke();

    // --- Rooftop Slate-Teal "CAFÉ VENTURE" Signboard (exact photo color & style!) ---
    const signX = x + 32;
    const signY = y - 42;
    const signW = w - 64;
    const signH = 34;
    // White parapet strip beneath sign
    ctx.fillStyle = '#fcfbe8';
    ctx.fillRect(x + 12, y - 8, w - 24, 14);
    ctx.strokeRect(x + 12, y - 8, w - 24, 14);
    // Main slate-teal sign box
    ctx.fillStyle = '#5b7779';
    ctx.fillRect(signX, signY, signW, signH);
    // Darker bottom shade strip on sign
    ctx.fillStyle = '#475f61';
    ctx.fillRect(signX, signY + signH - 7, signW, 7);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.4;
    ctx.strokeRect(signX, signY, signW, signH);
    // Crisp bold white lettering with subtle dark drop shadow
    ctx.font = '700 20px "Fredoka", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#263335';
    ctx.fillText('CRUMB CAFE', signX + signW / 2 + 1.5, signY + 24.5);
    ctx.fillStyle = '#ffffff';
    ctx.fillText('CRUMB CAFE', signX + signW / 2, signY + 23);

    // --- Hanging Round Espresso-Cup Sign on Curved Bracket (exact photo right side!) ---
    const sway = Math.sin(this.animTime * 1.4) * 0.045;
    ctx.save();
    ctx.translate(signX + signW, signY + 2);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    // Horizontal bar + graceful curved brace
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(54, 0);
    ctx.moveTo(0, 22);
    ctx.quadraticCurveTo(10, 0, 32, 0);
    ctx.stroke();
    // Little curly hook at tip
    ctx.beginPath();
    ctx.arc(54, -4, 4, Math.PI * 0.5, Math.PI * 1.9);
    ctx.stroke();

    // Swinging round medallion sign
    ctx.translate(48, 0);
    ctx.rotate(sway);
    ctx.fillStyle = '#fcfbe8';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 32, 27, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Hanging clip tab
    ctx.fillStyle = '#fcfbe8';
    ctx.beginPath();
    ctx.roundRect(-3.5, -3, 7, 17, 3);
    ctx.fill();
    ctx.stroke();
    // Slate-teal espresso cup + glossy rim + saucer (exact photo!)
    ctx.fillStyle = '#5b7779';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(-14, 24);
    ctx.lineTo(14, 24);
    ctx.quadraticCurveTo(13, 41, 0, 41);
    ctx.quadraticCurveTo(-13, 41, -14, 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Cup inner shadow/highlight
    ctx.strokeStyle = '#dfeff0';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-10, 27);
    ctx.lineTo(10, 27);
    ctx.stroke();
    // Handle
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(-14, 31, 4.5, Math.PI * 0.5, Math.PI * 1.5);
    ctx.stroke();
    // Saucer
    ctx.fillStyle = '#dfeff0';
    ctx.beginPath();
    ctx.roundRect(-14, 42, 28, 4, 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // --- Main Warm Ivory-Cream Café Wall (#fcfbe8) ---
    ctx.fillStyle = '#fcfbe8';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.6;
    ctx.fillRect(x, y + 12, w, h - 12);
    // Subtle soft shadow right under roof cornice
    ctx.fillStyle = '#ecead2';
    ctx.fillRect(x + 2, y + 14, w - 4, 7);
    ctx.strokeRect(x, y + 12, w, h - 12);

    // Signature rounded tan brick pairs on the plaster wall (exact photo!)
    const drawBrickPair = (bx, by) => {
      ctx.fillStyle = '#ecc89b';
      ctx.strokeStyle = '#6e523a';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(bx, by, 10, 5, 2.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#dfa974';
      ctx.beginPath();
      ctx.roundRect(bx + 4, by + 5.5, 10, 5, 2.5);
      ctx.fill();
      ctx.stroke();
    };
    drawBrickPair(x + 6, y + 32);
    drawBrickPair(x + 8, y + 74);
    drawBrickPair(x + 6, y + 114);
    drawBrickPair(x + 190, y + 72);
    drawBrickPair(x + w - 22, y + 34);
    drawBrickPair(x + w - 20, y + 84);
    drawBrickPair(x + w - 18, y + 116);

    // --- Thick Rounded Slate-Teal Roof Cornice Ledge & Base Plinth (exact photo!) ---
    ctx.fillStyle = '#5b7779';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(x - 10, y + 2, w + 20, 14, 6);
    ctx.fill();
    ctx.stroke();
    // Subtle lighter top highlight on roof ledge
    ctx.fillStyle = '#739395';
    ctx.fillRect(x - 4, y + 4, w + 8, 3);

    // Bottom slate-teal plinth
    ctx.fillStyle = '#5b7779';
    ctx.fillRect(x, y + h - 13, w, 13);
    ctx.strokeRect(x, y + h - 13, w, 13);

    // --- Wall-Mounted Lantern Sconces on Left & Right Walls (exact photo!) ---
    const drawSconce = (sx, sy, side) => {
      const lx = sx + side * 16;
      // Slate-teal J-bracket
      ctx.strokeStyle = ink;
      ctx.lineWidth = 6.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(sx + side * 16, sy + 2, lx, sy - 10);
      ctx.stroke();
      ctx.strokeStyle = '#5b7779';
      ctx.lineWidth = 3;
      ctx.stroke();

      // White trapezoid glass lantern
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(lx - 8, sy - 23);
      ctx.lineTo(lx + 8, sy - 23);
      ctx.lineTo(lx + 5, sy - 9);
      ctx.lineTo(lx - 5, sy - 9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Warm brown triangular cap + finial
      ctx.fillStyle = '#b46236';
      ctx.beginPath();
      ctx.moveTo(lx - 10, sy - 23);
      ctx.lineTo(lx, sy - 33);
      ctx.lineTo(lx + 10, sy - 23);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(lx, sy - 35, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Soft warm glow
      const glowA = dayProgress > 0.6 ? 0.45 : 0.16;
      const g = ctx.createRadialGradient(lx, sy - 16, 1, lx, sy - 16, 18);
      g.addColorStop(0, `rgba(255, 240, 165, ${glowA})`);
      g.addColorStop(1, 'rgba(255, 240, 165, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(lx, sy - 16, 18, 0, Math.PI * 2);
      ctx.fill();
    };
    drawSconce(x, y + 66, -1);
    drawSconce(x + w, y + 66, 1);

    // --- Bright Sky-Blue Window with Crisp Diagonal Glass Glint + Barista Inside! ---
    const winX = x + 28;
    const winY = y + 54;
    const winW = 154;
    const winH = 64;
    // Bright sky-blue glass fill (exact photo!)
    ctx.fillStyle = '#7ed2f6';
    ctx.fillRect(winX, winY, winW, winH);

    // Crisp diagonal pale-blue glass reflections
    ctx.save();
    ctx.beginPath();
    ctx.rect(winX, winY, winW, winH);
    ctx.clip();
    ctx.fillStyle = '#b4e8fc';
    ctx.beginPath();
    ctx.moveTo(winX + 18, winY + winH);
    ctx.lineTo(winX + 58, winY);
    ctx.lineTo(winX + 78, winY);
    ctx.lineTo(winX + 38, winY + winH);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(winX + 72, winY + winH);
    ctx.lineTo(winX + 112, winY);
    ctx.lineTo(winX + 122, winY);
    ctx.lineTo(winX + 82, winY + winH);
    ctx.closePath();
    ctx.fill();

    // Friendly Barista behind the glass window (semi-tinted nicely so glass stays bright!)
    const bx = winX + 78;
    const by = winY + 28;
    ctx.fillStyle = '#fdfcf4';
    ctx.beginPath();
    ctx.roundRect(bx - 13, by + 10, 26, 26, [8, 8, 0, 0]);
    ctx.fill();
    ctx.fillStyle = '#475f61';
    ctx.fillRect(bx - 8, by + 17, 16, 20);
    ctx.fillStyle = '#f0c4a0';
    ctx.beginPath();
    ctx.ellipse(bx, by, 7.5, 8.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3b2820';
    ctx.beginPath();
    ctx.arc(bx, by - 2.5, 7.8, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#1f2428';
    ctx.beginPath();
    ctx.arc(bx - 2.6, by - 0.5, 1.1, 0, Math.PI * 2);
    ctx.arc(bx + 2.6, by - 0.5, 1.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7a4b3a';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(bx, by + 2, 2.8, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    // Unlocked Menu Item Icons neatly displayed along bottom of window
    const unlocked = this.engine.unlockedItems;
    ctx.font = '15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('☕', winX + 30, winY + winH - 7);
    if (unlocked.toasties) ctx.fillText('🧀', winX + 54, winY + winH - 7);
    if (unlocked.sandwiches) ctx.fillText('🥪', winX + 106, winY + winH - 7);
    if (unlocked.milkshakes) ctx.fillText('🥤', winX + 132, winY + winH - 7);
    ctx.restore();

    // Window outline & warm terracotta sill (exact photo!)
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.4;
    ctx.strokeRect(winX, winY, winW, winH);
    ctx.fillStyle = '#d4834b';
    ctx.beginPath();
    ctx.roundRect(winX - 7, winY + winH - 2, winW + 14, 9, 4);
    ctx.fill();
    ctx.stroke();

    // --- Warm Terracotta Timber-Paneled Door (exact photo!) ---
    const doorX = x + 206;
    const doorY = y + 54;
    const doorW = 68;
    const doorH = 98;
    // Light threshold step under door
    ctx.fillStyle = '#dfeff0';
    ctx.fillRect(doorX, y + h - 7, doorW, 7);
    ctx.strokeRect(doorX, y + h - 7, doorW, 7);
    // Door frame
    ctx.fillStyle = '#b86836';
    ctx.fillRect(doorX, doorY, doorW, doorH - 5);
    ctx.strokeRect(doorX, doorY, doorW, doorH - 5);
    // Inner door slab
    ctx.fillStyle = '#cc7a43';
    ctx.fillRect(doorX + 5, doorY + 5, doorW - 10, doorH - 12);
    ctx.strokeRect(doorX + 5, doorY + 5, doorW - 10, doorH - 12);
    // Bright blue glass upper window with diagonal glint
    ctx.fillStyle = '#7ed2f6';
    ctx.fillRect(doorX + 13, doorY + 13, doorW - 26, 32);
    ctx.fillStyle = '#b4e8fc';
    ctx.beginPath();
    ctx.moveTo(doorX + 18, doorY + 45);
    ctx.lineTo(doorX + 35, doorY + 13);
    ctx.lineTo(doorX + 46, doorY + 13);
    ctx.lineTo(doorX + 29, doorY + 45);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.strokeRect(doorX + 13, doorY + 13, doorW - 26, 32);
    // Lower inset wooden panel
    ctx.fillStyle = '#b46232';
    ctx.fillRect(doorX + 13, doorY + 53, doorW - 26, 32);
    ctx.strokeRect(doorX + 13, doorY + 53, doorW - 26, 32);
    // Crisp white vertical handle (exact photo!)
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(doorX + 7, doorY + 46, 4.5, 11);
    ctx.strokeRect(doorX + 7, doorY + 46, 4.5, 11);

    // OPEN / PREP door sign
    const isOpen = this.engine.phase === 'open';
    ctx.fillStyle = isOpen ? '#2e8b57' : '#c04438';
    ctx.beginPath();
    ctx.roundRect(doorX + 16, doorY + 21, 36, 16, 4);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 9px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(isOpen ? 'OPEN' : 'PREP', doorX + 34, doorY + 32);

    // --- Signature Slate-Teal & Ice-Mint Striped Scalloped Awning (exact photo!) ---
    const awTopX = x + 22;
    const awTopW = w - 44;
    const awBotX = x + 12;
    const awBotW = w - 24;
    const awTopY = y + 24;
    const awBotY = y + 54;
    const stripes = 10;
    const tStep = awTopW / stripes;
    const bStep = awBotW / stripes;

    for (let i = 0; i < stripes; i++) {
      const tx0 = awTopX + i * tStep;
      const tx1 = awTopX + (i + 1) * tStep;
      const bx0 = awBotX + i * bStep;
      const bx1 = awBotX + (i + 1) * bStep;
      const isDark = i % 2 === 0;

      ctx.fillStyle = isDark ? '#4f6d6f' : '#dfeff0';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(tx0, awTopY);
      ctx.lineTo(tx1, awTopY);
      ctx.lineTo(bx1, awBotY);
      ctx.lineTo(bx0, awBotY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Shaded scalloped bottom hem (exact photo!)
      ctx.fillStyle = isDark ? '#3a5254' : '#bfd4d6';
      ctx.beginPath();
      ctx.arc((bx0 + bx1) / 2, awBotY, bStep / 2, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // --- Charming Left & Right Sidewalk Props from the Attached Photo! ---
    // Left: Wall shelf + cute outlined bar stool
    ctx.fillStyle = '#d4834b';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.fillRect(x - 22, y + 102, 22, 6);
    ctx.strokeRect(x - 22, y + 102, 22, 6);
    const stX = x - 34;
    const stY = y + 120;
    ctx.beginPath();
    ctx.moveTo(stX - 9, stY + 5);
    ctx.lineTo(stX - 12, y + h);
    ctx.moveTo(stX + 9, stY + 5);
    ctx.lineTo(stX + 12, y + h);
    ctx.moveTo(stX - 10, stY + 24);
    ctx.lineTo(stX + 10, stY + 24);
    ctx.stroke();
    ctx.fillStyle = '#d4834b';
    ctx.beginPath();
    ctx.roundRect(stX - 13, stY, 26, 7, 3.5);
    ctx.fill();
    ctx.stroke();

    // Right: Terracotta A-frame coffee-bean chalkboard sign (exact photo!)
    const afX = x + w + 10;
    const afY = y + 118;
    // Shadow triangle behind A-frame
    ctx.fillStyle = '#3b2820';
    ctx.beginPath();
    ctx.moveTo(afX + 24, afY);
    ctx.lineTo(afX + 34, y + h);
    ctx.lineTo(afX + 24, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d4834b';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(afX + 3, afY);
    ctx.lineTo(afX + 25, afY);
    ctx.lineTo(afX + 29, y + h);
    ctx.lineTo(afX - 1, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Coffee bean emblem in center of A-frame
    ctx.fillStyle = '#8b4e2b';
    ctx.beginPath();
    ctx.ellipse(afX + 14, afY + 18, 5, 7, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(afX + 14, afY + 12);
    ctx.quadraticCurveTo(afX + 16, afY + 18, afX + 13, afY + 24);
    ctx.stroke();

    // Right: Cute Potted Saguaro Cactus (or Commercial Fridge when upgraded!)
    if (this.engine.upgrades.fridge) {
      const fx = x + w + 46;
      const fy = y + 104;
      ctx.fillStyle = '#dfeff0';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(fx, fy, 30, 50, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#7ed2f6';
      ctx.fillRect(fx + 4, fy + 6, 22, 28);
      ctx.strokeRect(fx + 4, fy + 6, 22, 28);
      ctx.font = '13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('❄️', fx + 15, fy + 25);
    } else {
      const cx = x + w + 58;
      const cy = y + h;
      // Cactus arms & trunk
      ctx.fillStyle = '#3b9164';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      // Right cactus arm
      ctx.beginPath();
      ctx.roundRect(cx + 4, cy - 42, 14, 7, 3.5);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(cx + 11, cy - 58, 8, 22, 4);
      ctx.fill();
      ctx.stroke();
      // Main cactus trunk
      ctx.beginPath();
      ctx.roundRect(cx - 7, cy - 56, 14, 40, 7);
      ctx.fill();
      ctx.stroke();
      // Terracotta pot
      ctx.fillStyle = '#e5a373';
      ctx.beginPath();
      ctx.moveTo(cx - 11, cy - 15);
      ctx.lineTo(cx + 11, cy - 15);
      ctx.lineTo(cx + 8, cy);
      ctx.lineTo(cx - 8, cy);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#d4834b';
      ctx.beginPath();
      ctx.roundRect(cx - 13, cy - 20, 26, 6, 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  // Helper: Draw a filled tapered limb (thigh, calf, upper arm, forearm) for realistic human anatomy!
  drawTaperedLimb(ctx, x1, y1, x2, y2, r1, r2, fill, stroke = null) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;

    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(x1 + nx * r1, y1 + ny * r1);
    ctx.lineTo(x2 + nx * r2, y2 + ny * r2);
    ctx.arc(x2, y2, r2, Math.atan2(ny, nx), Math.atan2(-ny, -nx), false);
    ctx.lineTo(x1 - nx * r1, y1 - ny * r1);
    ctx.arc(x1, y1, r1, Math.atan2(-ny, -nx), Math.atan2(ny, nx), false);
    ctx.closePath();
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }
  }

  drawRealisticPedestrian(ctx, p, dt, weather) {
    // Smooth transition between walking gait (walkBlend=1) and standing at window (walkBlend=0)
    const targetBlend = p.state === 'deciding' ? 0 : 1;
    if (p.walkBlend === undefined) p.walkBlend = targetBlend;
    p.walkBlend += (targetBlend - p.walkBlend) * Math.min(1, dt * 10);

    const wBlend = p.walkBlend;
    const phase = p.bobPhase;
    const dir = p.dir;
    const scale = p.heightScale || 1.0;

    // Realistic double-frequency pelvis bounce (lowest at heel strike, highest at mid-stance)
    const bounce = Math.abs(Math.cos(phase)) * 2.1 * wBlend;
    const torsoLean = dir * 0.055 * wBlend;

    // Biomechanical leg solver: thigh rotates forward/back, knee bends ONLY backwards!
    const solveLeg = (legPhase) => {
      const s = Math.sin(legPhase) * wBlend;
      const thighLen = 12.5;
      const shinLen = 12.5;
      // Forward/backward hip angle in radians
      const hipAngle = s * 0.48 * dir;
      // Knee bends naturally backward during swing phase (never hyperextends!)
      const swingFactor = Math.max(0, Math.cos(legPhase)) * wBlend;
      const kneeFlex = -dir * (0.14 + swingFactor * 0.62);

      const hipX = 0;
      const hipY = -24;
      const kneeX = hipX + Math.sin(hipAngle) * thighLen;
      const kneeY = hipY + Math.cos(hipAngle) * thighLen;
      const shinAngle = hipAngle + kneeFlex;
      const ankleX = kneeX + Math.sin(shinAngle) * shinLen;
      const ankleY = Math.min(0, kneeY + Math.cos(shinAngle) * shinLen);
      const footTilt = (hipAngle * 0.35) * wBlend;

      return { hipX, hipY, kneeX, kneeY, ankleX, ankleY, footTilt };
    };

    const backLeg = solveLeg(phase + Math.PI);
    const frontLeg = solveLeg(phase);

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(scale, scale);

    // Soft elliptical ground shadow directly beneath feet
    ctx.fillStyle = 'rgba(31, 36, 40, 0.2)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 13.5, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Apply subtle vertical gait bounce
    ctx.translate(0, -bounce);

    const pantsBase = p.pantsColor || '#3b4f63';
    const pantsDark = this.shadeHex(pantsBase, -18);
    const inkSoft = 'rgba(31, 36, 40, 0.42)';

    // Weather-based clothing mode: snow | cold | mild | warm | hot
    const isSnow = weather.id === 'snow' || weather.temp <= 4;
    const isCold = weather.id === 'cold' || (!isSnow && weather.temp <= 12);
    const isWarm = weather.id === 'warm';
    const isHot = weather.id === 'hot' || weather.temp >= 33;
    const wearShorts = isWarm || isHot;
    const wearLongSleeves = isSnow || isCold || (weather.id === 'mild' && p.hasJacket);
    const wearSinglet = isHot;
    const wearTshirt = isWarm || (weather.id === 'mild' && !p.hasJacket);

    const renderLeg = (leg, color, shoeColor) => {
      // Tapered thigh (pants or shorts) & calf (pants or bare skin in shorts!)
      this.drawTaperedLimb(ctx, leg.hipX, leg.hipY, leg.kneeX, leg.kneeY, 3.6, 2.9, color, inkSoft);
      if (wearShorts) {
        // Bare calf below knee when wearing summer shorts
        const bareSkin = color === pantsDark ? this.shadeHex(p.skinTone, -12) : p.skinTone;
        this.drawTaperedLimb(ctx, leg.kneeX, leg.kneeY, leg.ankleX, leg.ankleY, 2.6, 1.9, bareSkin, inkSoft);
      } else {
        this.drawTaperedLimb(ctx, leg.kneeX, leg.kneeY, leg.ankleX, leg.ankleY, 2.8, 2.1, color, inkSoft);
      }

      // Footwear: snow boots, sneakers, or summer sandals!
      ctx.save();
      ctx.translate(leg.ankleX, leg.ankleY);
      ctx.rotate(leg.footTilt);
      if (isSnow) {
        // Chunky winter snow boot with white fur cuff
        ctx.fillStyle = '#3b2b24';
        ctx.beginPath();
        ctx.moveTo(-dir * 3.0, -4.5);
        ctx.lineTo(dir * 2.8, -4.5);
        ctx.quadraticCurveTo(dir * 7.6, -1.0, dir * 7.4, 2.2);
        ctx.lineTo(-dir * 3.4, 2.2);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#f8f5ee';
        ctx.fillRect(-3.2, -5.2, 6.4, 2.2);
      } else if (isHot) {
        // Summer sandals / flip-flops
        ctx.fillStyle = p.skinTone;
        ctx.beginPath();
        ctx.ellipse(dir * 2.2, 0.2, 4.8, 1.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#8b5e3c';
        ctx.fillRect(dir > 0 ? -2.8 : -6.6, 1.4, 9.4, 1.4);
        ctx.strokeStyle = '#d4834b';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(dir * 0.5, -1.2);
        ctx.lineTo(dir * 4.2, 1.2);
        ctx.stroke();
      } else {
        // Classic sneaker
        ctx.fillStyle = shoeColor;
        ctx.beginPath();
        ctx.moveTo(-dir * 2.5, -1.5);
        ctx.lineTo(dir * 2.5, -1.5);
        ctx.quadraticCurveTo(dir * 7.2, -0.5, dir * 7.0, 2.0);
        ctx.lineTo(-dir * 3.0, 2.0);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#f1f5f9';
        ctx.fillRect(dir > 0 ? -3 : -7, 1.5, 10, 1.3);
      }
      ctx.restore();
    };

    // Helper to draw an arm matching today's weather clothing (singlet / tee / long sleeve / puffy coat + mittens)
    const renderArm = (shX, shY, elX, elY, haX, haY, isBack) => {
      const topCol = isSnow || isCold
        ? (p.hasJacket ? p.jacketColor : p.shirtColor)
        : (weather.id === 'mild' && p.hasJacket ? p.jacketColor : p.shirtColor);
      const sleeveCol = isBack ? this.shadeHex(topCol, -18) : topCol;
      const skinCol = isBack ? this.shadeHex(p.skinTone, -12) : p.skinTone;

      if (wearSinglet) {
        // Fully bare arms for singlets on scorching hot days!
        this.drawTaperedLimb(ctx, shX, shY, elX, elY, 2.4, 1.9, skinCol, isBack ? null : inkSoft);
        this.drawTaperedLimb(ctx, elX, elY, haX, haY, 1.9, 1.5, skinCol, isBack ? null : inkSoft);
      } else if (wearTshirt) {
        // Short t-shirt sleeve covering upper half of upper arm, bare lower arm & forearm!
        const midX = shX + (elX - shX) * 0.55;
        const midY = shY + (elY - shY) * 0.55;
        this.drawTaperedLimb(ctx, shX, shY, midX, midY, 2.7, 2.4, sleeveCol, isBack ? null : inkSoft);
        this.drawTaperedLimb(ctx, midX, midY, elX, elY, 2.1, 1.9, skinCol, isBack ? null : inkSoft);
        this.drawTaperedLimb(ctx, elX, elY, haX, haY, 1.9, 1.5, skinCol, isBack ? null : inkSoft);
      } else {
        // Long sleeves (sweaters/jackets in cold, thick puffy sleeves in snow!)
        const rUpper = isSnow ? 3.2 : 2.7;
        const rFore = isSnow ? 2.6 : 2.2;
        this.drawTaperedLimb(ctx, shX, shY, elX, elY, rUpper, rFore, sleeveCol, isBack ? null : inkSoft);
        this.drawTaperedLimb(ctx, elX, elY, haX, haY, rFore, isSnow ? 2.2 : 1.8, sleeveCol, isBack ? null : inkSoft);
      }

      // Hand or warm winter mitten when snowing!
      ctx.fillStyle = isSnow ? '#f8f5ee' : skinCol;
      ctx.beginPath();
      ctx.arc(haX, haY, isSnow ? 2.5 : 2.0, 0, Math.PI * 2);
      ctx.fill();
    };

    // 1. Back Leg
    renderLeg(backLeg, pantsDark, '#20262e');

    // Torso pivot (at pelvis) with slight forward walking lean
    ctx.save();
    ctx.translate(0, -24);
    ctx.rotate(torsoLean);

    // 2. Back Arm (swings opposite to back leg, natural elbow bend forward!)
    const backArmAng = Math.sin(phase) * 0.42 * dir * wBlend;
    const backElbowX = -dir * 2 + Math.sin(backArmAng) * 9;
    const backElbowY = -17 + Math.cos(backArmAng) * 9;
    const backForeAng = backArmAng + dir * (0.28 + Math.max(0, Math.sin(phase) * dir) * 0.35 * wBlend);
    const backHandX = backElbowX + Math.sin(backForeAng) * 8.5;
    const backHandY = backElbowY + Math.cos(backForeAng) * 8.5;
    renderArm(-dir * 2, -17, backElbowX, backElbowY, backHandX, backHandY, true);

    // Optional Backpack behind torso
    if (p.hasBag) {
      ctx.fillStyle = '#7c533c';
      ctx.strokeStyle = inkSoft;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(-dir * 10.5, -18, 7.5, 14, 3);
      ctx.fill();
      ctx.stroke();
    }

    // 3. Front Leg
    ctx.restore();
    renderLeg(frontLeg, pantsBase, '#2d3440');

    // Re-enter leaned torso space for upper body, head, and front arm
    ctx.save();
    ctx.translate(0, -24);
    ctx.rotate(torsoLean);

    // 4. Weather-Specific Upper Torso Outfit
    if (isSnow) {
      // Puffy quilted winter parka with fur-trimmed collar!
      const coatCol = p.hasJacket ? p.jacketColor : p.shirtColor;
      ctx.fillStyle = coatCol;
      ctx.strokeStyle = inkSoft;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(-8.8, -20.5, 17.6, 23, 5);
      ctx.fill();
      ctx.stroke();
      // Horizontal puffer quilting lines
      ctx.strokeStyle = 'rgba(0,0,0,0.16)';
      ctx.lineWidth = 1;
      for (const qy of [-14, -8, -2]) {
        ctx.beginPath();
        ctx.moveTo(-8, qy);
        ctx.lineTo(8, qy);
        ctx.stroke();
      }
      // Fluffy white fur collar
      ctx.fillStyle = '#f8f5ee';
      ctx.strokeStyle = inkSoft;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(-8.2, -22.2, 16.4, 4.6, 2.3);
      ctx.fill();
      ctx.stroke();
    } else if (wearSinglet) {
      // Summer Singlet / Tank Top (bare shoulders + scooped neckline!)
      ctx.fillStyle = p.skinTone;
      ctx.beginPath();
      ctx.roundRect(-7.2, -20, 14.4, 6, 3);
      ctx.fill();
      ctx.fillStyle = p.shirtColor;
      ctx.strokeStyle = inkSoft;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-5.8, -19.8);
      ctx.lineTo(-3.4, -19.8);
      ctx.quadraticCurveTo(0, -14.8, 3.4, -19.8);
      ctx.lineTo(5.8, -19.8);
      ctx.lineTo(6.2, 0.5);
      ctx.lineTo(-6.2, 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      // T-shirt (Warm/Mild) or Long-Sleeve Sweater / Layered Jacket (Cold/Mild)
      ctx.fillStyle = p.shirtColor;
      ctx.strokeStyle = inkSoft;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-7.2, -19.5);
      ctx.quadraticCurveTo(0, -21, 7.2, -19.5);
      ctx.lineTo(6.2, 0.5);
      ctx.lineTo(-6.2, 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Open jacket / cardigan on Cold days or Mild layered days
      if ((isCold || weather.id === 'mild') && p.hasJacket) {
        ctx.fillStyle = p.jacketColor;
        ctx.beginPath();
        ctx.roundRect(-7.8, -19.8, 6.0, 21, [3, 1, 1, 2]);
        ctx.fill();
        ctx.beginPath();
        ctx.roundRect(1.8, -19.8, 6.0, 21, [1, 3, 2, 1]);
        ctx.fill();
      }
    }

    // Cozy knitted scarf on Cold & Snowy days
    if (isSnow || isCold) {
      ctx.fillStyle = '#fcfbe8';
      ctx.strokeStyle = inkSoft;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(-6.8, -21.5, 13.6, 4.4, 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(dir * 2.2, -18, 3.6, 9.5);
    }

    // 5. Neck, Sculpted Head, Blinking Eyes & Expressive Face
    const headY = -28.8;

    // Back layer of long hair (sways gently with walk phase!)
    if (p.hairStyle === 'long' && !isSnow) {
      const hairSway = Math.sin(phase) * 1.4 * wBlend;
      ctx.fillStyle = p.hairColor;
      ctx.beginPath();
      ctx.moveTo(-dir * 5, headY - 4);
      ctx.quadraticCurveTo(-dir * 10 + hairSway, headY + 4, -dir * 8 + hairSway * 1.5, headY + 14);
      ctx.lineTo(-dir * 1.5, headY + 13);
      ctx.closePath();
      ctx.fill();
    }

    // Neck
    ctx.fillStyle = this.shadeHex(p.skinTone, -10);
    ctx.fillRect(-2.4, -23.5, 4.8, 5.5);

    // Sculpted oval head
    ctx.fillStyle = p.skinTone;
    ctx.strokeStyle = inkSoft;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(0, headY, 6.3, 7.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Ear
    ctx.fillStyle = this.shadeHex(p.skinTone, -6);
    ctx.beginPath();
    ctx.arc(-dir * 5.2, headY + 0.5, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Natural beard on some characters
    if (p.hasBeard && p.hairStyle !== 'long' && p.hairStyle !== 'ponytail') {
      ctx.fillStyle = p.hairColor;
      ctx.beginPath();
      ctx.arc(dir * 1.2, headY + 1.6, 5.9, 0.14 * Math.PI, 0.86 * Math.PI);
      ctx.fill();
    }

    // Face details (with natural blinking every ~4 seconds!)
    const faceX = dir * 2.2;
    const isBlinking = ((this.animTime + (p.blinkOffset || 0)) % 4.2) < 0.14;
    if ((isHot || weather.temp >= 30) && !p.bubbleType) {
      // Sleek sunglasses on hot days
      ctx.fillStyle = '#1f2428';
      ctx.fillRect(faceX - 3.4, headY - 2.1, 3.4, 2.4);
      ctx.fillRect(faceX + 0.8, headY - 2.1, 3.4, 2.4);
      ctx.fillRect(faceX - 0.2, headY - 1.4, 1.4, 0.9);
    } else if (isBlinking) {
      ctx.strokeStyle = '#232830';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(faceX - 2.5, headY - 1.2);
      ctx.lineTo(faceX - 0.5, headY - 1.2);
      ctx.moveTo(faceX + 1.0, headY - 1.2);
      ctx.lineTo(faceX + 3.0, headY - 1.2);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#1f2428';
      ctx.beginPath();
      ctx.arc(faceX - 1.5, headY - 1.2, 1.05, 0, Math.PI * 2);
      ctx.arc(faceX + 2.0, headY - 1.2, 1.05, 0, Math.PI * 2);
      ctx.fill();
    }

    // Mouth expression
    ctx.strokeStyle = p.hasBeard ? '#f5e7dc' : '#7a4b3a';
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    if (p.bubbleType === 'bad') {
      ctx.arc(faceX + 0.2, headY + 4.1, 2.1, 1.15 * Math.PI, 1.85 * Math.PI);
    } else if (p.bubbleType === 'good' || p.holdingItem) {
      ctx.arc(faceX + 0.2, headY + 1.9, 2.5, 0.14 * Math.PI, 0.86 * Math.PI);
    } else {
      ctx.arc(faceX + 0.2, headY + 2.1, 1.8, 0.2 * Math.PI, 0.8 * Math.PI);
    }
    ctx.stroke();

    // Hair / Winter Beanie (always in Snow, optional in Cold) / Cap
    if (isSnow || (isCold && p.hasJacket)) {
      ctx.fillStyle = p.jacketColor || p.shirtColor;
      ctx.strokeStyle = inkSoft;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, headY - 2.4, 7.0, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fcfbe8';
      ctx.beginPath();
      ctx.roundRect(-7.2, headY - 4.0, 14.4, 3, 1.5);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, headY - 10.2, 2.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.hairStyle === 'cap') {
      ctx.fillStyle = '#5b7779';
      ctx.strokeStyle = inkSoft;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, headY - 2.6, 6.9, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(dir > 0 ? -1 : -10, headY - 3.8, 11, 2.4);
    } else {
      ctx.fillStyle = p.hairColor;
      ctx.beginPath();
      ctx.ellipse(-dir * 0.6, headY - 3.6, 6.9, 5.0, 0, Math.PI * 0.95, Math.PI * 2.05);
      ctx.fill();
      if (p.hairStyle === 'ponytail') {
        const tailBounce = Math.sin(phase * 2) * 1.1 * wBlend;
        ctx.beginPath();
        ctx.ellipse(-dir * 7.4, headY - 1.2 + tailBounce, 3.0, 5.4, dir * 0.38, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.hairStyle === 'bob') {
        ctx.fillRect(-dir * 6.3 - 1.5, headY - 3, 4.4, 9.5);
      }
    }

    // 6. Front Arm (swings realistically opposite to front leg, or lifts to hold purchased item!)
    let frontElbowX, frontElbowY, frontHandX, frontHandY;
    if (p.holdingItem) {
      frontElbowX = dir * 5.5;
      frontElbowY = -9.5;
      frontHandX = dir * 12.5;
      frontHandY = -11.5;
    } else {
      const fArmAng = -Math.sin(phase) * 0.44 * dir * wBlend;
      frontElbowX = dir * 2.2 + Math.sin(fArmAng) * 9;
      frontElbowY = -17 + Math.cos(fArmAng) * 9;
      const fForeAng = fArmAng + dir * (0.28 + Math.max(0, -Math.sin(phase) * dir) * 0.38 * wBlend);
      frontHandX = frontElbowX + Math.sin(fForeAng) * 8.5;
      frontHandY = frontElbowY + Math.cos(fForeAng) * 8.5;
    }

    renderArm(dir * 2.2, -17, frontElbowX, frontElbowY, frontHandX, frontHandY, false);

    // Holding purchased item (crisp vector coffee cup / shake / wrap!)
    if (p.holdingItem) {
      this.drawHeldItem(ctx, frontHandX + dir * 2.2, frontHandY - 3, p.holdingItem);
    }

    ctx.restore();
    ctx.restore();
  }

  drawHeldItem(ctx, x, y, icon) {
    if (icon === '☕') {
      ctx.fillStyle = '#fcfbe8';
      ctx.strokeStyle = '#1f2428';
      ctx.lineWidth = 1.1;
      ctx.fillRect(x - 3.5, y - 5, 7, 9);
      ctx.strokeRect(x - 3.5, y - 5, 7, 9);
      ctx.fillStyle = '#d4834b';
      ctx.fillRect(x - 3.5, y - 2, 7, 4);
      ctx.fillStyle = '#475f61';
      ctx.fillRect(x - 4.2, y - 6.8, 8.4, 2.2);
    } else if (icon === '🥤') {
      ctx.fillStyle = '#f3a6b8';
      ctx.strokeStyle = '#1f2428';
      ctx.lineWidth = 1;
      ctx.fillRect(x - 3.5, y - 6, 7, 10);
      ctx.strokeRect(x - 3.5, y - 6, 7, 10);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x, y - 6, 3.5, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#e05a7a';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(x + 1, y - 8);
      ctx.lineTo(x + 2.5, y - 12);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#f4d9b5';
      ctx.strokeStyle = '#1f2428';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.roundRect(x - 4.5, y - 4, 9, 8, 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  shadeHex(hex, amount) {
    const num = parseInt(hex.replace('#', ''), 16);
    const r = Math.max(0, Math.min(255, ((num >> 16) & 255) + amount));
    const g = Math.max(0, Math.min(255, ((num >> 8) & 255) + amount));
    const b = Math.max(0, Math.min(255, (num & 255) + amount));
    return `rgb(${r},${g},${b})`;
  }

  drawThoughtBubble(ctx, p) {
    ctx.save();
    ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
    const textW = ctx.measureText(p.bubbleText).width;
    const padX = 10;
    const boxW = textW + padX * 2;
    const boxH = 26;
    const bx = Math.max(8, Math.min(this.canvas.width - boxW - 8, p.x - boxW / 2));
    const by = p.y - 98;

    ctx.globalAlpha = Math.min(1, p.bubbleTimer * 1.4);

    ctx.fillStyle = p.bubbleType === 'good' ? '#f0fdf4' : '#fef2f2';
    ctx.strokeStyle = p.bubbleType === 'good' ? '#16a34a' : '#dc2626';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx, by, boxW, boxH, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = p.bubbleType === 'good' ? '#166534' : '#991b1b';
    ctx.textAlign = 'center';
    ctx.fillText(p.bubbleText, bx + boxW / 2, by + 17);
    ctx.restore();
  }

  drawCravingBubble(ctx, p) {
    ctx.save();
    ctx.font = '700 11.5px "Plus Jakarta Sans", sans-serif';
    const textW = ctx.measureText(p.cravingText).width;
    const padX = 9;
    const boxW = textW + padX * 2;
    const boxH = 23;
    const bx = Math.max(8, Math.min(this.canvas.width - boxW - 8, p.x - boxW / 2));
    const by = p.y - 98;

    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.strokeStyle = p.cravingLocked ? '#d97706' : '#5b7779';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(p.x, by + boxH + 4, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(p.x, by + boxH + 10, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = p.cravingLocked ? '#fffbeb' : 'rgba(255, 255, 255, 0.96)';
    ctx.strokeStyle = p.cravingLocked ? '#f59e0b' : '#5b7779';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(bx, by, boxW, boxH, 11);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = p.cravingLocked ? '#92400e' : '#1f2428';
    ctx.textAlign = 'center';
    ctx.fillText(p.cravingText, bx + boxW / 2, by + 15.5);
    ctx.restore();
  }

  drawSnow(ctx, dt) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.beginPath();
    ctx.roundRect(256, 102, 328, 7, 4);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    for (const s of this.snowFlakes) {
      s.y += s.speed * dt;
      s.x += Math.sin(this.animTime * 1.6 + s.drift) * 18 * dt;
      if (s.y > 400) {
        s.y = -8;
        s.x = Math.random() * 840;
      }
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawHeatIndicators(ctx, temp) {
    const intense = temp >= 34;
    ctx.save();
    ctx.strokeStyle = intense ? 'rgba(255, 130, 40, 0.44)' : 'rgba(255, 165, 65, 0.28)';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';

    const shimmerSpots = [
      { x: 145, y: 342 },
      { x: 255, y: 350 },
      { x: 420, y: 60 },
      { x: 590, y: 345 },
      { x: 700, y: 348 }
    ];

    for (let i = 0; i < shimmerSpots.length; i++) {
      const sp = shimmerSpots[i];
      const phase = this.animTime * 4 + i * 1.4;
      for (let k = -1; k <= 1; k++) {
        const bx = sp.x + k * 9;
        const rise = (this.animTime * 18 + i * 7 + k * 5) % 18;
        const by = sp.y - rise;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.quadraticCurveTo(bx + Math.sin(phase + k) * 4, by - 7, bx, by - 14);
        ctx.stroke();
      }
    }

    if (intense) {
      ctx.fillStyle = 'rgba(255, 247, 237, 0.9)';
      ctx.strokeStyle = '#ea580c';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(722, 14, 104, 26, 13);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#c2410c';
      ctx.font = '800 11.5px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`🔥 HOT ${temp}°C`, 774, 31);
    }
    ctx.restore();
  }
}
