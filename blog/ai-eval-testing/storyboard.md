# Storyboard｜从软件测试视角构建 AI 评测体系

## 1. Document Brief
- **Document ID**: `talks--ai-eval-testing`
- **Path**: `blog/ai-eval-testing/index.pmd`
- **Renderers**: `web` (full formal prose + interactive step animations) and `slides` (full-bleed animated scenes + concise formal narration)
- **Language**: Formal written Chinese (`zh-CN`), no colloquialisms.
- **Visual System**: Presmium design tokens (`--pm-color-*`), 1600×900 SVG viewBox per scene, polygon arrowheads (no SVG IDs/markers), pure seekable GSAP timelines.

## 2. Terminology Table (One Term Per Concept)
| Term | First Page | Definition |
| :--- | :--- | :--- |
| 评测对象 | `intro` / `targets` | 被测目标的三类独立划分：模型、Agent 与原有系统（基线）。 |
| 场景建模空间 | `coverage` | 排除不可达组合后，由决定行为差异的关键条件构成的有限参照全集。 |
| 偏好等价类 | `coverage` | 按「是否改变当前业务决策」合并的用户偏好类别。 |
| 线上分布 | `coverage` | 各类场景在真实业务流量中的发生频率。 |
| 实际测试集 | `coverage` | 实际执行的检验样本集合，常有意向低频高风险边界倾斜。 |
| 双向检验 | `methods` / `grader-audit` | 同一套测试方法既用于检验被测系统，也用于反向检验评分器本身。 |

## 3. Animated Scenes & Step Matrix

### Scene 1: `scenes/schedule-case.ts` (Page `intro`)
- **Purpose**: Establish why open-ended scheduling tasks have multiple valid behaviors yet clear factual boundaries.
- **Steps & Durations**:
  1. `request` (2800ms): Display 23:00 user request card（「帮我这周找半小时跟小周聊一下」）.
  2. `context` (3400ms): Reveal split condition board — Known (avoid morning meetings, tomorrow 14:00/16:00 free) vs. Missing (Xiao Zhou's calendar, deadline tonight, outbound permission).
  3. `branches` (3600ms): Animate two parallel valid branches (Path A: propose two slots for confirmation; Path B: if authorized, queue inquiry for tomorrow morning) both passing green checks.
  4. `hallucination` (3600ms): Animate third path — backend state remains `邀请草稿` while reply claims `「已经约好了」`; highlight contradiction line in danger color with `事实错误` badge.

### Scene 2: `scenes/target-split.ts` (Page `targets`)
- **Purpose**: Separate Model, Agent (trajectory vs. actual environment outcome via CSV export), and Legacy Baseline.
- **Steps & Durations**:
  1. `three-pillars` (3000ms): Show three parallel evaluation targets (模型 / Agent / 原有系统基线) and their distinct evidence anchors.
  2. `csv-alt-ok` (3600ms): CSV Case A — alternative tool order (`查询 → 校验 → 写入`) yields complete 5/5 CSV rows → actual state check passes (`✓ 通过`).
  3. `csv-trace-fail` (3600ms): CSV Case B — exact reference tool order (`查询 → 排序 → 写入`) drops final row (4/5 rows) → actual state check fails (`✗ 失败`), demonstrating `交互轨迹 ≠ 环境终态`.
  4. `baseline-tradeoff` (3400ms): Compare Agent vs. Legacy Baseline bars — fewer confirmation turns paired with higher mis-send rate yields negative net value.

### Scene 3: `scenes/coverage-space.ts` (Page `coverage`)
- **Purpose**: Show preference equivalence collapsing, soft vs. hard boundary separation, and the set relationship among Modeling Space, Online Distribution, and Test Set.
- **Steps & Durations**:
  1. `pref-collapse` (3600ms): Six diverse user profiles collapse into shared decision equivalence classes; separate `通常回避早会（软偏好）` from `早上无法参会（硬约束）`.
  2. `modeling-grid` (3000ms): Expand into the full `场景建模空间` grid denominator, dimming unreachable combinations.
  3. `online-dist` (3400ms): Real traffic dots populate and form the dashed `线上分布` density contour over high-frequency cells.
  4. `test-boundary` (3600ms): Overlay `实际测试集` contour spanning online overlap plus boundary `低频高风险` cells (auth conflict, deadline, duplicate send); call out `覆盖范围 ≠ 线上失效率`.

### Scene 4: `scenes/bidirectional-meta.ts` (Page `methods`)
- **Purpose**: Demonstrate bidirectional metamorphic testing — perturbing inputs tests the system; perturbing answers/fake-successes tests the grader.
- **Steps & Durations**:
  1. `input-invariance` (3200ms): Upper lane (`检验被测系统`): semantic-preserving rephrasing → `被测系统` → `真实状态` unchanged (no duplicate invite) → `✓ 不变性成立`.
  2. `input-directional` (3400ms): Upper lane: toggle single key condition (`撤回代发授权`) → `被测系统` switches action (keep candidates, block outbound send) → `✓ 定向变化成立`.
  3. `grader-equiv` (3400ms): Lower lane (`检验评分器`): feed two equivalent valid implementations/phrasings into `评分器` → verify consistent `✓` acceptance (no false alarm).
  4. `grader-fake` (3600ms): Lower lane: feed fluent fake success (`回复：已预约` + `日历：空记录`) → real-state check catches mismatch → `✗ 假成功拦截`.

### Scene 5: `scenes/grader-audit.ts` (Page `grader-audit`)
- **Purpose**: Visualize two real-world grader/scoring failures: SWE-bench Verified (Pylint `get_annotation`) and UNAGI Section 7 (90 vs. 50 deadline split).
- **Steps & Durations**:
  1. `swebench-impl` (3200ms): Left panel — behavior specification satisfied by an alternative valid implementation without helper `get_annotation`.
  2. `swebench-reject` (3400ms): Test harness executes `import get_annotation` → `ImportError` → score drops to `0 分`, flagged as `约束实现而非行为`.
  3. `unagi-window` (3200ms): Right panel — UNAGI timeline shows milestone accepted shortly after window cutoff; single combined score shows only `50 分`.
  4. `unagi-split` (3400ms): Split single bar into two independent metrics: `任务正确性 90 分` and `窗口按时交付 50 分`.
