document.addEventListener('DOMContentLoaded', () => {
    // 1. Navbar scroll effect
    const navbar = document.querySelector('.navbar');
    if (navbar) {
        const handleScroll = () => {
            if (window.scrollY > 40) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        };
        window.addEventListener('scroll', handleScroll, { passive: true });
        handleScroll();
    }

    // 2. Mobile Menu Toggle
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.querySelector('.nav-links');

    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            menuToggle.classList.toggle('open');
            navLinks.classList.toggle('open');
        });

        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                menuToggle.classList.remove('open');
                navLinks.classList.remove('open');
            });
        });
    }

    // 3. Scroll Reveal Animation using IntersectionObserver
    const revealElements = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window && revealElements.length > 0) {
        const observer = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    obs.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -40px 0px'
        });

        revealElements.forEach(el => observer.observe(el));
    } else {
        revealElements.forEach(el => el.classList.add('active'));
    }

    // 4. Smooth Anchor Scrolling
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId && targetId !== '#') {
                const target = document.querySelector(targetId);
                if (target) {
                    e.preventDefault();
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            }
        });
    });

    // 5. Toast Feedback Container
    let toast = document.querySelector('.toast-feedback');
    if (!toast) {
        toast = document.createElement('div');
        toast.className = 'toast-feedback';
        document.body.appendChild(toast);
    }

    const showToast = (message) => {
        toast.textContent = message;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 2200);
    };

    // 6. Copy to Clipboard for [data-copy]
    document.querySelectorAll('[data-copy]').forEach(el => {
        el.addEventListener('click', (e) => {
            e.preventDefault();
            const textToCopy = el.getAttribute('data-copy');
            if (navigator.clipboard) {
                navigator.clipboard.writeText(textToCopy).then(() => {
                    el.classList.add('copied');
                    showToast(`Copied to clipboard: ${textToCopy}`);
                    setTimeout(() => el.classList.remove('copied'), 2000);
                });
            }
        });
    });

    // 7. Interactive Gitty Web-Relay Dispatcher -> Discord Bridge
    const gittyForm = document.getElementById('gitty-form');
    if (gittyForm) {
        const GITTY_RELAY_ENDPOINT = window.GITTY_RELAY_ENDPOINT || "https://gitty-relay.mail-98c.workers.dev";
        const senderInput = document.getElementById('gitty-sender');
        const messageInput = document.getElementById('gitty-message');
        const submitBtn = document.getElementById('gitty-submit-btn');
        const consoleOutput = document.getElementById('gitty-console');

        const getTimestamp = () => {
            const now = new Date();
            return now.toTimeString().split(' ')[0];
        };

        const appendLog = (typeClass, text) => {
            if (!consoleOutput) return;
            consoleOutput.style.display = 'block';
            const line = document.createElement('div');
            line.className = 'gitty-log-line';
            line.innerHTML = `<span class="gitty-log-time">[${getTimestamp()}]</span> <span class="${typeClass}">${text}</span>`;
            consoleOutput.appendChild(line);
            consoleOutput.scrollTop = consoleOutput.scrollHeight;
        };

        // Keyboard shortcut: Ctrl+Enter or Cmd+Enter to dispatch
        messageInput?.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                gittyForm.requestSubmit();
            }
        });

        gittyForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const sender = senderInput.value.trim();
            const message = messageInput.value.trim();

            if (!sender || !message) return;

            consoleOutput.innerHTML = '';
            submitBtn.disabled = true;
            submitBtn.innerHTML = `<span>Dispatching...</span>`;

            appendLog('term-prompt', `[TLS 1.3] Handshake initiated with Gitty relay...`);

            await new Promise(r => setTimeout(r, 450));
            appendLog('term-muted', `[Cipher] Framing payload for @Jan-Kirschke (channel: #contact)...`);

            await new Promise(r => setTimeout(r, 400));
            appendLog('term-accent', `[Gateway] Forwarding dispatch to peer...`);

            try {
                const response = await fetch(GITTY_RELAY_ENDPOINT, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ sender, message })
                });

                if (response.ok) {
                    await new Promise(r => setTimeout(r, 350));
                    appendLog('term-success', `[ACK 200] Success: Message dispatched to @Jan-Kirschke.`);
                    appendLog('term-muted', `[Response] Jan will get back to you as soon as possible.`);
                    showToast(`Dispatched: Jan will reply as soon as possible.`);
                    messageInput.value = '';
                } else {
                    const errData = await response.json().catch(() => ({}));
                    const errMsg = errData.error || `HTTP ${response.status}`;
                    appendLog('term-accent', `[Relay Notice] Endpoint returned: ${errMsg}`);
                    appendLog('term-muted', `[Fallback] Offering 1-click mailto: <a href="mailto:mail@jankirschke.de?subject=${encodeURIComponent('Gitty Dispatch from ' + sender)}&body=${encodeURIComponent(message)}" style="color: var(--gradient-1); text-decoration: underline;">Click to send via email</a>`);
                    showToast(`Notice: Check DISCORD_WEBHOOK_URL in Cloudflare Worker.`);
                }
            } catch (err) {
                appendLog('term-accent', `[Relay Notice] Request failed: ${err.message || 'Network / CORS issue'}`);
                appendLog('term-muted', `[Diagnostic] Ensure your browser allows requests to https://gitty-relay.mail-98c.workers.dev`);
                appendLog('term-success', `[Fallback Ready] <a href="mailto:mail@jankirschke.de?subject=${encodeURIComponent('Gitty Dispatch from ' + sender)}&body=${encodeURIComponent(message)}" style="color: var(--gradient-1); text-decoration: underline;">Click here to dispatch directly via email &rarr;</a>`);
                showToast(`Check console or worker settings.`);
            } finally {
                submitBtn.disabled = false;
                submitBtn.innerHTML = `
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
                    <span>Dispatch via Gitty Relay</span>
                `;
            }
        });
    }
});
