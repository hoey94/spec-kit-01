---

description: "Task list for 企业级官网（001）"

---

# Tasks: 企业级官网（001）

**Input**: Design documents from `/specs/001-enterprise-website/`

**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, contracts/

**Tests**: 规格未显式要求编写自动化测试，因此不生成测试编写任务；仅在收尾阶段执行 `quickstart.md` 中的验证命令。

**Constraint**: 纯前端，无自研后端、无数据库、无运行时 API。

**Organization**: 任务按用户故事分组，每个故事可独立实现、独立验证、独立交付。

## Format: `[ID] [P?] [Story] Description`

- **[P]**: 可并行（不同文件、无未完成依赖）
- **[Story]**: 用户故事标签（US1 ~ US6）
- 每条任务包含精确文件路径

## Path Conventions

单项目结构：`src/`、`public/`、`admin/`、`tests/` 均位于仓库根目录；路径与 `plan.md` 一致。

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: 项目初始化与基础结构

- [X] T001 Create project directories per plan.md in `src/`, `public/`, `admin/`, `tests/`
- [X] T002 Initialize Astro 5 + TypeScript 5 project with dependencies in `package.json`, `astro.config.mjs`, `tsconfig.json`
- [X] T003 [P] Add Tailwind CSS 4 and design tokens in `src/styles/global.css`, `tailwind.config.mjs`
- [X] T004 [P] Define environment template with `PUBLIC_FORMSPREE_ENDPOINT` and `PUBLIC_ANALYTICS_ID` in `.env.example`, `src/env.d.ts`
- [X] T005 Add npm scripts `dev`, `check`, `build`, `preview`, `test:e2e`, `lighthouse` in `package.json`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: 所有用户故事开始前必须完成的基础设施

**⚠️ CRITICAL**: 本阶段完成前不得开始任何用户故事的实现

- [X] T006 Define content collection schemas in `src/content/config.ts`, enforcing "必填字段缺失或 `slug` 重复时，`astro check` 与构建均失败" and "`draft: true` 的条目不出现在构建产物与列表中"
- [X] T007 Create SiteConfig with brand, nav, footer and SEO defaults in `src/content/site-config.json`, enforcing "品牌名、标识、价值主张、描述、联系邮箱与法律信息必填"
- [X] T008 Create base layout with semantic landmarks, skip link and SEO meta in `src/layouts/BaseLayout.astro`
- [X] T009 [P] Build consistent navigation and footer components in `src/components/SiteNav.astro`, `src/components/SiteFooter.astro`
- [X] T010 [P] Build reusable CTA and card components in `src/components/CtaButton.astro`, `src/components/Card.astro`
- [X] T011 Create placeholder entries for all collections to unblock build in `src/content/capabilities/`, `src/content/scenarios/`, `src/content/cases/`, `src/content/help/`, `src/content/pages/`
- [X] T012 Establish accessibility baseline (focus styles, `alt` enforcement, semantic headings) in `src/styles/global.css`
- [X] T013 [P] Add static assets `public/favicon.svg`, `public/robots.txt`, `public/og-default.svg`
- [X] T014 Configure sitemap integration and canonical metadata in `astro.config.mjs`
- [X] T015 [P] Set up Playwright and Lighthouse configuration in `tests/playwright.config.ts`, `tests/lighthouse/lighthouserc.json`
- [X] T016 Verify `npm run check` and `npm run build` pass with foundation in `package.json`

**Checkpoint**: Foundation ready — user story implementation can now begin.

---

## Phase 3: User Story 1 - 首次访问即在首页理解企业定位 (Priority: P1) 🎯 MVP

**Goal**: 访客在首页首屏即可理解企业定位、核心能力并找到下一步入口。

**Independent Test**: 让未接触过该企业的测试用户仅浏览首页，随后请其复述企业定位与主要能力，并指出下一步想访问的板块；能正确复述并找到入口即通过。

### Implementation for User Story 1

