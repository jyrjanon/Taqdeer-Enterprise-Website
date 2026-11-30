// Handles images that fail to load, without inline "onerror" attributes
// (inline handlers would have to be allowed in the Content-Security-Policy).
// Loaded in <head> so it also catches images that fail very early.
document.addEventListener("error", function (e) {
  var el = e.target;
  if (!el || el.tagName !== "IMG") return;
  var fb = el.getAttribute("data-fallback");
  if (fb && !el.getAttribute("data-fell-back")) {       // 1st failure: try the backup (stock) photo
    el.setAttribute("data-fell-back", "1");
    el.src = fb;
  } else {                                              // still broken: hide it instead of showing a broken icon
    el.style.visibility = "hidden";
  }
}, true);
