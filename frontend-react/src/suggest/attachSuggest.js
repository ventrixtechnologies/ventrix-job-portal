import "./suggest.css";

const MAX_SHOWN = 8;
let listCount = 0;

function rank(option, query) {
  const text = option.toLowerCase();
  if (text.startsWith(query)) return 0;
  if (text.split(/[\s,/.()-]+/).some((word) => word.startsWith(query))) return 1;
  if (text.includes(query)) return 2;
  return -1;
}

// Shows matching suggestions under a plain text box as the person types.
// They can still type anything; picking a suggestion just fills it in.
// onPick(value) runs after a pick, e.g. to add a skill straight away.
// Returns a function that removes the suggestions again.
export function attachSuggest(input, suggestions, { onPick, exclude } = {}) {
  if (!input) return () => {};

  // The list lives on <body>, so the page's own markup is never changed.
  const list = document.createElement("ul");
  const listId = `sg-list-${++listCount}`;
  list.id = listId;
  list.className = "sg-list";
  list.setAttribute("role", "listbox");
  list.hidden = true;
  document.body.appendChild(list);

  function place() {
    const rect = input.getBoundingClientRect();
    const below = window.innerHeight - rect.bottom - 12;
    const above = rect.top - 12;
    // Open upwards when the box is near the bottom of the screen.
    const up = below < 200 && above > below;
    const room = Math.max(120, Math.min(280, (up ? above : below) - 6));
    list.style.maxHeight = `${room}px`;
    list.style.left = `${rect.left}px`;
    list.style.width = `${rect.width}px`;
    if (up) {
      list.style.top = "auto";
      list.style.bottom = `${window.innerHeight - rect.top + 6}px`;
    } else {
      list.style.bottom = "auto";
      list.style.top = `${rect.bottom + 6}px`;
    }
  }

  input.setAttribute("autocomplete", "off");
  input.setAttribute("role", "combobox");
  input.setAttribute("aria-autocomplete", "list");
  input.setAttribute("aria-controls", listId);
  input.setAttribute("aria-expanded", "false");

  let matches = [];
  let active = -1;

  function close() {
    list.hidden = true;
    active = -1;
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
  }

  function paint() {
    [...list.children].forEach((item, index) => {
      const on = index === active;
      item.classList.toggle("is-active", on);
      item.setAttribute("aria-selected", on ? "true" : "false");
      if (on) {
        input.setAttribute("aria-activedescendant", item.id);
        item.scrollIntoView({ block: "nearest" });
      }
    });
  }

  function update() {
    const query = input.value.trim().toLowerCase();
    const skip = new Set((exclude?.() || []).map((value) => String(value).toLowerCase()));
    matches = query
      ? suggestions
          .map((option) => ({ option, score: rank(option, query) }))
          .filter(
            (item) =>
              item.score >= 0 &&
              item.option.toLowerCase() !== query &&
              !skip.has(item.option.toLowerCase())
          )
          .sort((a, b) => a.score - b.score || a.option.length - b.option.length)
          .slice(0, MAX_SHOWN)
          .map((item) => item.option)
      : [];

    list.replaceChildren(
      ...matches.map((option, index) => {
        const item = document.createElement("li");
        item.id = `${listId}-${index}`;
        item.setAttribute("role", "option");
        item.textContent = option;
        // mousedown, so the pick happens before the box loses focus.
        item.addEventListener("mousedown", (event) => {
          event.preventDefault();
          choose(option);
        });
        return item;
      })
    );
    active = -1;
    list.hidden = matches.length === 0;
    if (!list.hidden) place();
    input.setAttribute("aria-expanded", matches.length ? "true" : "false");
  }

  let picking = false;

  function choose(option) {
    input.value = option;
    // Tell the page the value changed, without reopening the list.
    picking = true;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    picking = false;
    close();
    input.focus();
    onPick?.(option);
  }

  function onKeyDown(event) {
    if (list.hidden) {
      if (event.key === "ArrowDown") {
        update();
        if (matches.length) {
          active = 0;
          paint();
          event.preventDefault();
        }
      }
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      active = (active + 1) % matches.length;
      paint();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      active = active <= 0 ? matches.length - 1 : active - 1;
      paint();
    } else if (event.key === "Enter" && active >= 0) {
      event.preventDefault();
      event.stopImmediatePropagation();
      choose(matches[active]);
    } else if (event.key === "Escape") {
      close();
    } else if (event.key === "Tab" && active >= 0) {
      choose(matches[active]);
    }
  }

  const onInput = () => {
    if (!picking) update();
  };
  const onBlur = () => setTimeout(close, 120);
  const onFocus = () => {
    if (input.value.trim()) update();
  };

  const onMove = () => {
    if (!list.hidden) place();
  };
  // Remove the list if the page is closed while it is open.
  const gone = new MutationObserver(() => {
    if (!input.isConnected) cleanup();
  });
  gone.observe(document.body, { childList: true, subtree: true });

  input.addEventListener("input", onInput);
  window.addEventListener("scroll", onMove, true);
  window.addEventListener("resize", onMove);
  input.addEventListener("keydown", onKeyDown, true);
  input.addEventListener("blur", onBlur);
  input.addEventListener("focus", onFocus);

  function cleanup() {
    gone.disconnect();
    input.removeEventListener("input", onInput);
    input.removeEventListener("keydown", onKeyDown, true);
    input.removeEventListener("blur", onBlur);
    input.removeEventListener("focus", onFocus);
    window.removeEventListener("scroll", onMove, true);
    window.removeEventListener("resize", onMove);
    list.remove();
  }

  return cleanup;
}
