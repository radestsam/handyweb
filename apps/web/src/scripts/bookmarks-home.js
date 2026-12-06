// Shows the bookmarked tools on the home page. It runs inline right after the
// empty list, before the first paint, so the popular tools below do not move.
// It reads the tool ids in `handyweb:bookmarks` (see bookmarks.ts) and the
// titles in the JSON next to the list. The CSP allows it by its SHA-256 hash.
(function () {
    var section = document.querySelector("[data-bookmarks]");
    var data = document.querySelector("[data-bookmark-tools]");
    if (!section || !data) return;
    var ids = [];
    try {
        ids = JSON.parse(localStorage.getItem("handyweb:bookmarks") || "[]");
    } catch {
        return;
    }
    if (!Array.isArray(ids)) return;
    var tools = JSON.parse(data.textContent || "{}");
    var list = section.querySelector("ul");
    var row = section.querySelector("template");
    var shown = 0;
    for (var i = 0; i < ids.length; i += 1) {
        var tool = Object.prototype.hasOwnProperty.call(tools, ids[i]) ? tools[ids[i]] : null;
        if (!tool || !list || !row) continue;
        var item = row.content.firstElementChild.cloneNode(true);
        var link = item.querySelector("a");
        link.href = tool.href;
        item.querySelector("[data-title]").textContent = tool.title;
        item.querySelector("[data-description]").textContent = tool.description;
        list.appendChild(item);
        shown += 1;
    }
    if (shown > 0) section.hidden = false;
})();
