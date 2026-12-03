const $ = (id) => document.getElementById(id);

const isHttpUrl = (url) => {
  try {
    const u = new URL(url);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch (_) {
    return false;
  }
};

function normalizeList(data) {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.data)) return data.data;
  if (data && Array.isArray(data.projects)) return data.projects;
  return [];
}

function fillProfile() {
  document.title = `${OWNER_NAME} | Backoffice`;
  $("logo").textContent = OWNER_NAME.split(" ")[0];
  $("hero-name").textContent = OWNER_NAME;
  $("about-text").textContent = OWNER_ABOUT;
  $("mail-link").href = `mailto:${OWNER_EMAIL}`;
  $("gh-link").href = OWNER_GITHUB;
  $("footer-text").textContent = `© ${new Date().getFullYear()} ${OWNER_NAME}. Hecho con HTML, CSS y JavaScript.`;

  SKILLS.forEach((s) => {
    const li = document.createElement("li");
    li.textContent = s;
    $("skills").append(li);
  });

  if (window.Typed) {
    new Typed("#typed", { strings: OWNER_ROLE, typeSpeed: 55, backSpeed: 30, backDelay: 1500, loop: true });
  } else {
    $("typed").textContent = OWNER_ROLE[0];
  }
}

/* Con un link de GitHub (repo) arma también el link de la página publicada, y al revés */
function projectLinks(repository) {
  if (!repository || !isHttpUrl(repository)) return [];
  const url = new URL(repository);
  const host = url.hostname.toLowerCase();
  const parts = url.pathname.split("/").filter(Boolean);

  if (host === "github.com" && parts.length >= 2) {
    const [user, repo] = parts;
    return [
      { label: "Ver página →", url: `https://${user.toLowerCase()}.github.io/${repo}/` },
      { label: "Código", url: `https://github.com/${user}/${repo}` }
    ];
  }
  if (host.endsWith(".github.io") && parts.length >= 1) {
    const user = host.replace(".github.io", "");
    return [
      { label: "Ver página →", url: repository },
      { label: "Código", url: `https://github.com/${user}/${parts[0]}` }
    ];
  }
  return [{ label: "Ver proyecto →", url: repository }];
}

function projectCard(p, i) {
  const card = document.createElement("article");
  card.className = "card";
  card.setAttribute("data-aos", "fade-up");
  card.setAttribute("data-aos-delay", String((i % 3) * 100));

  const num = document.createElement("span");
  num.className = "card__num";
  num.textContent = String(i + 1).padStart(2, "0");

  const title = document.createElement("h3");
  title.textContent = p.title || "Proyecto sin título";

  const desc = document.createElement("p");
  desc.textContent = p.description || "Sin descripción.";

  card.append(num, title, desc);

  if (Array.isArray(p.technologies) && p.technologies.length) {
    const tags = document.createElement("ul");
    tags.className = "chips chips--small";
    p.technologies.forEach((t) => {
      const li = document.createElement("li");
      li.textContent = t;
      tags.append(li);
    });
    card.append(tags);
  }

  const links = projectLinks(p.repository);
  if (links.length) {
    const actions = document.createElement("div");
    actions.className = "card__actions";
    links.forEach(({ label, url }) => {
      const a = document.createElement("a");
      a.className = "card__link";
      a.href = url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = label;
      actions.append(a);
    });
    card.append(actions);
  }
  return card;
}

async function loadProjects() {
  const status = $("status");
  const grid = $("projects");
  try {
    const res = await fetch(`${API_BASE}/publicProjects/${encodeURIComponent(ITSON_ID)}`);
    if (!res.ok) throw new Error(`Error ${res.status}`);
    const projects = normalizeList(await res.json());

    if (!projects.length) {
      status.textContent = "Aún no hay proyectos para mostrar.";
      return;
    }
    status.hidden = true;
    projects.forEach((p, i) => grid.append(projectCard(p, i)));
  } catch (_) {
    status.textContent = "No se pudieron cargar los proyectos. Intenta de nuevo más tarde.";
    status.classList.add("status--error");
  }
  if (window.AOS) AOS.refresh();
}

fillProfile();
if (window.AOS) AOS.init({ duration: 700, once: true, offset: 60 });
loadProjects();
