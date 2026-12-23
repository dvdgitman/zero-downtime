// Character art. These are the original Canvas-2D draw routines from v1.
// BootScene calls them to bake sprite-sheet frames, so Phaser only blits images.
// Swap these for real pixel-art sprite sheets later without touching gameplay code.

/** Player skins. draw(ctx, cx, topY, bob, legSwing, accent) */
export const SKINS = [
  { id:'hacker',    name:'HACKER',      desc:'Dark hoodie, glowing glasses', xpCost:0,
    draw: (ctx, cx, py, bob, ls, ac) => {
      // Legs
      ctx.fillStyle='#1a1a2e';
      ctx.fillRect(cx-7+ls,py+18+bob,6,11); ctx.fillRect(cx+1-ls,py+18+bob,6,11);
      ctx.fillStyle='#0d0d1a';
      ctx.fillRect(cx-8+ls,py+27+bob,8,4); ctx.fillRect(cx+0-ls,py+27+bob,8,4);
      // Hoodie
      ctx.fillStyle='#1e1e3a';
      ctx.fillRect(cx-9,py+10+bob,18,13);
      ctx.fillStyle=ac+'40'; ctx.fillRect(cx-5,py+17+bob,10,4);
      ctx.fillStyle=ac+'60';
      ctx.fillRect(cx-11,py+10+bob,3,10); ctx.fillRect(cx+8,py+10+bob,3,10);
      // Hood + face
      ctx.fillStyle='#12122a'; ctx.beginPath(); ctx.arc(cx,py+7+bob,9,0,Math.PI*2); ctx.fill();
      ctx.fillStyle='#c8d8c0'; ctx.beginPath(); ctx.arc(cx,py+7+bob,6.5,0,Math.PI*2); ctx.fill();
      // Glasses
      ctx.fillStyle='#0a0a14';
      ctx.fillRect(cx-6,py+5+bob,5,3); ctx.fillRect(cx+1,py+5+bob,5,3);
      ctx.fillStyle=ac+'90';
      ctx.fillRect(cx-6,py+5+bob,5,1); ctx.fillRect(cx+1,py+5+bob,5,1);
      ctx.fillStyle='#333'; ctx.fillRect(cx-1,py+5+bob,2,2);
    }
  },
  { id:'astronaut',  name:'ASTRONAUT',   desc:'Space SRE, zero-gravity ops', xpCost:100,
    draw: (ctx, cx, py, bob, ls, ac) => {
      // White suit legs
      ctx.fillStyle='#d0d8e0';
      ctx.fillRect(cx-7+ls,py+18+bob,7,12); ctx.fillRect(cx+0-ls,py+18+bob,7,12);
      ctx.fillStyle='#a0aab8';
      ctx.fillRect(cx-8+ls,py+28+bob,9,3); ctx.fillRect(cx-1-ls,py+28+bob,9,3);
      // Suit body
      ctx.fillStyle='#e0e8f0'; ctx.fillRect(cx-10,py+9+bob,20,14);
      // Suit stripes
      ctx.fillStyle=ac+'80';
      ctx.fillRect(cx-10,py+12+bob,4,2); ctx.fillRect(cx+6,py+12+bob,4,2);
      ctx.fillRect(cx-3,py+9+bob,6,2);
      // Helmet outer
      ctx.fillStyle='#c8d8e8'; ctx.beginPath(); ctx.arc(cx,py+6+bob,10,0,Math.PI*2); ctx.fill();
      // Helmet visor
      ctx.fillStyle=ac+'60';
      ctx.beginPath(); ctx.ellipse(cx,py+6+bob,7,5,0,0,Math.PI*2); ctx.fill();
      // Visor reflection
      ctx.fillStyle='#ffffff40';
      ctx.beginPath(); ctx.ellipse(cx-2,py+4+bob,2,2,0,0,Math.PI*2); ctx.fill();
      // Helmet ring
      ctx.strokeStyle='#a0b0c0'; ctx.lineWidth=1.5;
      ctx.beginPath(); ctx.arc(cx,py+6+bob,10,0,Math.PI*2); ctx.stroke();
    }
  },
  { id:'robot',      name:'ROBOT',       desc:'AI agent, chaos engineer', xpCost:200,
    draw: (ctx, cx, py, bob, ls, ac) => {
      // Metal legs
      ctx.fillStyle='#3a4a5a';
      ctx.fillRect(cx-7+ls,py+18+bob,6,12); ctx.fillRect(cx+1-ls,py+18+bob,6,12);
      ctx.fillStyle='#2a3a4a';
      ctx.fillRect(cx-8+ls,py+28+bob,8,3); ctx.fillRect(cx+0-ls,py+28+bob,8,3);
      // Hydraulic joints
      ctx.fillStyle=ac+'60';
      ctx.fillRect(cx-7+ls,py+24+bob,6,2); ctx.fillRect(cx+1-ls,py+24+bob,6,2);
      // Body chassis
      ctx.fillStyle='#2a3a4a'; ctx.fillRect(cx-9,py+9+bob,18,14);
      ctx.fillStyle='#1a2a3a'; ctx.fillRect(cx-7,py+11+bob,14,10);
      // Chest LED panel
      for(let i=0;i<3;i++){
        ctx.fillStyle = Math.random()>.7 ? '#ff4d6d' : ac;
        ctx.fillRect(cx-5+i*4,py+12+bob,3,2);
      }
      ctx.fillStyle=ac+'50'; ctx.fillRect(cx-5,py+16+bob,10,2);
      // Robot head
      ctx.fillStyle='#3a4a5a'; ctx.fillRect(cx-8,py+1+bob,16,10);
      ctx.fillStyle='#2a3a4a'; ctx.fillRect(cx-6,py+3+bob,12,6);
      // Eye LEDs
      ctx.fillStyle=ac;
      ctx.fillRect(cx-5,py+4+bob,4,3); ctx.fillRect(cx+1,py+4+bob,4,3);
      ctx.fillStyle='#ffffff80';
      ctx.fillRect(cx-4,py+5+bob,2,1); ctx.fillRect(cx+2,py+5+bob,2,1);
      // Antenna
      ctx.fillStyle='#4a5a6a'; ctx.fillRect(cx-1,py-2+bob,2,4);
      ctx.fillStyle=ac; ctx.beginPath(); ctx.arc(cx,py-2+bob,2,0,Math.PI*2); ctx.fill();
    }
  },
  { id:'ninja',      name:'NINJA',       desc:'Silent deployer, never detected', xpCost:350,
    draw: (ctx, cx, py, bob, ls, ac) => {
      // Dark legs
      ctx.fillStyle='#0a0a12';
      ctx.fillRect(cx-7+ls,py+18+bob,6,12); ctx.fillRect(cx+1-ls,py+18+bob,6,12);
      ctx.fillStyle='#050508';
      ctx.fillRect(cx-8+ls,py+28+bob,8,3); ctx.fillRect(cx+0-ls,py+28+bob,8,3);
      // Body wrap
      ctx.fillStyle='#0f0f1e'; ctx.fillRect(cx-9,py+9+bob,18,14);
      // Belt
      ctx.fillStyle=ac+'60'; ctx.fillRect(cx-9,py+18+bob,18,2);
      // Sash
      ctx.fillStyle='#1a0a1a'; ctx.fillRect(cx-2,py+9+bob,4,14);
      // Head wrap
      ctx.fillStyle='#0f0f1e'; ctx.beginPath(); ctx.arc(cx,py+6+bob,9,0,Math.PI*2); ctx.fill();
      // Face — only eyes visible
      ctx.fillStyle='#1a0c0c'; ctx.fillRect(cx-7,py+4+bob,14,4);
      ctx.fillStyle=ac;
      ctx.fillRect(cx-6,py+4+bob,5,3); ctx.fillRect(cx+1,py+4+bob,5,3);
      ctx.fillStyle='#ffffff90';
      ctx.fillRect(cx-5,py+5+bob,2,1); ctx.fillRect(cx+2,py+5+bob,2,1);
      // Shuriken on back
      ctx.fillStyle=ac+'40';
      ctx.fillRect(cx+6,py+12+bob,5,5);
      ctx.fillRect(cx+7,py+11+bob,3,7);
    }
  },
  { id:'wizard',     name:'WIZARD',      desc:'Cloud architect, master of k8s', xpCost:500,
    draw: (ctx, cx, py, bob, ls, ac) => {
      // Robe bottom
      ctx.fillStyle='#1a0a2a';
      ctx.fillRect(cx-8+ls,py+18+bob,7,12); ctx.fillRect(cx+1-ls,py+18+bob,7,12);
      ctx.fillStyle='#120820'; ctx.fillRect(cx-9,py+20+bob,18,10);
      // Robe body
      ctx.fillStyle='#1a0a2a'; ctx.fillRect(cx-9,py+9+bob,18,14);
      // Robe trim
      ctx.fillStyle=ac+'50';
      ctx.fillRect(cx-9,py+9+bob,2,14); ctx.fillRect(cx+7,py+9+bob,2,14);
      ctx.fillRect(cx-2,py+9+bob,4,14);
      // Stars on robe
      ctx.fillStyle=ac+'60';
      ctx.fillRect(cx-5,py+12+bob,2,2); ctx.fillRect(cx+3,py+15+bob,2,2);
      // Head + pointy hat
      ctx.fillStyle='#e8c090'; ctx.beginPath(); ctx.arc(cx,py+8+bob,6,0,Math.PI*2); ctx.fill();
      // Hat brim
      ctx.fillStyle='#1a0a2a'; ctx.fillRect(cx-8,py+3+bob,16,3);
      // Hat cone
      ctx.fillStyle='#1a0a2a';
      ctx.beginPath(); ctx.moveTo(cx,py-8+bob); ctx.lineTo(cx-5,py+3+bob); ctx.lineTo(cx+5,py+3+bob); ctx.closePath(); ctx.fill();
      // Hat star
      ctx.fillStyle=ac; ctx.fillRect(cx-1,py-5+bob,2,2);
      // Eyes
      ctx.fillStyle='#2a1a0a';
      ctx.beginPath(); ctx.arc(cx-2,py+7+bob,1.5,0,Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx+2,py+7+bob,1.5,0,Math.PI*2); ctx.fill();
      // Beard
      ctx.fillStyle='#c8b898'; ctx.fillRect(cx-3,py+9+bob,6,4);
    }
  },
  { id:'agent',      name:'AGENT',       desc:'Secret ops, suit and earpiece', xpCost:750,
    draw: (ctx, cx, py, bob, ls, ac) => {
      ctx.fillStyle='#1a1e28';
      ctx.fillRect(cx-7+ls,py+18+bob,6,12); ctx.fillRect(cx+1-ls,py+18+bob,6,12);
      ctx.fillStyle='#0f1218';
      ctx.fillRect(cx-8+ls,py+28+bob,8,3); ctx.fillRect(cx+0-ls,py+28+bob,8,3);
      ctx.fillStyle='#1a1e28'; ctx.fillRect(cx-9,py+9+bob,18,14);
      ctx.fillStyle='#0f1218';
      ctx.beginPath(); ctx.moveTo(cx,py+9+bob); ctx.lineTo(cx-5,py+13+bob); ctx.lineTo(cx-9,py+9+bob); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(cx,py+9+bob); ctx.lineTo(cx+5,py+13+bob); ctx.lineTo(cx+9,py+9+bob); ctx.closePath(); ctx.fill();
      ctx.fillStyle='#e0e4e8'; ctx.fillRect(cx-2,py+9+bob,4,8);
      ctx.fillStyle=ac; ctx.fillRect(cx-1,py+10+bob,2,7);
      ctx.strokeStyle=ac+'80'; ctx.lineWidth=1;
      ctx.beginPath(); ctx.moveTo(cx+8,py+7+bob); ctx.lineTo(cx+10,py+12+bob); ctx.stroke();
      ctx.fillStyle='#d4a870'; ctx.beginPath(); ctx.arc(cx,py+7+bob,7,0,Math.PI*2); ctx.fill();
      ctx.fillStyle='#0a0a0a';
      ctx.fillRect(cx-7,py+5+bob,6,3); ctx.fillRect(cx+1,py+5+bob,6,3);
      ctx.fillStyle='#1a1a1a'; ctx.fillRect(cx-1,py+6+bob,2,2);
      ctx.fillStyle=ac; ctx.fillRect(cx+7,py+6+bob,2,3);
      ctx.fillStyle='#2a1a08'; ctx.fillRect(cx-6,py+1+bob,12,5);
    }
  },
];

