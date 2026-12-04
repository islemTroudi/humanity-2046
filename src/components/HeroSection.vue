
<template>
  <section id="accueil" class="hero">
    <div class="hero-content">
      <span class="hero-label">Musée virtuel du futur</span>

      <h1 aria-label="Bienvenue en 2046">
        <span class="welcome-line" aria-hidden="true">Bienvenue en</span>
        <span class="year-line" aria-hidden="true">2046</span>
      </h1>

      <p>
        Explorez les grandes réussites de l'Humanité
        des années 2006 à 2046 à travers un musée
        interactif et immersif.
      </p>

      <div class="hero-actions">
        <a href="#salles" class="primary-btn">
          Commencer la visite <span>➜</span>
        </a>
      </div>
    </div>

    <div class="hero-visual" aria-hidden="true"></div>
  </section>
</template>

<style scoped>
.hero {
  min-height: calc(100vh - 85px);
  padding: 45px 4%;
  display: grid;
  grid-template-columns: 43% 57%;
  align-items: center;
  position: relative;
  overflow: hidden;
  background: transparent;
}

.hero-content {
  position: relative;
  z-index: 2;
}

.hero-label {
  color: var(--historical);
  font-size: 18px;
  position: relative;
  display: inline-block;
  padding-bottom: 8px;
}

.hero-label::after,
.hero h1::after {
  content: '';
  position: absolute;
  left: 0;
  bottom: 0;
  width: 64px;
  height: 3px;
  background: var(--halo);
}

.hero h1 {
  font-family: var(--font-title);
  font-size: clamp(48px, 5.2vw, 76px);
  line-height: 0.96;
  margin: 12px 0 18px;
  position: relative;
  padding-bottom: 12px;
  animation: float-title 3s ease-in-out infinite;
}

.hero h1 span {
  display: block;
  color: var(--halo);
}

.hero h1 .welcome-line {
  width: fit-content;
  max-width: 100%;
  color: var(--white);
  white-space: nowrap;
  animation: clarify-text 1s ease-out both;
}

.hero h1 .year-line {
  width: fit-content;
  animation: clarify-text .8s ease-out .25s both;
}

@keyframes float-title {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-8px); }
}

@keyframes clarify-text {
  from { filter: blur(8px); opacity: .15; }
  to { filter: blur(0); opacity: 1; }
}

.hero-content p {
  max-width: 460px;
  line-height: 1.7;
  color: var(--secondary);
  font-size: 17px;
}

.hero-actions {
  margin-top: 28px;
}

.hero-visual {
  height: 320px;
  position: relative;
  display: grid;
  place-items: center;
}

.halo-ring {
  width: 250px;
  height: 250px;
  border: 3px solid var(--halo);
  border-radius: 50%;
  position: absolute;
  box-shadow: 0 0 30px #FFE15A99;
  animation: glow 3s infinite alternate;
}

.hero-building {
  width: 75%;
  height: 180px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 15px;
  position: relative;
  z-index: 1;
  border: 1px solid #9BD6FF99;
  border-radius: 100px 100px 15px 15px;
  background: linear-gradient(135deg, #17407ACC, #2A6EBACC);
  box-shadow: 0 0 45px #2A6EBA88;
  font-family: var(--font-title);
}

.building-icon {
  font-size: 60px;
}

.hero-glow {
  width: 80%;
  height: 25px;
  position: absolute;
  bottom: 40px;
  background: var(--light);
  filter: blur(30px);
}

@keyframes glow {
  from { opacity: .65; transform: scale(.96); }
  to { opacity: 1; transform: scale(1.04); }
}

@media (max-width: 750px) {
  .hero {
    grid-template-columns: 1fr;
    min-height: calc(100vh - 85px);
    padding: 55px 7%;
  }

  .hero h1 {
    font-size: clamp(36px, 11vw, 48px);
  }

  .hero-visual {
    height: 260px;
  }

  .hero-building {
    width: 85%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .hero h1 {
    animation: none;
  }

  .hero h1 .welcome-line,
  .hero h1 .year-line {
    animation: none;
  }
}
</style>
