import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import type { OpaqueSession } from "@microsoft/rayfin-auth";
import { AuthContext, type AuthContextValue } from "@/hooks/auth.context";
import { initials } from "@/lib/initials";
import { photoUri } from "@/lib/photo-uri";
import { UserAvatar } from "./user-avatar.component";

const hook = vi.hoisted(() => ({ result: undefined as unknown, photo: undefined as unknown, queries: [] as string[] }));
vi.mock("@/hooks/use-semantic-model-query", () => ({
    useSemanticModelQuery: (q: { query: string }) => {
        hook.queries.push(q.query);
        // The photo has its own query (user-photo.dax); everything else is the profile.
        return q.query.includes("employee_photos_app") ? hook.photo : hook.result;
    },
}));

const auth = (email: string | null): AuthContextValue => ({
    session: (email ? { isAuthenticated: true, isAnonymous: false, user: { id: "1", email } } : null) as unknown as OpaqueSession | null,
    isAuthenticated: email !== null,
    isLoading: false,
    error: null,
    signIn: () => {},
    isSigningIn: false,
    signInError: null,
});

// Column shape of user-profile.dax on the published model (2026-11-16).
const profile = (rows: unknown[][]) => ({
    data: { status: "success", table: { columns: [{ name: "[Display Name]" }, { name: "[Job Title]" }], rows } },
    isLoading: false,
});

// Column shape of user-photo.dax on the published model (2026-12-09).
const photo = (rows: unknown[][]) => ({
    data: { status: "success", table: { columns: [{ name: "[Photo]" }], rows } },
    isLoading: false,
});
const JPEG = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2w==";

const renderFor = (email: string) =>
    render(
        <AuthContext.Provider value={auth(email)}>
            <UserAvatar />
        </AuthContext.Provider>,
    );

describe("UserAvatar", () => {
    beforeEach(() => {
        hook.result = { data: undefined, isLoading: true };
        hook.photo = { data: undefined, isLoading: true };
        hook.queries = [];
    });

    it("fills the circle with the employee photo when the user has one (Ion, 2026-12-09)", () => {
        hook.result = profile([["Iliak Herrera", "Program Manager Sr."]]);
        hook.photo = photo([[JPEG]]);
        const { container } = renderFor("iherrera@auxis.com");
        const circle = screen.getByRole("img", { name: "Signed in as Iliak Herrera" });
        expect(circle).not.toHaveTextContent("IH");
        const img = container.querySelector("img.ax-user-photo");
        expect(img).toHaveAttribute("src", JPEG);
        // Decorative inside the labelled circle.
        expect(img).toHaveAttribute("alt", "");
    });

    it("keeps the initials while the photo loads, without a photo, with a non-image value or when the image fails", () => {
        hook.result = profile([["Iliak Herrera", "Program Manager Sr."]]);
        const circle = () => screen.getByRole("img", { name: "Signed in as Iliak Herrera" });

        const loading = renderFor("iherrera@auxis.com");
        expect(circle()).toHaveTextContent("IH");
        loading.unmount();

        hook.photo = photo([]);
        const none = renderFor("iherrera@auxis.com");
        expect(circle()).toHaveTextContent("IH");
        none.unmount();

        hook.photo = photo([["https://example.com/me.jpg"]]);
        const notImage = renderFor("iherrera@auxis.com");
        expect(circle()).toHaveTextContent("IH");
        notImage.unmount();

        hook.photo = photo([[JPEG]]);
        const { container } = renderFor("iherrera@auxis.com");
        fireEvent.error(container.querySelector("img.ax-user-photo")!);
        expect(container.querySelector("img.ax-user-photo")).toBeNull();
        expect(circle()).toHaveTextContent("IH");
    });

    it("accepts only base64 image data URIs as a photo", () => {
        expect(photoUri(JPEG)).toBe(JPEG);
        expect(photoUri("data:image/png;base64,iVBORw0KGgo=")).toBe("data:image/png;base64,iVBORw0KGgo=");
        expect(photoUri("data:image/svg+xml;base64,PHN2Zz4=")).toBeNull();
        expect(photoUri("data:text/html;base64,PGI+")).toBeNull();
        expect(photoUri("data:image/jpeg;base64,abc\" onerror=\"x")).toBeNull();
        expect(photoUri(null)).toBeNull();
        expect(photoUri("")).toBeNull();
    });

    it("shows the user's initials, name and job title from the model", () => {
        hook.result = profile([["Iliak Herrera", "Program Manager Sr."]]);
        render(
            <AuthContext.Provider value={auth("iherrera@auxis.com")}>
                <UserAvatar />
            </AuthContext.Provider>,
        );
        expect(screen.getByRole("img", { name: "Signed in as Iliak Herrera" })).toHaveTextContent("IH");
        expect(screen.getByText("Iliak Herrera")).toBeInTheDocument();
        expect(screen.getByText("Program Manager Sr.")).toBeInTheDocument();
    });

    it("wears a Santa hat on the right of the circle at Christmas, and none otherwise (Ion, 2026-12-08)", () => {
        hook.result = profile([["Iliak Herrera", "Program Manager Sr."]]);
        const { rerender } = render(
            <AuthContext.Provider value={auth("iherrera@auxis.com")}>
                <UserAvatar season="christmas" />
            </AuthContext.Provider>,
        );
        expect(screen.getByTestId("season-hat")).toHaveAttribute("aria-hidden", "true");
        // The circle keeps its name and initials.
        expect(screen.getByRole("img", { name: "Signed in as Iliak Herrera" })).toHaveTextContent("IH");
        rerender(
            <AuthContext.Provider value={auth("iherrera@auxis.com")}>
                <UserAvatar />
            </AuthContext.Provider>,
        );
        expect(screen.queryByTestId("season-hat")).toBeNull();
    });

    it("falls back to the email and a person icon while loading or without a profile", () => {
        hook.result = profile([]);
        render(
            <AuthContext.Provider value={auth("fcalderon2@auxis.com")}>
                <UserAvatar />
            </AuthContext.Provider>,
        );
        expect(screen.getByRole("img", { name: "Signed in as fcalderon2@auxis.com" })).toBeInTheDocument();
        expect(screen.getByText("fcalderon2@auxis.com")).toBeInTheDocument();
    });

    it("renders nothing and runs no query without a session", () => {
        const { container } = render(<UserAvatar />);
        expect(container).toBeEmptyDOMElement();
        expect(hook.queries.every((q) => q === "")).toBe(true);
    });

    it("builds initials from the first two words", () => {
        expect(initials("Adan Rivera")).toBe("AR");
        expect(initials("  Ion  San Lee ")).toBe("IS");
    });
});
