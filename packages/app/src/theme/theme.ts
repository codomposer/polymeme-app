import { extendTheme } from "@chakra-ui/react";

const theme = extendTheme({
  colors: {
    grey: {
      100: "#f7fafc",
      200: "#edf2f7",
      300: "#7B8286",
      400: "#757575",
      500: "#434A51",
      600: "#283743",
      700: "#4a5568",
      800: "#2A4146",
      900: "#293239",
    },
    black: "#1C2631",
    white: "#FFFFFF",
    blue: "#2D91CD",
    green: "#2A9F63",
    red: "#DE4D22",
    success: "#0F9C28",
    warning: "#0F9C28",
    info: "#E6E6E6",
    error: "#E12117"
  },
  fonts: {
    body: "--font-geist-sans",
  },
  fontSizes: {
    xs: "12px",
    sm: "14px",
    md: "16px",
    lg: "18px",
    xl: "20px",
    "2xl": "24px",
    "3xl": "30px",
    "4xl": "36px",
    "5xl": "48px",
    "6xl": "64px",
  },
  fontWeights: {
    normal: 400,
    medium: 500,
    semiBold: 600,
    bold: 900,
  },
  styles: {
    global: {
      body: {
        bg: "black",
        color: "white",
      },
    },
  },
});

export default theme;