/* ORVANTA AI - login, profile aur account storage. script.js se PEHLE load karein. */
(() => {
  const API = window.ORV_AI = ["localhost", "127.0.0.1", ""].includes(location.hostname) ? "http://127.0.0.1:8010" : location.origin;
  const KEY = "orvToken";
  let token = null, user = null, skipped = false, queue = Promise.resolve();
  try { token = localStorage.getItem(KEY); user = JSON.parse(localStorage.getItem("orvUser")); } catch (e) {}

  const forget = () => { localStorage.removeItem(KEY); localStorage.removeItem("orvUser"); };
  async function call(path, method = "GET", body) {
    const res = await fetch(API + "/api" + path, {
      method,
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: "Bearer " + token } : {}) },
      ...(body ? { body: JSON.stringify(body) } : {})
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401 && token && !path.startsWith("/auth/")) { forget(); location.reload(); }
    if (!res.ok) throw new Error(typeof data.detail === "string" ? data.detail : "Server error");
    return data;
  }

  /* script.js ka db() yahan aata hai. Login ke baghair kuch save nahi hota. */
  window.orvStore = (op, arg) => {
    if (!token) return Promise.resolve(op === "getAll" ? [] : undefined);
    if (op === "getAll") return queue.then(() => call("/chats"));
    const copy = op === "put" ? JSON.parse(JSON.stringify(arg)) : null;
    const job = queue.then(() => op === "put" ? call("/chats/" + copy.id, "PUT", copy) : call("/chats/" + arg, "DELETE"));
    queue = job.catch(() => {});
    return job;
  };

  /* purani phone/browser wali chats account mein le jana (sirf poochne ke baad) */
  async function importOld() {
    if (localStorage.getItem("orvImported")) return;
    const old = await new Promise(done => {
      const r = indexedDB.open("orvantaAI");
      r.onupgradeneeded = () => r.transaction.abort();
      r.onerror = () => done([]);
      r.onsuccess = () => {
        const q = r.result.transaction("chats").objectStore("chats").getAll();
        q.onsuccess = () => done(q.result);
        q.onerror = () => done([]);
      };
    });
    if (old.length && confirm("This browser has " + old.length + " old chats. Add them to your account?")) {
      const have = new Set((await call("/chats")).map(c => c.id));
      for (const c of old) if (!have.has(c.id)) await call("/chats/" + c.id, "PUT", c);
    }
    localStorage.setItem("orvImported", "1");
  }

  const css = document.createElement("style");
  css.textContent = `
  .orvbox{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:16px;background:#12040ce6;overflow:auto}
  .orvcard{width:min(360px,100%);display:flex;flex-direction:column;gap:10px;padding:24px;border-radius:24px;background:#24101e;color:#fff;font-family:sans-serif}
  .orvcard input{padding:12px;border-radius:12px;border:1px solid #ffffff30;background:#ffffff10;color:#fff;font-size:16px}
  .orvcard button{padding:12px;border-radius:12px;border:0;cursor:pointer;background:#ffffff18;color:#fff;font-size:15px}
  .orvcard button.main{background:#db2777}
  .orvcard p{margin:0;font-size:13px;color:#ffc2dd;overflow-wrap:anywhere}
    #oaiPage #orvProfile{position:fixed;left:14px;bottom:36px;z-index:30;width:40px;height:40px;border-radius:50%;background:#db2777 center/cover;color:#fff;font-weight:700}
  @media (min-width:861px){#oaiPage .app:not(.mini) ~ #orvProfile{left:30px}}
  #oaiPage .app .side{padding-bottom:70px}
  @media (max-width:860px){#oaiPage .main{padding-bottom:68px}}
  .orvbox{backdrop-filter:blur(14px)}
  .orvgrid{width:min(900px,100%);margin:auto;display:grid;grid-template-columns:1fr 1fr;gap:18px;padding:18px;border-radius:24px;background:linear-gradient(135deg,#1c0550,#4a2f7a 55%,#d0338c);align-self:start}
  .orvcol{display:flex;flex-direction:column;gap:18px}
  .orvpanel{display:flex;flex-direction:column;gap:12px;padding:20px;border-radius:16px;background:#14032ecc;color:#fff;font-family:sans-serif}
  .orvpanel h3{margin:0;font-size:22px}
  .orvpanel p{margin:0;font-size:13px;color:#e8d9ff;overflow-wrap:anywhere}
  .orvpanel label{display:flex;flex-direction:column;gap:6px;font-size:13px}
  .orvpanel input,.orvpanel textarea{padding:12px;border:0;border-radius:8px;background:#0b0118b3;color:#fff;font:inherit;font-size:16px}
  .orvpanel button{padding:12px 16px;border:0;border-radius:8px;cursor:pointer;background:#ffffff1f;color:#fff}
  .orvpanel button.main{background:#d0338c}
  .orvphoto{width:110px;height:110px;border-radius:50%;background:#d0338c center/cover;display:grid;place-items:center;font-size:40px;align-self:center}
  @media (max-width:700px){.orvgrid{grid-template-columns:1fr}}`;
  document.head.appendChild(css);

  const el = (tag, text, cls) => Object.assign(document.createElement(tag), { textContent: text || "", className: cls || "" });
  let box = null;
  const close = () => { box?.remove(); box = null; };
  function modal(...items) {
    close();
    box = el("div", "", "orvbox");
    const card = el("div", "", "orvcard");
    card.append(...items);
    box.appendChild(card);
    document.body.appendChild(box);
    return card;
  }

  async function finish(data) {
    token = data.token; user = { name: data.name, email: data.email };
    localStorage.setItem(KEY, token);
    localStorage.setItem("orvUser", JSON.stringify(user));
    try { await importOld(); } catch (e) { alert("Could not import old chats: " + e.message); }
    location.reload();
  }

  function loginScreen() {
    const email = el("input"), pass = el("input"), msg = el("p"), google = el("div");
    email.type = "email"; email.placeholder = "Email address";
    pass.type = "password"; pass.placeholder = "Password (at least 4 characters)";
    const go = el("button", "Continue", "main"), skip = el("button", "Skip (nothing will be saved)");
    go.onclick = async () => {
      msg.textContent = "Please wait...";
      try { await finish(await call("/auth/login", "POST", { email: email.value, password: pass.value })); }
      catch (e) { msg.textContent = e.message; }
    };
    pass.onkeydown = e => { if (e.key === "Enter") go.click(); };
    skip.onclick = () => { skipped = true; close(); };
    const card = modal(el("h2", "Welcome to ORVANTA AI"), el("p", "Log in or sign up with your email."), google, email, pass, go, skip, msg);

    call("/auth/config").then(cfg => {
      if (!cfg.google_client_id || !card.isConnected) return;
      const s = el("script");
      s.src = "https://accounts.google.com/gsi/client";
      s.onload = () => {
        window.google.accounts.id.initialize({
          client_id: cfg.google_client_id,
          callback: async r => {
            try { await finish(await call("/auth/google", "POST", { credential: r.credential })); }
            catch (e) { msg.textContent = e.message; }
          }
        });
        window.google.accounts.id.renderButton(google, { theme: "filled_black", size: "large", text: "continue_with" });
      };
      document.head.appendChild(s);
    }).catch(() => { msg.textContent = "The AI server is offline (port 8010)."; });
  }

  /* square 256px photo, so it stays small */
  async function shrink(file) {
    const img = await createImageBitmap(file);
    const c = el("canvas"), side = Math.min(img.width, img.height);
    c.width = c.height = 256;
    c.getContext("2d").drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 256, 256);
    return c.toDataURL("image/jpeg", 0.85);
  }

  function paint(node, p) {
    node.textContent = p?.avatar ? "" : (p?.name?.[0] || "👤").toUpperCase();
    node.style.backgroundImage = p?.avatar ? `url("${p.avatar}")` : "";
  }

  const field = (title, input) => { const l = el("label", title); l.appendChild(input); return l; };
  const panel = (title, text, ...items) => {
    const s = el("section", "", "orvpanel");
    s.append(el("h3", title), el("p", text), ...items);
    return s;
  };

  async function profile() {
    if (!token) return loginScreen();
    let p;
    try { p = await call("/profile"); } catch (e) { return alert(e.message); }

    const photo = el("div", "", "orvphoto"), file = el("input"), name = el("input"), bio = el("textarea"), msg = el("p");
    paint(photo, p);
    file.type = "file"; file.accept = "image/*"; file.hidden = true;
    name.value = p.name; name.maxLength = 80;
        bio.value = p.bio; bio.maxLength = 150; bio.rows = 3; bio.style.resize = "none"; bio.placeholder = "Write your bio here (max 150 characters)...";
    const pick = el("button", "Upload photo"), save = el("button", "Save profile", "main");
    pick.onclick = () => file.click();
    file.onchange = async () => {
      try { p.avatar = await shrink(file.files[0]); paint(photo, p); msg.textContent = "Press Save profile to keep this photo."; }
      catch (e) { msg.textContent = "Could not read this image."; }
    };
    save.onclick = async () => {
      try {
        await call("/profile", "PUT", { name: name.value.trim() || p.name, bio: bio.value, avatar: p.avatar });
        p.name = name.value.trim() || p.name;
                paint(topButton, p); localStorage.setItem("orvUser", JSON.stringify(user = p));
        msg.textContent = "Profile saved.";
        window.orvantaRefreshWelcome?.();
      } catch (e) { msg.textContent = e.message; }
    };

    const cur = el("input"), next = el("input"), change = el("button", "Change password", "main"), pmsg = el("p");
    cur.type = next.type = "password";
    change.onclick = async () => {
      try {
        await call("/password", "PUT", { current: cur.value, new: next.value });
        cur.value = next.value = ""; pmsg.textContent = "Password changed.";
      } catch (e) { pmsg.textContent = next.value.length < 4 ? "New password needs at least 4 characters." : e.message; }
    };

    const out = el("button", "Log out", "main"), other = el("button", "Sign up / use another account"), back = el("button", "Back to chat");
    out.onclick = other.onclick = async () => {
      try { await queue; await call("/auth/logout", "POST"); } catch (e) {}
      forget(); location.reload();
    };
    back.onclick = close;

    close();
    box = el("div", "", "orvbox");
    const grid = el("div", "", "orvgrid"), left = el("div", "", "orvcol"), right = el("div", "", "orvcol");
    left.append(
      panel("Edit your profile", p.email, back),
      panel("Password", "Keep your account safe.", field("Current password", cur), field("New password", next), change, pmsg),
      panel("Account", "Leave or switch accounts.", out, other));
    right.append(panel("Profile details", "Your photo, name and bio.", photo, pick, file, field("Name", name), field("Bio", bio), save, msg));
    grid.append(left, right);
    box.appendChild(grid);
    document.body.appendChild(box);
  }

  let topButton = null;
  function setup() {
    const page = document.getElementById("oaiPage");
    const bar = page?.querySelector(".top");
    if (!bar) return;
    topButton = el("button", "👤");
    topButton.type = "button"; topButton.id = "orvProfile"; topButton.title = "Profile"; topButton.onclick = profile;
        page.appendChild(topButton);
    if (token) {
      paint(topButton, user);
            
call("/profile").then(p => {
  paint(topButton, p);
  localStorage.setItem("orvUser", JSON.stringify(user = p));

  window.orvantaRefreshWelcome?.();

}).catch(() => {});

    }
    let wasOpen = false;
    const check = () => {
      const open = page.classList.contains("is-open");
      if (open && !wasOpen && !token && !skipped) loginScreen();
      if (!open) close();
      wasOpen = open;
    };
    new MutationObserver(check).observe(page, { attributes: true, attributeFilter: ["class"] });
    check();
  }
  /* script.js AI page banata hai, is liye page load hone ke baad */
  document.addEventListener("DOMContentLoaded", () => setTimeout(setup));
})();