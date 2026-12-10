import "@supersoniks/concorde/core/components/ui/theme/theme";
import "../src/addons/interactive";

const grid = document.getElementById("grid")!;
const log = document.getElementById("log")!;
const slots = ["Lundi · 9 h", "Mardi · 9 h", "Mercredi · 9 h", "Lundi · 10 h", "Mardi · 10 h", "Mercredi · 10 h"];
let at = 0;
const occupied = 4;

function render(): void {
  grid.innerHTML = "";
  slots.forEach((label, i) => {
    const drop = document.createElement("sonic-drop");
    drop.setAttribute("drop-id", String(i));
    drop.setAttribute("group", "agenda");
    drop.setAttribute("label", label);
    if (i === occupied) {
      drop.toggleAttribute("disabled", true);
      drop.setAttribute("disabled-label", "Créneau de Paul");
      drop.innerHTML = `<div class="card full">Paul</div>`;
    }
    if (i === at) {
      drop.innerHTML = `<sonic-drag drag-id="carte" group="agenda" origin="${i}" label="Interview métier" style="height:100%"><div class="card" id="carte">Interview métier</div></sonic-drag>`;
    }
    grid.appendChild(drop);
  });
}
render();
document.addEventListener("sonic-drop", (e) => {
  const { to } = (e as CustomEvent).detail;
  at = Number(to);
  log.textContent = `Déposé sur ${slots[at]}`;
  render();
});
document.addEventListener("click", (e) => {
  if ((e.target as Element).closest?.("#carte")) log.textContent = "Clic (sans glisser)";
});
