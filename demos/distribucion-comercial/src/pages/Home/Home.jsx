import React from 'react';
import './Home.css';

const Home = () => {
  return (
    <div className="home-container">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <h1>Distribución comercial</h1>
          <p>48 años siendo su aliado estratégico en el sector agroindustrial</p>
          <button className="cta-button">Conozca nuestros servicios</button>
        </div>
      </section>

      {/* About Section */}
      <section className="about-section">
        <div className="container">
          <h2>Nuestra Historia</h2>
          <div className="about-content">
            <div className="about-text">
              <p>Fundada en 1975, Distribución comercial es una empresa transnacional con más de 48 años de experiencia en el sector agroindustrial. Hemos logrado posicionarnos como un aliado estratégico para los productores de la región, ofreciendo soluciones confiables en:</p>
              <ul>
                <li>Maquinaria agrícola</li>
                <li>Motores y bombas</li>
                <li>Generadores de energía</li>
                <li>Equipos especializados</li>
              </ul>
              <p>Nuestra presencia en Costa Rica y Nicaragua, con múltiples sucursales, ha fortalecido el vínculo directo con los ganaderos y agricultores, brindando respaldo, asesoría y servicio postventa de calidad.</p>
            </div>
            <div className="about-image">
              <img src="/demos/distribucion-comercial/demo-assets/product-1.svg" alt="Equipos Distribución comercial" />
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="services-section">
        <div className="container">
          <h2>Nuestros Servicios</h2>
          <div className="services-grid">
            <div className="service-card">
              <div className="service-icon">🚜</div>
              <h3>Maquinaria Agrícola</h3>
              <p>Equipos de última tecnología para optimizar su producción agropecuaria.</p>
            </div>
            <div className="service-card">
              <div className="service-icon">⚙️</div>
              <h3>Motores y Bombas</h3>
              <p>Sistemas confiables para el manejo eficiente de recursos hídricos.</p>
            </div>
            <div className="service-card">
              <div className="service-icon">🔌</div>
              <h3>Generadores</h3>
              <p>Soluciones energéticas para operaciones ininterrumpidas.</p>
            </div>
            <div className="service-card">
              <div className="service-icon">🔧</div>
              <h3>Servicio Técnico</h3>
              <p>Asesoría especializada y mantenimiento postventa de calidad.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Locations Section */}
      <section className="locations-section">
        <div className="container">
          <h2>Nuestra Presencia</h2>
          <p>Con múltiples sucursales en Costa Rica y Nicaragua, estamos siempre cerca para apoyar su operación.</p>
          <div className="locations-content">
            <div className="location">
              <h3>Costa Rica</h3>
              <p>Sucursales estratégicamente ubicadas para servirle mejor</p>
            </div>
            <div className="location">
              <h3>Nicaragua</h3>
              <p>Presencia sólida con cobertura nacional</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <h2>¿Listo para potenciar su operación agroindustrial?</h2>
          <p>Contáctenos hoy mismo y descubra por qué somos el aliado preferido de los productores de la región.</p>
          <button className="cta-button">Contactar ahora</button>
        </div>
      </section>
    </div>
  );
};

export default Home;