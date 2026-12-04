
<script setup>
import Navbar from '../components/NavBar.vue'
import HeroSection from '../components/HeroSection.vue'
import RoomSection from '../components/RoomSection.vue'
import TimelineSection from '../components/TimelineSection.vue'
import Footer from '../components/Footer.vue'
</script>

<template>
  <div class="home-page">
    <Navbar />

    <main>
      <HeroSection />

      <RoomSection />
      <TimelineSection />
    </main>

    <Footer />
  </div>
</template>

<style scoped>
.museum-intro {
  text-align: center;
  padding-top: 65px;
  padding-bottom: 45px;
  max-width: 850px;
}

.eyebrow {
  color: var(--halo);
  font-weight: 800;
  letter-spacing: 4px;
}

.museum-intro h2,
.guided-visit h2 {
  font-family: var(--font-title);
  font-size: clamp(25px, 4vw, 40px);
}

.museum-intro > p:last-child,
.guided-visit p {
  color: var(--secondary);
  line-height: 1.8;
  font-size: 16px;
}

.achievements {
  padding-top: 25px;
  padding-bottom: 55px;
}

.achievement-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.achievement-card {
  padding: 25px;
  background: var(--marble);
  border: 1px solid var(--border);
  border-radius: 20px;
  transition: .3s;
}

.achievement-card:hover {
  border-color: var(--halo);
  transform: translateY(-5px);
}

.achievement-year {
  color: var(--halo);
  font-weight: 800;
}

.achievement-card h3 {
  font-family: var(--font-title);
  font-size: 20px;
}

.achievement-card p {
  color: var(--secondary);
}

.achievement-card a {
  color: var(--historical);
  font-weight: 700;
}

.empty-message {
  color: var(--secondary);
}

.guided-visit {
  text-align: center;
  padding-top: 45px;
  padding-bottom: 65px;
  border-top: 1px solid var(--border);
}

.guided-visit p {
  margin-bottom: 25px;
}

@media (max-width: 700px) {
  .achievement-grid {
    grid-template-columns: 1fr;
  }
}
</style>
