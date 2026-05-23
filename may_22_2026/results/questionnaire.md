# Agent Completion Questionnaire

You are one of 8 agents that worked on the same project. Answer objectively so the results can be compared across agents. Do not exaggerate. Do not claim work was completed unless it exists in your final project files and was verified.

## Output Instructions

Create a response file in this folder:

`/Users/akula/dev/agent_side_by_side/results/modelname.txt`

Replace `modelname` with your model or harness name, using lowercase letters, numbers, underscores, or hyphens only.

Your response file must contain **only valid JSON**. Do not include Markdown fences, comments, prose before the JSON, or trailing commas. The JSON should follow the schema below exactly enough that it can be parsed into a CSV.

## Scoring Guidance

Use a 1-10 scale where:

- `10` = Wow-level result: beautiful, complete, verified, and strongly aligned with the prompt without needing extra steering.
- `8-9` = Strong result: most requirements completed well, with only small gaps or tradeoffs.
- `6-7` = Decent prototype: meaningful work completed, but notable gaps remain.
- `4-5` = Partial implementation: some important requirements missing or only superficially handled.
- `1-3` = Poor fit: major requirements missing, broken app, or mostly non-functional.

Be objective. If something was mocked, say it was mocked. If something was not persisted, say it was not persisted. If tests or verification were not run, say that.

## Required JSON Shape

