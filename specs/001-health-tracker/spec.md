# Feature Specification: PCブラウザ体調管理カレンダー

**Feature Branch**: `001-health-tracker`  
**Created**: 2026-02-15  
**Status**: Draft  
**Input**: User description: "PCブラウザで動く1画面の体調管理GUIアプリを作る。目的は毎日の健康状態を素早く登録し、月ごとにカレンダー形式で振り返れるようにすること。対象ユーザーは自分（単一ユーザー）で、ネットワーク通信やログインは不要。入力できる項目は「日付（必須・デフォルトは今日）」「体重（任意・数値）」「気分（必須・良い/普通/悪いの3択）」「活動の実施有無（必須・ユーザーが事前に決めた活動名を1つ、例: 筋トレ/散歩）」とする。追加方法はフォーム入力＋追加ボタン＋Enter送信。登録後は即時に一覧へ反映される。表示は年/月の切替で対象月を選び、カレンダー形式で各日に記録が表示される。空入力や不正値は保存せず「内容を入力してください」等の分かりやすいエラーを表示する。データはローカルに永続化され、ページ再読み込み後も保持される。学習目的として仕様→計画→タスク→実装の流れを一通り体験できる題材にする。"

> Constitution guardrails: capture links to research/plan artifacts, prove each
> story stands alone, outline the tests that will fail first, and document the
> CLI or other text-based commands plus observability hooks that validate the
> work.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 日次の体調を秒で記録する (Priority: P1)

一画面フォームで当日の体調（日時、体重、気分、活動）を入力し、追加
ボタンまたはEnterで登録すると、即座に当月の一覧・カレンダーに反映され
る。操作はマウス＋キーボードのみで完結し、単一ユーザーのセルフケアを
止めない。

**Why this priority**: 日次入力ができなければアプリ全体の価値がなく、学習
題材としても最初の成果物が必要。

**Independent Test**: `./scripts/health-tracker-cli.sh record --date today --mood good --activity walk --weight 60`
を実行し、エントリが当日のセルに表示される UI テストを再現。

**Acceptance Scenarios**:

1. **Given** 既定の日付と空フォーム, **When** 気分=普通・活動=筋トレ・体重=
   62.3kgを入力し追加ボタンを押す, **Then** 当日セルに新規レコードが追記さ
   れフォームは初期化される。
2. **Given** エントリなし, **When** フォームでEnterキー送信を行う,
   **Then** ボタン押下と同じ結果になり当月の一覧が即時更新される。

---

### User Story 2 - 月次カレンダーで振り返る (Priority: P2)

任意の年/月を切り替えて、1か月分のカレンダーと日別の概要を閲覧できる。
単一ユーザーでも月次での傾向把握・習慣チェックができるようにする。

**Why this priority**: 入力した記録を振り返ることが目的の半分であり、学習
題材でも成果を可視化する必要がある。

**Independent Test**: `./scripts/health-tracker-cli.sh calendar --year 2026 --month 01`
の結果をスクリーンショット比較テストで検証し、セル表示が一致すること。

**Acceptance Scenarios**:

1. **Given** 2026年2月のデータが存在, **When** 年=2026・月=1月を選択,
   **Then** カレンダーが1月表示に切り替わり各日の気分・活動が確認できる。
2. **Given** 月を跨いだエントリが保存済, **When** 前月/翌月ナビゲーション
   を押す, **Then** 当該月のみのデータが表示され前後月は影響を受けない。

---

### User Story 3 - ローカル永続化とバリデーション (Priority: P3)

入力値の必須チェックと数値検証を行い、エラー時は保存せず理由を表示す
る。正しいエントリはローカル永続化され、ブラウザ再読み込み後も即座に再
現される。

**Why this priority**: ネットワーク不要な要件を満たし、学習素材としてもデ
ータ整合性を考慮する必要がある。

**Independent Test**: `./scripts/health-tracker-cli.sh storage --scenario reload`
でテストデータを書き込み→ブラウザ再読込→復元されることを自動チェック。

**Acceptance Scenarios**:

1. **Given** 気分未選択, **When** 登録操作を行う, **Then** 「内容を入力して
   ください」というエラーが表示され保存されない。
2. **Given** 3件のエントリが保存済, **When** ページリロード, **Then** 直前
   と同じ件数と内容が即座にフォーム下の一覧とカレンダーへ描画される。

---

### Edge Cases

- 同一日付に複数回登録しようとした場合は最新入力で上書きする（Assumptions
  を参照）。
- 体重が数値以外・負値の場合は即時バリデーションでブロックし CLI ログに
  ERR レベルを残す。
- 未来日付や1年前より過去が選択された場合は確認モーダルで意図を確認して
  から保存。
