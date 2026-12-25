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

const here = location.pathname.split("/").pop() || "index.html";
const pages = sections.flatMap(([, list]) => list);

const nav = document.querySelector("nav");
const home = nav.querySelector("a");
home.className = "home";
nav.replaceChildren(home);
const search = document.createElement("input");
search.type = "search";
search.placeholder = "Find a page";
search.setAttribute("aria-label", "Find a page");
nav.append(search);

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
  const wanted = search.value.toLowerCase().split(/\s+/).filter(Boolean);
  for (const section of nav.querySelectorAll("section")) {
    let any = false;
    for (const item of section.querySelectorAll("li")) {
      item.hidden = !wanted.every((word) => item.dataset.words.includes(word));
      any ||= !item.hidden;
    }
    section.hidden = !any;
  }
});
search.addEventListener("keydown", (event) => {
  if (event.key === "Enter") nav.querySelector("li:not([hidden]) a")?.click();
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
