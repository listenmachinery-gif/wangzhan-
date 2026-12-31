// Interaction controller adapted from the supplied press prototype.
import { PRESS_SLUG, pressSummary } from "@/lib/product-detail/press";

export function bindPressInteractions(root, content, productId, liveInquiry) {
  const doc = root.ownerDocument,
    win = doc.defaultView;
  const controller = new AbortController(),
    { signal } = controller;
  const $ = (selector) => root.querySelector(selector);
  const all = (selector) => Array.from(root.querySelectorAll(selector));
  const {
    media,
    spec: { models, rows },
  } = content;
  function swipe(target, change) {
    if (!target) return;
    let start;
    target.addEventListener(
      "touchstart",
      (e) => {
        start = e.touches.length === 1 ? e.touches[0] : null;
      },
      { passive: true, signal },
    );
    target.addEventListener(
      "touchcancel",
      () => {
        start = null;
      },
      { passive: true, signal },
    );
    target.addEventListener(
      "touchend",
      (e) => {
        if (!start) return;
        const dx = e.changedTouches[0].clientX - start.clientX;
        const dy = e.changedTouches[0].clientY - start.clientY;
        start = null;
        if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.4)
          change(dx < 0 ? 1 : -1);
      },
      { passive: true, signal },
    );
  }
  const num = (n) => String(n).padStart(2, "0");
  const pressed = (list, current) =>
    list.forEach((el, i) => el.setAttribute("aria-pressed", i === current));
  const datum = (r, c) => rows[r].values[c];
  const triggers = new WeakMap();
  const openDialog = (d) => {
    if (d.open) return;
    triggers.set(d, doc.activeElement);
    d.showModal();
    d.scrollTop = 0;
    d.querySelector(".close").focus({ preventScroll: true });
  };
  const toggle = (el, yes) => {
    el.setAttribute("aria-expanded", yes);
    $("#" + el.getAttribute("aria-controls")).classList.toggle("shown", yes);
  };

  const closeMenus = () => toggle($("#toc"), false);
  doc.addEventListener(
    "click",
    (e) => {
      if (!(e.target instanceof win.Element)) return;
      const b = e.target.closest("#toc");
      const opened = b?.getAttribute("aria-expanded") === "true";
      closeMenus();
      if (b && root.contains(b)) toggle(b, !opened);
    },
    { signal },
  );
  doc.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape") closeMenus();
    },
    { signal },
  );
  const anchors = all("#anchors a");
  const markSection = () => {
    const y =
      $(".sections").getBoundingClientRect().height +
      parseFloat(win.getComputedStyle($(".sections")).top) +
      60;
    let active = anchors
      .filter((a) => $(a.hash).getBoundingClientRect().top <= y)
      .pop();
    if (!active) active = anchors[0];
    for (const a of anchors) {
      if (a === active) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    }
  };
  win.addEventListener("scroll", markSection, { passive: true, signal });
  markSection();
  function pager(id, index, count) {
    const slash = doc.createElement("i");
    slash.textContent = "/";
    $("#" + id + "Count").replaceChildren(
      num(index + 1) + " ",
      slash,
      " " + num(count),
    );
  }
  function slideShow(id, selector, selectorCopy, menu) {
    let idx = 0;
    const items = all(selector),
      copy = selectorCopy ? all(selectorCopy) : [],
      tabs = menu ? all(menu + " button") : [];
    if (!items.length) return;
    function show(n) {
      idx = (n + items.length) % items.length;
      for (const list of [items, copy])
        list.forEach((item, i) => (item.hidden = i !== idx));
      pager(id, idx, items.length);
      if (id === "hero") $("#viewName").textContent = media.hero[idx].title;
      if (tabs.length) {
        pressed(tabs, idx);
        let wrap = $(menu),
          cur = tabs[idx];
        if (wrap.scrollWidth > wrap.clientWidth)
          wrap.scrollLeft =
            cur.offsetLeft -
            tabs[0].offsetLeft -
            0.5 * (wrap.clientWidth - cur.clientWidth);
      }
    }
    $("#" + id + "Next").onclick = () => show(idx + 1);
    $("#" + id + "Prev").onclick = () => show(idx - 1);
    tabs.forEach((b, i) => (b.onclick = () => show(i)));
    swipe(items[0].parentElement, (direction) => show(idx + direction));
    return show;
  }
  slideShow("hero", ".angles .enlarge");
  slideShow("part", ".partPic .enlarge", "#partCopy article", "#partNav");
  slideShow("industry", "#scene>div", "#sceneText article", "#industryNav");
  const viewer = $("#viewer"),
    compare = $("#compare"),
    form = $("#rfq"),
    finder = $("#finder");
  let slideItems = [],
    pos = 0,
    photo;
  function zoom(n) {
    pos = (n + slideItems.length) % slideItems.length;
    let el = slideItems[pos],
      img = el.querySelector("img");
    photo = media[el.dataset.group][Number(el.dataset.index)];
    $("#zoomTitle").textContent = photo.title;
    $("#large").src = img.src;
    $("#large").alt = photo.alt;
    $("#caption").textContent =
      el.dataset.group === "detail"
        ? photo.body
        : photo.caption + ". " + photo.body;
    $("#useSample").hidden = el.dataset.group !== "work";
    pager("zoom", pos, slideItems.length);
  }
  all(".enlarge").forEach(
    (b) =>
      (b.onclick = () => {
        slideItems = all('.enlarge[data-group="' + b.dataset.group + '"]');
        if (b.dataset.group === "work" && category !== "all")
          slideItems = slideItems.filter((el) => el.dataset.kind === category);
        zoom(slideItems.indexOf(b));
        openDialog(viewer);
        if (
          b.dataset.group === "hero" &&
          b.hidden === false &&
          doc.activeElement === viewer.querySelector(".close") &&
          viewTrigger
        )
          triggers.set(viewer, viewTrigger);
      }),
  );
  let viewTrigger = null;
  $("#zoomMachine").onclick = () => {
    viewTrigger = $("#zoomMachine");
    $(".angles .enlarge:not([hidden])").click();
    viewTrigger = null;
  };
  $("#zoomNext").onclick = () => zoom(pos + 1);
  $("#zoomPrev").onclick = () => zoom(pos - 1);
  viewer.onkeydown = (e) => {
    if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
      zoom(pos + (e.key === "ArrowLeft" ? -1 : 1));
    }
  };
  swipe($(".zoomBox"), (direction) => zoom(pos + direction));
  for (let d of [viewer, compare]) {
    d.querySelector(".close").onclick = () => d.close();
    d.addEventListener(
      "close",
      () => triggers.get(d)?.focus({ preventScroll: true }),
      { signal },
    );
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
  }
  const rfqScroll = () =>
    $("#request-a-quote").scrollIntoView({ block: "start" });
  $("#useSample").onclick = () => {
    const note =
      "Reference geometry: " +
      photo.title +
      " (" +
      photo.caption.toLowerCase() +
      ").";
    let field = form.elements.notes;
    if (!field.value.includes(note)) {
      const next = (field.value.trimEnd() + "\n" + note).trim();
      if (next.length > field.maxLength) return;
      field.value = next;
    }
    viewer.close();
    rfqScroll();
  };
  let category = "all",
    expanded = false;
  function gallery() {
    const toggle = $("#allWork");
    toggle.hidden = category !== "all";
    toggle.setAttribute("aria-expanded", expanded);
    toggle.querySelector("span").textContent = expanded
      ? "Show fewer parts"
      : "View all 10 parts";
    toggle.querySelector("svg").style.transform = expanded
      ? "rotate(45deg)"
      : "";
    all("#gallery .sample").forEach(
      (b, i) =>
        (b.hidden =
          category === "all"
            ? i >= 4 && !expanded
            : b.dataset.kind !== category),
    );
  }
  const cats = all("#categories button");
  cats.forEach(
    (el, i) =>
      (el.onclick = () => {
        category = el.dataset.filter;
        pressed(cats, i);
        expanded = false;
        gallery();
      }),
  );
  if ($("#allWork"))
    $("#allWork").onclick = () => {
      expanded = !expanded;
      gallery();
    };
  const dimensions = ["force", "width", "depth"],
    seriesTabs = all("#series button"),
    cols = models.map((_, i) => all('[data-col="' + i + '"]'));
  let chosen = 0,
    inquiry = -1,
    series = "all",
    visible = models.map((_, i) => i);
  const valuesOf = (f) =>
    dimensions.map((k) => Number(f.elements[k].value) || 0);
  const isMatch = (i, v) =>
    [0, 8, 7].every((r, j) => Number(datum(r, i)) >= v[j]);
  const notesDefault = $("#result").textContent,
    localText = $("#local").textContent;
  function checkDraft() {
    let issue = inquiry >= 0 && !isMatch(inquiry, valuesOf(form));
    $("#warn").hidden = !issue;
    $("#warn").textContent = issue
      ? "The selected model falls below a stated minimum. Compare the other models or clear your selection."
      : "";
    $("#local").textContent = localText;
  }
  function setDraft(i, carry = false) {
    inquiry = i;
    $("#rqModel").textContent = models[i] || "Help me choose";
    $("#forget").hidden = i < 0;
    if (carry)
      dimensions.forEach((k) => {
        const el = form.elements[k];
        if (!el.dataset.changed) el.value = finder.elements[k].value;
      });
    checkDraft();
  }
  function choose(i, copy = false) {
    chosen = i;
    cols.forEach((group, j) => {
      group.forEach((el) => el.classList.toggle("chosen", j === i));
      group[0].querySelector("button").setAttribute("aria-pressed", i === j);
    });
    $("#selectedModel").textContent = i >= 0 ? models[i] : "No match";
    $("#ratings").textContent =
      i >= 0
        ? pressSummary(content.spec, i)
        : "Adjust a minimum or ask for help with your tooling.";
    if ($("#motorRef"))
      $("#motorRef").textContent =
        i >= 0
          ? models[i] +
            "   /   " +
            datum(20, i) +
            " kW   ·   " +
            datum(21, i) +
            " rpm"
          : "";
    $("#quoteModel").firstChild.textContent =
      i >= 0 ? "Quote this press " : "Get advice ";
    if (copy) setDraft(i, true);
  }
  function filter() {
    const v = valuesOf(finder);
    visible = models
      .map((_, i) => i)
      .filter(
        (i) =>
          (series === "all" || models[i].startsWith(series)) && isMatch(i, v),
      );
    cols.forEach((g, j) =>
      g.forEach((el) => (el.hidden = !visible.includes(j))),
    );
    seriesTabs.forEach((button) => {
      const group = button.dataset.filter;
      button.querySelector("small").textContent = models.filter(
        (name, i) =>
          (group === "all" || name.startsWith(group)) && isMatch(i, v),
      ).length;
    });
    pressed(
      seriesTabs,
      seriesTabs.findIndex((b) => b.dataset.filter === series),
    );
    $("#empty").hidden = !!visible.length;
    $(".scroll").hidden = !visible.length;
    $(".tableTips").hidden = !visible.length;
    $(".scroll").scrollTo(0, 0);
    const count = visible.length;
    $("#result").textContent =
      !v.some(Boolean) && series === "all"
        ? notesDefault
        : count
          ? (count === 1
              ? "1 model meets"
              : "These " + count + " models meet") +
            " the selected criteria. Check the die drawing and load at the rating point."
          : "No match. Reset the filters or send your tooling details.";
    choose(visible[0] ?? -1, false);
    setDraft(v.some(Boolean) || series !== "all" ? chosen : -1, true);
  }
  finder.onsubmit = (e) => {
    e.preventDefault();
    filter();
  };
  finder.onreset = (e) => {
    e.preventDefault();
    for (const k of dimensions) finder.elements[k].value = "";
    series = "all";
    filter();
  };
  $("#clear").onclick = () => {
    finder.reset();
    finder.scrollIntoView();
  };
  seriesTabs.forEach(
    (el) =>
      (el.onclick = () => {
        series = el.dataset.filter;
        filter();
      }),
  );
  all(".metrics a").forEach(
    (el) =>
      (el.onclick = () => {
        dimensions.forEach((k) => (finder.elements[k].value = ""));
        series = el.dataset.series;
        filter();
      }),
  );
  all("#specTable [data-model]").forEach(
    (el) => (el.onclick = () => choose(Number(el.dataset.model), true)),
  );
  $("#quoteModel").onclick = () => setDraft(chosen, true);
  $("#forget").onclick = () => setDraft(-1);
  choose(0);
  const selects = all("#compare select");
  let pair = [2, 3];
  function renderPair() {
    const [a, b] = pair;
    selects.forEach((s, j) => {
      s.value = String(pair[j]);
      $('[data-quote="' + j + '"]').textContent = "Quote " + models[pair[j]];
    });
    function cell(row, tag, value, scope) {
      const item = doc.createElement(tag);
      item.textContent = String(value);
      if (scope) item.scope = scope;
      row.append(item);
    }
    const head = doc.createElement("thead"),
      body = doc.createElement("tbody");
    const header = head.insertRow();
    for (const label of ["Parameter", "Unit", models[a], models[b]])
      cell(header, "th", label, "col");
    for (const { name, unit, values } of rows) {
      const row = body.insertRow();
      if (values[a] !== values[b]) row.className = "diff";
      cell(row, "th", name, "row");
      for (const value of [unit, values[a], values[b]]) cell(row, "td", value);
    }
    $("#compTable").replaceChildren(head, body);
  }
  selects.forEach(
    (s, j) =>
      (s.onchange = () => {
        const next = Number(s.value);
        if (pair[1 - j] === next) pair[1 - j] = pair[j];
        pair[j] = next;
        renderPair();
      }),
  );
  all("#compareOpen,.compareBtn").forEach(
    (b) =>
      (b.onclick = () => {
        let one = chosen >= 0 ? chosen : 0;
        let two =
          visible.find((i) => i > one) ??
          visible.find((i) => i !== one) ??
          (one + 1) % models.length;
        pair = [one, two];
        renderPair();
        openDialog(compare);
        $(".compScroll").scrollTop = 0;
      }),
  );
  all("[data-quote]").forEach(
    (b, j) =>
      (b.onclick = () => {
        let i = pair[j];
        compare.close();
        if (!visible.includes(i)) {
          const carry = dimensions.map((k) => finder.elements[k].value);
          series = "all";
          for (const k of dimensions) finder.elements[k].value = "";
          filter();
          for (const [idx, k] of dimensions.entries())
            if (!form.elements[k].dataset.changed)
              form.elements[k].value = carry[idx];
        }
        choose(i);
        setDraft(i, false);
        rfqScroll();
      }),
  );
  function save(name, data, mime) {
    let blob = new Blob(["\uFEFF", data], { type: mime + ";charset=utf-8" });
    const a = doc.createElement("a");
    a.download = name;
    a.href = URL.createObjectURL(blob);
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  $("#download").onclick = () => {
    let csv = [
      ["Parameter", "Unit", ...models],
      ...rows.map((r) => [r.name, r.unit, ...r.values]),
    ]
      .map((r) =>
        r.map((s) => '"' + String(s).replaceAll('"', '""') + '"').join(","),
      )
      .join("\r\n");
    save("J23-J21-Specifications.csv", csv, "text/csv");
  };
  form.addEventListener(
    "input",
    (e) => {
      e.target.dataset.changed = "yes";
      checkDraft();
    },
    { signal },
  );
  let sending = false;
  const draftButton = $("[data-draft]"),
    sendButton = $("[data-send]");
  draftButton.disabled = false;
  if (sendButton) sendButton.disabled = false;
  form.onsubmit = async (e) => {
    e.preventDefault();
    const lines = [
      "ZYRON Mechanical Power Press",
      "Model: " + $("#rqModel").textContent,
      "",
    ];
    for (let [k, v] of new FormData(form)) {
      if (k !== "website" && v.trim())
        lines.push(
          form.elements[k].parentElement.firstChild.textContent
            .replace(" *", "")
            .trim() +
            ": " +
            v.trim(),
        );
    }
    if (!$("#warn").hidden)
      lines.push(
        "Please review the selected model against the required minimums.",
      );
    if (liveInquiry && e.submitter === sendButton) {
      if (sending) return;
      const value = (k) => String(form.elements.namedItem(k).value).trim();
      if (!value("name")) {
        $("#local").textContent = "Enter your name to send the inquiry online.";
        form.elements.namedItem("name").focus();
        return;
      }
      const requirements = [
        ...lines.filter((line) =>
          /^(Model:|Required force|Die closed height|Min\. bed|Part and tooling|Please review)/.test(
            line,
          ),
        ),
      ].join("\n");
      sending = true;
      sendButton.disabled = true;
      $("#local").textContent = "Sending inquiry…";
      try {
        const response = await win.fetch("/api/inquiry", {
          method: "POST",
          headers: { "content-type": "application/json" },
          signal,
          body: JSON.stringify({
            name: value("name"),
            company: value("company"),
            email: value("email"),
            website: value("website"),
            productId,
            productSlug: PRESS_SLUG,
            productName: content.copy.heading,
            productInterest: content.copy.heading,
            sourcePage: "/products/" + PRESS_SLUG,
            material: value("material"),
            thicknessRange: value("thickness")
              ? value("thickness") + " mm"
              : "",
            targetOutput: value("batch"),
            requirement: requirements,
          }),
        });
        const result = await response.json();
        if (!response.ok || !result.reference)
          throw new Error(result.message || "Inquiry could not be sent.");
        $("#local").textContent =
          "Your inquiry has been received. Reference: " + result.reference;
      } catch (error) {
        if (!signal.aborted)
          $("#local").textContent =
            error instanceof Error
              ? error.message
              : "Inquiry could not be sent.";
      } finally {
        sending = false;
        sendButton.disabled = false;
      }
      return;
    }
    save(
      "ZYRON-" + (models[inquiry] || "Mechanical-Press") + "-Inquiry.txt",
      lines.join("\r\n"),
      "text/plain",
    );
    $("#local").textContent =
      "Draft prepared for download. Attach your part and die drawings when you send it to ZYRON.";
  };

  return () => controller.abort();
}