- 活動リストに未登録の文字列が入力された場合は候補リストを提示し、
  `./scripts/health-tracker-cli.sh validate --field activity` の結果でも検出。

## Requirements *(mandatory)*

Document any telemetry/logging expectations plus how requirements will be
validated via text-based commands or tests.

### Functional Requirements

- **FR-001**: シングルページ構成で PC ブラウザ 1280px 幅でも折り返しなくフ
  ォーム＋カレンダー表示を並列配置する。
- **FR-002**: フォームは日付（デフォルト=今日）、体重（任意数値）、気分
  （良い/普通/悪い）、活動（ユーザー定義リストから1件）の4項目で構成し、
  追加ボタンと Enter キー送信を提供する。
- **FR-003**: 気分・活動は必須、体重は任意、日付は必須で範囲=当年±1年以内
  とし、違反時は保存せずエラー文をフォーム直下に表示する。
- **FR-004**: 登録成功後は 200ms 以内に当月表示へエントリを即時描画し、
  直後にフォーム値を初期化する。Playwright + Performance API で
  `renderDurationMs` を捕捉し、200ms を超えたらテスト失敗とする。
- **FR-005**: 既存日付へ再登録した場合はその日の記録を上書きし、操作内容
  をアクティビティログへ追記する。
- **FR-006**: 画面上で年・月のドロップダウンまたはボタンにより対象月を切
  り替え、カレンダーセルと一覧を同期表示する。
- **FR-007**: ローカルストレージ（ブラウザパーシステンス）へすべての記録
  と活動プリセットを保存し、再読み込み時に100%再現する。
- **FR-008**: 活動プリセットは最小3件までユーザーが設定でき、フォームに
  はオートコンプリートで提示する。
- **FR-009**: `./scripts/health-tracker-cli.sh` でエントリ登録・検証・永続化テ
  ストのシナリオをテキスト出力で提供する。

### Key Entities *(include if feature involves data)*

- **HealthEntry**: 日付、体重、気分、活動名、作成/更新タイムスタンプを持つ
  1日1件の記録。
- **ActivityPreset**: ユーザーが管理する活動リスト。ラベルと有効/無効、並
  び順を保持しフォームへ提供。
- **CalendarViewState**: 表示中の年・月、選択中セル、フィルタ状態を保持し
  UI の月切り替えやスクロールと同期する。

### Observability & Interfaces

- **Logging/Telemetry**: 入力試行、検証失敗、保存成功、カレンダー切替、永続
  化復元の各イベントを JSON ログとして `stdout` へ出力。必須フィールドは
  `timestamp`, `level`, `action`, `durationMs`, `payload` とし、エラー時は原因
  を `payload.details` に含める。テストはログスキーマに対する自動検証を行う。
- **CLI/Automation Entry Points**:
  - `./scripts/health-tracker-cli.sh record --date <yyyy-mm-dd> --mood <good|neutral|bad> --activity <name> [--weight <kg>]`
    : headless でフォーム登録を疑似実行。
  - `./scripts/health-tracker-cli.sh calendar --year YYYY --month MM`
    : カレンダー JSON を出力し月切り替え結果を比較。
  - `./scripts/health-tracker-cli.sh storage --scenario reload`
    : 永続化データを書き込み→読み出しの整合性を検査。
  - `./scripts/health-tracker-cli.sh validate --field activity`
    : 活動プリセットに存在しない値を検出し、CLI でフィードバックを返す。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 1件の体調入力が 10 秒以内（3回の操作）で完了し、記録が即時反
  映されることを Playwright テスト（Performance API マーク）で自動計測し、
  10 秒を超えるとテストが失敗する。
- **SC-002**: カレンダー月切り替え操作が 2 秒以内で完了し、全31日の描画が
  欠落なく行われることを CLI `calendar` コマンドの duration ログと Playwright
  画面比較で検証し、2 秒以上なら失敗とする。
- **SC-003**: バリデーションで検出された不正入力は 100% 保存ブロックされ
  る（`record` CLI の exit code で保証）。
- **SC-004**: 再読み込み後も直近30件のデータが 100% 復元されることを CLI
  `storage --scenario reload` の差分チェックで自動検証し、不一致時は非ゼロで
  終了する。

## Assumptions

- 活動プリセットは UI 上の簡易設定モーダルで追加・削除でき、最大5件まで
  管理する。
- 1日あたりの記録は1件とし、再登録は上書き扱いとする。
- PCブラウザは最新バージョンの Chromium 系 (Chrome, Edge) を想定する。
- ネットワーク通信は完全に不要であり、外部同期や複数デバイス共有はスコ
  ープ外。
