import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React, { createRef } from "react";
import { RouterProvider } from "react-aria";
import { vi } from "vitest";
import { Link } from "./Link";

describe("<Link />", () => {
  it("renders an anchor with the link role", () => {
    render(<Link href="/shipments">Shipments</Link>);
    const link = screen.getByRole("link", { name: "Shipments" });
    expect(link.tagName).toBe("A");
    expect(link).toHaveAttribute("href", "/shipments");
  });

  it("forwards its ref to the anchor", () => {
    const ref = createRef<HTMLAnchorElement>();
    render(
      <Link href="/shipments" ref={ref}>
        Shipments
      </Link>,
    );
    expect(ref.current).toBe(screen.getByRole("link"));
  });

  it("applies the variant class", () => {
    render(
      <Link href="#" variant="secondary">
        Jordan Lee
      </Link>,
    );
    expect(screen.getByRole("link")).toHaveClass(/variantSecondary/);
  });

  it("applies standalone and quiet classes together", () => {
    render(
      <Link href="#" isStandalone isQuiet>
        View all
      </Link>,
    );
    const link = screen.getByRole("link");
    expect(link).toHaveClass(/standalone/);
    expect(link).toHaveClass(/quiet/);
  });

  it("ignores isQuiet on an inline link, which stays underlined", () => {
    render(
      <Link href="#" isQuiet>
        guide
      </Link>,
    );
    expect(screen.getByRole("link")).not.toHaveClass(/quiet/);
  });

  describe("target _blank", () => {
    it("announces the new tab and shows a decorative icon", () => {
      const { container } = render(
        <Link href="https://example.com" target="_blank">
          API docs
        </Link>,
      );
      expect(
        screen.getByRole("link", { name: "API docs (opens in a new tab)" }),
      ).toBeInTheDocument();
      expect(
        container.querySelector("svg")?.closest("[aria-hidden]"),
      ).toHaveAttribute("aria-hidden", "true");
    });

    it("defaults rel to noopener noreferrer", () => {
      render(
        <Link href="https://example.com" target="_blank">
          API docs
        </Link>,
      );
      expect(screen.getByRole("link")).toHaveAttribute(
        "rel",
        "noopener noreferrer",
      );
    });

    it("keeps an explicit rel", () => {
      render(
        <Link href="https://example.com" target="_blank" rel="external">
          API docs
        </Link>,
      );
      expect(screen.getByRole("link")).toHaveAttribute("rel", "external");
    });

    it("uses a custom newWindowLabel", () => {
      render(
        <Link
          href="https://example.com"
          target="_blank"
          newWindowLabel="(se abre en una pestaña nueva)"
        >
          Documentación
        </Link>,
      );
      expect(
        screen.getByRole("link", {
          name: "Documentación (se abre en una pestaña nueva)",
        }),
      ).toBeInTheDocument();
    });
  });

  it("shows no icon or new-tab text without target _blank", () => {
    const { container } = render(<Link href="/shipments">Shipments</Link>);
    expect(container.querySelector("svg")).not.toBeInTheDocument();
    expect(screen.getByRole("link")).toHaveAccessibleName("Shipments");
  });

  it("routes through the provider's navigate and useHref", async () => {
    const user = userEvent.setup();
    const navigate = vi.fn();
    render(
      <RouterProvider navigate={navigate} useHref={(href) => `/base${href}`}>
        <Link href="/shipments">Shipments</Link>
      </RouterProvider>,
    );
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "/base/shipments");
    await user.click(link);
    expect(navigate).toHaveBeenCalledWith("/shipments", undefined);
  });

  it("calls onPress", async () => {
    const user = userEvent.setup();
    const onPress = vi.fn();
    render(
      <Link href="#" onPress={onPress}>
        Shipments
      </Link>,
    );
    await user.click(screen.getByRole("link"));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
