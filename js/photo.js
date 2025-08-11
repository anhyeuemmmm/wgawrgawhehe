// js/photo.js
const stored = localStorage.getItem('photobooth_capture');
if(!stored){
  alert('Không tìm thấy ảnh chụp. Quay lại trang chụp ảnh.');
  window.location.href = 'index.html';
}

const img = new Image();
img.src = stored;

const cell1 = document.getElementById('cell1');
const cell2 = document.getElementById('cell2');
const cell3 = document.getElementById('cell3');
const strip = document.getElementById('photoStrip');
const finalCanvas = document.getElementById('finalCanvas');

let selectedColor = 'yellow'; // default
let selectedSticker = null;
let showDate = false;
let stickerImgs = {}; // cache

// load sticker images (preload)
document.querySelectorAll('.sticker-list img').forEach(el=>{
  const key = el.dataset.name;
  const i = new Image();
  i.src = el.src;
  stickerImgs[key] = i;

  el.addEventListener('click', () => {
    // toggle selecting this sticker (click to select/deselect)
    if(selectedSticker === key) selectedSticker = null;
    else selectedSticker = key;
    // visual feedback
    document.querySelectorAll('.sticker-list img').forEach(x => x.style.outline = '');
    if(selectedSticker){
      el.style.outline = '4px solid #ffd700';
    } else {
      el.style.outline = '';
    }
    renderStrip();
  });
});

// color swatches
document.querySelectorAll('.color-swatch').forEach(el=>{
  el.addEventListener('click', () => {
    selectedColor = el.dataset.color;
    // set css variable accent accordingly
    let colorVal = '#f2c037';
    if(selectedColor==='white') colorVal = '#fff';
    if(selectedColor==='blue') colorVal = '#cfe9ff';
    if(selectedColor==='yellow') colorVal = '#f2c037';
    if(selectedColor==='pink') colorVal = '#ffd3e5';
    if(selectedColor==='black') colorVal = '#111';
    document.documentElement.style.setProperty('--accent', colorVal);
    renderStrip();
  });
});

// date checkbox
document.getElementById('dateCheckbox').addEventListener('change', e=>{
  showDate = e.target.checked;
  renderStrip();
});

// take new
document.getElementById('takeNewBtn').addEventListener('click', ()=>{
  localStorage.removeItem('photobooth_capture');
  window.location.href = 'index.html';
});

// download
document.getElementById('downloadBtn').addEventListener('click', downloadFinal);

img.onload = () => {
  renderStrip();
};

function renderStrip(){
  // create three preview images by using the captured image (fit to cell)
  // here we directly set background images of the .cell elements
  [cell1,cell2,cell3].forEach((cell, idx) => {
    // clear previous
    cell.innerHTML = '';
    // create temp canvas for each cell to compose image + sticker + date
    const tmp = document.createElement('canvas');
    // set cell preview size (scale down)
    const w = 200; const h = 120;
    tmp.width = w; tmp.height = h;
    const ctx = tmp.getContext('2d');

    // draw background white
    ctx.fillStyle = '#fff';
    ctx.fillRect(0,0,w,h);

    // draw captured image fitted into tmp
    // maintain cover behaviour (fill and crop)
    const imgRatio = img.width / img.height;
    const boxRatio = w / h;
    let drawW, drawH, offsetX, offsetY;
    if(imgRatio > boxRatio){
      // image wider -> fit height
      drawH = h;
      drawW = img.width * (h / img.height);
      offsetX = -(drawW - w)/2;
      offsetY = 0;
    } else {
      drawW = w;
      drawH = img.height * (w / img.width);
      offsetX = 0;
      offsetY = -(drawH - h)/2;
    }
    ctx.drawImage(img, offsetX, offsetY, drawW, drawH);

    // optionally draw sticker at different positions per cell if selected
    if(selectedSticker && stickerImgs[selectedSticker] && stickerImgs[selectedSticker].complete){
      const s = stickerImgs[selectedSticker];
      // three different positions for visual flair
      let sx = 8, sy = 8;
      if(idx === 1){ sx = 10; sy = 10; }
      if(idx === 2){ sx = w - 48; sy = h - 48; }
      ctx.drawImage(s, sx, sy, 40, 40);
    }

    // optionally draw date at bottom center
    if(showDate){
      ctx.fillStyle = '#fff';
      ctx.font = '12px Arial';
      ctx.strokeStyle = 'rgba(0,0,0,0.4)';
      ctx.lineWidth = 3;
      const date = new Date().toLocaleDateString();
      const textW = ctx.measureText(date).width;
      const tx = (w - textW)/2;
      ctx.strokeText(date, tx, h - 8);
      ctx.fillStyle = '#000';
      ctx.fillText(date, tx, h - 8);
    }

    // convert to image element and append to cell
    const out = new Image();
    out.src = tmp.toDataURL('image/png');
    cell.appendChild(out);
  });

  // update strip background color (CSS var is already set by color swatches listener)
}

