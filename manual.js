// The list of pages, in reading order. Each page gets its sidebar, search and
// "next" links from it; index.html lists them again for those without scripts.
const sections = [
  ["Get started", [
    ["install.html", "Install and run", "zig vulkan download build requirements"],
    ["editor-tour.html", "A tour of the editor", "hierarchy inspector assets viewport play"],
    ["first-scene.html", "1. Your first scene", "ground sun light camera player game.json"],
    ["first-script.html", "2. Your first script", "luau move walk jump keys"],
    ["coins.html", "3. Coins, score and sound", "trigger message despawn text win"],
    ["share.html", "4. Look and share", "environment sky export build package"],
  ]],
  ["Tutorials", [
    ["tutorial-tower.html", "Knock down a tower", "physics explode rigid body crates mouse"],
    ["tutorial-enemy.html", "An enemy that finds you", "ai path findPath chase collision"],
    ["tutorial-menu.html", "A pause menu", "button slider volume save"],
    ["tutorial-character.html", "An animated character", "gltf glb blender model animator clip"],
    ["tutorial-vr.html", "A room in VR", "headset openxr hands grab"],
  ]],
  ["Manual", [
    ["scenes.html", "Scenes and entities", "component parent transform prefab spawn"],
    ["scripting.html", "Scripting", "luau callback event require reload types"],
    ["input.html", "Input", "keyboard mouse gamepad axis"],
    ["physics.html", "Physics", "collider joint vehicle character trigger raycast"],
    ["looks.html", "Light and materials", "pbr shadow sky fog bloom texture particles"],
    ["models.html", "Models and animation", "gltf ragdoll morph layer states attachment"],
    ["sound.html", "Sound", "wav audio_source pitch gain"],
    ["interface.html", "Text, menus and saves", "drawText button save load"],
    ["vr.html", "VR", "openxr tracked controller"],
    ["problems.html", "When something is wrong", "error help troubleshooting limits"],
  ]],
  ["Reference", [
    ["components.html", "Components", "properties defaults"],
    ["functions.html", "Script functions", "api entity"],
    ["events.html", "Events", "collision trigger message damaged death"],
    ["files.html", "Files and commands", "game.json pbr scene states zig build"],
  ]],
];

// Some sites leave .html out of the address.
const here = (location.pathname.split("/").pop() || "index").replace(/(\.html)?$/, ".html");
const pages = sections.flatMap(([, list]) => list);

const nav = document.querySelector("nav");
const home = nav.querySelector("a");
home.className = "home";
nav.replaceChildren(home);
const search = document.createElement("input");
search.type = "search";
search.placeholder = "Search the manual";
search.setAttribute("aria-label", "Search the manual");
nav.append(search);

// Functions, components and headings that fit, above the pages that do.
const results = document.createElement("ul");
results.className = "results";
results.hidden = true;
nav.append(results);
const most = 12;
// Without search.js the pages are still found.
const named = typeof places === "undefined" ? [] : places;
const nothing = document.createElement("p");
nothing.textContent = "Nothing found.";
nothing.hidden = true;
nav.append(nothing);

// Zero for no fit; a name that begins with what was typed comes first.
function fit(place, wanted) {
  const name = place[0].toLowerCase();
  const all = `${name} ${place[2].toLowerCase()}`;
  if (!wanted.every((word) => all.includes(word)) || !wanted.some((word) => name.includes(word))) return 0;
  if (name === wanted.join(" ")) return 4;
  // findPath is find and path.
  const parts = place[0].split(/[^A-Za-z0-9]+|(?=[A-Z])/).map((part) => part.toLowerCase());
  return name.startsWith(wanted[0]) ? 3 : parts.some((part) => part.startsWith(wanted[0])) ? 2 : 1;
}

function show(wanted) {
  const best = wanted.join("").length < 2 ? [] : named
    .map((place) => [fit(place, wanted), place])
    .filter(([rank]) => rank > 0)
    .sort(([a], [b]) => b - a)
    .slice(0, most);
  results.replaceChildren(...best.map(([, [name, target, page]]) => {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = target;
    link.textContent = name;
    const where = document.createElement("small");
    where.textContent = page;
    link.append(where);
    item.append(link);
    return item;
  }));
  results.hidden = best.length === 0;
}

for (const [name, list] of sections) {
  const section = document.createElement("section");
  const title = document.createElement("h2");
  title.textContent = name;
  const items = document.createElement("ul");
  for (const [file, label, words] of list) {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = file;
    link.textContent = label;
    if (file === here) link.setAttribute("aria-current", "page");
    item.dataset.words = `${label} ${words} ${name}`.toLowerCase();
    item.append(link);
    items.append(item);
  }
  section.append(title, items);
  nav.append(section);
}
nav.querySelector("[aria-current]")?.scrollIntoView({ block: "nearest" });

search.addEventListener("input", () => {
  // entity.walkTo( is walkTo.
  const wanted = search.value.toLowerCase().replace(/\bentity\./g, "").split(/[\s()]+/).filter(Boolean);
  show(wanted);
  for (const section of nav.querySelectorAll("section")) {
    let any = false;
    for (const item of section.querySelectorAll("li")) {
      item.hidden = !wanted.every((word) => item.dataset.words.includes(word));
      any ||= !item.hidden;
    }
    section.hidden = !any;
  }
  nothing.hidden = !results.hidden || nav.querySelector("section:not([hidden])") !== null;
});
// A place on this page: close the list of a narrow screen first, as it moves the text.
nav.addEventListener("click", (event) => {
  if (event.target.closest("li a")) nav.classList.remove("open");
});
addEventListener("hashchange", () => nav.classList.remove("open"));
search.addEventListener("keydown", (event) => {
  if (event.key === "Enter") nav.querySelector("ul:not([hidden]) > li:not([hidden]) a")?.click();
});
// As on other sites, a slash goes to the search.
document.addEventListener("keydown", (event) => {
  if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey || event.target === search) return;
  event.preventDefault();
  nav.classList.add("open");
  search.focus();
});

// On a narrow screen the title opens and closes the list.
home.addEventListener("click", (event) => {
  if (!matchMedia("(max-width: 760px)").matches) return;
  event.preventDefault();
  nav.classList.toggle("open");
});

for (const block of document.querySelectorAll("pre")) {
  const button = document.createElement("button");
  button.className = "copy";
  button.textContent = "Copy";
  button.addEventListener("click", async () => {
    await navigator.clipboard.writeText(block.querySelector("code").textContent);
    button.textContent = "Copied";
    setTimeout(() => (button.textContent = "Copy"), 1200);
  });
  block.append(button);
}

const at = pages.findIndex(([file]) => file === here);
if (at >= 0) {
  const steps = document.createElement("div");
  steps.className = "steps";
  for (const [page, text] of [[pages[at - 1], "← "], [pages[at + 1], ""]]) {
    const link = document.createElement(page ? "a" : "span");
    if (page) {
      link.href = page[0];
      link.textContent = text ? text + page[1] : `${page[1]} →`;
    }
    steps.append(link);
  }
  document.querySelector("main").append(steps);
}
