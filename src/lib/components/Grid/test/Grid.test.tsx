import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import { Form, Grid } from "../../../index.ts";
import type { GapProps, GridSpacing } from "../types.ts";
import { runSnapshotDefaultsAndStandardPropsTest } from "../../../../utils/testUtils.tsx";
import { StandardPropsWithRef } from "../../../types.ts";

// The tests below check the classes only. How the classes resolve to the gaps and paddings is tested in a real browser,
// see test/Grid.e2e.spec.ts

const gapClassesOf = (element: Element) => [...element.classList].filter(cls => /^(row-|column-)?gap-/.test(cls)).sort();
const paddingClassesOf = (element: Element) => [...element.classList].filter(cls => cls.startsWith("padding-")).sort();

type SpacingProps = GapProps & { padding?: GridSpacing };

const renderGrid = (gridProps: SpacingProps = {}, rowProps: GapProps = {}) => {
  const { container, unmount } = render(
    <Grid {...gridProps}>
      <Grid.Row {...rowProps}>
        <Grid.Col />
      </Grid.Row>
    </Grid>,
  );
  const grid = container.firstChild as Element;
  const row = screen.getByTestId("grid-row");
  const classes = { gap: gapClassesOf(grid), padding: paddingClassesOf(grid), rowGap: gapClassesOf(row) };
  unmount();
  return classes;
};

describe("Grid", () => {
  runSnapshotDefaultsAndStandardPropsTest(
    (props: StandardPropsWithRef<HTMLDivElement>) =>
      render(
        <Grid {...props}>
          <Grid.Row>
            <Grid.Col />
          </Grid.Row>
        </Grid>,
      ),
    {
      assertDefaults: ({ container }) => {
        // The CSS gives sm, or the Form's values in a Form, which a default class would override
        expect(gapClassesOf(container.firstChild as Element)).toEqual([]);
        expect(paddingClassesOf(container.firstChild as Element)).toEqual([]);
      },
    },
  );

  it("should render no gap or padding class in a Form without gap or padding, so it uses the gaps of the Form size", () => {
    render(
      <Form>
        <Grid>
          <Grid.Row>
            <Grid.Col />
          </Grid.Row>
        </Grid>
      </Form>,
    );
    const grid = screen.getByTestId("grid-row").parentElement!;
    expect(gapClassesOf(grid)).toEqual([]);
    expect(paddingClassesOf(grid)).toEqual([]);
    expect(gapClassesOf(screen.getByTestId("grid-row"))).toEqual([]);
  });

  it("should render gap classes for each breakpoint based on gap, rowGap, columnGap props", () => {
    expect(renderGrid({ gap: "md" }).gap).toEqual(["gap-md"]);
    expect(renderGrid({ gap: { base: "xs", mdUp: "lg", xxlUp: "xxl" } }).gap).toEqual(["gap-md-lg", "gap-xs", "gap-xxl-xxl"]);
    expect(renderGrid({ gap: "md", rowGap: { lgUp: "xl" }, columnGap: "xs" }).gap).toEqual(["column-gap-xs", "gap-md", "row-gap-lg-xl"]);
    expect(renderGrid({ gap: "none", rowGap: { mdUp: "none" } }).gap).toEqual(["gap-none", "row-gap-md-none"]);
  });

  it("should render padding classes for each breakpoint based on the padding prop", () => {
    expect(renderGrid({ padding: "xl" }).padding).toEqual(["padding-xl"]);
    expect(renderGrid({ padding: { base: "none", lgUp: "xxl" } }).padding).toEqual(["padding-lg-xxl", "padding-none"]);
  });
});