// Build final canvas and download
function downloadFinal(){
  // final canvas: width = strip width (including padding), height = sum of 3 cells + footer
  // We'll build a higher-res final image using the original captured image
  const pad = 12; // inner padding
  const cellW = 600; // final cell width
  const cellH = Math.round((img.height / img.width) * cellW); // preserve ratio
  const totalW = cellW + pad*2;
  const totalH = cellH*3 + pad*4 + 80; // extra bottom for label

  finalCanvas.width = totalW;
  finalCanvas.height = totalH;
  const ctx = finalCanvas.getContext('2d');

  // draw background (frame color)
  let colorVal = getComputedStyle(document.documentElement).getPropertyValue('--accent') || '#f2c037';
  ctx.fillStyle = colorVal;
  ctx.fillRect(0,0,totalW,totalH);

  // draw three photos
  for(let i=0;i<3;i++){
    const x = pad;
    const y = pad + i*(cellH + pad);
    // draw white inner panel
    ctx.fillStyle = '#fff';
    ctx.fillRect(x,y,cellW,cellH);

    // draw img cover into box (cover)
    const boxRatio = cellW / cellH;
    const imgRatio = img.width / img.height;
    let drawW, drawH, offsetX, offsetY;
    if(imgRatio > boxRatio){
      drawH = cellH;
      drawW = img.width * (cellH / img.height);
      offsetX = x - (drawW - cellW)/2;
      offsetY = y;
    } else {
      drawW = cellW;
      drawH = img.height * (cellW / img.width);
      offsetX = x;
      offsetY = y - (drawH - cellH)/2;
    }
    ctx.drawImage(img, offsetX, offsetY, drawW, drawH);

    // sticker?
    if(selectedSticker && stickerImgs[selectedSticker] && stickerImgs[selectedSticker].complete){
      const s = stickerImgs[selectedSticker];
      let sx = x + 12, sy = y + 12;
      if(i===1){ sx = x + 12; sy = y + 12; }
      if(i===2){ sx = x + cellW - 64; sy = y + cellH - 64; }
      ctx.drawImage(s, sx, sy, 48, 48);
    }

    // date?
    if(showDate){
      const date = new Date().toLocaleDateString();
      ctx.fillStyle = '#fff';
      ctx.font = '34px Arial';
      ctx.strokeStyle = 'rgba(0,0,0,0.4)';
      ctx.lineWidth = 6;
      const textW = ctx.measureText(date).width;
      const tx = x + (cellW - textW)/2;
      const ty = y + cellH - 20;
      ctx.strokeText(date, tx, ty);
      ctx.fillStyle = '#000';
      ctx.fillText(date, tx, ty);
    }
  }

  // trigger download
  const link = document.createElement('a');
  link.download = 'photobooth_strip.png';
  link.href = finalCanvas.toDataURL('image/png');
  link.click();
}
