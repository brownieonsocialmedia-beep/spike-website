document.getElementById("year")?.append(String(new Date().getFullYear()));
const toggle=document.querySelector(".nav-toggle"), links=document.querySelector(".nav-links");
toggle?.addEventListener("click",()=>{const open=links.classList.toggle("open");toggle.setAttribute("aria-expanded",String(open));});
const siteConfig = window.SPIKE_SITE || {};
const invite = siteConfig.supportInvite || "";
const email = siteConfig.supportEmail || "";
const inviteLink = document.getElementById("support-invite");
const emailLink = document.getElementById("support-email");
if (inviteLink && invite && !invite.includes("PASTE_YOUR_")) {
  inviteLink.href = invite;
  document.getElementById("invite-note")?.remove();
}
if (emailLink && email && !email.includes("PASTE_SPIKE_")) {
  emailLink.href = "mailto:" + email;
  emailLink.textContent = email + " ↗";
  document.getElementById("email-note")?.remove();
}

// Decorative snowflakes drift down beside the page, keeping the content clear.
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const snowfall = document.createElement('div');
  snowfall.className = 'snowfall-layer';
  snowfall.setAttribute('aria-hidden', 'true');
  const flakes = ['❄', '❅', '❆', '✧', '✦'];
  for (let i = 0; i < 46; i++) {
    const flake = document.createElement('span');
    flake.className = 'snowflake';
    const onLeft = i % 2 === 0;
    const edge = 1 + Math.random() * 10;
    flake.textContent = flakes[i % flakes.length];
    flake.style.setProperty('--snow-x', onLeft ? `${edge}vw` : `${100 - edge}vw`);
    flake.style.setProperty('--snow-size', `${12 + Math.random() * 15}px`);
    flake.style.setProperty('--snow-opacity', `${0.62 + Math.random() * 0.34}`);
    flake.style.setProperty('--snow-duration', `${13 + Math.random() * 17}s`);
    flake.style.setProperty('--snow-delay', `${-Math.random() * 30}s`);
    flake.style.setProperty('--snow-drift', `${-18 + Math.random() * 36}px`);
    snowfall.appendChild(flake);
  }
  document.body.appendChild(snowfall);
}
