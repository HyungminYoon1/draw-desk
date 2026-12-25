# Decisions

## D06 — Evidence-first boundary and stale-input repair (2026-10-13)

Context: the new post-maintenance audit executed failing assertions before product edits; see [edge audit](edge-cases-20261013.md). Async file completion could replace a later accepted file, edit/new document, or still-focused typed text.

Options: block the whole editor while reading, accept whichever read finishes last, or invalidate pending reads when newer user input takes precedence. Decision: keep a page-memory generation in app.js; capture it at file selection, invalidate on subsequent input/edit/undo/redo/replacement and relevant gestures/jobs, and ignore stale completion/error before parsing or confirmation. Clear the file input immediately so older completion cannot clear a newer file. Rationale: preserve the user's newer work without freezing the editor or changing persisted data.

Additional boundary decision: Keep40MB as a UTF-8 byte limit at every parser entry, including storage callers; retain the fast character-length rejection before byte allocation. Keep the320px numeric value legible with a25px wider existing control; do not change zoom range or layout structure.

Affected files: dist/src/app.js, dist/src/model.js, dist/styles.css, test/edge.test.js, tools/edge-browser.mjs, docs/edge-cases-20261013.md, docs/verification.md, docs/decisions.md. No architecture/layer/schema/storage-key/resource-limit/dependency expansion. Review: the exact failing assertions pass after fixes; full suite and real1440/390/320 interactions/export harness pass. Baseline-passing tests remain coverage additions. Physical hardware, external editor interoperability and remote CI/live require separate review; parent owns publication.

## D05 — Cancel incomplete edits and preserve independent style fields (2026-10-13)

Context: browser regression reproduced Escape leaving a dragged transform in memory; a later title edit persisted it. Changing outline width also replaced a separately colored fill with none. Options: repaint only, discard all editing state, or restore the gesture's original transform and update only the changed style field. Decision: restore move/resize on Escape, tool change, pinch entry and blur; retain confirmed document/history. Read the selected shape's fill toggle and change color/width/opacity/fill/font independently. Finish a pending pointer edit before explicit project saving. Rationale: cancel means the temporary edit is removed, and an outline edit must not alter unrelated appearance. No format, quality, storage-key or resource-limit change. Affected: dist/src/app.js, index/styles, tools/browser-regression.js, tools/verify-browser.mjs. Review: regression fails before the fix, then passes; real stroke/layer lock/opacity, undo/redo, JSON roundtrip, original-resolution exports, corrupt autosave and mobile guide readability. Physical multitouch/pen coverage remains separate.

## D04 — Self-hosted licensed Korean UI typography

Context: default font availability differs across desktops and browser QA, degrading Korean tool legibility. Options: remote CDN, machine-specific fonts, or vendored open fonts. Decision: unmodified Pretendard Variable v1.3.9 WOFF2 served from the same origin, with the author's complete SIL OFL retained in assets/fonts/OFL.txt; no CDN requests. Rationale: stable modern UI without tracking or licensing guesswork. Affected: font asset/license, stylesheet/CSP, binary attributes and documentation. Review: original upstream asset and license, browser font loading; exported SVG text uses stated native font families rather than bundling UI font outlines.

## D01 — Float vector document and bounded rendering

Context: requested fine edits and large outputs; viewport-only paint snapshots lose detail and cannot be edited later. Options: screen-sized bitmap, heavyweight remote editor, or local float document plus native renderer. Decision: float strokes/shapes/text with separate preview and full-resolution export, per-layer compositing, pressure-based widths; PNG <=32MP/8192 edges and SVG masks for ordered local erasing. Rationale: real editable data and predictable local memory without a paid provider. Affected: model/render/app, document/export controls. Review: actual PNG dimensions, opacity/erasing order, SVG reparse and pressure hardware (not simulated as certified).

## D02 — Local project persistence with explicit file portability

Context: artwork can be large and should not be uploaded or silently dropped. Options: cloud accounts, unbounded localStorage or explicit files plus bounded local autosave. Decision: own 4MB local key, 40MB JSON import, no shared-summary mutation. Invalid records preserved; storage/readback failures reported; large works prompt explicit save. Undo bounded by bytes/count. Rationale: free/static architecture, user control and device resilience. Affected: app/model/history and instructions. Review: quota/blocked/oversized/corrupt data, reload, cancel, replacement confirmation and dirty-state handling.

## D03 — Move pattern creation into a real editable layer

Context: SENSE LAB pattern studio did not test sensory ability. Options: retain a toy, discard creation, or integrate generated art with drawing layers. Decision: deterministic seeded attract/repel trajectories or radial/harmonic patterns become vector strokes on a normal named layer. User sets point count/iterations/force/trail palette; can undo, modify opacity, combine with drawing and export high resolution. Rationale: coherent creative purpose and editable output. Affected: pattern model/UI/render. Review: finite bounds, varied seeds and exported strokes match the document.

## 2026-12-23 · 제목 입력 저장 시점

입력란을 벗어나기 전까지 이전 제목에 대한 저장 완료 메시지가 남았다. 매 글자마다 전체 작업을 저장하면 한글 조합과 실행 취소 이력이 깨질 수 있다. dist/src/app.js에서 조합이 끝난 뒤 320ms 동안 입력이 없거나 입력을 마치면 기존 편집·저장 절차를 실행한다. 기존 저장 형식과 충돌 검사를 유지한다. 다른 탭에서 읽은 제목과 조합 중간 상태를 점검한다.

## 2026-12-25 · 레이어 이름 입력 중 저장

레이어 이름 입력 도중에는 화면 값과 저장본이 다를 수 있다. 키를 누를 때마다 전체 작업 이력을 추가하는 방법은 실행 취소 단위를 잘게 쪼갠다. dist/src/app.js에서 편집 중임을 표시하고 이탈 확인을 요청한다. 초점을 옮기거나 저장 단축키를 누르면 유효한 값을 기존 편집 절차로 확정한다. 단축키는 확정된 프로젝트만 내보낸다. 조합 입력과 잘못된 값, 다운로드한 파일과 재접속 후의 값을 함께 확인한다.
