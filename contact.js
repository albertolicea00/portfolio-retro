// Sends the contact form without leaving the page and shows the answer in a
// plain popup that matches the page. Without JavaScript the form still posts normally.
(function () {
    'use strict';

    var form = document.getElementById('contact-form');
    var dialog = document.getElementById('contact-dialog');
    if (!form || !dialog || typeof dialog.showModal !== 'function') return;

    var submitBtn = form.querySelector('input[type="submit"]');
    var titleEl = document.getElementById('contact-dialog-title');
    var textEl = document.getElementById('contact-dialog-text');

    function showDialog(title, message) {
        titleEl.textContent = title;
        textEl.textContent = message;
        dialog.showModal();
        dialog.querySelector('.popup-ok').focus();
    }

    form.addEventListener('submit', function (event) {
        event.preventDefault();

        // Turnstile disabled for now (spam test). Re-enable with the widget in index.html.
        // No Turnstile token: the check is unfinished, failed or was blocked by Cloudflare
        // var token = form.querySelector('input[name="cf-turnstile-response"]');
        // if (!token || !token.value) {
        //     showDialog('Security Check',
        //         'The Cloudflare security check above has not passed yet. Wait for it to finish ' +
        //         'or tick the box. If it shows an error, reload the page; an ad blocker, VPN or ' +
        //         'strict privacy settings can make Cloudflare block it.');
        //     return;
        // }

        submitBtn.disabled = true;
        submitBtn.value = 'Sending...';

        fetch(form.action, {
            method: 'POST',
            headers: { 'Accept': 'application/json' },
            body: new URLSearchParams(new FormData(form))
        })
            .then(function (res) {
                var type = res.headers.get('Content-Type') || '';
                if (type.indexOf('application/json') === -1) {
                    // Not our API answering (missing function, platform error page...)
                    throw new Error('The contact service answered with HTTP ' + res.status + '.');
                }
                return res.json();
            })
            .then(function (data) {
                showDialog(data.title, data.message);
                if (data.success) form.reset();
            })
            .catch(function (err) {
                var detail = err instanceof TypeError
                    ? 'Could not reach the server. Check your connection.'
                    : err.message;
                showDialog('Oops!', detail + ' Please try again later or use the links below.');
            })
            .finally(function () {
                submitBtn.disabled = false;
                submitBtn.value = 'Send Message';
                // Each Turnstile token is single-use
                if (window.turnstile) window.turnstile.reset();
            });
    });

    dialog.addEventListener('click', function (event) {
        if (event.target.closest('[data-close]')) dialog.close();
    });
})();
