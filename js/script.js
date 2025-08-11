const startContainer = document.getElementById('start-container');
const photoboothContainer = document.getElementById('photobooth-container');
const video = document.getElementById('video');
const canvas = document.getElementById('canvas');
const captureBtn = document.getElementById('capture-btn');

let streamRef = null;
let currentFilter = 'none';
let flipped = false;
let capturedPhotos = []; // Lưu 3 ảnh

// Countdown element
const countdownEl = document.createElement('div');
countdownEl.style.position = 'absolute';
countdownEl.style.top = '50%';
countdownEl.style.left = '50%';
countdownEl.style.transform = 'translate(-50%, -50%)';
countdownEl.style.fontSize = '72px';
countdownEl.style.fontWeight = 'bold';
countdownEl.style.color = '#fff';
countdownEl.style.textShadow = '2px 2px 8px rgba(0,0,0,0.8)';
countdownEl.style.zIndex = '999';
countdownEl.style.display = 'none';
document.body.appendChild(countdownEl);

function start(){
  startContainer.style.display = 'none';
  photoboothContainer.style.display = 'block';
  initCamera();
}

function initCamera(){
  navigator.mediaDevices.getUserMedia({video: true})
    .then(stream => {
      streamRef = stream;
      video.srcObject = stream;
    })
    .catch(err => {
      alert("Không thể mở camera: " + err);
      console.error(err);
    });
}

// Filter buttons
function setActiveButton(btn){
  document.querySelectorAll('.filter-buttons button').forEach(b => b.classList.remove('active'));
  if(btn) btn.classList.add('active');
}

document.getElementById('filter-normal').addEventListener('click', function(){ currentFilter='none'; video.style.filter='none'; setActiveButton(this);});
document.getElementById('filter-brighten').addEventListener('click', function(){ currentFilter='brightness(1.35)'; video.style.filter=currentFilter; setActiveButton(this);});
document.getElementById('filter-pink').addEventListener('click', function(){ currentFilter='contrast(1.05) saturate(1.2) hue-rotate(300deg)'; video.style.filter=currentFilter; setActiveButton(this);});
document.getElementById('filter-sepia').addEventListener('click', function(){ currentFilter='sepia(1)'; video.style.filter=currentFilter; setActiveButton(this);});
document.getElementById('filter-blackwhite').addEventListener('click', function(){ currentFilter='grayscale(1)'; video.style.filter=currentFilter; setActiveButton(this);});
document.getElementById('flipButton').addEventListener('click', function(){
  flipped = !flipped;
  video.style.transform = flipped ? 'scaleX(-1)' : 'scaleX(1)';
});

// Capture button with countdown
captureBtn.addEventListener('click', () => {
  let count = 3;
  countdownEl.style.display = 'block';
  countdownEl.textContent = count;

  const countdownInterval = setInterval(() => {
    count--;
    if (count > 0) {
      countdownEl.textContent = count;
    } else {
      clearInterval(countdownInterval);
      countdownEl.style.display = 'none';
      takePhoto();
    }
  }, 1000);
});

function takePhoto(){
  canvas.width = video.videoWidth || 640;
  canvas.height = video.videoHeight || 480;
  const ctx = canvas.getContext('2d');

  ctx.filter = currentFilter || 'none';

  if(flipped){
    ctx.translate(canvas.width, 0);
    ctx.scale(-1,1);
  }

  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

  if(flipped){ ctx.setTransform(1,0,0,1,0,0); }

  // Lưu ảnh vào mảng
  const dataURL = canvas.toDataURL('image/png');
  capturedPhotos.push(dataURL);

  if(capturedPhotos.length < 3){
    alert(`Ảnh ${capturedPhotos.length}/3 đã chụp. Chụp tiếp...`);
  } else {
    // Đủ 3 ảnh → lưu vào localStorage và sang photo.html
    localStorage.setItem('photobooth_photos', JSON.stringify(capturedPhotos));
    window.location.href = 'photo.html';
  }
}
