// Scoped interaction port of the W12 prototype.
import {
  w12Columns as columns,
  w12Name as name,
  w12Matches,
  W12_SLUG,
} from "@/lib/product-detail/w12";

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

/** @param {HTMLElement} root @param {import("@/lib/product-detail/w12").W12Content} content */
export function bindW12Interactions(root, content, productId, liveInquiry) {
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
      if (prefix === "hero") $("#viewName").textContent = media.hero[at].title;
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
  all(".wholeDrive").forEach(
    (button) =>
      (button.onclick = () => openGallery($('.angles [data-no="0"]'), button)),
  );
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
  // Each match is a complete Excel row at the declared yield strength.
  const { spec } = content;
  const fmt = (value) => value.toLocaleString("en-US");
  const f = $("#rangeFilter"),
    fit = $("#fit"),
    rq = $("#request");
  const find = (id) => spec.find((c) => c.id === id);
  const sample = spec[0];
  const buttons = all("#specTable button[data-size]");
  const keys = ["thickness", "width"];
  const read = (form) =>
    keys.map((k) => form.elements.namedItem(k).valueAsNumber);
  const process = (form) => form.elements.namedItem("process").value;
  const match = (c, d) => w12Matches(c, d, process(f));
  const filters = all("#rollTypes button");
  let type = "all",
    chosen = sample,
    checked = null,
    asked = null,
    carried = null;
  const isType = (c, v = type) => v === "all" || String(c.length) === v;
  function updateFilters() {
    const within = spec.filter((c) => match(c, checked));
    filters.forEach((b) => {
      const v = b.dataset.roll;
      pressed(b, v === type);
      b.querySelector("span").textContent = within.filter((c) =>
        isType(c, v),
      ).length;
    });
    const n = within.filter((c) => isType(c)).length;
    $("#empty").hidden = n > 0;
    $(".scroll").hidden = !n;
    $(".swipeNote").hidden = !n;
    $("#reviewModel").hidden = !n;
    $(".expand-spec").hidden = n <= 9;
    return n;
  }
  const expandSpecs = $(".expand-spec");
  expandSpecs.onclick = () => {
    const full = $(".scroll").classList.toggle("full-table");
    expandSpecs.setAttribute("aria-expanded", String(full));
    expandSpecs.textContent = full ? "Collapse table" : "Show full table";
    if (!full) $("#technical-specifications").scrollIntoView();
  };
  function setChoice(c) {
    chosen = c;
    buttons.forEach((b) => {
      const row = b.closest("tr"),
        sel = c?.id === b.dataset.size;
      pressed(b, sel);
      row.classList.toggle("focus", sel);
      b.disabled =
        !match(find(b.dataset.size), checked) || !isType(find(b.dataset.size));
      row.hidden = b.disabled;
    });
    const btn = $("#quoteModel");
    btn.firstChild.textContent = c ? "Quote this model " : "Discuss your part ";
    updateFilters();
    $("#selected").innerHTML = c
      ? `<p class="tag"><i></i>Selected model</p><h3>${escape(name(c))}</h3><dl><div><dt>Rolling / pre-bending</dt><dd>${c.thickness} / ${c.prebend} mm</dd></div><div><dt>Working length</dt><dd>${fmt(c.length)} mm</dd></div></dl>`
      : "<h3>No matching size</h3><p>Choose a different working length or share your drawing for a sizing review.</p>";
  }
  function setInquiry(c, carry = false) {
    asked = c;
    $("#rqName").textContent = name(c);
    $("#clearModel").hidden = !c;
    if (carry) {
      rq.elements.namedItem("process").value = process(f);
      if (checked) {
        keys.forEach((k, i) => {
          rq.elements.namedItem(k).value = checked[i];
        });
        carried = checked.slice();
      }
    }
    verify();
  }
  const topics = () =>
    all("input[name=support]:checked").map((k) => ({
      id: k.dataset.supportId,
      title: k.value,
    }));
  function interest() {
    const p = $("#rqSupport");
    p.hidden = !topics().length;
    p.textContent =
      "Plate handling · " +
      topics()
        .map((item) => item.title)
        .join(" / ");
  }
  all("input[name=support]").forEach((k) => (k.onchange = interest));
  interest();
  function verify() {
    const d = read(rq),
      warning =
        asked &&
        (d[0] > asked[process(rq)] || d[1] > asked.length
          ? "The plate exceeds the listed capacity for this model and process."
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
  function apply(dimensions, keep = false) {
    checked = dimensions;
    const ok = spec.filter((c) => match(c, checked) && isType(c));
    const canKeep = keep && chosen && ok.includes(chosen);
    fit.className = checked ? (ok.length ? "found" : "miss") : "";
    fit.textContent = checked
      ? ok.length
        ? (ok.length === 1 ? "1 model matches" : ok.length + " models match") +
          " for " +
          (process(f) === "prebend" ? "pre-bending" : "rolling") +
          " at 245 MPa. Select a row to compare sizes."
        : "No match for these dimensions and working length. Change the filters or send your drawing."
      : "Measure plate width along the roll axis. The table lists both thickness ratings for each model.";
    setChoice(canKeep ? chosen : ok[0] || null);
    setInquiry(checked || (keep && asked) ? chosen : null, !!checked);
    $(".scroll").scrollLeft = 0;
    $(".scroll").scrollTop = 0;
  }
  f.onsubmit = (e) => {
    e.preventDefault();
    apply(read(f));
  };
  f.onreset = () => {
    type = "all";
    clearCarried();
    apply(null);
    rq.elements.namedItem("process").value = "thickness";
  };
  $("#clearFilters").onclick = () => f.reset();
  f.oninput = (e) => {
    if (checked) {
      if (e.target.name === "process") apply(read(f));
      else {
        clearCarried();
        apply(null);
      }
    }
  };
  filters.forEach(
    (b) =>
      (b.onclick = () => {
        type = b.dataset.roll;
        apply(checked, true);
      }),
  );
  all("[data-show]").forEach(
    (b) =>
      (b.onclick = () => {
        f.reset();
        type = b.dataset.show;
        apply(null);
        const top = spec
          .filter((c) => isType(c))
          .reduce(
            (best, m) => (!best || m.thickness > best.thickness ? m : best),
            null,
          );
        if (!top) return;
        setChoice(top);
        setInquiry(top);
        const scroll = $(".scroll"),
          row = $("tr.focus");
        if (win.getComputedStyle(scroll).overflowY !== "visible")
          scroll.scrollTop =
            row.offsetTop - $("#specTable thead").offsetHeight - 2;
      }),
  );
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
  apply(null);
  const selects = all("#compare select");
  const withUnit = (_key, v) => escape(v);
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
          ? "Quote model 2"
          : "Quote model 1";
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
  $("#reviewModel").onclick =
    $("#compareOpen").onclick =
    $("#compareFAQ").onclick =
      (event) => {
        const current = chosen || sample;
        const other = spec
          .filter((c) => c !== current)
          .sort(
            (a, b) =>
              Number(match(b, checked)) - Number(match(a, checked)) ||
              Math.abs(a.length - current.length) -
                Math.abs(b.length - current.length) ||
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
        const target = find(selects[i].value);
        if (!isType(target)) {
          type = "all";
          apply(checked, true);
        }
        setChoice(target);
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
      columns.map(([, v]) => v),
      ...spec.map((c) => columns.map(([k]) => c[k])),
    ];
    save(
      "\ufeff" +
        rows.map((row) => row.map((v) => '"' + v + '"').join(",")).join("\r\n"),
      "ZYRON-W12-Specifications.csv",
      "text/csv",
    );
  };
  all("#request button[type=submit]").forEach((b) => {
    b.disabled = false;
  });
  let sending = false;
  rq.onsubmit = async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(rq));
    const lines = [
      "ZYRON | W12 Hydraulic Four-Roll Plate Rolling Machine",
      "Request for quotation",
      "",
      "Name: " + d.name,
      "Company: " + d.company,
      "Work email: " + d.email,
      "",
      "Model: " + name(asked),
      "Process: " +
        (d.process === "prebend" ? "Pre-bending and rolling" : "Rolling"),
      ...(topics().length
        ? [
            "Plate handling interests: " +
              topics()
                .map((item) => item.title + " (" + item.id + ")")
                .join(", "),
          ]
        : []),
      "Grade: " + d.grade,
      "Plate thickness: " + d.thickness + " mm",
      "Plate width: " + d.width + " mm",
      "Target diameter: " +
        (d.diameter ? d.diameter + " mm " + d.basis : "See part requirements"),
      "Quantity per batch: " + d.batch,
      "Part requirements: " + d.notes,
    ];
    if (verify()) lines.push("Sizing note: " + verify());
    if (liveInquiry && e.submitter?.hasAttribute("data-submit-inquiry")) {
      if (sending) return;
      const button = e.submitter;
      const status = $("#local");
      try {
        sending = true;
        button.disabled = true;
        status.textContent = "Sending inquiry…";
        const value = (key) => String(d[key] ?? "").trim();
        const response = await fetch("/api/inquiry", {
          method: "POST",
          headers: { "content-type": "application/json" },
          signal,
          body: JSON.stringify({
            name: value("name"),
            company: value("company"),
            email: value("email"),
            website: value("website"),
            productInterest: content.copy.heading,
            productName: content.copy.heading,
            productId,
            productSlug: W12_SLUG,
            sourcePage: "/products/" + W12_SLUG,
            material: value("grade"),
            thicknessRange: value("thickness") + " mm",
            workingLength: value("width") + " mm",
            targetOutput: value("batch"),
            requirement: lines.slice(7).join("\n"),
          }),
        });
        const result = await response.json();
        if (!response.ok || !result.reference)
          throw new Error(result.message || "Inquiry could not be sent.");
        status.textContent =
          result.message || "Your inquiry has been received.";
      } catch (error) {
        if (!signal.aborted)
          status.textContent =
            error instanceof Error
              ? error.message
              : "Inquiry could not be sent.";
      } finally {
        sending = false;
        button.disabled = false;
      }
      return;
    }
    save(lines.join("\r\n"), "ZYRON-W12-RFQ.txt", "text/plain");
    $("#local").textContent =
      "Draft prepared. Attach it to your email with your drawing. No data was submitted.";
  };
  return () => controller.abort();
}
