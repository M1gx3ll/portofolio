const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector(".site-nav");

function closeMenu() {
  menuToggle.setAttribute("aria-expanded", "false");
  siteNav.classList.remove("is-open");
  document.body.classList.remove("menu-open");
}

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  siteNav.classList.toggle("is-open", !isOpen);
  document.body.classList.toggle("menu-open", !isOpen);
});

siteNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", closeMenu);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMenu();
});

const yearElement = document.querySelector("#year");
if (yearElement) yearElement.textContent = String(new Date().getFullYear());

const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

const ageElement = document.querySelector("#age");
if (ageElement) {
  const birthday = new Date(2013, 1, 20);
  const ageLabel = document.querySelector("#age-label");
  const updateAge = () => {
    const today = new Date();
    let age = today.getFullYear() - birthday.getFullYear();
    const birthdayNotReached = today.getMonth() < birthday.getMonth()
      || (today.getMonth() === birthday.getMonth() && today.getDate() < birthday.getDate());
    if (birthdayNotReached) age -= 1;
    ageElement.textContent = String(age);
    ageLabel.textContent = age === 1 ? "año" : "años";
  };
  updateAge();
  const scheduleAgeUpdate = () => {
    const now = new Date();
    const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    window.setTimeout(() => {
      updateAge();
      scheduleAgeUpdate();
    }, nextMidnight.getTime() - now.getTime());
  };
  scheduleAgeUpdate();
}

const githubUsername = "M1gx3ll";

async function fetchGitHubJson(url) {
  const response = await fetch(url, {
    headers: { Accept: "application/vnd.github+json" }
  });
  if (!response.ok) {
    const error = new Error(`GitHub respondió ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return response.json();
}

const repoGrid = document.querySelector("#repo-grid");
const repoStatus = document.querySelector("#repo-status");
const repoRefresh = document.querySelector("#repo-refresh");
if (repoGrid && repoStatus && repoRefresh) {
  let requestInProgress = false;

  function createRepoCard(repo) {
    const article = document.createElement("article");
    article.className = "repo-card";

    const top = document.createElement("div");
    top.className = "repo-card-top";
    const visibility = document.createElement("span");
    visibility.textContent = "REPOSITORIO PÚBLICO";
    const updated = document.createElement("span");
    updated.textContent = `ACTUALIZADO ${new Date(repo.updated_at).toLocaleDateString("es-MX")}`;
    top.append(visibility, updated);

    const title = document.createElement("h2");
    title.textContent = repo.name;
    const description = document.createElement("p");
    description.className = "repo-card-description";
    description.textContent = repo.description || "Sin descripción por ahora.";

    const bottom = document.createElement("div");
    bottom.className = "repo-card-bottom";
    const language = document.createElement("span");
    language.className = "repo-language";
    language.textContent = repo.language || "Código";
    const stars = document.createElement("span");
    stars.textContent = `★ ${repo.stargazers_count}`;
    const open = document.createElement("a");
    open.className = "repo-link-arrow";
    open.href = repo.html_url;
    open.target = "_blank";
    open.rel = "noopener noreferrer";
    open.setAttribute("aria-label", `Abrir el repositorio ${repo.name} en GitHub`);
    open.textContent = "↗";
    bottom.append(language, stars, open);

    article.append(top, title, description, bottom);
    return article;
  }

  async function refreshRepositories() {
    if (requestInProgress) return;
    requestInProgress = true;
    repoRefresh.disabled = true;
    repoStatus.textContent = "Consultando GitHub...";
    try {
      const repositories = await fetchGitHubJson(
        `https://api.github.com/users/${githubUsername}/repos?sort=updated&per_page=6`
      );
      repoGrid.replaceChildren();
      if (repositories.length === 0) {
        const empty = document.createElement("p");
        empty.className = "repo-status mono";
        empty.textContent = "AÚN NO HAY REPOSITORIOS PÚBLICOS. VISITA EL PERFIL EN GITHUB.";
        repoGrid.append(empty);
      } else {
        repositories.forEach((repo) => repoGrid.append(createRepoCard(repo)));
      }
      const updatedTime = new Date().toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" });
      repoStatus.textContent = `Actualizado ${updatedTime} · se renueva cada 5 minutos.`;
    } catch (error) {
      console.warn("No se pudieron actualizar los repositorios:", error);
      repoGrid.replaceChildren();
      const message = document.createElement("p");
      message.className = "repo-status mono";
      if (error.status === 404) {
        message.textContent = `NO SE ENCONTRÓ EL PERFIL PÚBLICO @${githubUsername}.`;
        repoStatus.textContent = "Perfil de GitHub no encontrado.";
      } else {
        message.textContent = "NO SE PUDIERON CARGAR LOS REPOSITORIOS. PRUEBA DE NUEVO MÁS TARDE.";
        repoStatus.textContent = "No se pudo actualizar desde GitHub.";
      }
      repoGrid.append(message);
    } finally {
      requestInProgress = false;
      repoRefresh.disabled = false;
    }
  }

  repoRefresh.addEventListener("click", refreshRepositories);
  refreshRepositories();
  window.setInterval(() => {
    if (document.visibilityState === "visible") refreshRepositories();
  }, 5 * 60 * 1000);
}

const githubAvatar = document.querySelector("#github-avatar");
const avatarFallback = document.querySelector("#avatar-fallback");
const githubBio = document.querySelector("#github-bio");
if (githubAvatar && avatarFallback && githubBio) {
  const githubName = document.querySelector("#github-name");
  let requestInProgress = false;

  async function refreshGitHubBio() {
    if (requestInProgress) return;
    requestInProgress = true;
    try {
      const profile = await fetchGitHubJson(`https://api.github.com/users/${githubUsername}`);
      githubAvatar.src = profile.avatar_url;
      githubAvatar.hidden = false;
      avatarFallback.hidden = true;
      githubBio.textContent = profile.bio || "Este perfil todavía no tiene una bio pública.";
      if (githubName) githubName.textContent = profile.name || profile.login;
    } catch (error) {
      console.warn("No se pudo actualizar el perfil de GitHub:", error);
      githubAvatar.hidden = true;
      avatarFallback.hidden = false;
      githubBio.textContent = error.status === 404
        ? "No se encontró el perfil público de GitHub."
        : "No se pudo cargar la bio de GitHub. Inténtalo más tarde.";
    } finally {
      requestInProgress = false;
    }
  }

  githubAvatar.addEventListener("error", () => {
    githubAvatar.hidden = true;
    avatarFallback.hidden = false;
  });
  refreshGitHubBio();
  window.setInterval(() => {
    if (document.visibilityState === "visible") refreshGitHubBio();
  }, 5 * 60 * 1000);
}

const forumLaunch = document.querySelector("#forum-launch");
if (forumLaunch) {
  const forumStatus = document.querySelector("#forum-host-status");
  const configuredForumUrl = window.FLARUM_URL;
  if (typeof configuredForumUrl === "string" && configuredForumUrl.trim()) {
    try {
      const forumUrl = new URL(configuredForumUrl);
      if (forumUrl.protocol !== "https:") throw new Error("Flarum debe servirse mediante HTTPS.");
      forumLaunch.href = forumUrl.href;
      forumLaunch.hidden = false;
      forumStatus.querySelector("p").textContent = "El foro ya tiene una instancia configurada. Entra para ver las conversaciones y participar.";
    } catch (error) {
      forumStatus.querySelector("p").textContent = error.message;
    }
  }
}