- [X] T017 [P] [US1] Implement hero with brand tagline, capability overview and primary CTA in `src/components/Hero.astro`
- [X] T018 [P] [US1] Compose homepage from hero, capability cards and CTA in `src/pages/index.astro`
- [X] T019 [US1] Wire nav active state and footer links from SiteConfig in `src/components/SiteNav.astro`, `src/components/SiteFooter.astro`
- [X] T020 [US1] Apply responsive layout rules for 1440/768/375px in `src/styles/global.css`
- [X] T021 [US1] Ensure keyboard focus order and skip link on homepage in `src/layouts/BaseLayout.astro`, `src/components/Hero.astro`
- [X] T022 [US1] Add page-level title, description and OG metadata for homepage in `src/pages/index.astro`

**Checkpoint**: User Story 1 is fully functional and independently testable.

---

## Phase 4: User Story 2 - 按能力与场景评估产品或服务 (Priority: P1)

**Goal**: 访客可按能力或业务场景了解方案并判断匹配度。

**Independent Test**: 让测试用户带着一个具体业务问题进入官网，仅使用公开页面找到对应场景说明，并能说出该方案如何解决其问题。

### Implementation for User Story 2

- [X] T023 [P] [US2] Author capability entries in `src/content/capabilities/`, enforcing "`slug` 唯一；`title`、`value`、`usage` 必填；`draft: true` 的条目不出现在构建产物与列表中"
- [X] T024 [P] [US2] Author scenario entries in `src/content/scenarios/`, enforcing "至少关联 1 项 Capability；`role`、`problem`、`solution`、`outcomes` 必填"
- [X] T025 [US2] Implement capability list page in `src/pages/capabilities/index.astro`
- [X] T026 [US2] Implement capability detail pages in `src/pages/capabilities/[slug].astro`
- [X] T027 [US2] Implement scenario list page in `src/pages/scenarios/index.astro`
- [X] T028 [US2] Implement scenario detail pages with capability back-links in `src/pages/scenarios/[slug].astro`
- [X] T029 [P] [US2] Add capability/scenario relation queries in `src/components/CapabilityList.astro`, `src/components/ScenarioList.astro`
- [X] T030 [US2] Ensure 3-click path from homepage to scenario detail in `src/pages/index.astro`, `src/components/SiteNav.astro`

**Checkpoint**: User Story 2 is independently functional; homepage still works.

---

## Phase 5: User Story 3 - 发起咨询或申请试用 (Priority: P1)

**Goal**: 访客可提交咨询并获得确认，企业侧可在外部服务中查看线索。

**Independent Test**: 测试用户从首页行动入口进入表单并完成提交，收到成功确认；同时企业侧可查看该条需求记录。

### Implementation for User Story 3

- [X] T031 [P] [US3] Build contact form with name, company, email, phone, message and sourceSection in `src/components/ContactForm.astro`
- [X] T032 [P] [US3] Implement client-side validation for required fields, email format and optional phone pattern in `src/scripts/contact-form.ts`
- [X] T033 [US3] Implement submit to `PUBLIC_FORMSPREE_ENDPOINT` with 2xx success and 4xx/5xx failure handling in `src/scripts/contact-form.ts`
- [X] T034 [US3] Add duplicate-submission guard and "已收到" feedback in `src/scripts/contact-form.ts`
- [X] T035 [US3] Create contact page embedding the form in `src/pages/contact.astro`
- [X] T036 [US3] Wire CTA buttons on homepage, capability and scenario pages to contact page in `src/components/CtaButton.astro`
- [X] T037 [P] [US3] Emit `form_submit` event without personal data per analytics contract in `src/scripts/analytics.ts`
- [X] T038 [US3] Add success, failure and follow-up messaging copy in `src/components/ContactForm.astro`

**Checkpoint**: User Story 3 is independently functional; form does not use any self-built backend.

---

## Phase 6: User Story 4 - 验证企业可信度 (Priority: P2)

**Goal**: 访客可通过客户案例、安全合规、隐私与法律信息建立信任。

**Independent Test**: 新访客仅通过官网公开页面，即可找到客户案例与安全说明，并说出企业具备哪些可信依据。

### Implementation for User Story 4

