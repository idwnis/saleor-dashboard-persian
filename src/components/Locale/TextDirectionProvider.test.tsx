import { createMuiTheme, makeStyles, ThemeProvider } from "@material-ui/core/styles";
import { render, screen } from "@testing-library/react";

import { TextDirectionProvider } from "./TextDirectionProvider";

const useStyles = makeStyles({ box: { paddingLeft: 12 } }, { name: "TextDirectionTest" });

const Box = () => {
  const classes = useStyles({});

  return <div className={classes.box}>box</div>;
};

// The app's theme provider sits outside this one, as in src/index.tsx.
const renderIn = (locale: string) =>
  render(
    <ThemeProvider theme={createMuiTheme()}>
      <TextDirectionProvider locale={locale}>
        <Box />
      </TextDirectionProvider>
    </ThemeProvider>,
  );

describe("TextDirectionProvider", () => {
  it("mirrors legacy styles and sets the page direction in Persian", () => {
    // Arrange & Act
    renderIn("fa");

    // Assert
    expect(document.documentElement.dir).toBe("rtl");
    expect(screen.getByText("box")).toHaveStyle({ paddingRight: "12px" });
    expect(screen.getByText("box")).not.toHaveStyle({ paddingLeft: "12px" });
  });

  it("leaves legacy styles as written in English", () => {
    // Arrange & Act
    renderIn("en");

    // Assert
    expect(document.documentElement.dir).toBe("ltr");
    expect(screen.getByText("box")).toHaveStyle({ paddingLeft: "12px" });
  });
});
