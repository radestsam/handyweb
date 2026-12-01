import { renderDocument } from "../shared/canvas-pages";
import { layoutResume, type Resume } from "./logic";

/**
 * Draws the resume on canvas pages and returns one PNG for each page. A
 * Persian resume is mirrored: the start side is the right side.
 */
export function renderResume(resume: Resume): Promise<Uint8Array[]> {
    return renderDocument(JSON.stringify(resume), resume.template === "fa", (measure) =>
        layoutResume(resume, measure),
    );
}
