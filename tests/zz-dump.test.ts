import { writeFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { it } from "vitest";
import { PasswordInput } from "@/components/forms/password-input";

it("dumps markup", () => {
  const markup = renderToStaticMarkup(
    createElement(PasswordInput, {
      id: "new-password",
      name: "password",
      label: "New password",
      showLabel: "Show password",
      hideLabel: "Hide password",
      autoComplete: "new-password",
      help: "Use at least 10 characters.",
    }),
  );
  writeFileSync("/tmp/markup.html", markup);
});