- [X] T039 [P] [US4] Author case study entries in `src/content/cases/`, enforcing "`client`、`background`、`results` 必填；客户标识按脱敏约定填写"
- [X] T040 [P] [US4] Author security, privacy and legal pages in `src/content/pages/`, enforcing "`title`、`body` 必填；隐私说明须包含收集范围、使用目的与联系方式"
- [X] T041 [US4] Implement case list and detail pages in `src/pages/cases/index.astro`, `src/pages/cases/[slug].astro`
- [X] T042 [US4] Implement security and compliance page in `src/pages/security.astro`
- [X] T043 [US4] Implement privacy and legal pages in `src/pages/privacy.astro`, `src/pages/legal.astro`
- [X] T044 [US4] Add company identity and legal links to footer in `src/components/SiteFooter.astro`

**Checkpoint**: User Story 4 is independently functional; earlier stories unaffected.

---

## Phase 7: User Story 5 - 自助获取帮助信息 (Priority: P2)

**Goal**: 访客可快速找到常见问题与使用指南，并在无答案时转入咨询。

**Independent Test**: 测试用户带着一个常见使用问题进入官网，可在 3 次点击内找到对应帮助入口。

### Implementation for User Story 5

- [X] T045 [P] [US5] Author help article entries in `src/content/help/`, enforcing "`title`、`category`、`body` 必填；正文图片必须提供 `alt`"
- [X] T046 [US5] Implement help center index with categories in `src/pages/help/index.astro`
- [X] T047 [US5] Implement help article detail pages in `src/pages/help/[slug].astro`
- [X] T048 [US5] Add help entry to nav and "still need help" CTA in `src/components/SiteNav.astro`, `src/pages/help/[slug].astro`
- [X] T049 [US5] Add search-friendly title and description to help pages in `src/pages/help/[slug].astro`

**Checkpoint**: User Story 5 is independently functional.

---

## Phase 8: User Story 6 - 运营人员独立维护内容 (Priority: P3)

**Goal**: 授权运营人员通过纯前端后台维护内容并控制草稿与发布。

**Independent Test**: 运营人员完成一次文案与图片更新并发布后，访客在官网可见更新结果，全程无需技术人员介入。

### Implementation for User Story 6

- [X] T050 [P] [US6] Create Decap CMS frontend entry page in `admin/index.html`
- [X] T051 [US6] Configure CMS collections matching content schema in `admin/config.yml`, enforcing "`draft: true`：仅在 `/admin/` 后台可由授权人员查看；不进入 `sitemap.xml`、列表页与详情页"
- [X] T052 [US6] Configure Git provider OAuth / Git Gateway authentication per cms-auth contract in `admin/config.yml`
- [X] T053 [P] [US6] Create internal editor guide with `draft: true` in `src/content/pages/editor-guide.md`
- [X] T054 [US6] Verify draft entries are excluded from build and sitemap in `src/content/config.ts`, `astro.config.mjs`
- [X] T055 [P] [US6] Document publish and rebuild procedure in `specs/001-enterprise-website/quickstart.md`

**Checkpoint**: All six user stories are independently functional.

---

## Phase 9: Polish & Cross-Cutting Concerns

**Purpose**: 影响多个故事的收尾工作

- [X] T056 [P] Run accessibility pass for alt text, keyboard order and contrast in `src/components/`, `src/pages/`
- [X] T057 [P] Optimize images and add width/height attributes in `public/`, `src/assets/`
- [X] T058 Configure analytics script loader with graceful failure in `src/scripts/analytics.ts`
- [X] T059 Run `npm run check`, `npm run test:e2e`, `npm run lighthouse` per `specs/001-enterprise-website/quickstart.md`
- [X] T060 Run `npm run build` and verify `dist/` contains only static files

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: 无依赖，可立即开始
- **Foundational (Phase 2)**: 依赖 Setup 完成；阻塞所有用户故事
- **User Stories (Phase 3 ~ 8)**: 均依赖 Foundational 完成，之后可按优先级顺序或并行推进
- **Polish (Phase 9)**: 依赖所有已完成的用户故事

