import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import { PropsWithChildren } from "react";

export default function RootTemplate({ children }: PropsWithChildren) {
  return (
    <>
      <Header />
      <main style={{ marginTop: "80px" }}>{children}</main>
      <Footer />
    </>
  );
}
