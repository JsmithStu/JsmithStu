# Applicant activity on Handshake

A student-side prototype for one question I have when I open an internship listing. How many other students have actually applied?

[Try the live prototype](https://applicant-activity-lab.sourr.chatgpt.site)

## The choice

On my mobile listing I could see the deadline, pay information, work setting, Save, and Apply. I couldn’t see an applicant count near Apply. A count on another platform caught my eye, but its wording said people had *clicked* Apply. That left me wondering how many had finished.

I considered highlighting the deadline and filtering for less crowded roles. The deadline was already visible, and Handshake already documents an **Under 10 applicants** search option. I chose the moment after opening a listing. That’s when I’m deciding whether to spend time on an application, including for roles above that threshold.

## Try it

1. Open **Python Engineering Intern**. Tap **24 students applied** to see what counts. Open Apply and dismiss the form. The total stays at 24.
2. Choose **Apply → Submit demo application**. The count becomes 25 and stays there after a refresh.
3. Open **Product Design Intern**. Its 108 counts students who opened the employer site. **Apply externally** brings it to 109 once. Marking the application as submitted changes the student’s own record. The employer’s total stays unknown.
4. Compare **Quality Engineering Intern** (zero applications) with **UX Research Intern** (activity unavailable). Use the student menu or the mobile options menu to reset the demo.

## Run locally

From the folder containing this README, run `python3 -m http.server 8000 --directory dist` and open [localhost:8000](http://localhost:8000). No packages, accounts, or keys are required. With Node 18 or newer, run `node --test tests/activity.test.mjs` to check the counting rules.

## Implementation and assumptions

The six fictional listings live in `dist/jobs.mjs`. The rules in `dist/activity.mjs` combine a fixed starting count with one flag per action, listing, and demo student. Writing the same flag twice still adds just one. Keeping the rules outside the UI makes it possible to test retries, refreshes, and the nine-to-ten filter boundary.

Each browser represents one fictional student. Demo actions persist locally when storage is available. Native submissions are known, external visits are observable, and an external completion can be self-reported. A missing total stays unknown. Counts cover only the indicated source and say nothing about a person’s chances. All listings, people, recruiter notes, and application records are invented.

## Working with AI

The applicant-count idea and mobile reference came from the student. OpenAI Codex helped check Handshake’s public documentation, implement the interface, write the tests, and draft this README. The rules for the agent were to use invented records, keep the work to the job-detail flow, and verify the counting behavior by clicking through it. I kept the suggestion to label external activity as **students who opened the employer site** because that is the event the prototype can actually observe.

[Handshake’s early-applicant update](https://updates.joinhandshake.com/announcements/handshake-student-product-updates-december-7-2026) · [External applications](https://support.joinhandshake.com/hc/en-us/articles/360043604173-Jobs-Apply-Externally) · [Student job-details guide](https://support.joinhandshake.com/hc/en-us/articles/20644671326999-Navigating-the-Job-Details-Page-in-Handshake)
