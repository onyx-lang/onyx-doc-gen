const target = document.querySelector("#target");
const internal = document.querySelector("#internal");
const input = document.querySelector("#package-search");
const results = document.querySelector(".search-results");
const search = new Fuse(window.PACKAGE_INDEX, {
    keys: ["name", "package", "description"], threshold: 0.35, ignoreLocation: true
});
function visible(targets, hidden) {
    return (!target.value || targets.includes(target.value)) && (!hidden || internal.checked);
}
function filter() {
    document.querySelectorAll("[data-targets]").forEach(el => {
        el.hidden = !visible(JSON.parse(el.dataset.targets), el.dataset.internal);
    });
    sessionStorage.setItem("onyx.target", target.value);
    sessionStorage.setItem("onyx.internal", String(internal.checked));
}
function reveal() {
    let id;
    try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
    const element = document.getElementById(id);
    const entry = element?.closest(".package-entry");
    if (!entry?.dataset.targets) return;
    if (entry.dataset.internal) internal.checked = true;
    if (!visible(JSON.parse(entry.dataset.targets), false)) target.value = "";
    filter();
    if (element.dataset.field) {
        for (const field of entry.querySelectorAll("[data-field]")) {
            if (field.dataset.field !== id || field.closest("[hidden]")) continue;
            field.closest("details").open = true;
            field.scrollIntoView();
            return;
        }
    }
    entry.scrollIntoView();
}
target.value = sessionStorage.getItem("onyx.target") || "";
internal.checked = sessionStorage.getItem("onyx.internal") === "true";
target.onchange = internal.onchange = filter;
filter();
reveal();
window.addEventListener("hashchange", reveal);
input.oninput = input.onfocus = () => {
    results.replaceChildren();
    if (input.value) for (const {item} of search.search(input.value)) {
        if (!visible(item.targets, item.internal)) continue;
        const li = document.createElement("li");
        for (const field of ["type", "name", "package"]) {
            const span = document.createElement("span");
            span.className = "search-result-" + (field === "type" ? "badge" : field);
            span.textContent = item[field];
            li.append(span);
        }
        li.onmousedown = e => { e.preventDefault(); location.href = item.url; };
        results.append(li);
        if (results.childElementCount === 12) break;
    }
    results.style.display = results.childElementCount ? "block" : "none";
};
input.onblur = () => { results.style.display = "none"; };
input.onkeydown = e => {
    if (e.key === "Escape") input.blur();
    if (e.key === "Enter") results.firstChild?.dispatchEvent(new MouseEvent("mousedown"));
};
document.querySelectorAll("pre.hljs code").forEach(el => hljs.highlightElement(el));
