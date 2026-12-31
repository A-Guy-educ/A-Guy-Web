# Changelog

## v0.82.0 — 2026-12-31

### Features
- Show and filter lessons by the yearly plan (#1789)
- Name only the school on the course page badge (#1791)
- Let students edit their personal details on /me (#1792)
- Show a school student's class lessons on their progress page (#1794)
- Let the teacher react to the student's last lesson on the course page (#1795)
- Recommend lessons by rules, by date and by topic on the solo course page (#1796, #1798)
- Hide non-production sites from search and give lesson pages real SEO (#1797)
- Remove the all-lessons toggle from the course page (#1799)

### Bug Fixes
- Show the class badge in class mode, not solo (#1790)

### Maintenance
- Pin node-forge to 1.5.0 to clear high-severity audit advisories (#1793)
- Pin ws to 8.23.4 to clear high-severity audit advisories (#1800)

## v0.81.0 — 2026-12-27

### Features
- Send each lesson's type to the teacher dashboard (#1785)

## v0.80.0 — 2026-12-27

### Features
- Add a class / solo mode switch for school students (#1780)
- Match class mode to the school demo (#1782)

### Maintenance
- Add Meta domain verification tag to the root head (#1781)

## v0.79.0 — 2026-12-24

### Features
- Report exercise completion and chapters to the teacher dashboard (#1777)

### Bug Fixes
- Keep teacher lessons whose chapter is not listed (#1777)

## v0.78.0 — 2026-12-23

### Features
- Redesign /join as the school's New Classroom entry (#1771)
- Add /join/login, a sign-in page for school students (#1773)

### Bug Fixes
- Keep the school sign-in a card and offer email when signed in (#1774)

### Maintenance
- Pin es-toolkit to 1.53.1+ to clear a high-severity audit advisory (#1772)

## v0.77.1 — 2026-12-22

### Bug Fixes
- Redirect lesson links whose slug no longer matches a live lesson (#1768)

## v0.77.0 — 2026-12-22

### Features
- Show students how to copy an exercise into the notebook (#1762)
- Group the chat tools and link them from the chat's opening message (#1761)
- Make copy-to-notebook a round copy-icon button with a hover label (#1760)

### Bug Fixes
- Redirect old lesson URLs after a lesson moves chapter or course (#1765)
- Show the notebook copy demo again in each new lesson (#1763)
- Find the chat's opening message by id, not map index (#1761)
- Let the course composer's mic button reach the microphone (#1757)

### Maintenance
- Pin parse5 to 8.1.1 to clear a high-severity audit advisory (#1764)

## v0.76.0 — 2026-12-20

### Features
- Track card views and taps on the PDF preview (#1754)
- Cut the page1 intro down to the title and Start (#1753)
- Split-test page 1 of the lesson PDF for guests (#1750)
- Let the AI tutor see a geometry proof in progress (#1749)
- Let students prove geometry goals step by step (#1748)

### Bug Fixes
- Show a scroll cue on the course picker and fix open-answer feedback (#1746)

### Maintenance
- Raise the vite override to 7.3.8 (#1751)
- Drop the local key-file entries from .vercelignore (#1747)

## v0.75.0 — 2026-12-13

### Features
- Class joins get the /start card without the course step (#1731)
- Send new accounts through the /start wizard, and skip onboarding for lesson sign-ups (#1730)
- Email Start in the lesson sign-in group, and start the lesson after sign-in (#1729)
- Use the /login email button everywhere sign-up is offered (#1728)
- Offer email-code sign-in wherever Google sign-up is (#1726)
- Split-test an email-code sign-in option on lessons (#1724)
- Add email login with a one-time code (#1723)
- Link proof rows to the geometry sketch (#1722)
- Add a number line to the axis question (#1721)
- Let students mark points on an axis question (#1719)
- Add a system mode to the equation block (#1718)
- Add fill-in-the-blanks mode to free-response questions (#1717)
- Add order of operations and independence levels to algebra (#1716)
- Rebuild the course page home view from the new spec (#1715)
- Put the upgrade button where the notebook was (#1708)

### Bug Fixes
- Survive a reload right after a resumed join succeeds (#1734)
- Set the wizard-done mark for guests only, and clear it on sign-in (#1733)
- Keep a resumed join through the first signed-in reload (#1732)
- Patch next/font for extensionless Google font URLs (#1725)
- Bump the MongoDB driver to 7.10 for two new advisories (#1720)

### Maintenance
- Keep local key notes out of CLI Vercel deploys (#1727)

## v0.74.0 — 2026-12-05

### Features
- Show the lesson's answers file in the Media tab (#1704)
- Add independence levels to dynamic equations (#1703)

### Bug Fixes
- Bump dompurify to 3.5.1 for high audit advisory (#1706)

## v0.73.0 — 2026-12-02

### Features
- Split-test a Google sign-in Start button on lessons (#1700)
- Make homework upload-only and list previous Ask chats (#1696)
- Open the previous chats row from the start (#1696)
- Add brackets, formulas and quadratics to equations and algebra (#1695)
- Split the team page into pedagogy and development teams (#1694)

### Bug Fixes
- Yair back to technology advisor on the development team (#1698)
- Raise ws and websocket-driver overrides for high audit advisories (#1697)
- Override cross-spawn to 7.1.x for critical audit advisory (#1693)
- Shrink large photos before posting to /api/media (#1692)

## v0.72.0 — 2026-11-30

### Features
- Free-type the dynamic equation (#1675)
- Add algebra technique block (#1676)
- Let guests try the first exercise before signing in (#1677)

### Bug Fixes
- Guest trial chat view — no review offer before sign-in, open at exercise 2 after (#1688)
- Move mobile chat-tool back button below the lesson menu (#1689)

## v0.71.0 — 2026-11-29

### Features
- Team page photos and English version (#1672)
- Full-screen lesson material on a sideways phone (#1670)
- Show lesson formulas and solutions in chat tools, add them to mobile (#1667)

### Bug Fixes
- Keep headless bots and /login signups straight in the visitor funnel (#1671)

### Maintenance
- Bump the dev-dependencies group with 9 updates (#1644)
- Fix broken internal doc links (#1500)
- Refresh AI docs indexes (#1499)

## v0.70.0 — 2026-11-25

### Features
- Add WhatsApp login with one-time codes (#1663)
- New flow follows the system color, and widens on desktop (#1662)
- Split the visitor funnel by device (#1661)
- Drop returning browsers from the visitor funnel (#1661)
- Drop existing students from the visitor funnel (#1660)

## v0.69.0 — 2026-11-24

### Features
- Upload the exam topic list and link plan days by level (#1656)
- Ask for the next exam date in onboarding (#1655)
- Add a team page linked from the footer (#1654)
- Copy a single exercise section to the notebook (#1653)
- Give the landing demo's hint on the first wrong pick (#1652)
- Show the landing demo exercise in the lesson chat view (#1651)
- Copy scroll exercises to the notebook with a button (#1647)
- Add the prep plan to the course exam hub and a clearer back button (#1646)
- Add a dark version of the private-lesson look (#1642)
- Track plan picks and per-wall conversion in the funnel (#1641)
- Add the demo's finder, a live exercise and a language toggle (#1640)
- Measure first-week engagement depth in the funnel (#1639)
- Add formulas section to the lesson intro page (#1638)
- Match the private-lesson demo on the course page (#1637)
- Match the private-lesson demo on the landing and start pages (#1636)
- Replace the home page with the private-lesson landing (#1635)
- Add the 'what are we doing today' guide to the course page (#1634)
- Link AI lesson suggestions and route homework photos (#1633)
- Add visitor-to-paid funnel to dashboard metrics (#1631)

### Bug Fixes
- Exam date on iOS, continue any opened lesson, no teacher flash (#1657)
- Show a single sub-question as the landing demo exercise (#1650)
- Let the landing demo exercise come from any lesson (#1649)
- Let the landing demo exercise come from sign-up lessons (#1648)
- Find a landing demo exercise beyond 7th grade math (#1643)
- Lesson explanation bullets and chat link wrapping (#1630)

### Maintenance
- Remove the password signup page (#1632)

## v0.68.0 — 2026-11-18

### Features
- Apply second round of newclass landing corrections (#1627)
- Record paywall, pricing and checkout funnel events (#1625)
- Add chat tool rail to scroll and media views (#1623)
- Let teachers hide lessons from their class (#1622)
- Add other segment and scope revenue and product health by segment (#1621)
- Turn /classdemo into the real student and teacher entry (#1620)
- Add interactive school walkthrough at /classdemo (#1617)

### Bug Fixes
- Always show Google account chooser on sign-in (#1626)
- Ignore picomatch ReDoS advisory with no patch yet (#1624)
- Restore /classdemo spacing broken by the token codemod (#1619)
- Center point labels on their compass direction (#1618)

## v0.67.0 — 2026-11-16

### Features
- Show upgrade offer when the chat or notebook hits the AI cap (#1609)
- Show exercise sketch with landing practice questions (#1605)

### Bug Fixes
- Show the notebook quota offer as a popup, not a chat card (#1614)
- Notebook page checks spend tokens, not chat messages (#1613)
- Accurate quota copy and notebook check offer (#1612)
- Rotate geometry line labels in pixel space (#1608)
- Scale notebook grid with zoom (#1607)
- Keep geometry sketches at equal x/y units (#1606)

## v0.66.0 — 2026-11-15

### Features
- Port dynamic mode of the question_equation block (#1601)
- Render question_proof geometry proof tables (#1600)

### Bug Fixes
- Open proof dropdown above the exercise workspace (#1602)

## v0.65.0 — 2026-11-12

### Features
- Tell the tutor which exercise is on screen in the scroll view (#1597)
- Redesign lesson entry page as a public lesson landing (#1596)
- Add pinch zoom, stroke eraser and resizing to the notebook (#1594)

### Bug Fixes
- Render math in scroll view table cells (#1595)
- Stop tutor and notebook check replies being cut off (#1593)

### Refactor
- Remove the notebook check debug panel (#1593)

## v0.64.0 — 2026-11-09

### Features
- Move the latest cut button to the notebook toolbar (#1590)
- Show the latest notebook cut over the chat (#1586)
- Add the saved notebook to image uploads in Ask (#1585)
- Add personal details page at /me (#1582)
- Add zoom, lasso, pen sizes and more shapes to the notebook (#1581)

### Bug Fixes
- Make scroll view cuts fast and keep the page responsive (#1587)
- Check notebook pages as isolated turns with admin debugging (#1584)
- Stop the floating notebook flashing while the user loads (#1583)

## v0.63.0 — 2026-11-08

### Features
- Add premium header for signed-in students (#1576)
- Render the question_equation block for students (#1573)
- Extend revenue metrics for the Dash revenue tab rework (#1570)
- Add the New Classroom 3D landing at /newclass (#1568)
- Add the saved notebook to Ask page PDF uploads (#1567)

### Bug Fixes
- Move wrapped math to its own row in MCQ options (#1578)
- Shrink wrapped math, then move it to a new line (#1577)
- Render nested and alignment format tags on Web (#1575)
- Order lesson exercises by the Admin playlist (#1574)
- Keep notebook writing safe when the connection drops (#1572)
- Read the two-L tranzilla metadata key for failure codes (#1571)
- Land returning students on their current section in chat view (#1569)

## v0.62.0 — 2026-11-04

### Features
- Color point labels to match their dot (#1564)
- Lint rule keeping browser storage in the storage layer (#1561)
- Save exam dates on the server per student (#1560)
- Save lesson and exercise progress on the server per student (#1559)
- Scope browser storage to the signed-in user and wipe it on logout (#1554)
- Snap held circles and ovals in the lesson notebook (#1553)
- Triple scroll view outer gutter on desktop (#1551)

### Bug Fixes
- Never let an account inherit browser data that is not its own (#1563)
- Restore lesson-content answers from the server on lesson load (#1562)
- Reload stale tabs when another tab switches account (#1558)
- Show token usage alert above the lesson workspace (#1557)
- Keep RTL notebook cuts aligned and attach cuts to chat (#1552)

## v0.61.0 — 2026-11-04

### Features
- Add saved lesson notebook with cut-from-material (#1548)
- Honor authored font size on axis point labels (#1547)
- Widen scroll view page margins 50% on desktop (#1546)

### Bug Fixes
- Stop Apple Pencil long-press selection in the lesson notebook (#1549)

## v0.60.0 — 2026-11-02

### Features
- Open purchase consent inside the chosen tier card (#1543)
- Grant school students the basic tier on /join (#1542)
- Save name and phone from /join onto the student's user (#1541)
- Add B2B/B2C segment to dashboard metrics (#1540)
- Render lesson content blocks in chat and scroll views (#1530)

## v0.59.0 — 2026-11-01

### Features
- Share the section independence classifier with the teacher dashboard (#1527)
- Join a class from the CMS with Google sign-in (#1524)
- Return to the lesson after subscribing, plus 50%/90% token usage alerts (#1518)

### Bug Fixes
- Land on the first block after continue or skip (#1526)
- Keep the token usage alert visible during chat and re-check it after dismissal (#1525)
- Re-arm token usage alerts when the cap changes (#1523)
- Accept answers that omit or add the variable label (#1522)
- Record chat token usage before responding (#1521)
- Pin node-forge to 1.4.1 or later to clear high audit advisories (#1520)
- Allow Blob store hosts in media-src for uploaded video (#1519)
- Read lesson PDFs from Blob and never answer without them (#1517)

## v0.58.1 — 2026-10-29

### Bug Fixes
- Stack given-data sketches below their text on mobile (#1514)
- Stack geometry/axis sketches below their text on mobile (#1513)

## v0.58.0 — 2026-10-28

### Features
- Widen spacing around chat view sections (#1509)
- Highlight the active section badge in chat view (#1508)
- Honor the interactive flag on axis and geometry specs (#1507)

### Bug Fixes
- Stop JSXGraph event handling on non-interactive boards (#1510)
- Tighten prompt-to-answer gap so chat sections read as groups (#1509)

## v0.57.0 — 2026-10-28

### Features
- Ship Product Health spec v0.4 on a per-visit dwell log (#1504)
- Hide notebook on phones, tighten mobile course page, widen scroll view (#1501)

### Bug Fixes
- Match exercise graph rendering to admin editor (#1503)
- Increase scroll view line spacing instead of block gap (#1502)
- Detect and guard tutor replies when the lesson PDF fails to load (#1498)

## v0.56.0 — 2026-10-26

### Features
- Brand tagline on every link preview and bolder OG logo (#1490)
- Tier-lock upgrade card, scroll-view gate, OG preview and angle markers (#1477)

### Bug Fixes
- Restore production OG image (#1495)
- Fit OG logo inside WhatsApp square crop (#1482)
- Respect inside position for angle labels (#1481)
- Flip sketches and graphs for dark mode (#1479)
- Legible accent colors in dark mode (#1478)
- Bump prod dependencies (28 minor/patch updates incl. react 19.3.1, jsxgraph 1.14, openai 7.43) (#1484)

## v0.55.0 — 2026-10-25

### Features
- Split content locks into learning and practice/exam switches (#1472)
- Capture question attempts and add teacher class progress API (#1470)
- Stack prompt, sketch, answer on mobile chat view (#1469)
- Add per-period guest sessions and conversions to dashboard metrics (#1468)
- Add guest landing, onboarding funnel and bot insights (#1465)

### Bug Fixes
- Patch Next.js RCE and other new audit advisories (#1466)
- Satisfy require-auth-endpoints on guest tracking routes (#1465)

### Refactor
- Split tier enforcement into spending and content-lock switches (#1467)

## v0.54.0 — 2026-10-22

### Features
- Add student registration page from the product demo (#1462)
- Gate free lessons by opened-lesson counter (#1458)

### Bug Fixes
- Honor SVG display size and drop fixed-height frame (#1461)
- Attach and persist Ask page media on mobile and refresh (#1459)
- Remove fold toggle from ChatInterface (#1457)

## v0.53.0 — 2026-10-21

### Features
- Remove daily AI-question cap for paid tiers (#1450)
- Chat-upgrade dialog uses change-tier, downgrades greyed, cancelled copy swapped (#1452)
- Add warm confirmation dialog before tier upgrade (#1443)
- Tighten chat on mobile and widen pen support (#1443)

### Bug Fixes
- Don't treat pending bootstrap subs as current tier (#1454)
- Stamp default tenant on password and Google signups (#1453)
- Drop downgrade CTA copy and expose cancelled subs (#1452)
- Drop you-can-switch-back promise from upgrade dialog (#1451)
- Friendly toast on bootstrap 409 (active or recent-pending sub) (#1449)
- Recommend advanced tier badge instead of basic (#1448)
- Visible mobile margin and swap chatview fold arrow to left/right (#1447)
- Apply mobile margin and fold to the right chatview component (#1446)
- Hard-reload after subscription upgrade or cancel so the UI reflects state (#1443)
- Route existing subs to change-tier instead of bootstrap (#1441)

### Chores
- Stop auto-running Kody on every PR (#1444)
- Bump vite override to 7.3.7 to clear high-severity audit (#1443)

## v0.52.0 — 2026-10-20

### Features
- Full subscribe + change-tier + cancel test matrix on /subtest (#1429)
- Format authored hint and explanation posts like AI bubbles (#1430)
- Name the exceeded window and tier-filter the upsell (#1432)
- Gate payment on 18+/guardian + ToS consent (#1434)

### Bug Fixes
- Forward llmTokensDailyLimit to the daily token reconciler (#1431)
- Render dropped file after course-composer handoff (#1433)
- Admin PR 664 wiring — split 502 errors, period-end toast, new test prices (#1435)
- Drop upgrade-charge wiring per admin's PR 664 revert (#1436)
- Persist dropped media per room across remounts in Ask (#1437)

## v0.51.0 — 2026-10-20

### Features
- Two-click flow for hint and explain chips in chat view (#1426)
- Format hint bubbles, draw smaller angle, unify table help UI (#1424)
- Add cancel-subscription UI with confirmation dialog (#1421)
- Drop admin-driven footer, keep hard-coded items only
- Add Hebrew terms of service page and footer link (#1418)
- Two-click flow for hint and solution buttons in help system (#1416)
- Ask PDF full-page, wider chat view, drop-to-ask, daily token infra (#1405)

### Bug Fixes
- Attach activeSubscription for the subscriptions UI (#1422)
- Confirm Tranzilla subscription returns via /api/users/me (#1419)
- Preserve admin's null daily cap in seeder
- Log Gemini response body on non-OK provider errors

### Chores
- Bump dotenv from 17.4.2 to 18.0.8 (#1410)
- Bump framer-motion from 13.5.1 to 14.3.0 (#1415)
- Bump nanoid from 5.1.16 to 6.0.2 (#1407)
- Bump jsdom from 26.1.0 to 30.1.3 (#1409)
- Bump @testcontainers/mongodb from 11.11.0 to 12.2.1 (#1413)
- Bump dev-dependencies group with 6 updates (#1406)
- Fix broken internal doc links (#1381)
- Refresh AI docs indexes (#1379)

## v0.50.0 — 2026-10-18

### Features
- Match plan copy, chat upsell + lesson-list polish (#1399)
- Use full Aguy logo in OG preview (#1397)
- Fixed-height 330px sketch sizing with container-relative width (#1396)
- Polish OG preview, chat welcome, lesson spacing, privacy page, footer (#1393)

### Bug Fixes
- Bump icon URL to ?v=2 to force refetch past stuck caches (#1402)
- Tier copy revert, chat offer namespace, lesson grid (#1401)
- Regenerate favicon.ico and drop immutable cache on icon routes (#1400)
- Use the clean telescope paths in favicon.svg (#1398)
- Gate chat-view exercises behind the welcome bubble (#1395)
- Lesson intro sentence spacing, chat view welcome, dev OG preview (#1394)

## v0.49.0 — 2026-10-16

### Features
- Rewire /subtest to Admin bootstrap with basic.test offer at 1 ILS (#1390)
- Wire real subscription bootstrap and cancel to Admin (#1389)
- Add /subtest smoke-test page at 1 ILS (#1388)
- Surface chat-view lesson progress on the course roadmap (#1387)
- Render multi-select MCQ in chat-native bubble (#1385)
- Simplify course lesson roadmap filters and surface progress (#1382)
- Render sibling sketch blocks inline in chat-native bubbles (#1380)
- Render question sketches in ChatView bubbles (#1378)

### Bug Fixes
- Early auth gate on subscription proxy routes to satisfy lint (#1389)
- Keep only the Tranzilla button on subscription cards, label it Continue (#1386)
- Show progress ring on course lesson rows and hide empty chapters (#1384)

### Chores
- Drop unused intro-pricing scaffolding; Admin now owns offer-based pricing (#1383)

## v0.48.0 — 2026-10-14

### Features
- Tranzilla hosted-checkout alongside PayPal with two provider buttons (#1375)

### Bug Fixes
- Widen scroll view and normalize every svg sibling (#1374)
- Revert scroll-view card width to 794px to stop SVG overflow (#1373)
- Show lesson topic on intro and refresh last-accessed on view (#1372)
- Polish math sizing, lesson intro, and course status card (#1371)

### Chores
- Bump actions/checkout from 4 to 7 (#1370)
- Bump actions/setup-node from 4 to 7 (#1369)
- Bump actions/cache from 5 to 6 (#1368)
- Bump peter-evans/create-pull-request from 7 to 8 (#1367)
- Bump dev-dependencies group (Playwright 1.63→1.64, typescript-eslint 8.71.0→8.71.1, @next/eslint-plugin-next 16.3.8→16.4.0) (#1357)

## v0.47.1 — 2026-10-12

### Bug Fixes
- Debounced floating-notebook resize and align grid with chat-view notebook (#1354)
- Snapshot and restore doodle canvas across fold to stop unfold truncation (#1353)
- Grid uses `--foreground`, revert pen default, add check button to media tab (#1352)

## v0.47.0 — 2026-10-12

### Features
- Floating notebook for PDF uploads with check button on ask page (#1347)
- Check PDF notebook work against current page via Gemini (#1343)
- Math-notebook major grid in doodle pen mode (#1343)
- Tier subscription page with PayPal (#1339)

### Fixes
- Persist floating notebook canvas across fold, bolder grid, align media defaults (#1349)
- Route course-page tier-locked rows to /subscriptions (#1348)
- Promote inline math with stacked structure to display row (#1346)
- Point quota-exhausted upgrade CTA to /subscriptions (#1345)
- Route tier-locked CTAs to /subscriptions instead of /products (#1344)
- Hand subscription tier capture to admin webhook, store tierSlug top-level (#1342)
- Hide free CTA for paid users on subscriptions page (#1341)
- Drop forced name label from Point tool (#1340)
- Bump geometry point-label default font to 15 (#1338)

## v0.46.0 — 2026-10-12

### Features
- Chatview teacher-AI corrections, canned responses, 3-option retry, skip chip (#1305, #1306, #1307)
- Chatview end-of-lesson summary card with focused review and outcome classification (#1312, #1322)
- Chatview open-answer AI validation with self-compare fallback (#1311)
- Chatview skipped-section marker, quota-exhausted card, exercise cap for free tier (#1303, #1310)
- Chatview chat-bubble polish, contact pill, and next-lesson CTA (#1327, #1328)
- Cycle chat-view pill between lesson name and exercise progress (#1298)
- Tier system mirror with enforcement kill switch and content gates (#1299, #1301, #1302)
- WYSIWYG mixed math input and TipTap-based math-as-atomic-chip model (#1317, #1321)
- Hierarchical math picker, unified + menu, RTL math chips (#1324, #1330)
- Media doodle notebook with text mode, polish, and chat fold (#1318, #1320, #1323)

### Fixes
- Chatview quota detection, skip-last-exercise review bypass, skipped marker visual (#1314)
- Chatview summary stale stats, dead review button, finish route (#1326)
- Inline chat TTS in all views and move exercise badge to given-data (#1335)
- Inline TTS, trim math MCQ padding, add chatview badges (#1334)
- Rename free-response submit button in chatview to check (#1333)
- Open answer-box picker upwards to match chat input (#1332)
- Scale facts dropdown and swap send for mail icon (#1329)
- Default media doodle notebook to text mode (#1325)
- Wire math toolbar to live field, default text mode, trim keyboard (#1319)
- Chapter-aware learning-lesson index for exercise gate (#1313)
- Narrow course-composer search haystack and rank title hits over slug noise (#1315, #1316)
- Make tier kill switch readable from client bundle (#1304)
- Strip server-only exports from tiers barrel to unblock client bundling (#1301)
- Fix tier LLM token cap and make reconciler seed-only (#1300)

### Chores
- Seed llmTokensLimit on Web signup to match Admin schema default (#1331)
- Resize tier token caps using Gemini 2.5 Flash pricing (#1315)
- Bump handlebars floor to 4.7.10 for CVE (#1316)
- Tighten @modelcontextprotocol/sdk override to >=1.31.0 (#1299)

## v0.45.0 — 2026-10-06

### Features
- Lesson view chrome, labels, search, and MCQ polish (#1287)
- Realign short math to text size and widen worksheet MCQ math-only gap (#1290)
- Bump math 1.5x and widen math-only MCQ gap to a visible step (#1293)

### Fixes
- Resolve raw-ObjectId media refs in lesson chat context (#1289)
- Only function definitions get the bigger inline math size (#1291)
- Give ask page PDFs full-height reading area (#1292)
- Expand ask page PDFs to fill the full primary pane (#1294)
- Use per-item padding instead of gap for math-only MCQ spacing (#1295)

### Chores
- Pin source-map-js >=1.2.2 to clear GHSA-68fv-2mgg-jv7q

## v0.44.0 — 2026-10-05

### Features
- Add share button to each lesson row on the course page (#1263)
- Always show chat on media tab and send PDF page context (#1265)

### Fixes
- Pin katex back to 0.16 after a 0.19 bump broke sizing (#1283)
- Swap chat-view reset and back controls (#1282)
- Flip lesson-row share to opposite end and render f(x) as math (#1281)
- Stream ask-uploaded PDFs same-origin for the viewer iframe (#1269)
- Keep ask tab on course page and route PDF preview via proxy (#1267)
- Scope double-size math to long expressions only (#1266)
- Let anonymous visitors see lesson intros on mandatory courses (#1262)

### Chores
- Bump prod-dependencies group with 7 updates (#1270)
- Bump @testing-library/jest-dom to 7.0.1 (#1271)
- Bump openai to 7.27.0 (#1274)
- Bump framer-motion to 13.5.0 (#1276)
- Fix broken internal doc links (#1268)
- Refresh ai-docs indexes (#1264)

## v0.43.0 — 2026-10-04

### Features
- Persist exercise answer and solved state across visits (#1254)
- Add sitemap, robots.txt, and OpenGraph tags for SEO (#1250)
- Share button, tab persistence, and math stack fix (#1249)

### Fixes
- Double base math font-size for legible nested scripts (#1259)
- Align katex version so superscripts actually shrink (#1258)
- Persist chat-native single-select and free-response answers (#1257)
- Catch fractions-with-powers as compound math stacks (#1256)
- Readable inline fractions and public course content pages (#1252)
- Admin HTML math readability and anon lesson-start login prompt (#1253)
- Media tab PDF viewer cuts off at bottom (#1242)

## v0.42.0 — 2026-10-01

### Features
- Persist lesson chat progress and auto-size diagrams on mobile (#1246)
- Replace course tab bar and search with chat composer (#1238)

### Fixes
- Use dir=auto on the global chat input (#1245)
- Rename lesson back button to back to home page (#1244)
- Keep past chat sections answerable with scoped feedback (#1243)
- Use dir=auto on free-response inputs (#1240)
- Use Gemini REST directly and add Hebrew stem tolerance (#1239)

### Chores
- Bump transitive deps to patch high-severity CVEs (#1241)

## v0.41.2 — 2026-09-29

### Fixes
- Fix header chrome and rework course search (#1235)
- Move badge colors to Tailwind tokens and dedupe getVersion (#1235)

## v0.41.1 — 2026-09-27

### Fixes
- Render question attachments in worksheet and chat views (#1231)

## v0.41.0 — 2026-09-22

### Features
- Add quick lesson search on course page (#1225)
- Honor labelVisible on geometry point spec (#1225)

### Fixes
- Scope activeUserRate denominator to users present in window (#1228)
- Drop lesson quick search Cmd+K to avoid CourseSearch collision (#1225)
- Drop redundant frame around worksheet sketch blocks (#1225)

### Refactor
- Reorder course page — title, tabs, search, hero (#1227)

## v0.40.0 — 2026-09-16

### Features
- Render optional question attachment side-by-side (#1219)
- Honor displaySize on svg and geometry sketch blocks (#1222)

### Fixes
- SVG rendering — force LTR and re-expand on visibility change (#1220)
- Bake SVG viewBox into markup at sanitize time (#1221)
- Center shrunk geometry and axis boards horizontally (#1222)

## v0.39.1 — 2026-09-15

### Fixes
- Rebuild and throttle geometry board on resize; mirror admin angle-renderer fixes (#1215)
- Force square marker on non-90-degree angles (#1216)

## v0.39.0 — 2026-09-15

### Features
- Load Heebo via next/font and add AI to hero role (#1211)
- Polish /start teacher cards and login modal to match mockup (#1209)
- Swap telescope asset for BrandLogo and gate bug widget to authed users (#1210)

### Fixes
- Drop redundant chat-view start card and stop clipping geometry (#1212)
- Scale SVG intrinsic width/height when expanding viewBox (#1208)

## v0.38.0 — 2026-09-14

### Features
- Match teacher and mood cards to Sep 14 mockup (#1205)
- Simplify landing page to match Sep 14 mockup (#1202)
- Exclude admin users from dashboard aggregations (#1197)

### Fixes
- Remove typewriter animation on /start onboarding (#1205)
- Expand SVG viewBox to fit rendered content (#1203)
- Satisfy Admin's guest-sessions validator so writes actually land (#1201)
- Fire guest-session insert from middleware, not layout after() (#1198)
- Remove padding around SVG blocks (#1196)
- Skip auth-required checks in prod smoke when no cookie provided (#1195)

### Tests
- Lock in day-period support for dashboard-metrics (#1204)

### Chores
- Bump prod-dependencies group with 32 updates (#1200)

## v0.37.0 — 2026-09-10

### Features
- 1:1 aspect ratio and optional schema fields on axis (Admin PR #440 sync) (#1190)

### Fixes
- Remove padding around geometry and axis boards (#1191)
- One badge per section, not per question (#1192)

## v0.36.0 — 2026-09-10

### Features
- Add Product Health KPI slice to dashboard-metrics (#1187)
- Add day period and eligible-users domain exclusion (#1187)
- Derive section labels from Payload section titles (#1184)

### Fixes
- Move getContentDb call out of dashboard-metrics route (#1187)
- Stop labeling geometry and axis blocks in scroll view (#1186)
- Address section-label review findings (#1184)

### Chores
- Bump next to 15.5.24 and sharp to 0.35.4 for CVEs (#1185)

## v0.35.0 — 2026-09-08

### Features
- Chatview formula button inline and plus-menu attach for media (#1179)
- Capture signup source and expose dashboard breakdown (#1180)
- Wire guest-session write path for anonymous visitors (#1181)

### Fixes
- Strip $ delimiters when grading chat free-response (#1179)
- Reflect failed-upload gate in send button state (#1179)
- Narrow $ strip to LaTeX spans and restore response comment (#1179)
- Address chat input attach review findings (#1179)
- Address signup-source review findings (#1180)
- Strip client-supplied guest-session header in middleware (#1181)

### Docs
- Clarify signupSourceBreakdown scope and date field (#1180)

## v0.34.6 — 2026-09-07

### Features
- Chat default, back-to-course label, math sizing, chat latex (cd329d62b)

### Fixes
- Chat-table math size, helper drift, lesson-intro back label (9ac756bd2)
- Preserve ask back button, cover chat in visibility tests (781c83f0d)
- Scope latex normalizer, fix back button, update tests (a76513720)
- Allow https://vercel.com so direct Blob uploads from the chat window work (6be2f217d)
- Stop echoing raw error text on upload failures + guard missing pathname (16d341dc9)
- Address review + repair characterization tests (39551272e)
- Satisfy Admin schema validator on media, chat-asset, upload-session writes (74a4c85c6)
- Proxy Admin media through Web and harden URL normalization (4f664faee)
- Forward Admin-owned media proxy URLs to the Admin app (0e87e4a90)

### Chores
- add #1176 (98a2df045)
- release v0.34.5 (36034ba94)
- add #1175 (f90473ace)
- add #1174 (b75351e7d)
- add #1173 (4f20d2927)
- add #1172 (a419d82c9)
- Surface real error from failing upload routes (29459ca76)
- add #1171 (325390db1)
- add #1170 (753100c8d)
- add #1169 (5a0c458ad)
- add #1168 (44ec250f3)
- add #1167 (a6158d799)
- release v0.34.2 (bd065a14e)
- add #1166 (3db056ca5)
## v0.34.5 — 2026-09-06

### Fixes
- Allow https://vercel.com in CSP so direct Blob uploads from the chat window work (#1173)
- Stop echoing raw error text on upload failures and guard missing pathname (#1172)
- Satisfy Admin schema validator on media, chat-asset, and upload-session writes (#1172)
- Proxy Admin media through Web and harden URL normalization (#1171)
- Forward Admin-owned media proxy URLs to the Admin app (#1171)

### Chores
- Surface real error from failing upload routes

## v0.34.4 — 2026-09-06

### Chores
- add #1168 (44ec250f3)
- add #1167 (a6158d799)
- release v0.34.2 (bd065a14e)
- add #1166 (3db056ca5)
## v0.34.3 — 2026-09-05

### Fixes
- Match exercise rich_text preamble size to question prompts (9b04eb5d2)
- Scope JSXGraphBoard DOM id per mount to avoid collision (40286b485)
- Hide raw LaTeX and skip intro card for display-only exercises (47d67300e)
- Handle interactive SVG and strip display blocks from walker steps (892de250f)
- Include non-text given-data blocks (svg, axis, geometry, etc.) (6a520672c)

### Chores
- release v0.34.2 (bd065a14e)
- add #1166 (3db056ca5)
- add #1165 (0ccfac383)
- add #1164 (4f5d3f25f)
- Restore web-release skill and slash-command (5dca71bc4)
- add #1163 (15a52810e)
- add #1161 (ae373d036)
- add #1162 (b751f1587)
- Bump fast-uri override to >=4.1.3 for Fast Gate audit (91a4c8fe4)
- release v0.34.1 (d0592f2d9)
- add #1158 (6a43e83b1)
## v0.34.2 — 2026-09-03

### Fixes
- Match exercise rich_text preamble size to question prompts (#1163)
- Scope JSXGraphBoard DOM id per mount to avoid collision (#1161)
- Hide raw LaTeX and skip intro card for display-only exercises (#1161)
- Handle interactive SVG and strip display blocks from walker steps (#1161)
- Include non-text given-data blocks (svg, axis, geometry, etc.) (#1161)

### Chores
- Bump fast-uri override to >=4.1.3 for Fast Gate audit (#1162)
- Restore web-release skill and slash-command (#1164)

## v0.34.1 — 2026-09-02

### Fixes
- Try every payload-token cookie so a stale variant doesn't lock users out (#1156)

## v0.34.0 — 2026-09-02

### Features
- Auto-check single-select MCQ and inline exercise given-data (#1153)
- Flip chat-view top row and thread mute through LessonMenu (#1152)
- Restructure chat-view top row per mockup corrections (#1152)
- Redesign chat-view mode to floating-pill mockup (#1151)
- Restyle chat view to floating pill design on mobile (#1147)
- Gate per-block notebook on admin showNotebook opt-in (#1145)
- Notebook attached per question block; LessonMenu button hamburger-only (#1144)
- Floating lesson menu replaces exercise header + tab bar (#1143)
- Notebook v2 — reuse Ask-page canvas and wire check-solution to chat (#1142)

### Fixes
- De-dupe given-data render in chat view (#1153)
- Restore gap utility mangled by design-token codemod (#1150)
- Lock QuestionNotebook on historical chat bubbles (#1144)
- Address review of notebook-per-block PR (chat-native gap, dead FAB, SVG note, label) (#1144)
- Revert pass-5 hasChatListener addition (was duplicating Notebook FAB) (#1143)
- Address review pass 5 (restore Notebook FAB in chat view + stable resize observer) (#1143)
- Address review pass 4 findings (canvas resize, double-tap, tokens, aria, mount guard) (#1143)
- Move LessonMenu to start-3 + inline SSR transform for Notebook aside (#1143)
- Address real-review findings (fix HIGH ask-page trap + MEDIUM notebook stroke loss) (#1143)
- Address lesson-menu review pass 1 (kill dead fullscreen, drop no-op ternary) (#1143)
- Address notebook v2 review pass 1 (dedupe upload, surface errors, tests) (#1142)

### Reverts
- Undo chat sidebar pill restyle (#1150)

### Chores
- Bump browserslist to patched 4.28.7+ (#1148)
- Fix failing scheduled workflows on dev (#1148)

## v0.33.12 — 2026-09-01

### Features
- Read voice + rate from admin tts_settings global (8fb791af1)
- Handwritten notebook demo (client-side, interactive + chat views) (ce967aaa0)
- Use separate GOOGLE_TTS_API_KEY for Cloud Text-to-Speech (bdc6dd382)
- Switch Hebrew lesson narration to Google Cloud TTS (67bb39f74)
- Lesson view round 2 (fullscreen chrome, chat math input, LaTeX-aware checker) (acaadf274)
- Exercise view polish (svg scaling, tts, spacing, math color, data text) (5388a09c8)
- Full-bleed mobile exercise surface with floating nav (703c44031)
- Boss round 2 on header height, chat width, callouts, X overlap (4b5a593e8)
- Add scalable tutor chat core (8adc8f0be)
- Boss round on logo, mobile chat, math, landing CTA (0416c40d6)
- Add Teacher course management API (#1102) (26bada802)
- Establish shared app platform boundary (#1101) (daf3b4cd4)

### Fixes
- Bump admin settings fetch timeout to 8s for cold starts (94c30c635)
- Bound admin fetch with timeout + failure backoff (aff77313f)
- Allow data: media so base64 TTS audio plays (80cb2170f)
- Address notebook demo review pass 1 (i18n, pen tokens, tests) (b0b3ae6a4)
- Use he-IL-Wavenet-A (Neural2 not available for Hebrew) (acfd81237)
- Cover \leq / \geq / \neq in latex-plain matcher, word-boundary Greek letters (908375561)
- Address review findings on exercise view polish (df787fdcc)
- Kill horizontal overflow on mobile (5631ee09c)
- Apply low-severity review nits on callouts and mobile padding (e22b3b88b)
- Synchronize dependency lock configuration (b4d8ff8bd)
- Isolate development auth cookie (3a63f702d)
- Log the actual cause of course-state proxy 502/503 (e656fec2f)
- Address PR review on math wrapper, tests, and dead code (3f9dcc4a2)
- install pnpm for dev deployments (31e32faed)

### Refactoring
- complete dashboard repository split (2dc67d0d5)
- move dashboard UI to dedicated app (bb8e2dcc3)

### Docs
- Add production content inventory report (9aa989d2b)

### Chores
- add #1139 (4c9130fcf)
- add #1138 (9dacf55f8)
- add #1135 (19a1c549d)
- add #1136 (5e5241d42)
- add #1134 (9457adcaf)
- add #1133 (6b7fdd2ce)
- add #1132 (95fc56d95)
- add #1131 (0797eb1af)
- add #1130 (77e13630d)
- add #1129 (f1e660b59)
- add #1128 (8533ca820)
- add #1127 (1a6415cd7)
- add #1126 (3a00dfd34)
- add #1125 (a653ed6a5)
- add #1124 (20b116303)
- add #1123 (9cc3c0aa7)
- add #1122 (f37a2ef32)
- add #1121 (46781aa91)
- add #1120 (9e0e05299)
- add #1119 (b5bb57910)
- Drop dead honeypot form field from signup test helper (863f81a97)
- add #1118 (ad15bdf7d)
- add #1117 (1746221ee)
- add #1116 (91fa748c1)
- add #1115 (7ca2a774e)
- add #1113 (feccee41f)
- add #1109 (ad38033e1)
- Format Teacher release roadmap (0cf711fa6)
- update roadmaps/private-teacher/releases/Release 0 - Measurable Product Contract.md (03fd66d6e)
- update roadmaps/מפת דרכים - המורה הפרטי של A-Guy.md (4d53dd10e)
- update roadmaps/private-teacher/releases/Release 0 - Measurable Product Contract.md (34171ee55)
- create roadmaps/private-teacher/releases/Release 0 - Measurable Product Contract.md (1a1b84c22)
- create roadmaps/private-teacher/releases/ (dae9d4af3)
- update roadmaps/מפת דרכים - המורה הפרטי של A-Guy.md (7806ce5f8)
- create roadmaps/מפת דרכים - המורה הפרטי של A-Guy.md (bcbbd01aa)
- add #1111 (25884d45e)
- add #1112 (dc75b141c)
- Prettier fix on two roadmap markdown files (e38089ebd)
- Format inherited roadmap docs (102331da6)
- update roadmaps/Meeting Summary 23.08.26.md (96530b191)
- update roadmaps/Meeting Summary 23.08.26.md (b641fc01d)
- update roadmaps/Meeting Summary 23.08.26.md (8a85c2705)
- update roadmaps/Meeting Summary 23.08.26.md (fc312da5e)
- update roadmaps/Meeting Summary 23.08.26.md (14ce26edb)
- update roadmaps/Meeting Summary 23.08.26.md (6a58322c3)
- create roadmaps/Meeting Summary 23.08.26.md (1d513563d)
- update roadmaps/Aug-October-2026.md (30dfc0e99)
- create roadmaps/Aug-October-2026.md (4328bf279)
- create roadmaps/ file space (7298be941)
- add #1108 (20678fb34)
- add #1107 (0edf35910)
- add #1106 (b795e1e43)
- add #1105 (cb2da35ba)
- add store workflow deploy-dev (4d9bb67ed)
- add store capability vercel-dev-deploy (299da2e6e)
- add manually triggered dev deployment (05efc0eb2)
- add #1104 (8548e34c4)
- add #1103 (a66f30466)
- add #1102 (5942bdc14)
- add #1101 (0961e82ce)
- add #1100 (e6304909b)
- add #1099 (3f7c332a2)
- release v0.33.0 (d3293f1e1)
- add #1098 (a43b4166d)

### Other
- Revert "chore: add manually triggered dev deployment" (577658e5b)
- Revert "fix: install pnpm for dev deployments" (70d22150e)
- pause dashboard cutover during DNS propagation (6e6b73b95)
## v0.33.11 — 2026-08-31

### Features
- Lesson view round 2 (fullscreen chrome, chat math input, LaTeX-aware checker) (acaadf274)
- Exercise view polish (svg scaling, tts, spacing, math color, data text) (5388a09c8)
- Full-bleed mobile exercise surface with floating nav (703c44031)
- Boss round 2 on header height, chat width, callouts, X overlap (4b5a593e8)
- Add scalable tutor chat core (8adc8f0be)
- Boss round on logo, mobile chat, math, landing CTA (0416c40d6)
- Add Teacher course management API (#1102) (26bada802)
- Establish shared app platform boundary (#1101) (daf3b4cd4)

### Fixes
- Cover \leq / \geq / \neq in latex-plain matcher, word-boundary Greek letters (908375561)
- Address review findings on exercise view polish (df787fdcc)
- Kill horizontal overflow on mobile (5631ee09c)
- Apply low-severity review nits on callouts and mobile padding (e22b3b88b)
- Synchronize dependency lock configuration (b4d8ff8bd)
- Isolate development auth cookie (3a63f702d)
- Log the actual cause of course-state proxy 502/503 (e656fec2f)
- Address PR review on math wrapper, tests, and dead code (3f9dcc4a2)
- install pnpm for dev deployments (31e32faed)

### Refactoring
- complete dashboard repository split (2dc67d0d5)
- move dashboard UI to dedicated app (bb8e2dcc3)

### Docs
- Add production content inventory report (9aa989d2b)

### Chores
- add #1129 (f1e660b59)
- add #1128 (8533ca820)
- add #1127 (1a6415cd7)
- add #1126 (3a00dfd34)
- add #1125 (a653ed6a5)
- add #1124 (20b116303)
- add #1123 (9cc3c0aa7)
- add #1122 (f37a2ef32)
- add #1121 (46781aa91)
- add #1120 (9e0e05299)
- add #1119 (b5bb57910)
- Drop dead honeypot form field from signup test helper (863f81a97)
- add #1118 (ad15bdf7d)
- add #1117 (1746221ee)
- add #1116 (91fa748c1)
- add #1115 (7ca2a774e)
- add #1113 (feccee41f)
- add #1109 (ad38033e1)
- Format Teacher release roadmap (0cf711fa6)
- update roadmaps/private-teacher/releases/Release 0 - Measurable Product Contract.md (03fd66d6e)
- update roadmaps/מפת דרכים - המורה הפרטי של A-Guy.md (4d53dd10e)
- update roadmaps/private-teacher/releases/Release 0 - Measurable Product Contract.md (34171ee55)
- create roadmaps/private-teacher/releases/Release 0 - Measurable Product Contract.md (1a1b84c22)
- create roadmaps/private-teacher/releases/ (dae9d4af3)
- update roadmaps/מפת דרכים - המורה הפרטי של A-Guy.md (7806ce5f8)
- create roadmaps/מפת דרכים - המורה הפרטי של A-Guy.md (bcbbd01aa)
- add #1111 (25884d45e)
- add #1112 (dc75b141c)
- Prettier fix on two roadmap markdown files (e38089ebd)
- Format inherited roadmap docs (102331da6)
- update roadmaps/Meeting Summary 23.08.26.md (96530b191)
- update roadmaps/Meeting Summary 23.08.26.md (b641fc01d)
- update roadmaps/Meeting Summary 23.08.26.md (8a85c2705)
- update roadmaps/Meeting Summary 23.08.26.md (fc312da5e)
- update roadmaps/Meeting Summary 23.08.26.md (14ce26edb)
- update roadmaps/Meeting Summary 23.08.26.md (6a58322c3)
- create roadmaps/Meeting Summary 23.08.26.md (1d513563d)
- update roadmaps/Aug-October-2026.md (30dfc0e99)
- create roadmaps/Aug-October-2026.md (4328bf279)
- create roadmaps/ file space (7298be941)
- add #1108 (20678fb34)
- add #1107 (0edf35910)
- add #1106 (b795e1e43)
- add #1105 (cb2da35ba)
- add store workflow deploy-dev (4d9bb67ed)
- add store capability vercel-dev-deploy (299da2e6e)
- add manually triggered dev deployment (05efc0eb2)
- add #1104 (8548e34c4)
- add #1103 (a66f30466)
- add #1102 (5942bdc14)
- add #1101 (0961e82ce)
- add #1100 (e6304909b)
- add #1099 (3f7c332a2)
- release v0.33.0 (d3293f1e1)
- add #1098 (a43b4166d)

### Other
- Revert "chore: add manually triggered dev deployment" (577658e5b)
- Revert "fix: install pnpm for dev deployments" (70d22150e)
- pause dashboard cutover during DNS propagation (6e6b73b95)
## v0.33.10 — 2026-08-30

### Features
- Full-bleed mobile exercise surface with floating nav (703c44031)
- Boss round 2 on header height, chat width, callouts, X overlap (4b5a593e8)
- Add scalable tutor chat core (8adc8f0be)
- Boss round on logo, mobile chat, math, landing CTA (0416c40d6)
- Add Teacher course management API (#1102) (26bada802)
- Establish shared app platform boundary (#1101) (daf3b4cd4)

### Fixes
- Kill horizontal overflow on mobile (5631ee09c)
- Apply low-severity review nits on callouts and mobile padding (e22b3b88b)
- Synchronize dependency lock configuration (b4d8ff8bd)
- Isolate development auth cookie (3a63f702d)
- Log the actual cause of course-state proxy 502/503 (e656fec2f)
- Address PR review on math wrapper, tests, and dead code (3f9dcc4a2)
- install pnpm for dev deployments (31e32faed)

### Refactoring
- complete dashboard repository split (2dc67d0d5)
- move dashboard UI to dedicated app (bb8e2dcc3)

### Docs
- Add production content inventory report (9aa989d2b)

### Chores
- add #1125 (a653ed6a5)
- add #1124 (20b116303)
- add #1123 (9cc3c0aa7)
- add #1122 (f37a2ef32)
- add #1121 (46781aa91)
- add #1120 (9e0e05299)
- add #1119 (b5bb57910)
- Drop dead honeypot form field from signup test helper (863f81a97)
- add #1118 (ad15bdf7d)
- add #1117 (1746221ee)
- add #1116 (91fa748c1)
- add #1115 (7ca2a774e)
- add #1113 (feccee41f)
- add #1109 (ad38033e1)
- Format Teacher release roadmap (0cf711fa6)
- update roadmaps/private-teacher/releases/Release 0 - Measurable Product Contract.md (03fd66d6e)
- update roadmaps/מפת דרכים - המורה הפרטי של A-Guy.md (4d53dd10e)
- update roadmaps/private-teacher/releases/Release 0 - Measurable Product Contract.md (34171ee55)
- create roadmaps/private-teacher/releases/Release 0 - Measurable Product Contract.md (1a1b84c22)
- create roadmaps/private-teacher/releases/ (dae9d4af3)
- update roadmaps/מפת דרכים - המורה הפרטי של A-Guy.md (7806ce5f8)
- create roadmaps/מפת דרכים - המורה הפרטי של A-Guy.md (bcbbd01aa)
- add #1111 (25884d45e)
- add #1112 (dc75b141c)
- Prettier fix on two roadmap markdown files (e38089ebd)
- Format inherited roadmap docs (102331da6)
- update roadmaps/Meeting Summary 23.08.26.md (96530b191)
- update roadmaps/Meeting Summary 23.08.26.md (b641fc01d)
- update roadmaps/Meeting Summary 23.08.26.md (8a85c2705)
- update roadmaps/Meeting Summary 23.08.26.md (fc312da5e)
- update roadmaps/Meeting Summary 23.08.26.md (14ce26edb)
- update roadmaps/Meeting Summary 23.08.26.md (6a58322c3)
- create roadmaps/Meeting Summary 23.08.26.md (1d513563d)
- update roadmaps/Aug-October-2026.md (30dfc0e99)
- create roadmaps/Aug-October-2026.md (4328bf279)
- create roadmaps/ file space (7298be941)
- add #1108 (20678fb34)
- add #1107 (0edf35910)
- add #1106 (b795e1e43)
- add #1105 (cb2da35ba)
- add store workflow deploy-dev (4d9bb67ed)
- add store capability vercel-dev-deploy (299da2e6e)
- add manually triggered dev deployment (05efc0eb2)
- add #1104 (8548e34c4)
- add #1103 (a66f30466)
- add #1102 (5942bdc14)
- add #1101 (0961e82ce)
- add #1100 (e6304909b)
- add #1099 (3f7c332a2)
- release v0.33.0 (d3293f1e1)
- add #1098 (a43b4166d)

### Other
- Revert "chore: add manually triggered dev deployment" (577658e5b)
- Revert "fix: install pnpm for dev deployments" (70d22150e)
- pause dashboard cutover during DNS propagation (6e6b73b95)
## v0.33.9 — 2026-08-29

### Features
- Full-bleed mobile exercise surface with floating nav (703c44031)
- Boss round 2 on header height, chat width, callouts, X overlap (4b5a593e8)
- Add scalable tutor chat core (8adc8f0be)
- Boss round on logo, mobile chat, math, landing CTA (0416c40d6)
- Add Teacher course management API (#1102) (26bada802)
- Establish shared app platform boundary (#1101) (daf3b4cd4)

### Fixes
- Kill horizontal overflow on mobile (5631ee09c)
- Apply low-severity review nits on callouts and mobile padding (e22b3b88b)
- Synchronize dependency lock configuration (b4d8ff8bd)
- Isolate development auth cookie (3a63f702d)
- Log the actual cause of course-state proxy 502/503 (e656fec2f)
- Address PR review on math wrapper, tests, and dead code (3f9dcc4a2)
- install pnpm for dev deployments (31e32faed)

### Refactoring
- complete dashboard repository split (2dc67d0d5)
- move dashboard UI to dedicated app (bb8e2dcc3)

### Docs
- Add production content inventory report (9aa989d2b)

### Chores
- add #1123 (9cc3c0aa7)
- add #1122 (f37a2ef32)
- add #1121 (46781aa91)
- add #1120 (9e0e05299)
- add #1119 (b5bb57910)
- Drop dead honeypot form field from signup test helper (863f81a97)
- add #1118 (ad15bdf7d)
- add #1117 (1746221ee)
- add #1116 (91fa748c1)
- add #1115 (7ca2a774e)
- add #1113 (feccee41f)
- add #1109 (ad38033e1)
- Format Teacher release roadmap (0cf711fa6)
- update roadmaps/private-teacher/releases/Release 0 - Measurable Product Contract.md (03fd66d6e)
- update roadmaps/מפת דרכים - המורה הפרטי של A-Guy.md (4d53dd10e)
- update roadmaps/private-teacher/releases/Release 0 - Measurable Product Contract.md (34171ee55)
- create roadmaps/private-teacher/releases/Release 0 - Measurable Product Contract.md (1a1b84c22)
- create roadmaps/private-teacher/releases/ (dae9d4af3)
- update roadmaps/מפת דרכים - המורה הפרטי של A-Guy.md (7806ce5f8)
- create roadmaps/מפת דרכים - המורה הפרטי של A-Guy.md (bcbbd01aa)
- add #1111 (25884d45e)
- add #1112 (dc75b141c)
- Prettier fix on two roadmap markdown files (e38089ebd)
- Format inherited roadmap docs (102331da6)
- update roadmaps/Meeting Summary 23.08.26.md (96530b191)
- update roadmaps/Meeting Summary 23.08.26.md (b641fc01d)
- update roadmaps/Meeting Summary 23.08.26.md (8a85c2705)
- update roadmaps/Meeting Summary 23.08.26.md (fc312da5e)
- update roadmaps/Meeting Summary 23.08.26.md (14ce26edb)
- update roadmaps/Meeting Summary 23.08.26.md (6a58322c3)
- create roadmaps/Meeting Summary 23.08.26.md (1d513563d)
- update roadmaps/Aug-October-2026.md (30dfc0e99)
- create roadmaps/Aug-October-2026.md (4328bf279)
- create roadmaps/ file space (7298be941)
- add #1108 (20678fb34)
- add #1107 (0edf35910)
- add #1106 (b795e1e43)
- add #1105 (cb2da35ba)
- add store workflow deploy-dev (4d9bb67ed)
- add store capability vercel-dev-deploy (299da2e6e)
- add manually triggered dev deployment (05efc0eb2)
- add #1104 (8548e34c4)
- add #1103 (a66f30466)
- add #1102 (5942bdc14)
- add #1101 (0961e82ce)
- add #1100 (e6304909b)
- add #1099 (3f7c332a2)
- release v0.33.0 (d3293f1e1)
- add #1098 (a43b4166d)

### Other
- Revert "chore: add manually triggered dev deployment" (577658e5b)
- Revert "fix: install pnpm for dev deployments" (70d22150e)
- pause dashboard cutover during DNS propagation (6e6b73b95)
## v0.33.8 — 2026-08-28

### Features
- Full-bleed mobile exercise surface with floating nav (703c44031)
- Boss round 2 on header height, chat width, callouts, X overlap (4b5a593e8)
- Add scalable tutor chat core (8adc8f0be)
- Boss round on logo, mobile chat, math, landing CTA (0416c40d6)
- Add Teacher course management API (#1102) (26bada802)
- Establish shared app platform boundary (#1101) (daf3b4cd4)

### Fixes
- Kill horizontal overflow on mobile (5631ee09c)
- Apply low-severity review nits on callouts and mobile padding (e22b3b88b)
- Synchronize dependency lock configuration (b4d8ff8bd)
- Isolate development auth cookie (3a63f702d)
- Log the actual cause of course-state proxy 502/503 (e656fec2f)
- Address PR review on math wrapper, tests, and dead code (3f9dcc4a2)
- install pnpm for dev deployments (31e32faed)

### Refactoring
- complete dashboard repository split (2dc67d0d5)
- move dashboard UI to dedicated app (bb8e2dcc3)

### Docs
- Add production content inventory report (9aa989d2b)

### Chores
- add #1121 (46781aa91)
- add #1120 (9e0e05299)
- add #1119 (b5bb57910)
- Drop dead honeypot form field from signup test helper (863f81a97)
- add #1118 (ad15bdf7d)
- add #1117 (1746221ee)
- add #1116 (91fa748c1)
- add #1115 (7ca2a774e)
- add #1113 (feccee41f)
- add #1109 (ad38033e1)
- Format Teacher release roadmap (0cf711fa6)
- update roadmaps/private-teacher/releases/Release 0 - Measurable Product Contract.md (03fd66d6e)
- update roadmaps/מפת דרכים - המורה הפרטי של A-Guy.md (4d53dd10e)
- update roadmaps/private-teacher/releases/Release 0 - Measurable Product Contract.md (34171ee55)
- create roadmaps/private-teacher/releases/Release 0 - Measurable Product Contract.md (1a1b84c22)
- create roadmaps/private-teacher/releases/ (dae9d4af3)
- update roadmaps/מפת דרכים - המורה הפרטי של A-Guy.md (7806ce5f8)
- create roadmaps/מפת דרכים - המורה הפרטי של A-Guy.md (bcbbd01aa)
- add #1111 (25884d45e)
- add #1112 (dc75b141c)
- Prettier fix on two roadmap markdown files (e38089ebd)
- Format inherited roadmap docs (102331da6)
- update roadmaps/Meeting Summary 23.08.26.md (96530b191)
- update roadmaps/Meeting Summary 23.08.26.md (b641fc01d)
- update roadmaps/Meeting Summary 23.08.26.md (8a85c2705)
- update roadmaps/Meeting Summary 23.08.26.md (fc312da5e)
- update roadmaps/Meeting Summary 23.08.26.md (14ce26edb)
- update roadmaps/Meeting Summary 23.08.26.md (6a58322c3)
- create roadmaps/Meeting Summary 23.08.26.md (1d513563d)
- update roadmaps/Aug-October-2026.md (30dfc0e99)
- create roadmaps/Aug-October-2026.md (4328bf279)
- create roadmaps/ file space (7298be941)
- add #1108 (20678fb34)
- add #1107 (0edf35910)
- add #1106 (b795e1e43)
- add #1105 (cb2da35ba)
- add store workflow deploy-dev (4d9bb67ed)
- add store capability vercel-dev-deploy (299da2e6e)
- add manually triggered dev deployment (05efc0eb2)
- add #1104 (8548e34c4)
- add #1103 (a66f30466)
- add #1102 (5942bdc14)
- add #1101 (0961e82ce)
- add #1100 (e6304909b)
- add #1099 (3f7c332a2)
- release v0.33.0 (d3293f1e1)
- add #1098 (a43b4166d)

### Other
- Revert "chore: add manually triggered dev deployment" (577658e5b)
- Revert "fix: install pnpm for dev deployments" (70d22150e)
- pause dashboard cutover during DNS propagation (6e6b73b95)
## v0.33.7 — 2026-08-27

### Features
- Full-bleed mobile exercise surface with floating nav (703c44031)
- Boss round 2 on header height, chat width, callouts, X overlap (4b5a593e8)
- Add scalable tutor chat core (8adc8f0be)
- Boss round on logo, mobile chat, math, landing CTA (0416c40d6)
- Add Teacher course management API (#1102) (26bada802)
- Establish shared app platform boundary (#1101) (daf3b4cd4)

### Fixes
- Kill horizontal overflow on mobile (5631ee09c)
- Apply low-severity review nits on callouts and mobile padding (e22b3b88b)
- Synchronize dependency lock configuration (b4d8ff8bd)
- Isolate development auth cookie (3a63f702d)
- Log the actual cause of course-state proxy 502/503 (e656fec2f)
- Address PR review on math wrapper, tests, and dead code (3f9dcc4a2)
- install pnpm for dev deployments (31e32faed)

### Refactoring
- complete dashboard repository split (2dc67d0d5)
- move dashboard UI to dedicated app (bb8e2dcc3)

### Docs
- Add production content inventory report (9aa989d2b)

### Chores
- add #1119 (b5bb57910)
- Drop dead honeypot form field from signup test helper (863f81a97)
- add #1118 (ad15bdf7d)
- add #1117 (1746221ee)
- add #1116 (91fa748c1)
- add #1115 (7ca2a774e)
- add #1113 (feccee41f)
- add #1109 (ad38033e1)
- Format Teacher release roadmap (0cf711fa6)
- update roadmaps/private-teacher/releases/Release 0 - Measurable Product Contract.md (03fd66d6e)
- update roadmaps/מפת דרכים - המורה הפרטי של A-Guy.md (4d53dd10e)
- update roadmaps/private-teacher/releases/Release 0 - Measurable Product Contract.md (34171ee55)
- create roadmaps/private-teacher/releases/Release 0 - Measurable Product Contract.md (1a1b84c22)
- create roadmaps/private-teacher/releases/ (dae9d4af3)
- update roadmaps/מפת דרכים - המורה הפרטי של A-Guy.md (7806ce5f8)
- create roadmaps/מפת דרכים - המורה הפרטי של A-Guy.md (bcbbd01aa)
- add #1111 (25884d45e)
- add #1112 (dc75b141c)
- Prettier fix on two roadmap markdown files (e38089ebd)
- Format inherited roadmap docs (102331da6)
- update roadmaps/Meeting Summary 23.08.26.md (96530b191)
- update roadmaps/Meeting Summary 23.08.26.md (b641fc01d)
- update roadmaps/Meeting Summary 23.08.26.md (8a85c2705)
- update roadmaps/Meeting Summary 23.08.26.md (fc312da5e)
- update roadmaps/Meeting Summary 23.08.26.md (14ce26edb)
- update roadmaps/Meeting Summary 23.08.26.md (6a58322c3)
- create roadmaps/Meeting Summary 23.08.26.md (1d513563d)
- update roadmaps/Aug-October-2026.md (30dfc0e99)
- create roadmaps/Aug-October-2026.md (4328bf279)
- create roadmaps/ file space (7298be941)
- add #1108 (20678fb34)
- add #1107 (0edf35910)
- add #1106 (b795e1e43)
- add #1105 (cb2da35ba)
- add store workflow deploy-dev (4d9bb67ed)
- add store capability vercel-dev-deploy (299da2e6e)
- add manually triggered dev deployment (05efc0eb2)
- add #1104 (8548e34c4)
- add #1103 (a66f30466)
- add #1102 (5942bdc14)
- add #1101 (0961e82ce)
- add #1100 (e6304909b)
- add #1099 (3f7c332a2)
- release v0.33.0 (d3293f1e1)
- add #1098 (a43b4166d)

### Other
- Revert "chore: add manually triggered dev deployment" (577658e5b)
- Revert "fix: install pnpm for dev deployments" (70d22150e)
- pause dashboard cutover during DNS propagation (6e6b73b95)
## v0.33.6 — 2026-08-26

### Features
- Add scalable tutor chat core (8adc8f0be)
- Boss round on logo, mobile chat, math, landing CTA (0416c40d6)
- Add Teacher course management API (#1102) (26bada802)
- Establish shared app platform boundary (#1101) (daf3b4cd4)

### Fixes
- Synchronize dependency lock configuration (b4d8ff8bd)
- Isolate development auth cookie (3a63f702d)
- Log the actual cause of course-state proxy 502/503 (e656fec2f)
- Address PR review on math wrapper, tests, and dead code (3f9dcc4a2)
- install pnpm for dev deployments (31e32faed)

### Refactoring
- complete dashboard repository split (2dc67d0d5)
- move dashboard UI to dedicated app (bb8e2dcc3)

### Docs
- Add production content inventory report (9aa989d2b)

### Chores
- add #1113 (feccee41f)
- add #1109 (ad38033e1)
- Format Teacher release roadmap (0cf711fa6)
- update roadmaps/private-teacher/releases/Release 0 - Measurable Product Contract.md (03fd66d6e)
- update roadmaps/מפת דרכים - המורה הפרטי של A-Guy.md (4d53dd10e)
- update roadmaps/private-teacher/releases/Release 0 - Measurable Product Contract.md (34171ee55)
- create roadmaps/private-teacher/releases/Release 0 - Measurable Product Contract.md (1a1b84c22)
- create roadmaps/private-teacher/releases/ (dae9d4af3)
- update roadmaps/מפת דרכים - המורה הפרטי של A-Guy.md (7806ce5f8)
- create roadmaps/מפת דרכים - המורה הפרטי של A-Guy.md (bcbbd01aa)
- add #1111 (25884d45e)
- add #1112 (dc75b141c)
- Prettier fix on two roadmap markdown files (e38089ebd)
- Format inherited roadmap docs (102331da6)
- update roadmaps/Meeting Summary 23.08.26.md (96530b191)
- update roadmaps/Meeting Summary 23.08.26.md (b641fc01d)
- update roadmaps/Meeting Summary 23.08.26.md (8a85c2705)
- update roadmaps/Meeting Summary 23.08.26.md (fc312da5e)
- update roadmaps/Meeting Summary 23.08.26.md (14ce26edb)
- update roadmaps/Meeting Summary 23.08.26.md (6a58322c3)
- create roadmaps/Meeting Summary 23.08.26.md (1d513563d)
- update roadmaps/Aug-October-2026.md (30dfc0e99)
- create roadmaps/Aug-October-2026.md (4328bf279)
- create roadmaps/ file space (7298be941)
- add #1108 (20678fb34)
- add #1107 (0edf35910)
- add #1106 (b795e1e43)
- add #1105 (cb2da35ba)
- add store workflow deploy-dev (4d9bb67ed)
- add store capability vercel-dev-deploy (299da2e6e)
- add manually triggered dev deployment (05efc0eb2)
- add #1104 (8548e34c4)
- add #1103 (a66f30466)
- add #1102 (5942bdc14)
- add #1101 (0961e82ce)
- add #1100 (e6304909b)
- add #1099 (3f7c332a2)
- release v0.33.0 (d3293f1e1)
- add #1098 (a43b4166d)

### Other
- Revert "chore: add manually triggered dev deployment" (577658e5b)
- Revert "fix: install pnpm for dev deployments" (70d22150e)
- pause dashboard cutover during DNS propagation (6e6b73b95)
## v0.33.5 — 2026-08-25

### Features
- Boss round on logo, mobile chat, math, landing CTA (0416c40d6)
- Add Teacher course management API (#1102) (26bada802)
- Establish shared app platform boundary (#1101) (daf3b4cd4)

### Fixes
- Isolate development auth cookie (3a63f702d)
- Log the actual cause of course-state proxy 502/503 (e656fec2f)
- Address PR review on math wrapper, tests, and dead code (3f9dcc4a2)
- install pnpm for dev deployments (31e32faed)

### Refactoring
- complete dashboard repository split (2dc67d0d5)
- move dashboard UI to dedicated app (bb8e2dcc3)

### Chores
- Format Teacher release roadmap (0cf711fa6)
- update roadmaps/private-teacher/releases/Release 0 - Measurable Product Contract.md (03fd66d6e)
- update roadmaps/מפת דרכים - המורה הפרטי של A-Guy.md (4d53dd10e)
- update roadmaps/private-teacher/releases/Release 0 - Measurable Product Contract.md (34171ee55)
- create roadmaps/private-teacher/releases/Release 0 - Measurable Product Contract.md (1a1b84c22)
- create roadmaps/private-teacher/releases/ (dae9d4af3)
- update roadmaps/מפת דרכים - המורה הפרטי של A-Guy.md (7806ce5f8)
- create roadmaps/מפת דרכים - המורה הפרטי של A-Guy.md (bcbbd01aa)
- add #1111 (25884d45e)
- add #1112 (dc75b141c)
- Prettier fix on two roadmap markdown files (e38089ebd)
- Format inherited roadmap docs (102331da6)
- update roadmaps/Meeting Summary 23.08.26.md (96530b191)
- update roadmaps/Meeting Summary 23.08.26.md (b641fc01d)
- update roadmaps/Meeting Summary 23.08.26.md (8a85c2705)
- update roadmaps/Meeting Summary 23.08.26.md (fc312da5e)
- update roadmaps/Meeting Summary 23.08.26.md (14ce26edb)
- update roadmaps/Meeting Summary 23.08.26.md (6a58322c3)
- create roadmaps/Meeting Summary 23.08.26.md (1d513563d)
- update roadmaps/Aug-October-2026.md (30dfc0e99)
- create roadmaps/Aug-October-2026.md (4328bf279)
- create roadmaps/ file space (7298be941)
- add #1108 (20678fb34)
- add #1107 (0edf35910)
- add #1106 (b795e1e43)
- add #1105 (cb2da35ba)
- add store workflow deploy-dev (4d9bb67ed)
- add store capability vercel-dev-deploy (299da2e6e)
- add manually triggered dev deployment (05efc0eb2)
- add #1104 (8548e34c4)
- add #1103 (a66f30466)
- add #1102 (5942bdc14)
- add #1101 (0961e82ce)
- add #1100 (e6304909b)
- add #1099 (3f7c332a2)
- release v0.33.0 (d3293f1e1)
- add #1098 (a43b4166d)

### Other
- Revert "chore: add manually triggered dev deployment" (577658e5b)
- Revert "fix: install pnpm for dev deployments" (70d22150e)
- pause dashboard cutover during DNS propagation (6e6b73b95)
## v0.33.4 — 2026-08-23

### Features
- Add Teacher course management API (#1102) (26bada802)
- Establish shared app platform boundary (#1101) (daf3b4cd4)

### Fixes
- install pnpm for dev deployments (31e32faed)

### Refactoring
- complete dashboard repository split (2dc67d0d5)
- move dashboard UI to dedicated app (bb8e2dcc3)

### Chores
- add #1106 (b795e1e43)
- add #1105 (cb2da35ba)
- add store workflow deploy-dev (4d9bb67ed)
- add store capability vercel-dev-deploy (299da2e6e)
- add manually triggered dev deployment (05efc0eb2)
- add #1104 (8548e34c4)
- add #1103 (a66f30466)
- add #1102 (5942bdc14)
- add #1101 (0961e82ce)
- add #1100 (e6304909b)
- add #1099 (3f7c332a2)
- release v0.33.0 (d3293f1e1)
- add #1098 (a43b4166d)

### Other
- Revert "chore: add manually triggered dev deployment" (577658e5b)
- Revert "fix: install pnpm for dev deployments" (70d22150e)
- pause dashboard cutover during DNS propagation (6e6b73b95)
## v0.33.3 — 2026-08-22

### Features
- Add Teacher course management API (#1102) (26bada802)
- Establish shared app platform boundary (#1101) (daf3b4cd4)

### Fixes
- install pnpm for dev deployments (31e32faed)

### Refactoring
- complete dashboard repository split (2dc67d0d5)
- move dashboard UI to dedicated app (bb8e2dcc3)

### Chores
- add store workflow deploy-dev (4d9bb67ed)
- add store capability vercel-dev-deploy (299da2e6e)
- add manually triggered dev deployment (05efc0eb2)
- add #1104 (8548e34c4)
- add #1103 (a66f30466)
- add #1102 (5942bdc14)
- add #1101 (0961e82ce)
- add #1100 (e6304909b)
- add #1099 (3f7c332a2)
- release v0.33.0 (d3293f1e1)
- add #1098 (a43b4166d)

### Other
- Revert "chore: add manually triggered dev deployment" (577658e5b)
- Revert "fix: install pnpm for dev deployments" (70d22150e)
- pause dashboard cutover during DNS propagation (6e6b73b95)
## v0.33.2 — 2026-08-21

### Chores
- add #1102 (5942bdc14)
- add #1101 (0961e82ce)
- add #1100 (e6304909b)
- add #1099 (3f7c332a2)
- release v0.33.0 (d3293f1e1)
- add #1098 (a43b4166d)
## v0.33.1 — 2026-08-20

### Features
- Proxy course-state PATCH through Web with service token (4e1e123e6)
- Active learners per course from users.currentCourse (#1093) (9a30bb6ae)
- Sync currentCourse + lastLoginAt to admin on 3 triggers (#1092) (aba630fd6)
- Track LLM token usage + spend cap + tokens tab (Batch B — 3 of 3) (#1090) (9e71733d7)
- Track lesson session duration + surface avg time per lesson and per type (7bdd45972)
- Track lesson opens and surface top-N on dashboard (35a39eba3)
- Group sections into Users / Content / Engagement / Revenue tabs (36582326d)
- Expand metrics — today bucket, growth %, median, stddev, year view (9fb648d8b)
- Port admin dashboard widgets with A-Guy-Web design system (0d1e8c04a)
- Add admin-gated /dashboard route with rewritten metrics API (4dfa7dc00)

### Fixes
- Use requireUser guard on course-state proxy for lint (f396ad2d7)
- Address review nits on #1089 — session index, Zod cap, deps (d42c1679a)
- Address review nits on #1086 — index-safe lookup, dedup, race (43ca89bef)
- Two review nits — 7-card grid + flat trend renders as no-change (667baa6d2)
- Independent count for contentCounts.courses (bef678e3c)
- Address PR-B2 review — refetch guard, error state, i18n, locale (f8873d4d6)
- Move page under (frontend) route group + fold review nits (71a94bd3e)

### Chores
- release v0.33.0 (d3293f1e1)
- add #1098 (a43b4166d)
- add #1097 (b33dd6fd4)
- add #1096 (10af9d3ad)
- add #1094 (8d10d4df4)
- add #1093 (47f10910e)
- add #1092 (a07dd3208)
- add #1091 (c860399dd)
- Address token widget follow-ups L1, L2, L3 (#1091) (e196c2b54)
- add #1090 (f54afa605)
- add #1089 (58f5383ad)
- add #1086 (b9b8a166f)
- add #1088 (670fce70d)
- add #1087 (740d333ff)
- add #1085 (e9a604d37)
- add #1083 (b5549f9dd)
- add #1082 (86f5bde3e)
- Apply cleanup nits from earlier reviews (ffb699fd9)
- add #1081 (0b4aa24b6)
- add #1080 (e1d4149bf)
- Remove external dashboard tracking pipeline (cc2f7ea7f)
- add #1078 (5642ed094)
- add #1077 (ead3aa44f)
- release v0.32.0 (62f815599)
- add #1076 (ae69e08ea)
## v0.33.0 — 2026-08-19

### Features
- Proxy course-state PATCH through Web with service token (#1096) (4e1e123e6)

### Fixes
- Use requireUser guard on course-state proxy for lint (f396ad2d7)

## v0.32.3 — 2026-08-19

### Features
- Active learners per course from users.currentCourse (#1093) (9a30bb6ae)
- Sync currentCourse + lastLoginAt to admin on 3 triggers (#1092) (aba630fd6)
- Track LLM token usage + spend cap + tokens tab (Batch B — 3 of 3) (#1090) (9e71733d7)
- Track lesson session duration + surface avg time per lesson and per type (7bdd45972)
- Track lesson opens and surface top-N on dashboard (35a39eba3)
- Group sections into Users / Content / Engagement / Revenue tabs (36582326d)
- Expand metrics — today bucket, growth %, median, stddev, year view (9fb648d8b)
- Port admin dashboard widgets with A-Guy-Web design system (0d1e8c04a)
- Add admin-gated /dashboard route with rewritten metrics API (4dfa7dc00)

### Fixes
- Address review nits on #1089 — session index, Zod cap, deps (d42c1679a)
- Address review nits on #1086 — index-safe lookup, dedup, race (43ca89bef)
- Two review nits — 7-card grid + flat trend renders as no-change (667baa6d2)
- Independent count for contentCounts.courses (bef678e3c)
- Address PR-B2 review — refetch guard, error state, i18n, locale (f8873d4d6)
- Move page under (frontend) route group + fold review nits (71a94bd3e)

### Chores
- add #1093 (47f10910e)
- add #1092 (a07dd3208)
- add #1091 (c860399dd)
- Address token widget follow-ups L1, L2, L3 (#1091) (e196c2b54)
- add #1090 (f54afa605)
- add #1089 (58f5383ad)
- add #1086 (b9b8a166f)
- add #1088 (670fce70d)
- add #1087 (740d333ff)
- add #1085 (e9a604d37)
- add #1083 (b5549f9dd)
- add #1082 (86f5bde3e)
- Apply cleanup nits from earlier reviews (ffb699fd9)
- add #1081 (0b4aa24b6)
- add #1080 (e1d4149bf)
- Remove external dashboard tracking pipeline (cc2f7ea7f)
- add #1078 (5642ed094)
- add #1077 (ead3aa44f)
- release v0.32.0 (62f815599)
- add #1076 (ae69e08ea)
## v0.32.2 — 2026-08-18

### Features
- Group sections into Users / Content / Engagement / Revenue tabs (36582326d)
- Expand metrics — today bucket, growth %, median, stddev, year view (9fb648d8b)
- Port admin dashboard widgets with A-Guy-Web design system (0d1e8c04a)
- Add admin-gated /dashboard route with rewritten metrics API (4dfa7dc00)

### Fixes
- Two review nits — 7-card grid + flat trend renders as no-change (667baa6d2)
- Independent count for contentCounts.courses (bef678e3c)
- Address PR-B2 review — refetch guard, error state, i18n, locale (f8873d4d6)
- Move page under (frontend) route group + fold review nits (71a94bd3e)

### Chores
- add #1085 (e9a604d37)
- add #1083 (b5549f9dd)
- add #1082 (86f5bde3e)
- Apply cleanup nits from earlier reviews (ffb699fd9)
- add #1081 (0b4aa24b6)
- add #1080 (e1d4149bf)
- Remove external dashboard tracking pipeline (cc2f7ea7f)
- add #1078 (5642ed094)
- add #1077 (ead3aa44f)
- release v0.32.0 (62f815599)
- add #1076 (ae69e08ea)
## v0.32.1 — 2026-08-17

### Fixes
- Transform outbound payload to dashboard's expected shape (5aaa64ce4)
- Validate /api/track batch shape and fix loadLessonContext relation resolution (3840300dc)
- Address review findings and unblock ci (1547f67e7)

### Chores
- release v0.32.0 (62f815599)
- add #1076 (ae69e08ea)
- add #1075 (362631f65)
- add #1074 (303e12f4e)
- set engine model (1409e8577)
- set engine model (09f531e58)
- set engine model (61811ac0d)
- add #1073 (9026dd23d)
- feat(analytics): wire event tracking to external dashboard + env kill-switch (fa81d59d1)
- add #1071 (d9699a98a)
- add #1070 (75c7cfb6b)
- release v0.31.7 (2ccb25002)
- add #1069 (7aa909b14)
## v0.32.0 — 2026-08-16

### Features
- Wire event tracking to external analytics dashboard with server-only proxy and `NEXT_PUBLIC_ANALYTICS_ENABLED` kill-switch (fa81d59d1)

### Bug Fixes
- Transform outbound analytics payload to dashboard's expected shape (5aaa64ce4)
- Validate `/api/track` batch shape and fix `loadLessonContext` relation resolution (3840300dc)
- Address analytics review findings and unblock CI (1547f67e7)

## v0.31.8 — 2026-08-16

### Fixes
- Include lesson context in chat (0e77f8964)

### Chores
- release v0.31.7 (2ccb25002)
- add #1069 (7aa909b14)
- add #1068 (dd07a1774)
- add #1067 (a397f3eed)
- add #1066 (1a0904c4f)
- add #1065 (0435e5e38)
- add #1064 (6ed3384ed)
- add #1063 (e012ae867)
- add #1062 (cf23c457f)
- add #1061 (09c85c317)
- release v0.31.3 (99e5920a8)
- add #1060 (a6584fe94)
## [0.31.7] - 2026-08-15

### Bug Fixes

- Include lesson context in chat

### Maintenance

- **changelog:** add #1067
- **changelog:** add #1066
- **release:** sync main promotion back to dev
- **changelog:** add #1065
- release v0.31.6 (#1065) (#1065)
- **changelog:** add #1064
- **release:** sync main promotion back to dev
- **changelog:** add #1063
- release v0.31.5 (#1063) (#1063)
- **changelog:** add #1062
- **release:** sync main promotion back to dev
- **changelog:** add #1061
- release v0.31.4 (#1061) (#1061)
- **changelog:** release v0.31.3
- **changelog:** add #1060

### Other Changes

- Merge pull request #1067 from A-Guy-educ/fix/lesson-chat-pdf-context
- Merge pull request #1066 from A-Guy-educ/dev
- Merge pull request #1064 from A-Guy-educ/dev
- Merge pull request #1062 from A-Guy-educ/dev


## [0.31.7] - 2026-08-15

### Bug Fixes

- Include lesson context in chat

### Maintenance

- **changelog:** add #1067
- **changelog:** add #1066
- **release:** sync main promotion back to dev
- **changelog:** add #1065
- release v0.31.6 (#1065) (#1065)
- **changelog:** add #1064
- **release:** sync main promotion back to dev
- **changelog:** add #1063
- release v0.31.5 (#1063) (#1063)
- **changelog:** add #1062
- **release:** sync main promotion back to dev
- **changelog:** add #1061
- release v0.31.4 (#1061) (#1061)
- **changelog:** release v0.31.3
- **changelog:** add #1060

### Other Changes

- Merge pull request #1067 from A-Guy-educ/fix/lesson-chat-pdf-context
- Merge pull request #1066 from A-Guy-educ/dev
- Merge pull request #1064 from A-Guy-educ/dev
- Merge pull request #1062 from A-Guy-educ/dev


## v0.31.6 — 2026-08-15

### Chores
- add #1064 (6ed3384ed)
- add #1063 (e012ae867)
- add #1062 (cf23c457f)
- add #1061 (09c85c317)
- release v0.31.3 (99e5920a8)
- add #1060 (a6584fe94)
## v0.31.5 — 2026-08-14

### Chores
- add #1062 (cf23c457f)
- add #1061 (09c85c317)
- release v0.31.3 (99e5920a8)
- add #1060 (a6584fe94)
## v0.31.4 — 2026-08-13

### Fixes
- Scan across inline nodes when rendering ::text-<token> markdown (383e647b6)
- Apply ::text-<token>{} inside admin HTML blocks (1204fc89a)
- Apply ::text-<token>{} to Lexical/HTML rendered CMS pages (3cc239fd3)
- Render ::text-dark-<color> and ::text-wine-red markdown tokens (9329b8589)
- Render ::text-<color> and ::text-size-<name> markdown tokens (55584f101)

### Chores
- release v0.31.3 (99e5920a8)
- add #1060 (a6584fe94)
- add #1059 (e2b99eb57)
- add #1058 (5976a16e1)
- add #1057 (1e8bc3dd1)
- add #1056 (13e15dbb3)
- add #1055 (c85c69c28)
- add #1054 (512b6c4a5)
- add #1053 (a263baafd)
- add #1052 (0852db473)
- add #1051 (f61bd0b4e)
- add #1050 (b5bff5bec)
- release v0.31.0 (a2370376a)
- add #1049 (8449fe06e)
## v0.31.3 — 2026-08-12

### Fixes
- Scan across inline nodes when rendering ::text-<token> markdown (383e647b6)
- Apply ::text-<token>{} inside admin HTML blocks (1204fc89a)
- Apply ::text-<token>{} to Lexical/HTML rendered CMS pages (3cc239fd3)
- Render ::text-dark-<color> and ::text-wine-red markdown tokens (9329b8589)

### Chores
- add #1058 (5976a16e1)
- add #1057 (1e8bc3dd1)
- add #1056 (13e15dbb3)
- add #1055 (c85c69c28)
- add #1054 (512b6c4a5)
- sync main promotion back to dev (e91a0dbcf)
- add #1053 (a263baafd)

## v0.31.2 — 2026-08-12

### Fixes
- Render ::text-<color> and ::text-size-<name> markdown tokens (55584f101)

### Chores
- add #1052 (0852db473)
- add #1051 (f61bd0b4e)
- add #1050 (b5bff5bec)
- release v0.31.0 (a2370376a)
- add #1049 (8449fe06e)
## v0.31.1 — 2026-08-11

### Features
- Prefer Piper TTS endpoint over browser voice for Hebrew narration (2c32dee2a)
- Rank Hebrew TTS voices to pick the least-robotic option (e5603d6a8)
- Chat view — chat-native free-response bubble (ada79c620)
- Stream AI responses in the Chat view (bcc7ff805)
- Chat view — quick-action chips (hint / explain / skip) (55022f947)
- Chat view — correct-answer bubble + per-exercise progress (ee47d6877)
- Chat view visual polish — flat questions + chat-native MC (2bc98303f)
- Chat view — section-by-section walk with feedback + auto-correction (50375738f)
- Rework Chat view as a reskin of the existing exercise flow (9532bbec3)
- Fetch chat lesson script from Payload chat-lessons collection (bceec73e5)
- Add Chat view as a fifth lesson tab (956070803)
- Defer exercise-context AI call to student's first message (6ed7bd9e6)

### Fixes
- Allow blob: media sources for Piper TTS audio playback (5b75582f5)
- Fall back on Piper timeout, clean up on unmount, env-configurable endpoint (e11454bc1)
- Render geometricLoci in axis blocks (4f0e0c3a8)
- Pin nanoid 3.x override so postcss stays CJS-compatible (5eaad176f)
- Bump nanoid to patch CVE-2026-67213 and CVE-2026-67214 (245afd1e8)
- Address PR review on chat view streaming (c1b3c0ef3)
- Address PR review on chat view quick actions (88efcde4a)
- PR review — chat-native guard is now an allowlist + polish (46d1fb344)
- PR review — chat-native path handles more block types + media (5275bd0a3)
- Inject current section context into every chat request (e2f5b477b)
- PR review — TTS narration, send race, pending bubble chrome (a20344dc0)
- PR review — sanitize chat contentHtml, tighten query, guard switch (d7f1534c7)
- Honor admin-set visibleRenderers on lesson intro (2f36bb108)
- Address PR review — TTS loop and default chat visibility (22c138c9f)
- Correct invalid Tailwind gap class in OptionsBubble (296e76d20)
- Clear pending exercise context on nav-away, retain on send failure (63c17ebe6)
- Route helper action prompts through pending exercise context (2216fe3ea)
- Strip step-context before exercise-context on history load (abb2d9d3a)
- Open formula composer in free-response answer box (20119f2c1)
- Reject unit-suffixed dimensions instead of injecting a truncated viewBox (5da35fb04)
- Address PR review feedback (d97ca88a8)
- Inject viewBox on render so uploaded SVGs scale correctly (30e7f87a7)

### Chores
- release v0.31.0 (a2370376a)
- add #1049 (8449fe06e)
- add #1048 (0cf35e1d4)
- add #1047 (df5da822c)
- add #1046 (519a31cdd)
- add #1045 (dc8e291eb)
- add #1042 (3f39db51d)
- add #1043 (e5ea8e97d)
- add #1040 (674d54352)
- add #1039 (c6ffe7d70)
- add #1038 (ed3a6f77f)
- add #1037 (164267504)
- add #1036 (7a7801897)
- add #1035 (0f673fb98)
- add #1034 (4e087a830)
- add #1033 (f6bce0569)
- add #1032 (a75364a66)
- add #1031 (bb819c3f2)
- add #1030 (4b67e4393)
- add #1025 (7b01bc7c2)
- add #1029 (10f8fd4b5)
- add #1028 (ef5bd9b26)
- add #1026 (7c467221b)
- add #1027 (a2655634a)
- Patch 4 high-severity transitive vulns via pnpm overrides (a07e27f71)
- add #1024 (48d3876d9)
- add #1023 (54af4f0ef)
- add #1022 (ebf21f864)
- add #1021 (7f08102cc)
- add #1020 (fac50b2ec)
- add #1019 (721c3c028)
## v0.31.0 — 2026-08-10

### Features
- Chat view — chat-native free-response bubble (ada79c620)
- Stream AI responses in the Chat view (bcc7ff805)
- Prefer Piper TTS endpoint over browser voice for Hebrew narration (2c32dee2a)
- Rank Hebrew TTS voices to pick the least-robotic option (e5603d6a8)

### Fixes
- Allow blob: media sources for Piper TTS audio playback (5b75582f5)
- Fall back on Piper timeout, clean up on unmount, env-configurable endpoint (e11454bc1)
- Render geometricLoci in axis blocks (4f0e0c3a8)
- Pin nanoid 3.x override so postcss stays CJS-compatible (5eaad176f)
- Bump nanoid to patch CVE-2026-67213 and CVE-2026-67214 (245afd1e8)
- Address PR review on chat view streaming (c1b3c0ef3)

## v0.30.16 — 2026-08-06

### Features
- Chat view — quick-action chips (hint / explain / skip) (55022f947)
- Chat view — correct-answer bubble + per-exercise progress (ee47d6877)
- Chat view visual polish — flat questions + chat-native MC (2bc98303f)
- Chat view — section-by-section walk with feedback + auto-correction (50375738f)
- Rework Chat view as a reskin of the existing exercise flow (9532bbec3)
- Fetch chat lesson script from Payload chat-lessons collection (bceec73e5)
- Add Chat view as a fifth lesson tab (956070803)
- Defer exercise-context AI call to student's first message (6ed7bd9e6)

### Fixes
- Address PR review on chat view quick actions (88efcde4a)
- PR review — chat-native guard is now an allowlist + polish (46d1fb344)
- PR review — chat-native path handles more block types + media (5275bd0a3)
- Inject current section context into every chat request (e2f5b477b)
- PR review — TTS narration, send race, pending bubble chrome (a20344dc0)
- PR review — sanitize chat contentHtml, tighten query, guard switch (d7f1534c7)
- Honor admin-set visibleRenderers on lesson intro (2f36bb108)
- Address PR review — TTS loop and default chat visibility (22c138c9f)
- Correct invalid Tailwind gap class in OptionsBubble (296e76d20)
- Clear pending exercise context on nav-away, retain on send failure (63c17ebe6)
- Route helper action prompts through pending exercise context (2216fe3ea)
- Strip step-context before exercise-context on history load (abb2d9d3a)
- Open formula composer in free-response answer box (20119f2c1)
- Reject unit-suffixed dimensions instead of injecting a truncated viewBox (5da35fb04)
- Address PR review feedback (d97ca88a8)
- Inject viewBox on render so uploaded SVGs scale correctly (30e7f87a7)

### Chores
- add #1036 (7a7801897)
- add #1035 (0f673fb98)
- add #1034 (4e087a830)
- add #1033 (f6bce0569)
- add #1032 (a75364a66)
- add #1031 (bb819c3f2)
- add #1030 (4b67e4393)
- add #1025 (7b01bc7c2)
- add #1029 (10f8fd4b5)
- add #1028 (ef5bd9b26)
- add #1026 (7c467221b)
- add #1027 (a2655634a)
- Patch 4 high-severity transitive vulns via pnpm overrides (a07e27f71)
- add #1024 (48d3876d9)
- add #1023 (54af4f0ef)
- add #1022 (ebf21f864)
- add #1021 (7f08102cc)
- add #1020 (fac50b2ec)
- add #1019 (721c3c028)
## v0.30.15 — 2026-08-05

### Features
- Fetch chat lesson script from Payload chat-lessons collection (bceec73e5)
- Add Chat view as a fifth lesson tab (956070803)
- Defer exercise-context AI call to student's first message (6ed7bd9e6)

### Fixes
- PR review — sanitize chat contentHtml, tighten query, guard switch (d7f1534c7)
- Honor admin-set visibleRenderers on lesson intro (2f36bb108)
- Address PR review — TTS loop and default chat visibility (22c138c9f)
- Correct invalid Tailwind gap class in OptionsBubble (296e76d20)
- Clear pending exercise context on nav-away, retain on send failure (63c17ebe6)
- Route helper action prompts through pending exercise context (2216fe3ea)
- Strip step-context before exercise-context on history load (abb2d9d3a)
- Open formula composer in free-response answer box (20119f2c1)
- Reject unit-suffixed dimensions instead of injecting a truncated viewBox (5da35fb04)
- Address PR review feedback (d97ca88a8)
- Inject viewBox on render so uploaded SVGs scale correctly (30e7f87a7)

### Chores
- add #1029 (10f8fd4b5)
- add #1028 (ef5bd9b26)
- add #1026 (7c467221b)
- add #1027 (a2655634a)
- Patch 4 high-severity transitive vulns via pnpm overrides (a07e27f71)
- add #1024 (48d3876d9)
- add #1023 (54af4f0ef)
- add #1022 (ebf21f864)
- add #1021 (7f08102cc)
- add #1020 (fac50b2ec)
- add #1019 (721c3c028)
## v0.30.14 — 2026-08-03

### Features
- Shared login across sibling subdomain apps (b028973e6)

### Fixes
- Filter expired enrollments in findCourseAccessGrants too (f5f21ae1f)
- Filter expired enrollments in web-side entitlement checks (ecfe2c4c6)
- include tracked env fixtures (d0508cf51)
- include Docker env example (e6859e90a)
- scope Kody workflow secrets (0b964dffd)
- format generated kody workflow (685213249)
- remove repository deployment routing (14da3508b)
- make release e2e rebuild self-contained (0cae9c989)
- keep deployment smoke public (8398917d9)
- use deterministic release smoke gate (52a425736)
- run current release smoke tests (c96534005)
- run the release validation gate (02e2782b1)
- configure explicit validation (c9fe86bdf)
- validate release pull requests (6e0b5dbff)
- Make the return destination a type the compiler can check (a3ee4faec)
- Resolve returnTo on the server, and split shared login into units (7e320d628)

### Refactoring
- Move the last two routes, and delete the exceptions list (807f4544f)
- Move code redemption into the service layer (1c96bdbe3)
- Move lesson, media and chat-asset queries down (f6921229a)
- Move heartbeat, activity and upload-session queries down (e4f2f327e)
- Move media and transaction queries into the service layer (1cd189dbd)
- Move the queries into the service layer (8ba97da9c)
- Move dashboard, streak and profile queries down (fe236064e)
- Move entitlement, diagnostic and exercise-import queries down (9a7810217)
- Move the queries into the service layer (c2376e6af)
- Drop AUTH_COOKIE_DOMAIN in favour of ROOT_DOMAIN (54085881a)

### Docs
- Mark shared login live, and add a working second app (21dcc815e)
- Record what the fake database cannot prove (96e2ce786)
- Fold the sharing note into the platform doc (c632b0202)
- Record what we share across apps (dc01eca2b)
- Use the real domain in shared-login examples (4a5852a3f)

### Chores
- add #1019 (721c3c028)
- add #1018 (b5bb3c0d5)
- add #1017 (63741f1b4)
- Fix prettier formatting in examples/second-app/server.mjs (95705aeb6)
- add #1016 (a7d8df2e5)
- add #1015 (715bd19b8)
- add #1014 (30c01404b)
- add #1013 (fdfaab32d)
- add #1012 (b4cc22d3b)
- add #1011 (bf29051f9)
- add store workflow build-chat-knowledge-graph (45b65cc85)
- add store capability build-chat-knowledge-graph (4573b8593)
- remove store capability build-chat-knowledge-graph (dd9aee626)
- remove store workflow build-chat-knowledge-graph (70de853ad)
- add store workflow build-chat-knowledge-graph (9c0100a0e)
- add store capability collect-chat-knowledge-evidence (d491067b5)
- remove store capability collect-chat-knowledge-evidence (79fe66430)
- remove store workflow build-chat-knowledge-graph (58a2e781e)
- add #1010 (853a7d63d)
- add store workflow build-chat-knowledge-graph (c39e29288)
- add store capability build-chat-knowledge-graph (c03480908)
- remove store capability build-chat-knowledge-graph (ca5b853e9)
- remove store workflow build-chat-knowledge-graph (913bb2d6b)
- add store workflow build-chat-knowledge-graph (f1661734a)
- add store capability collect-chat-knowledge-evidence (17fd6ce02)
- remove store capability collect-chat-knowledge-evidence (805b2aa49)
- remove store workflow build-chat-knowledge-graph (4b772bff1)
- add store workflow build-chat-knowledge-graph (3a5c5001c)
- add store capability build-chat-knowledge-graph (a7e23a24b)
- remove store capability build-chat-knowledge-graph (5769653e4)
- remove store workflow build-chat-knowledge-graph (13548b795)
- add store capability collect-chat-knowledge-evidence (4bee65535)
- add #1009 (c5e7c65de)
- add #1008 (300d45aba)
- add store workflow build-chat-knowledge-graph (45126f126)
- add store capability publish-chat-knowledge-tool (787a4672d)
- remove store capability publish-chat-knowledge-tool (e5837edb2)
- remove store workflow build-chat-knowledge-graph (8dfcaf72e)
- add store workflow build-chat-knowledge-graph (16d3a28cd)
- remove store workflow build-chat-knowledge-graph (8c5e79d9f)
- remove migrated deployment secrets (188f7ad26)
- add #1004 (6937efad0)
- complete atomic vault migration (eec0e8f07)
- add store workflow build-chat-knowledge-graph (874aa81f2)
- remove store workflow build-chat-knowledge-graph (f2c1926c0)
- finish serialized secret migration (9cfc5e987)
- retry serialized secret migration (f4baf02db)
- complete deployment secret migration (414b3e535)
- migrate deployment secrets to vault (7d85e1dd4)
- add #1006 (cb342036d)
- set engine model (4a09da917)
- sync engine workflow to latest template (b3188e056)
- add #1005 (7402e62ed)
- add store workflow build-chat-knowledge-graph (9441efe59)
- add #1003 (8de3bd5f4)
- add #1002 (49588cd46)
- add #1001 (7a8ec4620)
- add #1000 (1e366d9d0)
- configure generic release deployment (88810fbf1)
- add #998 (eeb78d1ac)
- Keep database queries out of API routes (3a279bba4)
- add #997 (f991b9f08)
- add #996 (428419e93)
- add #995 (0afd8c3e3)
- add #994 (e9569ed7d)
- add #993 (28cdcffec)
- add store workflow web-release (f1f4d314c)
- add #992 (4cdef4d12)
- add #991 (af5491503)
- allow automated release promotion (9600c4562)
- add #990 (fb7c3f58e)
- add #989 (4384f5d5d)
- add #988 (7a9358261)
- add #985 (97d2de758)
- update docs/rollout-aug-26.md (54db515e4)
- update docs/rollout-aug-26.md (3baabdafa)
- update docs/rollout-aug-26.md (7e1693b99)
- release v0.30.0 (211b2ce7f)
- add #987 (8f81a68b3)

### Other
- Add $nin support to fake content DB helper (d7a170b91)
- Delete the users these tests create (5cdf1939e)
- Sign in before visiting pages that require a session (246f2819c)
- Fill in the fields Payload used to supply when seeding (c4edb7b2b)
- Sign in before visiting the course catalogue (a740b6132)
- Get the browser tests loading again after the Payload removal (59a5e24c2)
- Cover what the fake database cannot show (b77e98209)
- Pin behaviour of the eight untested routes (7df870201)
- add deterministic release smoke (ab84cdbe6)
- dev -> main (v0.30.1) (#990) (8ff4e5991)
## v0.30.13 — 2026-08-02

### Bug Fixes
- Filter expired enrollments in `findCourseAccessGrants` (used by `/api/entitlements/check` and the diag route) so `hasAccess` no longer returns `true` for a lapsed enrollment between hourly sweeper runs (f5f21ae1f)
- Filter expired enrollments in web-side entitlement checks (`checkPaidAccess`, `hasEntitlement`); exclude `cancelled`/`expired` status and require `expiresAt` to be absent, null, or in the future (ecfe2c4c6)

## v0.30.12 — 2026-08-02

### Features
- Shared login across sibling subdomain apps (b028973e6)

### Fixes
- include tracked env fixtures (d0508cf51)
- include Docker env example (e6859e90a)
- scope Kody workflow secrets (0b964dffd)
- format generated kody workflow (685213249)
- remove repository deployment routing (14da3508b)
- make release e2e rebuild self-contained (0cae9c989)
- keep deployment smoke public (8398917d9)
- use deterministic release smoke gate (52a425736)
- run current release smoke tests (c96534005)
- run the release validation gate (02e2782b1)
- configure explicit validation (c9fe86bdf)
- validate release pull requests (6e0b5dbff)
- Make the return destination a type the compiler can check (a3ee4faec)
- Resolve returnTo on the server, and split shared login into units (7e320d628)

### Refactoring
- Move the last two routes, and delete the exceptions list (807f4544f)
- Move code redemption into the service layer (1c96bdbe3)
- Move lesson, media and chat-asset queries down (f6921229a)
- Move heartbeat, activity and upload-session queries down (e4f2f327e)
- Move media and transaction queries into the service layer (1cd189dbd)
- Move the queries into the service layer (8ba97da9c)
- Move dashboard, streak and profile queries down (fe236064e)
- Move entitlement, diagnostic and exercise-import queries down (9a7810217)
- Move the queries into the service layer (c2376e6af)
- Drop AUTH_COOKIE_DOMAIN in favour of ROOT_DOMAIN (54085881a)

### Docs
- Mark shared login live, and add a working second app (21dcc815e)
- Record what the fake database cannot prove (96e2ce786)
- Fold the sharing note into the platform doc (c632b0202)
- Record what we share across apps (dc01eca2b)
- Use the real domain in shared-login examples (4a5852a3f)

### Chores
- add #1014 (30c01404b)
- add #1013 (fdfaab32d)
- add #1012 (b4cc22d3b)
- add #1011 (bf29051f9)
- add store workflow build-chat-knowledge-graph (45b65cc85)
- add store capability build-chat-knowledge-graph (4573b8593)
- remove store capability build-chat-knowledge-graph (dd9aee626)
- remove store workflow build-chat-knowledge-graph (70de853ad)
- add store workflow build-chat-knowledge-graph (9c0100a0e)
- add store capability collect-chat-knowledge-evidence (d491067b5)
- remove store capability collect-chat-knowledge-evidence (79fe66430)
- remove store workflow build-chat-knowledge-graph (58a2e781e)
- add #1010 (853a7d63d)
- add store workflow build-chat-knowledge-graph (c39e29288)
- add store capability build-chat-knowledge-graph (c03480908)
- remove store capability build-chat-knowledge-graph (ca5b853e9)
- remove store workflow build-chat-knowledge-graph (913bb2d6b)
- add store workflow build-chat-knowledge-graph (f1661734a)
- add store capability collect-chat-knowledge-evidence (17fd6ce02)
- remove store capability collect-chat-knowledge-evidence (805b2aa49)
- remove store workflow build-chat-knowledge-graph (4b772bff1)
- add store workflow build-chat-knowledge-graph (3a5c5001c)
- add store capability build-chat-knowledge-graph (a7e23a24b)
- remove store capability build-chat-knowledge-graph (5769653e4)
- remove store workflow build-chat-knowledge-graph (13548b795)
- add store capability collect-chat-knowledge-evidence (4bee65535)
- add #1009 (c5e7c65de)
- add #1008 (300d45aba)
- add store workflow build-chat-knowledge-graph (45126f126)
- add store capability publish-chat-knowledge-tool (787a4672d)
- remove store capability publish-chat-knowledge-tool (e5837edb2)
- remove store workflow build-chat-knowledge-graph (8dfcaf72e)
- add store workflow build-chat-knowledge-graph (16d3a28cd)
- remove store workflow build-chat-knowledge-graph (8c5e79d9f)
- remove migrated deployment secrets (188f7ad26)
- add #1004 (6937efad0)
- complete atomic vault migration (eec0e8f07)
- add store workflow build-chat-knowledge-graph (874aa81f2)
- remove store workflow build-chat-knowledge-graph (f2c1926c0)
- finish serialized secret migration (9cfc5e987)
- retry serialized secret migration (f4baf02db)
- complete deployment secret migration (414b3e535)
- migrate deployment secrets to vault (7d85e1dd4)
- add #1006 (cb342036d)
- set engine model (4a09da917)
- sync engine workflow to latest template (b3188e056)
- add #1005 (7402e62ed)
- add store workflow build-chat-knowledge-graph (9441efe59)
- add #1003 (8de3bd5f4)
- add #1002 (49588cd46)
- add #1001 (7a8ec4620)
- add #1000 (1e366d9d0)
- configure generic release deployment (88810fbf1)
- add #998 (eeb78d1ac)
- Keep database queries out of API routes (3a279bba4)
- add #997 (f991b9f08)
- add #996 (428419e93)
- add #995 (0afd8c3e3)
- add #994 (e9569ed7d)
- add #993 (28cdcffec)
- add store workflow web-release (f1f4d314c)
- add #992 (4cdef4d12)
- add #991 (af5491503)
- allow automated release promotion (9600c4562)
- add #990 (fb7c3f58e)
- add #989 (4384f5d5d)
- add #988 (7a9358261)
- add #985 (97d2de758)
- update docs/rollout-aug-26.md (54db515e4)
- update docs/rollout-aug-26.md (3baabdafa)
- update docs/rollout-aug-26.md (7e1693b99)
- release v0.30.0 (211b2ce7f)
- add #987 (8f81a68b3)

### Other
- Delete the users these tests create (5cdf1939e)
- Sign in before visiting pages that require a session (246f2819c)
- Fill in the fields Payload used to supply when seeding (c4edb7b2b)
- Sign in before visiting the course catalogue (a740b6132)
- Get the browser tests loading again after the Payload removal (59a5e24c2)
- Cover what the fake database cannot show (b77e98209)
- Pin behaviour of the eight untested routes (7df870201)
- add deterministic release smoke (ab84cdbe6)
- dev -> main (v0.30.1) (#990) (8ff4e5991)
## v0.30.11 — 2026-08-01

### Features
- Shared login across sibling subdomain apps (b028973e6)

### Fixes
- scope Kody workflow secrets (0b964dffd)
- format generated kody workflow (685213249)
- remove repository deployment routing (14da3508b)
- make release e2e rebuild self-contained (0cae9c989)
- keep deployment smoke public (8398917d9)
- use deterministic release smoke gate (52a425736)
- run current release smoke tests (c96534005)
- run the release validation gate (02e2782b1)
- configure explicit validation (c9fe86bdf)
- validate release pull requests (6e0b5dbff)
- Make the return destination a type the compiler can check (a3ee4faec)
- Resolve returnTo on the server, and split shared login into units (7e320d628)

### Refactoring
- Move the last two routes, and delete the exceptions list (807f4544f)
- Move code redemption into the service layer (1c96bdbe3)
- Move lesson, media and chat-asset queries down (f6921229a)
- Move heartbeat, activity and upload-session queries down (e4f2f327e)
- Move media and transaction queries into the service layer (1cd189dbd)
- Move the queries into the service layer (8ba97da9c)
- Move dashboard, streak and profile queries down (fe236064e)
- Move entitlement, diagnostic and exercise-import queries down (9a7810217)
- Move the queries into the service layer (c2376e6af)
- Drop AUTH_COOKIE_DOMAIN in favour of ROOT_DOMAIN (54085881a)

### Docs
- Mark shared login live, and add a working second app (21dcc815e)
- Record what the fake database cannot prove (96e2ce786)
- Fold the sharing note into the platform doc (c632b0202)
- Record what we share across apps (dc01eca2b)
- Use the real domain in shared-login examples (4a5852a3f)

### Chores
- add #1012 (b4cc22d3b)
- add #1011 (bf29051f9)
- add store workflow build-chat-knowledge-graph (45b65cc85)
- add store capability build-chat-knowledge-graph (4573b8593)
- remove store capability build-chat-knowledge-graph (dd9aee626)
- remove store workflow build-chat-knowledge-graph (70de853ad)
- add store workflow build-chat-knowledge-graph (9c0100a0e)
- add store capability collect-chat-knowledge-evidence (d491067b5)
- remove store capability collect-chat-knowledge-evidence (79fe66430)
- remove store workflow build-chat-knowledge-graph (58a2e781e)
- add #1010 (853a7d63d)
- add store workflow build-chat-knowledge-graph (c39e29288)
- add store capability build-chat-knowledge-graph (c03480908)
- remove store capability build-chat-knowledge-graph (ca5b853e9)
- remove store workflow build-chat-knowledge-graph (913bb2d6b)
- add store workflow build-chat-knowledge-graph (f1661734a)
- add store capability collect-chat-knowledge-evidence (17fd6ce02)
- remove store capability collect-chat-knowledge-evidence (805b2aa49)
- remove store workflow build-chat-knowledge-graph (4b772bff1)
- add store workflow build-chat-knowledge-graph (3a5c5001c)
- add store capability build-chat-knowledge-graph (a7e23a24b)
- remove store capability build-chat-knowledge-graph (5769653e4)
- remove store workflow build-chat-knowledge-graph (13548b795)
- add store capability collect-chat-knowledge-evidence (4bee65535)
- add #1009 (c5e7c65de)
- add #1008 (300d45aba)
- add store workflow build-chat-knowledge-graph (45126f126)
- add store capability publish-chat-knowledge-tool (787a4672d)
- remove store capability publish-chat-knowledge-tool (e5837edb2)
- remove store workflow build-chat-knowledge-graph (8dfcaf72e)
- add store workflow build-chat-knowledge-graph (16d3a28cd)
- remove store workflow build-chat-knowledge-graph (8c5e79d9f)
- remove migrated deployment secrets (188f7ad26)
- add #1004 (6937efad0)
- complete atomic vault migration (eec0e8f07)
- add store workflow build-chat-knowledge-graph (874aa81f2)
- remove store workflow build-chat-knowledge-graph (f2c1926c0)
- finish serialized secret migration (9cfc5e987)
- retry serialized secret migration (f4baf02db)
- complete deployment secret migration (414b3e535)
- migrate deployment secrets to vault (7d85e1dd4)
- add #1006 (cb342036d)
- set engine model (4a09da917)
- sync engine workflow to latest template (b3188e056)
- add #1005 (7402e62ed)
- add store workflow build-chat-knowledge-graph (9441efe59)
- add #1003 (8de3bd5f4)
- add #1002 (49588cd46)
- add #1001 (7a8ec4620)
- add #1000 (1e366d9d0)
- configure generic release deployment (88810fbf1)
- add #998 (eeb78d1ac)
- Keep database queries out of API routes (3a279bba4)
- add #997 (f991b9f08)
- add #996 (428419e93)
- add #995 (0afd8c3e3)
- add #994 (e9569ed7d)
- add #993 (28cdcffec)
- add store workflow web-release (f1f4d314c)
- add #992 (4cdef4d12)
- add #991 (af5491503)
- allow automated release promotion (9600c4562)
- add #990 (fb7c3f58e)
- add #989 (4384f5d5d)
- add #988 (7a9358261)
- add #985 (97d2de758)
- update docs/rollout-aug-26.md (54db515e4)
- update docs/rollout-aug-26.md (3baabdafa)
- update docs/rollout-aug-26.md (7e1693b99)
- release v0.30.0 (211b2ce7f)
- add #987 (8f81a68b3)

### Other
- Delete the users these tests create (5cdf1939e)
- Sign in before visiting pages that require a session (246f2819c)
- Fill in the fields Payload used to supply when seeding (c4edb7b2b)
- Sign in before visiting the course catalogue (a740b6132)
- Get the browser tests loading again after the Payload removal (59a5e24c2)
- Cover what the fake database cannot show (b77e98209)
- Pin behaviour of the eight untested routes (7df870201)
- add deterministic release smoke (ab84cdbe6)
- dev -> main (v0.30.1) (#990) (8ff4e5991)
## v0.30.10 — 2026-08-01

### Features
- Shared login across sibling subdomain apps (b028973e6)

### Fixes
- scope Kody workflow secrets (0b964dffd)
- format generated kody workflow (685213249)
- remove repository deployment routing (14da3508b)
- make release e2e rebuild self-contained (0cae9c989)
- keep deployment smoke public (8398917d9)
- use deterministic release smoke gate (52a425736)
- run current release smoke tests (c96534005)
- run the release validation gate (02e2782b1)
- configure explicit validation (c9fe86bdf)
- validate release pull requests (6e0b5dbff)
- Make the return destination a type the compiler can check (a3ee4faec)
- Resolve returnTo on the server, and split shared login into units (7e320d628)

### Refactoring
- Move the last two routes, and delete the exceptions list (807f4544f)
- Move code redemption into the service layer (1c96bdbe3)
- Move lesson, media and chat-asset queries down (f6921229a)
- Move heartbeat, activity and upload-session queries down (e4f2f327e)
- Move media and transaction queries into the service layer (1cd189dbd)
- Move the queries into the service layer (8ba97da9c)
- Move dashboard, streak and profile queries down (fe236064e)
- Move entitlement, diagnostic and exercise-import queries down (9a7810217)
- Move the queries into the service layer (c2376e6af)
- Drop AUTH_COOKIE_DOMAIN in favour of ROOT_DOMAIN (54085881a)

### Docs
- Mark shared login live, and add a working second app (21dcc815e)
- Record what the fake database cannot prove (96e2ce786)
- Fold the sharing note into the platform doc (c632b0202)
- Record what we share across apps (dc01eca2b)
- Use the real domain in shared-login examples (4a5852a3f)

### Chores
- add store workflow build-chat-knowledge-graph (45b65cc85)
- add store capability build-chat-knowledge-graph (4573b8593)
- remove store capability build-chat-knowledge-graph (dd9aee626)
- remove store workflow build-chat-knowledge-graph (70de853ad)
- add store workflow build-chat-knowledge-graph (9c0100a0e)
- add store capability collect-chat-knowledge-evidence (d491067b5)
- remove store capability collect-chat-knowledge-evidence (79fe66430)
- remove store workflow build-chat-knowledge-graph (58a2e781e)
- add #1010 (853a7d63d)
- add store workflow build-chat-knowledge-graph (c39e29288)
- add store capability build-chat-knowledge-graph (c03480908)
- remove store capability build-chat-knowledge-graph (ca5b853e9)
- remove store workflow build-chat-knowledge-graph (913bb2d6b)
- add store workflow build-chat-knowledge-graph (f1661734a)
- add store capability collect-chat-knowledge-evidence (17fd6ce02)
- remove store capability collect-chat-knowledge-evidence (805b2aa49)
- remove store workflow build-chat-knowledge-graph (4b772bff1)
- add store workflow build-chat-knowledge-graph (3a5c5001c)
- add store capability build-chat-knowledge-graph (a7e23a24b)
- remove store capability build-chat-knowledge-graph (5769653e4)
- remove store workflow build-chat-knowledge-graph (13548b795)
- add store capability collect-chat-knowledge-evidence (4bee65535)
- add #1009 (c5e7c65de)
- add #1008 (300d45aba)
- add store workflow build-chat-knowledge-graph (45126f126)
- add store capability publish-chat-knowledge-tool (787a4672d)
- remove store capability publish-chat-knowledge-tool (e5837edb2)
- remove store workflow build-chat-knowledge-graph (8dfcaf72e)
- add store workflow build-chat-knowledge-graph (16d3a28cd)
- remove store workflow build-chat-knowledge-graph (8c5e79d9f)
- remove migrated deployment secrets (188f7ad26)
- add #1004 (6937efad0)
- complete atomic vault migration (eec0e8f07)
- add store workflow build-chat-knowledge-graph (874aa81f2)
- remove store workflow build-chat-knowledge-graph (f2c1926c0)
- finish serialized secret migration (9cfc5e987)
- retry serialized secret migration (f4baf02db)
- complete deployment secret migration (414b3e535)
- migrate deployment secrets to vault (7d85e1dd4)
- add #1006 (cb342036d)
- set engine model (4a09da917)
- sync engine workflow to latest template (b3188e056)
- add #1005 (7402e62ed)
- add store workflow build-chat-knowledge-graph (9441efe59)
- add #1003 (8de3bd5f4)
- add #1002 (49588cd46)
- add #1001 (7a8ec4620)
- add #1000 (1e366d9d0)
- configure generic release deployment (88810fbf1)
- add #998 (eeb78d1ac)
- Keep database queries out of API routes (3a279bba4)
- add #997 (f991b9f08)
- add #996 (428419e93)
- add #995 (0afd8c3e3)
- add #994 (e9569ed7d)
- add #993 (28cdcffec)
- add store workflow web-release (f1f4d314c)
- add #992 (4cdef4d12)
- add #991 (af5491503)
- allow automated release promotion (9600c4562)
- add #990 (fb7c3f58e)
- add #989 (4384f5d5d)
- add #988 (7a9358261)
- add #985 (97d2de758)
- update docs/rollout-aug-26.md (54db515e4)
- update docs/rollout-aug-26.md (3baabdafa)
- update docs/rollout-aug-26.md (7e1693b99)
- release v0.30.0 (211b2ce7f)
- add #987 (8f81a68b3)

### Other
- Delete the users these tests create (5cdf1939e)
- Sign in before visiting pages that require a session (246f2819c)
- Fill in the fields Payload used to supply when seeding (c4edb7b2b)
- Sign in before visiting the course catalogue (a740b6132)
- Get the browser tests loading again after the Payload removal (59a5e24c2)
- Cover what the fake database cannot show (b77e98209)
- Pin behaviour of the eight untested routes (7df870201)
- add deterministic release smoke (ab84cdbe6)
- dev -> main (v0.30.1) (#990) (8ff4e5991)
## v0.30.9 — 2026-07-30

### Features
- Shared login across sibling subdomain apps (b028973e6)

### Fixes
- scope Kody workflow secrets (0b964dffd)
- format generated kody workflow (685213249)
- remove repository deployment routing (14da3508b)
- make release e2e rebuild self-contained (0cae9c989)
- keep deployment smoke public (8398917d9)
- use deterministic release smoke gate (52a425736)
- run current release smoke tests (c96534005)
- run the release validation gate (02e2782b1)
- configure explicit validation (c9fe86bdf)
- validate release pull requests (6e0b5dbff)
- Make the return destination a type the compiler can check (a3ee4faec)
- Resolve returnTo on the server, and split shared login into units (7e320d628)

### Refactoring
- Move the last two routes, and delete the exceptions list (807f4544f)
- Move code redemption into the service layer (1c96bdbe3)
- Move lesson, media and chat-asset queries down (f6921229a)
- Move heartbeat, activity and upload-session queries down (e4f2f327e)
- Move media and transaction queries into the service layer (1cd189dbd)
- Move the queries into the service layer (8ba97da9c)
- Move dashboard, streak and profile queries down (fe236064e)
- Move entitlement, diagnostic and exercise-import queries down (9a7810217)
- Move the queries into the service layer (c2376e6af)
- Drop AUTH_COOKIE_DOMAIN in favour of ROOT_DOMAIN (54085881a)

### Docs
- Record what the fake database cannot prove (96e2ce786)
- Fold the sharing note into the platform doc (c632b0202)
- Record what we share across apps (dc01eca2b)
- Use the real domain in shared-login examples (4a5852a3f)

### Chores
- add store workflow build-chat-knowledge-graph (45126f126)
- add store capability publish-chat-knowledge-tool (787a4672d)
- remove store capability publish-chat-knowledge-tool (e5837edb2)
- remove store workflow build-chat-knowledge-graph (8dfcaf72e)
- add store workflow build-chat-knowledge-graph (16d3a28cd)
- remove store workflow build-chat-knowledge-graph (8c5e79d9f)
- remove migrated deployment secrets (188f7ad26)
- add #1004 (6937efad0)
- complete atomic vault migration (eec0e8f07)
- add store workflow build-chat-knowledge-graph (874aa81f2)
- remove store workflow build-chat-knowledge-graph (f2c1926c0)
- finish serialized secret migration (9cfc5e987)
- retry serialized secret migration (f4baf02db)
- complete deployment secret migration (414b3e535)
- migrate deployment secrets to vault (7d85e1dd4)
- add #1006 (cb342036d)
- set engine model (4a09da917)
- sync engine workflow to latest template (b3188e056)
- add #1005 (7402e62ed)
- add store workflow build-chat-knowledge-graph (9441efe59)
- add #1003 (8de3bd5f4)
- add #1002 (49588cd46)
- add #1001 (7a8ec4620)
- add #1000 (1e366d9d0)
- configure generic release deployment (88810fbf1)
- add #998 (eeb78d1ac)
- Keep database queries out of API routes (3a279bba4)
- add #997 (f991b9f08)
- add #996 (428419e93)
- add #995 (0afd8c3e3)
- add #994 (e9569ed7d)
- add #993 (28cdcffec)
- add store workflow web-release (f1f4d314c)
- add #992 (4cdef4d12)
- add #991 (af5491503)
- allow automated release promotion (9600c4562)
- add #990 (fb7c3f58e)
- add #989 (4384f5d5d)
- add #988 (7a9358261)
- add #985 (97d2de758)
- update docs/rollout-aug-26.md (54db515e4)
- update docs/rollout-aug-26.md (3baabdafa)
- update docs/rollout-aug-26.md (7e1693b99)
- release v0.30.0 (211b2ce7f)
- add #987 (8f81a68b3)

### Other
- Get the browser tests loading again after the Payload removal (59a5e24c2)
- Cover what the fake database cannot show (b77e98209)
- Pin behaviour of the eight untested routes (7df870201)
- add deterministic release smoke (ab84cdbe6)
- dev -> main (v0.30.1) (#990) (8ff4e5991)
## v0.30.8 — 2026-07-29

### Features
- Shared login across sibling subdomain apps (b028973e6)

### Fixes
- remove repository deployment routing (14da3508b)
- make release e2e rebuild self-contained (0cae9c989)
- keep deployment smoke public (8398917d9)
- use deterministic release smoke gate (52a425736)
- run current release smoke tests (c96534005)
- run the release validation gate (02e2782b1)
- configure explicit validation (c9fe86bdf)
- validate release pull requests (6e0b5dbff)
- Make the return destination a type the compiler can check (a3ee4faec)
- Resolve returnTo on the server, and split shared login into units (7e320d628)

### Refactoring
- Drop AUTH_COOKIE_DOMAIN in favour of ROOT_DOMAIN (54085881a)

### Docs
- Fold the sharing note into the platform doc (c632b0202)
- Record what we share across apps (dc01eca2b)
- Use the real domain in shared-login examples (4a5852a3f)

### Chores
- add store workflow build-chat-knowledge-graph (9441efe59)
- add #1003 (8de3bd5f4)
- add #1002 (49588cd46)
- add #1001 (7a8ec4620)
- add #1000 (1e366d9d0)
- configure generic release deployment (88810fbf1)
- add #998 (eeb78d1ac)
- Keep database queries out of API routes (3a279bba4)
- add #997 (f991b9f08)
- add #996 (428419e93)
- add #995 (0afd8c3e3)
- add #994 (e9569ed7d)
- add #993 (28cdcffec)
- add store workflow web-release (f1f4d314c)
- add #992 (4cdef4d12)
- add #991 (af5491503)
- allow automated release promotion (9600c4562)
- add #990 (fb7c3f58e)
- add #989 (4384f5d5d)
- add #988 (7a9358261)
- add #985 (97d2de758)
- update docs/rollout-aug-26.md (54db515e4)
- update docs/rollout-aug-26.md (3baabdafa)
- update docs/rollout-aug-26.md (7e1693b99)
- release v0.30.0 (211b2ce7f)
- add #987 (8f81a68b3)

### Other
- Pin behaviour of the eight untested routes (7df870201)
- add deterministic release smoke (ab84cdbe6)
- dev -> main (v0.30.1) (#990) (8ff4e5991)
## v0.30.7 — 2026-07-29

### Features
- Shared login across sibling subdomain apps (b028973e6)

### Fixes
- make release e2e rebuild self-contained (0cae9c989)
- keep deployment smoke public (8398917d9)
- use deterministic release smoke gate (52a425736)
- run current release smoke tests (c96534005)
- run the release validation gate (02e2782b1)
- configure explicit validation (c9fe86bdf)
- validate release pull requests (6e0b5dbff)
- Make the return destination a type the compiler can check (a3ee4faec)
- Resolve returnTo on the server, and split shared login into units (7e320d628)

### Refactoring
- Drop AUTH_COOKIE_DOMAIN in favour of ROOT_DOMAIN (54085881a)

### Docs
- Fold the sharing note into the platform doc (c632b0202)
- Record what we share across apps (dc01eca2b)
- Use the real domain in shared-login examples (4a5852a3f)

### Chores
- add #1001 (7a8ec4620)
- add #1000 (1e366d9d0)
- configure generic release deployment (88810fbf1)
- add #998 (eeb78d1ac)
- Keep database queries out of API routes (3a279bba4)
- add #997 (f991b9f08)
- add #996 (428419e93)
- add #995 (0afd8c3e3)
- add #994 (e9569ed7d)
- add #993 (28cdcffec)
- add store workflow web-release (f1f4d314c)
- add #992 (4cdef4d12)
- add #991 (af5491503)
- allow automated release promotion (9600c4562)
- add #990 (fb7c3f58e)
- add #989 (4384f5d5d)
- add #988 (7a9358261)
- add #985 (97d2de758)
- update docs/rollout-aug-26.md (54db515e4)
- update docs/rollout-aug-26.md (3baabdafa)
- update docs/rollout-aug-26.md (7e1693b99)
- release v0.30.0 (211b2ce7f)
- add #987 (8f81a68b3)

### Other
- Pin behaviour of the eight untested routes (7df870201)
- add deterministic release smoke (ab84cdbe6)
- dev -> main (v0.30.1) (#990) (8ff4e5991)
## v0.30.6 — 2026-07-29

### Features
- Shared login across sibling subdomain apps (b028973e6)

### Fixes
- keep deployment smoke public (8398917d9)
- use deterministic release smoke gate (52a425736)
- run current release smoke tests (c96534005)
- run the release validation gate (02e2782b1)
- configure explicit validation (c9fe86bdf)
- validate release pull requests (6e0b5dbff)
- Make the return destination a type the compiler can check (a3ee4faec)
- Resolve returnTo on the server, and split shared login into units (7e320d628)

### Refactoring
- Drop AUTH_COOKIE_DOMAIN in favour of ROOT_DOMAIN (54085881a)

### Docs
- Fold the sharing note into the platform doc (c632b0202)
- Record what we share across apps (dc01eca2b)
- Use the real domain in shared-login examples (4a5852a3f)

### Chores
- configure generic release deployment (88810fbf1)
- add #998 (eeb78d1ac)
- Keep database queries out of API routes (3a279bba4)
- add #997 (f991b9f08)
- add #996 (428419e93)
- add #995 (0afd8c3e3)
- add #994 (e9569ed7d)
- add #993 (28cdcffec)
- add store workflow web-release (f1f4d314c)
- add #992 (4cdef4d12)
- add #991 (af5491503)
- allow automated release promotion (9600c4562)
- add #990 (fb7c3f58e)
- add #989 (4384f5d5d)
- add #988 (7a9358261)
- add #985 (97d2de758)
- update docs/rollout-aug-26.md (54db515e4)
- update docs/rollout-aug-26.md (3baabdafa)
- update docs/rollout-aug-26.md (7e1693b99)
- release v0.30.0 (211b2ce7f)
- add #987 (8f81a68b3)

### Other
- Pin behaviour of the eight untested routes (7df870201)
- add deterministic release smoke (ab84cdbe6)
- dev -> main (v0.30.1) (#990) (8ff4e5991)
## v0.30.5 — 2026-07-29

### Features
- Shared login across sibling subdomain apps (b028973e6)

### Fixes
- keep deployment smoke public (8398917d9)
- use deterministic release smoke gate (52a425736)
- run current release smoke tests (c96534005)
- run the release validation gate (02e2782b1)
- configure explicit validation (c9fe86bdf)
- validate release pull requests (6e0b5dbff)
- Make the return destination a type the compiler can check (a3ee4faec)
- Resolve returnTo on the server, and split shared login into units (7e320d628)

### Refactoring
- Drop AUTH_COOKIE_DOMAIN in favour of ROOT_DOMAIN (54085881a)

### Docs
- Fold the sharing note into the platform doc (c632b0202)
- Record what we share across apps (dc01eca2b)
- Use the real domain in shared-login examples (4a5852a3f)

### Chores
- add #995 (0afd8c3e3)
- add #994 (e9569ed7d)
- add #993 (28cdcffec)
- add store workflow web-release (f1f4d314c)
- add #992 (4cdef4d12)
- add #991 (af5491503)
- allow automated release promotion (9600c4562)
- add #990 (fb7c3f58e)
- add #989 (4384f5d5d)
- add #988 (7a9358261)
- add #985 (97d2de758)
- update docs/rollout-aug-26.md (54db515e4)
- update docs/rollout-aug-26.md (3baabdafa)
- update docs/rollout-aug-26.md (7e1693b99)
- release v0.30.0 (211b2ce7f)
- add #987 (8f81a68b3)

### Other
- add deterministic release smoke (ab84cdbe6)
- dev -> main (v0.30.1) (#990) (8ff4e5991)
## v0.30.4 — 2026-07-29

### Features
- Shared login across sibling subdomain apps (b028973e6)

### Fixes
- use deterministic release smoke gate (52a425736)
- run current release smoke tests (c96534005)
- run the release validation gate (02e2782b1)
- configure explicit validation (c9fe86bdf)
- validate release pull requests (6e0b5dbff)
- Make the return destination a type the compiler can check (a3ee4faec)
- Resolve returnTo on the server, and split shared login into units (7e320d628)

### Refactoring
- Drop AUTH_COOKIE_DOMAIN in favour of ROOT_DOMAIN (54085881a)

### Docs
- Fold the sharing note into the platform doc (c632b0202)
- Record what we share across apps (dc01eca2b)
- Use the real domain in shared-login examples (4a5852a3f)

### Chores
- add #993 (28cdcffec)
- add store workflow web-release (f1f4d314c)
- add #992 (4cdef4d12)
- add #991 (af5491503)
- allow automated release promotion (9600c4562)
- add #990 (fb7c3f58e)
- add #989 (4384f5d5d)
- add #988 (7a9358261)
- add #985 (97d2de758)
- update docs/rollout-aug-26.md (54db515e4)
- update docs/rollout-aug-26.md (3baabdafa)
- update docs/rollout-aug-26.md (7e1693b99)
- release v0.30.0 (211b2ce7f)
- add #987 (8f81a68b3)

### Other
- add deterministic release smoke (ab84cdbe6)
- dev -> main (v0.30.1) (#990) (8ff4e5991)
## v0.30.3 — 2026-07-29

### Features
- Shared login across sibling subdomain apps (b028973e6)

### Fixes
- Make the return destination a type the compiler can check (a3ee4faec)
- Resolve returnTo on the server, and split shared login into units (7e320d628)

### Refactoring
- Drop AUTH_COOKIE_DOMAIN in favour of ROOT_DOMAIN (54085881a)

### Docs
- Fold the sharing note into the platform doc (c632b0202)
- Record what we share across apps (dc01eca2b)
- Use the real domain in shared-login examples (4a5852a3f)

### Chores
- add #991 (af5491503)
- allow automated release promotion (9600c4562)
- add #990 (fb7c3f58e)
- add #989 (4384f5d5d)
- add #988 (7a9358261)
- add #985 (97d2de758)
- update docs/rollout-aug-26.md (54db515e4)
- update docs/rollout-aug-26.md (3baabdafa)
- update docs/rollout-aug-26.md (7e1693b99)
- release v0.30.0 (211b2ce7f)
- add #987 (8f81a68b3)

### Other
- dev -> main (v0.30.1) (#990) (8ff4e5991)
## v0.30.2 — 2026-07-29

### Features
- Shared login across sibling subdomain apps (b028973e6)
- Wire PayPal subscriptions into checkout flow (79f5c0678)
- Show only PayPal on the product buy button (493f01ce6)
- gate build, CI, and Vercel deploy on env validation via shared Zod schema (186c14886)
- Swap scroll tab for test tab on exam lessons (ad94c8549)
- Unify test view check-all button across all exercises (357d0f144)
- Unify test view check-all button across all exercises (aa6b699ef)
- redesign lessons view with chapter accordions and timeline (52b68620f)
- Track course selections in Admin from every call site (b748dfd96)
- Add Guy math teacher agent (ce486c891)
- grant course + feature entitlements on successful PayPal checkout (#809) (18235dac3)

### Fixes
- Make the return destination a type the compiler can check (a3ee4faec)
- Resolve returnTo on the server, and split shared login into units (7e320d628)
- Keep Kody launcher minimal (14c1c0ebd)
- refresh Kody workflow launcher (bd596920c)
- Refresh Kody workflow launcher (2965ab6f7)
- Resolve success page lookup for PayPal subscription returns (eff6d1dfe)
- Round-3 review UX + concurrency fixes (318195fc6)
- Round-2 review fixes on subscription checkout (f609a6d61)
- Address review feedback on subscription checkout (5c8f0acb7)
- Address PR #978 review — restore lesson-row typography (b57eede22)
- Yellow-tint locked lesson rows in course roadmap (587052104)
- Ignore test-only config files at repo root to unblock build (55c46cdd5)
- Unignore scripts/ so build can invoke validate-env.ts (33682fb8b)
- Tolerate an equivalent Mongo index under a different name (a40768747)
- enforce TypeScript and ESLint checks during builds (38380fe02)
- Add CRON_SECRET and PREVIEW_SECRET fallbacks to Build job env (b5bc019aa)
- Resolve legacy issue sweep findings (62b67a372)
- Enforce API access boundaries (ab86100c8)
- Restore soft yellow tint on locked lesson card CTA (9075574db)
- Remove  ( true from pnpm audit step so failures actually gate CI||e26956b63)
- Use pnpm test:unit:coverage instead of test:unit -- --coverage (6c40bfddb)
- calculate streaks in user timezone (cdf1f9079)
- drop section headers, separate exercises in scroll view (3e729a72e)
- join sections via reverse relationship (7aab69ca6)
- render own blocks + sections with localized a/b/c headers (#880) (bbb803f09)
- Address review feedback + fix regression test (e8602dd66)
- Capture PayPal orders from /checkout/success return handler (#827) (90502d194)
- resolve page refs by slug when the CMS stores slug strings (#821) (d71f4d675)
- read global from Payload's 'globals' collection (#820) (b13817e58)
- Restore course landing render for paid courses (#818) (a2e0087f8)
- drop now-unused Media type import (b050f42f8)
- stop pulling MongoDB into the client bundle (cc12e44f0)
- Responsive layout for product detail on mobile (18408e5be)

### Refactoring
- Drop AUTH_COOKIE_DOMAIN in favour of ROOT_DOMAIN (54085881a)
- Remove guest chat identity and require a session for all chat routes (e220276ef)
- unify selected-course state behind userProfile module (#807) (8f6a73b0d)
- remove course.pageAccessType readers ahead of Admin schema drop (a2c713d6f)

### Docs
- Fold the sharing note into the platform doc (c632b0202)
- Record what we share across apps (dc01eca2b)
- Use the real domain in shared-login examples (4a5852a3f)
- update docs/rollout-aug-26.md (91c6e200a)
- remove docs/new-doc.md (859d01143)
- rename docs/new-doc.md to docs/rollout-aug-26.md (5dce5e106)
- update docs/new-doc.md (0f9689b06)
- update docs/new-doc.md (7e631919c)
- update docs/new-doc.md (2ce9554fe)
- update docs/new-doc.md (8bcb576f4)
- update docs/new-doc.md (ea481c3c5)
- update docs/new-doc.md (d0914cd4c)
- update docs/new-doc.md (edcfdde5e)
- update docs/new-doc.md (5ca42b238)
- update docs/new-doc.md (a977ff4e8)
- add docs/new-doc.md (5c4dc1b29)
- refresh ExerciseRendererProps.groups docstring (fba2b76c6)

### Chores
- allow automated release promotion (9600c4562)
- add #990 (fb7c3f58e)
- add #989 (4384f5d5d)
- add #988 (7a9358261)
- add #985 (97d2de758)
- update docs/rollout-aug-26.md (54db515e4)
- update docs/rollout-aug-26.md (3baabdafa)
- update docs/rollout-aug-26.md (7e1693b99)
- release v0.30.0 (211b2ce7f)
- add #987 (8f81a68b3)
- add #986 (4fbd8de8f)
- add #984 (c65ba4f72)
- add #983 (c696b6fc0)
- update docs/rollout-aug-26.md (924a0a7e1)
- update docs/rollout-aug-26.md (044e5b26d)
- update docs/rollout-aug-26.md (d242831ac)
- update docs/rollout-aug-26.md (3a0894dae)
- update docs/rollout-aug-26.md (ec90839bb)
- update docs/rollout-aug-26.md (e7c882ca2)
- update docs/rollout-aug-26.md (c8dd32b3b)
- add #982 (6553c0998)
- update docs/rollout-aug-26.md (40d1691fc)
- update docs/rollout-aug-26.md (eb9e60fb6)
- update docs/rollout-aug-26.md (24d971edb)
- add #980 (59e8dee2b)
- add #981 (3c48a2078)
- update loop daily-web-release-loop (b7e727c3b)
- add store loop daily-web-release-loop (9fab9d4f0)
- add store workflow web-release (7f17d8c1d)
- add #978 (6cadcde49)
- add #979 (4dce2ab30)
- Restore codemod docstring after self-transform (70b20096c)
- add #975 (97ee70686)
- Bump js-yaml and brace-expansion via pnpm overrides for 2 high CVEs (e9810959d)
- update docs/rollout-aug-26.md (d410afb60)
- update docs/rollout-aug-26.md (c3037fbc5)
- update docs/rollout-aug-26.md (efdc643a0)
- update docs/rollout-aug-26.md (5e2d77b9c)
- update docs/rollout-aug-26.md (31aba9bc7)
- update docs/rollout-aug-26.md (32e44c71f)
- update docs/rollout-aug-26.md (bb6f8ae32)
- update docs/rollout-aug-26.md (34b93741e)
- update docs/rollout-aug-26.md (2a1ca92c4)
- update docs/rollout-aug-26.md (e6bd6f5d3)
- update docs/rollout-aug-26.md (b110b6f7f)
- update docs/rollout-aug-26.md (e530e5ce0)
- update docs/rollout-aug-26.md (9c92d4cb0)
- move notes/test/test.md to notes/test.md (57740a9b7)
- move notes/test.md to notes/test/test.md (993f0dca1)
- move notes/test/test.md to notes/test.md (933746546)
- move notes/test.md to notes/test/test.md (aa20fb3dc)
- create notes/test/ (e94419188)
- create notes/test/ (ec9d72b2d)
- delete notes/test (526805167)
- move notes/test/test.md to notes/test.md (9c0e4475d)
- set engine model (b62633dab)
- sync engine workflow to latest template (edd86d969)
- add store workflow refresh-knowledge-system (7163c870d)
- add #971 (b847974d2)
- add #955 (b6e3ad818)
- add #952 (9e3b56370)
- add #956 (436f9e02d)
- add #969 (e92a1c259)
- Format kody.yml per repo Prettier config (78f3cb758)
- Bump next from 15.5.18 to 15.5.21 to patch 3 high CVEs (9fc3e88de)
- set engine model (bdc43253e)
- sync engine workflow to latest template (99d4b2495)
- chore(analytics): gate console.log calls behind debug logger and enable no-console lint rule (deef2e60d)
- Remove obsolete Inspector workflow (35109366f)
- add #951 (0486fbe2f)
- fix(ci): enforce high-severity dependency audit (1bc6f7b14)
- add #950 (1ba17a4b8)
- add #949 (f1aa1441a)
- fix(api): validate ObjectId in chat-assets/finalize to return 400 instead of 500 (9d114c3e9)
- fix(security): move GEMINI_API_KEY from URL query string to x-goog-api-key header (be22f5607)
- add #948 (43c0d587c)
- kody changes (8bca521a0)
- add #943 (d28a6a873)
- add #946 (92a1d4ba4)
- add #947 (c5b91321d)
- kody changes (f1887d170)
- add #945 (2b7b6919b)
- add #944 (819b5bdd2)
- feat(security): replace in-memory rate limiter with durable Mongo TTL-backed helper (80c1c2ea4)
- fix(security): escape regex and reject object values in shared Mongo where translator (b40b63fe4)
- fix(ci): enforce unit-test coverage thresholds in CI (423eeb291)
- move notes/test.md to notes/test/test.md (0b29e0927)
- move notes/test/test.md to notes/test.md (94835b240)
- move notes/test.md to notes/test/test.md (85db23101)
- create notes/test/ (457ae0dea)
- create notes/test/ (6892dc8e4)
- create notes/test.md (01a700294)
- create notes/test.md (1c685466f)
- delete notes/Test.md (59d51d2f4)
- create notes/Test.md (9cfcc836f)
- create notes/Test.md (5e9a26aff)
- create notes/ file space (f31c09fa6)
- add #941 (39950b048)
- add store capability resolve (1f6f8cd8b)
- remove store capability resolve (e31cffb7b)
- add store capability fix (b6c9b301c)
- remove store capability fix (02eae6977)
- add #924 (8505ed119)
- feat(home): redirect logged-in users with a picked course to /courses/{slug} (6771b8d34)
- add #922 (1fe5a92b1)
- add #921 (2748ccf6e)
- add #920 (df191cb22)
- Remove legacy state repository configuration (3a5def0f5)
- mark #882 QA failed (environment blocker) — see #911 (5698fb67d)
- add store agentLoop agency-operating-loop (821bf91c5)
- add store agentLoop agency-observer (6c726102d)
- start QA for #882 (ecb03a637)
- resolve #883 — environment blocker (#895) (e4037cd73)
- add #907 (9e55c92d2)
- start QA for #883 (07e2132c1)
- add #889 (977d26010)
- mark #874 as QA-issues (93e40a4b0)
- add #885 (5fbb2433a)
- add #888 (1611427b3)
- add #887 (13644f192)
- feat(mcq): auto-check 2-option MCQ on button click (52656e422)
- feat(lessons): add Test view renderer with batch answer checking (8aa7bbacd)
- add #882 (762e7708f)
- add #883 (e8b131d43)
- fix(exercises): render own blocks + sections with localized a/b/c headers (#880) (aab633d43)
- feat(mcq): render 2-option single-select as side-by-side buttons (0a8cb4016)
- start QA for #874 (86c42b3f6)
- start QA for #857 — report received, BLOCKED (2ad216a3b)
- add #874 (231617dda)
- Apply prettier formatting fixes (802dfd13f)
- start QA for #857 (f19f1a9b5)
- start QA for #845 (resolve #850) (5673ec034)
- add #857 (c7622707f)
- kody changes (d9065feb0)
- start QA for #845 (fd4261c31)
- add #845 (832e38426)
- mark #813 as concerns (issue #817) (f9815f4ce)
- release v0.28.0 (6fe5dfd08)
- add #829 (0a1e6474e)
- add #831 (a346c221a)
- add #830 (f0b07780d)
- sync main into dev to unblock v0.28.0 promotion (#830) (f7dec8dc8)
- add #828 (36a8c8749)
- add #827 (075b1f825)
- add #821 (4d0c84c5e)
- add #820 (a419302af)
- add #818 (460d59301)
- add #815 (47bdbfb1f)
- feat(brands): swap aguy logo for bilingual mark with baked-in גאי wordmark (#815) (fb3439085)
- start QA for #813 (41ed93149)
- add #816 (a7336f0cc)
- feat(courses): route lesson intro back button to course page (#816) (1bb115a8b)
- add #810 (f89089c24)
- feat(billing): grant course entitlements on PayPal purchase success (#689) (#810) (48cb66611)
- add #804 (b7a3e299d)
- docs(system-events): add folder-level README (#804) (3cf1b5904)
- add #805 (8c9e8141a)
- add #796 (cbfbb762a)
- test(lesson-pager): lock in jump-to-exercise input visual order (#704) (#796) (fd8604b26)
- add #807 (c387f8263)
- add #799 (54f2f6dde)
- fix(lesson): widen outro + complete containers to match content-page width (#799) (213a2623a)
- add #812 (2c6eed7fd)
- fix(a11y): render lesson HtmlBlock through SafeHtml with enableProse (#812) (42a74ad72)
- add #755 (3f5110cd6)
- fix(study): hide orphan course id when requested course does not exist (#754) (#755) (32b9dea1e)
- add #809 (625a5a1ce)
- add #813 (296277922)
- kody changes (#813) (4a13df31d)
- release v0.27.0 (c3c7d7cd9)
- add #803 (d4547d54c)
- add #801 (a5a09523d)
- add #802 (95b0036a3)
- remove approval loop fixture (d1edbaf5a)
- add approval loop fixture (986d4d26a)
- add #798 (1f62d81bc)
- feat(footer): dynamic CMS-driven footer with legal-page modal (23b1d9cea)
- add #795 (3b0fae244)
- add #786 (14eb4216d)
- test(products): add regression tests for #785 mobile-responsive layout (25918fc4c)
- add #782 (0b0da792a)
- add #779 (5d20c3532)
- add #787 (8a89ebb8d)
- fix(prep7): pin logo to brand hexes and add explicit dark-mode text variants (#787) (6fb21d724)
- add #794 (80190687d)
- feat(lesson): add mobile chat overlay "back to exercise" control (#794) (6c7dbc12c)
- add #791 (a1ce9f26d)
- chore(i18n): add auth.login.brand.heroSubtitle to locale files (issue #205) (#791) (94965146b)
- add #790 (945daf5d0)
- fix(start): revert StartPageClient.tsx to pre-c44a9fb6 layout (#790) (8a496d04e)
- add #788 (a5bef78a7)
- fix(login): make submit button wire through to loginAction after logout (issue #780) (#788) (06c290ccc)
- fix(auth): mobile Google login after /start now persists (issue #783) (cc3a617eb)
- feat(auth): refresh onboarding completion modal copy (4d9236ab7)
- add #771 (adbed2ed2)
- add #763 (5cfc62386)
- fix(paywall): reuse activeProductFilter, match both ObjectId and string course refs, log resolver errors (88f136407)
- feat(paywall): route locked lesson clicks to the course's product page (1aea44fab)

### Other
- Fix checkout responsive tests after paypal-only merge (8ca759d9b)
- Update BuyButton responsive assertions for paypal-only (7017c5bfb)
- Update stale unit tests to match current component and query shapes (2b267cb7f)
- update (d2e798d21)
- #928: Security: AI/paid-API endpoints are unauthenticated and unthrottl… (#941) (c67dd0cff)
- #690: design: health sweep 2026-07-01 (#805) (1ea558a59)
## v0.30.1 — 2026-07-29

### Features
- Shared login across sibling subdomain apps (b028973e6)
- Wire PayPal subscriptions into checkout flow (79f5c0678)
- Show only PayPal on the product buy button (493f01ce6)
- gate build, CI, and Vercel deploy on env validation via shared Zod schema (186c14886)
- Swap scroll tab for test tab on exam lessons (ad94c8549)
- Unify test view check-all button across all exercises (357d0f144)
- Unify test view check-all button across all exercises (aa6b699ef)
- redesign lessons view with chapter accordions and timeline (52b68620f)
- Track course selections in Admin from every call site (b748dfd96)
- Add Guy math teacher agent (ce486c891)
- grant course + feature entitlements on successful PayPal checkout (#809) (18235dac3)

### Fixes
- Make the return destination a type the compiler can check (a3ee4faec)
- Resolve returnTo on the server, and split shared login into units (7e320d628)
- Keep Kody launcher minimal (14c1c0ebd)
- refresh Kody workflow launcher (bd596920c)
- Refresh Kody workflow launcher (2965ab6f7)
- Resolve success page lookup for PayPal subscription returns (eff6d1dfe)
- Round-3 review UX + concurrency fixes (318195fc6)
- Round-2 review fixes on subscription checkout (f609a6d61)
- Address review feedback on subscription checkout (5c8f0acb7)
- Address PR #978 review — restore lesson-row typography (b57eede22)
- Yellow-tint locked lesson rows in course roadmap (587052104)
- Ignore test-only config files at repo root to unblock build (55c46cdd5)
- Unignore scripts/ so build can invoke validate-env.ts (33682fb8b)
- Tolerate an equivalent Mongo index under a different name (a40768747)
- enforce TypeScript and ESLint checks during builds (38380fe02)
- Add CRON_SECRET and PREVIEW_SECRET fallbacks to Build job env (b5bc019aa)
- Resolve legacy issue sweep findings (62b67a372)
- Enforce API access boundaries (ab86100c8)
- Restore soft yellow tint on locked lesson card CTA (9075574db)
- Remove  ( true from pnpm audit step so failures actually gate CI||e26956b63)
- Use pnpm test:unit:coverage instead of test:unit -- --coverage (6c40bfddb)
- calculate streaks in user timezone (cdf1f9079)
- drop section headers, separate exercises in scroll view (3e729a72e)
- join sections via reverse relationship (7aab69ca6)
- render own blocks + sections with localized a/b/c headers (#880) (bbb803f09)
- Address review feedback + fix regression test (e8602dd66)
- Capture PayPal orders from /checkout/success return handler (#827) (90502d194)
- resolve page refs by slug when the CMS stores slug strings (#821) (d71f4d675)
- read global from Payload's 'globals' collection (#820) (b13817e58)
- Restore course landing render for paid courses (#818) (a2e0087f8)
- drop now-unused Media type import (b050f42f8)
- stop pulling MongoDB into the client bundle (cc12e44f0)
- Responsive layout for product detail on mobile (18408e5be)

### Refactoring
- Drop AUTH_COOKIE_DOMAIN in favour of ROOT_DOMAIN (54085881a)
- Remove guest chat identity and require a session for all chat routes (e220276ef)
- unify selected-course state behind userProfile module (#807) (8f6a73b0d)
- remove course.pageAccessType readers ahead of Admin schema drop (a2c713d6f)

### Docs
- Use the real domain in shared-login examples (4a5852a3f)
- update docs/rollout-aug-26.md (91c6e200a)
- remove docs/new-doc.md (859d01143)
- rename docs/new-doc.md to docs/rollout-aug-26.md (5dce5e106)
- update docs/new-doc.md (0f9689b06)
- update docs/new-doc.md (7e631919c)
- update docs/new-doc.md (2ce9554fe)
- update docs/new-doc.md (8bcb576f4)
- update docs/new-doc.md (ea481c3c5)
- update docs/new-doc.md (d0914cd4c)
- update docs/new-doc.md (edcfdde5e)
- update docs/new-doc.md (5ca42b238)
- update docs/new-doc.md (a977ff4e8)
- add docs/new-doc.md (5c4dc1b29)
- refresh ExerciseRendererProps.groups docstring (fba2b76c6)

### Chores
- add #985 (97d2de758)
- update docs/rollout-aug-26.md (54db515e4)
- update docs/rollout-aug-26.md (3baabdafa)
- update docs/rollout-aug-26.md (7e1693b99)
- release v0.30.0 (211b2ce7f)
- add #987 (8f81a68b3)
- add #986 (4fbd8de8f)
- add #984 (c65ba4f72)
- add #983 (c696b6fc0)
- update docs/rollout-aug-26.md (924a0a7e1)
- update docs/rollout-aug-26.md (044e5b26d)
- update docs/rollout-aug-26.md (d242831ac)
- update docs/rollout-aug-26.md (3a0894dae)
- update docs/rollout-aug-26.md (ec90839bb)
- update docs/rollout-aug-26.md (e7c882ca2)
- update docs/rollout-aug-26.md (c8dd32b3b)
- add #982 (6553c0998)
- update docs/rollout-aug-26.md (40d1691fc)
- update docs/rollout-aug-26.md (eb9e60fb6)
- update docs/rollout-aug-26.md (24d971edb)
- add #980 (59e8dee2b)
- add #981 (3c48a2078)
- update loop daily-web-release-loop (b7e727c3b)
- add store loop daily-web-release-loop (9fab9d4f0)
- add store workflow web-release (7f17d8c1d)
- add #978 (6cadcde49)
- add #979 (4dce2ab30)
- Restore codemod docstring after self-transform (70b20096c)
- add #975 (97ee70686)
- Bump js-yaml and brace-expansion via pnpm overrides for 2 high CVEs (e9810959d)
- update docs/rollout-aug-26.md (d410afb60)
- update docs/rollout-aug-26.md (c3037fbc5)
- update docs/rollout-aug-26.md (efdc643a0)
- update docs/rollout-aug-26.md (5e2d77b9c)
- update docs/rollout-aug-26.md (31aba9bc7)
- update docs/rollout-aug-26.md (32e44c71f)
- update docs/rollout-aug-26.md (bb6f8ae32)
- update docs/rollout-aug-26.md (34b93741e)
- update docs/rollout-aug-26.md (2a1ca92c4)
- update docs/rollout-aug-26.md (e6bd6f5d3)
- update docs/rollout-aug-26.md (b110b6f7f)
- update docs/rollout-aug-26.md (e530e5ce0)
- update docs/rollout-aug-26.md (9c92d4cb0)
- move notes/test/test.md to notes/test.md (57740a9b7)
- move notes/test.md to notes/test/test.md (993f0dca1)
- move notes/test/test.md to notes/test.md (933746546)
- move notes/test.md to notes/test/test.md (aa20fb3dc)
- create notes/test/ (e94419188)
- create notes/test/ (ec9d72b2d)
- delete notes/test (526805167)
- move notes/test/test.md to notes/test.md (9c0e4475d)
- set engine model (b62633dab)
- sync engine workflow to latest template (edd86d969)
- add store workflow refresh-knowledge-system (7163c870d)
- add #971 (b847974d2)
- add #955 (b6e3ad818)
- add #952 (9e3b56370)
- add #956 (436f9e02d)
- add #969 (e92a1c259)
- Format kody.yml per repo Prettier config (78f3cb758)
- Bump next from 15.5.18 to 15.5.21 to patch 3 high CVEs (9fc3e88de)
- set engine model (bdc43253e)
- sync engine workflow to latest template (99d4b2495)
- chore(analytics): gate console.log calls behind debug logger and enable no-console lint rule (deef2e60d)
- Remove obsolete Inspector workflow (35109366f)
- add #951 (0486fbe2f)
- fix(ci): enforce high-severity dependency audit (1bc6f7b14)
- add #950 (1ba17a4b8)
- add #949 (f1aa1441a)
- fix(api): validate ObjectId in chat-assets/finalize to return 400 instead of 500 (9d114c3e9)
- fix(security): move GEMINI_API_KEY from URL query string to x-goog-api-key header (be22f5607)
- add #948 (43c0d587c)
- kody changes (8bca521a0)
- add #943 (d28a6a873)
- add #946 (92a1d4ba4)
- add #947 (c5b91321d)
- kody changes (f1887d170)
- add #945 (2b7b6919b)
- add #944 (819b5bdd2)
- feat(security): replace in-memory rate limiter with durable Mongo TTL-backed helper (80c1c2ea4)
- fix(security): escape regex and reject object values in shared Mongo where translator (b40b63fe4)
- fix(ci): enforce unit-test coverage thresholds in CI (423eeb291)
- move notes/test.md to notes/test/test.md (0b29e0927)
- move notes/test/test.md to notes/test.md (94835b240)
- move notes/test.md to notes/test/test.md (85db23101)
- create notes/test/ (457ae0dea)
- create notes/test/ (6892dc8e4)
- create notes/test.md (01a700294)
- create notes/test.md (1c685466f)
- delete notes/Test.md (59d51d2f4)
- create notes/Test.md (9cfcc836f)
- create notes/Test.md (5e9a26aff)
- create notes/ file space (f31c09fa6)
- add #941 (39950b048)
- add store capability resolve (1f6f8cd8b)
- remove store capability resolve (e31cffb7b)
- add store capability fix (b6c9b301c)
- remove store capability fix (02eae6977)
- add #924 (8505ed119)
- feat(home): redirect logged-in users with a picked course to /courses/{slug} (6771b8d34)
- add #922 (1fe5a92b1)
- add #921 (2748ccf6e)
- add #920 (df191cb22)
- Remove legacy state repository configuration (3a5def0f5)
- mark #882 QA failed (environment blocker) — see #911 (5698fb67d)
- add store agentLoop agency-operating-loop (821bf91c5)
- add store agentLoop agency-observer (6c726102d)
- start QA for #882 (ecb03a637)
- resolve #883 — environment blocker (#895) (e4037cd73)
- add #907 (9e55c92d2)
- start QA for #883 (07e2132c1)
- add #889 (977d26010)
- mark #874 as QA-issues (93e40a4b0)
- add #885 (5fbb2433a)
- add #888 (1611427b3)
- add #887 (13644f192)
- feat(mcq): auto-check 2-option MCQ on button click (52656e422)
- feat(lessons): add Test view renderer with batch answer checking (8aa7bbacd)
- add #882 (762e7708f)
- add #883 (e8b131d43)
- fix(exercises): render own blocks + sections with localized a/b/c headers (#880) (aab633d43)
- feat(mcq): render 2-option single-select as side-by-side buttons (0a8cb4016)
- start QA for #874 (86c42b3f6)
- start QA for #857 — report received, BLOCKED (2ad216a3b)
- add #874 (231617dda)
- Apply prettier formatting fixes (802dfd13f)
- start QA for #857 (f19f1a9b5)
- start QA for #845 (resolve #850) (5673ec034)
- add #857 (c7622707f)
- kody changes (d9065feb0)
- start QA for #845 (fd4261c31)
- add #845 (832e38426)
- mark #813 as concerns (issue #817) (f9815f4ce)
- release v0.28.0 (6fe5dfd08)
- add #829 (0a1e6474e)
- add #831 (a346c221a)
- add #830 (f0b07780d)
- sync main into dev to unblock v0.28.0 promotion (#830) (f7dec8dc8)
- add #828 (36a8c8749)
- add #827 (075b1f825)
- add #821 (4d0c84c5e)
- add #820 (a419302af)
- add #818 (460d59301)
- add #815 (47bdbfb1f)
- feat(brands): swap aguy logo for bilingual mark with baked-in גאי wordmark (#815) (fb3439085)
- start QA for #813 (41ed93149)
- add #816 (a7336f0cc)
- feat(courses): route lesson intro back button to course page (#816) (1bb115a8b)
- add #810 (f89089c24)
- feat(billing): grant course entitlements on PayPal purchase success (#689) (#810) (48cb66611)
- add #804 (b7a3e299d)
- docs(system-events): add folder-level README (#804) (3cf1b5904)
- add #805 (8c9e8141a)
- add #796 (cbfbb762a)
- test(lesson-pager): lock in jump-to-exercise input visual order (#704) (#796) (fd8604b26)
- add #807 (c387f8263)
- add #799 (54f2f6dde)
- fix(lesson): widen outro + complete containers to match content-page width (#799) (213a2623a)
- add #812 (2c6eed7fd)
- fix(a11y): render lesson HtmlBlock through SafeHtml with enableProse (#812) (42a74ad72)
- add #755 (3f5110cd6)
- fix(study): hide orphan course id when requested course does not exist (#754) (#755) (32b9dea1e)
- add #809 (625a5a1ce)
- add #813 (296277922)
- kody changes (#813) (4a13df31d)
- release v0.27.0 (c3c7d7cd9)
- add #803 (d4547d54c)
- add #801 (a5a09523d)
- add #802 (95b0036a3)
- remove approval loop fixture (d1edbaf5a)
- add approval loop fixture (986d4d26a)
- add #798 (1f62d81bc)
- feat(footer): dynamic CMS-driven footer with legal-page modal (23b1d9cea)
- add #795 (3b0fae244)
- add #786 (14eb4216d)
- test(products): add regression tests for #785 mobile-responsive layout (25918fc4c)
- add #782 (0b0da792a)
- add #779 (5d20c3532)
- add #787 (8a89ebb8d)
- fix(prep7): pin logo to brand hexes and add explicit dark-mode text variants (#787) (6fb21d724)
- add #794 (80190687d)
- feat(lesson): add mobile chat overlay "back to exercise" control (#794) (6c7dbc12c)
- add #791 (a1ce9f26d)
- chore(i18n): add auth.login.brand.heroSubtitle to locale files (issue #205) (#791) (94965146b)
- add #790 (945daf5d0)
- fix(start): revert StartPageClient.tsx to pre-c44a9fb6 layout (#790) (8a496d04e)
- add #788 (a5bef78a7)
- fix(login): make submit button wire through to loginAction after logout (issue #780) (#788) (06c290ccc)
- fix(auth): mobile Google login after /start now persists (issue #783) (cc3a617eb)
- feat(auth): refresh onboarding completion modal copy (4d9236ab7)
- add #771 (adbed2ed2)
- add #763 (5cfc62386)
- fix(paywall): reuse activeProductFilter, match both ObjectId and string course refs, log resolver errors (88f136407)
- feat(paywall): route locked lesson clicks to the course's product page (1aea44fab)

### Other
- Fix checkout responsive tests after paypal-only merge (8ca759d9b)
- Update BuyButton responsive assertions for paypal-only (7017c5bfb)
- Update stale unit tests to match current component and query shapes (2b267cb7f)
- update (d2e798d21)
- #928: Security: AI/paid-API endpoints are unauthenticated and unthrottl… (#941) (c67dd0cff)
- #690: design: health sweep 2026-07-01 (#805) (1ea558a59)
## v0.30.0 — 2026-07-29

### Features

- **payments**: wire PayPal subscriptions into checkout flow (#980)
- **payments**: show only PayPal on the product buy button (#979)
- **build/ci**: gate build, CI, and Vercel deploy on env validation via a shared Zod schema (#955)
- **security**: replace in-memory rate limiter with a durable Mongo TTL-backed helper (#946)
- **home**: redirect logged-in users with a picked course to `/courses/{slug}` (#924)
- **exercises**: unify test-view check-all button across all exercises

### Bug Fixes

- **checkout**: resolve success page lookup for PayPal subscription returns (#982)
- **payments**: fix race condition that could double-grant entitlements (#947)
- **security**: enforce auth + throttling on AI / paid-API endpoints (#941)
- **security**: move `GEMINI_API_KEY` from URL query string to `x-goog-api-key` header (#949)
- **security**: escape regex and reject object values in the shared Mongo `where` translator (#944)
- **api**: enforce API access boundaries
- **api**: validate ObjectId in `chat-assets/finalize` (400 instead of 500) (#950)
- **stats**: calculate streaks in the user's timezone (#945)
- **ui**: yellow-tint locked lesson rows in the course roadmap (#978)
- **ui**: restore soft yellow tint on locked lesson card CTA (#952)
- **ui,design-tokens**: restore lesson-row typography after review (#978)
- **build**: enforce TypeScript and ESLint checks during builds (#971)
- **vercel**: ignore test-only config files at repo root to unblock build (#977)
- **vercel**: unignore `scripts/` so build can invoke `validate-env.ts` (#975)
- **ci**: remove `|| true` from `pnpm audit` step so failures actually gate CI (#951)
- **ci**: use `pnpm test:unit:coverage` instead of `test:unit -- --coverage` (#943)
- **ci**: add `CRON_SECRET` and `PREVIEW_SECRET` fallbacks to Build job env
- **db**: tolerate an equivalent Mongo index under a different name
- **kody**: refresh Kody workflow launcher (#983, #984)

### Refactor

- remove guest chat identity and require a session for all chat routes

### Chore

- bump `next` `15.5.9` → `15.5.21` to patch 3 high CVEs (#969)
- bump `js-yaml` and `brace-expansion` via pnpm overrides for 2 high CVEs
- gate `console.log` calls behind debug logger and enable `no-console` lint rule (#956)

## v0.29.0 — 2026-07-19

### Features

- **exam-lessons**: swap scroll tab for test tab on exam lessons (#920)
- **exercises**: unify test-view check-all button across all exercises (#889)
- **lessons**: add Test-view renderer with batch answer checking (#885)
- **mcq**: auto-check 2-option MCQ on button click (#887)
- **mcq**: render 2-option single-select as side-by-side buttons (#882)
- **course-lessons**: redesign lessons view with chapter accordions and timeline (#874)
- **courses**: track course selections in Admin from every call site (#845)

### Bug Fixes

- **exercises**: drop section headers and separate exercises in scroll view (#907)
- **exercises**: join sections via reverse relationship (#888)
- **exercises**: render own blocks + sections with localized a/b/c headers (#880)
- **course-lessons**: address review feedback + regression fix (#874)

### Docs

- **exercises**: refresh `ExerciseRendererProps.groups` docstring

## v0.28.0 — 2026-07-10

### Features

- **brands**: bilingual `גאי` logo mark with baked-in wordmark (#815)
- **courses**: route lesson intro back button to course page (#816)
- **billing**: grant course entitlements on PayPal purchase success (#810)
- **payments**: grant course + feature entitlements on successful PayPal checkout (#809)
- **agent**: add Guy math teacher agent

### Bug Fixes

- **footer**: read global from Payload's `globals` collection, not per-slug (#820)
- **footer**: resolve page refs by slug when the CMS stores slug strings (#821)
- Restore course landing render for paid courses (#818)
- **lesson**: widen outro + complete containers to match content-page width (#799)
- **a11y**: render lesson HtmlBlock through SafeHtml with enableProse (#812)
- **study**: hide orphan course id when requested course does not exist (#755)
- **paypal**: backport `/checkout/success` capture handler to dev, keeps prod in sync (#827)

### Refactor

- Unify selected-course state behind userProfile module (#807)

## v0.27.0 — 2026-07-09

### Features

- **footer**: dynamic CMS-driven footer with legal-page modal (#798)
- **lesson**: mobile chat overlay "back to exercise" control (#794)
- **paywall**: route locked lesson clicks to the course's product page (#771)
- **paywall**: turn locked lesson cards into "buy this" CTA cards (#760)
- **courses**: show lock icon on paid-inherited lesson cards (#762)
- **bug-report**: repurpose floating AI button as Report-a-Bug widget (#765)
- **auth**: refresh onboarding completion modal copy (#779)

### Bug Fixes

- **products**: responsive layout for product detail on mobile (#795)
- **auth**: mobile Google login after `/start` now persists (#786)
- **login**: submit button wires through to `loginAction` after logout (#788)
- **prep7**: pin logo to brand hexes + explicit dark-mode text variants (#787)
- **start**: revert `StartPageClient.tsx` to pre-c44a9fb6 layout (#790)
- **paywall**: reuse `activeProductFilter`, match ObjectId and string course refs, log resolver errors

### Refactor

- Remove `course.pageAccessType` readers ahead of Admin schema drop (#782)

## [0.26.0] - 2026-06-17

### Features

- Show purchases on /account and wire PayPal webhook

### Bug Fixes

- Close task-leader review approval loop
- Teach task leader Kody concern comments
- Let release promotion warn on Fly preview limits
- Wire /checkout/success page to actually read transaction
- Make Vercel deploy duties install CLI
- Dispatch task leader reviews directly
- Emit state from scheduled ticks
- Add preview health executable
- Expose task leader review token
- Use release reviewer token
- Auto-run preview conflict resolution
- Wire scheduled task leader duty
- Keep preview health recommendations inert
- Reload course after start selection
- Localize landing and start pages
- Use selected course ID for study pages

### Documentation

- add @ai-summary headers to src/infra/loading/ (12 items) (#238) (#238)

### Maintenance

- **changelog:** add #57
- **changelog:** add #232
- fix(duty): use valid kody verb `run` instead of phantom `chore (#232) (#232)
- **changelog:** add #238
- **changelog:** add #281
- **changelog:** add #278
- Activate dev CI health duty
- **changelog:** add #277
- **changelog:** add #274
- **changelog:** add #273
- **changelog:** add #272
- **duties:** update vercel-production-deploy
- **duties:** Refresh job-gap-scan report (propose sentry-digest)
- Migrate duties to scheduled executables
- **duties:** update vercel-production-deploy
- Migrate Kody jobs to folder format
- **changelog:** add #270
- Use engine preview health executable
- Allow release promotion gate
- kody changes
- Migrate preview health duty
- **changelog:** release v0.25.11
- **changelog:** add #269
- Refresh pattern index

### Other Changes

- Merge remote-tracking branch 'origin/fix/start-locale-theme' into dev
- #56: src/client/hooks/ — under-documented (0% @ai-summary coverage) (#57)
- Merge pull request #274 from A-Guy-educ/fix/checkout-success-page
- Merge pull request #273 from A-Guy-educ/fix/purchases-page-and-paypal-webhook


## [0.26.0] - 2026-06-17

### Features

- Show purchases on /account and wire PayPal webhook

### Bug Fixes

- Close task-leader review approval loop
- Teach task leader Kody concern comments
- Let release promotion warn on Fly preview limits
- Wire /checkout/success page to actually read transaction
- Make Vercel deploy duties install CLI
- Dispatch task leader reviews directly
- Emit state from scheduled ticks
- Add preview health executable
- Expose task leader review token
- Use release reviewer token
- Auto-run preview conflict resolution
- Wire scheduled task leader duty
- Keep preview health recommendations inert
- Reload course after start selection
- Localize landing and start pages
- Use selected course ID for study pages

### Documentation

- add @ai-summary headers to src/infra/loading/ (12 items) (#238) (#238)

### Maintenance

- **changelog:** add #57
- **changelog:** add #232
- fix(duty): use valid kody verb `run` instead of phantom `chore (#232) (#232)
- **changelog:** add #238
- **changelog:** add #281
- **changelog:** add #278
- Activate dev CI health duty
- **changelog:** add #277
- **changelog:** add #274
- **changelog:** add #273
- **changelog:** add #272
- **duties:** update vercel-production-deploy
- **duties:** Refresh job-gap-scan report (propose sentry-digest)
- Migrate duties to scheduled executables
- **duties:** update vercel-production-deploy
- Migrate Kody jobs to folder format
- **changelog:** add #270
- Use engine preview health executable
- Allow release promotion gate
- kody changes
- Migrate preview health duty
- **changelog:** release v0.25.11
- **changelog:** add #269
- Refresh pattern index

### Other Changes

- Merge remote-tracking branch 'origin/fix/start-locale-theme' into dev
- #56: src/client/hooks/ — under-documented (0% @ai-summary coverage) (#57)
- Merge pull request #274 from A-Guy-educ/fix/checkout-success-page
- Merge pull request #273 from A-Guy-educ/fix/purchases-page-and-paypal-webhook


## v0.25.11 — 2026-06-15

### Features

### Fixes

### Chores

## v0.25.10 — 2026-05-29

### Features
- Switch job-gap-scan from issue creation to report writing (d61da9708)
- Add weekly staff performance-review duty for the ceo (04ecc3970)
- add codegraph MCP tool to research/review/feature/bug (01383c742)
- Add tech-writer persona and docs drift/coverage duties (43ddac6aa)
- QA-verify duty triggers ui-review and routes a one-tap merge (37b021a24)
- Add task executables and pin engine defaults (a266f2405)
- Extend qa-verify duty to cover feature PRs (a3e6a1ac4)
- Add QA fix-verification duty (f1410d198)

### Fixes
- Drop Next 16 second arg from revalidateTag calls (1d2ab92a6)
- Create super-admin via two-step pattern in rate-limit spec (e273d1637)
- Force --webpack flag (Turbopack is default in Next 16) (c2f2136b3)
- Drop --turbopack from prod build, breaks Vercel launcher (40fb12084)
- Restore required collection field on User mock (3d8202d1c)
- Dispatch via workflow_run instead of @kody self-comment (c40768bd1)
- Restore lesson titles and study/test page types (e8bc6f5f2)
- Make isSuperAdmin re-fetch user to reliably detect role (052823991)
- Add missing kody persona so its seven duties can load (1bb9f60c3)
- Repair dead Jobs→Duties paths and enable health monitoring (25cac0c59)
- Read graduated trust from per-staff ledger path, not stale actions path (59fef3032)
- Gate qa-verify merge on a true PASS, not the ui-verified label (c00905bad)

### Performance
- Externalize heavy server deps and drop date-fns (ecb40371b)
- Upgrade Next 16 and Payload 3.85, enable Turbopack production build (bf1c65b45)
- Keep one MongoDB connection warm to cut cold-start latency (6a54f7456)

### Refactoring
- Switch remaining disabled duties from issue creation to report writing (dc509d77f)
- Switch architecture-audit from issue creation to report writing (bdbf473b5)
- Move performance-review and duty-review output to reports (259e16bf9)

### Docs
- nudge agents to use codegraph before grep (0c265bf11)
- Clarify qa-verify duty is live (no disabled flag) (a62ea6171)

### Chores
- update QA marker for #2142 (CONCERNS) (dbad56298)
- Refresh job-gap-scan report (propose sentry-digest) (a76055f06)
- start QA for #2142 (d100699ef)
- Refresh job-gap-scan report (propose sentry-digest) (95dbccf81)
- mark PR #2146 verified (PASS) (c83cce46a)
- Refresh job-gap-scan report (propose sentry-digest) (c407146fb)
- Refresh job-gap-scan report (propose sentry-digest) (5bd2e7b9b)
- refresh report (2a900e8e5)
- update dashboard secrets (2c3d07562)
- Refresh job-gap-scan report (propose sentry-digest) (448b94361)
- start QA for #2146 (291ef8f5e)
- Refresh job-gap-scan report (propose sentry-digest) (ec5371159)
- QA concerns for #1765 (87fb23e90)
- restore CHANGELOG (7b0e37872)
- QA concerns for #1765 (60a324083)
- Refresh job-gap-scan report (propose sentry-digest) (c4161ff40)
- start QA for #1765 (a430a80e4)
- Refresh job-gap-scan report (propose sentry-digest) (94d63b3fb)
- QA concerns for #2115 (bb3117285)
- refresh report (eadef8294)
- start QA for #2115 (26c7a7b14)
- complete QA for #1860 (d4bbf371f)
- complete QA for #1860 (f29e3800f)
- Refresh job-gap-scan report (propose sentry-digest) (72f9f01c1)
- start QA for #1860 (db895dcb2)
- start QA for #1860 (27e2bf3d6)
- Refresh job-gap-scan report (propose sentry-digest) (b1606878e)
- update QA marker for #2155 (f89adcd03)
- Refresh job-gap-scan report (propose sentry-digest) (cb7d1cda6)
- update QA marker for #2155 (7f09ef7a9)
- Refresh job-gap-scan report (propose sentry-digest) (7a79d86da)
- QA concerns for #2155 (aa1446322)
- refresh report (3d8edf7ef)
- start QA for #2155 (2c2a8cd21)
- Refresh job-gap-scan report (propose sentry-digest) (b1cb2762f)
- Refresh job-gap-scan report (propose sentry-digest) (5074a22ed)
- QA concerns for #1591 (6d5c3aabf)
- Refresh job-gap-scan report (propose sentry-digest) (3ac9b5aa9)
- Refresh job-gap-scan report (propose sentry-digest) (94b569b51)
- start QA for #1591 (401463cba)
- refresh report (9f91d09cd)
- Refresh job-gap-scan report (propose sentry-digest) (cfa48b511)
- QA concerns for #2143 (0d77c0dfc)
- Refresh job-gap-scan report (propose sentry-digest) (fe62ec197)
- Format auto-generated pattern index (7b7c19333)
- Fix all lint warnings to satisfy --max-warnings=0 (58f601b8d)
- start QA for #2143 (fc8813569)
- Refresh job-gap-scan report (propose sentry-digest) (7b3c5325a)
- update QA marker for #2173 (cec6371cb)
- start QA for #2173 (d372e12cf)
- update QA marker for #2118 (9eabd3115)
- start QA for #2118 (1ae89d9ce)
- start QA for #2118 (63e994705)
- strip stuck QA marker from #2110 (no report in 2.5h) (e4a47c3ed)
- add #2173 (ecffb0fa2)
- refresh report (473c22e58)
- file 5 task lesson(s) (09efa26ab)
- start QA for #2110 (259a6c167)
- fix(checkout): handle both role and roles fields in isSuperAdmin (f16cce0a0)
- unstick stalled QA run for #2118 (b17260c7b)
- chore(test): correct super-admin test comments and data to match isSuperAdmin fix (d639ca337)
- add #2143 (af8188336)
- fix(checkout): correct isSuperAdmin to check user.role (singular) instead of user.roles (plural/array) (f07004122)
- fix(email): replace react-dom/server JSX templates with plain HTML strings (1578e90c6)
- add #2155 (85f04648e)
- start QA for #2118 (95a9defcf)
- refresh report (242b24c52)
- strip stalled QA marker for #2118 (70440cec1)
- start QA for #2118 (bcb45064e)
- strip stalled QA marker for #2118 (238b5eb05)
- refresh report (07f5d15e2)
- refresh report (89162eb8b)
- refresh report (63aa6f092)
- update plan (86ca49ad1)
- start QA for #2110 (da0b854be)
- strip stalled QA marker for #2135 (86147ada5)
- file 1 task lesson(s) (db18c316d)
- Enable docs-readme and docs-code for verification (3dc5c4f64)
- Remove dormant doc-drift duty (eaa19069c)
- Run docs duties once a day, batch docs-readme catch-up (d73ab793b)
- add #1860 (80046718f)
- start QA for #2135 (792bb78e2)
- strip stalled QA marker for #1765 (ac9cbae16)
- file 2 task lesson(s) (b5403383d)
- kody changes (f8cd5f965)
- fix(email): replace renderToStaticMarkup with renderToReadableStream (4b8515018)
- fix(test): remove invalid roles field assertion in checkout-rate-limit test (738cf3fc6)
- add #2142 (8a9b9c5aa)
- add #2146 (7129ccd47)
- start QA for #1765 (bb235fff2)
- feat(account): add /account/purchases page with transaction list and detail views (322c32491)
- kody changes (0a9b38f37)
- fix(paymentstats): atomic $inc upsert + unique index to prevent race condition (aba229c55)
- kody changes (d13d38c97)
- add #1765 (2366d158d)
- feat(admin): add block management — drag-and-drop reorder, between-block add, delete confirm (#1765) (869f1cd91)
- strip stalled QA marker for #2118 (5a61015f7)
- add #2115 (20fd867e4)
- fix(ci): fix field-level afterRead hooks using wrong arg (siblingData not doc) (fcbad0a34)
- fix(ci): add null guard for doc in computeCouponStatus et al. (e48dde493)
- start QA for #2118 (46105a34f)
- add #1591 (347c6867d)
- strip stalled QA marker for #2118 (9c061a7c3)
- Remove Vercel build-skip verification marker (9a7c283f9)
- Vercel build-skip verification marker (23de2ab08)
- start QA for #2118 (44bcc865d)
- strip stalled QA marker for #2118 (a73c10118)
- start QA for #2118 (1128d513f)
- add #2118 (7e4ab0e4b)
- release v0.25.9 (bc3fb6034)
- add #2121 (710eb7c53)
- kody changes (8e0fee633)
- feat(admin): add computed Status/Usage/Expires columns to Coupons list and usage progress bar on detail view (41cd18b42)

### Other
- release (2d107d39f)
- acquire issue-2199 (961ade6b6)
- release (592ef0895)
- acquire issue-2199 (37ef55166)
- release (41a9a4114)
- acquire issue-2199 (1759fdf30)
- #2139: Rename "PDF view" to "Scroll view" and align content per locale  · ✅ QA 2026-06-01
- release (8a2034817)
- acquire issue-2199 (cad7eddea)
- Revert "#1785: Remove bottom chat input bar from lesson page on mobile (#1790)" (c50bfd9d0)
- Revert "Merge pull request #2155 from A-Guy-educ/2140-replace-mobile-draggable-chat-with-a-toggle-fab-ex" (2654a1ce5)
- #1620: שדרוג מערכת ההרשמות: courseEntitlements → enrollments collection (#1623) (f68171103)
- release (ba826cf2d)
- acquire issue-2184 (d45e2e28e)
- release (f87e03789)
- acquire issue-2181 (44fb012b5)
- #2101: [HtmlBlock] Remove all HTML sanitization restrictions in admin (#2116) (e13a99b33) · ✅ QA 2026-05-31
- #2160: Thin white strip at the very top of the homepage (#2161) (87cd70375) · ✅ QA 2026-05-31
- Revert "fix(test): Restore required collection field on User mock" (892aa299d)
- Revert "perf(build): Upgrade Next 16 and Payload 3.85, enable Turbopack production build" (610c87100)
- Revert "fix(build): Drop --turbopack from prod build, breaks Vercel launcher" (520f6e0ae)
- Revert "fix(build): Force --webpack flag (Turbopack is default in Next 16)" (ddc11474e)
- Assert title and badge are separate values (8fbaa0b50)
- release (3c26a5bc6)
- acquire issue-2170 (a8df194f9)
- #1823: [P2] Stats page chart area renders empty (#1860) (7314e89b2) · ⚠️ QA 2026-05-31 (#2221)
- Format ExerciseContentEditor css with prettier (5de4fc368)
- add executable/base workflow_dispatch inputs for goal task dispatch (b3a6d66b0)
- #1534: יצירת כפתור צ'אט באדמין לגישה לסוכן AI (#1591) (b41d23bf4) · ⚠️ QA 2026-05-31 (#2208)
- Skip Vercel build when only .kody content changed (bf74de6e5)

## v0.25.9 — 2026-05-26

### Features
- add public product catalog, checkout success and cancel pages (5611cc6c3)
- add clear-empty-goals (ae27a19d8)
- add publish (a8e29b381)
- Add UX Designer and weekly design-review duty (f2131ca18)
- Add per-duty health-check duty (fe66da6f8)
- add audit-smoke-test (731836c90)
- Use mentions frontmatter instead of github.operator (5bac9c3fb)
- add about (758eebd1c)
- Add qa staff plus changelog-verify and sweep duties (0a9f43fe0)
- Add manual publish-release & cleanup-branches jobs (2db39036b)
- Add architecture-audit job and broaden the security-audit sweep (19565ed7b)
- Read operator handle from kody.config.json (1b6c5e125)
- Add per-task memory recommendations and extractor job (23e823d0e)
- Add message-learner producer for opt-in dashboard messages (28cf15a5a)
- Add issue-learner producer for closed-issue memory (42ef90064)
- Add pr-learner producer for merged-PR memory (e6b2ade44)
- Route findings to inbox via Kody system audit issue (f6fb350d9)
- Bring up the sticky-note memory system and CEO worker (6a12a4628)
- Add COO worker + system-audit job (8285b88ea)
- Adopt worker-as-persona model (0a2b5c08e)
- add geometry/axis-to-SVG renderer for lesson export (00b378700)
- PR-health triage — fix-ci/sync/resolve (059271f9f)
- export lessons in canonical content format (bb2675b2f)
- add per-exercise retry from lesson duplication review page (eb2ecb2d1)
- Add CTO triage worker with phase 1 and 2 (964ee9918)
- add Coupons and CouponUsages Payload collections (39b648bd6)
- Track AI tokens, cost, and run duration on each LessonDuplications record (9ebce8290)
- add lesson export endpoint and admin button (9f325fff9)
- Process Now button for manual orchestrator trigger (ad40ac1ca)
- Resumable orchestrator via Vercel cron worker (ee1313ea4)
- Schema-constrained both passes on gemini-3.1 (95ba3d497)
- Constrain Gemini output with Zod schemas (97049adb3)
- K6 review link button + sanitize AI-hallucinated answer.kind (e5e192b20)
- Split blocking failures from warnings + lock admin fields (4a159150e)
- Auto-detect subject from exercise block types (2b19e6723)
- embed 3 known-good examples per subject prompt for better variation quality (c044ea12c)
- add subject selector, per-subject prompts, and two-pass temperature variation (38b382e6a)
- detect purely-algebraic exercises and generate light variations via script (310d25e83)
- Add memorize job for vault synthesis (a6a5bc3ea)
- Health check writes report to .kody/reports instead of issue comments (828b4e334)
- Emit data.nextEligibleISO so dashboard can show next run (005ef0390)
- Add health-check job for assigned-task staleness (d925c2a5e)
- add per-exercise validators and concurrent duplication orchestrator (99ff465d1)
- set fallbackUrl for qa-engineer (96b91f10e)
- Add 7 maintainability jobs + report-driven doc-drift (#1502) (7da169a29)
- add per-exercise AI variation service with light, medium, deep prompts (6c9e2f805)
- Add admin debug-prompt endpoint for system prompt inspection (c34c17854)
- Add duplication modal with variation level selector (b7b09633d)

### Fixes
- mint GitHub App token per run, drop static KODY_TOKEN PAT (375995f49)
- Persist exercise deletions in lesson blocks UI (0d12ea765)
- Approval-gate uses valid advisory qa-engineer dispatch (156220ef3)
- Duties gate goal creation via @kody qa-goal (0d9068720)
- Correct qa-sweep dead command to @kody bug --issue (2efd0d661)
- Correct QA fix command to @kody fix --pr (b6f902592)
- Stop QA duty emitting dead @kody approve command (f0e1089f1)
- fail closed in checkout tenant guard when user has no tenant (d4f0277d4)
- make coupon consumption retry-safe and tenant-scoped on webhook success (1c50d77b2)
- persist PayPal captureId for refunds + forward currency + 400 on malformed body (5de285f05)
- persist Stripe paymentIntentId + gate entitlements on payment_status=paid + preserve refundedBy (02a3b25f5)
- Let schedule dropdown control cadence instead of hardcoded guards (6e5f0f913)
- fingerprint on head SHA, not updatedAt (76baea02f)
- align question label circle and text on same horizontal line in ExerciseWorksheet (#1815) (293e97200)
- hide lesson navigation until 85% scroll progress (#1766) (413a5eeb7)
- drop outputSchema from pass-2 and validate text manually (issue #1748) (effda70fe)
- Convert pr-health-triage to a deterministic scripted tick (436ba210a)
- Switch job state backend to contents-api (cffb019c8)
- Accept numeric confidence values from LLM recs (6adfb50e0)
- Tell pr-health-triage to emit its kody-job-next-state block (9a4ac6d98)
- Compose extractor body from why and how when no explicit body (6321c2278)
- Re-bind memory-writer to coo worker (kody worker was removed) (353ee503b)
- Pin gh issue commands to the working tree's repo (ed05a6376)
- Graduated auto-runs are silent (8d66b7413)
- Add missing hint/solution/fullSolution to example outputs (fae31f6b6)
- Url-encode cancelUrl and validate productId as ObjectId (0dbe91e71)
- restrict Coupons read access to admins only (7f540c1f1)
- switch PayPal API base on env flag + require webhook secrets at boot (fe4683821)
- add status transition guard on Transactions collection (1a9c8c16b)
- pass idempotencyKey to stripe.refunds.create (3795cbc42)
- Regenerate importMap for TransactionPaymentDetail (6273b8666)
- Add afterChange usesCount hook on CouponUsages, tighten access (d3065f8bd)
- Hoist code/product test data to avoid Date.now() races (5a83e572f)
- Wipe state in beforeEach, revert hook over-fixes (683229d37)
- Tighten status-change guard against Payload double-fire (34f535a0e)
- Guard syncPaymentStats hook against double-fire (4cda4138b)
- Per-test cleanup + correct expectations for stuck-record tests (e82f86de5)
- Replace server-only revalidatePath with router.refresh (6c23b5bd1)
- Use proven connection.collection path for payload-jobs (3c2cb3d64)
- Access payload-jobs collection via mongoose connection (1f7850580)
- Point exercise conversion runner at the deployed app url (f1b4e67b8)
- use STUCK_FAILURE_CODE constant in route.ts and tests instead of hardcoded string (f71ff84d0)
- remove dead code from lesson duplication review redesign (09b327c43)
- Warm Payload and DB connection to prevent slow first login (9aba3e53e)
- Make OAuth redirect_uri deterministic and spoof-proof (0c76f9471)
- Invoke renamed kody-engine bin (cc917818c)
- address PR review feedback — rename mismatched test, clean up imports, add pending→succeeded test, update newCustomersCount field description (d2a1ee40c)
- Preserve id in exported lesson and exercises (afb708cb5)
- Wire section selector — trim source blocks to 5 (05fe0c5ff)
- Pass through empty source prompts (geometry-in-figure) (eeed9d308)
- Add tokensUsed to runStrategy mock (9cacc0463)
- Address PR review - crash window, timing-safe auth, script guards (e78ed2c9f)
- Set Vercel maxDuration=800s and cap exercises at 5 (ce3e09e28)
- Isolate per-exercise failures in deep clone (88cea20b5)
- Resolve source exercises via lesson.blocks, not FK only (937f7ce85)
- Review page HTTP 500 - missing req in record API (3a2f2a1d5)
- add vercel.live to /admin CSP script-src and connect-src (#1604) (64f5e99dd)
- Allow legacy issue-number branch names (b275eb90e)
- Drop pass-1 schema; Gemini collapses it to garbage (9382b5f9d)
- Use Genkit structured output, not text (0a83c083b)
- Address 2nd-pass review findings (3a9d7d1cc)
- Address review findings on warnings UI + isolation (eeb538cea)
- Detect stale payload-types.ts drift (6914735a1)
- Isolate createOutputExercise failures per-exercise (dcb96c89f)
- Don't drop exercise on missing-field warnings (abcf78b91)
- Wrong model name + short timeout + tsx-friendly prompt loading (1c63fb318)
- Respect Genkit circuit-breaker cooldown (948425198)
- Back off on Gemini rate limits + serialize exercises (48fb37403)
- Inline prompts at build time so Vercel can find them (a9eb44ec5)
- Add Next.js App Router wrapper for duplicate endpoint (2e1301fbd)
- Rename endpoint path to avoid Payload built-in collision (74e5f8ee5)
- Re-add surgical slug sanitizer (only when chars are unsafe) (86f0f54e1)
- Disable Payload's built-in Duplicate + test endpoint actually queues job (f418459bf)
- Force-sanitize slug in beforeChange hook (e03024a5f)
- Trigger orchestrator on Vercel + slug/blocks/modal fixes (e9e4bc3a1)
- Wire up orchestrator job + fix variation pipeline (aa5ab8ee4)
- correct light-level prompt examples and remove stray characters (081d51be1)
- dedupe diff utility, add resolve-API integration tests, extend E2E flow (520fd21c7)
- sync integration test mock signature and remove dead routeVariation export (5db540449)
- Rename mission terminology to job and fix state-fence label (b4c65a1fc)
- address review feedback — export MISSING_QUESTION code, add unit tests, align semantic validator response shape, fix JSDoc (146dd9d9c)
- Realign pnpm-lock.yaml with package.json overrides (#1503) (4683a163b)
- Mark active exercise in lesson context block (5d8d59b11)
- Cap exercises section size — implements audit F4 (cc88caba1)
- Source exercises from lesson.blocks — implements audit F2 + F3 (0997d96c5)
- Restore lessonContextBlock — implements audit F1 (0e9159988)
- Pass lessonContextText and exercises through streaming pipeline (d60575b6d)
- Skip image-handling instructions when no image is attached (0a1169b12)
- Remove packageManager field to unblock pnpm action setup (72a366ff6)
- align pnpm action version with package.json (10 vs 9) (e8dbac43f)
- Correctly parse multi-event SSE batches in chatStream (#1452) (6053be573)
- Unwrap InlineRichText objects when extracting exercise body (def47cf54)
- Extract prompt/hint from question_* blocks in exercise content (515584cab)
- Extract exercise body from content.blocks for the context block (ac0f2a9b2)
- Inject lesson + exercise context when no admin Prompt is linked (18ca2a527)
- use counting-semaphore withConcurrencyLimit to gate findSimilarMemoryItem dispatch (#1447) (2850b8fda)
- add overrideAccess to OAuth email collision lookup (#1446) (0dd8eb22d)
- pass conversation history to chatWithExerciseHelper in admin mode fallback (491f90c9f)
- pass structured messages to Genkit to preserve conversation history (99284d229)

### Refactoring
- Drop redundant qa-guide for dashboard-managed QA context (31eed9768)
- Move context entries to .kody/context (1885f757d)
- Move company profile docs to .kody/docs (46ab71745)
- Collapse memory system to direct task-extractor path (d92398ef3)
- Strip job-shaped lines from ceo persona (65ba31f12)
- Restrict memory to explicit operator action only (3bfeeaa0e)
- Define the persona by design-quality values (7ea9ab928)
- Persona is identity only, actions moved into the job (a7e2633f0)
- Rename vault to memory in memorize job (c24dbc422)

### Docs
- Note the QA_URL site-address variable in QA access context (2c9333481)
- Add QA context noting login credentials are available (71f072de6)
- Add company profile documentation (80db9ffe2)
- Add QA scenario profile distilled from e2e suite (9295cd1f3)
- require verifying @kody verbs against engine README; fall back to gh (1ef4da88d)
- Audit findings for chat system prompt data correctness (a7518cc2e)

### Chores
- strip stalled QA marker for #2108 (977e561dc)
- update qa-access (30534def3)
- file 4 task lesson(s) (a51ba8f5e)
- start QA for #2108 (ad4d16f4a)
- add #2117 (57793d98d)
- add #2114 (d07e61b2f)
- add #2108 (051d85b4e)
- fix(admin): show all exercise blocks inline in lesson page with per-exercise save (#2108) (77e5971e0)
- feat(payment): add PayPal sandbox smoke test script and setup doc (0e176f82d)
- add #2109 (68cd2f8e3)
- Record job-gap-scan proposal for bundle-size-diff (07d1ba27c)
- rotate GITHUB_TOKEN off throttled account (5362b6b37)
- QA concerns for #2012 (89921658e)
- start QA for #2012 (c91530468)
- strip stalled QA marker for #2012 (274d3ea83)
- Disable Vercel deployments on the kody-state branch (04f22002d)
- Remove qa-live-test throwaway goal (8181ffcc0)
- activate qa-live-test-2026-05-25 (b0da31c7f)
- dispatched #2065 for qa-fail-2026-05-25 (39d7bdeff)
- dispatched #2058 for qa-fail-2026-05-24-3 (bcf88155b)
- dispatched #2064 for qa-fail-2026-05-25 (ddd24ea43)
- dispatched #2057 for qa-fail-2026-05-24-3 (bd5656973)
- dispatched #2063 for qa-fail-2026-05-25 (a8261f2e1)
- dispatched #2056 for qa-fail-2026-05-24-3 (dfd3b0e00)
- activate qa-fail-2026-05-25 (4a2439cea)
- start QA for #2012 (5f277b8a2)
- dispatched #2055 for qa-fail-2026-05-24-3 (ddada0cff)
- strip stalled marker from #2012 (92ec580da)
- dispatched #2054 for qa-fail-2026-05-24-3 (cf8a26533)
- mark qa-fail-2026-05-24-2 done (8d7711924)
- dispatched #2053 for qa-fail-2026-05-24-3 (5a52e6640)
- activate qa-fail-2026-05-24-3 (8f1d3be37)
- start QA for #2012 (1a48566cf)
- mark qa-fail-2026-05-24 done (cc12f7551)
- dispatched #2042 for qa-fail-2026-05-24-2 (4e2fcd965)
- dispatched #2033 for qa-fail-2026-05-24 (632f1cd61)
- dispatched #2041 for qa-fail-2026-05-24-2 (b349b7eb3)
- strip stalled QA marker for #2012 (126e2feb7)
- dispatched #2040 for qa-fail-2026-05-24-2 (152844ebb)
- dispatched #2039 for qa-fail-2026-05-24-2 (73e63ebca)
- dispatched #2038 for qa-fail-2026-05-24-2 (a6cf23cab)
- dispatched #2037 for qa-fail-2026-05-24-2 (07d302b91)
- activate qa-fail-2026-05-24-2 (8c525f8e7)
- dispatched #2032 for qa-fail-2026-05-24 (687996838)
- dispatched #2031 for qa-fail-2026-05-24 (24818c725)
- dispatched #2030 for qa-fail-2026-05-24 (2b1427550)
- dispatched #2029 for qa-fail-2026-05-24 (db0b3c62b)
- activate qa-fail-2026-05-24 (476b922ff)
- start QA for #2012 (c4120e9cb)
- add #2012 (8d32c6304)
- kody changes (6f2f3088d)
- fix(ci): format kody.config.json to pass Prettier check (210657a96)
- test (466af5ca3)
- strip stalled QA marker for #2006 (7a92fb156)
- mark qa-vercel-2026-05-24 done (802775ffe)
- mark qa-exerciseworksheet-2026-05-24-2 done (fcb34a994)
- dispatched #1995 for qa-vercel-2026-05-24 (21ef83a8a)
- dispatched #1994 for qa-vercel-2026-05-24 (f006ce220)
- mark qa-make-2026-05-24 done (77fd53360)
- dispatched #1983 for qa-exerciseworksheet-2026-05-24-2 (7e083ea43)
- set operators (aguyaharonyair) (b97cb4013)
- dispatched #1993 for qa-vercel-2026-05-24 (e188d2658)
- mark qa-p2-2026-05-24 done (32219cd0f)
- dispatched #2017 for qa-make-2026-05-24 (f14b2e2de)
- dispatched #1982 for qa-exerciseworksheet-2026-05-24-2 (6ec585351)
- activate qa-make-2026-05-24 (20b11b872)
- start QA for #2006 (649418576)
- dispatched #1992 for qa-vercel-2026-05-24 (57177837a)
- dispatched #1973 for qa-p2-2026-05-24 (dd265449a)
- dispatched #1981 for qa-exerciseworksheet-2026-05-24-2 (763f1a670)
- add #2006 (21c83e7e0)
- strip stalled QA marker for #1604 (c7cff55b7)
- dispatched #1991 for qa-vercel-2026-05-24 (4629ce1ab)
- dispatched #1972 for qa-p2-2026-05-24 (ce96e25ce)
- dispatched #1980 for qa-exerciseworksheet-2026-05-24-2 (112fbb9a0)
- file 1 task lesson(s) (e7f879f6a)
- dispatched #1990 for qa-vercel-2026-05-24 (0d978c3ea)
- dispatched #1971 for qa-p2-2026-05-24 (1af6aa1eb)
- add #2003 (989f2ab3e)
- add #1751 (85206f6c7)
- add #2002 (0f965449b)
- file 3 task lesson(s) (68c36486e)
- dispatched #1989 for qa-vercel-2026-05-24 (0ed74df31)
- dispatched #1970 for qa-p2-2026-05-24 (feb4c8888)
- mark qa-fix-2026-05-24 done (31ea04e70)
- mark qa-exerciseworksheet-2026-05-24 done (14bae967e)
- dispatched #1979 for qa-exerciseworksheet-2026-05-24-2 (9cfda3958)
- fix(lesson-duplication): add fast-path for level=none, bypass per-exercise pipeline (88f2c49b1)
- add #1998 (095744e05)
- activate qa-vercel-2026-05-24 (248bd0ed0)
- add #1749 (42c545e9a)
- start QA for #1604 (f2cb0c42d)
- dispatched #1969 for qa-p2-2026-05-24 (6af2f97cc)
- dispatched #1959 for qa-exerciseworksheet-2026-05-24 (080c88bfd)
- dispatched #1978 for qa-exerciseworksheet-2026-05-24-2 (54e8c85c5)
- activate qa-exerciseworksheet-2026-05-24-2 (f4bc60d15)
- revert bad marker update (d17276e8a)
- start QA for #1815 (eb26eed33)
- dispatched #1968 for qa-p2-2026-05-24 (90feaa7e3)
- dispatched #1964 for qa-fix-2026-05-24 (8af34948a)
- dispatched #1958 for qa-exerciseworksheet-2026-05-24 (29bc551a2)
- mark qa-exerciseworksheet-2026-05-23 done (f949b94a4)
- activate qa-p2-2026-05-24 (67105f17e)
- dispatched #1963 for qa-fix-2026-05-24 (c28a112a5)
- dispatched #1957 for qa-exerciseworksheet-2026-05-24 (d6f7058b1)
- dispatched #1953 for qa-exerciseworksheet-2026-05-23 (09c3f18c2)
- activate qa-fix-2026-05-24 (81f22315f)
- dispatched #1956 for qa-exerciseworksheet-2026-05-24 (4c6a6964d)
- dispatched #1952 for qa-exerciseworksheet-2026-05-23 (c02edbaec)
- activate qa-exerciseworksheet-2026-05-24 (c9d8e5e1c)
- dispatched #1951 for qa-exerciseworksheet-2026-05-23 (c9b5e5121)
- strip stalled QA markers (no report, issue stale) (8f0872f61)
- dispatched #1950 for qa-exerciseworksheet-2026-05-23 (ba7fe1247)
- activate qa-exerciseworksheet-2026-05-23 (680883b58)
- start QA for #1812 (70e64aa24)
- QA concerns for #1757 (bd28938f3)
- mark qa-phase-2026-05-23 done (ccf669b46)
- dispatched #1939 for qa-phase-2026-05-23 (b52a7a3ba)
- start QA for #1757 (4070630f5)
- Record job-gap-scan proposal for bundle-size-diff (3057e114f)
- dispatched #1938 for qa-phase-2026-05-23 (43f8ce2c8)
- strip stuck QA marker for #1757 (9a47a78dd)
- kody changes (f369c017a)
- dispatched #1937 for qa-phase-2026-05-23 (99b7ef0ba)
- file 3 task lesson(s) (91f810de7)
- dispatched #1936 for qa-phase-2026-05-23 (d6cd14b5f)
- dispatched #1935 for qa-phase-2026-05-23 (623628b3c)
- activate qa-phase-2026-05-23 (4c09bac0f)
- start QA for #1757 (73b68c7af)
- mark qa-p2-2026-05-23-2 done (e5844783e)
- add #1757 (ad10e9f02)
- strip stalled QA marker for #1682 (931d40104)
- dispatched #1897 for qa-p2-2026-05-23-2 (1e67887fe)
- mark qa-fix-tests-2026-05-23 done (e3dabee46)
- mark qa-smoke-2026-05-23-2 done (5008e61b9)
- dispatched #1925 for qa-fix-tests-2026-05-23 (0b4bf4bd1)
- set engine model (b4aa4006e)
- update chat models (8666757e3)
- set engine model (bf8992c80)
- update chat models (dad88956d)
- update chat models (a3120b562)
- update design-review (0466302e7)
- dispatched #1908 for qa-smoke-2026-05-23-2 (285a7e1f5)
- dispatched #1924 for qa-fix-tests-2026-05-23 (1f12f2c7b)
- activate qa-fix-tests-2026-05-23 (36eb69f9b)
- start QA for #1682 (0a6ee38d8)
- dispatched #1907 for qa-smoke-2026-05-23-2 (6a4e5f89b)
- mark qa-smoke-2026-05-23 done (52cdba381)
- dispatched #1906 for qa-smoke-2026-05-23-2 (ea720dec1)
- dispatched #1896 for qa-p2-2026-05-23-2 (8be866f14)
- strip stalled QA marker for #1604 (11a4a60af)
- dispatched #1905 for qa-smoke-2026-05-23-2 (0ce78206d)
- Ran duty: task-memory-extractor (893c4dbff)
- Ran duty: PR health (cac668f46)
- Ran duty: Duty Review (809ba9ac0)
- Ran duty: Approval Gate (aceefff17)
- dispatched #1870 for qa-smoke-2026-05-23 (8f05e4ffe)
- dispatched #1895 for qa-p2-2026-05-23-2 (6ac927b6b)
- Ran duty: System Audit (ff320f336)
- Ran duty: Security Audit (006af201f)
- Ran duty: QA Sweep (b7aaa22ab)
- Ran duty: QA Changelog Verification (9775e66a8)
- Ran duty: PR health (9f3509c9e)
- mark qa-vercel-2026-05-23 done (da8acc85a)
- dispatched #1869 for qa-smoke-2026-05-23 (b893050bf)
- dispatched #1904 for qa-smoke-2026-05-23-2 (68d8cddeb)
- mark qa-p2-2026-05-23 done (0b86269cf)
- dispatched #1894 for qa-p2-2026-05-23-2 (23e3dc111)
- Ran duty: task-memory-extractor (4a7f6d2c5)
- Ran duty: System Audit (1e96b9777)
- Ran duty: Security Audit (cc0c97ad2)
- Ran duty: QA Changelog Verification (e1de66088)
- Ran duty: PR health (7f0ae9150)
- dispatched #1888 for qa-vercel-2026-05-23 (d90da33bb)
- dispatched #1868 for qa-smoke-2026-05-23 (b3a52d337)
- dispatched #1903 for qa-smoke-2026-05-23-2 (184fff492)
- dispatched #1879 for qa-p2-2026-05-23 (a38c1a9d7)
- activate qa-smoke-2026-05-23-2 (e731c6cb0)
- Ran duty: System Audit (0593d75d7)
- Ran duty: Security Audit (16554d0f7)
- Ran duty: QA Sweep (8b4bbdcfd)
- Ran duty: QA Changelog Verification (95eeb12bd)
- Ran duty: PR health (90004063f)
- dispatched #1887 for qa-vercel-2026-05-23 (d342c6d42)
- dispatched #1878 for qa-p2-2026-05-23 (ac3b0f496)
- dispatched #1893 for qa-p2-2026-05-23-2 (ccf8a448f)
- activate qa-p2-2026-05-23-2 (f6f7b0dc9)
- Ran duty: task-memory-extractor (8a646bb48)
- Ran duty: System Audit (6c011107d)
- Ran duty: Security Audit (e7f164e58)
- Ran duty: QA Changelog Verification (7f11b49b1)
- start QA for #1595 (186570fb1)
- Ran duty: PR health (c780d8432)
- dispatched #1886 for qa-vercel-2026-05-23 (439821b07)
- dispatched #1867 for qa-smoke-2026-05-23 (00c4361c0)
- dispatched #1877 for qa-p2-2026-05-23 (64f788131)
- Ran duty: PR health (cb75e1aba)
- activate qa-vercel-2026-05-23 (3f4e7aed2)
- update state for task-memory-extractor (rev 43) (e6dc962d1)
- update state for system-audit (rev 26) (c1bf6479a)
- update state for security-audit (rev 23) (8358dc46c)
- update state for qa-sweep (rev 12) (9387bb7ba)
- update state for pr-health-triage (rev 38) (d1ebb2275)
- dispatched #1866 for qa-smoke-2026-05-23 (5e2fe27da)
- dispatched #1876 for qa-p2-2026-05-23 (f7000ff05)
- tick qa-login-2026-05-22 (idle) (d0a30e83b)
- upsert GITHUB_TOKEN (346c1f663)
- update state for task-memory-extractor (rev 42) (cc89b20fd)
- update state for system-audit (rev 25) (2f481f175)
- update state for security-audit (rev 22) (e48b9cd53)
- update state for qa (rev 18) (4ea271451)
- strip stalled QA marker for #1604 (5d08edef3)
- update state for pr-health-triage (rev 37) (9906246a5)
- dispatched #1865 for qa-smoke-2026-05-23 (a32865399)
- dispatched #1876 for qa-p2-2026-05-23 (a3ef0cb73)
- tick qa-login-2026-05-22 (idle) (0fbf1fbfa)
- update state for task-memory-extractor (rev 41) (abaa1f45c)
- update state for system-audit (rev 24) (4552e2dc8)
- update state for security-audit (rev 21) (f68104602)
- update state for qa-sweep (rev 11) (b2fcf307b)
- update state for qa (rev 17) (16db96c3c)
- update state for pr-health-triage (rev 36) (94e198c7a)
- dispatched #1864 for qa-smoke-2026-05-23 (94ceedd09)
- dispatched #1876 for qa-p2-2026-05-23 (4c0878a91)
- tick qa-login-2026-05-22 (idle) (5da6849f1)
- update state for task-memory-extractor (rev 40) (4ec291cc9)
- update state for security-audit (rev 20) (0649c4908)
- update state for qa-sweep (rev 10) (ff86c295f)
- dispatched #1863 for qa-smoke-2026-05-23 (ca034fecc)
- dispatched #1875 for qa-p2-2026-05-23 (c36f1559a)
- tick qa-login-2026-05-22 (idle) (cb4560eb6)
- activate qa-p2-2026-05-23 (0bf86ea95)
- update state for task-memory-extractor (rev 39) (db8e1f3ac)
- update state for security-audit (rev 19) (0a92bd73c)
- update state for qa (rev 16) (c45565eb8)
- start QA for #1604 (ae6c42b46)
- update state for pr-health-triage (rev 35) (cdcfb88b0)
- mark qa-vercel-2026-05-22 done (72acc7f63)
- dispatched #1862 for qa-smoke-2026-05-23 (fd97a707a)
- mark qa-smoke-2026-05-22-2 done (b13eca00a)
- tick qa-login-2026-05-22 (idle) (e64e1ba74)
- mark qa-exerciseworksheet-2026-05-22 done (e33a8b266)
- activate qa-smoke-2026-05-23 (54be36524)
- update state for task-memory-extractor (rev 38) (cec22ba22)
- update state for security-audit (rev 18) (f6088ef98)
- update state for qa-sweep (rev 9) (71b93b1b7)
- update state for qa (rev 15) (71451b3d4)
- strip stalled QA marker for #1812 (a006b9b98)
- update state for pr-health-triage (rev 34) (7af318108)
- dispatched #1842 for qa-vercel-2026-05-22 (6fe55f015)
- dispatched #1833 for qa-smoke-2026-05-22-2 (ccefb93e8)
- mark qa-pin-2026-05-22 done (fdc7c2582)
- tick qa-login-2026-05-22 (idle) (852c9d1ff)
- dispatched #1849 for qa-exerciseworksheet-2026-05-22 (56ff2ced1)
- update state for task-memory-extractor (rev 37) (90fe585b8)
- update state for security-audit (rev 17) (4bbba4721)
- update state for qa (rev 14) (0d5f985bb)
- dispatched #1841 for qa-vercel-2026-05-22 (757cb4a64)
- dispatched #1832 for qa-smoke-2026-05-22-2 (ada9f68f3)
- dispatched #1823 for qa-pin-2026-05-22 (f1ee2a285)
- tick qa-login-2026-05-22 (idle) (3d7e75c29)
- dispatched #1848 for qa-exerciseworksheet-2026-05-22 (f75bd64d4)
- update state for task-memory-extractor (rev 36) (1a62763e3)
- update state for security-audit (rev 16) (9b3d3f77e)
- update state for qa-sweep (rev 8) (5d0416e80)
- update state for qa (rev 13) (4c2624ad0)
- dispatched #1840 for qa-vercel-2026-05-22 (56783f88f)
- dispatched #1831 for qa-smoke-2026-05-22-2 (c637715fd)
- dispatched #1822 for qa-pin-2026-05-22 (6af79c428)
- tick qa-login-2026-05-22 (idle) (6545eaadc)
- dispatched #1847 for qa-exerciseworksheet-2026-05-22 (93be2d54e)
- update state for security-audit (rev 15) (43e599143)
- update state for pr-health-triage (rev 33) (312acc73f)
- dispatched #1839 for qa-vercel-2026-05-22 (f03870b2f)
- dispatched #1831 for qa-smoke-2026-05-22-2 (0f2f9511f)
- dispatched #1822 for qa-pin-2026-05-22 (7fc729a8b)
- tick qa-login-2026-05-22 (idle) (1b88a3638)
- dispatched #1846 for qa-exerciseworksheet-2026-05-22 (889f7333f)
- update state for task-memory-extractor (rev 35) (d2495b7ac)
- update state for security-audit (rev 14) (c02413e63)
- update state for qa (rev 12) (f8d8f1e47)
- update state for pr-health-triage (rev 32) (faacec4fe)
- dispatched #1839 for qa-vercel-2026-05-22 (168191249)
- dispatched #1830 for qa-smoke-2026-05-22-2 (4b3b89d50)
- dispatched #1822 for qa-pin-2026-05-22 (d0a7370fa)
- tick qa-login-2026-05-22 (idle) (cbc48ee5c)
- dispatched #1846 for qa-exerciseworksheet-2026-05-22 (110c589bf)
- activate qa-exerciseworksheet-2026-05-22 (c2a517fa0)
- update state for system-audit (rev 23) (14fe0d4c0)
- update state for security-audit (rev 13) (4d2115324)
- update state for qa-sweep (rev 7) (c43930d35)
- update state for qa (rev 11) (0f0dbc823)
- start QA for #1812 (7c205c7ba)
- dispatched #1838 for qa-vercel-2026-05-22 (640ce0253)
- dispatched #1829 for qa-smoke-2026-05-22-2 (337321bec)
- dispatched #1822 for qa-pin-2026-05-22 (3e588257b)
- tick qa-login-2026-05-22 (idle) (3949de490)
- activate qa-vercel-2026-05-22 (e382be857)
- update state for task-memory-extractor (rev 34) (ed29fe4c6)
- update state for security-audit (rev 12) (8694456ff)
- start QA for #1604 (0d5682170)
- update state for pr-health-triage (rev 31) (9797cd28c)
- dispatched #1829 for qa-smoke-2026-05-22-2 (44cabddaf)
- dispatched #1822 for qa-pin-2026-05-22 (ee2175490)
- tick qa-login-2026-05-22 (idle) (bec05ecc6)
- update state for security-audit (rev 11) (bd324c375)
- strip stalled QA marker from #1609 (f5956571d)
- strip stalled QA marker from #1609 (ab312c3f7)
- update state for pr-health-triage (rev 30) (e6e47f8d6)
- dispatched #1828 for qa-smoke-2026-05-22-2 (69225225f)
- dispatched #1821 for qa-pin-2026-05-22 (f21a9f2a5)
- tick qa-login-2026-05-22 (idle) (778ba2e6c)
- activate qa-smoke-2026-05-22-2 (8e9ddf9d3)
- update state for task-memory-extractor (rev 33) (1e15b2832)
- update state for system-audit (rev 22) (d4dcc5b25)
- update state for security-audit (rev 10) (4b479f43b)
- update state for qa-sweep (rev 6) (2bf0e03fb)
- update state for pr-health-triage (rev 29) (9c96dd385)
- dispatched #1820 for qa-pin-2026-05-22 (bf76fa45e)
- tick qa-login-2026-05-22 (idle) (22273a6b6)
- update state for security-audit (rev 9) (2e2a6a6e2)
- update state for qa (rev 10) (acd9a92a9)
- update state for pr-health-triage (rev 28) (2588298c9)
- dispatched #1819 for qa-pin-2026-05-22 (661912f19)
- mark qa-mobile-2026-05-22-2 done (c68ba43a7)
- tick qa-login-2026-05-22 (idle) (b4803d021)
- update state for task-memory-extractor (rev 32) (a17c1c6de)
- update state for security-audit (rev 8) (53924456a)
- update state for qa-sweep (rev 5) (d0484288a)
- update state for qa (rev 9) (c5ca65326)
- update state for pr-health-triage (rev 27) (2aea9e78d)
- dispatched #1819 for qa-pin-2026-05-22 (35624819a)
- dispatched #1800 for qa-mobile-2026-05-22-2 (ebc044e9d)
- tick qa-login-2026-05-22 (idle) (850c002b2)
- update state for security-audit (rev 7) (6da3fb1f6)
- update state for qa (rev 8) (2b9425a62)
- dispatched #1818 for qa-pin-2026-05-22 (c82e0e7d3)
- dispatched #1800 for qa-mobile-2026-05-22-2 (05df70083)
- tick qa-login-2026-05-22 (idle) (6d02268ee)
- add #1815 (018153d57)
- activate qa-pin-2026-05-22 (7b2c614e4)
- update state for task-memory-extractor (rev 31) (41ce4986d)
- update state for system-audit (rev 21) (17df20fb1)
- update state for security-audit (rev 6) (e1726e84c)
- update state for qa-sweep (rev 4) (83df800cb)
- update state for qa (rev 7) (cee91d718)
- start QA for #1609 (f6eda6361)
- dispatched #1800 for qa-mobile-2026-05-22-2 (d7d7c4430)
- tick qa-login-2026-05-22 (idle) (c9945719a)
- add #1790 (832b9b0ef)
- update state for task-memory-extractor (rev 30) (146d31ab9)
- update state for security-audit (rev 5) (74982b195)
- update state for qa (rev 6) (b165e96e2)
- strip stalled QA marker for #1771 (251c60be3)
- dispatched #1799 for qa-mobile-2026-05-22-2 (1fa956aef)
- tick qa-login-2026-05-22 (idle) (333609cd3)
- update state for task-memory-extractor (rev 29) (d956e0584)
- update state for system-audit (rev 20) (3a9bfea4b)
- update state for security-audit (rev 4) (0674baece)
- update state for qa-sweep (rev 3) (e6eb540db)
- update state for qa (rev 5) (c72029751)
- update state for pr-health-triage (rev 26) (48667b0c7)
- mark qa-smoke-2026-05-22 done (1292fd9dc)
- dispatched #1798 for qa-mobile-2026-05-22-2 (4361b1978)
- tick qa-login-2026-05-22 (idle) (d97067d3c)
- mark qa-admin-2026-05-22 done (e741de2e6)
- update state for task-memory-extractor (rev 28) (3500a57d1)
- update state for security-audit (rev 3) (513d41376)
- update state for qa (rev 4) (d2ad96c38)
- update state for pr-health-triage (rev 25) (81362f3ea)
- dispatched #1793 for qa-smoke-2026-05-22 (38e993813)
- dispatched #1797 for qa-mobile-2026-05-22-2 (41e5d7636)
- tick qa-login-2026-05-22 (idle) (ce8200e1b)
- dispatched #1780 for qa-admin-2026-05-22 (161c12576)
- update state for task-memory-extractor (rev 27) (56ddac9ef)
- update state for security-audit (rev 2) (d9934f9e0)
- update state for qa-sweep (rev 2) (cfa325bf8)
- update state for qa (rev 3) (3234ec926)
- dispatched #1792 for qa-smoke-2026-05-22 (0ebaa578f)
- dispatched #1797 for qa-mobile-2026-05-22-2 (20152eeb6)
- tick qa-login-2026-05-22 (idle) (ada47fa62)
- dispatched #1779 for qa-admin-2026-05-22 (35d572a46)
- mark qa-admin-2026-05-22-2 done (fbedb4664)
- remove audit-smoke-test (efc5f54e1)
- update state for qa (rev 2) (03d68e2ca)
- activate qa-login-2026-05-22 (6c90bd6ac)
- update state for pr-health-triage (rev 24) (0f7f3b79d)
- update qa-scenarios (04de9a9c8)
- activate qa-mobile-2026-05-22-2 (815ae2615)
- update job-gap-scan (6d5d9acc6)
- update cleanup-branches (5c5d83beb)
- Use audience list for qa-scenarios profile section (bcbfb837e)
- update state for task-memory-extractor (rev 26) (abfcf6779)
- update state for security-audit (rev 1) (0968982c4)
- update state for qa (rev 1) (8f117beab)
- start QA for #1771 (814d027e8)
- dispatched #1791 for qa-smoke-2026-05-22 (a923f0600)
- mark qa-mobile-2026-05-22 done (f1377b713)
- dispatched #1778 for qa-admin-2026-05-22 (c348c40d9)
- dispatched #1783 for qa-admin-2026-05-22-2 (29d08f0ca)
- Scope qa-scenarios profile section to qa only (d865144f2)
- update security-audit (304dc621f)
- update publish-release (d1e68dcba)
- update cleanup-branches (eaa0d5855)
- activate qa-smoke-2026-05-22 (96d49b218)
- update state for task-memory-extractor (rev 25) (bc6d5ae9a)
- update state for qa-sweep (rev 1) (1fd2ac92a)
- strip stalled QA markers from #1772 (a80264346)
- dispatched #1774 for qa-mobile-2026-05-22 (c2ce2baca)
- dispatched #1777 for qa-admin-2026-05-22 (7060cc54c)
- dispatched #1782 for qa-admin-2026-05-22-2 (d458e9a72)
- update qa-sweep (af8e09065)
- update qa (61bb11084)
- activate qa-admin-2026-05-22-2 (bc477ea93)
- activate qa-admin-2026-05-22 (af4986a8d)
- add #1771 (5dca920f5)
- update state for task-memory-extractor (rev 24) (b87b9c1d7)
- add #1768 (4696ce968)
- dispatched #1773 for qa-mobile-2026-05-22 (b60a5a146)
- upsert LOGIN_PASSWORD (509ac1435)
- upsert LOGIN_USER (e238335f9)
- upsert QA_URL (0247758e5)
- activate qa-mobile-2026-05-22 (ca39611fa)
- upsert LOGIN_USER (8081f50ae)
- update state for task-memory-extractor (rev 23) (5ab1de0d5)
- update state for pr-health-triage (rev 23) (79cd0b7d4)
- start QA for #1766 (22342131e)
- update qa-sweep (014897733)
- update qa (1c2f26236)
- update qa-sweep (1d0f15e6b)
- update qa (de21d4d15)
- update state for task-memory-extractor (rev 22) (7cd0facee)
- update state for pr-health-triage (rev 22) (47e816415)
- remove legacy .kody/workers/cto.md (4533d0a5f)
- move .kody/workers/cto.md → .kody/staff/cto.md (90dc3d0be)
- remove legacy .kody/workers/coo.md (b6721570d)
- move .kody/workers/coo.md → .kody/staff/coo.md (c866154f9)
- remove legacy .kody/workers/ceo.md (5d453811f)
- move .kody/workers/ceo.md → .kody/staff/ceo.md (d9e9ae766)
- remove legacy .kody/jobs/type-debt.md (7f5f007a7)
- move .kody/jobs/type-debt.md → .kody/duties/type-debt.md (e7a859634)
- remove legacy .kody/jobs/task-memory-extractor.state.json (99bf1f0b2)
- move .kody/jobs/task-memory-extractor.state.json → .kody/duties/task-memory-extractor.state.json (68eeaa05a)
- remove legacy .kody/jobs/task-memory-extractor.md (db514cec0)
- move .kody/jobs/task-memory-extractor.md → .kody/duties/task-memory-extractor.md (35f346e5b)
- remove legacy .kody/jobs/system-audit.state.json (dc787c458)
- move .kody/jobs/system-audit.state.json → .kody/duties/system-audit.state.json (6ef75f924)
- remove legacy .kody/jobs/system-audit.md (fd0c8e521)
- move .kody/jobs/system-audit.md → .kody/duties/system-audit.md (e1ae7548a)
- remove legacy .kody/jobs/security-audit.md (a413ebdd9)
- move .kody/jobs/security-audit.md → .kody/duties/security-audit.md (c65a33442)
- remove legacy .kody/jobs/redispatch.state.json (f31a16b8e)
- move .kody/jobs/redispatch.state.json → .kody/duties/redispatch.state.json (6262a19d5)
- remove legacy .kody/jobs/redispatch.md (1861bd55f)
- move .kody/jobs/redispatch.md → .kody/duties/redispatch.md (dc731a68e)
- remove legacy .kody/jobs/publish-release.md (416f38bde)
- move .kody/jobs/publish-release.md → .kody/duties/publish-release.md (d69083fd0)
- remove legacy .kody/jobs/pr-health-triage.state.json (f9809ff26)
- move .kody/jobs/pr-health-triage.state.json → .kody/duties/pr-health-triage.state.json (2ce358fa6)
- remove legacy .kody/jobs/pr-health-triage.md (cbe6f6ab1)
- move .kody/jobs/pr-health-triage.md → .kody/duties/pr-health-triage.md (4fdee2baf)
- remove legacy .kody/jobs/job-gap-scan.state.json (bb8d47aa5)
- move .kody/jobs/job-gap-scan.state.json → .kody/duties/job-gap-scan.state.json (e3fb4ae0c)
- remove legacy .kody/jobs/job-gap-scan.md (32c3fe57f)
- move .kody/jobs/job-gap-scan.md → .kody/duties/job-gap-scan.md (e99afd0c1)
- remove legacy .kody/jobs/health-check.md (355e985e8)
- move .kody/jobs/health-check.md → .kody/duties/health-check.md (8047ecf16)
- remove legacy .kody/jobs/flaky-test-quarantine.md (a2cf90c2a)
- move .kody/jobs/flaky-test-quarantine.md → .kody/duties/flaky-test-quarantine.md (9e6828bc8)
- remove legacy .kody/jobs/doc-drift.md (623439599)
- move .kody/jobs/doc-drift.md → .kody/duties/doc-drift.md (ffd91f9bf)
- remove legacy .kody/jobs/dependency-bump.md (223c49a3d)
- move .kody/jobs/dependency-bump.md → .kody/duties/dependency-bump.md (25e8e2d46)
- remove legacy .kody/jobs/dead-code-sweep.md (0e6aff9dd)
- move .kody/jobs/dead-code-sweep.md → .kody/duties/dead-code-sweep.md (ab6ad7516)
- remove legacy .kody/jobs/coverage-floor.md (718ef680d)
- move .kody/jobs/coverage-floor.md → .kody/duties/coverage-floor.md (b8ec5d3bf)
- remove legacy .kody/jobs/cleanup-branches.md (9a94b1f91)
- move .kody/jobs/cleanup-branches.md → .kody/duties/cleanup-branches.md (2f6f34086)
- remove legacy .kody/jobs/auto-sync.state.json (8f4aa5b3d)
- move .kody/jobs/auto-sync.state.json → .kody/duties/auto-sync.state.json (e2742d797)
- remove legacy .kody/jobs/auto-resolve.state.json (5c495cd21)
- move .kody/jobs/auto-resolve.state.json → .kody/duties/auto-resolve.state.json (effbe3377)
- remove legacy .kody/jobs/auto-fix-ci.state.json (86c55eae7)
- move .kody/jobs/auto-fix-ci.state.json → .kody/duties/auto-fix-ci.state.json (5a3007249)
- remove legacy .kody/jobs/architecture-audit.md (4e84613dd)
- move .kody/jobs/architecture-audit.md → .kody/duties/architecture-audit.md (b1937ab67)
- update state for task-memory-extractor (rev 21) (084e93a86)
- update state for pr-health-triage (rev 21) (ade905ddc)
- remove memorize (137969fab)
- update pr-health-triage (d717e7687)
- remove auto-sync (473f326f3)
- remove auto-resolve (67728666b)
- remove auto-fix-ci (cac941121)
- add #1766 (c581ef84f)
- update state for task-memory-extractor (rev 20) (3b7eb8cca)
- update state for system-audit (rev 19) (2c5dbb489)
- update state for pr-health-triage (rev 20) (3b3b135ec)
- update state for task-memory-extractor (rev 19) (b28e221a8)
- update state for system-audit (rev 18) (785d5e945)
- update state for pr-health-triage (rev 19) (ef5a13fee)
- update state for task-memory-extractor (rev 18) (9ad766b43)
- update state for system-audit (rev 17) (ca2ea3761)
- update state for pr-health-triage (rev 18) (b039d5db0)
- update state for task-memory-extractor (rev 17) (2c0c21862)
- update state for system-audit (rev 16) (35c4c98f4)
- update state for pr-health-triage (rev 17) (5f697adbf)
- update state for pr-health-triage (rev 16) (a3ecd83da)
- update state for task-memory-extractor (rev 16) (47b0617e5)
- update state for system-audit (rev 15) (16eb7f161)
- update state for pr-health-triage (rev 15) (ead492b76)
- update state for pr-health-triage (rev 14) (6161512f3)
- update state for task-memory-extractor (rev 15) (5883679af)
- update state for system-audit (rev 14) (291fccc5a)
- update state for pr-health-triage (rev 13) (828840d0e)
- update state for task-memory-extractor (rev 14) (4c4f1cb55)
- update state for system-audit (rev 13) (ea2455a32)
- update state for pr-health-triage (rev 12) (b84516ea8)
- update state for task-memory-extractor (rev 13) (43ab27a26)
- update state for system-audit (rev 12) (c899a9d2a)
- update state for pr-health-triage (rev 11) (4bff43fbc)
- update state for task-memory-extractor (rev 12) (463b527c1)
- update state for pr-health-triage (rev 10) (6d4e601fd)
- update state for pr-health-triage (rev 9) (458000432)
- mark brand-bundle-refactor done (f1c4964d2)
- update state for task-memory-extractor (rev 11) (3e7924d26)
- update state for system-audit (rev 11) (2fa0586ac)
- update state for pr-health-triage (rev 8) (4b814bf83)
- dispatched #1581 for brand-bundle-refactor (69b107305)
- update state for task-memory-extractor (rev 10) (68a5d3f0c)
- update state for system-audit (rev 10) (c51ea945e)
- update state for pr-health-triage (rev 7) (c2c140ba1)
- dispatched #1581 for brand-bundle-refactor (51b3e6920)
- update state for task-memory-extractor (rev 9) (7934c618e)
- update state for system-audit (rev 9) (aaffe411e)
- update state for pr-health-triage (rev 6) (bfa1422dc)
- dispatched #1580 for brand-bundle-refactor (8163c1f3b)
- update state for task-memory-extractor (rev 8) (841099a09)
- update state for system-audit (rev 8) (d78a20729)
- dispatched #1579 for brand-bundle-refactor (ecef61ee1)
- update state for task-memory-extractor (rev 7) (6d01250e6)
- update state for system-audit (rev 7) (8e0cc0fcd)
- dispatched #1578 for brand-bundle-refactor (e7b312fce)
- update state for task-memory-extractor (rev 6) (fbe89478a)
- update state for system-audit (rev 6) (ea10c8f70)
- update state for pr-health-triage (rev 5) (1c284e635)
- dispatched #1577 for brand-bundle-refactor (b428d9f1c)
- fix(llm): force hint/solution/fullSolution slots on question blocks in pass-1 schema (e607e4d1c)
- update state for pr-health-triage (rev 4) (c00b3df19)
- dispatched #1576 for brand-bundle-refactor (e4ee7394f)
- update state for task-memory-extractor (rev 5) (50f9ed5e4)
- update state for system-audit (rev 5) (c29f2d68a)
- dispatched #1575 for brand-bundle-refactor (63f8df7e4)
- enable Kody management for brand-bundle-refactor (2ca847493)
- update state for task-memory-extractor (rev 4) (a31c0dfaf)
- update state for system-audit (rev 4) (d01a8287b)
- update state for pr-health-triage (rev 3) (5f198b6b9)
- update state for task-memory-extractor (rev 3) (8cd45ea56)
- update state for system-audit (rev 3) (f474165a1)
- update state for pr-health-triage (rev 2) (b24936a89)
- add #1731 (41060bd52)
- update state for task-memory-extractor (rev 2) (cd862b3c3)
- update state for system-audit (rev 2) (31a4b01cf)
- update state for pr-health-triage (rev 1) (a8aeb9c44)
- update state for task-memory-extractor (rev 1) (b8aaa16e7)
- update state for system-audit (rev 1) (b24ddbdf7)
- update chat models (9517f924b)
- Reformat doc-chunks after memory protocol simplification (aaea27a49)
- Record job-gap-scan proposal and fix auto-commit message (2825b382b)
- file 1 sticky note(s) (455986ac8)
- bootstrap per-task memory artifacts for session 989489AA (9d5b45e5f)
- Reformat doc-chunks index after memory protocol update (4c5cd73e2)
- file 1 sticky note(s) (a60f74a25)
- add #1716 (8c262b703)
- fix(checkout-tenant-isolation): fix test setup and auth (c29e9db6d)
- Add first chat-driven LLM memory sticky note (9d4f1f625)
- file 7 sticky note(s) (4874136e4)
- drop approve verdict sticky for #1591 (868131a31)
- drop approve verdict sticky for #1623 (7a228daff)
- drop approve verdict sticky for #1640 (47819bbb1)
- drop approve verdict sticky for #1660 (47b1bf73c)
- drop approve verdict sticky for #1684 (a2bd2baaf)
- drop approve verdict sticky for #1573 (4eb1e7481)
- file 31 sticky note(s) (751417825)
- file 10 sticky note(s) (70f42f2a3)
- Drop synthetic smoke-test memories (83ba7aebf)
- file 1 sticky note(s) (8e33e6af2)
- add #1735 (745350da0)
- add Screenshot-2026-05-20-at-15.43.12.png (c24b431f6)
- fix(lesson-duplication): per-block solution derivation in pass-2 (9b051d410)
- Run job-gap-scan daily not weekly (4fb2b2537)
- add #1732 (75d83dee2)
- remove kody worker (collides with @kody engine prefix) (c7d9cab8d)
- Reformat indexes after memory protocol section appended (32832a02b)
- `fix(stripe): handle partial refunds in charge.refunded webhook without flipping status (7d42e8885)
- add #1728 (0184407f9)
- update state (2aac07a01)
- refresh report (a52f31ea9)
- kody changes (c748fc97b)
- refresh report (1b98da4c1)
- fix(paypal-webhook): move entitlement grant from CHECKOUT.ORDER.APPROVED to PAYMENT.CAPTURE.COMPLETED (5d821783e)
- reorder newest-first, Unreleased on top (669912a66)
- add #1722 (ad00b2837)
- add #1724 (93a5aa842)
- add #1719 (7e80b638d)
- kody changes (6ba40147b)
- add image.jpg (f21c9ee22)
- add #1714 (43d36e398)
- kody changes (027a54778)
- add #1713 (54ffaad9f)
- feat(transactions): record refundedAmount, refundedBy, refundedAt on refund (6cf1f31ad)
- add #1709 (1327df93e)
- kody changes (1c770ed22)
- add Screenshot-2026-05-19-at-14.44.07.png (2fe509f16)
- add #1705 (adb31ab9c)
- add #1704 (69edef94a)
- add #1703 (0cbb6ff8a)
- add #1702 (7bc4a9af2)
- add #1701 (1542c88a6)
- add #1693 (055e4361f)
- fix(webhooks): return 400/500 on signature verification failure instead of 200 (0ea2573e8)
- add #1700 (275e0f9d4)
- add #1674 (84d66213a)
- add #1653 (1389c38a8)
- add #1651 (07784a84a)
- add #1649 (cdb660571)
- mark 7th-grade-preparatory-course done (01dc54b54)
- dispatched #1678 for 7th-grade-preparatory-course (9157a3b95)
- dispatched #1678 for 7th-grade-preparatory-course (c77468df3)
- dispatched #1678 for 7th-grade-preparatory-course (904b5965d)
- enable Kody management for 7th-grade-preparatory-course (6ecb1b224)
- dispatched #1678 for 7th-grade-preparatory-course (a6e3ab2db)
- add #1683 (8f7931b05)
- add #1686 (8a2ac3a20)
- dispatched #1678 for 7th-grade-preparatory-course (70a7f9c27)
- dispatched #1678 for 7th-grade-preparatory-course (e41de1a48)
- dispatched #1518 for 7th-grade-preparatory-course (b3ab9b235)
- resume 7th-grade-preparatory-course (047f194ba)
- add #1673 (03f29d5c5)
- add #1680 (dd84526df)
- add #1682 (2486caa46)
- Remove temporary jobs runner diagnostics (6eb029e87)
- fix(exercises): revert processExercise signature and remove #1552 telemetry per review feedback (796430790)
- Add temporary adapter diagnostics to jobs runner (e231e403f)
- set default chat entry (5c6d62b0a)
- upsert VERCEL_TOKEN (3a4d7883d)
- mark paymant done (3b287b3c0)
- add #1676 (c9bd4455a)
- dispatched #1647 for paymant (f413a8944)
- dispatched #1646 for paymant (76e23f5e4)
- dispatched #1646 for paymant (bb7b4fd2f)
- feat(admin): add TransactionPaymentDetail view for transaction edit sidebar (16b4a5d00)
- kody changes (bc3e09588)
- dispatched #1645 for paymant (ae968cfc4)
- dispatched #1645 for paymant (44cb88349)
- dispatched #1645 for paymant (31ee59b05)
- start runner for paymant (d27d9deb8)
- pause runner for paymant (740f5702f)
- start runner for paymant (f226c79ac)
- pause runner for paymant (8df136116)
- enable Brain (Fly) in chat (81c1f8888)
- add #1670 (8766d1a61)
- set default chat entry (95949dc34)
- feat(cron): auto-fail stuck duplication records after 5 attempts (closes #1664) (6098c3e5a)
- add #1666 (cb5281e3c)
- add #1667 (ce3ab4056)
- refresh report (e45b1711a)
- update type-debt (d37c38636)
- update security-audit (8c59702e6)
- update redispatch (50acc3234)
- update memorize (0f3eb3b30)
- update health-check (cbdf05666)
- update flaky-test-quarantine (90f784bfc)
- update doc-drift (426f0f18b)
- update dependency-bump (ff9075c75)
- update dead-code-sweep (4edb9068c)
- update coverage-floor (1ec35f085)
- update auto-sync (0d699f2cb)
- update auto-resolve (cd2b621ff)
- feat(admin): redesign lesson duplication review page with status banner, tabs, and auto-refresh (df2791cba)
- refresh report (c43f27e5c)
- add #1561 (3ce0bd59b)
- feat(lesson-duplication): add selectSectionsForVariation prioritizing question blocks (385f6b0d7)
- refresh report (80a00bbe6)
- refresh report (d0390a5cb)
- update chat models (4d6577455)
- set default chat entry (dbf88e9ee)
- start runner for paymant (cc8751fd8)
- pause runner for paymant (8db6b0ada)
- refresh report (5409e9671)
- refresh report (7dfb09f9d)
- add Screenshot-2026-05-16-at-23.17.48.png (ee4c49a22)
- add Screenshot-2026-05-16-at-23.17.48.png (12811c2a4)
- set default chat entry (1bfd23646)
- refresh report (40430e88e)
- set default chat entry (9d61408c5)
- update cto (55d32508f)
- refresh report (0b9148b3c)
- refresh report (0db14d297)
- refresh report (d77d2ad29)
- refresh report (5e010dd36)
- refresh report (c67710e07)
- refresh report (f0b7352a1)
- refresh report (5936e55cc)
- refresh report (d0c7745e5)
- refresh report (be3642eec)
- refresh report (926042744)
- refresh report (cde5797bb)
- refresh report (ab6fe7389)
- refresh report (6b5ec9699)
- refresh report (9567be870)
- refresh report (239b0eb69)
- refresh report (9f66530af)
- set default chat entry (450a013e0)
- set default chat entry (2146020c9)
- set default chat entry (26b4c6ddf)
- set default chat entry (3fe7b0687)
- set default chat entry (b52c9218d)
- update auto-fix-ci (73062437c)
- update chat models (5c40aedfe)
- feat(admin): add revenue and transaction widgets to admin dashboard UI (c062afb69)
- refresh report (a6ac7b9b8)
- dispatched #1644 for paymant (8c3d9477c)
- fix(coupons): add afterChange hook to increment usesCount and add missing test coverage (fd24b8fe3)
- refresh report (c64b547e9)
- dispatched #1643 for paymant (8cfe65942)
- kody changes (7897c79d0)
- refresh report (7b9f636ef)
- dispatched #1642 for paymant (50342f592)
- refresh report (83a9b0876)
- dispatched #1642 for paymant (17af3672e)
- fix(transactions): handle NotFound error from payload.findByID in refund route (8dd37674f)
- refresh report (3960cd478)
- dispatched #1642 for paymant (4164dd741)
- fix(ci): add required transactionId to courseEntitlements in existing tests (0b8da0791)
- refresh report (48ae36414)
- dispatched #1642 for paymant (536d19344)
- feat(admin): add revenueMetrics to admin dashboard API (d3b8995a9)
- refresh report (9de6f820d)
- dispatched #1641 for paymant (33c91deb7)
- refresh report (b0948c985)
- dispatched #1641 for paymant (5878cb22a)
- start runner for paymant (5984bc9d9)
- refresh report (8ec25ec5b)
- refresh report (10d456b15)
- refresh report (03875657d)
- refresh report (92d8d8b36)
- fix(ci): remove required constraint from read-only transactionId fields; catch NotFound in refund route (53c3e5e5c)
- refresh report (e4989aa9e)
- refresh report (ee9046a94)
- refresh report (17b8a9ca5)
- mark paymant done (c3bfc70c4)
- refresh report (462dc8046)
- add #1639 (44073e2c2)
- refresh report (9f19dbc4f)
- dispatched #1619 for paymant (f5d429917)
- refresh report (0f93b1f37)
- dispatched #1618 for paymant (cd5df1e59)
- Add kody script to package.json (53fe6602a)
- refresh report (8d824d664)
- dispatched #1618 for paymant (211c4569d)
- refresh report (9b510623b)
- dispatched #1617 for paymant (3d1c7f020)
- refresh report (accbdb61f)
- dispatched #1617 for paymant (71ddbb79e)
- refresh report (9faf07ed3)
- add #1624 (3fea0c189)
- refresh report (ad10b85ae)
- dispatched #1616 for paymant (82d5bf7bc)
- refresh report (dabcd85c0)
- add #1625 (39d942fd0)
- dispatched #1615 for paymant (0d057d153)
- refresh report (52d69d4d5)
- dispatched #1614 for paymant (5c47bfdad)
- update chat models (06a744dc0)
- add #1602 (da02c4498)
- refresh report (3189cc7fd)
- dispatched #1613 for paymant (ffaae8d79)
- start runner for paymant (adfcbe7af)
- refresh report (45b66ae31)
- update chat models (fb88afd46)
- refresh report (9c3d3b599)
- update chat models (78a7fc88f)
- refresh report (d42890d90)
- refresh report (145729687)
- refresh report (99746c2ab)
- refresh report (b330420fc)
- refresh report (579915d5b)
- refresh report (90aefda99)
- refresh report (56c23cd3c)
- refresh report (255a0ae38)
- refresh report (3b80fb00f)
- refresh report (46c8ed4b7)
- refresh report (70b54bce1)
- refresh report (2d4f0657a)
- refresh report (26a4b89bd)
- refresh report (d6864f6e5)
- refresh report (a3fc5316a)
- refresh report (80d2c5d66)
- refresh report (7bfca2d09)
- refresh report (55deb2e4d)
- refresh report (0011bde78)
- fix(ci): remove conflicting `version: 10` from pnpm/action-setup in ci.yml (b7d278350)
- refresh report (609d0f782)
- refresh report (48225c608)
- add #1609 (7f4680dca)
- Pin pnpm to 10.33.0 via packageManager field (#1609) (8ed05fe42)
- fix(ci): use call-count instead of ID pattern in orchestrator int-test mock (644e241a0)
- refresh report (f65b9aabb)
- mark qa-smoke-2026-05-12 done (ed2465c37)
- fix(ci): mock variation service in orchestrator integration test (1f7f63f6a)
- refresh report (ae3e6d487)
- add #1604 (a7a3897af)
- refresh report (7a5e22f53)
- dispatched #1595 for qa-smoke-2026-05-12 (9a228edab)
- upsert FLY_API_TOKEN (d7e6a708a)
- upsert FLY_API_TOKEN (26a1b0d66)
- upsert MINIMAX_API_KEY (2d96c4d58)
- upsert GEMINI_API_KEY (086ea8a8a)
- reset after key rotation (552f797c6)
- refresh report (f145f3abd)
- dispatched #1594 for qa-smoke-2026-05-12 (7526884c8)
- refresh report (3a4574b49)
- dispatched #1593 for qa-smoke-2026-05-12 (9f6f38e22)
- refresh report (8fd632928)
- dispatched #1592 for qa-smoke-2026-05-12 (2433e23b9)
- refresh report (06d7ae38d)
- dispatched #1592 for qa-smoke-2026-05-12 (f754285d8)
- upsert GEMINI_API_KEY (76f64a0a5)
- delete GEMINI_API_KEY (8358c2a8a)
- upsert GEMINI_API_KEY (2cc84460a)
- upsert GEMINI_API_KEY (3d15c25d0)
- upsert GEMINI_API_KEY (f1aee0294)
- upsert GEMINI_API_KEY (fb1e20878)
- update chat models (82214cc58)
- refresh report (88d2e7cbd)
- dispatched #1592 for qa-smoke-2026-05-12 (d99f4ecc1)
- refresh report (6b7362d3f)
- dispatched #1592 for qa-smoke-2026-05-12 (f8c7f755d)
- set default preview URL (f93c4ecba)
- refresh report (770ff5447)
- dispatched #1592 for qa-smoke-2026-05-12 (864c02404)
- refresh report (72f8bed52)
- dispatched #1592 for qa-smoke-2026-05-12 (f75860c6e)
- refresh report (1ec9c08e3)
- dispatched #1592 for qa-smoke-2026-05-12 (21b02c56f)
- refresh report (d085d5a6a)
- dispatched #1592 for qa-smoke-2026-05-12 (2ea3206a1)
- refresh report (6772a202e)
- dispatched #1592 for qa-smoke-2026-05-12 (d1234769a)
- refresh report (c9d49ab4f)
- dispatched #1592 for qa-smoke-2026-05-12 (acc27d542)
- activate qa-smoke-2026-05-12 (e501ca404)
- refresh report (312bda1ce)
- refresh report (9b1b95c0e)
- refresh report (16d18281c)
- refresh report (9d966e9a7)
- pause runner for 7th-grade-preparatory-course (37af46691)
- dispatched #1516 for 7th-grade-preparatory-course (2080ba7dc)
- refresh report (6171237dd)
- dispatched #1516 for 7th-grade-preparatory-course (361cec474)
- refresh report (4bf43e1d6)
- dispatched #1516 for 7th-grade-preparatory-course (f22515dcf)
- refresh report (2d8eb137c)
- dispatched #1516 for 7th-grade-preparatory-course (95ccc3317)
- refresh report (fab564afb)
- dispatched #1516 for 7th-grade-preparatory-course (7c548ccbc)
- refresh report (3d41d9fee)
- dispatched #1516 for 7th-grade-preparatory-course (f60ebb902)
- refresh report (e464b6091)
- dispatched #1516 for 7th-grade-preparatory-course (124fd2d87)
- refresh report (979bca9e5)
- dispatched #1516 for 7th-grade-preparatory-course (e250077b2)
- refresh report (ac8c5a222)
- dispatched #1516 for 7th-grade-preparatory-course (0616a97f8)
- refresh report (d60ffa58e)
- dispatched #1516 for 7th-grade-preparatory-course (24e312c80)
- refresh report (fbb22a0cd)
- dispatched #1516 for 7th-grade-preparatory-course (c18ae5230)
- refresh report (c3f7d11f8)
- dispatched #1516 for 7th-grade-preparatory-course (1134cec1e)
- refresh report (aba466290)
- dispatched #1516 for 7th-grade-preparatory-course (e9c61a0b9)
- refresh report (cd8149ef0)
- dispatched #1516 for 7th-grade-preparatory-course (a84daf379)
- refresh report (e94dc04f0)
- dispatched #1516 for 7th-grade-preparatory-course (3870bae91)
- refresh report (6b1849360)
- dispatched #1516 for 7th-grade-preparatory-course (6092f76fe)
- refresh report (30eb96d00)
- dispatched #1516 for 7th-grade-preparatory-course (50f64ac5e)
- refresh report (b4d4436a1)
- dispatched #1516 for 7th-grade-preparatory-course (01676b918)
- refresh report (68d21204e)
- dispatched #1516 for 7th-grade-preparatory-course (db8475c31)
- refresh report (b453e4d66)
- dispatched #1516 for 7th-grade-preparatory-course (f2f2d6b6b)
- `fix(ci): add rawMarkdownPlugin to vitest.config.mts (ebbb1007d)
- refresh report (0a68637ac)
- dispatched #1516 for 7th-grade-preparatory-course (fb5845957)
- fix(unit): update slug normalization test to expect URL-safe form (05aa87259)
- refresh report (1e3f3c207)
- dispatched #1516 for 7th-grade-preparatory-course (547034ebc)
- refresh report (deb265ca9)
- dispatched #1516 for 7th-grade-preparatory-course (601714312)
- fix(ci): preserve existing slugs in Lessons beforeChange hook (0fd51e89e)
- refresh report (f81c2e891)
- dispatched #1516 for 7th-grade-preparatory-course (200e2221a)
- refresh report (df4725d6a)
- dispatched #1516 for 7th-grade-preparatory-course (30e020c1c)
- refresh report (388978892)
- dispatched #1516 for 7th-grade-preparatory-course (c5d0db75d)
- refresh report (c8d6a56e7)
- dispatched #1516 for 7th-grade-preparatory-course (e371a06d4)
- refresh report (d0488a40c)
- dispatched #1516 for 7th-grade-preparatory-course (1fcda72d0)
- smoke-test comment on main changed file (v0.4.38 prOutcome exercise) (976329086)
- refresh report (ebbd4981f)
- dispatched #1516 for 7th-grade-preparatory-course (5e0bfdb27)
- refresh report (2c1434c3c)
- dispatched #1516 for 7th-grade-preparatory-course (183f796da)
- refresh report (c00670a33)
- dispatched #1516 for 7th-grade-preparatory-course (1f008f536)
- refresh report (d1b797698)
- dispatched #1516 for 7th-grade-preparatory-course (2b467450c)
- refresh report (3f2f46c13)
- dispatched #1516 for 7th-grade-preparatory-course (8209cc544)
- refresh report (ce09750b9)
- dispatched #1516 for 7th-grade-preparatory-course (f72c5bc44)
- refresh report (f986d022c)
- dispatched #1516 for 7th-grade-preparatory-course (a054d2e84)
- refresh report (69cc78d7e)
- dispatched #1516 for 7th-grade-preparatory-course (5be47512c)
- refresh report (8fa37630d)
- dispatched #1516 for 7th-grade-preparatory-course (d8abb0e89)
- refresh report (48aa012d6)
- dispatched #1516 for 7th-grade-preparatory-course (023a97cce)
- refresh report (e7c5a93dd)
- dispatched #1516 for 7th-grade-preparatory-course (7e67541b1)
- refresh report (b37cac32b)
- dispatched #1516 for 7th-grade-preparatory-course (fd1309ade)
- refresh report (f87c3bfde)
- dispatched #1516 for 7th-grade-preparatory-course (398c77c03)
- refresh report (fa1933c58)
- dispatched #1516 for 7th-grade-preparatory-course (5f61aeed0)
- refresh report (929cdddc6)
- dispatched #1516 for 7th-grade-preparatory-course (a1426ce21)
- refresh report (7d9da5d76)
- dispatched #1516 for 7th-grade-preparatory-course (3e8665e2f)
- refresh report (a876d3ca6)
- dispatched #1516 for 7th-grade-preparatory-course (8670f8225)
- refresh report (97968f022)
- dispatched #1516 for 7th-grade-preparatory-course (c4811ebd7)
- refresh report (ca90972cb)
- dispatched #1516 for 7th-grade-preparatory-course (5ea6af5f9)
- fix(tests): correct auth user creation and assertion in HTTP resolve tests (52fb570e6)
- refresh report (ea19b24d4)
- dispatched #1516 for 7th-grade-preparatory-course (646a53c9e)
- refresh report (943c42120)
- dispatched #1516 for 7th-grade-preparatory-course (62b194192)
- refresh report (a11798e3c)
- dispatched #1516 for 7th-grade-preparatory-course (ea81733c9)
- fix(unit): make script-strategy flaky test deterministic (ddfafe527)
- refresh report (4422f9766)
- dispatched #1516 for 7th-grade-preparatory-course (678bb890f)
- kody changes (ddd070e4e)
- refresh report (4206722a0)
- dispatched #1516 for 7th-grade-preparatory-course (15172017c)
- refresh report (c0ecfa3ac)
- feat(lesson-duplication): validate geometry/axis/guided-explanation blocks against Zod schemas (b3ef71f4e)
- dispatched #1516 for 7th-grade-preparatory-course (1b26aa316)
- refresh report (b6c04a996)
- dispatched #1516 for 7th-grade-preparatory-course (e2e42e191)
- feat(llm): split LESSON_DUPLICATION_VARIATION into creative/deterministic keys with distinct thinkingBudgets (854054840)
- refresh report (bef43ea68)
- tick 7th-grade-preparatory-course (waiting for in-flight task) (c817f9c53)
- refresh report (5b4a686dc)
- tick 7th-grade-preparatory-course (waiting for in-flight task) (ce621b706)
- refresh report (e0c5e9458)
- tick 7th-grade-preparatory-course (waiting for in-flight task) (a0b740f66)
- refresh INDEX after add kody-does-not-address-issues-on-goal-branches-directly (6799410ad)
- add kody-does-not-address-issues-on-goal-branches-directly (via chat by @aguyaharonyair) (5e8f7b297)
- refresh report (09891aa7c)
- fix(ci): restore pnpm-lock.yaml overrides to match frozen lockfile (69f7992af)
- tick 7th-grade-preparatory-course (waiting for in-flight task) (9ecbcd9f1)
- kody changes (3d1b947a3)
- kody changes (67aecdd34)
- refresh report (530bff135)
- tick 7th-grade-preparatory-course (waiting for in-flight task) (8e974c7d2)
- refresh report (44678bcad)
- tick 7th-grade-preparatory-course (waiting for in-flight task) (8bcba9f58)
- refresh report (b57058058)
- tick 7th-grade-preparatory-course (waiting for in-flight task) (9e596da43)
- refresh report (487b847c1)
- tick 7th-grade-preparatory-course (waiting for in-flight task) (bfddaeaf0)
- refresh report (b29e92e30)
- tick 7th-grade-preparatory-course (waiting for in-flight task) (fcd205cee)
- refresh report (638edb21a)
- dispatched #1516 for 7th-grade-preparatory-course (ad67de1a8)
- refresh report (d548c831a)
- tick 7th-grade-preparatory-course (waiting for in-flight task) (a3cf859dd)
- refresh report (bb5b5518d)
- initialize kody directory (a32b36d12)
- tick 7th-grade-preparatory-course (waiting for in-flight task) (c580cf9b7)
- refresh report (d78b91cc6)
- dispatched #1453 for 7th-grade-preparatory-course (ed25124f5)
- start runner for 7th-grade-preparatory-course (2bc4b1e26)
- refresh report (28e41ae4d)
- refresh report (27fb44807)
- refresh report (57229564f)
- refresh report (5001c719c)
- refresh report (a6e6e0442)
- refresh report (d7016ae35)
- refresh report (2a6248690)
- refresh report (695ac6db3)
- refresh report (a7707015c)
- refresh report (e4e98b3bc)
- refresh report (a3ecc3877)
- refresh report (63ab56dcd)
- refresh report (be98699d2)
- refresh report (77139d238)
- refresh report (b7300b482)
- refresh report (3f6e5cfaf)
- refresh report (8fa999608)
- refresh report (7ecea9c1a)
- refresh report (e359e1ee1)
- refresh report (9233b2395)
- refresh report (daec5043a)
- refresh report (d7e40e416)
- mark add-per-user-chat-memory-recall-ui done (6b0e8abb5)
- refresh report (4b70dc1b8)
- tick add-per-user-chat-memory-recall-ui (waiting for in-flight task) (538cb73d5)
- refresh report (08aae08d6)
- mark qa-login-page-2026-05-08 done (c48837cb9)
- tick add-per-user-chat-memory-recall-ui (waiting for in-flight task) (6e45ca35a)
- refresh report (3c1d882fc)
- tick qa-login-page-2026-05-08 (waiting for in-flight task) (bb9e7fb97)
- tick add-per-user-chat-memory-recall-ui (waiting for in-flight task) (5451dcf05)
- refresh report (1b09c189b)
- dispatched #1501 for qa-login-page-2026-05-08 (690c2ac81)
- tick add-per-user-chat-memory-recall-ui (waiting for in-flight task) (1a04a3236)
- Stop committing on every tick (100b201fc)
- refresh report (2aac22eab)
- tick qa-login-page-2026-05-08 (waiting for in-flight task) (d8ca19903)
- tick add-per-user-chat-memory-recall-ui (waiting for in-flight task) (b1562f4fb)
- refresh report (8367bd75c)
- tick qa-login-page-2026-05-08 (waiting for in-flight task) (86decc518)
- tick add-per-user-chat-memory-recall-ui (waiting for in-flight task) (f78c39cd7)
- refresh INDEX after add user-prefers-concise-answers (3eab327cd)
- add user-prefers-concise-answers (via chat by @aguyaharonyair) (90d299150)
- refresh report (8d232ad5f)
- dispatched #1500 for qa-login-page-2026-05-08 (237bd8f00)
- tick add-per-user-chat-memory-recall-ui (waiting for in-flight task) (20a0292bb)
- refresh report (d03e57514)
- tick qa-login-page-2026-05-08 (waiting for in-flight task) (8a524534c)
- tick add-per-user-chat-memory-recall-ui (waiting for in-flight task) (221f90ff0)
- Move missions/ into jobs/ (f73d650ac)
- refresh report (0422883ac)
- tick qa-login-page-2026-05-08 (waiting for in-flight task) (d4700d3dc)
- tick add-per-user-chat-memory-recall-ui (waiting for in-flight task) (d8f018906)
- refresh report (b74863fb8)
- dispatched #1499 for qa-login-page-2026-05-08 (f610f7bc2)
- tick add-per-user-chat-memory-recall-ui (waiting for in-flight task) (11989b9f8)
- update health-check (0d0cdc8be)
- update health-check (8341e44ca)
- tick qa-login-page-2026-05-08 (waiting for in-flight task) (b24af5c3e)
- tick add-per-user-chat-memory-recall-ui (waiting for in-flight task) (44a3afc9e)
- tick qa-login-page-2026-05-08 (waiting for in-flight task) (baab32a93)
- tick add-per-user-chat-memory-recall-ui (waiting for in-flight task) (28eab1679)
- tick qa-login-page-2026-05-08 (waiting for in-flight task) (45dc12ca5)
- tick add-per-user-chat-memory-recall-ui (waiting for in-flight task) (bfffd08cd)
- tick qa-login-page-2026-05-08 (waiting for in-flight task) (07900d345)
- tick add-per-user-chat-memory-recall-ui (waiting for in-flight task) (c25ec686b)
- tick qa-login-page-2026-05-08 (waiting for in-flight task) (514dba4dc)
- tick add-per-user-chat-memory-recall-ui (waiting for in-flight task) (e80e0a2b4)
- tick qa-login-page-2026-05-08 (waiting for in-flight task) (94754f2c6)
- tick add-per-user-chat-memory-recall-ui (waiting for in-flight task) (b0a3273e4)
- Repin goalIssueNumber to 1509 for qa-login-page (1729e06c4)
- tick qa-login-page-2026-05-08 (waiting for in-flight task) (13dd24a23)
- tick add-per-user-chat-memory-recall-ui (waiting for in-flight task) (78600c877)
- tick qa-login-page-2026-05-08 (waiting for in-flight task) (198d6793b)
- tick add-per-user-chat-memory-recall-ui (waiting for in-flight task) (97848f640)
- tick qa-login-page-2026-05-08 (waiting for in-flight task) (350f72536)
- tick add-per-user-chat-memory-recall-ui (waiting for in-flight task) (743c0da07)
- start runner for qa-login-page-2026-05-08 (2eed4829c)
- pause runner for qa-login-page-2026-05-08 (d1806cb77)
- tick qa-login-page-2026-05-08 (waiting for in-flight task) (fb39d094f)
- tick add-per-user-chat-memory-recall-ui (waiting for in-flight task) (043b0858d)
- tick qa-login-page-2026-05-08 (waiting for in-flight task) (b31ba65c9)
- tick add-per-user-chat-memory-recall-ui (waiting for in-flight task) (89183334e)
- tick qa-login-page-2026-05-08 (waiting for in-flight task) (6a6927b85)
- tick add-per-user-chat-memory-recall-ui (waiting for in-flight task) (95aab618b)
- tick qa-login-page-2026-05-08 (waiting for in-flight task) (3367fbd5a)
- tick add-per-user-chat-memory-recall-ui (waiting for in-flight task) (95c446ec9)
- tick qa-login-page-2026-05-08 (waiting for in-flight task) (68962bd32)
- tick add-per-user-chat-memory-recall-ui (waiting for in-flight task) (7b598cc3a)
- tick qa-login-page-2026-05-08 (waiting for in-flight task) (37402c8bb)
- tick add-per-user-chat-memory-recall-ui (waiting for in-flight task) (97f77516c)
- tick qa-login-page-2026-05-08 (waiting for in-flight task) (d231b92ea)
- tick add-per-user-chat-memory-recall-ui (waiting for in-flight task) (257df4d78)
- tick qa-login-page-2026-05-08 (waiting for in-flight task) (0bc9375ff)
- tick add-per-user-chat-memory-recall-ui (waiting for in-flight task) (677de1299)
- tick qa-login-page-2026-05-08 (waiting for in-flight task) (0cc3d0d5a)
- tick add-per-user-chat-memory-recall-ui (waiting for in-flight task) (7c13801a1)
- tick qa-login-page-2026-05-08 (waiting for in-flight task) (cb19ab959)
- tick add-per-user-chat-memory-recall-ui (waiting for in-flight task) (2ca3bcead)
- tick qa-login-page-2026-05-08 (waiting for in-flight task) (3f7b17364)
- tick add-per-user-chat-memory-recall-ui (waiting for in-flight task) (9e0bcd64e)
- tick qa-login-page-2026-05-08 (waiting for in-flight task) (f2f3f64d4)
- tick add-per-user-chat-memory-recall-ui (waiting for in-flight task) (fb9399957)
- tick qa-login-page-2026-05-08 (waiting for in-flight task) (74ecd0bf5)
- tick add-per-user-chat-memory-recall-ui (waiting for in-flight task) (64637d2df)
- dispatched #1498 for qa-login-page-2026-05-08 (d0b94f763)
- tick add-per-user-chat-memory-recall-ui (waiting for in-flight task) (4f5a2e577)
- tick qa-login-page-2026-05-08 (waiting for in-flight task) (76c5cb548)
- tick add-per-user-chat-memory-recall-ui (waiting for in-flight task) (7cd0624a8)
- tick qa-login-page-2026-05-08 (waiting for in-flight task) (31471d813)
- tick add-per-user-chat-memory-recall-ui (waiting for in-flight task) (bb98e187d)
- tick qa-login-page-2026-05-08 (waiting for in-flight task) (619e67db8)
- tick add-per-user-chat-memory-recall-ui (waiting for in-flight task) (dc8e3b80d)
- tick qa-login-page-2026-05-08 (waiting for in-flight task) (b187ffbde)
- tick add-per-user-chat-memory-recall-ui (waiting for in-flight task) (bc42816e2)
- tick qa-login-page-2026-05-08 (waiting for in-flight task) (95df3d011)
- tick add-per-user-chat-memory-recall-ui (waiting for in-flight task) (f85760c36)
- tick qa-login-page-2026-05-08 (waiting for in-flight task) (d49ff8fc5)
- tick add-per-user-chat-memory-recall-ui (waiting for in-flight task) (b71d63da3)
- start runner for qa-login-page-2026-05-08 (2d77e5265)
- pause runner for qa-login-page-2026-05-08 (4f15034ac)
- tick qa-login-page-2026-05-08 (waiting for in-flight task) (b896dc1d2)
- tick add-per-user-chat-memory-recall-ui (waiting for in-flight task) (d24b20f06)
- tick qa-login-page-2026-05-08 (waiting for in-flight task) (58ac198dd)
- tick add-per-user-chat-memory-recall-ui (waiting for in-flight task) (a99f24e5c)
- tick qa-login-page-2026-05-08 (waiting for in-flight task) (044bbefba)
- tick add-per-user-chat-memory-recall-ui (waiting for in-flight task) (b18456350)
- dispatched #1497 for qa-login-page-2026-05-08 (f38b88d0c)
- tick add-per-user-chat-memory-recall-ui (waiting for in-flight task) (88de7a35e)
- ignore Playwright MCP artifacts and qa-engineer reports (03c63f3e7)
- activate qa-login-page-2026-05-08 (15e360322)
- update state for dependency-bump (rev 1) (3d0fb0c7c)
- Regenerate pnpm-lock.yaml under pnpm 11 (64f49f21e)
- tick add-per-user-chat-memory-recall-ui (idle) (3c7c441e1)
- dispatched #1471 for add-per-user-chat-memory-recall-ui (e89c68319)
- dispatched #1470 for add-per-user-chat-memory-recall-ui (3bb097977)
- dispatched #1469 for add-per-user-chat-memory-recall-ui (62ea95cc3)
- dispatched #1468 for add-per-user-chat-memory-recall-ui (ea64076d1)
- start runner for add-per-user-chat-memory-recall-ui (305982a1a)
- pause runner for add-per-user-chat-memory-recall-ui (6d4338905)
- dispatched #1468 for add-per-user-chat-memory-recall-ui (3d68247bb)
- dispatched #1468 for add-per-user-chat-memory-recall-ui (cba44ef5b)
- dispatched #1468 for add-per-user-chat-memory-recall-ui (a54f229ab)
- dispatched #1468 for add-per-user-chat-memory-recall-ui (7f6a3aecc)
- dispatched #1468 for add-per-user-chat-memory-recall-ui (ceea5e4fb)
- dispatched #1468 for add-per-user-chat-memory-recall-ui (0abe96e1e)
- dispatched #1468 for add-per-user-chat-memory-recall-ui (f3c5e37e1)
- dispatched #1468 for add-per-user-chat-memory-recall-ui (fd4932221)
- dispatched #1468 for add-per-user-chat-memory-recall-ui (0ca053c01)
- dispatched #1468 for add-per-user-chat-memory-recall-ui (fbe5feb7e)
- dispatched #1468 for add-per-user-chat-memory-recall-ui (1e72fd508)
- dispatched #1468 for add-per-user-chat-memory-recall-ui (f83983610)
- dispatched #1468 for add-per-user-chat-memory-recall-ui (95ae022ff)
- dispatched #1468 for add-per-user-chat-memory-recall-ui (2eee4564b)
- dispatched #1468 for add-per-user-chat-memory-recall-ui (d26aab991)
- dispatched #1468 for add-per-user-chat-memory-recall-ui (010711e53)
- dispatched #1468 for add-per-user-chat-memory-recall-ui (6c2420b45)
- dispatched #1468 for add-per-user-chat-memory-recall-ui (1ec031bf5)
- dispatched #1468 for add-per-user-chat-memory-recall-ui (75584145c)
- dispatched #1468 for add-per-user-chat-memory-recall-ui (d279552f2)
- dispatched #1468 for add-per-user-chat-memory-recall-ui (18de8dbd7)
- dispatched #1468 for add-per-user-chat-memory-recall-ui (c7df7c59b)
- start runner for add-per-user-chat-memory-recall-ui (9e52fa370)
- pause runner for add-per-user-chat-memory-recall-ui (58ed0fa49)
- Local diag for debug-prompt endpoint (7ad893db4)
- start runner for add-per-user-chat-memory-recall-ui (6b5e0ec89)
- fix(lesson-duplication): add structure validation, graceful prompt loading, and correct retry loop (fb51809a5)
- Install pnpm 10 before kody runs (741807242)
- Install pnpm 10 before kody runs (91e9e3809)
- Pin packageManager to pnpm 10 and revert engines widening (5616002f2)
- Allow pnpm 11 alongside 9 and 10 (3d947ab7b)
- Allow pnpm 11 alongside 9 and 10 (83fad9f23)
- Surface lesson context length on SSE done event (6b1f08ec8)
- Use overrideAccess for exercise fetch and log lesson context (d47078005)
- feat(lesson-duplication): add scaling-random selectors capping exercises to 20 and sections to 5 (320ff4b04)
- fix(chat): inject lessonContextText, description, and exercises into system prompt (2f69e2149)
- `feat: change "שיעור X" to "בחינה X" with 15% larger badge on /test page` (#1366) (39d473e52)
- upsert TEST (8db4911bd)
- Remove Slack notifyCommand from release config (9aec76909)
- fix(genkit): DRY up generateChatCompletionWithTools message building and add coverage (c56b1fa8d)

### Other
- #1793: [P2] Posts page shows misleading 'Search produced no results' wi… (#1810) (d93145a18)
- #1581: Phase 7: Course data scope decision + brand smoke test (#1757) (e495d8110)
- Add approval-gate CTO duty (187969316)
- #1785: Remove bottom chat input bar from lesson page on mobile (#1790) (df9c2899c)
- #1741: [Mobile] Floating "שאל שאלה" button in bottom-left corner (#1771) (bb44a1fcb)
- #1767: [Mobile] No horizontal scroll in any lesson display mode (#1768) (8992c6a7d)
- reply for 53DCD471-258D-408F-B090-69C66ACD17CC (3e0814ded)
- reply for 1BA869BB-0D66-4718-B47D-CD205F0E4C7C (f3843ced7)
- reply for 989489AA-7167-4538-A73B-19CBD84ABBB8 (a3070e6c1)
- #1715: [Dashboard] וידג'ט הרשמות קורסים בדשבורד אדמין (#1716) (12c72e60d)
- reply for 0327E94F-0086-444C-A019-777A2FEAA414 (e7f37a7a3)
- Drop sticky from tagged discussion comment (ee13b2796)
- record job-gap-scan state after stale-pr-janitor proposal (c72754c35)
- Drop sticky note for first engine-driven memory-writer run (aac6a81c5)
- Format AGENTS.md after memory protocol append (9e277b98e)
- hoist mock counter so LLM mock actually applies (9efcaa7b9)
- expect meta in canonical export (#1691) (3af9f8b99)
- CTO tick 2026-05-18: recommend resolve on PR #1285 (189d4c312)
- #1519: Improve Mobile Lesson Viewing Experience (#1683) (1c50793fd)
- #1518: User Learning Agent Task (#1686) (b1972099e)
- Remove orphan telemetry test (#1552 reverted) (8974051eb)
- undo accidental withApiHandler Sentry tag change (535cca101)
- #1647: Add admin coupon management UI (#1676) (119aea8c7)
- add failing repro for #1645 (133955a07)
- tick report 2026-05-17 — qa-review #1664, merge conflict alert (04c3a2b58)
- add failing repro for #1662 (d0e21b316)
- add failing repro for #1665 (f4e0f1a60)
- Update security audit status (609945ab9)
- Update flaky test quarantine report (e7461e1d0)
- #1619: Secrets vault — payment provider keys (#1639) (9456549b4)
- Drop jobId assertion (cron worker replaces job queue) (e037469f8)
- interactive turn for vibe-1587-1778744760133-fqhjxq (0ae300c2e)
- interactive turn for vibe-1587-1778744760133-fqhjxq (d3451aec4)
- Update flaky test quarantine report (66310e8f5)
- auto-sync tick 2026-05-13T10:24:51Z — 0 syncs (46328bd72)
- reply for global-1778619232872-yblpnv (133eb30ed)
- #1514: עדכון מדדי משתמשים בדשבורד (#1590) (3dd0ef165)
- #1363: UI: Remove 'V' icon, change circle to green for 100% completed l… (#1364) (d543add01)
- Update dead-code-sweep report (c752e244c)
- update lesson-duplication with recent PRs (#1554, #1556, #1557, #1560) (0743e8371)
- dependency-bump: init report (4c74151b6)
- flaky-test-quarantine: update report after seed scan (c4587b060)
- add two-pass model strategy detail (deterministic→creative) (276e239e0)
- add failing repro for #1551 (8f2c6e7f5)
- add failing repro for #1549 (30d3bec93)
- update INDEX with new pages (a744f84c7)
- add kody-jobs.md (35221e9a7)
- add lesson-duplication.md (5b3d32b3c)
- flaky-test-quarantine: initial report (582134822)
- Bump scheduler cron from 30 to 15 minutes (7f4af4548)
- Live-LLM behavioral suite for chat pipeline (20a73240f)
- Regression guard for solution/answer leak — closes audit F5 (f9205f3a7)
- Revert "chore(diag): Surface lesson context length on SSE done event" (2c53e3ea5)
- interactive turn for live-1778149397247-m4aa1p (18408ce74)
- interactive turn for live-1778148544303-xpdzdi (1f91c34f0)
- interactive turn for live-1778149397247-m4aa1p (ad5968bcf)
- start interactive session live-1778149397247-m4aa1p (1b54da887)
- interactive turn for live-1778148544303-xpdzdi (cfa098e44)
- append turn for live-1778148544303-xpdzdi (ba984b15b)
- interactive turn for live-1778148544303-xpdzdi (b5440dc9d)
- append turn for live-1778148544303-xpdzdi (55ac27450)
- interactive turn for live-1778148544303-xpdzdi (6c5eb7b22)
- append turn for live-1778148544303-xpdzdi (316e84783)
- interactive turn for live-1778148544303-xpdzdi (17bfd7b95)
- append turn for live-1778148544303-xpdzdi (fedd498e6)
- interactive turn for live-1778148544303-xpdzdi (77521d9d4)
- append turn for live-1778148544303-xpdzdi (8a22c8bea)
- interactive turn for live-1778148544303-xpdzdi (cdac9dc0b)
- append turn for live-1778148544303-xpdzdi (50d1dc4f6)
- interactive turn for live-1778148544303-xpdzdi (680011162)
- append turn for live-1778148544303-xpdzdi (dca2bef52)
- interactive turn for live-1778148544303-xpdzdi (367279c6a)
- append turn for live-1778148544303-xpdzdi (bfe51d90f)
- interactive turn for live-1778148544303-xpdzdi (88e736562)
- append turn for live-1778148544303-xpdzdi (8c0d23165)
- interactive turn for live-1778148544303-xpdzdi (ea59e58b1)
- append turn for live-1778148544303-xpdzdi (4be655124)
- interactive turn for live-1778148544303-xpdzdi (04c4a9da2)
- start interactive session live-1778148544303-xpdzdi (0b165a59f)
- #1441: cleanupOrphanEntitlements: paginated update skips users by advan… (#1448) (4096b3c36)
- interactive turn for live-1778099477592-o4k0ei (3f42663ce)
- interactive turn for live-1778099477592-o4k0ei (61496d668)
- start interactive session live-1778099477592-o4k0ei (3e3cb1ddb)
- interactive turn for live-1778098419145-e826gt (17b6d8032)
- interactive turn for live-1778098419145-e826gt (ef469fa82)
- append turn for live-1778098419145-e826gt (2ebfe6412)
- interactive turn for live-1778098419145-e826gt (127ebcf30)
- append turn for live-1778098419145-e826gt (2ac5952e8)
- interactive turn for live-1778098419145-e826gt (465b0a1d0)
- append turn for live-1778098419145-e826gt (fd14931eb)
- interactive turn for live-1778098419145-e826gt (33114d268)
- start interactive session live-1778098419145-e826gt (b603c83dd)
- interactive turn for live-1778097213293-xljla7 (0ec91620d)
- interactive turn for live-1778097213293-xljla7 (ef70d33d6)
- start interactive session live-1778097213293-xljla7 (6740097a0)
- interactive turn for live-1778094052511-fr9jfi (537167c2b)
- interactive turn for live-1778094052511-fr9jfi (207bb2552)
- start interactive session live-1778094052511-fr9jfi (e2b481dc2)
- interactive turn for live-1778093634213-nhtd2k (f2591f562)
- interactive turn for live-1778093634213-nhtd2k (8b84dfaa8)
- start interactive session live-1778093634213-nhtd2k (af0d4a8fa)
- interactive turn for live-1778093349356-dz67po (7278c37f8)
- start interactive session live-1778093349356-dz67po (231db5d18)
- interactive turn for live-1778092680754-9d9o8i (0e07b23bf)
- interactive turn for live-1778092680754-9d9o8i (442d213bd)
- start interactive session live-1778092680754-9d9o8i (74c93213c)
- interactive turn for live-1778080671447-k021yf (856793c61)
- interactive turn for live-1778080671447-k021yf (b5238da6d)
- start interactive session live-1778080671447-k021yf (ca6a8723d)
- interactive turn for live-direct-1778080135 (3ce4e2e8e)
- interactive turn for live-direct-1778080135 (6253108a4)
- live runner direct dispatch live-direct-1778080135 (fe231cb51)
- interactive turn for live-1778079165692-eomioi (cebbad50d)
- start interactive session live-1778079165692-eomioi (21f372361)
- interactive turn for live-1778078561030-z2oe4j (c8db358e5)
- interactive turn for live-1778078561030-z2oe4j (1b9ca5413)
- start interactive session live-1778078561030-z2oe4j (53eedef72)
- interactive turn for live-1778077869142-sk05be (d4c438f7b)
- interactive turn for live-1778077869142-sk05be (7092f94d9)
- start interactive session live-1778077869142-sk05be (21749a0cf)
- interactive turn for live-1778077103418-0a7yn4 (3ddddce4e)
- interactive turn for live-1778076804887-6xg8w7 (eb53cd259)
- start interactive session live-1778077103418-0a7yn4 (df35840e3)
- start interactive session live-1778076804887-6xg8w7 (7a4a35dc4)
- start interactive session live-1778076414935-0dlywn (7b990ec4b)
- start interactive session interactive-1778075175838-vd0im6 (1b6229b27)
## [Unreleased]

## [v0.82.0] - 2026-12-31

- promote: dev -> main (v0.82.0) ([#1802](https://github.com/A-Guy-educ/A-Guy-Web/pull/1802)) — @aguyshayb
- chore: Release v0.82.0 ([#1801](https://github.com/A-Guy-educ/A-Guy-Web/pull/1801)) — @aguyshayb
- chore(deps): Pin ws to 8.23.4 to clear new high audit advisories ([#1800](https://github.com/A-Guy-educ/A-Guy-Web/pull/1800)) — @aguyshayb
- feat: Remove the all-lessons toggle from the course page ([#1799](https://github.com/A-Guy-educ/A-Guy-Web/pull/1799)) — @aguyshayb
- feat: Show the lesson recommendations on the solo course page, not in class mode ([#1798](https://github.com/A-Guy-educ/A-Guy-Web/pull/1798)) — @aguyshayb
- feat: Hide non-production sites from search and give lesson pages real SEO ([#1797](https://github.com/A-Guy-educ/A-Guy-Web/pull/1797)) — @aguyshayb
- feat: Let the teacher react to the student's last lesson on the course page ([#1795](https://github.com/A-Guy-educ/A-Guy-Web/pull/1795)) — @aguyshayb
- feat: Show a school student's class lessons on their progress page ([#1794](https://github.com/A-Guy-educ/A-Guy-Web/pull/1794)) — @aguyshayb
- feat: Recommend class lessons by rules, by date and by topic ([#1796](https://github.com/A-Guy-educ/A-Guy-Web/pull/1796)) — @aguyshayb
- feat: Let students edit their personal details on /me ([#1792](https://github.com/A-Guy-educ/A-Guy-Web/pull/1792)) — @aguyshayb
- feat: Name only the school on the course page badge ([#1791](https://github.com/A-Guy-educ/A-Guy-Web/pull/1791)) — @aguyshayb
- chore(deps): Pin node-forge to 1.5.0 to clear new high audit advisories ([#1793](https://github.com/A-Guy-educ/A-Guy-Web/pull/1793)) — @aguyshayb
- fix: Show the class badge in class mode, not solo ([#1790](https://github.com/A-Guy-educ/A-Guy-Web/pull/1790)) — @aguyshayb
- feat(courses): Show and filter lessons by the yearly plan ([#1789](https://github.com/A-Guy-educ/A-Guy-Web/pull/1789)) — @aguyshayb
- promote: dev -> main (v0.81.0) ([#1787](https://github.com/A-Guy-educ/A-Guy-Web/pull/1787)) — @aguyshayb
- feat: Send each lesson's type to the teacher dashboard ([#1785](https://github.com/A-Guy-educ/A-Guy-Web/pull/1785)) — @aguyshayb
## [v0.80.0] - 2026-12-27

- promote: dev -> main (v0.80.0) ([#1784](https://github.com/A-Guy-educ/A-Guy-Web/pull/1784)) — @aguyshayb
- chore: Release v0.80.0 ([#1783](https://github.com/A-Guy-educ/A-Guy-Web/pull/1783)) — @aguyshayb
- feat: Match class mode to the school demo ([#1782](https://github.com/A-Guy-educ/A-Guy-Web/pull/1782)) — @aguyshayb
- chore: Add Meta domain verification tag to the root head ([#1781](https://github.com/A-Guy-educ/A-Guy-Web/pull/1781)) — @aguyshayb
- feat: Add a class / solo mode switch for school students ([#1780](https://github.com/A-Guy-educ/A-Guy-Web/pull/1780)) — @aguyshayb
## [v0.79.0] - 2026-12-24

- promote: dev -> main (v0.79.0) ([#1779](https://github.com/A-Guy-educ/A-Guy-Web/pull/1779)) — @aguyshayb
- chore: Release v0.79.0 ([#1778](https://github.com/A-Guy-educ/A-Guy-Web/pull/1778)) — @aguyshayb
- feat: Report exercise completion and chapters to the teacher dashboard ([#1777](https://github.com/A-Guy-educ/A-Guy-Web/pull/1777)) — @aguyshayb
- promote: dev -> main (v0.78.0) ([#1776](https://github.com/A-Guy-educ/A-Guy-Web/pull/1776)) — @aguyshayb
- chore: Release v0.78.0 ([#1775](https://github.com/A-Guy-educ/A-Guy-Web/pull/1775)) — @aguyshayb
- fix(join): Keep the school sign-in a card and offer email when signed in ([#1774](https://github.com/A-Guy-educ/A-Guy-Web/pull/1774)) — @aguyshayb
- feat(join): Add /join/login, a sign-in page for school students ([#1773](https://github.com/A-Guy-educ/A-Guy-Web/pull/1773)) — @aguyshayb
- fix: Pin es-toolkit to 1.53.1+ to clear a high-severity audit advisory ([#1772](https://github.com/A-Guy-educ/A-Guy-Web/pull/1772)) — @aguyshayb
- feat(join): Redesign /join as the school's New Classroom entry ([#1771](https://github.com/A-Guy-educ/A-Guy-Web/pull/1771)) — @aguyshayb
## [v0.77.1] - 2026-12-22

- promote: dev -> main (v0.77.1) ([#1770](https://github.com/A-Guy-educ/A-Guy-Web/pull/1770)) — @aguyshayb
- chore: Release v0.77.1 ([#1769](https://github.com/A-Guy-educ/A-Guy-Web/pull/1769)) — @aguyshayb
- fix: Redirect lesson links whose slug no longer matches a live lesson ([#1768](https://github.com/A-Guy-educ/A-Guy-Web/pull/1768)) — @aguyshayb
## [v0.77.0] - 2026-12-22

- promote: dev -> main (v0.77.0) ([#1767](https://github.com/A-Guy-educ/A-Guy-Web/pull/1767)) — @aguyshayb
- chore: Release v0.77.0 ([#1766](https://github.com/A-Guy-educ/A-Guy-Web/pull/1766)) — @aguyshayb
- fix: Show the notebook copy demo again in each new lesson ([#1763](https://github.com/A-Guy-educ/A-Guy-Web/pull/1763)) — @aguyshayb
- fix: Pin parse5 to 8.1.1 to clear a high-severity audit advisory ([#1764](https://github.com/A-Guy-educ/A-Guy-Web/pull/1764)) — @aguyshayb
- feat: Show students how to copy an exercise into the notebook ([#1762](https://github.com/A-Guy-educ/A-Guy-Web/pull/1762)) — @aguyshayb
- feat: Group the chat tools and link them from the chat's opening message ([#1761](https://github.com/A-Guy-educ/A-Guy-Web/pull/1761)) — @aguyshayb
- feat: Make copy-to-notebook a round copy-icon button with a hover label ([#1760](https://github.com/A-Guy-educ/A-Guy-Web/pull/1760)) — @aguyshayb
- fix: Let the course composer's mic button reach the microphone ([#1757](https://github.com/A-Guy-educ/A-Guy-Web/pull/1757)) — @aguyshayb
## [v0.76.0] - 2026-12-20

- promote: dev -> main (v0.76.0) ([#1756](https://github.com/A-Guy-educ/A-Guy-Web/pull/1756)) — @aguyshayb
- chore: Release v0.76.0 ([#1755](https://github.com/A-Guy-educ/A-Guy-Web/pull/1755)) — @aguyshayb
- feat: Track card views and taps on the PDF preview ([#1754](https://github.com/A-Guy-educ/A-Guy-Web/pull/1754)) — @aguyshayb
- feat: Cut the page1 intro down to the title and Start ([#1753](https://github.com/A-Guy-educ/A-Guy-Web/pull/1753)) — @aguyshayb
- feat: Split-test page 1 of the lesson PDF for guests ([#1750](https://github.com/A-Guy-educ/A-Guy-Web/pull/1750)) — @aguyshayb
- feat(exercises): Let the AI tutor see a geometry proof in progress ([#1749](https://github.com/A-Guy-educ/A-Guy-Web/pull/1749)) — @aguyshayb
- feat(exercises): Let students prove geometry goals step by step ([#1748](https://github.com/A-Guy-educ/A-Guy-Web/pull/1748)) — @aguyshayb
- chore: Drop the local key-file entries from .vercelignore ([#1747](https://github.com/A-Guy-educ/A-Guy-Web/pull/1747)) — @aguyshayb
- fix: Show a scroll cue on the course picker and fix open-answer feedback ([#1746](https://github.com/A-Guy-educ/A-Guy-Web/pull/1746)) — @aguyshayb
- promote: dev -> main (v0.75.0) ([#1736](https://github.com/A-Guy-educ/A-Guy-Web/pull/1736)) — @aguyshayb
- chore: Release v0.75.0 ([#1735](https://github.com/A-Guy-educ/A-Guy-Web/pull/1735)) — @aguyshayb
- fix(join): Survive a reload right after a resumed join succeeds ([#1734](https://github.com/A-Guy-educ/A-Guy-Web/pull/1734)) — @aguyshayb
- fix(onboarding): Set the wizard-done mark for guests only, and clear it on sign-in ([#1733](https://github.com/A-Guy-educ/A-Guy-Web/pull/1733)) — @aguyshayb
- fix(join): Keep a resumed join through the first signed-in reload ([#1732](https://github.com/A-Guy-educ/A-Guy-Web/pull/1732)) — @aguyshayb
- feat(onboarding): Class joins get the /start card without the course step ([#1731](https://github.com/A-Guy-educ/A-Guy-Web/pull/1731)) — @aguyshayb
- feat(onboarding): /start wizard for new accounts, none for lesson sign-ups ([#1730](https://github.com/A-Guy-educ/A-Guy-Web/pull/1730)) — @aguyshayb
- feat(lessons): Email Start in the sign-in group, and start the lesson after sign-in ([#1729](https://github.com/A-Guy-educ/A-Guy-Web/pull/1729)) — @aguyshayb
- feat(auth): Use the /login email button everywhere sign-up is offered ([#1728](https://github.com/A-Guy-educ/A-Guy-Web/pull/1728)) — @aguyshayb
- feat(auth): Offer email-code sign-in wherever Google sign-up is ([#1726](https://github.com/A-Guy-educ/A-Guy-Web/pull/1726)) — @aguyshayb
- feat(funnel): Split-test an email-code sign-in option on lessons ([#1724](https://github.com/A-Guy-educ/A-Guy-Web/pull/1724)) — @aguyshayb
- fix(build): Patch next/font for extensionless Google font URLs ([#1725](https://github.com/A-Guy-educ/A-Guy-Web/pull/1725)) — @aguyshayb
- feat(auth): Add email login with a one-time code ([#1723](https://github.com/A-Guy-educ/A-Guy-Web/pull/1723)) — @aguyshayb
- feat(proof): Link proof rows to the geometry sketch ([#1722](https://github.com/A-Guy-educ/A-Guy-Web/pull/1722)) — @aguyshayb
- feat(exercises): Add a number line to the axis question ([#1721](https://github.com/A-Guy-educ/A-Guy-Web/pull/1721)) — @aguyshayb
- feat(exercises): Let students mark points on an axis question ([#1719](https://github.com/A-Guy-educ/A-Guy-Web/pull/1719)) — @aguyshayb
- fix(deps): Bump the MongoDB driver to 7.10 for two new advisories ([#1720](https://github.com/A-Guy-educ/A-Guy-Web/pull/1720)) — @aguyshayb
- feat(exercises): Add a system mode to the equation block ([#1718](https://github.com/A-Guy-educ/A-Guy-Web/pull/1718)) — @aguyshayb
- feat(exercises): Add fill-in-the-blanks mode to free-response questions ([#1717](https://github.com/A-Guy-educ/A-Guy-Web/pull/1717)) — @aguyshayb
- feat(header): Put the upgrade button where the notebook was ([#1708](https://github.com/A-Guy-educ/A-Guy-Web/pull/1708)) — @aguyshayb
- feat(exercises): Add order of operations and independence levels to algebra ([#1716](https://github.com/A-Guy-educ/A-Guy-Web/pull/1716)) — @aguyshayb
- feat(courses): Rebuild the course page home view from the new spec ([#1715](https://github.com/A-Guy-educ/A-Guy-Web/pull/1715)) — @aguyshayb
- promote: dev -> main (v0.74.0) ([#1707](https://github.com/A-Guy-educ/A-Guy-Web/pull/1707)) — @aguyshayb
- chore: Release v0.74.0 ([#1705](https://github.com/A-Guy-educ/A-Guy-Web/pull/1705)) — @aguyshayb
- fix(deps): Bump dompurify to 3.5.1 for high audit advisory ([#1706](https://github.com/A-Guy-educ/A-Guy-Web/pull/1706)) — @aguyshayb
- feat(lessons): Show the lesson's answers file in the Media tab ([#1704](https://github.com/A-Guy-educ/A-Guy-Web/pull/1704)) — @aguyshayb
- feat(exercises): Add independence levels to dynamic equations ([#1703](https://github.com/A-Guy-educ/A-Guy-Web/pull/1703)) — @aguyshayb
- promote: dev -> main (v0.73.0) ([#1702](https://github.com/A-Guy-educ/A-Guy-Web/pull/1702)) — @aguyshayb
- chore: Release v0.73.0 ([#1701](https://github.com/A-Guy-educ/A-Guy-Web/pull/1701)) — @aguyshayb
## [v0.73.0] - 2026-12-02

- fix: Yair back to technology advisor on the development team ([#1698](https://github.com/A-Guy-educ/A-Guy-Web/pull/1698)) — @aguyshayb
- feat: Split-test a Google sign-in Start button on lessons ([#1700](https://github.com/A-Guy-educ/A-Guy-Web/pull/1700)) — @aguyshayb
- feat(courses): Make homework upload-only and list previous Ask chats ([#1696](https://github.com/A-Guy-educ/A-Guy-Web/pull/1696)) — @aguyshayb
- fix(deps): Raise ws and websocket-driver overrides for high audit advisories ([#1697](https://github.com/A-Guy-educ/A-Guy-Web/pull/1697)) — @aguyshayb
- feat(exercises): Add brackets, formulas and quadratics to equations and algebra ([#1695](https://github.com/A-Guy-educ/A-Guy-Web/pull/1695)) — @aguyshayb
- feat: Split the team page into pedagogy and development teams ([#1694](https://github.com/A-Guy-educ/A-Guy-Web/pull/1694)) — @aguyshayb
- fix(uploads): Shrink large photos before posting to /api/media ([#1692](https://github.com/A-Guy-educ/A-Guy-Web/pull/1692)) — @aguyshayb
- fix(deps): Override cross-spawn to 7.1.x for critical audit advisory ([#1693](https://github.com/A-Guy-educ/A-Guy-Web/pull/1693)) — @aguyshayb
## [v0.72.0] - 2026-11-30

- promote: dev -> main (v0.72.0) ([#1691](https://github.com/A-Guy-educ/A-Guy-Web/pull/1691)) — @aguyshayb
- chore: Release v0.72.0 ([#1690](https://github.com/A-Guy-educ/A-Guy-Web/pull/1690)) — @aguyshayb
- fix: Move mobile chat-tool back button below the lesson menu ([#1689](https://github.com/A-Guy-educ/A-Guy-Web/pull/1689)) — @aguyshayb
- fix(onboarding): Guest trial chat view — no review offer before sign-in, open at exercise 2 after ([#1688](https://github.com/A-Guy-educ/A-Guy-Web/pull/1688)) — @aguyshayb
- feat(onboarding): Let guests try the first exercise before signing in ([#1677](https://github.com/A-Guy-educ/A-Guy-Web/pull/1677)) — @aguyshayb
- feat(exercises): Add algebra technique block ([#1676](https://github.com/A-Guy-educ/A-Guy-Web/pull/1676)) — @aguyshayb
- feat(exercises): Free-type the dynamic equation ([#1675](https://github.com/A-Guy-educ/A-Guy-Web/pull/1675)) — @aguyshayb
## [v0.71.0] - 2026-11-29

- promote: dev -> main (v0.71.0) ([#1674](https://github.com/A-Guy-educ/A-Guy-Web/pull/1674)) — @aguyshayb
- chore: Release v0.71.0 ([#1673](https://github.com/A-Guy-educ/A-Guy-Web/pull/1673)) — @aguyshayb
- feat: Team page photos and English version ([#1672](https://github.com/A-Guy-educ/A-Guy-Web/pull/1672)) — @aguyshayb
- fix: Keep headless bots and /login signups straight in the visitor funnel ([#1671](https://github.com/A-Guy-educ/A-Guy-Web/pull/1671)) — @aguyshayb
- feat: Full-screen lesson material on a sideways phone ([#1670](https://github.com/A-Guy-educ/A-Guy-Web/pull/1670)) — @aguyshayb
- chore(docs): fix broken internal links ([#1500](https://github.com/A-Guy-educ/A-Guy-Web/pull/1500)) — @github-actions[bot]
- chore(ai-docs): Refresh indexes ([#1499](https://github.com/A-Guy-educ/A-Guy-Web/pull/1499)) — @github-actions[bot]
- chore(deps-dev): Bump the dev-dependencies group across 1 directory with 9 updates ([#1644](https://github.com/A-Guy-educ/A-Guy-Web/pull/1644)) — @dependabot[bot]
- feat: Show lesson formulas and solutions in chat tools, add them to mobile ([#1667](https://github.com/A-Guy-educ/A-Guy-Web/pull/1667)) — @aguyshayb
## [v0.70.0] - 2026-11-25

- promote: dev -> main (v0.70.0) ([#1666](https://github.com/A-Guy-educ/A-Guy-Web/pull/1666)) — @aguyshayb
- chore: Release v0.70.0 ([#1665](https://github.com/A-Guy-educ/A-Guy-Web/pull/1665)) — @aguyshayb
- feat: Add WhatsApp login with one-time codes ([#1663](https://github.com/A-Guy-educ/A-Guy-Web/pull/1663)) — @aguyshayb
- feat: New flow follows the system color, and widens on desktop ([#1662](https://github.com/A-Guy-educ/A-Guy-Web/pull/1662)) — @aguyshayb
- feat(dashboard): Drop returning browsers and split visitors by device ([#1661](https://github.com/A-Guy-educ/A-Guy-Web/pull/1661)) — @aguyshayb
- feat(dashboard): Drop existing students from the visitor funnel ([#1660](https://github.com/A-Guy-educ/A-Guy-Web/pull/1660)) — @aguyshayb
- promote: dev -> main (v0.69.0) ([#1659](https://github.com/A-Guy-educ/A-Guy-Web/pull/1659)) — @aguyshayb
- chore: Release v0.69.0 ([#1658](https://github.com/A-Guy-educ/A-Guy-Web/pull/1658)) — @aguyshayb
- fix: Exam date on iOS, continue any opened lesson, no teacher flash ([#1657](https://github.com/A-Guy-educ/A-Guy-Web/pull/1657)) — @aguyshayb
- feat: Upload the exam topic list and link plan days by level ([#1656](https://github.com/A-Guy-educ/A-Guy-Web/pull/1656)) — @aguyshayb
- feat: Ask for the next exam date in onboarding ([#1655](https://github.com/A-Guy-educ/A-Guy-Web/pull/1655)) — @aguyshayb
- feat: Add a team page linked from the footer ([#1654](https://github.com/A-Guy-educ/A-Guy-Web/pull/1654)) — @aguyshayb
- feat: Copy a single exercise section to the notebook ([#1653](https://github.com/A-Guy-educ/A-Guy-Web/pull/1653)) — @aguyshayb
- feat: Give the landing demo's hint on the first wrong pick ([#1652](https://github.com/A-Guy-educ/A-Guy-Web/pull/1652)) — @aguyshayb
- feat: Show the landing demo exercise in the lesson chat view ([#1651](https://github.com/A-Guy-educ/A-Guy-Web/pull/1651)) — @aguyshayb
- fix: Show a single sub-question as the landing demo exercise ([#1650](https://github.com/A-Guy-educ/A-Guy-Web/pull/1650)) — @aguyshayb
- fix: Let the landing demo exercise come from any lesson ([#1649](https://github.com/A-Guy-educ/A-Guy-Web/pull/1649)) — @aguyshayb
- fix: Let the landing demo exercise come from sign-up lessons ([#1648](https://github.com/A-Guy-educ/A-Guy-Web/pull/1648)) — @aguyshayb
- feat: Copy scroll exercises to the notebook with a button ([#1647](https://github.com/A-Guy-educ/A-Guy-Web/pull/1647)) — @aguyshayb
- feat: Add the prep plan to the course exam hub and a clearer back button ([#1646](https://github.com/A-Guy-educ/A-Guy-Web/pull/1646)) — @aguyshayb
- fix: Find a landing demo exercise beyond 7th grade math ([#1643](https://github.com/A-Guy-educ/A-Guy-Web/pull/1643)) — @aguyshayb
- feat: Add a dark version of the private-lesson look ([#1642](https://github.com/A-Guy-educ/A-Guy-Web/pull/1642)) — @aguyshayb
- feat(dashboard): Track plan picks and per-wall conversion in the funnel ([#1641](https://github.com/A-Guy-educ/A-Guy-Web/pull/1641)) — @aguyshayb
- feat: Add the demo's finder, a live exercise and a language toggle ([#1640](https://github.com/A-Guy-educ/A-Guy-Web/pull/1640)) — @aguyshayb
- feat(dashboard): Measure first-week engagement depth in the funnel ([#1639](https://github.com/A-Guy-educ/A-Guy-Web/pull/1639)) — @aguyshayb
- feat: Add formulas section to the lesson intro page ([#1638](https://github.com/A-Guy-educ/A-Guy-Web/pull/1638)) — @aguyshayb
- feat: Match the private-lesson demo on the course page ([#1637](https://github.com/A-Guy-educ/A-Guy-Web/pull/1637)) — @aguyshayb
- feat: Match the private-lesson demo on the landing and start pages ([#1636](https://github.com/A-Guy-educ/A-Guy-Web/pull/1636)) — @aguyshayb
- feat(landing): Replace the home page with the private-lesson landing ([#1635](https://github.com/A-Guy-educ/A-Guy-Web/pull/1635)) — @aguyshayb
- feat(courses): Add the 'what are we doing today' guide to the course page ([#1634](https://github.com/A-Guy-educ/A-Guy-Web/pull/1634)) — @aguyshayb
- feat(courses): Link AI lesson suggestions and route homework photos ([#1633](https://github.com/A-Guy-educ/A-Guy-Web/pull/1633)) — @aguyshayb
- chore: Remove the password signup page ([#1632](https://github.com/A-Guy-educ/A-Guy-Web/pull/1632)) — @aguyshayb
- feat(dashboard): Add visitor-to-paid funnel to dashboard metrics ([#1631](https://github.com/A-Guy-educ/A-Guy-Web/pull/1631)) — @aguyshayb
- fix: Lesson explanation bullets and chat link wrapping ([#1630](https://github.com/A-Guy-educ/A-Guy-Web/pull/1630)) — @aguyshayb
## [v0.68.0] - 2026-11-18

- promote: dev -> main (v0.68.0) ([#1629](https://github.com/A-Guy-educ/A-Guy-Web/pull/1629)) — @aguyshayb
- chore: Release v0.68.0 ([#1628](https://github.com/A-Guy-educ/A-Guy-Web/pull/1628)) — @aguyshayb
- feat(newclass): Apply second round of boss corrections ([#1627](https://github.com/A-Guy-educ/A-Guy-Web/pull/1627)) — @aguyshayb
- fix(auth): Always show Google account chooser on sign-in ([#1626](https://github.com/A-Guy-educ/A-Guy-Web/pull/1626)) — @aguyshayb
- feat(analytics): Record paywall, pricing and checkout funnel events ([#1625](https://github.com/A-Guy-educ/A-Guy-Web/pull/1625)) — @aguyshayb
- feat(lesson): Add chat tool rail to scroll and media views ([#1623](https://github.com/A-Guy-educ/A-Guy-Web/pull/1623)) — @aguyshayb
- fix(deps): Ignore picomatch ReDoS advisory with no patch yet ([#1624](https://github.com/A-Guy-educ/A-Guy-Web/pull/1624)) — @aguyshayb
- feat(dashboard): Split every user-based metric by segment, add other ([#1621](https://github.com/A-Guy-educ/A-Guy-Web/pull/1621)) — @aguyshayb
- feat(classroom): Let teachers hide lessons from their class ([#1622](https://github.com/A-Guy-educ/A-Guy-Web/pull/1622)) — @aguyshayb
- feat: Real student/teacher entry at /classdemo + newclass landing corrections ([#1620](https://github.com/A-Guy-educ/A-Guy-Web/pull/1620)) — @aguyshayb
- fix: Restore spacing the token codemod broke on /classdemo ([#1619](https://github.com/A-Guy-educ/A-Guy-Web/pull/1619)) — @aguyshayb
- fix: Center point labels on their compass direction ([#1618](https://github.com/A-Guy-educ/A-Guy-Web/pull/1618)) — @aguyshayb
- feat: Add interactive school walkthrough at /classdemo ([#1617](https://github.com/A-Guy-educ/A-Guy-Web/pull/1617)) — @aguyshayb
## [v0.67.0] - 2026-11-16

- promote: dev -> main (v0.67.0) ([#1616](https://github.com/A-Guy-educ/A-Guy-Web/pull/1616)) — @aguyshayb
- chore: Release v0.67.0 ([#1615](https://github.com/A-Guy-educ/A-Guy-Web/pull/1615)) — @aguyshayb
- fix: Show the notebook quota offer as a popup, not a chat card ([#1614](https://github.com/A-Guy-educ/A-Guy-Web/pull/1614)) — @aguyshayb
- fix: Notebook page checks spend tokens, not chat messages ([#1613](https://github.com/A-Guy-educ/A-Guy-Web/pull/1613)) — @aguyshayb
- fix: Accurate quota copy and notebook check offer ([#1612](https://github.com/A-Guy-educ/A-Guy-Web/pull/1612)) — @aguyshayb
- feat: Show upgrade offer when the chat or notebook hits the AI cap ([#1609](https://github.com/A-Guy-educ/A-Guy-Web/pull/1609)) — @aguyshayb
- fix: Rotate geometry line labels in pixel space ([#1608](https://github.com/A-Guy-educ/A-Guy-Web/pull/1608)) — @aguyshayb
- fix: Scale notebook grid with zoom ([#1607](https://github.com/A-Guy-educ/A-Guy-Web/pull/1607)) — @aguyshayb
- fix: Keep geometry sketches at equal x/y units ([#1606](https://github.com/A-Guy-educ/A-Guy-Web/pull/1606)) — @aguyshayb
- feat: Show exercise sketch with landing practice questions ([#1605](https://github.com/A-Guy-educ/A-Guy-Web/pull/1605)) — @aguyshayb
- promote: dev -> main (v0.66.0) ([#1604](https://github.com/A-Guy-educ/A-Guy-Web/pull/1604)) — @aguyshayb
- chore: Release v0.66.0 ([#1603](https://github.com/A-Guy-educ/A-Guy-Web/pull/1603)) — @aguyshayb
- fix: Open proof dropdown above the exercise workspace ([#1602](https://github.com/A-Guy-educ/A-Guy-Web/pull/1602)) — @aguyshayb
- feat: Port dynamic mode of the question_equation block ([#1601](https://github.com/A-Guy-educ/A-Guy-Web/pull/1601)) — @aguyshayb
- feat: Render question_proof geometry proof tables ([#1600](https://github.com/A-Guy-educ/A-Guy-Web/pull/1600)) — @aguyshayb
## [v0.65.0] - 2026-11-12

- promote: dev -> main (v0.65.0) ([#1599](https://github.com/A-Guy-educ/A-Guy-Web/pull/1599)) — @aguyshayb
- chore: Release v0.65.0 ([#1598](https://github.com/A-Guy-educ/A-Guy-Web/pull/1598)) — @aguyshayb
- feat: Tell the tutor which exercise is on screen in the scroll view ([#1597](https://github.com/A-Guy-educ/A-Guy-Web/pull/1597)) — @aguyshayb
- feat: Redesign lesson entry page as a public lesson landing ([#1596](https://github.com/A-Guy-educ/A-Guy-Web/pull/1596)) — @aguyshayb
- fix: Render math in scroll view table cells ([#1595](https://github.com/A-Guy-educ/A-Guy-Web/pull/1595)) — @aguyshayb
- feat: Add pinch zoom, stroke eraser and resizing to the notebook ([#1594](https://github.com/A-Guy-educ/A-Guy-Web/pull/1594)) — @aguyshayb
- fix: Stop tutor and notebook check replies being cut off ([#1593](https://github.com/A-Guy-educ/A-Guy-Web/pull/1593)) — @aguyshayb
- feat: Move the latest cut button to the notebook toolbar ([#1590](https://github.com/A-Guy-educ/A-Guy-Web/pull/1590)) — @aguyshayb
- fix: Make scroll view cuts fast and keep the page responsive ([#1587](https://github.com/A-Guy-educ/A-Guy-Web/pull/1587)) — @aguyshayb
- feat: Show the latest notebook cut over the chat ([#1586](https://github.com/A-Guy-educ/A-Guy-Web/pull/1586)) — @aguyshayb
- feat: Add the saved notebook to image uploads in Ask ([#1585](https://github.com/A-Guy-educ/A-Guy-Web/pull/1585)) — @aguyshayb
- fix: Check notebook pages as isolated turns with admin debugging ([#1584](https://github.com/A-Guy-educ/A-Guy-Web/pull/1584)) — @aguyshayb
- fix: Stop the floating notebook flashing while the user loads ([#1583](https://github.com/A-Guy-educ/A-Guy-Web/pull/1583)) — @aguyshayb
- feat: Add personal details page at /me ([#1582](https://github.com/A-Guy-educ/A-Guy-Web/pull/1582)) — @aguyshayb
- feat: Add zoom, lasso, pen sizes and more shapes to the notebook ([#1581](https://github.com/A-Guy-educ/A-Guy-Web/pull/1581)) — @aguyshayb
## [v0.63.0] - 2026-11-08

- chore: Release v0.63.0 ([#1579](https://github.com/A-Guy-educ/A-Guy-Web/pull/1579)) — @aguyshayb
- fix: Shrink wrapped math, then move it to a new line ([#1577](https://github.com/A-Guy-educ/A-Guy-Web/pull/1577)) — @aguyshayb
- feat: Add premium header for signed-in students ([#1576](https://github.com/A-Guy-educ/A-Guy-Web/pull/1576)) — @aguyshayb
- fix: Render nested and alignment format tags on Web ([#1575](https://github.com/A-Guy-educ/A-Guy-Web/pull/1575)) — @aguyshayb
- fix: Keep notebook writing safe when the connection drops ([#1572](https://github.com/A-Guy-educ/A-Guy-Web/pull/1572)) — @aguyshayb
- fix: Read the two-L tranzilla metadata key for failure codes ([#1571](https://github.com/A-Guy-educ/A-Guy-Web/pull/1571)) — @aguyshayb
- feat: Extend revenue metrics for the Dash revenue tab rework ([#1570](https://github.com/A-Guy-educ/A-Guy-Web/pull/1570)) — @aguyshayb
- fix: Land returning students on their current section in chat view ([#1569](https://github.com/A-Guy-educ/A-Guy-Web/pull/1569)) — @aguyshayb
- feat: Add the New Classroom 3D landing at /newclass ([#1568](https://github.com/A-Guy-educ/A-Guy-Web/pull/1568)) — @aguyshayb
- feat: Add the saved notebook to Ask page PDF uploads ([#1567](https://github.com/A-Guy-educ/A-Guy-Web/pull/1567)) — @aguyshayb
## [v0.62.0] - 2026-11-04

- chore: Release v0.62.0 ([#1565](https://github.com/A-Guy-educ/A-Guy-Web/pull/1565)) — @aguyshayb
- feat(graphics): Color point labels to match their dot ([#1564](https://github.com/A-Guy-educ/A-Guy-Web/pull/1564)) — @aguyshayb
- fix: Never let an account inherit browser data that is not its own ([#1563](https://github.com/A-Guy-educ/A-Guy-Web/pull/1563)) — @aguyshayb
- fix: Restore lesson-content answers from the server on lesson load ([#1562](https://github.com/A-Guy-educ/A-Guy-Web/pull/1562)) — @aguyshayb
- feat: Save exam dates on the server per student ([#1560](https://github.com/A-Guy-educ/A-Guy-Web/pull/1560)) — @aguyshayb
- feat: Save lesson and exercise progress on the server per student ([#1559](https://github.com/A-Guy-educ/A-Guy-Web/pull/1559)) — @aguyshayb
- fix: Show token usage alert above the lesson workspace ([#1557](https://github.com/A-Guy-educ/A-Guy-Web/pull/1557)) — @aguyshayb
- feat: Scope browser storage to the signed-in user (shared school computers) ([#1554](https://github.com/A-Guy-educ/A-Guy-Web/pull/1554)) — @aguyshayb
- fix: Keep RTL notebook cuts aligned and attach cuts to chat ([#1552](https://github.com/A-Guy-educ/A-Guy-Web/pull/1552)) — @aguyshayb
- feat: Triple scroll view outer gutter on desktop ([#1551](https://github.com/A-Guy-educ/A-Guy-Web/pull/1551)) — @aguyshayb
- feat: Snap held circles and ovals in the lesson notebook ([#1553](https://github.com/A-Guy-educ/A-Guy-Web/pull/1553)) — @aguyshayb
## [v0.61.0] - 2026-11-04

- promote: dev -> main (v0.61.0) ([#1556](https://github.com/A-Guy-educ/A-Guy-Web/pull/1556)) — @aguyshayb
- chore: Release v0.61.0 ([#1555](https://github.com/A-Guy-educ/A-Guy-Web/pull/1555)) — @aguyshayb
- fix: Stop Apple Pencil long-press selection in the lesson notebook ([#1549](https://github.com/A-Guy-educ/A-Guy-Web/pull/1549)) — @aguyshayb
- feat: Add saved lesson notebook with cut-from-material ([#1548](https://github.com/A-Guy-educ/A-Guy-Web/pull/1548)) — @aguyshayb
- feat(graphics): Honor authored font size on axis point labels ([#1547](https://github.com/A-Guy-educ/A-Guy-Web/pull/1547)) — @aguyshayb
- feat: Widen scroll view page margins 50% on desktop ([#1546](https://github.com/A-Guy-educ/A-Guy-Web/pull/1546)) — @aguyshayb
## [v0.60.0] - 2026-11-02

- promote: dev -> main (v0.60.0) ([#1545](https://github.com/A-Guy-educ/A-Guy-Web/pull/1545)) — @aguyshayb
- chore: Release v0.60.0 ([#1544](https://github.com/A-Guy-educ/A-Guy-Web/pull/1544)) — @aguyshayb
- feat: Open purchase consent inside the chosen tier card ([#1543](https://github.com/A-Guy-educ/A-Guy-Web/pull/1543)) — @aguyshayb
- feat: Grant school students the basic tier on /join ([#1542](https://github.com/A-Guy-educ/A-Guy-Web/pull/1542)) — @aguyshayb
- feat: Save name and phone from /join onto the student's user ([#1541](https://github.com/A-Guy-educ/A-Guy-Web/pull/1541)) — @aguyshayb
- feat: Add B2B/B2C segment to dashboard metrics ([#1540](https://github.com/A-Guy-educ/A-Guy-Web/pull/1540)) — @aguyshayb
- feat: Render lesson content blocks in chat and scroll views ([#1530](https://github.com/A-Guy-educ/A-Guy-Web/pull/1530)) — @aguyshayb
## [v0.59.0] - 2026-11-01

- promote: dev -> main (v0.59.0) ([#1529](https://github.com/A-Guy-educ/A-Guy-Web/pull/1529)) — @aguyshayb
- chore: Release v0.59.0 ([#1528](https://github.com/A-Guy-educ/A-Guy-Web/pull/1528)) — @aguyshayb
- feat(teacher): Share the section independence classifier with the dashboard ([#1527](https://github.com/A-Guy-educ/A-Guy-Web/pull/1527)) — @aguyshayb
- fix(chat): Land on the first block after continue or skip ([#1526](https://github.com/A-Guy-educ/A-Guy-Web/pull/1526)) — @aguyshayb
- fix: Token usage alert never visible during chat ([#1525](https://github.com/A-Guy-educ/A-Guy-Web/pull/1525)) — @aguyshayb
- feat: Join a class from the CMS with Google sign-in ([#1524](https://github.com/A-Guy-educ/A-Guy-Web/pull/1524)) — @aguyshayb
- fix: Re-arm token usage alerts when the cap changes ([#1523](https://github.com/A-Guy-educ/A-Guy-Web/pull/1523)) — @aguyshayb
- fix: Record chat token usage before responding ([#1521](https://github.com/A-Guy-educ/A-Guy-Web/pull/1521)) — @aguyshayb
- feat: Return to lesson after subscribing + 50%/90% token usage alerts ([#1518](https://github.com/A-Guy-educ/A-Guy-Web/pull/1518)) — @aguyshayb
- fix(csp): Allow Blob store hosts in media-src for uploaded video ([#1519](https://github.com/A-Guy-educ/A-Guy-Web/pull/1519)) — @aguyshayb
- fix: Read lesson PDFs from Blob and never answer without them ([#1517](https://github.com/A-Guy-educ/A-Guy-Web/pull/1517)) — @aguyshayb
- chore(deps): Pin node-forge to 1.4.1 or later to clear high audit advisories ([#1520](https://github.com/A-Guy-educ/A-Guy-Web/pull/1520)) — @aguyshayb
## [v0.58.1] - 2026-10-29

- promote: dev -> main (v0.58.1) ([#1516](https://github.com/A-Guy-educ/A-Guy-Web/pull/1516)) — @aguyshayb
- chore: Release v0.58.1 ([#1515](https://github.com/A-Guy-educ/A-Guy-Web/pull/1515)) — @aguyshayb
- fix(chat): Stack given-data sketches below their text on mobile ([#1514](https://github.com/A-Guy-educ/A-Guy-Web/pull/1514)) — @aguyshayb
- fix(chat): Stack geometry/axis sketches below their text on mobile ([#1513](https://github.com/A-Guy-educ/A-Guy-Web/pull/1513)) — @aguyshayb
## [v0.58.0] - 2026-10-28

- promote: dev -> main (v0.58.0) ([#1512](https://github.com/A-Guy-educ/A-Guy-Web/pull/1512)) — @aguyshayb
- chore: Release v0.58.0 ([#1511](https://github.com/A-Guy-educ/A-Guy-Web/pull/1511)) — @aguyshayb
- fix: Stop JSXGraph event handling on non-interactive boards ([#1510](https://github.com/A-Guy-educ/A-Guy-Web/pull/1510)) — @aguyshayb
- feat: Widen spacing around chat view sections ([#1509](https://github.com/A-Guy-educ/A-Guy-Web/pull/1509)) — @aguyshayb
- feat: Highlight the active section badge in chat view ([#1508](https://github.com/A-Guy-educ/A-Guy-Web/pull/1508)) — @aguyshayb
- feat: Honor the interactive flag on axis and geometry specs ([#1507](https://github.com/A-Guy-educ/A-Guy-Web/pull/1507)) — @aguyshayb
- promote: dev -> main (v0.57.0) ([#1506](https://github.com/A-Guy-educ/A-Guy-Web/pull/1506)) — @aguyshayb
- feat: Ship Product Health spec v0.4 on a per-visit dwell log ([#1504](https://github.com/A-Guy-educ/A-Guy-Web/pull/1504)) — @aguyshayb
- fix: Match exercise graph rendering to admin editor ([#1503](https://github.com/A-Guy-educ/A-Guy-Web/pull/1503)) — @aguyshayb
- fix: Increase scroll view line spacing instead of block gap ([#1502](https://github.com/A-Guy-educ/A-Guy-Web/pull/1502)) — @aguyshayb
- feat: Hide notebook on phones, tighten mobile course page, widen scroll view ([#1501](https://github.com/A-Guy-educ/A-Guy-Web/pull/1501)) — @aguyshayb
- fix: Detect and guard tutor replies when the lesson PDF fails to load ([#1498](https://github.com/A-Guy-educ/A-Guy-Web/pull/1498)) — @aguyshayb
- promote: dev -> main (v0.56.0) ([#1497](https://github.com/A-Guy-educ/A-Guy-Web/pull/1497)) — @aguyshayb
- chore: Release v0.56.0 ([#1496](https://github.com/A-Guy-educ/A-Guy-Web/pull/1496)) — @aguyshayb
- chore(deps-dev): Bump @commitlint/config-conventional from 20.5.0 to 21.2.4 ([#1487](https://github.com/A-Guy-educ/A-Guy-Web/pull/1487)) — @dependabot[bot]
- chore(deps-dev): Bump @commitlint/cli from 20.5.0 to 21.2.4 ([#1489](https://github.com/A-Guy-educ/A-Guy-Web/pull/1489)) — @dependabot[bot]
- chore(deps-dev): Bump the dev-dependencies group across 1 directory with 2 updates ([#1483](https://github.com/A-Guy-educ/A-Guy-Web/pull/1483)) — @dependabot[bot]
- chore(ai-docs): Refresh indexes ([#1475](https://github.com/A-Guy-educ/A-Guy-Web/pull/1475)) — @github-actions[bot]
- chore(deps): Bump the prod-dependencies group with 28 updates ([#1484](https://github.com/A-Guy-educ/A-Guy-Web/pull/1484)) — @dependabot[bot]
- chore(docs): fix broken internal links ([#1476](https://github.com/A-Guy-educ/A-Guy-Web/pull/1476)) — @github-actions[bot]
- revert: Restore production OG image ([#1495](https://github.com/A-Guy-educ/A-Guy-Web/pull/1495)) — @aguyshayb
- feat: Brand tagline on every link preview and bolder OG logo ([#1490](https://github.com/A-Guy-educ/A-Guy-Web/pull/1490)) — @aguyshayb
- fix: Fit OG logo inside WhatsApp square crop ([#1482](https://github.com/A-Guy-educ/A-Guy-Web/pull/1482)) — @aguyshayb
- fix: Respect inside position for angle labels ([#1481](https://github.com/A-Guy-educ/A-Guy-Web/pull/1481)) — @aguyshayb
- revert: Undo angle label fix pushed directly to dev ([#1480](https://github.com/A-Guy-educ/A-Guy-Web/pull/1480)) — @aguyshayb
- fix: Flip sketches and graphs for dark mode ([#1479](https://github.com/A-Guy-educ/A-Guy-Web/pull/1479)) — @aguyshayb
- fix: Legible accent colors in dark mode ([#1478](https://github.com/A-Guy-educ/A-Guy-Web/pull/1478)) — @aguyshayb
- feat: Tier-lock upgrade card, scroll-view gate, OG preview and angle markers ([#1477](https://github.com/A-Guy-educ/A-Guy-Web/pull/1477)) — @aguyshayb
## [v0.55.0] - 2026-10-25

- promote: dev -> main (v0.55.0) ([#1474](https://github.com/A-Guy-educ/A-Guy-Web/pull/1474)) — @aguyshayb
- chore: Release v0.55.0 ([#1473](https://github.com/A-Guy-educ/A-Guy-Web/pull/1473)) — @aguyshayb
- feat: Split content locks into learning and practice/exam switches ([#1472](https://github.com/A-Guy-educ/A-Guy-Web/pull/1472)) — @aguyshayb
- test: Make CI-audit and prompt-file specs tolerate CRLF checkouts ([#1471](https://github.com/A-Guy-educ/A-Guy-Web/pull/1471)) — @aguyshayb
- feat: Capture question attempts and add teacher class progress API ([#1470](https://github.com/A-Guy-educ/A-Guy-Web/pull/1470)) — @aguyshayb
- feat: Stack prompt, sketch, answer on mobile chat view ([#1469](https://github.com/A-Guy-educ/A-Guy-Web/pull/1469)) — @aguyshayb
- feat: Add per-period guest sessions and conversions to dashboard metrics ([#1468](https://github.com/A-Guy-educ/A-Guy-Web/pull/1468)) — @aguyshayb
- refactor: Split tier enforcement into spending and content-lock switches ([#1467](https://github.com/A-Guy-educ/A-Guy-Web/pull/1467)) — @aguyshayb
- feat: Add guest landing, onboarding funnel and bot insights ([#1465](https://github.com/A-Guy-educ/A-Guy-Web/pull/1465)) — @aguyshayb
- fix(deps): Patch Next.js RCE and other new audit advisories ([#1466](https://github.com/A-Guy-educ/A-Guy-Web/pull/1466)) — @aguyshayb
## [v0.54.0] - 2026-10-22

- promote: dev -> main (v0.54.0) ([#1464](https://github.com/A-Guy-educ/A-Guy-Web/pull/1464)) — @aguyshayb
- chore: Release v0.54.0 ([#1463](https://github.com/A-Guy-educ/A-Guy-Web/pull/1463)) — @aguyshayb
- feat(join): Add student registration page from the product demo ([#1462](https://github.com/A-Guy-educ/A-Guy-Web/pull/1462)) — @aguyshayb
- fix(svg): Honor display size and drop fixed-height frame ([#1461](https://github.com/A-Guy-educ/A-Guy-Web/pull/1461)) — @aguyshayb
- fix(ask): Attach and persist Ask page media on mobile and refresh ([#1459](https://github.com/A-Guy-educ/A-Guy-Web/pull/1459)) — @aguyshayb
- feat(tiers): Gate free lessons by opened-lesson counter ([#1458](https://github.com/A-Guy-educ/A-Guy-Web/pull/1458)) — @aguyshayb
- fix(chat): Remove fold toggle from ChatInterface ([#1457](https://github.com/A-Guy-educ/A-Guy-Web/pull/1457)) — @aguyshayb
## [v0.53.0] - 2026-10-21

- promote: dev -> main (v0.53.0) ([#1456](https://github.com/A-Guy-educ/A-Guy-Web/pull/1456)) — @aguyshayb
- chore: Release v0.53.0 ([#1455](https://github.com/A-Guy-educ/A-Guy-Web/pull/1455)) — @aguyshayb
- fix(subscriptions): Don't treat pending bootstrap subs as current tier ([#1454](https://github.com/A-Guy-educ/A-Guy-Web/pull/1454)) — @aguyshayb
- fix(auth): Stamp default tenant on password and Google signups ([#1453](https://github.com/A-Guy-educ/A-Guy-Web/pull/1453)) — @aguyshayb
- feat(subscriptions): Chat-upgrade uses change-tier + downgrades greyed + cancelled copy ([#1452](https://github.com/A-Guy-educ/A-Guy-Web/pull/1452)) — @aguyshayb
- fix(subscriptions): Drop you-can-switch-back promise from upgrade dialog ([#1451](https://github.com/A-Guy-educ/A-Guy-Web/pull/1451)) — @aguyshayb
- feat(tiers): Remove daily AI-question cap for paid tiers ([#1450](https://github.com/A-Guy-educ/A-Guy-Web/pull/1450)) — @aguyshayb
- fix(subscriptions): Friendly toast on bootstrap 409 (active or recent-pending sub) ([#1449](https://github.com/A-Guy-educ/A-Guy-Web/pull/1449)) — @aguyshayb
- fix(upsell): Recommend advanced tier badge instead of basic ([#1448](https://github.com/A-Guy-educ/A-Guy-Web/pull/1448)) — @aguyshayb
- fix(chatview): Visible mobile margin + swap fold arrow to left/right ([#1447](https://github.com/A-Guy-educ/A-Guy-Web/pull/1447)) — @aguyshayb
- fix(chatview): Apply mobile margin + fold to the right component ([#1446](https://github.com/A-Guy-educ/A-Guy-Web/pull/1446)) — @aguyshayb
- chore(ci): Stop auto-running Kody on every PR ([#1444](https://github.com/A-Guy-educ/A-Guy-Web/pull/1444)) — @aguyshayb
- feat: Tighten chat on mobile and widen pen support ([#1443](https://github.com/A-Guy-educ/A-Guy-Web/pull/1443)) — @aguyshayb
- fix(subscriptions): Upgrade-confirm dialog + reload + change-tier routing ([#1441](https://github.com/A-Guy-educ/A-Guy-Web/pull/1441)) — @aguyshayb
- fix(subscriptions): Route existing subs to change-tier instead of bootstrap ([#1440](https://github.com/A-Guy-educ/A-Guy-Web/pull/1440)) — @aguyshayb
## [v0.52.0] - 2026-10-20

- promote: dev -> main (v0.52.0) ([#1439](https://github.com/A-Guy-educ/A-Guy-Web/pull/1439)) — @aguyshayb
- chore: Release v0.52.0 ([#1438](https://github.com/A-Guy-educ/A-Guy-Web/pull/1438)) — @aguyshayb
- fix(ask): Persist dropped media per room across remounts ([#1437](https://github.com/A-Guy-educ/A-Guy-Web/pull/1437)) — @aguyshayb
- fix(subtest): Drop upgrade-charge wiring per admin's PR #664 revert ([#1436](https://github.com/A-Guy-educ/A-Guy-Web/pull/1436)) — @aguyshayb
- fix(subtest): Wire admin PR #664 upgrade-charge response + new test prices ([#1435](https://github.com/A-Guy-educ/A-Guy-Web/pull/1435)) — @aguyshayb
- feat(billing): Gate payment on 18+/guardian + ToS consent ([#1434](https://github.com/A-Guy-educ/A-Guy-Web/pull/1434)) — @aguyshayb
- fix(ask): Render dropped file after course-composer handoff ([#1433](https://github.com/A-Guy-educ/A-Guy-Web/pull/1433)) — @aguyshayb
- feat(chat): Name the exceeded window and tier-filter the quota upsell ([#1432](https://github.com/A-Guy-educ/A-Guy-Web/pull/1432)) — @aguyshayb
- fix(tiers): Forward llmTokensDailyLimit to reconciler so admin edits stick ([#1431](https://github.com/A-Guy-educ/A-Guy-Web/pull/1431)) — @aguyshayb
- feat(chat): Format authored hint and explanation posts like AI bubbles ([#1430](https://github.com/A-Guy-educ/A-Guy-Web/pull/1430)) — @aguyshayb
- feat(subtest): Full subscribe + change-tier + cancel test matrix ([#1429](https://github.com/A-Guy-educ/A-Guy-Web/pull/1429)) — @aguyshayb
## [v0.51.0] - 2026-10-20

- promote: dev -> main (v0.51.0) ([#1428](https://github.com/A-Guy-educ/A-Guy-Web/pull/1428)) — @aguyshayb
- chore: Release v0.51.0 ([#1427](https://github.com/A-Guy-educ/A-Guy-Web/pull/1427)) — @aguyshayb
- feat(chatview): Two-click hint/explain chips with Gemini follow-up ([#1426](https://github.com/A-Guy-educ/A-Guy-Web/pull/1426)) — @aguyshayb
- feat(chatview): Format hint bubbles, draw smaller angle, unify table help UI ([#1424](https://github.com/A-Guy-educ/A-Guy-Web/pull/1424)) — @aguyshayb
- fix(users-me): Attach activeSubscription for the subscriptions UI ([#1422](https://github.com/A-Guy-educ/A-Guy-Web/pull/1422)) — @aguyshayb
- feat(footer): Drop admin-driven footer, keep hard-coded items only ([#1420](https://github.com/A-Guy-educ/A-Guy-Web/pull/1420)) — @aguyshayb
- feat(subscriptions): Cancel-subscription UI with confirmation dialog ([#1421](https://github.com/A-Guy-educ/A-Guy-Web/pull/1421)) — @aguyshayb
- fix(checkout-success): Confirm Tranzilla subscription returns via /api/users/me ([#1419](https://github.com/A-Guy-educ/A-Guy-Web/pull/1419)) — @aguyshayb
- feat(legal): Add Hebrew terms of service page and footer link ([#1418](https://github.com/A-Guy-educ/A-Guy-Web/pull/1418)) — @aguyshayb
- chore(deps-dev): Bump jsdom from 26.1.0 to 30.1.3 ([#1409](https://github.com/A-Guy-educ/A-Guy-Web/pull/1409)) — @dependabot[bot]
- chore(deps): Bump dotenv from 17.4.2 to 18.0.8 ([#1410](https://github.com/A-Guy-educ/A-Guy-Web/pull/1410)) — @dependabot[bot]
- chore(deps-dev): Bump @testcontainers/mongodb from 11.11.0 to 12.2.1 ([#1413](https://github.com/A-Guy-educ/A-Guy-Web/pull/1413)) — @dependabot[bot]
- chore(deps): Bump nanoid from 5.1.16 to 6.0.2 ([#1407](https://github.com/A-Guy-educ/A-Guy-Web/pull/1407)) — @dependabot[bot]
- chore(deps): Bump framer-motion from 13.5.1 to 14.3.0 ([#1415](https://github.com/A-Guy-educ/A-Guy-Web/pull/1415)) — @dependabot[bot]
- chore(deps-dev): Bump the dev-dependencies group with 6 updates ([#1406](https://github.com/A-Guy-educ/A-Guy-Web/pull/1406)) — @dependabot[bot]
- chore(docs): fix broken internal links ([#1381](https://github.com/A-Guy-educ/A-Guy-Web/pull/1381)) — @github-actions[bot]
- chore(ai-docs): Refresh indexes ([#1379](https://github.com/A-Guy-educ/A-Guy-Web/pull/1379)) — @github-actions[bot]
- feat: Ask PDF full-page, wider chat view, drop-to-ask, daily token infra ([#1405](https://github.com/A-Guy-educ/A-Guy-Web/pull/1405)) — @aguyshayb
- feat(help-system): Two-click hint/solution flow with Gemini follow-up ([#1416](https://github.com/A-Guy-educ/A-Guy-Web/pull/1416)) — @aguyshayb
## [v0.50.0] - 2026-10-18

- promote: dev -> main (v0.50.0) ([#1404](https://github.com/A-Guy-educ/A-Guy-Web/pull/1404)) — @aguyshayb
- chore: Release v0.50.0 ([#1403](https://github.com/A-Guy-educ/A-Guy-Web/pull/1403)) — @aguyshayb
- fix(brand): Bump icon URL to ?v=2 to force refetch past stuck caches ([#1402](https://github.com/A-Guy-educ/A-Guy-Web/pull/1402)) — @aguyshayb
- fix: Tier copy revert, chat offer namespace, lesson grid ([#1401](https://github.com/A-Guy-educ/A-Guy-Web/pull/1401)) — @aguyshayb
- fix(brand): Regenerate favicon.ico and drop immutable cache on icon routes ([#1400](https://github.com/A-Guy-educ/A-Guy-Web/pull/1400)) — @aguyshayb
- feat: Match plan copy, chat upsell + lesson-list polish ([#1399](https://github.com/A-Guy-educ/A-Guy-Web/pull/1399)) — @aguyshayb
- fix(brand): Use the clean telescope paths in favicon.svg ([#1398](https://github.com/A-Guy-educ/A-Guy-Web/pull/1398)) — @aguyshayb
- feat(brand): Use full Aguy logo in OG preview ([#1397](https://github.com/A-Guy-educ/A-Guy-Web/pull/1397)) — @aguyshayb
- feat(graphics): Fixed-height 330px sketch sizing with container-relative width ([#1396](https://github.com/A-Guy-educ/A-Guy-Web/pull/1396)) — @aguyshayb
- fix: Gate chat-view exercises behind the welcome bubble ([#1395](https://github.com/A-Guy-educ/A-Guy-Web/pull/1395)) — @aguyshayb
- fix: lesson intro sentence spacing, chat view welcome, dev OG preview ([#1394](https://github.com/A-Guy-educ/A-Guy-Web/pull/1394)) — @aguyshayb
- feat: polish OG preview, chat welcome, lesson spacing, privacy page, footer ([#1393](https://github.com/A-Guy-educ/A-Guy-Web/pull/1393)) — @aguyshayb
## [v0.49.0] - 2026-10-16

- promote: dev -> main (v0.49.0) ([#1392](https://github.com/A-Guy-educ/A-Guy-Web/pull/1392)) — @aguyshayb
- chore: Release v0.49.0 ([#1391](https://github.com/A-Guy-educ/A-Guy-Web/pull/1391)) — @aguyshayb
- feat(subtest): Rewire to admin bootstrap with basic.test offer ([#1390](https://github.com/A-Guy-educ/A-Guy-Web/pull/1390)) — @aguyshayb
- feat(subscriptions): Wire real subscription bootstrap + cancel to admin ([#1389](https://github.com/A-Guy-educ/A-Guy-Web/pull/1389)) — @aguyshayb
- feat(subscriptions): Add /subtest smoke-test page at 1 ILS ([#1388](https://github.com/A-Guy-educ/A-Guy-Web/pull/1388)) — @aguyshayb
- feat: Surface chat-view lesson progress on the course roadmap ([#1387](https://github.com/A-Guy-educ/A-Guy-Web/pull/1387)) — @aguyshayb
- fix(subscriptions): Keep only Tranzilla button, label it Continue ([#1386](https://github.com/A-Guy-educ/A-Guy-Web/pull/1386)) — @aguyshayb
- feat: Render multi-select MCQ in chat-native bubble ([#1385](https://github.com/A-Guy-educ/A-Guy-Web/pull/1385)) — @aguyshayb
- fix: Show progress ring on course lesson rows and hide empty chapters ([#1384](https://github.com/A-Guy-educ/A-Guy-Web/pull/1384)) — @aguyshayb
- chore(subscriptions): Drop unused intro-pricing scaffolding ([#1383](https://github.com/A-Guy-educ/A-Guy-Web/pull/1383)) — @aguyshayb
- feat: Simplify course lesson roadmap filters and surface progress ([#1382](https://github.com/A-Guy-educ/A-Guy-Web/pull/1382)) — @aguyshayb
- feat: Render sibling sketch blocks inline in ChatView bubbles ([#1380](https://github.com/A-Guy-educ/A-Guy-Web/pull/1380)) — @aguyshayb
- feat: Render question sketches in ChatView bubbles ([#1378](https://github.com/A-Guy-educ/A-Guy-Web/pull/1378)) — @aguyshayb
## [v0.48.0] - 2026-10-14

- promote: dev -> main (v0.48.0) ([#1377](https://github.com/A-Guy-educ/A-Guy-Web/pull/1377)) — @aguyshayb
- chore: Release v0.48.0 ([#1376](https://github.com/A-Guy-educ/A-Guy-Web/pull/1376)) — @aguyshayb
- feat: Add Tranzilla hosted-checkout alongside PayPal ([#1375](https://github.com/A-Guy-educ/A-Guy-Web/pull/1375)) — @aguyshayb
- fix: Widen scroll view and normalize every svg sibling ([#1374](https://github.com/A-Guy-educ/A-Guy-Web/pull/1374)) — @aguyshayb
- fix: Revert scroll-view card width to 794px to stop SVG overflow ([#1373](https://github.com/A-Guy-educ/A-Guy-Web/pull/1373)) — @aguyshayb
- fix: Show lesson topic on intro and refresh last-accessed on view ([#1372](https://github.com/A-Guy-educ/A-Guy-Web/pull/1372)) — @aguyshayb
- chore(deps-dev): Bump the dev-dependencies group with 5 updates ([#1357](https://github.com/A-Guy-educ/A-Guy-Web/pull/1357)) — @dependabot[bot]
- chore(deps): Bump peter-evans/create-pull-request from 7 to 8 ([#1367](https://github.com/A-Guy-educ/A-Guy-Web/pull/1367)) — @dependabot[bot]
- chore(deps): Bump actions/cache from 5 to 6 ([#1368](https://github.com/A-Guy-educ/A-Guy-Web/pull/1368)) — @dependabot[bot]
- chore(deps): Bump actions/setup-node from 4 to 7 ([#1369](https://github.com/A-Guy-educ/A-Guy-Web/pull/1369)) — @dependabot[bot]
- chore(deps): Bump actions/checkout from 4 to 7 ([#1370](https://github.com/A-Guy-educ/A-Guy-Web/pull/1370)) — @dependabot[bot]
- fix: Polish math sizing, lesson intro, and course status card ([#1371](https://github.com/A-Guy-educ/A-Guy-Web/pull/1371)) — @aguyshayb
## [v0.47.1] - 2026-10-12

- promote: dev -> main (v0.47.1) ([#1356](https://github.com/A-Guy-educ/A-Guy-Web/pull/1356)) — @aguyshayb
- chore: Release v0.47.1 ([#1355](https://github.com/A-Guy-educ/A-Guy-Web/pull/1355)) — @aguyshayb
- fix(notebook): Fold just hides (debounced resize) + grid matches chat-view ([#1354](https://github.com/A-Guy-educ/A-Guy-Web/pull/1354)) — @aguyshayb
- fix(notebook): Snapshot + restore pen canvas across fold ([#1353](https://github.com/A-Guy-educ/A-Guy-Web/pull/1353)) — @aguyshayb
- fix(notebook): Grid uses --foreground + check button on media tab + revert pen default ([#1352](https://github.com/A-Guy-educ/A-Guy-Web/pull/1352)) — @aguyshayb
## [v0.47.0] - 2026-10-12

- promote: dev -> main (v0.47.0) ([#1351](https://github.com/A-Guy-educ/A-Guy-Web/pull/1351)) — @aguyshayb
- chore: Release v0.47.0 ([#1350](https://github.com/A-Guy-educ/A-Guy-Web/pull/1350)) — @aguyshayb
- fix(notebook): Fold-persistence + bolder grid + align media defaults ([#1349](https://github.com/A-Guy-educ/A-Guy-Web/pull/1349)) — @aguyshayb
- fix: Route course-page tier-locked rows to /subscriptions too ([#1348](https://github.com/A-Guy-educ/A-Guy-Web/pull/1348)) — @aguyshayb
- feat(ask): PDF uploads use floating notebook with check button ([#1347](https://github.com/A-Guy-educ/A-Guy-Web/pull/1347)) — @aguyshayb
- fix: Promote inline math with fractions or stacked structure to own row ([#1346](https://github.com/A-Guy-educ/A-Guy-Web/pull/1346)) — @aguyshayb
- fix: Point chatview quota upgrade CTA to /subscriptions ([#1345](https://github.com/A-Guy-educ/A-Guy-Web/pull/1345)) — @aguyshayb
- fix: Route tier-locked CTAs to /subscriptions instead of /products ([#1344](https://github.com/A-Guy-educ/A-Guy-Web/pull/1344)) — @aguyshayb
- feat(ask): PDF notebook check + math-grid in doodle pen mode ([#1343](https://github.com/A-Guy-educ/A-Guy-Web/pull/1343)) — @aguyshayb
- fix(subscriptions): Hand tier capture to admin webhook, store tierSlug top-level ([#1342](https://github.com/A-Guy-educ/A-Guy-Web/pull/1342)) — @aguyshayb
- fix(subscriptions): Hide free CTA for paid users, drop fair-use copy ([#1341](https://github.com/A-Guy-educ/A-Guy-Web/pull/1341)) — @aguyshayb
- fix: Drop forced name label from Point tool ([#1340](https://github.com/A-Guy-educ/A-Guy-Web/pull/1340)) — @aguyshayb
- feat(subscriptions): Add tier subscription page with PayPal ([#1339](https://github.com/A-Guy-educ/A-Guy-Web/pull/1339)) — @aguyshayb
- fix(renderer): Bump geometry point-label default font to 15 (mirror Admin #572) ([#1338](https://github.com/A-Guy-educ/A-Guy-Web/pull/1338)) — @aguyshayb
## [v0.46.0] - 2026-10-12

- promote: dev -> main (v0.46.0) ([#1337](https://github.com/A-Guy-educ/A-Guy-Web/pull/1337)) — @aguyshayb
- chore: Release v0.46.0 ([#1336](https://github.com/A-Guy-educ/A-Guy-Web/pull/1336)) — @aguyshayb
- fix: Inline chat TTS in all views, move exercise badge to given-data ([#1335](https://github.com/A-Guy-educ/A-Guy-Web/pull/1335)) — @aguyshayb
- fix: Chatview polish — TTS alignment, section/exercise badges, MCQ math spacing ([#1334](https://github.com/A-Guy-educ/A-Guy-Web/pull/1334)) — @aguyshayb
- fix: Rename chatview free-response submit button to Check ([#1333](https://github.com/A-Guy-educ/A-Guy-Web/pull/1333)) — @aguyshayb
- fix: Open answer-box picker upwards ([#1332](https://github.com/A-Guy-educ/A-Guy-Web/pull/1332)) — @aguyshayb
- chore: Seed llmTokensLimit on Web signup to match Admin schema default ([#1331](https://github.com/A-Guy-educ/A-Guy-Web/pull/1331)) — @aguyshayb
- feat: Unify + menu, add Point tool, swap Send icon per demo ([#1330](https://github.com/A-Guy-educ/A-Guy-Web/pull/1330)) — @aguyshayb
- fix: Scale facts dropdown contents and swap pill icon to envelope ([#1329](https://github.com/A-Guy-educ/A-Guy-Web/pull/1329)) — @aguyshayb
- feat: Chatview summary card next-lesson CTA + skip-count regression coverage ([#1328](https://github.com/A-Guy-educ/A-Guy-Web/pull/1328)) — @aguyshayb
- feat: Chatview chat styles, contact-us tab, smaller facts pill ([#1327](https://github.com/A-Guy-educ/A-Guy-Web/pull/1327)) — @aguyshayb
- fix: Chatview summary card — stale stats, dead review button, finish route ([#1326](https://github.com/A-Guy-educ/A-Guy-Web/pull/1326)) — @aguyshayb
- fix: Default media doodle notebook to text mode ([#1325](https://github.com/A-Guy-educ/A-Guy-Web/pull/1325)) — @aguyshayb
- feat: Hierarchical math picker, RTL fix for math chips ([#1324](https://github.com/A-Guy-educ/A-Guy-Web/pull/1324)) — @aguyshayb
- feat: Add text mode to media doodle notebook ([#1323](https://github.com/A-Guy-educ/A-Guy-Web/pull/1323)) — @aguyshayb
- feat: Chatview end-of-lesson summary card with outcome classification ([#1322](https://github.com/A-Guy-educ/A-Guy-Web/pull/1322)) — @aguyshayb
- feat: Math input on TipTap with math-as-atomic-chip model ([#1321](https://github.com/A-Guy-educ/A-Guy-Web/pull/1321)) — @aguyshayb
- feat: Polish media doodle notebook (resize, color feedback, chat fold icon) ([#1320](https://github.com/A-Guy-educ/A-Guy-Web/pull/1320)) — @aguyshayb
- fix: Math input toolbar binding, default mode, keyboard layout ([#1319](https://github.com/A-Guy-educ/A-Guy-Web/pull/1319)) — @aguyshayb
- feat: Doodle notebook and collapsible chat in media tab ([#1318](https://github.com/A-Guy-educ/A-Guy-Web/pull/1318)) — @aguyshayb
- feat: Inline WYSIWYG math input across chat + answer surfaces ([#1317](https://github.com/A-Guy-educ/A-Guy-Web/pull/1317)) — @aguyshayb
- fix: Narrow course-composer search haystack ([#1316](https://github.com/A-Guy-educ/A-Guy-Web/pull/1316)) — @aguyshayb
- chore: Resize tier token caps using Gemini 2.5 Flash pricing ([#1315](https://github.com/A-Guy-educ/A-Guy-Web/pull/1315)) — @aguyshayb
- fix: Chatview quota detection, review-bypass on skip-last-exercise, skipped-marker visual ([#1314](https://github.com/A-Guy-educ/A-Guy-Web/pull/1314)) — @aguyshayb
- fix: Use chapter-aware learning-lesson index for free-tier exercise gate ([#1313](https://github.com/A-Guy-educ/A-Guy-Web/pull/1313)) — @aguyshayb
- feat: Chatview focused end-of-lesson review ([#1312](https://github.com/A-Guy-educ/A-Guy-Web/pull/1312)) — @aguyshayb
- feat: Chatview open-answer AI validation with self-compare fallback ([#1311](https://github.com/A-Guy-educ/A-Guy-Web/pull/1311)) — @aguyshayb
- feat: Chatview skipped-section marker and quota-exhausted card ([#1310](https://github.com/A-Guy-educ/A-Guy-Web/pull/1310)) — @aguyshayb
- feat: Chatview 3-option MCQ retry with teacher hint ([#1307](https://github.com/A-Guy-educ/A-Guy-Web/pull/1307)) — @aguyshayb
- feat: Chatview teacher AI correction with the student's wrong choice ([#1306](https://github.com/A-Guy-educ/A-Guy-Web/pull/1306)) — @aguyshayb
- feat: Chatview canned correct-answer responses and skip-exercise chip ([#1305](https://github.com/A-Guy-educ/A-Guy-Web/pull/1305)) — @aguyshayb
- fix: Make tier kill switch readable from client bundle ([#1304](https://github.com/A-Guy-educ/A-Guy-Web/pull/1304)) — @aguyshayb
- Cap chat-view exercises for free tier with upgrade bubble ([#1303](https://github.com/A-Guy-educ/A-Guy-Web/pull/1303)) — @aguyshayb
- feat: Finish Phase 2 tier gating (exercise lock, per-tier chat quota, UX) ([#1302](https://github.com/A-Guy-educ/A-Guy-Web/pull/1302)) — @aguyshayb
- feat: Wire tier content gates into lesson/practice/exam row lists ([#1301](https://github.com/A-Guy-educ/A-Guy-Web/pull/1301)) — @aguyshayb
- fix: Fix tier LLM token cap and make reconciler seed-only ([#1300](https://github.com/A-Guy-educ/A-Guy-Web/pull/1300)) — @aguyshayb
- feat: Add tier system mirror with enforcement kill switch ([#1299](https://github.com/A-Guy-educ/A-Guy-Web/pull/1299)) — @aguyshayb
- Cycle chat-view pill between lesson name and exercise progress ([#1298](https://github.com/A-Guy-educ/A-Guy-Web/pull/1298)) — @aguyshayb
## [v0.45.0] - 2026-10-06

- promote: dev -> main (v0.45.0) ([#1297](https://github.com/A-Guy-educ/A-Guy-Web/pull/1297)) — @aguyshayb
- chore: Release v0.45.0 ([#1296](https://github.com/A-Guy-educ/A-Guy-Web/pull/1296)) — @aguyshayb
- Use per-item padding instead of gap for math-only MCQ spacing ([#1295](https://github.com/A-Guy-educ/A-Guy-Web/pull/1295)) — @aguyshayb
- fix: Expand ask page PDFs to fill the full primary pane ([#1294](https://github.com/A-Guy-educ/A-Guy-Web/pull/1294)) — @aguyshayb
- Bump math 1.5x and widen math-only MCQ gap to a visible step ([#1293](https://github.com/A-Guy-educ/A-Guy-Web/pull/1293)) — @aguyshayb
- fix: Give ask page PDFs a full-height reading area ([#1292](https://github.com/A-Guy-educ/A-Guy-Web/pull/1292)) — @aguyshayb
- Only function definitions get the bigger inline math size ([#1291](https://github.com/A-Guy-educ/A-Guy-Web/pull/1291)) — @aguyshayb
- Realign short math to text size and widen worksheet MCQ math-only gap ([#1290](https://github.com/A-Guy-educ/A-Guy-Web/pull/1290)) — @aguyshayb
- Lesson view chrome, labels, search and MCQ polish ([#1287](https://github.com/A-Guy-educ/A-Guy-Web/pull/1287)) — @aguyshayb
- fix: Resolve raw-ObjectId media refs in lesson chat context ([#1289](https://github.com/A-Guy-educ/A-Guy-Web/pull/1289)) — @aguyshayb
- promote: dev -> main (v0.44.0) ([#1285](https://github.com/A-Guy-educ/A-Guy-Web/pull/1285)) — @aguyshayb
- chore: Release v0.44.0 ([#1284](https://github.com/A-Guy-educ/A-Guy-Web/pull/1284)) — @aguyshayb
- fix(deps): Pin katex back to 0.16 after a 0.19 bump re-broke sizing ([#1283](https://github.com/A-Guy-educ/A-Guy-Web/pull/1283)) — @aguyshayb
- Revert PR #1280 + swap share order next to start button ([#1281](https://github.com/A-Guy-educ/A-Guy-Web/pull/1281)) — @aguyshayb
- fix: Swap chat-view reset and back controls ([#1282](https://github.com/A-Guy-educ/A-Guy-Web/pull/1282)) — @aguyshayb
- fix: Flip lesson-row share to opposite end + render f(x) as math ([#1280](https://github.com/A-Guy-educ/A-Guy-Web/pull/1280)) — @aguyshayb
- chore(deps): Bump framer-motion from 12.38.0 to 13.5.0 ([#1276](https://github.com/A-Guy-educ/A-Guy-Web/pull/1276)) — @dependabot[bot]
- chore(deps): Bump openai from 4.104.0 to 7.27.0 ([#1274](https://github.com/A-Guy-educ/A-Guy-Web/pull/1274)) — @dependabot[bot]
- chore(deps-dev): Bump @testing-library/jest-dom from 6.9.1 to 7.0.1 ([#1271](https://github.com/A-Guy-educ/A-Guy-Web/pull/1271)) — @dependabot[bot]
- chore(deps): Bump the prod-dependencies group with 7 updates ([#1270](https://github.com/A-Guy-educ/A-Guy-Web/pull/1270)) — @dependabot[bot]
- fix: Stream ask-uploaded PDFs same-origin for the viewer iframe ([#1269](https://github.com/A-Guy-educ/A-Guy-Web/pull/1269)) — @aguyshayb
- chore(docs): fix broken internal links ([#1268](https://github.com/A-Guy-educ/A-Guy-Web/pull/1268)) — @github-actions[bot]
- fix: Keep ask tab on course page and show uploaded PDF preview ([#1267](https://github.com/A-Guy-educ/A-Guy-Web/pull/1267)) — @aguyshayb
- fix: Scope double-size math to long expressions only ([#1266](https://github.com/A-Guy-educ/A-Guy-Web/pull/1266)) — @aguyshayb
- feat: Always show chat on media tab, send PDF page context, allow PDF uploads on ask ([#1265](https://github.com/A-Guy-educ/A-Guy-Web/pull/1265)) — @aguyshayb
- chore(ai-docs): Refresh indexes ([#1264](https://github.com/A-Guy-educ/A-Guy-Web/pull/1264)) — @github-actions[bot]
- feat: Add share button to each lesson row on the course page ([#1263](https://github.com/A-Guy-educ/A-Guy-Web/pull/1263)) — @aguyshayb
- fix: Let anonymous visitors see lesson intros on mandatory courses ([#1262](https://github.com/A-Guy-educ/A-Guy-Web/pull/1262)) — @aguyshayb
## [v0.43.0] - 2026-10-04

- promote: dev -> main (v0.43.0) ([#1261](https://github.com/A-Guy-educ/A-Guy-Web/pull/1261)) — @aguyshayb
- chore: Release v0.43.0 ([#1260](https://github.com/A-Guy-educ/A-Guy-Web/pull/1260)) — @aguyshayb
- fix: Double base math font-size for legible nested scripts ([#1259](https://github.com/A-Guy-educ/A-Guy-Web/pull/1259)) — @aguyshayb
- fix: Align katex version so superscripts actually shrink ([#1258](https://github.com/A-Guy-educ/A-Guy-Web/pull/1258)) — @aguyshayb
- fix: Persist chat-native single-select and free-response answers ([#1257](https://github.com/A-Guy-educ/A-Guy-Web/pull/1257)) — @aguyshayb
- fix: Treat fractions-with-powers as compound math stacks ([#1256](https://github.com/A-Guy-educ/A-Guy-Web/pull/1256)) — @aguyshayb
- fix: Media tab PDF viewer cuts off at bottom ([#1255](https://github.com/A-Guy-educ/A-Guy-Web/pull/1255)) — @aguyshayb
- chore(deps-dev): Bump the dev-dependencies group across 1 directory with 17 updates ([#1242](https://github.com/A-Guy-educ/A-Guy-Web/pull/1242)) — @dependabot[bot]
- feat: Persist exercise answer and solved state across visits ([#1254](https://github.com/A-Guy-educ/A-Guy-Web/pull/1254)) — @aguyshayb
- chore(deps): Bump the prod-dependencies group across 1 directory with 10 updates ([#1234](https://github.com/A-Guy-educ/A-Guy-Web/pull/1234)) — @dependabot[bot]
- fix: Admin HTML math readability + anon lesson-start login prompt ([#1253](https://github.com/A-Guy-educ/A-Guy-Web/pull/1253)) — @aguyshayb
- fix: Readable inline fractions and public course content pages ([#1252](https://github.com/A-Guy-educ/A-Guy-Web/pull/1252)) — @aguyshayb
- feat: Share button, tab persistence, math stack fix ([#1249](https://github.com/A-Guy-educ/A-Guy-Web/pull/1249)) — @aguyshayb
- feat: Add sitemap, robots.txt, and OpenGraph tags for SEO ([#1250](https://github.com/A-Guy-educ/A-Guy-Web/pull/1250)) — @aguyshayb
- chore(deps): Ignore unpatched node-forge and braces advisories in pnpm audit ([#1251](https://github.com/A-Guy-educ/A-Guy-Web/pull/1251)) — @aguyshayb
## [v0.42.0] - 2026-10-01

- promote: dev -> main (v0.42.0) ([#1248](https://github.com/A-Guy-educ/A-Guy-Web/pull/1248)) — @aguyshayb
- chore: Release v0.42.0 ([#1247](https://github.com/A-Guy-educ/A-Guy-Web/pull/1247)) — @aguyshayb
- feat: Persist lesson chat progress and auto-size diagrams on mobile ([#1246](https://github.com/A-Guy-educ/A-Guy-Web/pull/1246)) — @aguyshayb
- fix: Use dir=auto on the global chat input too ([#1245](https://github.com/A-Guy-educ/A-Guy-Web/pull/1245)) — @aguyshayb
- fix: Rename lesson back button to back to home page ([#1244](https://github.com/A-Guy-educ/A-Guy-Web/pull/1244)) — @aguyshayb
- fix: Keep past chat sections answerable with scoped feedback ([#1243](https://github.com/A-Guy-educ/A-Guy-Web/pull/1243)) — @aguyshayb
- fix: Keep math like (2,3) rendering correctly in free-response inputs ([#1240](https://github.com/A-Guy-educ/A-Guy-Web/pull/1240)) — @aguyshayb
- chore: Bump transitive deps to patch high-severity CVEs ([#1241](https://github.com/A-Guy-educ/A-Guy-Web/pull/1241)) — @aguyshayb
- fix: Lesson-suggest via Gemini REST + Hebrew stem tolerance ([#1239](https://github.com/A-Guy-educ/A-Guy-Web/pull/1239)) — @aguyshayb
- feat: Replace course tab bar and search with chat composer ([#1238](https://github.com/A-Guy-educ/A-Guy-Web/pull/1238)) — @aguyshayb
## [v0.41.2] - 2026-09-29

- promote: dev -> main (v0.41.2) ([#1237](https://github.com/A-Guy-educ/A-Guy-Web/pull/1237)) — @aguyshayb
- chore: Release v0.41.2 ([#1236](https://github.com/A-Guy-educ/A-Guy-Web/pull/1236)) — @aguyshayb
- fix: Fix header chrome and rework course search ([#1235](https://github.com/A-Guy-educ/A-Guy-Web/pull/1235)) — @aguyshayb
## [v0.41.1] - 2026-09-27

- promote: dev -> main (v0.41.1) ([#1233](https://github.com/A-Guy-educ/A-Guy-Web/pull/1233)) — @aguyshayb
- chore: Release v0.41.1 ([#1232](https://github.com/A-Guy-educ/A-Guy-Web/pull/1232)) — @aguyshayb
- fix: Render question attachments in worksheet and chat views ([#1231](https://github.com/A-Guy-educ/A-Guy-Web/pull/1231)) — @aguyshayb
## [v0.41.0] - 2026-09-22

- promote: dev -> main (v0.41.0) ([#1230](https://github.com/A-Guy-educ/A-Guy-Web/pull/1230)) — @aguyshayb
- chore: Release v0.41.0 ([#1229](https://github.com/A-Guy-educ/A-Guy-Web/pull/1229)) — @aguyshayb
- fix: Scope activeUserRate denominator to users present in window ([#1228](https://github.com/A-Guy-educ/A-Guy-Web/pull/1228)) — @aguyshayb
- refactor: Reorder course page header to match demo ([#1227](https://github.com/A-Guy-educ/A-Guy-Web/pull/1227)) — @aguyshayb
- feat: Point labelVisible, lesson quick search, single sketch frame ([#1225](https://github.com/A-Guy-educ/A-Guy-Web/pull/1225)) — @aguyshayb
## [v0.40.0] - 2026-09-16

- promote: dev -> main (v0.40.0) ([#1224](https://github.com/A-Guy-educ/A-Guy-Web/pull/1224)) — @aguyshayb
- chore: Release v0.40.0 ([#1223](https://github.com/A-Guy-educ/A-Guy-Web/pull/1223)) — @aguyshayb
- feat: Honor displaySize on svg and geometry sketch blocks ([#1222](https://github.com/A-Guy-educ/A-Guy-Web/pull/1222)) — @aguyshayb
- fix: Bake SVG viewBox into markup at sanitize time ([#1221](https://github.com/A-Guy-educ/A-Guy-Web/pull/1221)) — @aguyshayb
- fix: SVG rendering — force LTR and re-expand on visibility change ([#1220](https://github.com/A-Guy-educ/A-Guy-Web/pull/1220)) — @aguyshayb
- feat: Render optional question attachment side-by-side ([#1219](https://github.com/A-Guy-educ/A-Guy-Web/pull/1219)) — @aguyshayb
- promote: dev -> main (v0.39.1) ([#1218](https://github.com/A-Guy-educ/A-Guy-Web/pull/1218)) — @aguyshayb
- chore: Release v0.39.1 ([#1217](https://github.com/A-Guy-educ/A-Guy-Web/pull/1217)) — @aguyshayb
- fix: Force square marker on non-90-degree angles ([#1216](https://github.com/A-Guy-educ/A-Guy-Web/pull/1216)) — @aguyshayb
- fix: Rebuild geometry board on resize and mirror admin angle fixes ([#1215](https://github.com/A-Guy-educ/A-Guy-Web/pull/1215)) — @aguyshayb
- promote: dev -> main (v0.39.0) ([#1214](https://github.com/A-Guy-educ/A-Guy-Web/pull/1214)) — @aguyshayb
- chore: Release v0.39.0 ([#1213](https://github.com/A-Guy-educ/A-Guy-Web/pull/1213)) — @aguyshayb
- fix: Drop redundant chat-view start card and stop clipping geometry ([#1212](https://github.com/A-Guy-educ/A-Guy-Web/pull/1212)) — @aguyshayb
- feat: Load Heebo via next/font and add AI to hero role ([#1211](https://github.com/A-Guy-educ/A-Guy-Web/pull/1211)) — @aguyshayb
- feat: Polish /start teacher cards and login modal ([#1209](https://github.com/A-Guy-educ/A-Guy-Web/pull/1209)) — @aguyshayb
- feat: Swap telescope for BrandLogo and gate bug widget to auth ([#1210](https://github.com/A-Guy-educ/A-Guy-Web/pull/1210)) — @aguyshayb
- fix: Scale SVG intrinsic width/height when expanding viewBox ([#1208](https://github.com/A-Guy-educ/A-Guy-Web/pull/1208)) — @aguyshayb
- promote: dev -> main (v0.38.0) ([#1207](https://github.com/A-Guy-educ/A-Guy-Web/pull/1207)) — @aguyshayb
- chore: Release v0.38.0 ([#1206](https://github.com/A-Guy-educ/A-Guy-Web/pull/1206)) — @aguyshayb
- fix: Remove typewriter animation on /start onboarding ([#1205](https://github.com/A-Guy-educ/A-Guy-Web/pull/1205)) — @aguyshayb
- test: Lock in day-period support for /api/dashboard-metrics ([#1204](https://github.com/A-Guy-educ/A-Guy-Web/pull/1204)) — @aguyshayb
- fix: Expand SVG viewBox to fit rendered content ([#1203](https://github.com/A-Guy-educ/A-Guy-Web/pull/1203)) — @aguyshayb
- chore(deps): bump the prod-dependencies group with 32 updates ([#1200](https://github.com/A-Guy-educ/A-Guy-Web/pull/1200)) — @dependabot[bot]
- feat: Simplify landing page to match Sep 14 mockup ([#1202](https://github.com/A-Guy-educ/A-Guy-Web/pull/1202)) — @aguyshayb
- fix: Satisfy Admin's guest-sessions validator so writes actually land ([#1201](https://github.com/A-Guy-educ/A-Guy-Web/pull/1201)) — @aguyshayb
- fix: Fire guest-session insert from middleware, not layout after() ([#1198](https://github.com/A-Guy-educ/A-Guy-Web/pull/1198)) — @aguyshayb
- feat: exclude admins from dashboard aggregations ([#1197](https://github.com/A-Guy-educ/A-Guy-Web/pull/1197)) — @aguyshayb
- fix(graphics): Remove padding around SVG blocks ([#1196](https://github.com/A-Guy-educ/A-Guy-Web/pull/1196)) — @aguyshayb
- fix: Skip auth-required checks in prod smoke when no cookie provided ([#1195](https://github.com/A-Guy-educ/A-Guy-Web/pull/1195)) — @aguyshayb
## [v0.37.0] - 2026-09-10

- promote: dev -> main (v0.37.0) ([#1194](https://github.com/A-Guy-educ/A-Guy-Web/pull/1194)) — @aguyshayb
- chore: Release v0.37.0 ([#1193](https://github.com/A-Guy-educ/A-Guy-Web/pull/1193)) — @aguyshayb
- fix: One badge per section, not per question ([#1192](https://github.com/A-Guy-educ/A-Guy-Web/pull/1192)) — @aguyshayb
- fix(graphics): Remove padding around geometry and axis boards ([#1191](https://github.com/A-Guy-educ/A-Guy-Web/pull/1191)) — @aguyshayb
- feat(graphics): 1:1 aspect + optional schema fields (Admin PR #440 sync) ([#1190](https://github.com/A-Guy-educ/A-Guy-Web/pull/1190)) — @aguyshayb
## [v0.36.0] - 2026-09-10

- promote: dev -> main (v0.36.0) ([#1189](https://github.com/A-Guy-educ/A-Guy-Web/pull/1189)) — @aguyshayb
- chore: Release v0.36.0 ([#1188](https://github.com/A-Guy-educ/A-Guy-Web/pull/1188)) — @aguyshayb
- feat: Product Health KPI slice + day period on dashboard-metrics ([#1187](https://github.com/A-Guy-educ/A-Guy-Web/pull/1187)) — @aguyshayb
- fix: Stop labeling geometry and axis blocks in scroll view ([#1186](https://github.com/A-Guy-educ/A-Guy-Web/pull/1186)) — @aguyshayb
- feat: Derive section labels from Payload section titles ([#1184](https://github.com/A-Guy-educ/A-Guy-Web/pull/1184)) — @aguyshayb
- chore: Bump next to 15.5.24 and sharp to 0.35.4 (Fast Gate CVEs) ([#1185](https://github.com/A-Guy-educ/A-Guy-Web/pull/1185)) — @aguyshayb
## [v0.35.0] - 2026-09-08

- promote: dev -> main (v0.35.0) ([#1183](https://github.com/A-Guy-educ/A-Guy-Web/pull/1183)) — @aguyshayb
- chore: Release v0.35.0 ([#1182](https://github.com/A-Guy-educ/A-Guy-Web/pull/1182)) — @aguyshayb
- feat: Wire guest-session write path for anonymous visitors ([#1181](https://github.com/A-Guy-educ/A-Guy-Web/pull/1181)) — @aguyshayb
- feat: Capture signup source and expose dashboard breakdown ([#1180](https://github.com/A-Guy-educ/A-Guy-Web/pull/1180)) — @aguyshayb
- feat: Chatview formula button inline, plus for media ([#1179](https://github.com/A-Guy-educ/A-Guy-Web/pull/1179)) — @aguyshayb
- promote: dev -> main (v0.34.6) ([#1178](https://github.com/A-Guy-educ/A-Guy-Web/pull/1178)) — @aguyaharonyair
- chore: release v0.34.6 ([#1177](https://github.com/A-Guy-educ/A-Guy-Web/pull/1177)) — @aguyaharonyair
- feat: Chat default, back-to-course label, math sizing, chat LaTeX ([#1176](https://github.com/A-Guy-educ/A-Guy-Web/pull/1176)) — @aguyshayb
## [v0.34.5] - 2026-09-06

- promote: dev -> main (v0.34.5) ([#1175](https://github.com/A-Guy-educ/A-Guy-Web/pull/1175)) — @aguyshayb
- chore: Release v0.34.5 ([#1174](https://github.com/A-Guy-educ/A-Guy-Web/pull/1174)) — @aguyshayb
- fix(csp): Allow https://vercel.com so direct Blob uploads from the chat window work ([#1173](https://github.com/A-Guy-educ/A-Guy-Web/pull/1173)) — @aguyshayb
- fix(uploads): Satisfy Admin schema validator on media, chat-asset, upload-session writes ([#1172](https://github.com/A-Guy-educ/A-Guy-Web/pull/1172)) — @aguyshayb
- fix(media): Forward Admin-owned media proxy URLs to the Admin app ([#1171](https://github.com/A-Guy-educ/A-Guy-Web/pull/1171)) — @aguyshayb
- promote: dev -> main (v0.34.4) ([#1170](https://github.com/A-Guy-educ/A-Guy-Web/pull/1170)) — @aguyaharonyair
- chore: release v0.34.4 ([#1169](https://github.com/A-Guy-educ/A-Guy-Web/pull/1169)) — @aguyaharonyair
- promote: dev -> main (v0.34.3) ([#1168](https://github.com/A-Guy-educ/A-Guy-Web/pull/1168)) — @aguyaharonyair
- chore: release v0.34.3 ([#1167](https://github.com/A-Guy-educ/A-Guy-Web/pull/1167)) — @aguyaharonyair
## [v0.34.2] - 2026-09-03

- promote: dev -> main (v0.34.2) ([#1166](https://github.com/A-Guy-educ/A-Guy-Web/pull/1166)) — @aguyshayb
- chore: Release v0.34.2 ([#1165](https://github.com/A-Guy-educ/A-Guy-Web/pull/1165)) — @aguyshayb
- chore: Restore web-release skill and slash-command ([#1164](https://github.com/A-Guy-educ/A-Guy-Web/pull/1164)) — @aguyshayb
- fix: Match exercise rich_text preamble size to question prompts ([#1163](https://github.com/A-Guy-educ/A-Guy-Web/pull/1163)) — @aguyshayb
- fix: Include non-text given-data blocks (svg, axis, geometry, etc.) ([#1161](https://github.com/A-Guy-educ/A-Guy-Web/pull/1161)) — @aguyshayb
- chore(deps): Bump fast-uri override to >=4.1.3 for Fast Gate audit ([#1162](https://github.com/A-Guy-educ/A-Guy-Web/pull/1162)) — @aguyshayb
## [v0.34.1] - 2026-09-02

- promote: dev -> main (v0.34.1) ([#1158](https://github.com/A-Guy-educ/A-Guy-Web/pull/1158)) — @aguyshayb
- chore: Release v0.34.1 ([#1157](https://github.com/A-Guy-educ/A-Guy-Web/pull/1157)) — @aguyshayb
- fix(auth): Try every payload-token cookie so a stale variant doesn't lock users out ([#1156](https://github.com/A-Guy-educ/A-Guy-Web/pull/1156)) — @aguyshayb
- chore: Release v0.34.0 ([#1154](https://github.com/A-Guy-educ/A-Guy-Web/pull/1154)) — @aguyshayb
- feat: Auto-check single-select MCQ and inline exercise given-data ([#1153](https://github.com/A-Guy-educ/A-Guy-Web/pull/1153)) — @aguyshayb
- feat: Chat-view top-row mockup corrections ([#1152](https://github.com/A-Guy-educ/A-Guy-Web/pull/1152)) — @aguyshayb
- feat: Redesign chat-view mode to floating-pill mockup ([#1151](https://github.com/A-Guy-educ/A-Guy-Web/pull/1151)) — @aguyshayb
- revert: Undo chat sidebar pill restyle ([#1150](https://github.com/A-Guy-educ/A-Guy-Web/pull/1150)) — @aguyshayb
- feat: Restyle chat view to floating pill design on mobile ([#1147](https://github.com/A-Guy-educ/A-Guy-Web/pull/1147)) — @aguyshayb
- ci: Fix failing scheduled workflows and Fast Gate audit ([#1148](https://github.com/A-Guy-educ/A-Guy-Web/pull/1148)) — @aguyshayb
- feat: Gate per-block notebook on admin's showNotebook opt-in ([#1145](https://github.com/A-Guy-educ/A-Guy-Web/pull/1145)) — @aguyshayb
- feat: Attach notebook per question block; hamburger-only LessonMenu button ([#1144](https://github.com/A-Guy-educ/A-Guy-Web/pull/1144)) — @aguyshayb
- feat: Floating lesson menu replaces exercise header + tab bar ([#1143](https://github.com/A-Guy-educ/A-Guy-Web/pull/1143)) — @aguyshayb
- feat: Notebook v2 — reuse Ask-page canvas, wire Check-solution into both chats ([#1142](https://github.com/A-Guy-educ/A-Guy-Web/pull/1142)) — @aguyshayb
- promote: dev -> main (v0.33.12) ([#1141](https://github.com/A-Guy-educ/A-Guy-Web/pull/1141)) — @aguyaharonyair
- chore: release v0.33.12 ([#1140](https://github.com/A-Guy-educ/A-Guy-Web/pull/1140)) — @aguyaharonyair
- fix(tts): Bump admin settings fetch timeout to 8s for cold starts ([#1139](https://github.com/A-Guy-educ/A-Guy-Web/pull/1139)) — @aguyshayb
- feat(tts): Read voice + rate from admin tts_settings global ([#1138](https://github.com/A-Guy-educ/A-Guy-Web/pull/1138)) — @aguyshayb
- feat: Handwritten notebook demo (client-side, interactive + chat views) ([#1135](https://github.com/A-Guy-educ/A-Guy-Web/pull/1135)) — @aguyshayb
- fix(csp): Allow data: media so base64 TTS audio plays ([#1136](https://github.com/A-Guy-educ/A-Guy-Web/pull/1136)) — @aguyshayb
- fix(tts): Use he-IL-Wavenet-A (Neural2 not available for Hebrew) ([#1134](https://github.com/A-Guy-educ/A-Guy-Web/pull/1134)) — @aguyshayb
- feat(tts): Use separate GOOGLE_TTS_API_KEY for Cloud Text-to-Speech ([#1133](https://github.com/A-Guy-educ/A-Guy-Web/pull/1133)) — @aguyshayb
- feat(tts): Switch Hebrew lesson narration to Google Cloud TTS ([#1132](https://github.com/A-Guy-educ/A-Guy-Web/pull/1132)) — @aguyshayb
- promote: dev -> main (v0.33.11) ([#1131](https://github.com/A-Guy-educ/A-Guy-Web/pull/1131)) — @aguyaharonyair
- chore: release v0.33.11 ([#1130](https://github.com/A-Guy-educ/A-Guy-Web/pull/1130)) — @aguyaharonyair
- feat: Lesson view round 2 (fullscreen chrome, chat math input, LaTeX-aware checker) ([#1129](https://github.com/A-Guy-educ/A-Guy-Web/pull/1129)) — @aguyshayb
- feat: Exercise view polish (svg scaling, tts, spacing, math color, data text) ([#1128](https://github.com/A-Guy-educ/A-Guy-Web/pull/1128)) — @aguyshayb
- promote: dev -> main (v0.33.10) ([#1127](https://github.com/A-Guy-educ/A-Guy-Web/pull/1127)) — @aguyaharonyair
- chore: release v0.33.10 ([#1126](https://github.com/A-Guy-educ/A-Guy-Web/pull/1126)) — @aguyaharonyair
- promote: dev -> main (v0.33.9) ([#1125](https://github.com/A-Guy-educ/A-Guy-Web/pull/1125)) — @aguyaharonyair
- chore: release v0.33.9 ([#1124](https://github.com/A-Guy-educ/A-Guy-Web/pull/1124)) — @aguyaharonyair
- promote: dev -> main (v0.33.8) ([#1123](https://github.com/A-Guy-educ/A-Guy-Web/pull/1123)) — @aguyaharonyair
- chore: release v0.33.8 ([#1122](https://github.com/A-Guy-educ/A-Guy-Web/pull/1122)) — @aguyaharonyair
- promote: dev -> main (v0.33.7) ([#1121](https://github.com/A-Guy-educ/A-Guy-Web/pull/1121)) — @aguyaharonyair
- chore: release v0.33.7 ([#1120](https://github.com/A-Guy-educ/A-Guy-Web/pull/1120)) — @aguyaharonyair
- fix: Kill horizontal overflow on mobile ([#1119](https://github.com/A-Guy-educ/A-Guy-Web/pull/1119)) — @aguyshayb
- feat: Full-bleed mobile exercise surface with floating nav ([#1118](https://github.com/A-Guy-educ/A-Guy-Web/pull/1118)) — @aguyshayb
- feat: Boss round 2 on header, chat width, callouts, X overlap ([#1117](https://github.com/A-Guy-educ/A-Guy-Web/pull/1117)) — @aguyshayb
- promote: dev -> main (v0.33.6) ([#1116](https://github.com/A-Guy-educ/A-Guy-Web/pull/1116)) — @aguyaharonyair
- chore: release v0.33.6 ([#1115](https://github.com/A-Guy-educ/A-Guy-Web/pull/1115)) — @aguyaharonyair
- promote: dev -> main (v0.33.5) ([#1113](https://github.com/A-Guy-educ/A-Guy-Web/pull/1113)) — @aguyaharonyair
- chore: release v0.33.5 ([#1109](https://github.com/A-Guy-educ/A-Guy-Web/pull/1109)) — @aguyaharonyair
- feat: Boss round on logo, mobile chat, math, landing CTA ([#1111](https://github.com/A-Guy-educ/A-Guy-Web/pull/1111)) — @aguyshayb
- fix(users): Log the actual cause of course-state proxy 502/503 ([#1112](https://github.com/A-Guy-educ/A-Guy-Web/pull/1112)) — @aguyshayb
- promote: dev -> main (v0.33.4) ([#1108](https://github.com/A-Guy-educ/A-Guy-Web/pull/1108)) — @aguyaharonyair
- chore: release v0.33.4 ([#1107](https://github.com/A-Guy-educ/A-Guy-Web/pull/1107)) — @aguyaharonyair
- promote: dev -> main (v0.33.3) ([#1106](https://github.com/A-Guy-educ/A-Guy-Web/pull/1106)) — @aguyaharonyair
- chore: release v0.33.3 ([#1105](https://github.com/A-Guy-educ/A-Guy-Web/pull/1105)) — @aguyaharonyair
- promote: dev -> main (v0.33.2) ([#1104](https://github.com/A-Guy-educ/A-Guy-Web/pull/1104)) — @aguyaharonyair
- chore: release v0.33.2 ([#1103](https://github.com/A-Guy-educ/A-Guy-Web/pull/1103)) — @aguyaharonyair
- feat: add Teacher course management API ([#1102](https://github.com/A-Guy-educ/A-Guy-Web/pull/1102)) — @aguyaharonyair
- feat: Establish shared app platform boundary ([#1101](https://github.com/A-Guy-educ/A-Guy-Web/pull/1101)) — @aguyaharonyair
- promote: dev -> main (v0.33.1) ([#1100](https://github.com/A-Guy-educ/A-Guy-Web/pull/1100)) — @aguyaharonyair
- chore: release v0.33.1 ([#1099](https://github.com/A-Guy-educ/A-Guy-Web/pull/1099)) — @aguyaharonyair
## [v0.33.0] - 2026-08-19

- promote: dev -> main (v0.33.0) ([#1098](https://github.com/A-Guy-educ/A-Guy-Web/pull/1098)) — @aguyshayb
- chore: Release v0.33.0 ([#1097](https://github.com/A-Guy-educ/A-Guy-Web/pull/1097)) — @aguyshayb
- feat(users): Proxy course-state PATCH through Web with service token ([#1096](https://github.com/A-Guy-educ/A-Guy-Web/pull/1096)) — @aguyshayb
- chore: release v0.32.3 ([#1094](https://github.com/A-Guy-educ/A-Guy-Web/pull/1094)) — @aguyaharonyair
- feat(dashboard): Active learners per course from users.currentCourse ([#1093](https://github.com/A-Guy-educ/A-Guy-Web/pull/1093)) — @aguyshayb
- feat(users): Sync currentCourse + lastLoginAt to admin on 3 triggers ([#1092](https://github.com/A-Guy-educ/A-Guy-Web/pull/1092)) — @aguyshayb
- chore(dashboard): Token widget follow-ups (L1/L2/L3) ([#1091](https://github.com/A-Guy-educ/A-Guy-Web/pull/1091)) — @aguyshayb
- feat(dashboard): Track LLM token usage + spend cap + tokens tab (Batch B — 3 of 3) ([#1090](https://github.com/A-Guy-educ/A-Guy-Web/pull/1090)) — @aguyshayb
- feat(dashboard): Track lesson session duration + avg time per lesson and per type (Batch B — 2 of 3) ([#1089](https://github.com/A-Guy-educ/A-Guy-Web/pull/1089)) — @aguyshayb
- feat(dashboard): Track lesson opens and surface top-N in Engagement tab (Batch B — 1 of 3) ([#1086](https://github.com/A-Guy-educ/A-Guy-Web/pull/1086)) — @aguyshayb
- promote: dev -> main (v0.32.2) ([#1088](https://github.com/A-Guy-educ/A-Guy-Web/pull/1088)) — @aguyaharonyair
- chore: release v0.32.2 ([#1087](https://github.com/A-Guy-educ/A-Guy-Web/pull/1087)) — @aguyaharonyair
- feat(dashboard): Group sections into topic tabs (Users / Content / Engagement / Revenue) ([#1085](https://github.com/A-Guy-educ/A-Guy-Web/pull/1085)) — @aguyshayb
- chore(dashboard): Cleanup nits — no-store cache, dead ternary, perf caps ([#1083](https://github.com/A-Guy-educ/A-Guy-Web/pull/1083)) — @aguyshayb
- feat(dashboard): Port widgets with A-Guy-Web design system (PR-B2) ([#1082](https://github.com/A-Guy-educ/A-Guy-Web/pull/1082)) — @aguyshayb
- feat(dashboard): Add admin-gated /dashboard route with rewritten metrics API (PR-B1) ([#1081](https://github.com/A-Guy-educ/A-Guy-Web/pull/1081)) — @aguyshayb
- chore(analytics): Remove external dashboard tracking pipeline (PR-A) ([#1080](https://github.com/A-Guy-educ/A-Guy-Web/pull/1080)) — @aguyshayb
- promote: dev -> main (v0.32.1) ([#1078](https://github.com/A-Guy-educ/A-Guy-Web/pull/1078)) — @aguyaharonyair
- chore: release v0.32.1 ([#1077](https://github.com/A-Guy-educ/A-Guy-Web/pull/1077)) — @aguyaharonyair
## [v0.32.0] - 2026-08-16

- promote: dev -> main (v0.32.0) ([#1076](https://github.com/A-Guy-educ/A-Guy-Web/pull/1076)) — @aguyshayb
- chore: Release v0.32.0 ([#1075](https://github.com/A-Guy-educ/A-Guy-Web/pull/1075)) — @aguyshayb
- fix(analytics): Transform proxy payload to dashboard's expected shape ([#1074](https://github.com/A-Guy-educ/A-Guy-Web/pull/1074)) — @aguyshayb
- #1072: feat(analytics): wire event tracking to external dashboard + env… ([#1073](https://github.com/A-Guy-educ/A-Guy-Web/pull/1073)) — @aguyaharonyair
- promote: dev -> main (v0.31.8) ([#1071](https://github.com/A-Guy-educ/A-Guy-Web/pull/1071)) — @aguyaharonyair
- chore: release v0.31.8 ([#1070](https://github.com/A-Guy-educ/A-Guy-Web/pull/1070)) — @aguyaharonyair
## [v0.31.7] - 2026-08-15

- promote: dev -> main (v0.31.7) ([#1069](https://github.com/A-Guy-educ/A-Guy-Web/pull/1069)) — @aguyaharonyair
- chore: release v0.31.7 ([#1068](https://github.com/A-Guy-educ/A-Guy-Web/pull/1068)) — @aguyaharonyair
- fix: Include lesson context in chat ([#1067](https://github.com/A-Guy-educ/A-Guy-Web/pull/1067)) — @aguyaharonyair
- promote: dev -> main (v0.31.6) ([#1066](https://github.com/A-Guy-educ/A-Guy-Web/pull/1066)) — @aguyaharonyair
- chore: release v0.31.6 ([#1065](https://github.com/A-Guy-educ/A-Guy-Web/pull/1065)) — @aguyaharonyair
- promote: dev -> main (v0.31.5) ([#1064](https://github.com/A-Guy-educ/A-Guy-Web/pull/1064)) — @aguyaharonyair
- chore: release v0.31.5 ([#1063](https://github.com/A-Guy-educ/A-Guy-Web/pull/1063)) — @aguyaharonyair
- promote: dev -> main (v0.31.4) ([#1062](https://github.com/A-Guy-educ/A-Guy-Web/pull/1062)) — @aguyaharonyair
- chore: release v0.31.4 ([#1061](https://github.com/A-Guy-educ/A-Guy-Web/pull/1061)) — @aguyaharonyair
## [v0.31.3] - 2026-08-12

- promote: dev -> main (v0.31.3) ([#1060](https://github.com/A-Guy-educ/A-Guy-Web/pull/1060)) — @aguyshayb
- chore: Release v0.31.3 ([#1059](https://github.com/A-Guy-educ/A-Guy-Web/pull/1059)) — @aguyshayb
- fix: Render ::text-<token> across bold/italic markdown boundaries ([#1058](https://github.com/A-Guy-educ/A-Guy-Web/pull/1058)) — @aguyshayb
- fix: Apply ::text-<token>{} inside admin HTML blocks ([#1057](https://github.com/A-Guy-educ/A-Guy-Web/pull/1057)) — @aguyshayb
- fix: Apply ::text-<token>{} to Lexical/HTML rendered CMS pages ([#1056](https://github.com/A-Guy-educ/A-Guy-Web/pull/1056)) — @aguyshayb
- fix: Render ::text-dark-<color> and ::text-wine-red markdown tokens ([#1055](https://github.com/A-Guy-educ/A-Guy-Web/pull/1055)) — @aguyshayb
- promote: dev -> main (v0.31.2) ([#1054](https://github.com/A-Guy-educ/A-Guy-Web/pull/1054)) — @aguyaharonyair
- chore: release v0.31.2 ([#1053](https://github.com/A-Guy-educ/A-Guy-Web/pull/1053)) — @aguyaharonyair
- fix: Render ::text-<color> and ::text-size-<name> markdown tokens ([#1052](https://github.com/A-Guy-educ/A-Guy-Web/pull/1052)) — @aguyshayb
- promote: dev -> main (v0.31.1) ([#1051](https://github.com/A-Guy-educ/A-Guy-Web/pull/1051)) — @aguyaharonyair
- chore: release v0.31.1 ([#1050](https://github.com/A-Guy-educ/A-Guy-Web/pull/1050)) — @aguyaharonyair
## [v0.31.0] - 2026-08-10

- promote: dev -> main (v0.31.0) ([#1049](https://github.com/A-Guy-educ/A-Guy-Web/pull/1049)) — @aguyshayb
- chore: Release v0.31.0 ([#1048](https://github.com/A-Guy-educ/A-Guy-Web/pull/1048)) — @aguyshayb
- fix(csp): Allow blob: media sources for Piper TTS audio playback ([#1047](https://github.com/A-Guy-educ/A-Guy-Web/pull/1047)) — @aguyshayb
- feat: Prefer Piper TTS endpoint over browser voice for Hebrew narration ([#1046](https://github.com/A-Guy-educ/A-Guy-Web/pull/1046)) — @aguyshayb
- fix: Render geometricLoci in axis blocks ([#1045](https://github.com/A-Guy-educ/A-Guy-Web/pull/1045)) — @aguyshayb
- feat: Rank Hebrew TTS voices to pick the least-robotic option ([#1042](https://github.com/A-Guy-educ/A-Guy-Web/pull/1042)) — @aguyshayb
- fix: Bump nanoid to patch CVE-2026-67213 and CVE-2026-67214 ([#1043](https://github.com/A-Guy-educ/A-Guy-Web/pull/1043)) — @aguyshayb
- feat: Chat view — chat-native free-response bubble ([#1040](https://github.com/A-Guy-educ/A-Guy-Web/pull/1040)) — @aguyshayb
- feat: Chat view — stream AI responses over SSE ([#1039](https://github.com/A-Guy-educ/A-Guy-Web/pull/1039)) — @aguyshayb
- promote: dev -> main (v0.30.16) ([#1038](https://github.com/A-Guy-educ/A-Guy-Web/pull/1038)) — @aguyaharonyair
- chore: release v0.30.16 ([#1037](https://github.com/A-Guy-educ/A-Guy-Web/pull/1037)) — @aguyaharonyair
- feat: Chat view — quick-action chips (hint / explain / skip) ([#1036](https://github.com/A-Guy-educ/A-Guy-Web/pull/1036)) — @aguyshayb
- feat: Chat view — correct-answer bubble + per-exercise progress ([#1035](https://github.com/A-Guy-educ/A-Guy-Web/pull/1035)) — @aguyshayb
- feat: Chat view visual polish — flat questions + chat-native MC ([#1034](https://github.com/A-Guy-educ/A-Guy-Web/pull/1034)) — @aguyshayb
- fix: Inject current section context into every Chat-view chat request ([#1033](https://github.com/A-Guy-educ/A-Guy-Web/pull/1033)) — @aguyshayb
- feat: Chat view — section-by-section walk with feedback + auto-correction ([#1032](https://github.com/A-Guy-educ/A-Guy-Web/pull/1032)) — @aguyshayb
- feat: Rework Chat view as a reskin of the existing exercise flow ([#1031](https://github.com/A-Guy-educ/A-Guy-Web/pull/1031)) — @aguyshayb
- promote: dev -> main (v0.30.15) ([#1030](https://github.com/A-Guy-educ/A-Guy-Web/pull/1030)) — @aguyaharonyair
- chore: release v0.30.15 ([#1025](https://github.com/A-Guy-educ/A-Guy-Web/pull/1025)) — @aguyaharonyair
- feat: Fetch chat lesson script from Payload chat-lessons collection ([#1029](https://github.com/A-Guy-educ/A-Guy-Web/pull/1029)) — @aguyshayb
- fix: Honor admin-set visibleRenderers on lesson intro ([#1028](https://github.com/A-Guy-educ/A-Guy-Web/pull/1028)) — @aguyshayb
- feat: Add Chat view as a fifth lesson tab ([#1026](https://github.com/A-Guy-educ/A-Guy-Web/pull/1026)) — @aguyshayb
- chore(deps): Patch 4 high-severity transitive vulns via pnpm overrides ([#1027](https://github.com/A-Guy-educ/A-Guy-Web/pull/1027)) — @aguyshayb
- feat: Defer exercise-context AI call to student's first message ([#1024](https://github.com/A-Guy-educ/A-Guy-Web/pull/1024)) — @aguyshayb
- fix: Open formula composer in free-response answer box, reset scroll between exercises ([#1023](https://github.com/A-Guy-educ/A-Guy-Web/pull/1023)) — @aguyshayb
- fix(svg): Inject viewBox on render so uploaded SVGs scale correctly ([#1022](https://github.com/A-Guy-educ/A-Guy-Web/pull/1022)) — @aguyshayb
- promote: dev -> main (v0.30.14) ([#1021](https://github.com/A-Guy-educ/A-Guy-Web/pull/1021)) — @aguyaharonyair
- chore: release v0.30.14 ([#1020](https://github.com/A-Guy-educ/A-Guy-Web/pull/1020)) — @aguyaharonyair
- promote: dev -> main (v0.30.13) ([#1019](https://github.com/A-Guy-educ/A-Guy-Web/pull/1019)) — @aguyshayb
- chore: release v0.30.13 ([#1018](https://github.com/A-Guy-educ/A-Guy-Web/pull/1018)) — @aguyshayb
- fix: Filter expired enrollments in web-side entitlement checks ([#1017](https://github.com/A-Guy-educ/A-Guy-Web/pull/1017)) — @aguyshayb
- promote: dev -> main (v0.30.12) ([#1016](https://github.com/A-Guy-educ/A-Guy-Web/pull/1016)) — @aguyaharonyair
- chore: release v0.30.12 ([#1015](https://github.com/A-Guy-educ/A-Guy-Web/pull/1015)) — @aguyaharonyair
- promote: dev -> main (v0.30.11) ([#1014](https://github.com/A-Guy-educ/A-Guy-Web/pull/1014)) — @aguyaharonyair
- chore: release v0.30.11 ([#1013](https://github.com/A-Guy-educ/A-Guy-Web/pull/1013)) — @aguyaharonyair
- promote: dev -> main (v0.30.10) ([#1012](https://github.com/A-Guy-educ/A-Guy-Web/pull/1012)) — @aguyaharonyair
- chore: release v0.30.10 ([#1011](https://github.com/A-Guy-educ/A-Guy-Web/pull/1011)) — @aguyaharonyair
- test(e2e): Get the browser suite running again, and add a working second app ([#1010](https://github.com/A-Guy-educ/A-Guy-Web/pull/1010)) — @aharonyaircohen
- promote: dev -> main (v0.30.9) ([#1009](https://github.com/A-Guy-educ/A-Guy-Web/pull/1009)) — @aguyaharonyair
- chore: release v0.30.9 ([#1008](https://github.com/A-Guy-educ/A-Guy-Web/pull/1008)) — @aguyaharonyair
- refactor: Move all database queries out of API routes ([#1004](https://github.com/A-Guy-educ/A-Guy-Web/pull/1004)) — @aharonyaircohen
- promote: dev -> main (v0.30.8) ([#1006](https://github.com/A-Guy-educ/A-Guy-Web/pull/1006)) — @aguyaharonyair
- chore: release v0.30.8 ([#1005](https://github.com/A-Guy-educ/A-Guy-Web/pull/1005)) — @aguyaharonyair
- promote: dev -> main (v0.30.7) ([#1003](https://github.com/A-Guy-educ/A-Guy-Web/pull/1003)) — @aguyaharonyair
- chore: release v0.30.7 ([#1002](https://github.com/A-Guy-educ/A-Guy-Web/pull/1002)) — @aguyaharonyair
- promote: dev -> main (v0.30.6) ([#1001](https://github.com/A-Guy-educ/A-Guy-Web/pull/1001)) — @aguyaharonyair
- chore: release v0.30.6 ([#1000](https://github.com/A-Guy-educ/A-Guy-Web/pull/1000)) — @aguyaharonyair
- chore(lint): Keep database queries out of API routes ([#998](https://github.com/A-Guy-educ/A-Guy-Web/pull/998)) — @aharonyaircohen
- promote: dev -> main (v0.30.5) ([#997](https://github.com/A-Guy-educ/A-Guy-Web/pull/997)) — @aguyaharonyair
- chore: release v0.30.5 ([#996](https://github.com/A-Guy-educ/A-Guy-Web/pull/996)) — @aguyaharonyair
- promote: dev -> main (v0.30.4) ([#995](https://github.com/A-Guy-educ/A-Guy-Web/pull/995)) — @aguyaharonyair
- chore: release v0.30.4 ([#994](https://github.com/A-Guy-educ/A-Guy-Web/pull/994)) — @aguyaharonyair
- chore: release v0.30.3 ([#993](https://github.com/A-Guy-educ/A-Guy-Web/pull/993)) — @aguyaharonyair
- promote: dev -> main (v0.30.2) ([#992](https://github.com/A-Guy-educ/A-Guy-Web/pull/992)) — @aguyaharonyair
- chore: release v0.30.2 ([#991](https://github.com/A-Guy-educ/A-Guy-Web/pull/991)) — @aguyaharonyair
- promote: dev -> main (v0.30.1) ([#990](https://github.com/A-Guy-educ/A-Guy-Web/pull/990)) — @aguyaharonyair
- docs(architecture): Record what we share across apps ([#989](https://github.com/A-Guy-educ/A-Guy-Web/pull/989)) — @aharonyaircohen
- chore: release v0.30.1 ([#988](https://github.com/A-Guy-educ/A-Guy-Web/pull/988)) — @aguyaharonyair
- feat(auth): Shared login across sibling subdomain apps ([#985](https://github.com/A-Guy-educ/A-Guy-Web/pull/985)) — @aharonyaircohen
## [v0.30.0] - 2026-07-29

- promote: dev -> main (v0.30.0) ([#987](https://github.com/A-Guy-educ/A-Guy-Web/pull/987)) — @aguyshayb
- chore: Release v0.30.0 ([#986](https://github.com/A-Guy-educ/A-Guy-Web/pull/986)) — @aguyshayb
- fix: refresh Kody workflow launcher ([#984](https://github.com/A-Guy-educ/A-Guy-Web/pull/984)) — @aguyaharonyair
- fix: Refresh Kody workflow launcher ([#983](https://github.com/A-Guy-educ/A-Guy-Web/pull/983)) — @aharonyaircohen
- fix(checkout): Resolve success page lookup for PayPal subscription returns ([#982](https://github.com/A-Guy-educ/A-Guy-Web/pull/982)) — @aguyshayb
- feat(payments): Wire PayPal subscriptions into checkout flow ([#980](https://github.com/A-Guy-educ/A-Guy-Web/pull/980)) — @aguyshayb
- test(products): Fix checkout responsive tests after paypal-only merge ([#981](https://github.com/A-Guy-educ/A-Guy-Web/pull/981)) — @aguyshayb
- fix(ui): Yellow-tint locked lesson rows in course roadmap ([#978](https://github.com/A-Guy-educ/A-Guy-Web/pull/978)) — @aguyshayb
- feat: Show only PayPal on the product buy button ([#979](https://github.com/A-Guy-educ/A-Guy-Web/pull/979)) — @aharonyaircohen
- fix(vercel): Unignore scripts/ so build can invoke validate-env.ts ([#975](https://github.com/A-Guy-educ/A-Guy-Web/pull/975)) — @aguyshayb
- #930: Build: TypeScript and ESLint errors are silenced at build time ([#971](https://github.com/A-Guy-educ/A-Guy-Web/pull/971)) — @aguyaharonyair
- #936: Deploy: env validation never runs in CI or the build path ([#955](https://github.com/A-Guy-educ/A-Guy-Web/pull/955)) — @kodyade[bot]
- fix(ui): Restore soft yellow tint on locked lesson card CTA ([#952](https://github.com/A-Guy-educ/A-Guy-Web/pull/952)) — @aguyshayb
- #938: Cleanup: console.log statements ship in production client bundle … ([#956](https://github.com/A-Guy-educ/A-Guy-Web/pull/956)) — @kodyade[bot]
- chore(security): Bump next 15.5.18 -> 15.5.21 + format kody.yml ([#969](https://github.com/A-Guy-educ/A-Guy-Web/pull/969)) — @aguyshayb
- #932: CI: pnpm audit failures are swallowed with '|| true' ([#951](https://github.com/A-Guy-educ/A-Guy-Web/pull/951)) — @kodyade[bot]
- #935: API: unvalidated ObjectId causes unhandled 500 in chat-assets/fin… ([#950](https://github.com/A-Guy-educ/A-Guy-Web/pull/950)) — @kodyade[bot]
- #940: Security: move Gemini API key from URL query string to header ([#949](https://github.com/A-Guy-educ/A-Guy-Web/pull/949)) — @kodyade[bot]
- #933: Cleanup: delete 37 dead '410 Gone' stub API routes ([#948](https://github.com/A-Guy-educ/A-Guy-Web/pull/948)) — @kodyade[bot]
- #931: CI: coverage flag is silently ignored (test:unit -- --coverage) ([#943](https://github.com/A-Guy-educ/A-Guy-Web/pull/943)) — @kodyade[bot]
- #937: Security: replace in-memory rate limiter with durable per-user li… ([#946](https://github.com/A-Guy-educ/A-Guy-Web/pull/946)) — @kodyade[bot]
- #929: Payments: race condition can double-grant entitlements on duplica… ([#947](https://github.com/A-Guy-educ/A-Guy-Web/pull/947)) — @kodyade[bot]
- #939: Stats: streak calculation uses server timezone instead of user ti… ([#945](https://github.com/A-Guy-educ/A-Guy-Web/pull/945)) — @kodyade[bot]
- #934: Security: unescaped user input in $regex in shared Mongo query tr… ([#944](https://github.com/A-Guy-educ/A-Guy-Web/pull/944)) — @kodyade[bot]
- #928: Security: AI/paid-API endpoints are unauthenticated and unthrottl… ([#941](https://github.com/A-Guy-educ/A-Guy-Web/pull/941)) — @kodyade[bot]
- #923: Redirect logged-in users with a picked course from /home to /cour… ([#924](https://github.com/A-Guy-educ/A-Guy-Web/pull/924)) — @kodyade[bot]
- promote: dev -> main (v0.29.0) ([#922](https://github.com/A-Guy-educ/A-Guy-Web/pull/922)) — @aguyshayb
- chore: release v0.29.0 ([#921](https://github.com/A-Guy-educ/A-Guy-Web/pull/921)) — @aguyshayb
- feat(lessons): Swap scroll tab for test tab on exam lessons ([#920](https://github.com/A-Guy-educ/A-Guy-Web/pull/920)) — @aguyshayb
- fix(exercises): drop section headers, separate exercises in scroll view ([#907](https://github.com/A-Guy-educ/A-Guy-Web/pull/907)) — @aguyshayb
- feat(test-view): Single lesson-wide Check all button ([#889](https://github.com/A-Guy-educ/A-Guy-Web/pull/889)) — @aguyshayb
- #884: Add "Test" view renderer for lessons with batch answer checking ([#885](https://github.com/A-Guy-educ/A-Guy-Web/pull/885)) — @kodyade[bot]
- fix(exercises): join sections via reverse relationship ([#888](https://github.com/A-Guy-educ/A-Guy-Web/pull/888)) — @aguyshayb
- #886: 2-option MCQ buttons: click = select + check in one action ([#887](https://github.com/A-Guy-educ/A-Guy-Web/pull/887)) — @kodyade[bot]
- #881: Render 2-option MCQ as side-by-side buttons ([#882](https://github.com/A-Guy-educ/A-Guy-Web/pull/882)) — @kodyade[bot] · ⚠️ QA 2026-07-18 (#911)
- fix(exercises): render own blocks + sections with localized a/b/c headers (#880) ([#883](https://github.com/A-Guy-educ/A-Guy-Web/pull/883)) — @kodyade[bot] · ⚠️ QA 2026-07-16 (#895)
- feat(course-lessons): Redesign lessons view — chapter accordions + timeline ([#874](https://github.com/A-Guy-educ/A-Guy-Web/pull/874)) — @aguyshayb · ⚠️ QA 2026-07-15 (#877)
- #856: feat: Read sections natively on web (Task 4) ([#857](https://github.com/A-Guy-educ/A-Guy-Web/pull/857)) — @kodyade[bot] · ⚠️ QA 2026-07-14 (#865)
- feat: Track course selections in Admin from every call site ([#845](https://github.com/A-Guy-educ/A-Guy-Web/pull/845)) — @aguyshayb · ⚠️ QA 2026-07-13 (#850)
## [v0.28.0] - 2026-07-10

- promote: dev -> main (v0.28.0) ([#829](https://github.com/A-Guy-educ/A-Guy-Web/pull/829)) — @aguyshayb
- chore: sync main into dev (v2 — MERGE COMMIT ONLY, do not squash) ([#831](https://github.com/A-Guy-educ/A-Guy-Web/pull/831)) — @aguyshayb
- chore: sync main into dev to unblock v0.28.0 promotion ([#830](https://github.com/A-Guy-educ/A-Guy-Web/pull/830)) — @aguyshayb
- chore: release v0.28.0 ([#828](https://github.com/A-Guy-educ/A-Guy-Web/pull/828)) — @aguyshayb
- fix: Backport PayPal capture hotfix from main to dev ([#827](https://github.com/A-Guy-educ/A-Guy-Web/pull/827)) — @aguyshayb
- fix(footer): resolve page refs by slug when the CMS stores slug strings ([#821](https://github.com/A-Guy-educ/A-Guy-Web/pull/821)) — @aguyshayb
- fix(footer): read global from Payload's 'globals' collection ([#820](https://github.com/A-Guy-educ/A-Guy-Web/pull/820)) — @aguyshayb
- fix: Restore course landing render for paid courses ([#818](https://github.com/A-Guy-educ/A-Guy-Web/pull/818)) — @aguyshayb
- #742: Replace AGuy logo in src/brands/aguy/components/Logo.tsx with new… ([#815](https://github.com/A-Guy-educ/A-Guy-Web/pull/815)) — @kodyade[bot]
- #733: Lesson intro back button → course page (חזרה לקורס) ([#816](https://github.com/A-Guy-educ/A-Guy-Web/pull/816)) — @kodyade[bot]
- #689: [Billing] Implement automatic course entitlement grant on PayPal … ([#810](https://github.com/A-Guy-educ/A-Guy-Web/pull/810)) — @kodyade[bot]
- #125: Doc coverage: src/infra/system-events/ — Client-side pub/sub even… ([#804](https://github.com/A-Guy-educ/A-Guy-Web/pull/804)) — @kodyade[bot]
- #690: design: health sweep 2026-07-01 ([#805](https://github.com/A-Guy-educ/A-Guy-Web/pull/805)) — @kodyade[bot]
- #704: QA: #310 Add jump-to-exercise number input between prev/next arro… ([#796](https://github.com/A-Guy-educ/A-Guy-Web/pull/796)) — @kodyade[bot]
- #752: [Refactor] Unify "selected course" state behind single module ([#807](https://github.com/A-Guy-educ/A-Guy-Web/pull/807)) — @kodyade[bot]
- #747: QA: fix(lesson): Widen content page container and wrap long-NBSP … ([#799](https://github.com/A-Guy-educ/A-Guy-Web/pull/799)) — @kodyade[bot]
- #671: [UI/UX] Systemic Fix for High-Contrast Accessibility and Rich HTM… ([#812](https://github.com/A-Guy-educ/A-Guy-Web/pull/812)) — @kodyade[bot]
- #754: [Bug] Dashboard "למידה" tab shows nonexistent course "21" ([#755](https://github.com/A-Guy-educ/A-Guy-Web/pull/755)) — @kodyade[bot]
- [Payments] Grant course + feature entitlements on PayPal success (#680) ([#809](https://github.com/A-Guy-educ/A-Guy-Web/pull/809)) — @kodyade[bot]
- #757: QA: fix(lesson): Pre-render content page bodies and pass to lesso… ([#813](https://github.com/A-Guy-educ/A-Guy-Web/pull/813)) — @kodyade[bot] · ⚠️ QA 2026-07-11 (#817)
## [v0.27.0] - 2026-07-09

- promote: dev -> main (v0.27.0) ([#803](https://github.com/A-Guy-educ/A-Guy-Web/pull/803)) — @aguyshayb
- chore: release v0.27.0 ([#801](https://github.com/A-Guy-educ/A-Guy-Web/pull/801)) — @aguyshayb
- fix(footer): stop pulling MongoDB into the client bundle ([#802](https://github.com/A-Guy-educ/A-Guy-Web/pull/802)) — @aguyshayb
- #797: Footer דינמי מ-CMS עם חלון מובנה לעמודים משפטיים ([#798](https://github.com/A-Guy-educ/A-Guy-Web/pull/798)) — @kodyade[bot]
- fix(products): Responsive layout for product detail on mobile ([#795](https://github.com/A-Guy-educ/A-Guy-Web/pull/795)) — @aguyshayb
- #783: Mobile Google login after /start wizard doesn't persist session ([#786](https://github.com/A-Guy-educ/A-Guy-Web/pull/786)) — @kodyade[bot]
- #781: Remove course.pageAccessType readers ahead of Admin schema drop ([#782](https://github.com/A-Guy-educ/A-Guy-Web/pull/782)) — @kodyade[bot]
- #778: Update onboarding completion modal copy ([#779](https://github.com/A-Guy-educ/A-Guy-Web/pull/779)) — @kodyade[bot]
- #784: [prep7] Fix dark mode readability without changing the logo (use … ([#787](https://github.com/A-Guy-educ/A-Guy-Web/pull/787)) — @kodyade[bot]
- #793: [Lesson] Add visible "back to exercise" control to mobile chat ov… ([#794](https://github.com/A-Guy-educ/A-Guy-Web/pull/794)) — @kodyade[bot]
- #205: QA: fix(ask): Restore Gemini responseSchema on interactive lesson… ([#791](https://github.com/A-Guy-educ/A-Guy-Web/pull/791)) — @kodyade[bot]
- #789: החזרת תצוגת /start לגרסה שלפני c44a9fb6 (revert StartPageClient.t… ([#790](https://github.com/A-Guy-educ/A-Guy-Web/pull/790)) — @kodyade[bot]
- #780: [Login] "התחבר" button stays visible after logout on a screen wit… ([#788](https://github.com/A-Guy-educ/A-Guy-Web/pull/788)) — @kodyade[bot]
- #770: Redirect locked lesson clicks to the specific product page, not /… ([#771](https://github.com/A-Guy-educ/A-Guy-Web/pull/771)) — @kodyade[bot]
- promote: dev -> main (v0.26.9) ([#763](https://github.com/A-Guy-educ/A-Guy-Web/pull/763)) — @kodyade[bot]
- #759: Show lock icon and grey out lessons that require course purchase ([#760](https://github.com/A-Guy-educ/A-Guy-Web/pull/760)) — @kodyade[bot]
- #764: Repurpose floating Learning Assistant button into "Report a Bug" … ([#765](https://github.com/A-Guy-educ/A-Guy-Web/pull/765)) — @kodyade[bot]
- chore: release v0.26.9 ([#762](https://github.com/A-Guy-educ/A-Guy-Web/pull/762)) — @kodyade[bot]
- hotfix: Capture PayPal orders from /checkout/success return handler ([#761](https://github.com/A-Guy-educ/A-Guy-Web/pull/761)) — @aguyshayb
- promote: dev -> main (v0.26.8) ([#751](https://github.com/A-Guy-educ/A-Guy-Web/pull/751)) — @kodyade[bot]
- chore: release v0.26.8 ([#750](https://github.com/A-Guy-educ/A-Guy-Web/pull/750)) — @kodyade[bot]
- #728: [Account] Removing selected course redirects to landing instead o… ([#731](https://github.com/A-Guy-educ/A-Guy-Web/pull/731)) — @kodyade[bot]
- #743: dev CI is red — Kody auto-fix ([#744](https://github.com/A-Guy-educ/A-Guy-Web/pull/744)) — @kodyade[bot]
- #725: [Courses] Exams tab doesn't show exam lesson cards ([#726](https://github.com/A-Guy-educ/A-Guy-Web/pull/726)) — @kodyade[bot]
- #737: [Aguy Chat] Bring Kody-style rich views (approval / selection-lis… ([#739](https://github.com/A-Guy-educ/A-Guy-Web/pull/739)) — @kodyade[bot]
- #740: dev CI is red — Kody auto-fix ([#741](https://github.com/A-Guy-educ/A-Guy-Web/pull/741)) — @kodyade[bot]
- promote: dev -> main (v0.26.7) ([#738](https://github.com/A-Guy-educ/A-Guy-Web/pull/738)) — @kodyade[bot]
- #730: [Onboarding] Google login button inside non-dismissible popup doe… ([#734](https://github.com/A-Guy-educ/A-Guy-Web/pull/734)) — @kodyade[bot]
- chore: release v0.26.7 ([#732](https://github.com/A-Guy-educ/A-Guy-Web/pull/732)) — @kodyade[bot]
- #718: /products page — split into big active card + soon grid, status f… ([#720](https://github.com/A-Guy-educ/A-Guy-Web/pull/720)) — @kodyade[bot]
- #721: dev CI is red — Kody auto-fix ([#723](https://github.com/A-Guy-educ/A-Guy-Web/pull/723)) — @kodyade[bot]
- promote: dev -> main (v0.26.6) ([#713](https://github.com/A-Guy-educ/A-Guy-Web/pull/713)) — @kodyade[bot]
- chore: release v0.26.6 ([#709](https://github.com/A-Guy-educ/A-Guy-Web/pull/709)) — @kodyade[bot]
- fix(lesson-pager): Memoize resolvedBlocks to stop URL sync render loop ([#712](https://github.com/A-Guy-educ/A-Guy-Web/pull/712)) — @aguyshayb
- #622: [P2] Posts pagination page crashes with 500 error ([#624](https://github.com/A-Guy-educ/A-Guy-Web/pull/624)) — @kodyade[bot]
- promote: dev -> main (v0.26.5) ([#700](https://github.com/A-Guy-educ/A-Guy-Web/pull/700)) — @kodyade[bot]
- #673: Login required to browse /courses; only the wizard is for anonymo… ([#684](https://github.com/A-Guy-educ/A-Guy-Web/pull/684)) — @kodyade[bot]
- chore: release v0.26.5 ([#698](https://github.com/A-Guy-educ/A-Guy-Web/pull/698)) — @kodyade[bot]
- #676: Content page body — restore HTML rendering for HtmlBlock and add … ([#678](https://github.com/A-Guy-educ/A-Guy-Web/pull/678)) — @kodyade[bot]
- #674: Show Google login popup after onboarding wizard completes ([#686](https://github.com/A-Guy-educ/A-Guy-Web/pull/686)) — @kodyade[bot]
- #670: [Accessibility] Broken contrast (black text on dark backgrounds) … ([#681](https://github.com/A-Guy-educ/A-Guy-Web/pull/681)) — @kodyade[bot]
- #652: [Exercises] תמיכה מיטבית בשרטוטי SVG ודיאגרמות במצב כהה (Dark Mod… ([#679](https://github.com/A-Guy-educ/A-Guy-Web/pull/679)) — @kodyade[bot]
- fix: Separate course page access from lesson access ([#683](https://github.com/A-Guy-educ/A-Guy-Web/pull/683)) — @aguyshayb
- Diag/access check endpoint ([#672](https://github.com/A-Guy-educ/A-Guy-Web/pull/672)) — @aguyshayb
- #651: [Exercises] Optimizing SVG diagram support in explanations & Dark… ([#675](https://github.com/A-Guy-educ/A-Guy-Web/pull/675)) — @kodyade[bot]
- promote: dev -> main (v0.26.4) ([#667](https://github.com/A-Guy-educ/A-Guy-Web/pull/667)) — @kodyade[bot]
- #656: Build /prep7 landing page for Grade 7 Prep course ([#657](https://github.com/A-Guy-educ/A-Guy-Web/pull/657)) — @kodyade[bot]
- chore: release v0.26.4 ([#666](https://github.com/A-Guy-educ/A-Guy-Web/pull/666)) — @kodyade[bot]
- fix: Pin paid-access reads to primary so post-purchase gate clears immediately ([#664](https://github.com/A-Guy-educ/A-Guy-Web/pull/664)) — @aguyshayb
- #662: [Refactor] Resolve PR #468 conflicts in LessonIntroPage back navi… ([#663](https://github.com/A-Guy-educ/A-Guy-Web/pull/663)) — @kodyade[bot]
- promote: dev -> main (v0.26.3) ([#661](https://github.com/A-Guy-educ/A-Guy-Web/pull/661)) — @kodyade[bot]
- #654: [Routing/Duplication] Lesson page 404s due to raw spaces in slug … ([#655](https://github.com/A-Guy-educ/A-Guy-Web/pull/655)) — @kodyade[bot]
- fix: Cache + product page issues after billing refactor ([#658](https://github.com/A-Guy-educ/A-Guy-Web/pull/658)) — @aguyshayb
- chore: release v0.26.3 ([#660](https://github.com/A-Guy-educ/A-Guy-Web/pull/660)) — @kodyade[bot]
- #649: [MediaTabContent] ניווט בתוך קבצי PDF ב-interactive mode ([#650](https://github.com/A-Guy-educ/A-Guy-Web/pull/650)) — @kodyade[bot]
- #635: [Dark Mode] טקסט כהה על רקע כהה בסקציית features בדף הראשי ([#646](https://github.com/A-Guy-educ/A-Guy-Web/pull/646)) — @kodyade[bot]
- #633: [Landing] Dark mode: text "ידע אנושי שהומר לטכנולוגיה" section ha… ([#648](https://github.com/A-Guy-educ/A-Guy-Web/pull/648)) — @kodyade[bot]
- #642: שיפור ניווט PDF — תצוגת קובץ בודד עם כפתורי עמודים ([#647](https://github.com/A-Guy-educ/A-Guy-Web/pull/647)) — @kodyade[bot]
- #644: #643 ניווט PDF ב-LessonPager - כל קובץ כעמוד נפרד ([#645](https://github.com/A-Guy-educ/A-Guy-Web/pull/645)) — @kodyade[bot]
- #637: [Dark Mode] טקסט כהה על רקע כהה ב-SectionHeader inverted ([#639](https://github.com/A-Guy-educ/A-Guy-Web/pull/639)) — @kodyade[bot]
- #636: [Dark Mode] SectionHeader inverted description + KnowledgeAndFeat… ([#640](https://github.com/A-Guy-educ/A-Guy-Web/pull/640)) — @kodyade[bot]
- #129: Doc coverage: src/client/hooks/ — Client-side React hooks (8 file… ([#130](https://github.com/A-Guy-educ/A-Guy-Web/pull/130)) — @kodyade[bot]
- #261: Bug fixes — non-blocking for launch ([#632](https://github.com/A-Guy-educ/A-Guy-Web/pull/632)) — @kodyade[bot]
- #559: Seed legal pages: terms, privacy, cancellation, AI statement ([#631](https://github.com/A-Guy-educ/A-Guy-Web/pull/631)) — @kodyade[bot]
- #627: [CourseCard] Navigate to course page instead of home on click ([#630](https://github.com/A-Guy-educ/A-Guy-Web/pull/630)) — @kodyade[bot]
- #257: Mobile learning UX — fullscreen exercises + embedded formulas/not… ([#628](https://github.com/A-Guy-educ/A-Guy-Web/pull/628)) — @kodyade[bot]
- #626: Language switch on course pages shows 404 instead of graceful fal… ([#629](https://github.com/A-Guy-educ/A-Guy-Web/pull/629)) — @kodyade[bot]
- #560: seed-legal-pages.ts — script that creates 4 legal pages in CMS, u… ([#621](https://github.com/A-Guy-educ/A-Guy-Web/pull/621)) — @kodyade[bot]
- #280: dev CI is red - Kody auto-fix ([#625](https://github.com/A-Guy-educ/A-Guy-Web/pull/625)) — @kodyade[bot]
- #213: [P2] Posts pagination page crashes with 500 error ([#622](https://github.com/A-Guy-educ/A-Guy-Web/pull/622)) — @kodyade[bot]
- #611: הצגת "בחירת מורה" רק למשתמשים חדשים ב-/start ([#620](https://github.com/A-Guy-educ/A-Guy-Web/pull/620)) — @kodyade[bot]
- #609: [UI] כפתור "בדוק תשובה" - טקסט שחור על רקע כהה ([#618](https://github.com/A-Guy-educ/A-Guy-Web/pull/618)) — @kodyade[bot]
- #606: [Bug] OAuth users can't log in after admin password reset ([#623](https://github.com/A-Guy-educ/A-Guy-Web/pull/623)) — @kodyade[bot]
- #608: [/start] Skip welcome pane — open directly on wizard ([#619](https://github.com/A-Guy-educ/A-Guy-Web/pull/619)) — @kodyade[bot]
- #603: [AI Command] Fix create-lesson schema to prevent page crashes ([#615](https://github.com/A-Guy-educ/A-Guy-Web/pull/615)) — @kodyade[bot]
- #610: [Start] Add "בחר מורה" step to wizard — select teacher profile be… ([#617](https://github.com/A-Guy-educ/A-Guy-Web/pull/617)) — @kodyade[bot]
- #174: docs-drift: AI Services README — comprehensive update + duplicate footer removal ([#177](https://github.com/A-Guy-educ/A-Guy-Web/pull/177)) — @kodyade[bot]
- #613: [Docs] Update exercises/README.md after PRs #34, #68, #163 ([#616](https://github.com/A-Guy-educ/A-Guy-Web/pull/616)) — @kodyade[bot]
- #317: [Exercises] כפתור "שאלה מנחה" צמוד מדי לכפתור "רמז" ([#614](https://github.com/A-Guy-educ/A-Guy-Web/pull/614)) — @kodyade[bot]
- #604: [Client Robustness] Prevent LessonPage crashes from malformed or … ([#612](https://github.com/A-Guy-educ/A-Guy-Web/pull/612)) — @kodyade[bot]
- #600: [Content Pages] Math equations fail to render in Lexical content … ([#607](https://github.com/A-Guy-educ/A-Guy-Web/pull/607)) — @kodyade[bot]
- #602: [I18n] Translate empty lesson placeholder text "No exercises in t… ([#605](https://github.com/A-Guy-educ/A-Guy-Web/pull/605)) — @kodyade[bot]
- #591: [mathlive] Upgrade to v0.110.0 — XSS vulnerability fix included ([#592](https://github.com/A-Guy-educ/A-Guy-Web/pull/592)) — @kodyade[bot]
- #589: Remove redundant `undefined` from SERVER_URL fallback chain in ne… ([#590](https://github.com/A-Guy-educ/A-Guy-Web/pull/590)) — @kodyade[bot]
- chore: promote dev to production v0.26.2 ([#585](https://github.com/A-Guy-educ/A-Guy-Web/pull/585)) — @aguyaharonyair
- chore: release v0.26.2 ([#584](https://github.com/A-Guy-educ/A-Guy-Web/pull/584)) — @kodyade[bot]
- #576: Auto-wrap math expressions in HtmlBlock with $...$ before KaTeX r… ([#581](https://github.com/A-Guy-educ/A-Guy-Web/pull/581)) — @kodyade[bot]
- #579: [i18n] משתמשים חדשים מקבלים אנגלית במקום עברית ([#580](https://github.com/A-Guy-educ/A-Guy-Web/pull/580)) — @kodyade[bot]
- #577: [HTML Blocks] Math expressions in CMS html blocks not rendered by… ([#578](https://github.com/A-Guy-educ/A-Guy-Web/pull/578)) — @kodyade[bot]
- #574: [UI] כפתור חזור — תרגום חסר + עיצוב לא אחיד ([#575](https://github.com/A-Guy-educ/A-Guy-Web/pull/575)) — @kodyade[bot]
- #188: [P2] 404 page title is generic 'A-Guy | A-Guy' ([#569](https://github.com/A-Guy-educ/A-Guy-Web/pull/569)) — @kodyade[bot]
- #570: [Start] RTL: אייקון Play מופיע לפני הטקסט במקום אחרי בעברית ([#571](https://github.com/A-Guy-educ/A-Guy-Web/pull/571)) — @kodyade[bot]
- #566: [ContentPage] Expand content container to use available screen wi… ([#568](https://github.com/A-Guy-educ/A-Guy-Web/pull/568)) — @kodyade[bot]
- #565: [Content Page] ביטויים מתמטיים לא מוצגים בכתיב מתמטי טבעי ([#567](https://github.com/A-Guy-educ/A-Guy-Web/pull/567)) — @kodyade[bot]
- #371: [LessonIntroPage] Button text too small + dark text on dark backg… ([#416](https://github.com/A-Guy-educ/A-Guy-Web/pull/416)) — @kodyade[bot]
- #318: [onboarding/persona] Selection badge causes card layout shift ([#342](https://github.com/A-Guy-educ/A-Guy-Web/pull/342)) — @kodyade[bot]
- #215: [P3] Signup form contains an unnamed textbox in accessibility tree ([#345](https://github.com/A-Guy-educ/A-Guy-Web/pull/345)) — @kodyade[bot]
- #379: [Cards] Add hover lift effect to clickable UnifiedCards across th… ([#414](https://github.com/A-Guy-educ/A-Guy-Web/pull/414)) — @kodyade[bot]
- #322: [UI] מסגרת הסעיף נעלמת במצב כהה ([#325](https://github.com/A-Guy-educ/A-Guy-Web/pull/325)) — @kodyade[bot]
- #373: [UI] Lesson intro button — text too small, outline variant hard t… ([#413](https://github.com/A-Guy-educ/A-Guy-Web/pull/413)) — @kodyade[bot]
- #316: [Button] ghost variant hover hides text on light backgrounds ([#338](https://github.com/A-Guy-educ/A-Guy-Web/pull/338)) — @kodyade[bot]
- #211: [P1] Courses page renders empty with no course cards ([#333](https://github.com/A-Guy-educ/A-Guy-Web/pull/333)) — @kodyade[bot]
- #355: [Start Page] Hover over mood/course buttons makes text unreadable ([#418](https://github.com/A-Guy-educ/A-Guy-Web/pull/418)) — @kodyade[bot]
- #320: [Onboarding] Persona cards shift layout when one is selected ([#337](https://github.com/A-Guy-educ/A-Guy-Web/pull/337)) — @kodyade[bot]
- #214: [P2] Search form does not submit on Enter or button click ([#348](https://github.com/A-Guy-educ/A-Guy-Web/pull/348)) — @kodyade[bot]
- #354: [Landing] כפתורים נעלמים ב-hover — טקסט לא קריא על primary/90 ([#411](https://github.com/A-Guy-educ/A-Guy-Web/pull/411)) — @kodyade[bot]
- chore: release v0.26.1 ([#522](https://github.com/A-Guy-educ/A-Guy-Web/pull/522)) — @kodyade[bot]
- fix(lesson-pager): Read current block from reordered list (regression from #475) ([#539](https://github.com/A-Guy-educ/A-Guy-Web/pull/539)) — @aguyshayb
- feat(lesson): Show content pages as universal preamble after lobby ([#556](https://github.com/A-Guy-educ/A-Guy-Web/pull/556)) — @aguyshayb
- #498: החלף LICENSE ל-BSL 1.1 — מנע שימוש מסחרי ([#512](https://github.com/A-Guy-educ/A-Guy-Web/pull/512)) — @kodyade[bot]
- #460: Show content pages before exercises and drop the second Welcome i… ([#475](https://github.com/A-Guy-educ/A-Guy-Web/pull/475)) — @kodyade[bot]
- #228: Doc coverage: src/infra/analytics/ — Analytics tracking layer ([#412](https://github.com/A-Guy-educ/A-Guy-Web/pull/412)) — @kodyade[bot]
- #391: [Lessons] Interactive view disappears when switching from scroll … ([#407](https://github.com/A-Guy-educ/A-Guy-Web/pull/407)) — @kodyade[bot]
- #330: Add back button to lesson intro page ([#344](https://github.com/A-Guy-educ/A-Guy-Web/pull/344)) — @kodyade[bot]
- #323: Fix hardcoded English subtitle in study page empty state ([#339](https://github.com/A-Guy-educ/A-Guy-Web/pull/339)) — @kodyade[bot]
- #326: Fix "Continue from last point" button showing broken link when co… ([#335](https://github.com/A-Guy-educ/A-Guy-Web/pull/335)) — @kodyade[bot]
- #332: Disable Ask button on /study route ([#340](https://github.com/A-Guy-educ/A-Guy-Web/pull/340)) — @kodyade[bot]
- #368: [Homepage] הסר את שורת הכתובת מהדפדפן המדומה ב-DemoLandingPage ([#370](https://github.com/A-Guy-educ/A-Guy-Web/pull/370)) — @kodyade[bot]
- #324: [ask] Fix broken "viewStats" button ([#341](https://github.com/A-Guy-educ/A-Guy-Web/pull/341)) — @kodyade[bot]
- #334: [Study] Lesson links 404 when chapter has no slug in DB ([#346](https://github.com/A-Guy-educ/A-Guy-Web/pull/346)) — @kodyade[bot]
- #328: [Study Plan] Chat button opens English conversation when locale i… ([#349](https://github.com/A-Guy-educ/A-Guy-Web/pull/349)) — @kodyade[bot]
- #321: [Study] UnifiedCard hover effects missing when cardHref is set ([#347](https://github.com/A-Guy-educ/A-Guy-Web/pull/347)) — @kodyade[bot]
- #331: [LessonIntroPage] Add back button to lesson lobby screen ([#336](https://github.com/A-Guy-educ/A-Guy-Web/pull/336)) — @kodyade[bot]
- #356: [Login] מפתח תרגום brand.heroSubtitle מוצג כמו שהוא בדף ההתחברות ([#358](https://github.com/A-Guy-educ/A-Guy-Web/pull/358)) — @kodyade[bot]
- #372: [Login] מפתח תרגום brand.heroSubtitle מוצג כמו שהוא בדף ההתחברות ([#375](https://github.com/A-Guy-educ/A-Guy-Web/pull/375)) — @kodyade[bot]
- fix(lesson): Widen content page container and wrap long-NBSP text ([#357](https://github.com/A-Guy-educ/A-Guy-Web/pull/357)) — @aguyshayb · ⚠️ QA 2026-07-05 (#747)
- fix(lesson): Render content page body via dedicated blockType-based renderer ([#352](https://github.com/A-Guy-educ/A-Guy-Web/pull/352)) — @aguyshayb
- fix(lesson): Pre-render content page bodies and pass to lesson pager ([#351](https://github.com/A-Guy-educ/A-Guy-Web/pull/351)) — @aguyshayb · ⚠️ QA 2026-07-06 (#757)
- feat(lesson): render contentPageRef blocks in lesson pager ([#315](https://github.com/A-Guy-educ/A-Guy-Web/pull/315)) — @kodyade[bot] · ⚠️ QA 2026-07-04 (#735)
- #309: Add prerequisite-lessons list to the lesson start page ([#313](https://github.com/A-Guy-educ/A-Guy-Web/pull/313)) — @kodyade[bot] · ⚠️ QA 2026-07-03 (#714)
- #310: Add jump-to-exercise number input between prev/next arrows ([#314](https://github.com/A-Guy-educ/A-Guy-Web/pull/314)) — @kodyade[bot] · ⚠️ QA 2026-07-02 (#704)
- #308: Remove free-registration button from /login, prepend free-of-char… ([#312](https://github.com/A-Guy-educ/A-Guy-Web/pull/312)) — @kodyade[bot] · ⚠️ QA 2026-07-01 (#687)
## [v0.26.0] - 2026-06-20

- chore(deps): bump actions/upload-pages-artifact from 3 to 5 ([#5](https://github.com/A-Guy-educ/A-Guy-Web/pull/5)) — @dependabot[bot]
- chore(deps): bump actions/cache from 4 to 5 ([#2](https://github.com/A-Guy-educ/A-Guy-Web/pull/2)) — @dependabot[bot]
- #63: docs: src/infra/llm/ missing @ai-summary headers ([#66](https://github.com/A-Guy-educ/A-Guy-Web/pull/66)) — @kodyade[bot]
- feat: Send purchase receipt email via Resend on capture ([#282](https://github.com/A-Guy-educ/A-Guy-Web/pull/282)) — @aguyshayb
- #216: Doc coverage: src/infra/loading/ — Client-side loading state mana… ([#217](https://github.com/A-Guy-educ/A-Guy-Web/pull/217)) — @kodyade[bot]
- #146: Doc coverage: src/infra/loading/ — Client-side loading state mana… ([#147](https://github.com/A-Guy-educ/A-Guy-Web/pull/147)) — @kodyade[bot]
- #189: Doc coverage: src/server/utils/ — Server-side auth, course URL, P… ([#223](https://github.com/A-Guy-educ/A-Guy-Web/pull/223)) — @kodyade[bot]
- docs: add task metadata handoff for inbox processing ([#38](https://github.com/A-Guy-educ/A-Guy-Web/pull/38)) — @kodyade[bot]
- #82: [LLM] `generateChatCompletionWithTools` always returns `toolCalls:… ([#88](https://github.com/A-Guy-educ/A-Guy-Web/pull/88)) — @kodyade[bot]
- #115: Doc coverage: src/infra/system-events/ — client-side pub/sub even… ([#116](https://github.com/A-Guy-educ/A-Guy-Web/pull/116)) — @kodyade[bot]
- #138: Doc coverage: src/infra/auth/ — OAuth/role-based auth infrastruct… ([#140](https://github.com/A-Guy-educ/A-Guy-Web/pull/140)) — @kodyade[bot]
- #139: docs-drift: Exercises (#34) ([#141](https://github.com/A-Guy-educ/A-Guy-Web/pull/141)) — @kodyade[bot]
- #173: docs-drift: Exercises (#163) ([#175](https://github.com/A-Guy-educ/A-Guy-Web/pull/175)) — @kodyade[bot]
- #219: Doc coverage: src/infra/loading/ — Loading state management (spin… ([#220](https://github.com/A-Guy-educ/A-Guy-Web/pull/220)) — @kodyade[bot]
- #230: Doc coverage: src/infra/loading/ — Loading state management (8 fi… ([#233](https://github.com/A-Guy-educ/A-Guy-Web/pull/233)) — @kodyade[bot]
- #239: Doc coverage: src/infra/types/ — centralized type exports (7 file… ([#240](https://github.com/A-Guy-educ/A-Guy-Web/pull/240)) — @kodyade[bot]
- #47: Doc gap: src/client/hooks — 0/8 modules with @ai-summary, no centr… ([#48](https://github.com/A-Guy-educ/A-Guy-Web/pull/48)) — @kodyade[bot]
- #172: Doc coverage: src/client/hooks/ — Client-side React hooks ([#242](https://github.com/A-Guy-educ/A-Guy-Web/pull/242)) — @kodyade[bot]
- chore: release v0.26.0 ([#284](https://github.com/A-Guy-educ/A-Guy-Web/pull/284)) — @aguyaharonyair
- #56: src/client/hooks/ — under-documented (0% @ai-summary coverage) ([#57](https://github.com/A-Guy-educ/A-Guy-Web/pull/57)) — @kodyade[bot]
- #231: duty-blocker: docs-readme kody-cmd uses phantom verb ([#232](https://github.com/A-Guy-educ/A-Guy-Web/pull/232)) — @kodyade[bot]
- #235: Doc coverage: src/infra/loading/ — Loading state manager (4 files) ([#238](https://github.com/A-Guy-educ/A-Guy-Web/pull/238)) — @kodyade[bot]
- fix: Teach task leader Kody concern comments ([#281](https://github.com/A-Guy-educ/A-Guy-Web/pull/281)) — @aguyaharonyair
- fix: Let release promotion warn on Fly preview limits ([#278](https://github.com/A-Guy-educ/A-Guy-Web/pull/278)) — @aguyaharonyair
- Release v0.25.12 ([#277](https://github.com/A-Guy-educ/A-Guy-Web/pull/277)) — @kodyade[bot]
- fix: Wire /checkout/success page to read real transaction state ([#274](https://github.com/A-Guy-educ/A-Guy-Web/pull/274)) — @aguyshayb
- feat: Show purchases on /account and wire PayPal webhook ([#273](https://github.com/A-Guy-educ/A-Guy-Web/pull/273)) — @aguyshayb
- fix: Make Vercel deploy duties install CLI ([#272](https://github.com/A-Guy-educ/A-Guy-Web/pull/272)) — @aguyaharonyair
- chore(release): promote dev to main for v0.25.11 ([#270](https://github.com/A-Guy-educ/A-Guy-Web/pull/270)) — @kodyade[bot]
## [v0.25.11] - 2026-06-15

- chore(release): v0.25.11 ([#269](https://github.com/A-Guy-educ/A-Guy-Web/pull/269)) — @kodyade[bot]
- fix: Wire up PayPal in /api/payments/checkout ([#265](https://github.com/A-Guy-educ/A-Guy-Web/pull/265)) — @aguyshayb
- fix: Force dynamic rendering for /products/[slug] ([#251](https://github.com/A-Guy-educ/A-Guy-Web/pull/251)) — @aguyshayb
- fix: Clear stale auth cookie on /api/users/me 401 ([#249](https://github.com/A-Guy-educ/A-Guy-Web/pull/249)) — @aguyshayb
- #164: Remove /start fallback from root page ([#165](https://github.com/A-Guy-educ/A-Guy-Web/pull/165)) — @kodyade[bot] · ⚠️ QA 2026-06-11 (#176)
- fix(lessons): Show Prev/Next nav buttons unconditionally (revert #1766) ([#163](https://github.com/A-Guy-educ/A-Guy-Web/pull/163)) — @aguyshayb · ⚠️ QA 2026-06-11 (#190)
- fix(ask): Restore Gemini responseSchema on interactive lesson route ([#158](https://github.com/A-Guy-educ/A-Guy-Web/pull/158)) — @aguyshayb · ⚠️ QA 2026-06-11 (#205)
- #67: [Lessons] עמוד כניסה אחיד לכל סוגי השיעורים ([#68](https://github.com/A-Guy-educ/A-Guy-Web/pull/68)) — @kodyade[bot] · ⚠️ QA 2026-06-10 (#85)
- #30: [Lessons] Add unified entry intro page for all lessons ([#34](https://github.com/A-Guy-educ/A-Guy-Web/pull/34)) — @kodyade[bot] · ⚠️ QA 2026-06-10 (#100)
- #35: docs: add headers to src/server/services/ (doc-coverage gap) ([#36](https://github.com/A-Guy-educ/A-Guy-Web/pull/36)) — @kodyade[bot] · ⚠️ QA 2026-06-10 (#53)
- #44: docs-coverage: src/lib/latex-parser/ — 0/13 modules with @ai-summa… ([#45](https://github.com/A-Guy-educ/A-Guy-Web/pull/45)) — @kodyade[bot] · ⚠️ QA 2026-06-11 (#117)
- fix: allow Kody dashboard previews ([#33](https://github.com/A-Guy-educ/A-Guy-Web/pull/33)) — @aguyaharonyair · ⚠️ QA 2026-06-10 (#37)
- fix(ci): Restore dependabot gates ([#19](https://github.com/A-Guy-educ/A-Guy-Web/pull/19)) — @aguyaharonyair · ⚠️ QA 2026-06-10 (#46)
- #2250: docs-drift: Exercises (#2154) ([#2341](https://github.com/A-Guy-educ/A-Guy/pull/2341)) — @kodyade[bot] · ⚠️ QA 2026-06-08 (#2527)
- #2248: docs-drift: Block Rendering (#2116) ([#2340](https://github.com/A-Guy-educ/A-Guy/pull/2340)) — @kodyade[bot] · ⚠️ QA 2026-06-08 (#2530)
- #2246: docs-drift: Admin Components (#2108) ([#2339](https://github.com/A-Guy-educ/A-Guy/pull/2339)) — @kodyade[bot] · ✅ QA 2026-06-08
- fix(csp): Allow *.gravatar.com subdomains in admin img-src ([#2521](https://github.com/A-Guy-educ/A-Guy/pull/2521)) — @aguyshayb · ✅ QA 2026-06-09
- #2247: docs-drift: Admin Components (#2115) ([#2337](https://github.com/A-Guy-educ/A-Guy/pull/2337)) — @kodyade[bot] · ✅ QA 2026-06-08
- #2331: src/server/api/ — thin in-code documentation ([#2333](https://github.com/A-Guy-educ/A-Guy/pull/2333)) — @kodyade[bot] · ⚠️ QA 2026-06-09 (#2542)
- #2291: [P1] Add autosave to LessonBlocksField delete operations ([#2307](https://github.com/A-Guy-educ/A-Guy/pull/2307)) — @kodyade[bot] · ⚠️ QA 2026-06-10 (#64)
- #2162: Doc gap: src/infra/utils/ — 6/27 modules carry @ai-summary ([#2164](https://github.com/A-Guy-educ/A-Guy/pull/2164)) — @kodyade[bot] · ⚠️ QA 2026-06-11 (#148)
- chore(memory): Rescue orphaned knowledge from kody-memorize branches ([#1891](https://github.com/A-Guy-educ/A-Guy/pull/1891)) — @aguyaharonyair · ⚠️ QA 2026-06-11 (#137)
- #1563: feat: show app version in admin dashboard footer ([#1566](https://github.com/A-Guy-educ/A-Guy/pull/1566)) — @aguyaharonyair · ⚠️ QA 2026-06-11 (#131)
- fix(health-badge): Read 'version' field from /api/health response ([#2519](https://github.com/A-Guy-educ/A-Guy/pull/2519)) — @aguyshayb · ⚠️ QA 2026-06-11 (#154)
- #1783: [P1] Recent Transactions widget shows HTTP 404 error ([#1806](https://github.com/A-Guy-educ/A-Guy/pull/1806)) — @aguyaharonyair · ⚠️ QA 2026-06-08 (#2522)
- #1568: bug: /admin/chat shows 'Loading conversation...' spinner for ~3s… ([#1573](https://github.com/A-Guy-educ/A-Guy/pull/1573)) — @aguyaharonyair · ⚠️ QA 2026-06-08 (#2518)
- #1570: feat: show per-message timestamp in admin chat ([#1574](https://github.com/A-Guy-educ/A-Guy/pull/1574)) — @aguyaharonyair · ✅ QA 2026-06-07
- fix(checkout/success): Accept PayPal token in addition to Stripe session_id ([#2494](https://github.com/A-Guy-educ/A-Guy/pull/2494)) — @aguyshayb · ⚠️ QA 2026-06-07 (#2495)
- fix(paypal): Drop Stripe-only placeholder from PayPal return_url ([#2446](https://github.com/A-Guy-educ/A-Guy/pull/2446)) — @aguyshayb · ⚠️ QA 2026-06-05 (#2478)
- #2192: Add mobile chat FAB (button-to-open) on lesson pages — redo of r… ([#2193](https://github.com/A-Guy-educ/A-Guy/pull/2193)) — @kodyade[bot] · ⚠️ QA 2026-06-04 (#2464)
- fix(payments): Surface real error messages in checkout + webhook logs ([#2432](https://github.com/A-Guy-educ/A-Guy/pull/2432)) — @aguyshayb · ⚠️ QA 2026-06-04 (#2454)
- #2369: Fix login page horizontal overflow on mobile (page scrolls sidew… ([#2426](https://github.com/A-Guy-educ/A-Guy/pull/2426)) — @kodyade[bot] · ✅ QA 2026-06-04
- #2366: Fix thin white strip at top of page in dark mode (unauthenticate… ([#2367](https://github.com/A-Guy-educ/A-Guy/pull/2367)) — @kodyade[bot] · ⚠️ QA 2026-06-04 (#2422)
- #2359: Add provider choice (Stripe / PayPal) at checkout ([#2360](https://github.com/A-Guy-educ/A-Guy/pull/2360)) — @kodyade[bot] · ⚠️ QA 2026-06-04 (#2399)
- fix(courses): Restore lesson titles and study/test page types ([#2173](https://github.com/A-Guy-educ/A-Guy/pull/2173)) — @aguyshayb · ⚠️ QA 2026-06-03 (#2358)
- #2133: Send purchase confirmation email after webhook payment success ([#2143](https://github.com/A-Guy-educ/A-Guy/pull/2143)) — @kodyade[bot] · ⚠️ QA 2026-06-03 (#2383)
- #2140: Replace mobile draggable chat with a toggle FAB + expanding input ([#2155](https://github.com/A-Guy-educ/A-Guy/pull/2155)) — @kodyade[bot] · ⚠️ QA 2026-06-03 (#2389)
- #1823: [P2] Stats page chart area renders empty ([#1860](https://github.com/A-Guy-educ/A-Guy/pull/1860)) — @aguyaharonyair · ⚠️ QA 2026-06-04 (#2444)
- #2135: Fix PaymentStats race condition with atomic $inc upsert and uniq… ([#2142](https://github.com/A-Guy-educ/A-Guy/pull/2142)) — @kodyade[bot] · ⚠️ QA 2026-06-04 (#2433)
- #2134: User can see their purchases and active entitlements at /account… ([#2146](https://github.com/A-Guy-educ/A-Guy/pull/2146)) — @kodyade[bot] · ⚠️ QA 2026-06-04 (#2441)
- #1764: [Admin] Block management — add, reorder, delete in lesson worksh… ([#1765](https://github.com/A-Guy-educ/A-Guy/pull/1765)) — @aguyaharonyair · ⚠️ QA 2026-06-04 (#2407)
- #2111: Improve admin Coupons list and detail views — show usage stats a… ([#2115](https://github.com/A-Guy-educ/A-Guy/pull/2115)) — @aguyaharonyair · ⚠️ QA 2026-06-04 (#2392)
- #1534: יצירת כפתור צ'אט באדמין לגישה לסוכן AI ([#1591](https://github.com/A-Guy-educ/A-Guy/pull/1591)) — @aguyaharonyair · ✅ QA 2026-06-03
- #2110: Add WebhookEvents collection and dedup all webhook handlers on (… ([#2118](https://github.com/A-Guy-educ/A-Guy/pull/2118)) — @aguyaharonyair · ✅ QA 2026-06-03
## [v0.25.9] - 2026-05-26

- chore: release v0.25.9 ([#2121](https://github.com/A-Guy-educ/A-Guy/pull/2121)) — @kodyade[bot]
- #2113: Add public product catalog page and checkout success/cancel pages ([#2117_(https://github.com/A-Guy-educ/A-Guy/pull/2117)) — @aguyaharonyair
- #2112: Add PayPal sandbox key smoke test script + developer setup doc ([#2114](https://github.com/A-Guy-educ/A-Guy/pull/2114)) — @aguyaharonyair
- #2104: [Admin] Lesson page — show all exercises inline with full conten… ([#2108](https://github.com/A-Guy-educ/A-Guy/pull/2108)) — @aguyaharonyair
- fix(lesson-blocks): Persist exercise deletions in lesson blocks UI ([#2109](https://github.com/A-Guy-educ/A-Guy/pull/2109)) — @aguyshayb
- #2011: Fail closed in checkout tenant guard when user has no tenant ([#2012](https://github.com/A-Guy-educ/A-Guy/pull/2012)) — @kodyade · ⚠️ QA 2026-05-25 (#2079)