### User Story Dependencies

- **US1 (P1)**: Foundational 后可开始，不依赖其他故事
- **US2 (P1)**: Foundational 后可开始，可与 US1 集成但保持独立可测
- **US3 (P1)**: Foundational 后可开始；CTA 接线可与 US1/US2 并行，表单本身独立
- **US4 (P2)**: Foundational 后可开始，不依赖其他故事
- **US5 (P2)**: Foundational 后可开始，不依赖其他故事
- **US6 (P3)**: Foundational 后可开始；依赖各内容集合已存在（T006）

### Within Each User Story

- 内容条目先于展示页面；共享组件先于页面组装
- 核心实现先于跨页面集成
- 每个故事完成后在该检查点独立验证

### Parallel Opportunities

- Phase 1 与 Phase 2 中标记 [P] 的任务可并行（文件互不重叠）
- Foundational 完成后，US1 ~ US6 可由不同人员并行推进
- 每个故事内标记 [P] 的内容编写任务可并行

---

## Parallel Example: User Story 1

```bash
Task: "T017 Implement hero with brand tagline, capability overview and primary CTA in src/components/Hero.astro"
Task: "T018 Compose homepage from hero, capability cards and CTA in src/pages/index.astro"
```

## Parallel Example: User Story 2

```bash
Task: "T023 Author capability entries in src/content/capabilities/"
Task: "T024 Author scenario entries in src/content/scenarios/"
Task: "T029 Add capability/scenario relation queries in src/components/CapabilityList.astro, src/components/ScenarioList.astro"
```

## Parallel Example: User Story 3

```bash
Task: "T031 Build contact form in src/components/ContactForm.astro"
Task: "T032 Implement client-side validation in src/scripts/contact-form.ts"
Task: "T037 Emit form_submit event without personal data in src/scripts/analytics.ts"
```

## Parallel Example: User Story 4

```bash
Task: "T039 Author case study entries in src/content/cases/"
Task: "T040 Author security, privacy and legal pages in src/content/pages/"
```

## Parallel Example: User Story 5

```bash
Task: "T045 Author help article entries in src/content/help/"
Task: "T046 Implement help center index in src/pages/help/index.astro"
```

## Parallel Example: User Story 6

```bash
Task: "T050 Create Decap CMS frontend entry page in admin/index.html"
Task: "T053 Create internal editor guide with draft: true in src/content/pages/editor-guide.md"
Task: "T055 Document publish and rebuild procedure in specs/001-enterprise-website/quickstart.md"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. 完成 Phase 1 Setup
2. 完成 Phase 2 Foundational（阻塞项，必须先完成）
3. 完成 Phase 3 User Story 1
4. **STOP and VALIDATE**: 独立验证首页故事（复述定位、找到入口、键盘与响应式）
5. 可部署/演示 MVP

### Incremental Delivery

1. Setup + Foundational → 基础就绪
2. 加入 US1 → 独立验证 → 部署 MVP
3. 加入 US2 → 独立验证 → 部署
4. 加入 US3 → 独立验证 → 部署
5. 依次加入 US4、US5、US6，每步不破坏既有故事

### Parallel Team Strategy

1. 团队共同完成 Setup + Foundational
2. Foundational 后：
   - 开发者 A：US1 + US2
   - 开发者 B：US3 + US4
   - 开发者 C：US5 + US6
3. 各故事独立完成后集成

---

## Notes

- [P] 任务表示不同文件、无未完成依赖，可并行
- [Story] 标签用于追溯用户故事
- 所有任务均遵循 `- [ ] [TaskID] [P?] [Story?] Description with file path` 格式
- 规格未显式要求按故事拆分测试任务；为便于验证，补充了最小冒烟测试 `tests/e2e/smoke.spec.ts`，并在 Phase 9 执行全部验证命令
- 上一轮澄清中"首期是否提供产品下载入口"尚未回答，本任务列表按当前规格默认不实现下载入口；若确认需要，应在 US3 增加下载相关任务
- Commit after each task or logical group
- Stop at any checkpoint to validate the story independently
