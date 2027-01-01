import {
  JH25_SLUG,
  JH25_SPEC,
  JH25_DEFAULT_INDEX,
  jh25Name,
  jh25Matches,
  jh25Summary,
  jh25PartValue,
  jh25Compare,
  jh25Csv,
} from "@/lib/product-detail/jh25";

// Keep prototype interaction state local to this product or its CMS preview.
export function bindJH25Interactions(root, content, productId, liveInquiry) {
  const doc = root.ownerDocument,
    win = doc.defaultView;
  const controller = new AbortController(),
    { signal } = controller;
  const $ = (s) => root.querySelector(s),
    all = (s) => Array.from(root.querySelectorAll(s));
  const { media } = content;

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
        const dx = e.changedTouches[0].clientX - start.clientX,
          dy = e.changedTouches[0].clientY - start.clientY;
        start = null;
        if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.4)
          change(dx < 0 ? 1 : -1);
      },
      { passive: true, signal },
    );
  }
  const models = JH25_SPEC.models.flatMap((_, i) => [
    jh25Name(JH25_SPEC, 2 * i),
    jh25Name(JH25_SPEC, 2 * i + 1),
  ]);
  const num = (n) => String(n).padStart(2, "0");
  const pressed = (list, current) =>
    list.forEach((el, i) => el.setAttribute("aria-pressed", i === current));

  const triggers = new WeakMap();
  function openDialog(dialog, trigger = doc.activeElement) {
    if (dialog.open) return;
    triggers.set(dialog, trigger);
    dialog.showModal();
    dialog.scrollTop = 0;
    dialog.querySelector(".close").focus({ preventScroll: true });
  }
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
      $(".sections").offsetHeight +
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
      if (id === "part") pressed(all("[data-locate]"), idx);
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
  const features = all("[data-part]");
  function feature(i) {
    all(".photoPanel .enlarge").forEach((b, j) => (b.hidden = i !== j));
    features.forEach((el, j) => {
      el.setAttribute("aria-expanded", i === j);
      $("#panel" + j).hidden = i !== j;
    });
  }
  features.forEach((el, i) => (el.onclick = () => feature(i)));
  for (const f of all(".family")) {
    const thumbs = [...f.querySelectorAll(".slideThumbs button")],
      photos = [...f.querySelectorAll(".images button")];
    thumbs.forEach(
      (el, i) =>
        (el.onclick = () => {
          pressed(thumbs, i);
          photos.forEach((b, j) => (b.hidden = i !== j));
        }),
    );
  }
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
    photo =
      media[el.dataset.group.startsWith("work") ? "work" : el.dataset.group][
        Number(el.dataset.index)
      ];
    $("#zoomTitle").textContent = photo.title;
    $("#large").src = img.src;
    $("#large").alt = photo.alt;
    $("#caption").textContent =
      el.dataset.group === "detail"
        ? photo.body
        : photo.caption + ". " + photo.body;
    $("#useSample").hidden = !el.dataset.group.startsWith("work");
    pager("zoom", pos, slideItems.length);
  }
  function openGallery(b, trigger = b) {
    slideItems = all('.enlarge[data-group="' + b.dataset.group + '"]');
    zoom(slideItems.indexOf(b));
    openDialog(viewer, trigger);
  }
  all(".enlarge").forEach((b) => (b.onclick = () => openGallery(b)));
  $("#zoomMachine").onclick = () =>
    openGallery($(".angles .enlarge:not([hidden])"), $("#zoomMachine"));
  $("#zoomNext").onclick = () => zoom(pos + 1);
  $("#zoomPrev").onclick = () => zoom(pos - 1);
  viewer.onkeydown = (e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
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
      field.dataset.changed = "yes";
    }
    viewer.close();
    rfqScroll();
  };
  const dimensions = ["force", "width", "depth"],
    seriesTabs = all("#series button");
  let chosen = JH25_DEFAULT_INDEX,
    inquiry = -1,
    visible = models.map((_, i) => i);
  const valuesOf = (f) =>
    dimensions.map((k) => Number(f.elements[k].value) || 0);
  const isMatch = (i, v) => jh25Matches(JH25_SPEC, i, v);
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
  const variantKeys = all("#hs button");
  const wrap = $(".scroll");
  function showColumn() {
    const table = $(".sheet:not([hidden])");
    const target = table.querySelector("thead th.current");
    if (!target || wrap.hidden || wrap.clientWidth >= wrap.scrollWidth) return;
    const area = wrap.getBoundingClientRect();
    const left = area.left + table.rows[0].cells[0].offsetWidth;
    const col = target.getBoundingClientRect();
    if (col.left < left - 1 || col.right > area.right + 1)
      wrap.scrollLeft += col.left - left;
  }
  function scrollControls() {
    $("#colArrows").hidden =
      wrap.hidden || wrap.scrollWidth <= wrap.clientWidth + 1;
    $("#colLeft").disabled = wrap.scrollLeft < 1;
    $("#colRight").disabled =
      wrap.scrollLeft >= wrap.scrollWidth - wrap.clientWidth - 1;
  }
  for (const el of [$("#colLeft"), $("#colRight")]) {
    el.onclick = () => {
      const cell = $(".sheet:not([hidden]) thead th[data-col]:not([hidden])");
      if (cell)
        wrap.scrollBy({
          left:
            (el.id === "colLeft" ? -1 : 1) * cell.getBoundingClientRect().width,
        });
    };
  }
  wrap.addEventListener("scroll", scrollControls, { passive: true, signal });
  const observer = new win.ResizeObserver(() => {
    showColumn();
    scrollControls();
  });
  observer.observe(wrap);
  function choose(i, copy = false) {
    chosen = i;
    const r = models[i];
    for (const cell of all("[data-col]")) {
      const c = +cell.dataset.col;
      const bt = cell.querySelector("[data-cell]");
      const same = c === Math.floor(i / 2),
        v = bt?.dataset.v;
      cell.classList.toggle("current", same);
      const active = same && bt && (v === "H/S" || v === (i % 2 ? "S" : "H"));
      cell.classList.toggle("chosen", !!active);
      if (bt) bt.setAttribute("aria-pressed", !!active);
    }
    $("#selectedModel").textContent = r ? models[i] : "No match";
    $("#ratings").textContent = r
      ? jh25Summary(JH25_SPEC, i)
      : "Change a minimum or ask for help with your tooling.";
    $("#hs").hidden = !r;
    pressed(variantKeys, i % 2);
    all("[data-ref]").forEach((el) => {
      const detail = r
        ? jh25PartValue(JH25_SPEC, i, Number(el.dataset.ref))
        : "";
      el.hidden = !detail;
      if (detail) {
        const label = doc.createElement("b");
        label.textContent = models[i];
        el.replaceChildren(label, detail);
      }
    });
    $("#quoteModel").firstChild.textContent = r
      ? "Quote this model "
      : "Get advice ";
    showColumn();
    scrollControls();
    if (copy) setDraft(i, true);
  }
  function setTable(k) {
    pressed(seriesTabs, k);
    $("#quickTable").hidden = k === 1;
    $("#allTable").hidden = k === 0;
    $(".moreNote").hidden = k === 0;
    $(".scroll").scrollTo(0, 0);
    showColumn();
    scrollControls();
  }
  function filter(mode = "apply") {
    const v = valuesOf(finder);
    visible = models.map((_, i) => i).filter((i) => isMatch(i, v));
    for (const g of all("[data-col]"))
      g.hidden = !visible.includes(2 * g.dataset.col);
    $("#empty").hidden = visible.length > 0;
    $(".scroll").hidden = !visible.length;
    $(".tableTips").hidden = !visible.length;
    $(".scroll").scrollTo(0, 0);
    const count = visible.length / 2;
    seriesTabs[0].querySelector("small").textContent = count;
    $(".scroll").style.setProperty("--nm", String(count));
    $("#result").textContent = !v.some(Boolean)
      ? notesDefault
      : count
        ? (count === 1 ? "1 model meets" : count + " models meet") +
          " these minimums. Check die height and stroke for your application."
        : "No match. Reset the filters or share your tooling details.";
    const index =
      mode === "reset"
        ? JH25_DEFAULT_INDEX
        : visible.length
          ? visible[0] + (chosen >= 0 ? chosen % 2 : 0)
          : -1;
    choose(index);
    if (mode === "reset") {
      setTable(0);
      setDraft(-1, true);
    } else setDraft(index, true);
  }
  finder.onsubmit = (e) => {
    e.preventDefault();
    filter();
  };
  finder.onreset = (e) => {
    e.preventDefault();
    for (const k of dimensions) finder.elements[k].value = "";
    filter("reset");
  };
  $("#clear").onclick = () => {
    finder.reset();
    finder.scrollIntoView();
  };
  seriesTabs.forEach((el, i) => (el.onclick = () => setTable(i)));
  variantKeys.forEach(
    (el, i) => (el.onclick = () => choose(chosen - (chosen % 2) + i, true)),
  );
  all("[data-cell]").forEach(
    (el) =>
      (el.onclick = () =>
        choose(
          2 * el.dataset.cell +
            (el.dataset.v === "H/S"
              ? chosen % 2
              : Number(el.dataset.v === "S")),
          true,
        )),
  );
  $("#quoteModel").onclick = () => setDraft(chosen, true);
  $("#forget").onclick = () => setDraft(-1);
  choose(JH25_DEFAULT_INDEX);
  all("[data-series]").forEach(
    (a) =>
      (a.onclick = (e) => {
        if (wrap.hidden || e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        setTable(0);
        let j = Number(a.dataset.series);
        const row = $(
          '#quickTable [data-j="' +
            (j + ([2, 4].includes(j) && chosen % 2 ? 1 : 0)) +
            '"]',
        );
        row.scrollIntoView({ block: "center" });
        for (const el of all(".highlightRow"))
          el.classList.remove("highlightRow");
        row.classList.add("highlightRow");
        clearTimeout(row.timer);
        row.timer = setTimeout(
          () => row.classList.remove("highlightRow"),
          3800,
        );
      }),
  );
  const selects = all("#compare select");
  let pair = [4, 5];
  function renderPair() {
    const [a, b] = pair;
    selects.forEach((s, j) => {
      s.value = String(pair[j]);
      $('[data-quote="' + j + '"]').textContent = "Quote " + models[pair[j]];
    });
    const head = doc.createElement("thead"),
      body = doc.createElement("tbody");
    function cell(row, tag, value, scope) {
      const item = doc.createElement(tag);
      item.textContent = String(value);
      if (scope) item.scope = scope;
      row.append(item);
    }
    const header = head.insertRow();
    for (const label of ["Parameter", "Unit", models[a], models[b]])
      cell(header, "th", label, "col");
    for (const data of jh25Compare(JH25_SPEC, a, b, $("#diffOnly").checked)) {
      const row = body.insertRow();
      if (data.different) row.className = "diff";
      cell(row, "th", data.name, "row");
      for (const value of [data.unit, data.value, data.right])
        cell(row, "td", value);
    }
    $("#compTable").replaceChildren(head, body);
    $(".compScroll").scrollTop = 0;
  }
  $("#diffOnly").onchange = renderPair;
  selects.forEach(
    (s, j) =>
      (s.onchange = () => {
        const next = Number(s.value);
        if (pair[1 - j] === next) pair[1 - j] = pair[j];
        pair[j] = next;
        renderPair();
      }),
  );
  function openPair(one, only = false) {
    pair = [one, one ^ 1];
    $("#diffOnly").checked = only;
    renderPair();
    openDialog(compare);
  }
  all("#compareOpen,.compareBtn").forEach(
    (b) => (b.onclick = () => openPair(chosen >= 0 ? chosen : 4)),
  );
  all("[data-pair]").forEach(
    (b) => (b.onclick = () => openPair(+b.dataset.pair, true)),
  );
  all("[data-quote]").forEach(
    (b, j) =>
      (b.onclick = () => {
        let i = pair[j];
        compare.close();
        const carry = dimensions.map((k) => finder.elements[k].value);
        if (!visible.includes(i)) {
          for (const k of dimensions) finder.elements[k].value = "";
        }
        filter();
        for (const [idx, k] of dimensions.entries())
          if (!form.elements[k].dataset.changed)
            form.elements[k].value = carry[idx];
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
    const csv = jh25Csv(JH25_SPEC);
    save("JH25-Specifications.csv", csv, "text/csv");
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
      "ZYRON JH25 Two-Point Pneumatic Power Press",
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
      const requirements = lines
        .filter((line) =>
          /^(Model:|Required force|Die closed height|Bolster|Part and tooling|Please review)/.test(
            line,
          ),
        )
        .join("\n");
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
            productSlug: JH25_SLUG,
            productName: content.copy.heading,
            productInterest: content.copy.heading,
            sourcePage: "/products/" + JH25_SLUG,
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
      "ZYRON-" +
        (models[inquiry] || "JH25-Two-Point-Pneumatic-Power-Press") +
        "-Inquiry.txt",
      lines.join("\r\n"),
      "text/plain",
    );
    $("#local").textContent =
      "Draft prepared for download. Attach your part and die drawings when you send it to ZYRON.";
  };

  return () => {
    controller.abort();
    observer.disconnect();
  };
}
