# [v1.0.0](https://github.com/motif-ui/motifreact/releases/tag/v1.0.0) (2026-12-28)

## Hello, v1 👋

It started with a "Hello World!" almost a year ago. Then came 0.x releases, plenty of breaking changes and countless small fixes. Today we leave beta behind: **Motif UI is stable.**

What that means for you:

- **A stable API.** We follow semantic versioning, and breaking changes only come with a new major version.
- **Ready for production.** Upgrade with confidence.

### Highlights

- **Design tokens everywhere.** Every component now uses one token system for color, spacing, typography, radius and elevation.
- **Themes.** Choose from `basic` (the new look), `motif`, `enterprise`, `civic`, `luxe`, `neon` and `papyrus`. Themes can also set the font, the border width and the shadow depth.
- **Dark mode.** Every theme has both modes, and overlays such as dropdowns, popovers and modals open in the color scheme of their surface.
- **Theme Builder and Token Inspector.** Design a theme and inspect every token right in the docs.
- **Design and code in sync.** The Figma library matches the components prop for prop.
- **New components and features.** Drawer, InputFile and a month-only DatePicker.
- **Better small-screen layouts** for Panel, DataView, Form and RadioGroup.

### Upgrading from 0.x

To keep your current look, keep `default-theme.css`. It is deprecated and will be removed in a later major version. The full guide, with every breaking change and how to migrate, is here: **[Going Stable: v1](https://docs.motif-ui.com/?path=/docs/releases-going-stable-v1--docs)**

Thank you to everyone who used the early versions, opened issues and grew with us. Let's build something great together. 💜

---

For the details, see the full list of changes and pull requests below. 👇

<br />

## ⚠️ Breaking Changes

- feat!: v1.0.0 — Token Inspector, layout and gutter spacing, radius-pill and the last fixes before v1 ([#285](https://github.com/motif-ui/motifreact/pull/285)) [@aktasmehmet](https://github.com/aktasmehmet)

## 🚀 Features

- feat(v1): final compare check, Card filled, Checkbox xs, ListView selectable and Toast shadow ([#282](https://github.com/motif-ui/motifreact/pull/282)) [@aktasmehmet](https://github.com/aktasmehmet)
- feat(docs): Theme Builder ([#280](https://github.com/motif-ui/motifreact/pull/280)) [@aktasmehmet](https://github.com/aktasmehmet)
- feat(themes): motif, enterprise, civic, luxe and neon themes, font, border and elevation seeds ([#276](https://github.com/motif-ui/motifreact/pull/276)) [@aktasmehmet](https://github.com/aktasmehmet)
- feat(theme): overlays open in the scheme of their surface, MotifProvider mode ([#273](https://github.com/motif-ui/motifreact/pull/273)) [@aktasmehmet](https://github.com/aktasmehmet)
- feat(tokens): Stepper and NavBar on the design tokens, InputFile Figma and code-Figma props check ([#268](https://github.com/motif-ui/motifreact/pull/268)) [@aktasmehmet](https://github.com/aktasmehmet)
- feat(InputFile): new upload component with native upload ([#252](https://github.com/motif-ui/motifreact/pull/252)) [@atakanbayrak](https://github.com/atakanbayrak)
- feat(tokens): opaque soft fills and translucent overlay tokens ([#266](https://github.com/motif-ui/motifreact/pull/266)) [@aktasmehmet](https://github.com/aktasmehmet)
- feat(tokens): MenuList on the design tokens ([#264](https://github.com/motif-ui/motifreact/pull/264)) [@aktasmehmet](https://github.com/aktasmehmet)
- feat(tokens): Card and BusinessCard on the design tokens ([#263](https://github.com/motif-ui/motifreact/pull/263)) [@aktasmehmet](https://github.com/aktasmehmet)
- feat(tokens): Slider, SliderRange, Drawer and Table on the design tokens ([#261](https://github.com/motif-ui/motifreact/pull/261)) [@aktasmehmet](https://github.com/aktasmehmet)
- feat(tokens): DatePicker, DateRangePicker, TimePicker, DateTimePicker and their inputs on the design tokens ([#259](https://github.com/motif-ui/motifreact/pull/259)) [@aktasmehmet](https://github.com/aktasmehmet)
- feat(tokens): UploadInput, FileInput, UploadDragger, UploadList and ImageUpload on the design tokens ([#258](https://github.com/motif-ui/motifreact/pull/258)) [@aktasmehmet](https://github.com/aktasmehmet)
- feat(tokens): Tab and Carousel on the design tokens ([#257](https://github.com/motif-ui/motifreact/pull/257)) [@aktasmehmet](https://github.com/aktasmehmet)
- feat(tokens): Dropdown, Modal and Toast on the design tokens ([#256](https://github.com/motif-ui/motifreact/pull/256)) [@aktasmehmet](https://github.com/aktasmehmet)
- feat(tokens): Form, FormField, FormFieldGroup and Grid on the design tokens ([#254](https://github.com/motif-ui/motifreact/pull/254)) [@aktasmehmet](https://github.com/aktasmehmet)
- feat: 🆕 Drawer component is created ([#162](https://github.com/motif-ui/motifreact/pull/162)) [@atakanbayrak](https://github.com/atakanbayrak)
- feat(Icon, IconButton): drop xxxl, component sizes end at xxl ([#246](https://github.com/motif-ui/motifreact/pull/246)) [@hatesalp](https://github.com/hatesalp)
- feat(tokens): InputText, InputPassword, InputNumber, Textarea and PinCode on the design tokens ([#249](https://github.com/motif-ui/motifreact/pull/249)) [@aktasmehmet](https://github.com/aktasmehmet)
- feat(tokens): Panel, Radio, RadioGroup, Popover and Tooltip on the design tokens ([#248](https://github.com/motif-ui/motifreact/pull/248)) [@aktasmehmet](https://github.com/aktasmehmet)
- feat(tokens): Icon and IconButton on the design tokens ([#242](https://github.com/motif-ui/motifreact/pull/242)) [@aktasmehmet](https://github.com/aktasmehmet)
- feat(tokens): Accordion, ButtonGroup, Checkbox, ImageView and Switch on the design tokens ([#241](https://github.com/motif-ui/motifreact/pull/241)) [@aktasmehmet](https://github.com/aktasmehmet)
- feat(tokens): add the text-\* type scale and move Text onto the tokens ([#240](https://github.com/motif-ui/motifreact/pull/240)) [@aktasmehmet](https://github.com/aktasmehmet)
- feat(DataView, Timeline): replace the originals with the token versions ([#239](https://github.com/motif-ui/motifreact/pull/239)) [@aktasmehmet](https://github.com/aktasmehmet)
- feat(tokens): Pagination, ListView, DataView and Timeline on the design tokens ([#237](https://github.com/motif-ui/motifreact/pull/237)) [@aktasmehmet](https://github.com/aktasmehmet)
- feat(Alert, Avatar, Badge, Chip): replace the originals with the token versions ([#238](https://github.com/motif-ui/motifreact/pull/238)) [@aktasmehmet](https://github.com/aktasmehmet)
- feat(Alert, Avatar, Badge, Chip, Container): move to the design tokens ([#236](https://github.com/motif-ui/motifreact/pull/236)) [@aktasmehmet](https://github.com/aktasmehmet)
- feat(ProgressBar): move to the design tokens ([#232](https://github.com/motif-ui/motifreact/pull/232)) [@aktasmehmet](https://github.com/aktasmehmet)
- feat(Breadcrumb, Divider, Link, Skeleton): move to the design tokens ([#228](https://github.com/motif-ui/motifreact/pull/228)) [@aktasmehmet](https://github.com/aktasmehmet)
- feat(tokens): add the legacy and basic themes ([#230](https://github.com/motif-ui/motifreact/pull/230)) [@aktasmehmet](https://github.com/aktasmehmet)
- feat(Button, AlertModal): move to the design tokens ([#226](https://github.com/motif-ui/motifreact/pull/226)) [@aktasmehmet](https://github.com/aktasmehmet)
- feat(Select, ProgressCircle): move to the design tokens ([#225](https://github.com/motif-ui/motifreact/pull/225)) [@aktasmehmet](https://github.com/aktasmehmet)
- feat(tokens): add the design token system and ship it with the theme files ([#224](https://github.com/motif-ui/motifreact/pull/224)) [@aktasmehmet](https://github.com/aktasmehmet)

## 🐛 Bug Fixes

- fix(Panel): subtitle, titleAddon and enableDivider props ([#279](https://github.com/motif-ui/motifreact/pull/279)) [@hatesalp](https://github.com/hatesalp)
- fix(Form): add onClear prop ([#269](https://github.com/motif-ui/motifreact/pull/269)) [@ZehranurC](https://github.com/ZehranurC)
- fix(Table, Toast): the table has a background; the toast is 320px wide ([#278](https://github.com/motif-ui/motifreact/pull/278)) [@aktasmehmet](https://github.com/aktasmehmet)
- fix(DatePicker-InputDate): Month only picker is introduced ([#220](https://github.com/motif-ui/motifreact/pull/220)) [@atakanbayrak](https://github.com/atakanbayrak)
- fix(Card): items support for action  ([#245](https://github.com/motif-ui/motifreact/pull/245)) [@atakanbayrak](https://github.com/atakanbayrak)
- fix(Form): show the required mark on fields without a label ([#253](https://github.com/motif-ui/motifreact/pull/253)) [@hatesalp](https://github.com/hatesalp)
- fix(Panel, DataView, Form, RadioGroup): adapt layouts to small screens ([#255](https://github.com/motif-ui/motifreact/pull/255)) [@hatesalp](https://github.com/hatesalp)
- fix(Form, Grid): align the Grid gaps in a Form with the Form size ([#243](https://github.com/motif-ui/motifreact/pull/243)) [@hatesalp](https://github.com/hatesalp)
- fix(overlays): add overlayRef to reach the portaled overlay ([#247](https://github.com/motif-ui/motifreact/pull/247)) [@ZehranurC](https://github.com/ZehranurC)
- fix(DateRangePicker): Showed picker from Dropdown correction ([#233](https://github.com/motif-ui/motifreact/pull/233)) [@atakanbayrak](https://github.com/atakanbayrak)
- fix(Blocks): Dashboard 2 block is added ([#207](https://github.com/motif-ui/motifreact/pull/207)) [@ZehranurC](https://github.com/ZehranurC)
- fix(Blocks):  🆕 Hero 1 is created ([#229](https://github.com/motif-ui/motifreact/pull/229)) [@hatesalp](https://github.com/hatesalp)
- fix(Blocks): Hero5 is created ([#235](https://github.com/motif-ui/motifreact/pull/235)) [@hatesalp](https://github.com/hatesalp)
- fix: Input components icon re-rendering issue fixed ([#210](https://github.com/motif-ui/motifreact/pull/210)) [@atakanbayrak](https://github.com/atakanbayrak)
- fix(Blocks): Hero 3 block is added ([#227](https://github.com/motif-ui/motifreact/pull/227)) [@ZehranurC](https://github.com/ZehranurC)
- fix(ImageUpload): download icon for value based usage is added ([#209](https://github.com/motif-ui/motifreact/pull/209)) [@atakanbayrak](https://github.com/atakanbayrak)
- fix(Stepper):  active step handling ([#217](https://github.com/motif-ui/motifreact/pull/217)) [@ZehranurC](https://github.com/ZehranurC)
- fix: slider missing docs props ([#221](https://github.com/motif-ui/motifreact/pull/221)) [@ZehranurC](https://github.com/ZehranurC)
- fix(ProgressCircle): paused interaction fix applied similar to ProgressBar ([#208](https://github.com/motif-ui/motifreact/pull/208)) [@atakanbayrak](https://github.com/atakanbayrak)
- fix(Container): add fluid prop ([#216](https://github.com/motif-ui/motifreact/pull/216)) [@hatesalp](https://github.com/hatesalp)
- fix(InputText): tel type support is added ([#218](https://github.com/motif-ui/motifreact/pull/218)) [@ZehranurC](https://github.com/ZehranurC)

## Other Changes

- docs: Releases section with the v1 guide and the Roadmap, remove the Utility and Hooks docs ([#275](https://github.com/motif-ui/motifreact/pull/275)) [@aktasmehmet](https://github.com/aktasmehmet)
- refactor(tokens): batch 17 — removed deprecated Text and Grid props, MotifProvider colorMode, stylelint on every component ([#274](https://github.com/motif-ui/motifreact/pull/274)) [@aktasmehmet](https://github.com/aktasmehmet)
- refactor: drop size exceptions and make neutral the Dropdown default ([#271](https://github.com/motif-ui/motifreact/pull/271)) [@aktasmehmet](https://github.com/aktasmehmet)
- refactor(tokens): remove the old token system, keep it only in the deprecated default-theme ([#270](https://github.com/motif-ui/motifreact/pull/270)) [@aktasmehmet](https://github.com/aktasmehmet)
- docs(stories): add missing subcomponent and item stories ([#265](https://github.com/motif-ui/motifreact/pull/265)) [@ZehranurC](https://github.com/ZehranurC)
- docs(ProgressBar,ProgressCircle): fix indeterminate prop name in story  ([#251](https://github.com/motif-ui/motifreact/pull/251)) [@hatesalp](https://github.com/hatesalp)
- docs(Hooks): fix hook import paths ([#244](https://github.com/motif-ui/motifreact/pull/244)) [@ZehranurC](https://github.com/ZehranurC)
- refactor(Tooltip): migrate positioning to useAnchoredOverlay ([#206](https://github.com/motif-ui/motifreact/pull/206)) [@ZehranurC](https://github.com/ZehranurC)
- docs: README.md step verification  ([#234](https://github.com/motif-ui/motifreact/pull/234)) [@atakanbayrak](https://github.com/atakanbayrak)
- chore: maintenance at 021127 ([#203](https://github.com/motif-ui/motifreact/pull/203)) [@atakanbayrak](https://github.com/atakanbayrak)
- docs(Upload): add download and file action docs and stories ([#219](https://github.com/motif-ui/motifreact/pull/219)) [@hatesalp](https://github.com/hatesalp)
- refactor(Dropdown): add portal-based menu positioning ([#195](https://github.com/motif-ui/motifreact/pull/195)) [@hatesalp](https://github.com/hatesalp)
- test(Grid): e2e test addition ([#231](https://github.com/motif-ui/motifreact/pull/231)) [@atakanbayrak](https://github.com/atakanbayrak)
- docs(Blocks): Hero 4 creation ([#223](https://github.com/motif-ui/motifreact/pull/223)) [@atakanbayrak](https://github.com/atakanbayrak)
- docs(Blocks): Hero 2 creation ([#222](https://github.com/motif-ui/motifreact/pull/222)) [@atakanbayrak](https://github.com/atakanbayrak)
- refactor(Select): useAnchoredOverlay hook is introduced ([#196](https://github.com/motif-ui/motifreact/pull/196)) [@atakanbayrak](https://github.com/atakanbayrak)
- refactor(InputTime, inputDatetime): integrate overlay positioning hook ([#193](https://github.com/motif-ui/motifreact/pull/193)) [@ZehranurC](https://github.com/ZehranurC)
- refactor(InputDate): integrate overlay positioning hook ([#190](https://github.com/motif-ui/motifreact/pull/190)) [@ZehranurC](https://github.com/ZehranurC)
- docs(Popover): add custom source code to Primary story ([#205](https://github.com/motif-ui/motifreact/pull/205)) [@hatesalp](https://github.com/hatesalp)
- refactor: ButtonGroup useAnchoredOverlay is introduced ([#192](https://github.com/motif-ui/motifreact/pull/192)) [@atakanbayrak](https://github.com/atakanbayrak)

[Full Changelog](https://github.com/motif-ui/motifreact/compare/v0.5.0...v1.0.0)

# [v0.5.0](https://github.com/motif-ui/motifreact/releases/tag/v0.5.0) (2026-11-03)

## 🚀 Features

- feat: 🧩 new component | Container ([#199](https://github.com/motif-ui/motifreact/pull/199)) [@aktasmehmet](https://github.com/aktasmehmet)
- feat(Grid): padding changes, nested usage, deprecations  ([#200](https://github.com/motif-ui/motifreact/pull/200)) [@aktasmehmet](https://github.com/aktasmehmet)

## 🐛 Bug Fixes

- fix: About1 block is introduced ([#174](https://github.com/motif-ui/motifreact/pull/174)) [@atakanbayrak](https://github.com/atakanbayrak)
- fix(Blocks): about3 is created ([#175](https://github.com/motif-ui/motifreact/pull/175)) [@hatesalp](https://github.com/hatesalp)
- fix(Card): fix header icon size to 40x and add iconVariant prop ([#197](https://github.com/motif-ui/motifreact/pull/197)) [@ZehranurC](https://github.com/ZehranurC)
- fix(Upload): UploadInput file action add and action refactor in general ([#172](https://github.com/motif-ui/motifreact/pull/172)) [@ZehranurC](https://github.com/ZehranurC)
- fix: Upload components onUpload prop is introduced ([#178](https://github.com/motif-ui/motifreact/pull/178)) [@atakanbayrak](https://github.com/atakanbayrak)
- fix(Blocks): 🆕 About 2 block is added ([#201](https://github.com/motif-ui/motifreact/pull/201)) [@aktasmehmet](https://github.com/aktasmehmet)
- fix(Grid): isolate gutter styles from nested grids ([#194](https://github.com/motif-ui/motifreact/pull/194)) [@hatesalp](https://github.com/hatesalp)
- fix: UploadInput readOnly color mismatch correction ([#185](https://github.com/motif-ui/motifreact/pull/185)) [@atakanbayrak](https://github.com/atakanbayrak)
- fix(MenuList): add footer prop supporting children ([#183](https://github.com/motif-ui/motifreact/pull/183)) [@ZehranurC](https://github.com/ZehranurC)
- fix(Grid): add gutterX and gutterY props ([#188](https://github.com/motif-ui/motifreact/pull/188)) [@hatesalp](https://github.com/hatesalp)
- fix: Card neutral variant is introduced ([#186](https://github.com/motif-ui/motifreact/pull/186)) [@atakanbayrak](https://github.com/atakanbayrak)
- fix(Table): server side use support is added ([#168](https://github.com/motif-ui/motifreact/pull/168)) [@aktasmehmet](https://github.com/aktasmehmet)
- fix(MenuList): add divider prop for menu items ([#187](https://github.com/motif-ui/motifreact/pull/187)) [@ZehranurC](https://github.com/ZehranurC)
- fix: plural i18n support for related components ([#179](https://github.com/motif-ui/motifreact/pull/179)) [@atakanbayrak](https://github.com/atakanbayrak)
- fix(Card): add button positioning ([#184](https://github.com/motif-ui/motifreact/pull/184)) [@hatesalp](https://github.com/hatesalp)
- fix(Slider, SliderRange): add info variant support ([#180](https://github.com/motif-ui/motifreact/pull/180)) [@ZehranurC](https://github.com/ZehranurC)
- fix: general maintenance, Text update ([#182](https://github.com/motif-ui/motifreact/pull/182)) [@aktasmehmet](https://github.com/aktasmehmet)
- fix(Stepper): handling proper render on narrower devices ([#164](https://github.com/motif-ui/motifreact/pull/164)) [@ZehranurC](https://github.com/ZehranurC)
- fix(Alert): add primay variant ([#171](https://github.com/motif-ui/motifreact/pull/171)) [@hatesalp](https://github.com/hatesalp)
- fix: Link icon alignment issue has been solved ([#173](https://github.com/motif-ui/motifreact/pull/173)) [@atakanbayrak](https://github.com/atakanbayrak)
- fix: login block is created ([#170](https://github.com/motif-ui/motifreact/pull/170)) [@ZehranurC](https://github.com/ZehranurC)

## Other Changes

- refactor(NavBar): replace useOutsideClick with useOverlayState ([#202](https://github.com/motif-ui/motifreact/pull/202)) [@hatesalp](https://github.com/hatesalp)
- refactor: useModalOverlay hook is added and applied to Modal and AlertModal ([#191](https://github.com/motif-ui/motifreact/pull/191)) [@atakanbayrak](https://github.com/atakanbayrak)
- refactor: hooks tests are introduced ([#198](https://github.com/motif-ui/motifreact/pull/198)) [@atakanbayrak](https://github.com/atakanbayrak)
- refactor: simplification for Form with FormProvider to FormContext replication  ([#176](https://github.com/motif-ui/motifreact/pull/176)) [@atakanbayrak](https://github.com/atakanbayrak)
- refactor(usePickerPortal): update overlay positioning infrastructure ([#167](https://github.com/motif-ui/motifreact/pull/167)) [@hatesalp](https://github.com/hatesalp)

[Full Changelog](https://github.com/motif-ui/motifreact/compare/v0.4.8...v0.5.0)

# [v0.4.8](https://github.com/motif-ui/motifreact/releases/tag/v0.4.8) (2026-09-21)

## 🐛 Bug Fixes

- fix: new component AlertModal created 🧩 ([#140](https://github.com/motif-ui/motifreact/pull/140)) [@hatesalp](https://github.com/hatesalp)
- fix(Alert): onClose callback is introduced ([#165](https://github.com/motif-ui/motifreact/pull/165)) [@atakanbayrak](https://github.com/atakanbayrak)
- fix(Stepper): add reachable state for previously visited steps ([#161](https://github.com/motif-ui/motifreact/pull/161)) [@hatesalp](https://github.com/hatesalp)
- fix(Tooltip): resize re-rendering logic is fixed ([#149](https://github.com/motif-ui/motifreact/pull/149)) [@atakanbayrak](https://github.com/atakanbayrak)
- fix(DatePicker,TimePicker): context replacement for better usage ([#134](https://github.com/motif-ui/motifreact/pull/134)) [@atakanbayrak](https://github.com/atakanbayrak)
- fix: refactoring misbehaved readonly behaviour for Form components  ([#143](https://github.com/motif-ui/motifreact/pull/143)) [@atakanbayrak](https://github.com/atakanbayrak)
- fix(Upload): updated test URLs from httpbin to httpbun ([#153](https://github.com/motif-ui/motifreact/pull/153)) [@ZehranurC](https://github.com/ZehranurC)
- fix(Storybook): mobile and responsive view issues  ([#154](https://github.com/motif-ui/motifreact/pull/154)) [@aktasmehmet](https://github.com/aktasmehmet)
- fix(Storybook): resolve docs argstable rendering issue ([#148](https://github.com/motif-ui/motifreact/pull/148)) [@ZehranurC](https://github.com/ZehranurC)
- fix(Icon): add missing download icon to motif-icons-default font ([#147](https://github.com/motif-ui/motifreact/pull/147)) [@hatesalp](https://github.com/hatesalp)
- fix(IconButton): move iconClass from button root to Icon span ([#141](https://github.com/motif-ui/motifreact/pull/141)) [@hatesalp](https://github.com/hatesalp)
- fix(InputNumber): update spinner buttons to horizontal layout ([#142](https://github.com/motif-ui/motifreact/pull/142)) [@hatesalp](https://github.com/hatesalp)

## Other Changes

- test: add className, style and ref props test to all components ([#150](https://github.com/motif-ui/motifreact/pull/150)) [@ZehranurC](https://github.com/ZehranurC)
- chore: maintenance at 20260915 ([#160](https://github.com/motif-ui/motifreact/pull/160)) [@atakanbayrak](https://github.com/atakanbayrak)
- chore: chromatic turbosnap flow change ([#163](https://github.com/motif-ui/motifreact/pull/163)) [@aktasmehmet](https://github.com/aktasmehmet)
- chore: maintenance at 09042026 is completed ([#158](https://github.com/motif-ui/motifreact/pull/158)) [@atakanbayrak](https://github.com/atakanbayrak)
- refactor(UploadInput): add conditions for showing the download button ([#144](https://github.com/motif-ui/motifreact/pull/144)) [@hatesalp](https://github.com/hatesalp)
- docs(DesignTokenNamingDiagram): fix diagram layout breaking on resize ([#157](https://github.com/motif-ui/motifreact/pull/157)) [@ZehranurC](https://github.com/ZehranurC)
- chore(Chromatic): chromatic mechanism update ([#156](https://github.com/motif-ui/motifreact/pull/156)) [@atakanbayrak](https://github.com/atakanbayrak)
- refactor: Toast and UploadList refactoring fixes ([#146](https://github.com/motif-ui/motifreact/pull/146)) [@atakanbayrak](https://github.com/atakanbayrak)
- refactor: i18n plural rules, docs and tests ([#145](https://github.com/motif-ui/motifreact/pull/145)) [@hatesalp](https://github.com/hatesalp)
- chore: 20260807 maintenance ([#132](https://github.com/motif-ui/motifreact/pull/132)) [@ZehranurC](https://github.com/ZehranurC)

[Full Changelog](https://github.com/motif-ui/motifreact/compare/v0.4.7...v0.4.8)

# [v0.4.7](https://github.com/motif-ui/motifreact/releases/tag/v0.4.7) (2026-08-25)

## 🐛 Bug Fixes

- fix(InputDateRange): datepicker clipping in overflow-hidden containers ([#120](https://github.com/motif-ui/motifreact/pull/120)) [@hatesalp](https://github.com/hatesalp)
- fix(Select): add locale-aware filtering ([#133](https://github.com/motif-ui/motifreact/pull/133)) [@hatesalp](https://github.com/hatesalp)
- fix(UploadInput): add download button for pre-uploaded files ([#139](https://github.com/motif-ui/motifreact/pull/139)) [@hatesalp](https://github.com/hatesalp)
- fix(i18n): add plural support for upload component translations ([#138](https://github.com/motif-ui/motifreact/pull/138)) [@hatesalp](https://github.com/hatesalp)
- fix(Upload): action button is added for pre-uploaded files ([#137](https://github.com/motif-ui/motifreact/pull/137)) [@atakanbayrak](https://github.com/atakanbayrak)
- fix: union type for variants ([#135](https://github.com/motif-ui/motifreact/pull/135)) [@atakanbayrak](https://github.com/atakanbayrak)
- fix(Toast): variant renaming -> error & danger ([#136](https://github.com/motif-ui/motifreact/pull/136)) [@atakanbayrak](https://github.com/atakanbayrak)

[Full Changelog](https://github.com/motif-ui/motifreact/compare/v0.4.6...v0.4.7)

# [v0.4.6](https://github.com/motif-ui/motifreact/releases/tag/v0.4.6) (2026-08-07)

## 🐛 Bug Fixes

- fix(Toast): duration prop is set as optional ([#124](https://github.com/motif-ui/motifreact/pull/124)) [@ZehranurC](https://github.com/ZehranurC)
- fix(ImageUpload): implement value prop ([#106](https://github.com/motif-ui/motifreact/pull/106)) [@ZehranurC](https://github.com/ZehranurC)
- fix(DateRangePicker): implement responsive design ([#117](https://github.com/motif-ui/motifreact/pull/117)) [@ZehranurC](https://github.com/ZehranurC)
- fix(Form): wrap feature is added for buttons ([#131](https://github.com/motif-ui/motifreact/pull/131)) [@atakanbayrak](https://github.com/atakanbayrak)
- fix(Icon): inline-flex overflow issue ([#130](https://github.com/motif-ui/motifreact/pull/130)) [@aktasmehmet](https://github.com/aktasmehmet)
- fix(Form Inputs): min-width's are removed ([#114](https://github.com/motif-ui/motifreact/pull/114)) [@emreekiziltoprak](https://github.com/emreekiziltoprak)
- fix(Table): locale-aware case normalization for filter matching ([#128](https://github.com/motif-ui/motifreact/pull/128)) [@hatesalp](https://github.com/hatesalp)
- fix: sass if function deprecation ([#127](https://github.com/motif-ui/motifreact/pull/127)) [@ZehranurC](https://github.com/ZehranurC)
- fix(Table): solved the issue with rowspan and striped  ([#107](https://github.com/motif-ui/motifreact/pull/107)) [@emreekiziltoprak](https://github.com/emreekiziltoprak)

## Other Changes

- docs(Storybook): args table props are sorted alphabetically ([#129](https://github.com/motif-ui/motifreact/pull/129)) [@hatesalp](https://github.com/hatesalp)

[Full Changelog](https://github.com/motif-ui/motifreact/compare/v0.4.5...v0.4.6)

# [v0.4.5](https://github.com/motif-ui/motifreact/releases/tag/v0.4.5) (2026-07-31)

## 🐛 Bug Fixes

- fix(Upload): server side validation is introduced ([#126](https://github.com/motif-ui/motifreact/pull/126)) [@aktasmehmet](https://github.com/aktasmehmet)
- fix: README.md file supported sentence syntax fix ([#125](https://github.com/motif-ui/motifreact/pull/125)) [@atakanbayrak](https://github.com/atakanbayrak)
- fix(Pagination): add usage story with onChange interaction code example ([#123](https://github.com/motif-ui/motifreact/pull/123)) [@hatesalp](https://github.com/hatesalp)
- fix(InputDate, InputDateRange, InputTime): add custom icon support ([#122](https://github.com/motif-ui/motifreact/pull/122)) [@ZehranurC](https://github.com/ZehranurC)
- fix(InputText): clear button icon click area overflow fix ([#100](https://github.com/motif-ui/motifreact/pull/100)) [@ZehranurC](https://github.com/ZehranurC)
- fix(Storybook): complete design change ([#110](https://github.com/motif-ui/motifreact/pull/110)) [@aktasmehmet](https://github.com/aktasmehmet)
- fix(PinCode): correct sizing calculations and match Figma designs ([#103](https://github.com/motif-ui/motifreact/pull/103)) [@ZehranurC](https://github.com/ZehranurC)
- fix(InputText): text transform feature is added ([#109](https://github.com/motif-ui/motifreact/pull/109)) [@atakanbayrak](https://github.com/atakanbayrak)
- fix(NavBarSearch): clearable button is added ([#104](https://github.com/motif-ui/motifreact/pull/104)) [@emreekiziltoprak](https://github.com/emreekiziltoprak)
- fix(ButtonGroup): update dropdown button functionality ([#108](https://github.com/motif-ui/motifreact/pull/108)) [@ZehranurC](https://github.com/ZehranurC)
- fix(Table): Add filterPlaceholder support for global and column search inputs ([#115](https://github.com/motif-ui/motifreact/pull/115)) [@hatesalp](https://github.com/hatesalp)
- fix(DateRangePicker, InputDateRange): firstDayOfWeek support ([#116](https://github.com/motif-ui/motifreact/pull/116)) [@atakanbayrak](https://github.com/atakanbayrak)
- fix(InputText): InputText and Select's different height problem is solved ([#111](https://github.com/motif-ui/motifreact/pull/111)) [@atakanbayrak](https://github.com/atakanbayrak)
- fix(Form): submit area margin top value is decreased ([#112](https://github.com/motif-ui/motifreact/pull/112)) [@atakanbayrak](https://github.com/atakanbayrak)
- fix(Toast): toast loader time sync problem is fixed ([#113](https://github.com/motif-ui/motifreact/pull/113)) [@atakanbayrak](https://github.com/atakanbayrak)
- fix(Upload): Timeout misbehave and progress issue refactors and improvements ([#101](https://github.com/motif-ui/motifreact/pull/101)) [@atakanbayrak](https://github.com/atakanbayrak)

## Other Changes

- docs: support page documentation is written ([#119](https://github.com/motif-ui/motifreact/pull/119)) [@atakanbayrak](https://github.com/atakanbayrak)
- test(Form, Upload): tests are added for value props ([#105](https://github.com/motif-ui/motifreact/pull/105)) [@emreekiziltoprak](https://github.com/emreekiziltoprak)
- ci: NPM publish releaser app secret name refactored ([#118](https://github.com/motif-ui/motifreact/pull/118)) [@atakanbayrak](https://github.com/atakanbayrak)
- chore: weekly maintenance is completed ([#102](https://github.com/motif-ui/motifreact/pull/102)) [@atakanbayrak](https://github.com/atakanbayrak)

[Full Changelog](https://github.com/motif-ui/motifreact/compare/v0.4.4...v0.4.5)

# [v0.4.4](https://github.com/motif-ui/motifreact/releases/tag/v0.4.4) (2026-07-03)

## 🐛 Bug Fixes

- revert: storybook build script ([#99](https://github.com/motif-ui/motifreact/pull/99)) [@aktasmehmet](https://github.com/aktasmehmet)

[Full Changelog](https://github.com/motif-ui/motifreact/compare/v0.4.3...v0.4.4)

# [v0.4.3](https://github.com/motif-ui/motifreact/releases/tag/v0.4.3) (2026-07-03)

## 🐛 Bug Fixes

- fix(Form): externalErrors prop is added ([#98](https://github.com/motif-ui/motifreact/pull/98)) [@aktasmehmet](https://github.com/aktasmehmet)
- fix(Tooltip): z-index issue solution inside Modal and Tooltip ([#96](https://github.com/motif-ui/motifreact/pull/96)) [@atakanbayrak](https://github.com/atakanbayrak)
- fix: security updates for GitHub actions are completed ([#86](https://github.com/motif-ui/motifreact/pull/86)) [@atakanbayrak](https://github.com/atakanbayrak)
- fix: input components clear icon enchantment ([#94](https://github.com/motif-ui/motifreact/pull/94)) [@atakanbayrak](https://github.com/atakanbayrak)
- fix: add colspan and rowspan support ([#79](https://github.com/motif-ui/motifreact/pull/79)) [@ZehranurC](https://github.com/ZehranurC)
- fix: new component InputNumber created 🧩 ([#95](https://github.com/motif-ui/motifreact/pull/95)) [@aktasmehmet](https://github.com/aktasmehmet)
- fix: localization support for date components and refactoring for tests ([#81](https://github.com/motif-ui/motifreact/pull/81)) [@atakanbayrak](https://github.com/atakanbayrak)

## Other Changes

- docs: internal icon adding process update ([#92](https://github.com/motif-ui/motifreact/pull/92)) [@ZehranurC](https://github.com/ZehranurC)

[Full Changelog](https://github.com/motif-ui/motifreact/compare/v0.4.2...v0.4.3)

# [v0.4.2](https://github.com/motif-ui/motifreact/releases/tag/v0.4.2) (2026-06-26)

## 🐛 Bug Fixes

- fix: logo prop refactor to component based ([#85](https://github.com/motif-ui/motifreact/pull/85)) [@ZehranurC](https://github.com/ZehranurC)
- fix: select responsive issue ([#90](https://github.com/motif-ui/motifreact/pull/90)) [@ZehranurC](https://github.com/ZehranurC)
- fix(Upload): value prop is added ([#89](https://github.com/motif-ui/motifreact/pull/89)) [@aktasmehmet](https://github.com/aktasmehmet)
- fix: clearable button feature is added for InputText component ([#82](https://github.com/motif-ui/motifreact/pull/82)) [@atakanbayrak](https://github.com/atakanbayrak)
- fix: library peer dependency version bug is fixed ([#87](https://github.com/motif-ui/motifreact/pull/87)) [@atakanbayrak](https://github.com/atakanbayrak)

## Other Changes

- ci: github actions updated ([#93](https://github.com/motif-ui/motifreact/pull/93)) [@aktasmehmet](https://github.com/aktasmehmet)
- test: add usePropsWithThemeDefaults tests ([#88](https://github.com/motif-ui/motifreact/pull/88)) [@ZehranurC](https://github.com/ZehranurC)
- test(Stepper): component and useStepper tests are added ([#91](https://github.com/motif-ui/motifreact/pull/91)) [@aktasmehmet](https://github.com/aktasmehmet)
- chore: maintenance 29260609 ([#83](https://github.com/motif-ui/motifreact/pull/83)) [@ZehranurC](https://github.com/ZehranurC)
- test: localisaton tests are added based on features ([#77](https://github.com/motif-ui/motifreact/pull/77)) [@atakanbayrak](https://github.com/atakanbayrak)

[Full Changelog](https://github.com/motif-ui/motifreact/compare/v0.4.1...v0.4.2)

# [v0.4.1](https://github.com/motif-ui/motifreact/releases/tag/v0.4.1) (2026-06-08)

## 🐛 Bug Fixes

- fix: add non-string icon support to M-Z components (MenuList, Navbar,… ([#71](https://github.com/motif-ui/motifreact/pull/71)) [@ZehranurC](https://github.com/ZehranurC)
- fix: navbar responsive design refactored under different sizes ([#70](https://github.com/motif-ui/motifreact/pull/70)) [@atakanbayrak](https://github.com/atakanbayrak)
- fix(Stepper): data management between steps ([#80](https://github.com/motif-ui/motifreact/pull/80)) [@aktasmehmet](https://github.com/aktasmehmet)
- fix: library font family is added to storybook environment with higher hierarchy ([#76](https://github.com/motif-ui/motifreact/pull/76)) [@atakanbayrak](https://github.com/atakanbayrak)

[Full Changelog](https://github.com/motif-ui/motifreact/compare/v0.4.0...v0.4.1)

# [v0.4.0](https://github.com/motif-ui/motifreact/releases/tag/v0.4.0) (2026-06-02)

## 🚀 Features

- feat: css specificity has changed with css layer ([#65](https://github.com/motif-ui/motifreact/pull/65)) [@atakanbayrak](https://github.com/atakanbayrak)

## 🐛 Bug Fixes

- fix(Form): extra buttons and submit button removal ([#75](https://github.com/motif-ui/motifreact/pull/75)) [@aktasmehmet](https://github.com/aktasmehmet)
- fix: preview feature is added for Form component ([#72](https://github.com/motif-ui/motifreact/pull/72)) [@atakanbayrak](https://github.com/atakanbayrak)
- fix: prevent browser translation from breaking icons ([#69](https://github.com/motif-ui/motifreact/pull/69)) [@ZehranurC](https://github.com/ZehranurC)
- fix: add non-string icon support to A-L components ([#54](https://github.com/motif-ui/motifreact/pull/54)) [@ZehranurC](https://github.com/ZehranurC)
- fix(NavBar): search is improved ([#67](https://github.com/motif-ui/motifreact/pull/67)) [@aktasmehmet](https://github.com/aktasmehmet)
- fix(Form): validateOnChange feature ([#68](https://github.com/motif-ui/motifreact/pull/68)) [@aktasmehmet](https://github.com/aktasmehmet)
- fix: add styling support to Tab.Panel wrappers ([#62](https://github.com/motif-ui/motifreact/pull/62)) [@ZehranurC](https://github.com/ZehranurC)

## Other Changes

- refactor(PinCode): custom input is replaced ([#73](https://github.com/motif-ui/motifreact/pull/73)) [@aktasmehmet](https://github.com/aktasmehmet)
- refactor(InputPassword): custom input is replaced ([#74](https://github.com/motif-ui/motifreact/pull/74)) [@aktasmehmet](https://github.com/aktasmehmet)
- test: add Timeline component tests ([#50](https://github.com/motif-ui/motifreact/pull/50)) [@ZehranurC](https://github.com/ZehranurC)

[Full Changelog](https://github.com/motif-ui/motifreact/compare/v0.3.1...v0.4.0)

# [v0.3.1](https://github.com/motif-ui/motifreact/releases/tag/v0.3.1) (2026-05-08)

## 🐛 Bug Fixes

- fix(inputDateRange): dateRangePicker input text name error when opening ([#64](https://github.com/motif-ui/motifreact/pull/64)) [@aktasmehmet](https://github.com/aktasmehmet)
- fix: set motif favicon for storybook ([#66](https://github.com/motif-ui/motifreact/pull/66)) [@ZehranurC](https://github.com/ZehranurC)
- fix: useState logic is introduced for avoiding bug inside tooltip caret hovering ([#61](https://github.com/motif-ui/motifreact/pull/61)) [@atakanbayrak](https://github.com/atakanbayrak)
- fix: UploadDragger and UploadList size overflow errors are fixed with css implementations ([#63](https://github.com/motif-ui/motifreact/pull/63)) [@atakanbayrak](https://github.com/atakanbayrak)
- fix: accordion form submit issue and improve group expand sync ([#55](https://github.com/motif-ui/motifreact/pull/55)) [@hatesalp](https://github.com/hatesalp)
- fix(ImageUpload): replace zoom icons and update icon font files ([#60](https://github.com/motif-ui/motifreact/pull/60)) [@hatesalp](https://github.com/hatesalp)
- fix: min-width for form is removed ([#53](https://github.com/motif-ui/motifreact/pull/53)) [@atakanbayrak](https://github.com/atakanbayrak)
- fix: internal inputText component is added ([#51](https://github.com/motif-ui/motifreact/pull/51)) [@aktasmehmet](https://github.com/aktasmehmet)
- fix: flex wrap is added for pagination ([#57](https://github.com/motif-ui/motifreact/pull/57)) [@atakanbayrak](https://github.com/atakanbayrak)
- fix: pass style prop through to Icon component ([#56](https://github.com/motif-ui/motifreact/pull/56)) [@ZehranurC](https://github.com/ZehranurC)
- fix: add gutter prop to Grid ([#48](https://github.com/motif-ui/motifreact/pull/48)) [@ZehranurC](https://github.com/ZehranurC)

## Other Changes

- chore: maintenance 20260430 ([#59](https://github.com/motif-ui/motifreact/pull/59)) [@aktasmehmet](https://github.com/aktasmehmet)
- style(Carousel): updated arrow position ([#58](https://github.com/motif-ui/motifreact/pull/58)) [@hatesalp](https://github.com/hatesalp)
- docs: localization documentation is added ([#52](https://github.com/motif-ui/motifreact/pull/52)) [@aktasmehmet](https://github.com/aktasmehmet)

[Full Changelog](https://github.com/motif-ui/motifreact/compare/v0.3.0...v0.3.1)

# [v0.3.0](https://github.com/motif-ui/motifreact/releases/tag/v0.3.0) (2026-04-28)

## 🚀 Features

- feat: add multi-language (i18n) support ([#47](https://github.com/motif-ui/motifreact/pull/47)) [@hatesalp](https://github.com/hatesalp)
- feat: new component 🧩 - stepper ([#32](https://github.com/motif-ui/motifreact/pull/32)) [@ZehranurC](https://github.com/ZehranurC)

## 🐛 Bug Fixes

- fix: library updates completed ([#45](https://github.com/motif-ui/motifreact/pull/45)) [@atakanbayrak](https://github.com/atakanbayrak)
- fix: support custom icon components in icon props for accordion avatar badge breadcrumb and businesscard ([#34](https://github.com/motif-ui/motifreact/pull/34)) [@ZehranurC](https://github.com/ZehranurC)
- fix: accordion expanded prop collapsing issue ([#49](https://github.com/motif-ui/motifreact/pull/49)) [@ZehranurC](https://github.com/ZehranurC)
- fix: children prop is added to alert ([#44](https://github.com/motif-ui/motifreact/pull/44)) [@aktasmehmet](https://github.com/aktasmehmet)
- fix: navbar submenu container size is fixed as same as parent ([#46](https://github.com/motif-ui/motifreact/pull/46)) [@atakanbayrak](https://github.com/atakanbayrak)
- fix: add xs size support to uploadFileList and uploadDragger ([#36](https://github.com/motif-ui/motifreact/pull/36)) [@ZehranurC](https://github.com/ZehranurC)

## Other Changes

- refactor: general refactoring clean up ([#38](https://github.com/motif-ui/motifreact/pull/38)) [@atakanbayrak](https://github.com/atakanbayrak)

[Full Changelog](https://github.com/motif-ui/motifreact/compare/v0.2.0...v0.3.0)

# [v0.2.0](https://github.com/motif-ui/motifreact/releases/tag/v0.2.0) (2026-04-15)

## 🚀 Features

- feat: created timeline component ([#37](https://github.com/motif-ui/motifreact/pull/37)) [@hatesalp](https://github.com/hatesalp)

## 🐛 Bug Fixes

- fix: random picsum images fixed with seed under component specifications ([#41](https://github.com/motif-ui/motifreact/pull/41)) [@atakanbayrak](https://github.com/atakanbayrak)
- fix: xl size is added for modal component ([#43](https://github.com/motif-ui/motifreact/pull/43)) [@atakanbayrak](https://github.com/atakanbayrak)
- fix: workflow files have been refactored ([#40](https://github.com/motif-ui/motifreact/pull/40)) [@atakanbayrak](https://github.com/atakanbayrak)
- fix: add remove icon to motif-icons-default font ([#31](https://github.com/motif-ui/motifreact/pull/31)) [@ZehranurC](https://github.com/ZehranurC)
- fix: form tests field name based bug fixes ([#30](https://github.com/motif-ui/motifreact/pull/30)) [@atakanbayrak](https://github.com/atakanbayrak)
- fix: add self-error support for upload components within formfields ([#27](https://github.com/motif-ui/motifreact/pull/27)) [@hatesalp](https://github.com/hatesalp)
- fix: date components formats improvements ([#28](https://github.com/motif-ui/motifreact/pull/28)) [@atakanbayrak](https://github.com/atakanbayrak)
- fix: display names are changed ([#26](https://github.com/motif-ui/motifreact/pull/26)) [@atakanbayrak](https://github.com/atakanbayrak)

## Other Changes

- chore(build): strip data-testid attributes from production library bundle ([#39](https://github.com/motif-ui/motifreact/pull/39)) [@hatesalp](https://github.com/hatesalp)

[Full Changelog](https://github.com/motif-ui/motifreact/compare/v0.1.1...v0.2.0)

# [v0.1.1](https://github.com/motif-ui/motifreact/releases/tag/v0.1.1) (2026-03-25)

## 🐛 Bug Fixes

- fix: delete noScroll class and generated-classnames.json file ([#23](https://github.com/motif-ui/motifreact/pull/23)) [@hatesalp](https://github.com/hatesalp)

[Full Changelog](https://github.com/motif-ui/motifreact/compare/v0.1.0...v0.1.1)

# [v0.1.0](https://github.com/motif-ui/motifreact/releases/tag/v0.1.0) (2026-03-25)

## 🚀 Features

- feat(imageUpload): added imageUpload component with drag \& drop support and tests ([#9](https://github.com/motif-ui/motifreact/pull/9)) [@hatesalp](https://github.com/hatesalp)
- feat: add support for usage inside form ([#16](https://github.com/motif-ui/motifreact/pull/16)) [@ZehranurC](https://github.com/ZehranurC)

## 🐛 Bug Fixes

- fix: scss-check script is implemented with both definition and refactoring ([#7](https://github.com/motif-ui/motifreact/pull/7)) [@atakanbayrak](https://github.com/atakanbayrak)
- fix: resolve custom sort type error in Storybook ([#15](https://github.com/motif-ui/motifreact/pull/15)) [@ZehranurC](https://github.com/ZehranurC)
- fix: update contributing guidelines link ([#5](https://github.com/motif-ui/motifreact/pull/5)) [@umiitkose](https://github.com/umiitkose)

## Other Changes

- ci: unnecessary "internal" label ([#25](https://github.com/motif-ui/motifreact/pull/25)) [@aktasmehmet](https://github.com/aktasmehmet)
- docs: add children usage example to DataView.Item stories ([#18](https://github.com/motif-ui/motifreact/pull/18)) [@hatesalp](https://github.com/hatesalp)
- docs: rename figma and colorPalette Storybook pages to PascalCase ([#12](https://github.com/motif-ui/motifreact/pull/12)) [@hatesalp](https://github.com/hatesalp)
- chore: maintanence task ([#8](https://github.com/motif-ui/motifreact/pull/8)) [@hatesalp](https://github.com/hatesalp)
- test: add MotifIcon and MotifIconButton tests ([#17](https://github.com/motif-ui/motifreact/pull/17)) [@ZehranurC](https://github.com/ZehranurC)
- refactor: remove important declarations from component SCSS files ([#14](https://github.com/motif-ui/motifreact/pull/14)) [@ZehranurC](https://github.com/ZehranurC)
