# Zimvest – Zimbabwe Investment Opportunities System

Purpose: help potential investors check information on investment opportunities in Zimbabwe and make better-informed decisions.

## Folder structure
- 01_sources_from_drive/  – copy ALL files from the Google Drive folder here (raw, untouched)
- 02_knowledge_base/      – cleaned, structured versions of the sources
  - sectors/        one file per sector (mining, agriculture, energy, property, ICT, tourism, manufacturing, financial)
  - regulations/    ZIDA, tax (ZIMRA), exchange control (RBZ), land tenure, local-ownership rules, SEZs
  - market_data/    currency, inflation, ZSE/VFEX, interest rates, commodity prices (always dated)
  - opportunities/  one file per opportunity using the template in 03_prompts/opportunity_template.md
- 03_prompts/             – master prompt, opportunity template, scoring rubric
- 04_outputs/             – generated investor briefs and comparisons

## How to use
1. Download the Drive folder and put its files in 01_sources_from_drive/.
2. Convert/clean each source into 02_knowledge_base/ (one topic per file, with source + date at the top).
3. Start a chat (or Claude Project) and paste 03_prompts/master_prompt.md as the system prompt / project instructions.
4. Upload the knowledge_base files. Ask questions such as "Compare solar vs. lithium opportunities for a USD 500k investor."
5. Update files whenever data changes; stale data is the biggest risk to this system.
