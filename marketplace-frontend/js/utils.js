function img(url) {

  if (!url) return "assets/images/default.png";

  if (url.startsWith("http")) return url;

  if (url.startsWith("/uploads")) {
    return `${CONFIG.API_URL}${url}`;
  }

  return `${CONFIG.API_URL}/uploads/${url}`;
}


