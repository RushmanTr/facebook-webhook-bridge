const express = require('express');
const axios = require('axios');

const app = express();
app.use(express.json());

// Make.com webhook URL - Facebook yorumlarını buraya iletiyoruz
const MAKE_WEBHOOK_URL = 'https://hook.eu1.make.com/cxn1sy9361ytv7y1pow7jbwursjriw';

// Verify token - Facebook Developer App'teki ile aynı olmalı
const VERIFY_TOKEN = process.env.VERIFY_TOKEN || 'nakpack2024';

// =============================================
// GET /webhook — Facebook doğrulama isteği
// =============================================
app.get('/webhook', (req, res) => {
  const mode      = req.query['hub.mode'];
  const token     = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  console.log(`[Verification] mode=${mode} token=${token} challenge=${challenge}`);

  if (mode === 'subscribe' && token === VERIFY_TOKEN) {
    console.log('[Verification] ✅ Doğrulama başarılı');
    res.status(200).send(challenge);
  } else {
    console.log('[Verification] ❌ Token uyuşmadı');
    res.sendStatus(403);
  }
});

// =============================================
// POST /webhook — Facebook yorum bildirimleri
// =============================================
app.post('/webhook', async (req, res) => {
  const body = req.body;

  console.log('[Webhook] Gelen veri:', JSON.stringify(body, null, 2));

  // Sadece page objesi ve comments alanı için işlem yap
  if (body.object === 'page') {
    try {
      // Make.com'a ilet
      await axios.post(MAKE_WEBHOOK_URL, body, {
        headers: { 'Content-Type': 'application/json' },
        timeout: 10000
      });
      console.log('[Webhook] ✅ Make.com\'a iletildi');
    } catch (err) {
      console.error('[Webhook] ❌ Make.com iletim hatası:', err.message);
    }

    res.status(200).send('EVENT_RECEIVED');
  } else {
    res.sendStatus(404);
  }
});

// =============================================
// GET / — Durum sayfası
// =============================================
app.get('/', (req, res) => {
  res.send(`
    <h2>✅ Facebook Webhook Bridge — Aktif</h2>
    <p>Webhook URL: <code>/webhook</code></p>
    <p>Make.com hedef: <code>${MAKE_WEBHOOK_URL}</code></p>
    <p>Zaman: ${new Date().toLocaleString('tr-TR')}</p>
  `);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Facebook Webhook Bridge çalışıyor — Port: ${PORT}`);
});
