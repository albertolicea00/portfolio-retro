// Contact endpoint for the retro site.
// processRequest comes from the archived modern portfolio (albertolicea00/portfolio-until2026).
// Unlike the main site, this receives a url-encoded form POST. It answers with
// JSON when contact.js asks for it, and with a plain HTML page otherwise.

export async function processRequest(payload, env) {
    const { name, email, phone, message, website, turnstileResponse } = payload;

    // Honeypot: humans will never fill this field
    if (website) {
        console.log('Honeypot triggered, silently dropping request.');
        return { status: 200, body: { success: true } };
    }

    // Cloudflare Turnstile verification
    // Disabled for now (spam test). Re-enable with the widget in index.html and the token check in contact.js.
    // if (!turnstileResponse) {
    //     return { status: 400, body: { error: 'Please complete the security verification before submitting.' } };
    // }
    //
    // try {
    //     const secret = env.TURNSTILE_SECRET_KEY;
    //     const turnstileVerify = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    //         method: 'POST',
    //         headers: {'Content-Type': 'application/x-www-form-urlencoded'},
    //         body: new URLSearchParams({
    //             secret: secret,
    //             response: turnstileResponse,
    //         }),
    //     });
    //
    //     const turnstileData = await turnstileVerify.json();
    //     if (!turnstileData.success) {
    //         console.error('Turnstile verification failed:', turnstileData);
    //         return { status: 400, body: { error: 'Security verification failed. Please try again.' } };
    //     }
    // } catch (err) {
    //     console.error('Error verifying Turnstile:', err);
    //     return { status: 500, body: { error: 'Failed to verify security challenge' } };
    // }

    // Form fields validations 
    if (!name || (!email && !phone) || !message) {
        return { status: 400, body: { error: 'Name, message, and at least one contact method (email or phone) are required' } };
    }

    let hasValidContact = false;

    let emailDisplay = email || "";
    if (email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            emailDisplay += " ⚠️ (Invalid Format)";
        } else hasValidContact = true;
    }

    let phoneDisplay = phone || "";
    if (phone) {
        const phoneRegex = /^\+[\d\s\-\(\)]{7,20}$/;
        if (!phoneRegex.test(phone)) {
            phoneDisplay += " ⚠️ (Invalid Format / Missing Country Code)";
        } else hasValidContact = true;
    }

    if (!hasValidContact) {
        return { status: 400, body: { error: 'At least one valid contact method (email or phone) is required' } };
    }

    // Telegram bot integration
    const botToken = env.TELEGRAM_BOT_TOKEN;
    const chatId = env.TELEGRAM_CHAT_ID;

    if (!botToken || !chatId) {
        return { status: 500, body: { error: 'Telegram service not configured' } };
    }

    const text = `
📩 New message from your portfolio!

Name: ${name}
${email ? `Email: ${emailDisplay}\n` : ''}
${phone ? `Phone: ${phoneDisplay}\n` : ''}
Message:
${message}
    `.trim();

    try {
        const response = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                chat_id: chatId,
                text: text,
            }),
        });

        if (!response.ok) {
            const err = await response.json();
            console.error('Telegram error:', JSON.stringify(err));
            return { status: 500, body: { error: 'Failed to send message', detail: err } };
        }

        return { status: 200, body: { success: true } };
    } catch (err) {
        console.error('Contact handler error:', err);
        return { status: 500, body: { error: 'Internal server error' } };
    }
}

// ------------------------------------------------------------------
// VERCEL HANDLER (form POST -> JSON for the popup, HTML page without JS)
// ------------------------------------------------------------------
function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function renderPage(title, text) {
    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<link rel="stylesheet" href="/style.css">
</head>
<body>
<center>
  <h1>${escapeHtml(title)}</h1>
  <p>${escapeHtml(text)}</p>
  <p><a href="/#contact">Back to the home page</a></p>
</center>
</body>
</html>`;
}

export default async function (req, res) {
    if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST');
        return res.status(405).send(renderPage('Method Not Allowed', 'Please use the contact form.'));
    }

    // Vercel parses application/x-www-form-urlencoded bodies into an object
    const form = req.body || {};
    const payload = {
        name: form.name,
        email: form.email,
        phone: form.phone,
        message: form.message,
        website: form.website,
        turnstileResponse: form['cf-turnstile-response']
    };

    const result = await processRequest(payload, process.env);
    const ok = result.status === 200;
    const title = ok ? 'Thank You!' : 'Oops!';
    const text = ok
        ? "Your message was sent. I'll get back to you soon."
        : (result.body?.error || 'Something went wrong. Please try again.');

    // contact.js asks for JSON to show the answer in a popup; plain form posts get a page
    if ((req.headers.accept || '').includes('application/json')) {
        return res.status(result.status).json({ success: ok, title, message: text });
    }

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(result.status).send(renderPage(title, text));
}
