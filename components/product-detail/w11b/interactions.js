// Scoped interaction port of the W11B prototype.
import {
  w11bColumns as columns,
  w11bName as name,
  w11bMatches as match,
  w11bBelow as low,
} from "@/lib/product-detail/w11b";

// The prototype's DOM rendering uses only numeric model data and escaped labels.
const escape = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[c],
  );

/** @param {HTMLElement} root @param {import("@/lib/product-detail/w11b").W11bContent} content */
export function bindW11bInteractions(root, content) {
  const controller = new AbortController();
  const { signal } = controller;
  const $ = (s) => root.querySelector(s),
    all = (s) => Array.from(root.querySelectorAll(s));
  const { media } = content;
  const win = root.ownerDocument.defaultView;
  const doc = root.ownerDocument;
  const restoreFocus = new WeakMap();
  function openDialog(dialog, trigger) {
    restoreFocus.set(dialog, trigger);
    dialog.showModal();
    dialog.querySelector(".close").focus({ preventScroll: true });
  }
  const pressed = (el, v) => el.setAttribute("aria-pressed", String(v));
  const label = (n) => String(n).padStart(2, "0");
  const wrap = (i, len) => (i + len) % len;
  const updatePic = (el) => {
    let m = el.querySelector("img");
    if (m) m.loading = "eager";
  };
  // Match the site's global and in-page navigation.
  const toc = $("#toc"),
    menu = $("#anchor");
  const setMenu = (open) => {
    toc.setAttribute("aria-expanded", String(open));
    menu.classList.toggle("shown", open);
  };
  toc.onclick = () => setMenu(!menu.classList.contains("shown"));
  doc.addEventListener(
    "click",
    (e) => {
      if (
        !toc.contains(e.target) &&
        (!menu.contains(e.target) || e.target.closest?.("a"))
      )
        setMenu(false);
    },
    { signal },
  );
  const anchors = all("#anchor a");
  let atSection = -1;
  function follow() {
    let current = 0;
    anchors.forEach((a, i) => {
      if (
        $(a.hash).getBoundingClientRect().top <
        parseFloat(win.getComputedStyle($(".bar")).top) +
          $(".bar").offsetHeight +
          32
      )
        current = i;
    });
    if (atSection === current) return;
    atSection = current;
    anchors.forEach((a, i) =>
      i === current
        ? a.setAttribute("aria-current", "location")
        : a.removeAttribute("aria-current"),
    );
  }
  win.addEventListener("scroll", follow, { passive: true, signal });
  follow();
  function swipe(el, step) {
    let x = 0,
      y = 0;
    el.addEventListener(
      "touchstart",
      (e) => {
        x = e.touches[0].clientX;
        y = e.touches[0].clientY;
      },
      { passive: true, signal },
    );
    el.addEventListener(
      "touchend",
      (e) => {
        const dx = e.changedTouches[0].clientX - x,
          dy = e.changedTouches[0].clientY - y;
        if (Math.abs(dx) > 52 && Math.abs(dx) > 1.8 * Math.abs(dy))
          step(dx > 0 ? -1 : 1);
      },
      { passive: true, signal },
    );
  }
  function slider(prefix, frames, nav, gesture) {
    const lists = frames.map((s) => all(s)),
      items = nav ? all(nav) : [],
      n = lists[0].length;
    let at = 0;
    function set(i) {
      at = wrap(i, n);
      lists.forEach((list) =>
        list.forEach((e, j) => {
          e.hidden = j !== at;
          if (j === at) updatePic(e);
        }),
      );
      items.forEach((e, j) => pressed(e, j === at));
      $("#" + prefix + "Count").textContent = label(at + 1) + " / " + label(n);
    }
    $("#" + prefix + "Next").onclick = () => set(at + 1);
    $("#" + prefix + "Prev").onclick = () => set(at - 1);
    items.forEach((e, j) => (e.onclick = () => set(j)));
    swipe($(gesture), (delta) => set(at + delta));
    $(gesture).addEventListener(
      "keydown",
      (e) => {
        if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
        e.preventDefault();
        const focus = lists[0][at].contains(doc.activeElement);
        set(at + (e.key === "ArrowRight" ? 1 : -1));
        if (focus) lists[0][at].focus({ preventScroll: true });
      },
      { signal },
    );
  }
  slider("hero", [".angles button"], null, ".angles");
  slider(
    "part",
    [".detailPic button", "#machineCopy article"],
    "#parts button",
    ".detailPic",
  );
  slider(
    "case",
    ["#caseBack>div", "#caseText article"],
    "#caseNav button",
    ".industry",
  );
  $("#zoomMachine").onclick = () =>
    openGallery($(".angles button:not([hidden])"), $("#zoomMachine"));
  const tabs = all(".tabs button"),
    works = all("#gallery .work"),
    expand = $("#allWork");
  let cat = 0,
    opened = false;
  function filterSamples(i, more = false) {
    cat = i;
    opened = more;
    tabs.forEach((t, j) => pressed(t, i === j));
    works.forEach((w, j) => {
      w.hidden = cat ? Number(w.dataset.cat) !== i : !more && j > 3;
    });
    expand.hidden = i !== 0;
    expand.setAttribute("aria-expanded", String(more));
    expand.querySelector("span").textContent = more
      ? "Show fewer"
      : "View all 10 samples";
    $("#gallery").classList.toggle("all", more);
  }
  tabs.forEach((b, i) => (b.onclick = () => filterSamples(i)));
  expand.onclick = () => {
    filterSamples(0, !opened);
    if (win.innerWidth < 761) $("#material-versatility").scrollIntoView();
  };
  const viewer = $("#viewer"),
    compare = $("#compare");
  let sequence = [],
    index = 0;
  function zoom(step = 0) {
    index = wrap(index + step, sequence.length);
    const b = sequence[index],
      set = b.dataset.set,
      n = +b.dataset.no;
    const item = media[set][n];
    const pic = b.querySelector("img");
    $("#bigPicture").src = pic.src;
    $("#bigPicture").alt = pic.alt;
    $("#zoomTitle").textContent = item.title;
    $("#zoomText").textContent = item.caption || "";
    $("#zoomCount").textContent =
      label(index + 1) + " / " + label(sequence.length);
  }
  function openGallery(b, trigger) {
    sequence = all('.enlarge[data-set="' + b.dataset.set + '"]').filter(
      (x) => x.dataset.set !== "work" || !cat || +x.dataset.cat === cat,
    );
    index = sequence.indexOf(b);
    zoom();
    openDialog(viewer, trigger);
  }
  all(".enlarge").forEach((b) => (b.onclick = () => openGallery(b, b)));
  $("#zoomNext").onclick = () => zoom(1);
  $("#zoomPrev").onclick = () => zoom(-1);
  swipe($("#zoomPic"), zoom);
  all("dialog").forEach((d) => {
    d.querySelector(".close").onclick = () => d.close();
    d.addEventListener(
      "click",
      (e) => {
        const r = d.getBoundingClientRect();
        if (
          e.target === d &&
          (e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom)
        )
          d.close();
      },
      { signal },
    );
    d.addEventListener(
      "close",
      () => restoreFocus.get(d)?.focus({ preventScroll: true }),
      { signal },
    );
  });
  doc.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape") setMenu(false);
      if (viewer.open && ["ArrowLeft", "ArrowRight"].includes(e.key)) {
        e.preventDefault();
        zoom(e.key === "ArrowRight" ? 1 : -1);
      }
    },
    { signal },
  );
  // Model selection and simultaneous dimensional checks.
  // Capacity is matched on one row at a time. Diameter is advisory.
  const { spec } = content;
  const f = $("#rangeFilter"),
    fit = $("#fit"),
    rq = $("#request");
  const find = (id) => spec.find((c) => c.id === id);
  const sample = find("6x2000");
  const buttons = all("#specTable button[data-size]");
  const keys = ["thickness", "width", "diameter"];
  const read = (form) =>
    keys.map((k) => form.elements.namedItem(k).valueAsNumber);
  const msg =
    "Below the listed minimum diameter at full load. Please send your drawing for review.";
  let chosen = sample,
    checked = null,
    asked = null,
    carried = null;
  function setChoice(c) {
    chosen = c;
    buttons.forEach((b) => {
      const row = b.closest("tr"),
        sel = c?.id === b.dataset.size;
      pressed(b, sel);
      row.classList.toggle("focus", sel);
      b.disabled = !match(find(b.dataset.size), checked);
      row.classList.toggle("unavailable", b.disabled);
    });
    const btn = $("#quoteModel");
    btn.firstChild.textContent = c
      ? "Quote this model "
      : "Share your drawing ";
    $("#selected").innerHTML = c
      ? `<p class="tag"><i></i>Selected model</p><h3>${escape(name(c))}</h3><dl><div><dt>Min. diameter at full load</dt><dd>${c.minDiameter} mm</dd></div><div><dt>Motor power</dt><dd>${c.power} kW</dd></div></dl>${low(c, checked) ? '<p class="notice">' + msg + "</p>" : ""}`
      : "<h3>Send a drawing</h3><p>Include your material grade, target curve and production quantity in the inquiry.</p>";
  }
  function setInquiry(c, carry = false) {
    asked = c;
    $("#rqName").textContent = name(c);
    $("#clearModel").hidden = !c;
    if (carry && checked) {
      keys.forEach((k, i) => {
        rq.elements.namedItem(k).value = Number.isFinite(checked[i])
          ? checked[i]
          : "";
      });
      carried = checked.slice();
    }
    verify();
  }
  function verify() {
    const d = read(rq),
      warning =
        asked &&
        (d[0] > asked.thickness || d[1] > asked.width
          ? "The plate exceeds the selected model’s listed thickness or width."
          : low(asked, d)
            ? msg
            : "");
    $("#rqWarning").hidden = !warning;
    $("#rqWarning").textContent = warning || "";
    return warning;
  }
  function clearCarried() {
    if (carried)
      keys.forEach((k, i) => {
        const box = rq.elements.namedItem(k);
        if (box.valueAsNumber === carried[i]) box.value = "";
      });
    carried = null;
  }
  function apply(dimensions) {
    checked = dimensions;
    const ok = spec.filter((c) => match(c, checked));
    fit.className = checked ? (ok.length ? "found" : "miss") : "";
    fit.textContent = checked
      ? ok.length
        ? (ok.length === 1 ? "1 model matches" : ok.length + " models match") +
          " this thickness and width. Select a row below to see its full-load diameter."
        : "No listed models match this thickness and width. Send a drawing for a project review."
      : "Measure width along the roll axis. Only thickness and width filter the list.";
    setChoice(checked ? ok[0] : sample);
    setInquiry(checked ? chosen : null, !!checked);
  }
  f.onsubmit = (e) => {
    e.preventDefault();
    apply(read(f));
  };
  f.onreset = () => {
    clearCarried();
    apply(null);
  };
  f.oninput = () => {
    if (checked) {
      clearCarried();
      apply(null);
    }
  };
  buttons.forEach(
    (b) =>
      (b.closest("tr").onclick = () => {
        if (b.disabled) return;
        setChoice(find(b.dataset.size));
        setInquiry(chosen, true);
      }),
  );
  $("#quoteModel").onclick = () => setInquiry(chosen, true);
  $("#clearModel").onclick = () => setInquiry(null);
  rq.oninput = verify;
  const selects = all("#compare select");
  const withUnit = (key, value) => {
    const v = escape(value);
    return key === "dimensions"
      ? v.replaceAll("×", "<wbr>×") + " mm"
      : key === "power"
        ? v + " kW"
        : key === "gearbox" || key === "model"
          ? v
          : v + " mm";
  };
  function renderPair() {
    const [a, b] = selects.map((s) => find(s.value));
    $("#compared").innerHTML =
      `<thead><tr><th scope="col">Parameter</th><th scope="col">${escape(name(a))}</th><th scope="col">${escape(name(b))}</th></tr></thead><tbody>` +
      columns
        .slice(1)
        .map(
          ([k, v]) =>
            `<tr class="${a[k] === b[k] ? "" : "diff"}"><th scope="row">${v}</th><td>${withUnit(k, a[k])}</td><td>${withUnit(k, b[k])}</td></tr>`,
        )
        .join("") +
      "</tbody>";
    all("[data-use]").forEach((btn, i) => {
      btn.disabled = !match(i ? b : a, checked);
      btn.textContent = btn.disabled
        ? "Outside range"
        : i
          ? "Quote second model"
          : "Quote first model";
    });
  }
  selects.forEach(
    (sel, i) =>
      (sel.onchange = () => {
        if (sel.value === selects[1 - i].value)
          selects[1 - i].selectedIndex = (sel.selectedIndex + 1) % spec.length;
        renderPair();
      }),
  );
  $("#compareOpen").onclick = $("#compareFAQ").onclick = (event) => {
    const current = chosen || sample;
    const other = spec
      .filter((c) => c !== current)
      .sort(
        (a, b) =>
          Number(match(b, checked)) - Number(match(a, checked)) ||
          Math.abs(a.width - current.width) -
            Math.abs(b.width - current.width) ||
          Math.abs(a.thickness - current.thickness) -
            Math.abs(b.thickness - current.thickness) ||
          b.thickness - a.thickness,
      )[0];
    selects[0].value = current.id;
    selects[1].value = other.id;
    renderPair();
    openDialog(compare, event.currentTarget);
  };
  all("[data-use]").forEach(
    (b, i) =>
      (b.onclick = () => {
        setChoice(find(selects[i].value));
        setInquiry(chosen, true);
        compare.close();
        win.history.replaceState(null, "", "#request-a-quote");
        $("#request-a-quote").scrollIntoView();
      }),
  );
  function save(text, file, mime) {
    const url = URL.createObjectURL(
      new Blob([text], { type: mime + ";charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = file;
    doc.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }
  $("#csv").onclick = () => {
    const rows = [
      columns.map(
        ([k, v]) =>
          v +
          (["gearbox", "model"].includes(k)
            ? ""
            : k === "power"
              ? " (kW)"
              : " (mm)"),
      ),
      ...spec.map((c) => columns.map(([k]) => c[k])),
    ];
    save(
      "\ufeff" +
        rows.map((row) => row.map((v) => '"' + v + '"').join(",")).join("\r\n"),
      "ZYRON-W11B-Specifications.csv",
      "text/csv",
    );
  };
  rq.querySelector("button[type=submit]").disabled = false;
  rq.onsubmit = (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(rq));
    const lines = [
      "ZYRON W11B | Semi-Automatic Three-Roll Plate Rolling Machine",
      "Request for quotation",
      "",
      "Name: " + d.name,
      "Company: " + d.company,
      "Work email: " + d.email,
      "",
      "Model: " + name(asked),
      "Grade: " + d.grade,
      "Plate thickness: " + d.thickness + " mm",
      "Plate width: " + d.width + " mm",
      "Target diameter: " +
        (d.diameter ? d.diameter + " mm " + d.basis : "See part requirements"),
      "Quantity per batch: " + d.batch,
      "Part requirements: " + d.notes,
    ];
    if (verify()) lines.push("Sizing note: " + verify());
    save(lines.join("\r\n"), "ZYRON-W11B-RFQ.txt", "text/plain");
    $("#local").textContent =
      "Draft prepared. Attach it to your email with your drawing. No data was submitted.";
  };
  return () => controller.abort();
}
