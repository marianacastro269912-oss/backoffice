requireAuth();

const list = document.getElementById("projects");
const empty = document.getElementById("empty");
const msg = document.getElementById("msg");
const dialog = document.getElementById("project-dialog");
const form = document.getElementById("project-form");
const dialogTitle = document.getElementById("dialog-title");
const formMsg = document.getElementById("form-msg");
const saveBtn = form.querySelector("button[type=submit]");

let projects = [];
let editingId = null;

const getId = (p) => p._id ?? p.id;
const splitList = (text) => text.split(",").map((t) => t.trim()).filter(Boolean);

function normalizeList(data) {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.data)) return data.data;
  if (data && Array.isArray(data.projects)) return data.projects;
  return [];
}

function isHttpUrl(url) {
  try {
    const u = new URL(url);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch (_) {
    return false;
  }
}

function render() {
  list.replaceChildren();
  empty.hidden = projects.length > 0;

  projects.forEach((p) => {
    const card = document.createElement("article");
    card.className = "project";

    const title = document.createElement("h3");
    title.textContent = p.title || "(sin título)";

    const desc = document.createElement("p");
    desc.textContent = p.description || "Sin descripción.";

    card.append(title, desc);

    if (Array.isArray(p.technologies) && p.technologies.length) {
      const tags = document.createElement("div");
      tags.className = "tags";
      p.technologies.forEach((t) => {
        const tag = document.createElement("span");
        tag.className = "tag";
        tag.textContent = t;
        tags.append(tag);
      });
      card.append(tags);
    }

    if (p.repository && isHttpUrl(p.repository)) {
      const link = document.createElement("a");
      link.className = "project__link";
      link.href = p.repository;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Ver repositorio";
      card.append(link);
    }

    const actions = document.createElement("div");
    actions.className = "project__actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "btn btn--ghost";
    editBtn.textContent = "Actualizar";
    editBtn.addEventListener("click", () => editProject(p));

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "btn btn--danger";
    delBtn.textContent = "Eliminar";
    delBtn.addEventListener("click", () => removeProject(p));

    actions.append(editBtn, delBtn);
    card.append(actions);
    list.append(card);
  });
}

async function loadProjects() {
  try {
    const data = await apiFetch("/projects", { auth: true });
    projects = normalizeList(data);
    render();
  } catch (err) {
    showMessage(msg, err.message);
  }
}

async function editProject(project) {
  try {
    const data = await apiFetch(`/projects/${getId(project)}`, { auth: true });
    openDialog((data && (data.data || data.project)) || data);
  } catch (err) {
    showMessage(msg, err.message);
  }
}

function openDialog(project = null) {
  editingId = project ? getId(project) : null;
  dialogTitle.textContent = project ? "Actualizar proyecto" : "Agregar proyecto";
  form.elements["title"].value = project ? project.title || "" : "";
  form.description.value = project ? project.description || "" : "";
  form.technologies.value = project && Array.isArray(project.technologies) ? project.technologies.join(", ") : "";
  form.repository.value = project ? project.repository || "" : "";
  showMessage(formMsg, "");
  dialog.showModal();
  form.elements["title"].focus();
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  saveBtn.disabled = true;

  const body = {
    title: form.elements["title"].value.trim(),
    description: form.description.value.trim(),
    technologies: splitList(form.technologies.value)
  };
  const repo = form.repository.value.trim();
  if (repo) body.repository = repo;

  try {
    if (editingId) {
      await apiFetch(`/projects/${editingId}`, { method: "PUT", body, auth: true });
    } else {
      await apiFetch("/projects", { method: "POST", body, auth: true });
    }
    dialog.close();
    showMessage(msg, "");
    await loadProjects();
  } catch (err) {
    showMessage(formMsg, err.message);
  } finally {
    saveBtn.disabled = false;
  }
});

async function removeProject(project) {
  if (!confirm(`¿Eliminar el proyecto "${project.title}"?`)) return;
  try {
    await apiFetch(`/projects/${getId(project)}`, { method: "DELETE", auth: true });
    await loadProjects();
  } catch (err) {
    showMessage(msg, err.message);
  }
}

document.getElementById("add-btn").addEventListener("click", () => openDialog());
document.getElementById("cancel-btn").addEventListener("click", () => dialog.close());
document.getElementById("logout").addEventListener("click", (e) => {
  e.preventDefault();
  logout();
});

loadProjects();
