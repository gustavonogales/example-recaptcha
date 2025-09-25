// server.js
var express = require('express')
var cors = require('cors')
var app = express()
app.use(express.json());
app.use(cors());

const RECAPTCHA_SECRET = '6LdIadMrAAAAAASHzekeh-kQrWBJynyK4M_pPTba';
const RECAPTCHA_SITE_KEY = '6LfWD9MrAAAAALhzJ-F8vyS9eKEgA5kD297_4KUV';

app.post('/verify', async (req, res) => {
  const token = req.body.token;
  const name = req.body.name || '';

  try {
    const params = new URLSearchParams();
    params.append('secret', RECAPTCHA_SECRET);
    params.append('response', token);
    params.append('remoteip', req.ip); // opcional

    const resp = await fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST',
      body: params
    });

    const data = await resp.json();
    console.log(data);

    // data tem campos como: success, challenge_ts, hostname, 'error-codes' (v2)
    if (data.success) {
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
