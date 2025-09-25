// server.js
var express = require('express')
var cors = require('cors')
var app = express()
app.use(express.json());
app.use(cors());

const RECAPTCHA_PROJECT_ID = 'mythic-aloe-418321';
const RECAPTCHA_SITE_KEY = '6LfWD9MrAAAAALhzJ-F8vyS9eKEgA5kD297_4KUV';
// const RECAPTCHA_SITE_KEY = '6LdIadMrAAAAAASHzekeh-kQrWBJynyK4M_pPTba';
const RECAPTCHA_SECRET = '6LfWD9MrAAAAAMfuHECPbcnvdh6TZpy6GHAJPhHE';
const API_KEY = 'AIzaSyAbE6HTnAhQv20soPCXMIDXKDGiHPuPU80';
const ENTERPRISE_URL = `https://recaptchaenterprise.googleapis.com/v1/projects/${RECAPTCHA_PROJECT_ID}/assessments?key=${API_KEY}`

app.post('/verify', async (req, res) => {
  const token = req.body.token;
  const name = req.body.name || '';

  if (!token) {
    return res.status(400).json({ success: false, error: 'Missing token' });
  }

  const body = {
    event: {
      token,
      siteKey: RECAPTCHA_SITE_KEY,
      expectedAction: 'LOGIN',
    }
  };

  try {
    const resp = await fetch(ENTERPRISE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    });

    const data = await resp.json();
    console.log(data);

    if (data.tokenProperties.valid) {
      // validação OK — prossiga com a ação (ex.: criar conta, enviar formulário, etc)
      // aqui só retornamos um exemplo
      return res.json({ success: true, message: `Olá ${name}, reCAPTCHA verificado.` });
    } else {
      return res.status(403).json({ success: false, error: 'reCAPTCHA verification failed', details: data['error-codes'] });
    }
  } catch (err) {
    console.error('Erro na verificação reCAPTCHA:', err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server rodando na porta ${PORT}`));
