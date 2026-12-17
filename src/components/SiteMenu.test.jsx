import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { MemoryRouter, useLocation } from "react-router-dom";
import SiteMenu from "./SiteMenu";

const sites = [
    {
        id: "doki",
        title: "Dokimotes",
        subtitle: "Dokibird",
        href: "/dokimotes/",
        iconSrc: "/dokimotes/favicon-32x32.png",
        iconSrcSet: "/dokimotes/favicon-32x32.png 1x, /dokimotes/android-chrome-192x192.png 2x",
        current: true,
    },
    {
        id: "mint",
        title: "Mintomotes",
        subtitle: "Mint Fantome",
        href: "/mintomotes/",
        iconSrc: "/mintomotes/favicon-32x32.png",
        iconSrcSet: "/mintomotes/favicon-32x32.png 1x, /mintomotes/android-chrome-192x192.png 2x",
        current: false,
    },
];
const hubUrl = "https://www.duck-automata.com/";

const CurrentPath = () => <p data-testid="path">{useLocation().pathname}</p>;

const renderMenu = ({ route = "/", menuSites = sites } = {}) =>
    render(
        <MemoryRouter initialEntries={[route]}>
            <SiteMenu title="Dokimotes" sites={menuSites} hubUrl={hubUrl} />
            <CurrentPath />
        </MemoryRouter>,
    );

// `hidden` because an open menu hides the rest of the page from assistive technology.
const gridButton = () => screen.getByRole("button", { name: "Site menu", hidden: true });
const titleButton = () => screen.getByRole("button", { name: "Dokimotes", hidden: true });

/** Opens the menu the way a visitor would, leaving focus on the button that was used. */
const open = async (trigger = gridButton) => {
    trigger().focus();
    fireEvent.click(trigger());
    return screen.findByRole("menu");
};

const expectClosed = () => waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());

describe("SiteMenu", () => {
    it("starts closed with both triggers collapsed", () => {
        renderMenu();

        expect(gridButton()).toHaveAttribute("aria-expanded", "false");
        expect(titleButton()).toHaveAttribute("aria-expanded", "false");
        expect(gridButton()).toHaveAttribute("title", "My sites");
        expect(gridButton()).not.toHaveAttribute("aria-controls");
        expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    });

    it.each([
        ["grid button", gridButton],
        ["title", titleButton],
    ])("opens from the %s, and both triggers point at the menu", async (_, trigger) => {
        renderMenu();

        const menu = await open(trigger);

        expect(menu).toHaveAccessibleName("Site menu");
        for (const button of [gridButton(), titleButton()]) {
            expect(button).toHaveAttribute("aria-expanded", "true");
            expect(document.getElementById(button.getAttribute("aria-controls"))).toContainElement(menu);
        }
    });

    it.each([
        ["grid button", gridButton],
        ["title", titleButton],
    ])("closes on Escape and returns focus to the %s that opened it", async (_, trigger) => {
        renderMenu();
        await open(trigger);

        fireEvent.keyDown(document.activeElement, { key: "Escape" });

        await expectClosed();
        expect(trigger()).toHaveFocus();
        expect(gridButton()).toHaveAttribute("aria-expanded", "false");
    });

    it("closes when clicking outside", async () => {
        renderMenu();
        await open();

        fireEvent.click(document.querySelector(".MuiBackdrop-root"));

        await expectClosed();
    });

    it("lists the sites in the given order, marking the current one", async () => {
        renderMenu();

        const items = within(await open()).getAllByRole("menuitem");
        expect(items.map((item) => item.textContent)).toEqual([
            "DokimotesDokibird",
            "MintomotesMint Fantome",
            "All my sites",
        ]);

        const [current, other] = items;
        expect(current).toHaveAttribute("aria-current", "true");
        expect(other).not.toHaveAttribute("aria-current");

        const icon = other.querySelector("img");
        expect(icon).toHaveAttribute("src", "/mintomotes/favicon-32x32.png");
        expect(icon).toHaveAttribute(
            "srcset",
            "/mintomotes/favicon-32x32.png 1x, /mintomotes/android-chrome-192x192.png 2x",
        );
        expect(icon).toHaveAttribute("alt", "");
    });

    it.each(["/view/abc", "/"])(
        "goes to this site's homepage from the current site's row and closes (on %s)",
        async (route) => {
            renderMenu({ route });
            await open();

            const current = screen.getByRole("menuitem", { name: /Dokimotes/ });
            expect(current).toHaveAttribute("href", "/");
            fireEvent.click(current);

            await expectClosed();
            expect(screen.getByTestId("path")).toHaveTextContent(/^\/$/);
        },
    );

    it("links to the other sites and the hub with plain links", async () => {
        renderMenu();
        await open();

        expect(screen.getByRole("menuitem", { name: /Mintomotes/ })).toHaveAttribute("href", "/mintomotes/");
        expect(screen.getByRole("menuitem", { name: "All my sites" })).toHaveAttribute("href", hubUrl);
    });

    it("only shows All my sites when there are no sites", async () => {
        renderMenu({ menuSites: [] });
        const menu = await open(titleButton);

        const item = within(menu).getByRole("menuitem");
        expect(item).toHaveAccessibleName("All my sites");
        expect(item).toHaveAttribute("href", hubUrl);
        expect(menu.querySelector("img")).toBeNull();
    });
});
