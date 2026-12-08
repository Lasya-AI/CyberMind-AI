# DEMO DATA — not the final dataset

`demo_dataset.csv` in this folder is **synthetic, hand-templated demo data**,
generated only so the training pipeline (`ml/train.py`) and the API can be
exercised end-to-end before the team's real dataset exists.

- 240 rows, 120 "scam" and 120 "legitimate", built from a small set of
  templates with randomized filler numbers and URLs.
- It is intentionally small, repetitive, and NOT representative of
  real-world message diversity, wording, or class balance.
- A model trained on this file will report high accuracy because the
  templates are easy to separate — **that accuracy does not reflect
  real-world performance** and must not be reported as such in the project
  report.

**Do not treat this as the final dataset.** Once the team's own dataset
(collected/prepared per the format in `backend/README.md`) is ready, place
it in `backend/data/raw/`, point `ml/train.py` at it instead, and retrain.
