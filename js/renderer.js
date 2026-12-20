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
    // Full-sized Boutique Cafe Cart (same generous footprint: x=268..572, y=104..258!)
    // Styled in the exact slate-teal, ivory-cream, terracotta, and lime-green outlined palette!
    const x = 268;
    const y = 104;
    const w = 304;
    const h = 154;
    const ink = '#1f2428';
    const deckY = y + h - 22; // Bottom of cart body (wheels rest cleanly on y + h = 258)

    // Soft ground shadow underneath the cart & wheels
    ctx.fillStyle = 'rgba(31, 36, 40, 0.16)';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h + 2, w / 2 + 10, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // --- Rooftop Slate-Teal "CAFE CART" Signboard on Twin Posts (raised cleanly above barista!) ---
    const signX = x + 46;
    const signY = y - 48;
    const signW = w - 92;
    const signH = 30;
    ctx.fillStyle = '#475f61';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    ctx.fillRect(signX + 18, signY + signH, 6, 16);
    ctx.strokeRect(signX + 18, signY + signH, 6, 16);
    ctx.fillRect(signX + signW - 24, signY + signH, 6, 16);
    ctx.strokeRect(signX + signW - 24, signY + signH, 6, 16);

    ctx.fillStyle = '#5b7779';
    ctx.fillRect(signX, signY, signW, signH);
    ctx.fillStyle = '#475f61';
    ctx.fillRect(signX, signY + signH - 7, signW, 7);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.4;
    ctx.strokeRect(signX, signY, signW, signH);

    ctx.font = '700 19.5px "Fredoka", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#263335';
    ctx.fillText('CAFE CART', signX + signW / 2 + 1.5, signY + 22.5);
    ctx.fillStyle = '#ffffff';
    ctx.fillText('CAFE CART', signX + signW / 2, signY + 21);

    // --- Hanging Round Espresso-Cup Sign on Curved Bracket (top-right!) ---
    const sway = Math.sin(this.animTime * 1.4) * 0.045;
    ctx.save();
    ctx.translate(signX + signW, signY + 4);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(54, 0);
    ctx.moveTo(0, 20);
    ctx.quadraticCurveTo(10, 0, 32, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(54, -4, 4, Math.PI * 0.5, Math.PI * 1.9);
    ctx.stroke();

    ctx.translate(48, 0);
    ctx.rotate(sway);
    ctx.fillStyle = '#fcfbe8';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 30, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fcfbe8';
    ctx.beginPath();
    ctx.roundRect(-3.5, -3, 7, 15, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#5b7779';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-13, 22);
    ctx.lineTo(13, 22);
    ctx.quadraticCurveTo(12, 38, 0, 38);
    ctx.quadraticCurveTo(-12, 38, -13, 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#dfeff0';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-9, 25);
    ctx.lineTo(9, 25);
    ctx.stroke();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.arc(-13, 29, 4.2, Math.PI * 0.5, Math.PI * 1.5);
    ctx.stroke();
    ctx.fillStyle = '#dfeff0';
    ctx.beginPath();
    ctx.roundRect(-13, 39, 26, 4, 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // --- Sturdy Canopy Support Poles (Left & Right, taller for generous headroom!) ---
    ctx.fillStyle = '#5b7779';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    ctx.fillRect(x + 14, y + 20, 9, 72);
    ctx.strokeRect(x + 14, y + 20, 9, 72);
    ctx.fillRect(x + w - 23, y + 20, 9, 72);
    ctx.strokeRect(x + w - 23, y + 20, 9, 72);

    // --- Open-Air Serving Counter Area (Barista + Espresso Machine + Menu Display!) ---
    const counterY = y + 88;

    // Subtle open-air glass windbreak backdrop behind the counter
    ctx.fillStyle = 'rgba(126, 210, 246, 0.34)';
    ctx.fillRect(x + 23, y + 26, w - 46, counterY - (y + 26));

    // Sleek Espresso Machine on left side of counter + rising steam
    ctx.fillStyle = '#5b7779';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x + 32, counterY - 30, 36, 30, [4, 4, 0, 0]);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#dfeff0';
    ctx.fillRect(x + 37, counterY - 24, 26, 9);
    ctx.strokeRect(x + 37, counterY - 24, 26, 9);
    // Little coffee cup under portafilter
    ctx.fillStyle = '#fcfbe8';
    ctx.fillRect(x + 46, counterY - 10, 8, 9);
    ctx.strokeRect(x + 46, counterY - 10, 8, 9);
    if (this.engine.phase === 'open') {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 1.8;
      const steamOff = (this.animTime * 11) % 10;
      ctx.beginPath();
      ctx.moveTo(x + 50, counterY - 33 - steamOff);
      ctx.quadraticCurveTo(x + 54, counterY - 39 - steamOff, x + 49, counterY - 45 - steamOff);
      ctx.stroke();
    }

    // Friendly Barista standing right behind the open-air cart counter!
    const bx = x + 136;
    const by = counterY - 34;
    // White shirt + Slate-teal apron
    ctx.fillStyle = '#fdfcf4';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(bx - 16, by + 11, 32, 24, [10, 10, 0, 0]);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#475f61';
    ctx.fillRect(bx - 10, by + 18, 20, 17);
    ctx.strokeRect(bx - 10, by + 18, 20, 17);
    // Neck & Head
    ctx.fillStyle = '#f0c4a0';
    ctx.fillRect(bx - 3.5, by + 6, 7, 6);
    ctx.beginPath();
    ctx.ellipse(bx, by, 8.8, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Hair & Cap
    ctx.fillStyle = '#3b2820';
    ctx.beginPath();
    ctx.arc(bx, by - 3, 9, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#5b7779';
    ctx.beginPath();
    ctx.arc(bx, by - 4.5, 9, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(bx - 10, by - 6, 20, 3);
    // Eyes & Smile
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(bx - 3, by - 0.5, 1.3, 0, Math.PI * 2);
    ctx.arc(bx + 3, by - 0.5, 1.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7a4b3a';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(bx, by + 2.5, 3.2, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    // Glass Pastry / Menu Display Case on right side of counter (bright sky-blue glass!)
    const caseX = x + 188;
    const caseY = counterY - 30;
    const caseW = 86;
    const caseH = 30;
    ctx.fillStyle = '#7ed2f6';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(caseX, caseY, caseW, caseH, [5, 5, 0, 0]);
    ctx.fill();
    // Diagonal glass glint
    ctx.fillStyle = '#b4e8fc';
    ctx.beginPath();
    ctx.moveTo(caseX + 12, caseY + caseH);
    ctx.lineTo(caseX + 30, caseY);
    ctx.lineTo(caseX + 44, caseY);
    ctx.lineTo(caseX + 26, caseY + caseH);
    ctx.closePath();
    ctx.fill();
    ctx.strokeRect(caseX, caseY, caseW, caseH);

    // Unlocked Menu Item Icons neatly displayed inside the cart display case!
    const unlocked = this.engine.unlockedItems;
    ctx.font = '15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('☕', caseX + 14, caseY + 22);
    if (unlocked.milkshakes) ctx.fillText('🥤', caseX + 35, caseY + 22);
    if (unlocked.toasties) ctx.fillText('🧀', caseX + 55, caseY + 22);
    if (unlocked.sandwiches) ctx.fillText('🥪', caseX + 74, caseY + 22);

    // --- Flanking Wall-Mounted Lantern Sconces on the Canopy Posts! ---
    const drawSconce = (sx, sy, side) => {
      const lx = sx + side * 14;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 5.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(sx + side * 14, sy + 2, lx, sy - 8);
      ctx.stroke();
      ctx.strokeStyle = '#5b7779';
      ctx.lineWidth = 2.6;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(lx - 7, sy - 20);
      ctx.lineTo(lx + 7, sy - 20);
      ctx.lineTo(lx + 4.5, sy - 8);
      ctx.lineTo(lx - 4.5, sy - 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#b46236';
      ctx.beginPath();
      ctx.moveTo(lx - 9, sy - 20);
      ctx.lineTo(lx, sy - 29);
      ctx.lineTo(lx + 9, sy - 20);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(lx, sy - 31, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      const glowA = dayProgress > 0.6 ? 0.45 : 0.16;
      const g = ctx.createRadialGradient(lx, sy - 14, 1, lx, sy - 14, 16);
      g.addColorStop(0, `rgba(255, 240, 165, ${glowA})`);
      g.addColorStop(1, 'rgba(255, 240, 165, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(lx, sy - 14, 16, 0, Math.PI * 2);
      ctx.fill();
    };
    drawSconce(x + 14, y + 66, -1);
    drawSconce(x + w - 14, y + 66, 1);

    // --- Cart Push Handle extending off the left side ---
    ctx.strokeStyle = ink;
    ctx.lineWidth = 5.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + 6, counterY + 12);
    ctx.lineTo(x - 16, counterY + 12);
    ctx.lineTo(x - 20, counterY + 2);
    ctx.stroke();
    ctx.strokeStyle = '#d4834b';
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // --- Main Ivory-Cream & Slate-Teal Cart Body (counterY -> deckY) ---
    const bodyX = x + 6;
    const bodyW = w - 12;
    const bodyH = deckY - counterY;
    ctx.fillStyle = '#fcfbe8';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(bodyX, counterY, bodyW, bodyH, [4, 4, 6, 6]);
    ctx.fill();
    ctx.stroke();

    // Vertical decorative wood plank seams on cart body
    ctx.strokeStyle = '#dfd9bd';
    ctx.lineWidth = 1.6;
    for (let px = bodyX + 20; px < bodyX + bodyW - 10; px += 20) {
      ctx.beginPath();
      ctx.moveTo(px, counterY + 10);
      ctx.lineTo(px, deckY - 10);
      ctx.stroke();
    }

    // Warm terracotta storage cabinet doors on right side of cart front
    ctx.fillStyle = '#cc7a43';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bodyX + bodyW - 88, counterY + 12, 74, bodyH - 22, 3);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bodyX + bodyW - 51, counterY + 12);
    ctx.lineTo(bodyX + bodyW - 51, deckY - 10);
    ctx.stroke();
    // Little white handles on cabinet doors
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(bodyX + bodyW - 56, counterY + 20, 3, 8);
    ctx.fillRect(bodyX + bodyW - 49, counterY + 20, 3, 8);

    // OPEN / PREP badge mounted cleanly in the center of the cart front (clear of the wheels!)
    const isOpen = this.engine.phase === 'open';
    ctx.fillStyle = isOpen ? '#2e8b57' : '#c04438';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(bodyX + 104, counterY + 14, 56, 20, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 10.5px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(isOpen ? 'OPEN' : 'PREP', bodyX + 132, counterY + 28);

    // Slate-teal metal chassis frame along bottom of cart body
    ctx.fillStyle = '#5b7779';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    ctx.fillRect(bodyX - 2, deckY - 9, bodyW + 4, 11);
    ctx.strokeRect(bodyX - 2, deckY - 9, bodyW + 4, 11);

    // Warm terracotta wooden countertop overhanging cart body!
    ctx.fillStyle = '#d4834b';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(x - 2, counterY - 3, w + 4, 11, 4);
    ctx.fill();
    ctx.stroke();

    // --- Large Vintage Spoked Cart Wheels (resting cleanly on sidewalk y + h!) ---
    const drawCartWheel = (wx, wy, r) => {
      // Dark rubber outer tire
      ctx.fillStyle = '#3a4a4d';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(wx, wy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Warm terracotta wooden rim
      ctx.fillStyle = '#d4834b';
      ctx.beginPath();
      ctx.arc(wx, wy, r - 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Inner cutout
      ctx.fillStyle = '#eef3f4';
      ctx.beginPath();
      ctx.arc(wx, wy, r - 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Spokes
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.lineTo(wx + Math.cos(ang) * (r - 8.5), wy + Math.sin(ang) * (r - 8.5));
        ctx.stroke();
      }

      // Center brass/slate hubcap
      ctx.fillStyle = '#5b7779';
      ctx.beginPath();
      ctx.arc(wx, wy, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    };

    // Stabilizer support leg in center-left + two big spoked wheels!
    ctx.fillStyle = '#475f61';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.fillRect(x + w / 2 - 4, deckY + 2, 8, 20);
    ctx.strokeRect(x + w / 2 - 4, deckY + 2, 8, 20);
    ctx.fillRect(x + w / 2 - 10, y + h - 4, 20, 4);
    ctx.strokeRect(x + w / 2 - 10, y + h - 4, 20, 4);

    drawCartWheel(x + 58, y + h - 22, 22);
    drawCartWheel(x + w - 58, y + h - 22, 22);

    // --- Signature Slate-Teal & Ice-Mint Striped Scalloped Canopy Roof (raised for full headroom!) ---
    const awTopX = x + 6;
    const awTopW = w - 12;
    const awBotX = x - 8;
    const awBotW = w + 16;
    const awTopY = y - 6;
    const awBotY = y + 20;
    const stripes = 10;
    const tStep = awTopW / stripes;
    const bStep = awBotW / stripes;

    // Rounded slate-teal top cornice bar above awning
    ctx.fillStyle = '#5b7779';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(awTopX - 6, awTopY - 7, awTopW + 12, 9, 4);
    ctx.fill();
    ctx.stroke();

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

      // Shaded scalloped bottom hem
      ctx.fillStyle = isDark ? '#3a5254' : '#bfd4d6';
      ctx.beginPath();
      ctx.arc((bx0 + bx1) / 2, awBotY, bStep / 2, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // --- Sidewalk Props Beside the Cart (Same Exact Spots!) ---
    // Left: Cute outlined bar stool
    const stX = x - 36;
    const stY = y + 120;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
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

    // Right: Terracotta A-frame coffee-bean chalkboard sign
    const afX = x + w + 10;
    const afY = y + 118;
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
    ctx.fillStyle = '#8b4e2b';
    ctx.beginPath();
    ctx.ellipse(afX + 14, afY + 18, 5, 7, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(afX + 14, afY + 12);
    ctx.quadraticCurveTo(afX + 16, afY + 18, afX + 13, afY + 24);
    ctx.stroke();

    // Right: Potted Saguaro Cactus (or Commercial Fridge when upgraded!)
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
      ctx.fillStyle = '#3b9164';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(cx + 4, cy - 42, 14, 7, 3.5);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(cx + 11, cy - 58, 8, 22, 4);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(cx - 7, cy - 56, 14, 40, 7);
      ctx.fill();
      ctx.stroke();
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
