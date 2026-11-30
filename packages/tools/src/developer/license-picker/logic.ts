/*
 * A short guide to common open source licenses. The user answers a few
 * questions, and the tool lists the licenses that fit. The facts come from
 * the license texts; the tool gives no legal advice.
 */

export type LicenseId =
    | "MIT"
    | "Apache-2.0"
    | "BSD-2-Clause"
    | "BSD-3-Clause"
    | "ISC"
    | "MPL-2.0"
    | "LGPL-3.0-or-later"
    | "GPL-3.0-or-later"
    | "AGPL-3.0-or-later"
    | "Unlicense";

export interface License {
    id: LicenseId;
    name: string;
    /** permissive: few conditions; weak: changes to the licensed files stay open; strong: the whole work stays open. */
    copyleft: "none" | "weak" | "strong";
    /** The license gives an explicit patent grant. */
    patents: boolean;
    /** Users of a network service get the source too. */
    network: boolean;
    /** Copies must keep the copyright and license notice. */
    notice: boolean;
    /** Changed files must say that they were changed. */
    stateChanges: boolean;
}

export const LICENSES: readonly License[] = [
    {
        id: "MIT",
        name: "MIT License",
        copyleft: "none",
        patents: false,
        network: false,
        notice: true,
        stateChanges: false,
    },
    {
        id: "ISC",
        name: "ISC License",
        copyleft: "none",
        patents: false,
        network: false,
        notice: true,
        stateChanges: false,
    },
    {
        id: "BSD-2-Clause",
        name: "BSD 2-Clause License",
        copyleft: "none",
        patents: false,
        network: false,
        notice: true,
        stateChanges: false,
    },
    {
        id: "BSD-3-Clause",
        name: "BSD 3-Clause License",
        copyleft: "none",
        patents: false,
        network: false,
        notice: true,
        stateChanges: false,
    },
    {
        id: "Apache-2.0",
        name: "Apache License 2.0",
        copyleft: "none",
        patents: true,
        network: false,
        notice: true,
        stateChanges: true,
    },
    {
        id: "MPL-2.0",
        name: "Mozilla Public License 2.0",
        copyleft: "weak",
        patents: true,
        network: false,
        notice: true,
        stateChanges: false,
    },
    {
        id: "LGPL-3.0-or-later",
        name: "GNU LGPL v3",
        copyleft: "weak",
        patents: true,
        network: false,
        notice: true,
        stateChanges: true,
    },
    {
        id: "GPL-3.0-or-later",
        name: "GNU GPL v3",
        copyleft: "strong",
        patents: true,
        network: false,
        notice: true,
        stateChanges: true,
    },
    {
        id: "AGPL-3.0-or-later",
        name: "GNU AGPL v3",
        copyleft: "strong",
        patents: true,
        network: true,
        notice: true,
        stateChanges: true,
    },
    {
        id: "Unlicense",
        name: "The Unlicense",
        copyleft: "none",
        patents: false,
        network: false,
        notice: false,
        stateChanges: false,
    },
];

export type Answer = "yes" | "no" | "any";

export interface Answers {
    /** Others who change the code must share their changes. */
    shareChanges: Answer;
    /** Sharing also applies when the code runs as a network service. */
    network: Answer;
    /** An explicit patent grant. */
    patents: Answer;
    /** Copies must keep your name. */
    attribution: Answer;
}

export function pickLicenses(answers: Answers): License[] {
    return LICENSES.filter((license) => {
        if (answers.shareChanges === "yes" && license.copyleft === "none") return false;
        if (answers.shareChanges === "no" && license.copyleft !== "none") return false;
        if (answers.network === "yes" && !license.network) return false;
        if (answers.network === "no" && license.network) return false;
        if (answers.patents === "yes" && !license.patents) return false;
        if (answers.attribution === "yes" && !license.notice) return false;
        if (answers.attribution === "no" && license.notice) return false;
        return true;
    });
}

/** The full text of the short permissive licenses, with the year and the holder. */
export function licenseText(id: LicenseId, year: string, holder: string): string | null {
    const line = `Copyright (c) ${year} ${holder}`.trim();
    switch (id) {
        case "MIT":
            return `MIT License

${line}

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
`;
        case "ISC":
            return `ISC License

${line}

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.
`;
        case "BSD-2-Clause":
        case "BSD-3-Clause": {
            const third =
                id === "BSD-3-Clause"
                    ? `
3. Neither the name of the copyright holder nor the names of its
   contributors may be used to endorse or promote products derived from
   this software without specific prior written permission.
`
                    : "";
            return `${id === "BSD-3-Clause" ? "BSD 3-Clause" : "BSD 2-Clause"} License

${line}

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:

1. Redistributions of source code must retain the above copyright notice, this
   list of conditions and the following disclaimer.

2. Redistributions in binary form must reproduce the above copyright notice,
   this list of conditions and the following disclaimer in the documentation
   and/or other materials provided with the distribution.
${third}
THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE
FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,
OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
`;
        }
        default:
            return null;
    }
}

/** The SPDX page of a license, where its official text is. */
export function spdxUrl(id: LicenseId): string {
    return `https://spdx.org/licenses/${id}.html`;
}
