import { jobs } from "./jobs.mjs";
import { activityFor, makeStore, recordAction, resetDemo } from "./activity.mjs";
import { icon } from "./icons.mjs";

const $ = selector => document.querySelector(selector);
let browserStorage;
try { browserStorage = window.localStorage; } catch { /* Private browsing can disable storage. */ }
const store = makeStore(browserStorage);
const ui = { tab: "jobs", selected: jobs[0].id, query: "", city: "", early: false };
const tabNames = { jobs: "Find jobs", saved: "Saved jobs", applied: "My applications" };
const dialog = $("#dialog");
let dialogOpener;
let toastTimer;
const selectedJob = () => jobs.find(job => job.id === ui.selected);

function companyMark(job) {
  return `<span class="company-mark ${job.mark}" aria-hidden="true"><i></i><b></b><em></em></span>`;
}

function activityHeadline(job, total) {
  if (total === null) return "Applicant activity unavailable";
  const people = total === 1 ? "student" : "students";
  if (job.route === "external") return `${total} ${people} opened the employer site`;
  return `${total} ${people} applied`;
}

function activitySubtitle(job, total) {
  if (total === null) return "The employer hasn’t shared an applicant count.";
  if (job.route === "external") return "Completed applications are unknown.";
  return "Applications submitted through Handshake";
}

function matchingJobs() {
  const terms = ui.query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return jobs.filter(job => {
    const activity = activityFor(job, store);
    if (ui.tab === "saved" && !store.read(job.id, "saved")) return false;
    if (ui.tab === "applied" && !activity.hasApplied) return false;
    if (ui.early && !activity.isEarly) return false;
    if (ui.city && job.city !== ui.city) return false;
    const haystack = [job.title, job.company, job.city, job.model, job.industry].join(" ").toLowerCase();
    return terms.every(term => haystack.includes(term));
  });
}

function listCard(job) {
  const saved = store.read(job.id, "saved");
  const active = job.id === ui.selected;
  const place = job.city === "Remote" ? "Remote" : `${job.model} · ${job.city}`;
  return `<li class="result${active ? " selected" : ""}">
    <button type="button" class="select-job" data-job="${job.id}" ${active ? 'aria-current="true"' : ""}>
      <span class="company-line">${companyMark(job)}<span>${job.company}</span></span>
      <strong>${job.title}</strong>
      <span class="result-info">${job.pay} <span>·</span> ${place}</span>
    </button>
    <button type="button" class="mini-save${saved ? " is-saved" : ""}" data-save="${job.id}"
      aria-label="${saved ? "Unsave" : "Save"} ${job.title}" aria-pressed="${saved}">${icon("save")}</button>
  </li>`;
}

function glanceRow(symbol, label, description) {
  return `<li>${icon(symbol)}<div><strong>${label}</strong>${description ? `<span>${description}</span>` : ""}</div></li>`;
}

function detailView(job) {
  const { total, hasApplied } = activityFor(job, store);
  const saved = store.read(job.id, "saved");
  const external = job.route === "external";
  const buttonText = hasApplied ? "View application" : external ? "Apply externally" : "Apply";
  return `<div class="detail-inner">
    <div class="detail-topline"><span>Jobs <span class="slash">/</span> Internship</span><span class="prototype phone-label">Prototype with made-up data</span></div>
    <div class="employer">${companyMark(job)}<div><strong>${job.company}</strong><span>${job.industry}</span></div></div>
    <h2 class="job-title">${job.title}</h2>
    <p class="posted">Posted ${job.posted === "Today" ? "today" : job.posted} <span>·</span> Apply by ${job.deadline}</p>
    <button class="activity-row" id="activity-details" type="button" data-action="activity" aria-haspopup="dialog">
      <span class="activity-symbol">${icon("people")}</span>
      <span class="activity-text"><strong>${activityHeadline(job, total)}</strong><span>${activitySubtitle(job, total)}</span></span>
      <span class="activity-info"><span class="desktop-only">How it’s counted</span>${icon("info")}</span>
    </button>
    <div class="action-dock">
      <button type="button" id="save-detail" class="btn ghost${saved ? " is-saved" : ""}" data-save="${job.id}" aria-pressed="${saved}">${icon("save")}${saved ? "Saved" : "Save"}</button>
      <button type="button" id="apply-detail" class="btn primary" data-action="apply">${hasApplied ? icon("check") : external ? icon("external") : ""}${buttonText}</button>
    </div>
    <section class="section glance"><h3>At a glance</h3><ul>
      ${glanceRow("money", job.pay, "Paid internship")}
      ${glanceRow("pin", job.model === "Remote" ? "Remote" : `${job.model} · ${job.city}`, job.work)}
      ${glanceRow("building", "Internship", "Full-time · Summer 2027")}
      ${glanceRow("document", job.authorization, "")}
    </ul></section>
    <section class="section description"><h3 class="desktop-only">About the role</h3><p>${job.about}</p>
      <div id="extended" hidden><p>${job.more}</p></div>
      <button type="button" class="text-link" data-action="more" aria-expanded="false" aria-controls="extended">View more</button>
    </section>
    <section class="section offers"><h3>What this job offers</h3><ul>${job.offers.map(perk => `<li>${icon("check")}${perk}</li>`).join("")}</ul></section>
    <section class="section hiring"><h3>From the hiring team</h3><p>“${job.note}”</p><small>${job.recruiter} · Campus recruiting</small></section>
  </div>`;
}