/** Easter egg NPC look #1 — five variants by NPC index. */
export function drawAnimeGirl(ctx, cx, cy, bob, col, variant){
  const v = (variant||0) % 5;

  // Shared: legs + shoes
  ctx.fillStyle='#f0f0f0';
  ctx.fillRect(cx-4,cy+23+bob,4,7); ctx.fillRect(cx+1,cy+23+bob,4,7);
  ctx.fillStyle='#111';
  ctx.fillRect(cx-4,cy+28+bob,4,3); ctx.fillRect(cx+1,cy+28+bob,4,3);

  if(v === 0){
    // Pink twintails — classic
    ctx.fillStyle='#ff9ec4'; ctx.fillRect(cx-7,cy+10+bob,14,13);
    ctx.fillStyle='#ff6aaa'; ctx.fillRect(cx-9,cy+18+bob,18,5);
    ctx.fillStyle='#f5c8a0'; ctx.beginPath(); ctx.arc(cx,cy+5+bob,7,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#c0186a'; ctx.fillRect(cx-7,cy-2+bob,14,6);
    ctx.beginPath(); ctx.arc(cx,cy-1+bob,7,Math.PI,0); ctx.fill();
    ctx.fillStyle='#c0186a'; ctx.fillRect(cx-9,cy-1+bob,3,12); ctx.fillRect(cx+6,cy-1+bob,3,12);
    ctx.fillStyle='#ffeeaa'; ctx.fillRect(cx-10,cy-1+bob,4,3); ctx.fillRect(cx+6,cy-1+bob,4,3);
  } else if(v === 1){
    // Blue sailor uniform — short hair
    ctx.fillStyle='#3a5fc8'; ctx.fillRect(cx-7,cy+10+bob,14,13);
    ctx.fillStyle='#ffffff'; ctx.fillRect(cx-5,cy+10+bob,10,4);
    ctx.fillStyle='#c83a3a'; ctx.fillRect(cx-2,cy+10+bob,4,8);
    ctx.fillStyle='#2a2a5a'; ctx.fillRect(cx-9,cy+18+bob,18,5);
    ctx.fillStyle='#f5c8a0'; ctx.beginPath(); ctx.arc(cx,cy+5+bob,7,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#1a1a3a'; ctx.fillRect(cx-7,cy-2+bob,14,6);
    ctx.beginPath(); ctx.arc(cx,cy-1+bob,7,Math.PI,0); ctx.fill();
    ctx.fillStyle='#1a1a3a'; ctx.fillRect(cx-8,cy+2+bob,3,6); ctx.fillRect(cx+5,cy+2+bob,3,6);
  } else if(v === 2){
    // Purple magical girl — ahoge hair spike
    ctx.fillStyle='#9b59b6'; ctx.fillRect(cx-7,cy+10+bob,14,13);
    ctx.fillStyle='#d7aefb'; ctx.fillRect(cx-9,cy+16+bob,18,7);
    ctx.fillStyle='#ffe0f0'; ctx.fillRect(cx-7,cy+10+bob,14,4);
    ctx.fillStyle='#f5c8a0'; ctx.beginPath(); ctx.arc(cx,cy+5+bob,7,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#7c3aed'; ctx.fillRect(cx-7,cy-2+bob,14,6);
    ctx.beginPath(); ctx.arc(cx,cy-1+bob,7,Math.PI,0); ctx.fill();
    // Ahoge spike
    ctx.fillStyle='#7c3aed'; ctx.fillRect(cx-1,cy-9+bob,3,8);
    ctx.fillRect(cx,cy-11+bob,2,3);
    // Star clip
    ctx.fillStyle='#ffd700'; ctx.fillRect(cx-3,cy-2+bob,3,3);
  } else if(v === 3){
    // Green sporty girl — side ponytail
    ctx.fillStyle='#27ae60'; ctx.fillRect(cx-7,cy+10+bob,14,13);
    ctx.fillStyle='#ffffff'; ctx.fillRect(cx-6,cy+12+bob,12,2); ctx.fillRect(cx-6,cy+16+bob,12,2);
    ctx.fillStyle='#1a5c30'; ctx.fillRect(cx-9,cy+18+bob,18,5);
    ctx.fillStyle='#f0d090'; ctx.beginPath(); ctx.arc(cx,cy+5+bob,7,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#c8a000'; ctx.fillRect(cx-7,cy-2+bob,14,6);
    ctx.beginPath(); ctx.arc(cx,cy-1+bob,7,Math.PI,0); ctx.fill();
    // Side ponytail right
    ctx.fillStyle='#c8a000'; ctx.fillRect(cx+6,cy-2+bob,4,14);
    ctx.fillStyle='#ff6600'; ctx.fillRect(cx+6,cy-2+bob,4,3);
  } else {
    // Orange shrine maiden — long hair
    ctx.fillStyle='#e8f0ff'; ctx.fillRect(cx-7,cy+10+bob,14,13);
    ctx.fillStyle='#e83a3a'; ctx.fillRect(cx-9,cy+12+bob,18,12);
    ctx.fillStyle='#e8f0ff'; ctx.fillRect(cx-7,cy+10+bob,14,5);
    ctx.fillStyle='#f5c8a0'; ctx.beginPath(); ctx.arc(cx,cy+5+bob,7,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#2a1000'; ctx.fillRect(cx-7,cy-2+bob,14,6);
    ctx.beginPath(); ctx.arc(cx,cy-1+bob,7,Math.PI,0); ctx.fill();
    // Long flowing hair sides
    ctx.fillStyle='#2a1000'; ctx.fillRect(cx-9,cy-1+bob,3,18); ctx.fillRect(cx+6,cy-1+bob,3,18);
    // Hair bow
    ctx.fillStyle='#e83a3a'; ctx.fillRect(cx-8,cy-3+bob,7,4); ctx.fillRect(cx+1,cy-3+bob,7,4);
    ctx.fillStyle='#ff8888'; ctx.fillRect(cx-2,cy-2+bob,4,3);
  }

  // Shared: big anime eyes
  ctx.fillStyle='#1a0a3a';
  ctx.fillRect(cx-4,cy+3+bob,3,3); ctx.fillRect(cx+1,cy+3+bob,3,3);
  ctx.fillStyle='#ffffff';
  ctx.fillRect(cx-3,cy+3+bob,1,1); ctx.fillRect(cx+2,cy+3+bob,1,1);
  // Blush
  ctx.fillStyle='rgba(255,150,180,0.45)';
  ctx.fillRect(cx-6,cy+6+bob,3,2); ctx.fillRect(cx+3,cy+6+bob,3,2);
  // Smile
  ctx.strokeStyle='#8a4030'; ctx.lineWidth=1;
  ctx.beginPath(); ctx.arc(cx,cy+8+bob,2,0.2,Math.PI-0.2); ctx.stroke();
}

/** Easter egg NPC look #2. */
export function drawNinja(ctx, cx, cy, bob){
  // Body — brown
  ctx.fillStyle='#6b3a1f';
  ctx.fillRect(cx-6,cy+10+bob,12,14);
  // Legs
  ctx.fillStyle='#5a3018';
  ctx.fillRect(cx-5,cy+24+bob,4,8);
  ctx.fillRect(cx+1,cy+24+bob,4,8);
  // Shoes
  ctx.fillStyle='#3a1e0e';
  ctx.fillRect(cx-6,cy+30+bob,5,3);
  ctx.fillRect(cx,cy+30+bob,5,3);
  // Head wrap — brown
  ctx.fillStyle='#6b3a1f';
  ctx.beginPath(); ctx.arc(cx,cy+5+bob,7,0,Math.PI*2); ctx.fill();
  // Face mask
  ctx.fillStyle='#5a3018';
  ctx.fillRect(cx-7,cy+2+bob,14,8);
  // Eyes — white
  ctx.fillStyle='#fff';
  ctx.fillRect(cx-4,cy+3+bob,3,3);
  ctx.fillRect(cx+1,cy+3+bob,3,3);
  // Pupils
  ctx.fillStyle='#1a0a00';
  ctx.fillRect(cx-3,cy+4+bob,2,2);
  ctx.fillRect(cx+2,cy+4+bob,2,2);
  // Head wrap top
  ctx.fillStyle='#5a3018';
  ctx.fillRect(cx-7,cy-2+bob,14,5);
  ctx.beginPath(); ctx.arc(cx,cy-1+bob,7,Math.PI,0); ctx.fill();
  // Belt
  ctx.fillStyle='#8b5e3c';
  ctx.fillRect(cx-6,cy+18+bob,12,2);
  // Arms
  ctx.fillStyle='#6b3a1f';
  ctx.fillRect(cx-8,cy+10+bob,3,10);
  ctx.fillRect(cx+5,cy+10+bob,3,10);
}

/** Regular NPC, body style chosen by role label. legT drives the leg shuffle. */
export function drawNPC(ctx, cx, cy, bob, col, role, legT){
  ctx.fillStyle = col + '25';
  ctx.beginPath(); ctx.ellipse(cx, cy+28, 9, 4, 0, 0, Math.PI*2); ctx.fill();
    if(role === 'SRE' || role === 'Platform'){
      // SRE: hoodie + laptop
      ctx.fillStyle='#1e2a3a'; ctx.fillRect(cx-8,cy+10+bob,16,13);
      ctx.fillStyle=col+'80'; ctx.fillRect(cx-8,cy+10+bob,16,2);
      ctx.fillStyle='#0a1520'; ctx.fillRect(cx-5,cy+13+bob,10,7);
      ctx.fillStyle=col+'40'; ctx.fillRect(cx-4,cy+14+bob,8,5);
      // Laptop on arm
      ctx.fillStyle='#2a3a4a'; ctx.fillRect(cx+7,cy+14+bob,8,6);
      ctx.fillStyle=col+'60'; ctx.fillRect(cx+8,cy+15+bob,6,4);
    } else if(role === 'CEO' || role === 'CTO'){
      // Exec: suit
      ctx.fillStyle='#1a1e2a'; ctx.fillRect(cx-8,cy+10+bob,16,13);
      ctx.fillStyle='#e0e4e8'; ctx.fillRect(cx-2,cy+10+bob,4,8);
      ctx.fillStyle=col; ctx.fillRect(cx-1,cy+11+bob,2,7);
      ctx.fillStyle='#0f1218';
      ctx.beginPath(); ctx.moveTo(cx,cy+10+bob); ctx.lineTo(cx-4,cy+14+bob); ctx.lineTo(cx-8,cy+10+bob); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(cx,cy+10+bob); ctx.lineTo(cx+4,cy+14+bob); ctx.lineTo(cx+8,cy+10+bob); ctx.closePath(); ctx.fill();
    } else if(role === 'Dev'){
      // Dev: hoodie with headphones
      ctx.fillStyle='#2a1a3a'; ctx.fillRect(cx-8,cy+10+bob,16,13);
      ctx.fillStyle=col+'50'; ctx.fillRect(cx-4,cy+17+bob,8,4);
      // Headphone arc
      ctx.strokeStyle=col+'80'; ctx.lineWidth=2;
      ctx.beginPath(); ctx.arc(cx,cy+5+bob,8,Math.PI,0); ctx.stroke();
      ctx.fillStyle=col; ctx.fillRect(cx-9,cy+3+bob,3,5); ctx.fillRect(cx+6,cy+3+bob,3,5);
    } else if(role === 'QA Lead' || role === 'QA'){
      // QA: lab coat
      ctx.fillStyle='#d0d8e0'; ctx.fillRect(cx-8,cy+10+bob,16,13);
      ctx.fillStyle='#a0b0c0'; ctx.fillRect(cx-2,cy+10+bob,4,13);
      ctx.fillStyle=col; ctx.fillRect(cx-6,cy+13+bob,4,2); ctx.fillRect(cx-6,cy+17+bob,4,2);
      // Clipboard
      ctx.fillStyle='#f0e8c0'; ctx.fillRect(cx+6,cy+11+bob,6,8);
      ctx.fillStyle='#888'; ctx.fillRect(cx+7,cy+13+bob,4,1); ctx.fillRect(cx+7,cy+15+bob,4,1);
    } else if(role === 'CloudEng' || role === 'FinOps'){
      // Cloud: casual with tablet
      ctx.fillStyle='#1a2a3a'; ctx.fillRect(cx-8,cy+10+bob,16,13);
      ctx.fillStyle=col+'60'; ctx.fillRect(cx-8,cy+10+bob,2,13); ctx.fillRect(cx+6,cy+10+bob,2,13);
      // Tablet
      ctx.fillStyle='#2a3a4a'; ctx.fillRect(cx-7,cy+13+bob,7,7);
      ctx.fillStyle=col+'40'; ctx.fillRect(cx-6,cy+14+bob,5,5);
    } else {
      // Default: simple body
      ctx.fillStyle='#2a3550'; ctx.fillRect(cx-8,cy+10+bob,16,13);
      ctx.fillStyle=col+'40'; ctx.fillRect(cx-8,cy+10+bob,16,3);
    }

    // Head — skin tone, not the accent color
    ctx.fillStyle = '#d4a870';
    ctx.beginPath(); ctx.arc(cx, cy+5+bob, 7, 0, Math.PI*2); ctx.fill();

    // Hair / hat in accent color
    ctx.fillStyle = col;
    ctx.fillRect(cx-7, cy-1+bob, 14, 5);
    ctx.beginPath(); ctx.arc(cx, cy-1+bob, 7, Math.PI, 0); ctx.fill();

    // Eyes
    ctx.fillStyle = '#1a1020';
    ctx.fillRect(cx-4, cy+3+bob, 3, 2);
    ctx.fillRect(cx+1,  cy+3+bob, 3, 2);

    // Mouth
    ctx.strokeStyle = '#8a5a30'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(cx, cy+7+bob, 2, 0.2, Math.PI-0.2); ctx.stroke();
  // Legs
  ctx.fillStyle='#1a1e2e';
  ctx.fillRect(cx-5+Math.sin(legT)*1,cy+23+bob,5,6);
  ctx.fillRect(cx,cy+23+bob-Math.sin(legT)*1,5,6);
}

export function getSkinDef(id){ return SKINS.find(s => s.id === id) || SKINS[0]; }
