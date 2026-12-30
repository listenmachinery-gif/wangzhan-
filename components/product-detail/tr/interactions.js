// V3 prototype interactions, confined to this page instance.
import {
  trFits as fits,
  trLabels as labels,
  trName as name,
  trRanges as ranges,
  trValues as values,
} from "@/lib/product-detail/tr";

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

/** @param {HTMLElement} root @param {import("@/lib/product-detail/tr").TrContent} content */
export function bindTrInteractions(root, content) {
  const controller = new AbortController();
  const { signal } = controller;
  const $ = (s) => root.querySelector(s),
    all = (s) => Array.from(root.querySelectorAll(s));
  const { spec, media } = content;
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
  const f = $("#rangeFilter"),
    rq = $("#request"),
    keys = ["thickness", "diameter", "length"];
  const dims = (form) =>
    keys.map((k) => form.elements.namedItem(k).valueAsNumber);
  const buttons = all("[data-size]"),
    status = $("#fit"),
    initial = status.textContent;
  const find = (id) => spec.find((c) => c.id === id);
  let chosen = spec[2],
    checked = null,
    asked = null;
  let copied = null;
  function showChoice(c) {
    chosen = c;
    buttons.forEach((b) => {
      pressed(b, b.dataset.size === c?.id);
      b.closest("td").classList.toggle("current", b.dataset.size === c?.id);
    });
    all(".matrix tr th").forEach((h) => h.classList.remove("on"));
    if (c) {
      const at = spec.indexOf(c);
      $(".matrix").rows[0].cells[(at % 4) + 1].classList.add("on");
      $(".matrix").rows[at < 4 ? 1 : 2].cells[0].classList.add("on");
    }
    all("[data-col]").forEach((el) =>
      el.classList.toggle("focus", el.dataset.col === c?.id),
    );
    all("[data-row]").forEach((tr) =>
      tr.classList.toggle("focus", tr.dataset.row === c?.id),
    );
    $("#selected").innerHTML = c
      ? `<p class="tag"><i></i>Two-roll · ${escape(c.duty)}</p><h3>${escape(c.model)}</h3>
    <dl>${values(c)
      .map((v, i) => `<div><dt>${labels[i]}</dt><dd>${escape(v)}</dd></div>`)
      .join("")}</dl>`
      : '<p class="tag"><i></i>Application review</p><h3>No listed match</h3><p>Send your material grade and a drawing. We can review your cylinder dimensions and tooling requirements.</p>';
    $("#quoteModel").firstChild.nodeValue = c
      ? "Quote this model "
      : "Request a review ";
  }
  function check(d) {
    checked = d;
    const rows = spec.filter((c) => !d || fits(c, d));
    buttons.forEach((b, i) => {
      b.disabled = !rows.includes(spec[i]);
    });
    $("#legendOut").hidden = !d || rows.length === 8;
    status.className = d ? (rows.length ? "found" : "miss") : "";
    status.textContent = !d
      ? initial
      : rows.length
        ? rows.length +
          " of 8 in range. Confirm the material grade and tooling for your part."
        : "No single model covers all three dimensions.";
    showChoice(!d ? spec[2] : rows.includes(chosen) ? chosen : rows[0]);
  }
  buttons.forEach(
    (b, i) =>
      (b.onclick = () => {
        showChoice(spec[i]);
        setInquiry(chosen);
      }),
  );
  f.onsubmit = (e) => {
    e.preventDefault();
    check(dims(f));
    setInquiry(chosen, true);
  };
  f.onreset = () => {
    if (copied)
      keys.forEach((k, i) => {
        const field = rq.elements.namedItem(k);
        if (field.valueAsNumber === copied[i]) field.value = "";
      });
    copied = null;
    check(null);
    setInquiry(null);
  };
  f.oninput = () => {
    if (checked) {
      check(null);
      setInquiry(null);
    }
  };
  const selects = all("#compare select");
  function renderPair() {
    const pair = selects.map((s) => find(s.value));
    const compLabels = labels.concat([
      "Standard control mode",
      "Control voltage",
      "Total motor power",
      "Overall dimensions",
      "Approx. weight",
    ]);
    const [a, b] = pair.map((c) => {
      const i = c.installation;
      return values(c).concat(
        i
          ? [
              i.mode,
              i.controlVoltageLabelV + " V",
              i.totalMotorKW + " kW",
              i.overall.join(" × "),
              i.approxTonnes + " t",
            ]
          : Array(5).fill("Not listed"),
      );
    });
    $("#compared").innerHTML =
      `<thead><tr><th scope="col">Parameter</th>${pair.map((c) => '<th scope="col">' + escape(name(c)) + "</th>").join("")}</tr></thead><tbody>` +
      compLabels
        .map(
          (key, i) =>
            `<tr class="${a[i] === b[i] ? "" : "diff"}"><th scope="row">${key}</th><td>${escape(a[i])}</td><td>${escape(b[i])}</td></tr>`,
        )
        .join("") +
      "</tbody>";
    all("[data-use]").forEach((x, i) => {
      x.disabled = !!checked && !fits(pair[i], checked);
      x.textContent = x.disabled
        ? "Outside range"
        : i
          ? "Quote second model"
          : "Quote first model";
    });
  }
  selects.forEach(
    (s, i) =>
      (s.onchange = () => {
        if (s.value === selects[1 - i].value)
          selects[1 - i].selectedIndex = (s.selectedIndex + 4) % 8;
        renderPair();
      }),
  );
  $("#compareOpen").onclick = $("#compareFAQ").onclick = (event) => {
    const idx = chosen ? spec.indexOf(chosen) : 2;
    selects[0].selectedIndex = idx;
    selects[1].selectedIndex = (idx + 4) % 8;
    renderPair();
    openDialog(compare, event.currentTarget);
  };
  all("[data-use]").forEach(
    (b, i) =>
      (b.onclick = () => {
        const model = find(selects[i].value);
        showChoice(model);
        setInquiry(model, true);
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
      [
        "Model",
        "Duty",
        "Maximum axial length (mm)",
        "Thickness min (mm)",
        "Thickness max (mm)",
        "Diameter min (mm)",
        "Diameter max (mm)",
        "Axial length min (mm)",
        "Axial length max (mm)",
        "Rated power (kW)",
        "Pressure min (MPa)",
        "Pressure max (MPa)",
        "Overall dimensions",
        "Approx weight (t)",
        "Total motor (kW)",
        "Control voltage (V)",
        "Mode",
        "Notes",
      ],
    ];
    for (const c of spec) {
      const i = c.installation;
      rows.push([
        c.model,
        c.duty,
        c.maxLengthMm,
        ...ranges(c).flat(),
        c.ratedKW,
        ...c.hydraulicMPa,
        i?.overall.join(" x ") || "",
        i?.approxTonnes,
        i?.totalMotorKW,
        i?.controlVoltageLabelV,
        i?.mode,
        !i ? "Installation data not listed" : "Dimension unit not specified",
      ]);
    }
    save(
      "\ufeff" +
        rows
          .map((row) =>
            row
              .map((val) => '"' + String(val ?? "").replaceAll('"', '""') + '"')
              .join(","),
          )
          .join("\r\n"),
      "ZYRON-Two-Roll-Specifications.csv",
      "text/csv",
    );
  };
  // All inquiry data stays on this device.
  function setInquiry(model, carry = false) {
    asked = model;
    $("#rqName").textContent = name(model);
    $("#clearModel").hidden = !model;
    if (carry && checked) {
      keys.forEach((k, i) => {
        rq.elements.namedItem(k).value = checked[i];
      });
      copied = checked.slice();
    }
    verifyInquiry();
  }
  function verifyInquiry() {
    const d = dims(rq),
      bad = asked && d.every(Number.isFinite) && !fits(asked, d);
    $("#rqWarning").hidden = !bad;
    $("#rqWarning").textContent = bad
      ? "These dimensions fall outside the selected range. The draft will request an engineering review."
      : "";
    return bad;
  }
  $("#quoteModel").onclick = () => setInquiry(chosen, true);
  $("#clearModel").onclick = () => setInquiry(null);
  rq.oninput = verifyInquiry;
  rq.querySelector("button[type=submit]").disabled = false;
  rq.onsubmit = (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(rq));
    const lines = [
      "ZYRON | Two-Roll Plate Rolling Machine",
      "Request for quotation",
      "",
      "Name: " + d.name,
      "Company: " + d.company,
      "Work email: " + d.email,
      "",
      "Selected model: " + name(asked),
      verifyInquiry()
        ? "Dimensions outside the selected range. Please review."
        : "Please confirm sizing and tooling.",
      "Grade: " + d.grade,
      "Thickness: " + d.thickness + " mm",
      "Diameter: " + d.diameter + " mm " + d.basis,
      "Axial length: " + d.length + " mm",
      "Batch: " + d.batch,
      "Part requirements: " + d.notes,
    ];
    save(lines.join("\r\n"), "ZYRON-Two-Roll-RFQ.txt", "text/plain");
    $("#local").textContent =
      "Draft prepared. Attach it to your email with your drawing. No data was submitted.";
  };
  return () => controller.abort();
}
