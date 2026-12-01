import { describe, expect, it } from "vitest";
import { buildReadme, type ReadmeSpec } from "./logic";

const empty: ReadmeSpec = {
    name: "",
    tagline: "",
    description: "",
    features: "",
    install: "",
    usage: "",
    usageLanguage: "",
    contributing: false,
    license: "",
    author: "",
    headings: "en",
};

describe("buildReadme", () => {
    it("leaves out empty sections", () => {
        expect(buildReadme(empty)).toBe("# Project\n");
    });

    it("writes every section in order", () => {
        expect(
            buildReadme({
                ...empty,
                name: "HandyWeb",
                tagline: "Tools that run in your browser",
                description: "No uploads.",
                features: "- Fast\n* Private\n\n",
                install: "npm install",
                usage: "handy --help",
                usageLanguage: "bash",
                contributing: true,
                license: "MIT",
                author: "Sara",
            }),
        ).toBe(`# HandyWeb

> Tools that run in your browser

No uploads.

## Features

- Fast
- Private

## Installation

\`\`\`bash
npm install
\`\`\`

## Usage

\`\`\`bash
handy --help
\`\`\`

## Contributing

Contributions are welcome. Open an issue to talk about a change, or send a pull request.

## License

This project is under the MIT license. See [LICENSE](LICENSE).

## Author

Sara
`);
    });

    it("writes Persian headings and keeps code with backticks whole", () => {
        const readme = buildReadme({
            ...empty,
            name: "ابزار",
            usage: "echo ```",
            headings: "fa",
            license: "MIT",
        });
        expect(readme).toContain("## کاربرد\n\n````\necho ```\n````");
        expect(readme).toContain("## مجوز");
    });
});
