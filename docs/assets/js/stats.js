(function () {
  const EXTENSION_ID = "ebpikpmmnpjmlcpanakfcgchkdjaanmm";
  const SHIELDS_BASE = `https://img.shields.io/chrome-web-store`;
  const USERS_PATTERN = /^\d{1,3}(?:[.,]\d{1,2})?[km]?$/i;
  const RATING_PATTERN = /^([1-5](?:\.\d{1,2})?)\/5$/;

  async function fetchShieldValue(metric) {
    const response = await fetch(
      `${SHIELDS_BASE}/${metric}/${EXTENSION_ID}.json`
    );
    if (!response.ok) {
      throw new Error(`shields.io request failed for ${metric}`);
    }
    const data = await response.json();
    if (typeof data.value !== "string") {
      throw new Error(`shields.io returned no value for ${metric}`);
    }
    return data.value.trim();
  }

  async function updateUsers() {
    const el = document.getElementById("stat-users");
    if (!el) return;
    const value = await fetchShieldValue("users");
    if (!USERS_PATTERN.test(value)) {
      throw new Error(`unexpected users value "${value}"`);
    }
    el.textContent = `${value.toUpperCase()}+`;
  }

  async function updateRating() {
    const el = document.getElementById("stat-rating");
    if (!el) return;
    const value = await fetchShieldValue("rating");
    const match = value.match(RATING_PATTERN);
    if (!match) {
      throw new Error(`unexpected rating value "${value}"`);
    }
    el.textContent = `${match[1]}★`;
  }

  updateUsers().catch(error =>
    console.warn("YouTube Hider: keeping the default users count", error)
  );
  updateRating().catch(error =>
    console.warn("YouTube Hider: keeping the default rating", error)
  );
})();
