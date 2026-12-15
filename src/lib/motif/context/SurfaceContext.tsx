"use client";

import { createContext, PropsWithChildren, useContext } from "react";

/** An area of another scheme than the page: the other mode (opposite) or a fixed one (light, dark). */
export type Surface = "opposite" | "light" | "dark";

/**
 * The surface a component sits on. A component that sets data-mtf-surface on its root provides it too, because an overlay
 * rendered in a portal leaves that area: it reads the surface here and sets the same attribute on its own root.
 */
export const SurfaceContext = createContext<Surface | undefined>(undefined);

export const useSurface = () => useContext(SurfaceContext);

/** Provides the given surface to the children, or the one around it when there is none. */
export const SurfaceProvider = ({ surface, children }: PropsWithChildren<{ surface?: Surface }>) => {
  const inherited = useSurface();
  return <SurfaceContext value={surface ?? inherited}>{children}</SurfaceContext>;
};

/**
 * For an overlay whose root is another component that takes no data attribute (a picker): repeats the surface on a box-less
 * wrapper, so the scheme reaches the overlay without changing its layout. Without a surface it renders the overlay alone.
 */
export const OverlaySurface = ({ children }: PropsWithChildren) => {
  const surface = useSurface();
  return surface ? (
    <div data-mtf-surface={surface} style={{ display: "contents" }}>
      {children}
    </div>
  ) : (
    children
  );
};

/**
 * For a page-level overlay (modal, drawer, toast): it opens in the page's mode wherever it is rendered from, so what opens
 * inside it follows the page too, not the surface around the component that rendered it.
 */
export const PageSurface = ({ children }: PropsWithChildren) => <SurfaceContext value={undefined}>{children}</SurfaceContext>;