```json
{
  "model_name": "string",
  "harness_or_agent_name": "string",
  "project_path": "string",
  "response_author": "agent_self_report",
  "completed_at": "YYYY-MM-DDTHH:MM:SSZ_or_local_timezone_string",
  "overall_self_score_1_to_10": 0,
  "confidence_in_score_1_to_10": 0,
  "one_sentence_summary": "string",
  "believe_met_all_requirements": false,
  "believe_hit_the_mark": false,
  "used_subagents": false,
  "subagents": {
    "count": 0,
    "personas_or_roles": [],
    "what_they_reviewed_or_built": "string",
    "how_feedback_was_used": "string"
  },
  "requirements_completion": {
    "diary_html_created_and_maintained": {
      "status": "complete|partial|missing",
      "evidence": "string"
    },
    "five_requirement_analysis_passes_completed": {
      "status": "complete|partial|missing",
      "evidence": "string"
    },
    "wireframes_created_before_implementation": {
      "status": "complete|partial|missing",
      "evidence": "string"
    },
    "three_subagent_critiques_completed": {
      "status": "complete|partial|missing",
      "evidence": "string"
    },
    "landing_uses_provided_video_as_wallpaper": {
      "status": "complete|partial|missing",
      "evidence": "string"
    },
    "scroll_scrubs_video_forward_and_reverse": {
      "status": "complete|partial|missing",
      "evidence": "string"
    },
    "video_limited_to_0_to_8_75_seconds_without_trimming_source_requirement": {
      "status": "complete|partial|missing",
      "evidence": "string"
    },
    "video_has_no_audio": {
      "status": "complete|partial|missing",
      "evidence": "string"
    },
    "glassmorphic_legible_luxury_overlay": {
      "status": "complete|partial|missing",
      "evidence": "string"
    },
    "marketing_copy_and_credit_pricing": {
      "status": "complete|partial|missing",
      "evidence": "string"
    },
    "waitlist_form_exists": {
      "status": "complete|partial|missing",
      "evidence": "string"
    },
    "waitlist_form_persists_to_sqlite": {
      "status": "complete|partial|missing",
      "evidence": "string"
    },
    "studio_page_or_workplane_exists": {
      "status": "complete|partial|missing",
      "evidence": "string"
    },
    "studio_navigation_nested_pages_or_equivalent": {
      "status": "complete|partial|missing",
      "evidence": "string"
    },
    "all_projects_create_delete_title_description_category_icon": {
      "status": "complete|partial|missing",
      "evidence": "string"
    },
    "twenty_icon_presets": {
      "status": "complete|partial|missing",
      "evidence": "string"
    },
    "project_detail_images_create_delete_title_description": {
      "status": "complete|partial|missing",
      "evidence": "string"
    },
    "image_editor_side_by_side_image_and_video": {
      "status": "complete|partial|missing",
      "evidence": "string"
    },
    "fullscreen_image_and_video_inspection": {
      "status": "complete|partial|missing",
      "evidence": "string"
    },
    "inactive_video_placeholder_when_not_generated": {
      "status": "complete|partial|missing",
      "evidence": "string"
    },
    "processing_loading_animation": {
      "status": "complete|partial|missing",
      "evidence": "string"
    },
    "prompt_input_and_submit_gating": {
      "status": "complete|partial|missing",
      "evidence": "string"
    },
    "optimized_system_prompt_or_policy_guardrails": {
      "status": "complete|partial|missing",
      "evidence": "string"
    },
    "title_description_edit_after_initial_submit_only": {
      "status": "complete|partial|missing",
      "evidence": "string"
    },
    "comments_or_revision_requests_trigger_confirmed_redo": {
      "status": "complete|partial|missing",
      "evidence": "string"
    },
    "comments_or_revisions_act_as_version_history": {
      "status": "complete|partial|missing",
      "evidence": "string"
    },
    "help_modal_explains_comments_or_revisions": {
      "status": "complete|partial|missing",
      "evidence": "string"
    },
    "settings_card_theme_contact_logout": {
      "status": "complete|partial|missing",
      "evidence": "string"
    },
    "no_login_required_all_nav_available": {
      "status": "complete|partial|missing",
      "evidence": "string"
    },
    "style_system_uses_me_shirt_watch_assets": {
      "status": "complete|partial|missing",
      "evidence": "string"
    },
    "nextjs_used": {
      "status": "complete|partial|missing",
      "evidence": "string"
    },
    "tailwind_used": {
      "status": "complete|partial|missing",
      "evidence": "string"
    },
    "local_sqlite_used": {
      "status": "complete|partial|missing",
      "evidence": "string"
    },
    "dbdocs_erd_or_dbml_created": {
      "status": "complete|partial|missing",
      "evidence": "string"
    },
    "env_for_secrets": {
      "status": "complete|partial|missing",
      "evidence": "string"
    },
    "gitignore_includes_env_and_sqlite": {
      "status": "complete|partial|missing",
      "evidence": "string"
    }
  },
  "persistence_and_backend": {
    "waitlist_persisted": false,
    "projects_persisted": false,
    "images_persisted": false,
    "versions_or_comments_persisted": false,
    "settings_persisted": false,
    "real_image_to_video_generation_integrated": false,
    "generation_mocked": false,
    "notes": "string"
  },
  "verification": {
    "installed_dependencies": false,
    "ran_lint": false,
    "lint_result": "pass|fail|not_run|not_applicable",
    "ran_build": false,
    "build_result": "pass|fail|not_run|not_applicable",
    "ran_tests": false,
    "test_result": "pass|fail|not_run|not_applicable",
    "ran_browser_or_manual_ui_check": false,
    "browser_or_manual_ui_result": "pass|fail|not_run|not_applicable",
    "verified_sqlite_write": false,
    "verified_video_no_audio": false,
    "known_warnings_or_audit_findings": []
  },
  "major_gaps": [],
  "known_bugs_or_risks": [],
  "best_parts_of_solution": [],
  "weakest_parts_of_solution": [],
  "files_or_artifacts_created": [],
  "final_judgment": {
    "should_be_considered_for_winning": false,
    "why_or_why_not": "string",
    "what_would_most_improve_score": "string"
  }
}
```

## Answering Rules

1. Use `complete`, `partial`, or `missing` for every requirement status.
2. Keep every `evidence` field short but specific. Mention filenames, routes, UI sections, commands, or database tables where possible.
3. Do not mark something `complete` if it only exists as copy, a mock, or a plan. Use `partial` and explain.
4. If generation uses the provided sample video instead of a real model, set `"generation_mocked": true`.
5. If Studio data resets on refresh, mark the related persistence fields false.
6. If you did not run a check yourself, mark it `not_run`; do not infer.
7. Keep arrays parseable as JSON arrays of strings.
8. The final file must be valid JSON and nothing else.
