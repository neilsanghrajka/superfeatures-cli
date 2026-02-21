export function runHelp() {
  const output = [
    "superfeatures - feature workflow CLI",
    "",
    "Usage:",
    "  superfeatures init",
    "  superfeatures new <slug> [--spec-only] [--layout window|columns] [--id NNNN]",
    "  superfeatures spec <feature-ref>",
    "  superfeatures build <feature-ref> [--ensure-ready-pr] [--title \"...\"]",
    "  superfeatures cleanup <feature-ref> [--abandon]",
    "  superfeatures list",
    "  superfeatures switch <feature-ref>",
    "  superfeatures status"
  ];

  console.log(output.join("\n"));
}
