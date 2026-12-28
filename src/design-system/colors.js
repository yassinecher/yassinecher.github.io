// The tokens as plain hex values, for what is drawn on a canvas. Colours are mixed in tokens.css and
// nowhere else, so they are read back from the page.

let pen;
const hexOf = (color) => {
  pen ??= Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
  pen.fillStyle = color;
  pen.fillRect(0, 0, 1, 1);
  return `#${[...pen.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => v.toString(16).padStart(2, "0")).join("")}`;
};

/** { sheet: "#8f3a1c", … } as they are inside `element`, or under a `light` of their own. */
export function readColors(names, { element = document.body, light } = {}) {
  const probe = document.createElement("i");
  probe.hidden = true;
  if (light) {
    probe.dataset.light = "";
    probe.style.setProperty("--light", light);
  }
  element.append(probe);
  const colors = Object.fromEntries(
    names.map((name) => {
      probe.style.color = `var(--color-${name})`;
      return [name, hexOf(getComputedStyle(probe).color)];
    })
  );
  probe.remove();
  return colors;
}
