// カメラ許可 → プレビュー → 撮影 → サーバへアップロード → ランダム診断を受け取って表示
(() => {
  const consent = document.getElementById('consent');
  const btnAllow = document.getElementById('btn-allow');
  const btnDecline = document.getElementById('btn-decline');

  const cameraArea = document.getElementById('cameraArea');
  const video = document.getElementById('video');
  const btnCapture = document.getElementById('btn-capture');
  const btnStop = document.getElementById('btn-stop');
  const canvas = document.getElementById('canvas');

  const result = document.getElementById('result');
  const labelEl = document.getElementById('label');
  const imageLink = document.getElementById('imageLink');
  const btnBack = document.getElementById('btn-back');

  let stream = null;

  btnAllow.addEventListener('click', async () => {
    // ユーザーに説明して許可を取った上で getUserMedia を呼ぶ
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      video.srcObject = stream;
      consent.classList.add('hidden');
      cameraArea.classList.remove('hidden');
    } catch (e) {
      alert('カメラを起動できませんでした。ブラウザの許可設定やHTTPSかどうかを確認してください。');
      console.error(e);
    }
  });

  btnDecline.addEventListener('click', () => {
    consent.querySelector('p').textContent = 'カメラの許可が必要です。ページを再読み込みして再トライしてください。';
  });

  btnStop.addEventListener('click', stopCamera);

  function stopCamera() {
    if (stream) {
      stream.getTracks().forEach(t => t.stop());
      stream = null;
    }
    cameraArea.classList.add('hidden');
    consent.classList.remove('hidden');
  }

  btnCapture.addEventListener('click', async () => {
    if (!stream) return alert('カメラが起動していません');
    // キャプチャ
    const w = video.videoWidth;
    const h = video.videoHeight;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, w, h);
    canvas.toBlob(async (blob) => {
      // アップロード
      const form = new FormData();
      form.append('photo', blob, 'capture.png');
      try {
        const res = await fetch('/api/upload', {
          method: 'POST',
          body: form
        });
        if (!res.ok) throw new Error('upload failed');
        const data = await res.json();
        showResult(data);
      } catch (e) {
        alert('アップロード/診断に失敗しました');
        console.error(e);
      }
    }, 'image/png', 0.95);
  });

  function showResult(data) {
    cameraArea.classList.add('hidden');
    result.classList.remove('hidden');
    labelEl.textContent = data.result || '—';
    if (data.imageUrl) {
      imageLink.href = data.imageUrl;
      imageLink.textContent = data.imageUrl;
    } else {
      imageLink.href = '#';
      imageLink.textContent = '保存画像なし';
    }
  }

  btnBack.addEventListener('click', () => {
    result.classList.add('hidden');
    consent.classList.remove('hidden');
    // 再度利用する場合はカメラを再起動させる
  });

})();