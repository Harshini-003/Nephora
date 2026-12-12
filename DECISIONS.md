# Design decisions
- The project has its own Git root because the parent directory includes unrelated personal files.
- Hash routes keep direct navigation compatible with static hosting. The demo uses browser storage and has no authority over the API.
- CPU missing from discovery remains null. Treating it as zero could misclassify resources as idle.
- Local sessions expire and are revocable. Browser session storage is exposed to same-origin scripts. Keep this prototype on loopback.
- Synthetic resolutions change review state only. No AWS mutation or Terraform execution path exists.
