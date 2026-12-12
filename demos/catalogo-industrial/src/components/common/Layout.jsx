import { Container } from "react-bootstrap";
import { Outlet } from "react-router-dom";
import Header from "./Header.jsx";
import Footer from "./Footer.jsx";
import WhatsAppButton from "../whatsappbutton/WhatsAppButton.jsx";

export default function Layout() {
  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />

      <Container className="py-4 flex-grow-1">
        <Outlet />
      </Container>

      <Footer />

      {/* Botón flotante global */}
      <WhatsAppButton />
    </div>
  );
}