function showEmpty(keepCurrentJob) {
  const filtered = Boolean(ui.query || ui.city || ui.early);
  const emptyTitle = filtered ? "No matching internships" : ui.tab === "saved" ? "No saved jobs yet" : "No applications yet";
  const hint = filtered ? "Try another keyword or clear your filters." : ui.tab === "saved" ? "Save an internship to find it here." : "Complete a demo application to see it here.";
  const markup = `<div class="empty"><strong>${emptyTitle}</strong><p>${hint}</p><button type="button" class="btn ghost" data-action="${filtered ? "clear" : "jobs"}">${filtered ? "Clear filters" : "Find jobs"}</button></div>`;
  $("#list-empty").innerHTML = markup;
  if (keepCurrentJob) return;
  $("#detail").innerHTML = '<div class="empty-detail">Select an internship to see its details.</div>';
  document.body.dataset.mobileView = "list";
}

function render(keepCurrentJob = false) {
  const visible = matchingJobs();
  if (!keepCurrentJob && !visible.some(job => job.id === ui.selected)) ui.selected = visible[0]?.id ?? null;
  document.querySelectorAll("[data-tab]").forEach(button => {
    if (button.dataset.tab === ui.tab) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  $("#list-title").textContent = tabNames[ui.tab];
  $("#result-count").textContent = `${visible.length} internship${visible.length === 1 ? "" : "s"}`;
  $("#early").setAttribute("aria-pressed", String(ui.early));
  $("#results").innerHTML = visible.map(listCard).join("");
  $("#list-empty").hidden = visible.length > 0;
  if (!visible.length) {
    showEmpty(keepCurrentJob);
    if (!keepCurrentJob) return;
  }
  const job = selectedJob();
  $("#detail").innerHTML = detailView(job);
  $("#mobile-title").textContent = job.title;
}

function clearFilters() {
  ui.query = ""; ui.city = ""; ui.early = false;
  $("#search").value = ""; $("#location").value = "";
}

function changeTab(tab) {
  ui.tab = tab;
  clearFilters();
  document.body.dataset.mobileView = "list";
  render();
  window.scrollTo(0, 0);
}

function announce(message) {
  const notice = $("#notice");
  clearTimeout(toastTimer);
  notice.textContent = message;
  notice.classList.add("visible");
  toastTimer = setTimeout(() => { notice.classList.remove("visible"); }, 3500);
}

function openDialog(title, body, opener, symbol = "") {
  dialogOpener = opener;
  $("#dialog-body").innerHTML = `<div class="dialog-head">${symbol ? `<span class="dialog-symbol">${icon(symbol)}</span>` : ""}
    <button class="circle dialog-close" type="button" data-action="close" aria-label="Close dialog">${icon("close")}</button></div>
    <h2 id="dialog-title">${title}</h2>${body}`;
  dialog.showModal();
  dialog.querySelector(".dialog-close").focus({ preventScroll: true });
}

function closeDialog(fallback) {
  dialog.close();
  const focusTarget = dialogOpener?.isConnected ? dialogOpener : $(fallback || "#apply-detail") || $("#search");
  focusTarget?.focus({ preventScroll: true });
}

function describeActivity(job, opener) {
  const { total } = activityFor(job, store);
  const native = job.route === "native";
  const definition = native
    ? "A student is counted once when they submit this internship’s application through Handshake. Opening the form, saving the job, or returning to it adds nothing."
    : "Each student who opens this employer’s application site counts once. The employer collects the applications and hasn’t shared a confirmed submission total.";
  const explanation = total === null
    ? "This listing also has no reliable total for visits. An unavailable count stays unknown until data is shared."
    : "This is the total for this listing since it was posted. It gives you context while you decide where to spend your time.";
  openDialog("How it’s counted", `<p class="dialog-metric">${activityHeadline(job, total)}</p><p>${definition}</p><p>${explanation}</p>
    <p class="fine-print">All activity in this prototype is made up.</p><button class="btn primary full" data-action="close">Got it</button>`, opener, "people");
}

function apply(job, opener) {
  const { hasApplied } = activityFor(job, store);
  if (hasApplied) {
    const message = job.route === "native" ? "Your demo application was submitted through Handshake. It counts once for this listing." : "You marked this application as submitted on the employer site. The employer’s submission total is still unknown.";
    openDialog("Your demo application", `<p class="dialog-metric">${job.title}</p><p>${job.company}</p><p>${message}</p><button class="btn primary full" data-action="close">Done</button>`, opener, "check");
  } else if (job.route === "native") {
    openDialog("Review demo application", `<p>${job.title} · ${job.company}</p>
      <div class="review"><span class="avatar">MR</span><div><strong>Mika Reed</strong><small>Fictional student applicant</small></div></div>
      <div class="review">${icon("document")}<div><strong>Sample résumé</strong><small>Attached for this demo</small></div></div>
      <p class="fine-print">Submitting adds one student to this listing’s count. This application stays in your browser.</p>
      <button class="btn primary full" data-action="submit">Submit demo application</button>`, opener, "document");
  } else {
    recordAction(job, store, "open");
    render();
    openDialog("Employer site preview", `<p class="dialog-metric">${job.company}</p><p>You opened the employer’s application for ${job.title}. In this demo you can return now or mark it as submitted for your own records.</p>
      <p class="fine-print">The listing can count this visit once. The employer’s completed application total stays unknown.</p>
      <button class="btn primary full" data-action="report">Mark as submitted externally</button>
      <button class="btn ghost full" data-action="close">Return to listing</button>`, opener, "external");
  }
}

function showMenu(opener) {
  openDialog("Demo options", `<div class="review"><span class="avatar">MR</span><div><strong>Mika Reed</strong><small>Fictional student</small></div></div>
    <div class="menu-options"><button data-go="jobs">Browse internships</button><button data-go="saved">Saved jobs</button><button data-go="applied">My applications</button></div>
    <button class="btn ghost full" data-action="reset">Reset demo activity</button>
    <p class="fine-print">Reset clears this demo’s saved jobs, applications, and visits in this browser.</p>`, opener);
}

document.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  const { tab, job: jobId, save, go, action } = button.dataset;
  if (tab || go) {
    if (dialog.open) closeDialog();
    changeTab(tab || go);
    if (go) $("#search").focus({ preventScroll: true });
    return;
  }
  if (jobId) {
    ui.selected = jobId;
    document.body.dataset.mobileView = "detail";
    render();
    $("#detail").scrollTop = 0;
    window.scrollTo(0, 0);
    $("#detail").focus({ preventScroll: true });
    return;
  }
  if (save) {
    const enabled = !store.read(save, "saved");
    const fromList = button.classList.contains("mini-save");
    store.write(save, "saved", enabled);
    render();
    const next = fromList ? $(`[data-save="${save}"].mini-save`) : $("#save-detail");
    (next || $("#search")).focus({ preventScroll: true });
    announce(enabled ? "Job saved" : "Job removed from Saved");
    return;
  }
  const job = selectedJob();
  if (action === "activity" && job) return describeActivity(job, button);
  if (action === "apply" && job) return apply(job, button);
  if (action === "menu") return showMenu(button);
  if (action === "close") return closeDialog();
  if (action === "submit" || action === "report") {
    if (!job || !dialog.open) return;
    recordAction(job, store, action);
    // The tenth applicant should see the receipt even as the job leaves the filtered list.
    const leftEarlyResults = ui.early && !activityFor(job, store).isEarly;
    render(leftEarlyResults);
    closeDialog();
    if (leftEarlyResults) announce("Application submitted. This job now has 10 applicants.");
    else announce(action === "submit" ? "Demo application submitted" : "Marked as submitted externally");
  } else if (action === "more") {
    const expanded = button.getAttribute("aria-expanded") === "true";
    $("#extended").hidden = expanded;
    button.setAttribute("aria-expanded", String(!expanded));
    button.textContent = expanded ? "View more" : "View less";
  } else if (action === "browse") {
    document.body.dataset.mobileView = "list";
    render();
    window.scrollTo(0, 0);
    $("#search").focus({ preventScroll: true });
  } else if (action === "jobs") {
    changeTab("jobs");
  } else if (action === "clear") {
    clearFilters(); render(); $("#search").focus();
  } else if (action === "reset") {
    resetDemo(jobs, store);
    ui.selected = jobs[0].id;
    changeTab("jobs");
    document.body.dataset.mobileView = "detail";
    closeDialog("#detail");
    announce("Demo reset");
  }
});

$("#search").addEventListener("input", event => { ui.query = event.target.value; render(); });
$("#location").addEventListener("change", event => { ui.city = event.target.value; render(); });
$("#early").addEventListener("click", () => { ui.early = !ui.early; render(); });
dialog.addEventListener("cancel", event => { event.preventDefault(); closeDialog(); });
dialog.addEventListener("click", event => { if (event.target === dialog) closeDialog(); });
window.addEventListener("storage", () => {
  if (dialog.open) closeDialog();
  render();
});
document.querySelectorAll("[data-icon]").forEach(el => { el.innerHTML = icon(el.dataset.icon); });
render();
