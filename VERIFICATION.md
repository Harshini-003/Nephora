# Evidence
- Initial Actions run 48988244928 built the Docker stack, passed four backend and five frontend tests, ran Playwright and published Pages.
- The logo initially failed to resolve in a screenshot. The client now uses a bundled asset. A subsequent Windows encoding regression in the budget assertion was corrected in 49cc0b0.
- Run 48988560107 passed services, demo and Pages. Browser workflows were also executed against the public site. Run 48989124171 added three Boto3 Stubber tests and verified that registered users survived a MySQL container restart.
- Playwright exercises search, resource details, hash navigation, budget persistence, downloads and widths 320 through 1920. The browser suite now checks logo loading and incident acknowledgement.
- Terraform 1.12.2 validated the offline root locally. Module validation in Actions initializes providers with the backend disabled. No apply or destroy was performed.
- npm reported zero known vulnerabilities at installation. Pattern scans reviewed tracked filenames and history for common key formats. These checks cannot guarantee absence of vulnerabilities.
- The API has a single shared workspace. Only synthetic records are appropriate. Do not expose the Docker services publicly. AWS tests are simulations. No AWS permissions or pricing were verified live.
- Run 48989579403 passed all three jobs including format checks and validation of nine AWS modules. The updated browser suite passed locally. The screenshot gallery includes the rendered simulation and mobile checks.
- Local Compose verification passed with five running services. The local web image used a host Vite build with cached Nginx. CI tested the standard multistage Dockerfile. Seven backend tests passed with one Starlette test-client deprecation warning. Playwright verified admin login, protected dashboard, logout and Swagger. Reviewed 31 rendered screenshots.
