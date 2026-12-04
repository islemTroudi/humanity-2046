
<script setup>
import scienceImage from '../assets/science.jpg'
import medicineImage from '../assets/medicine.jpg'
import environmentImage from '../assets/environment.jpg'
import spaceImage from '../assets/space.jpg'
import societyImage from '../assets/society.jpg'

const rooms = [
  {
    id: 1,
    title: 'Sciences et technologies',
    icon: '⚛',
    image: scienceImage,
    description: 'Découvrez les innovations scientifiques et technologiques.'
  },
  {
    id: 2,
    title: 'Médecine et santé',
    icon: '✚',
    image: medicineImage,
    description: 'Explorez les grandes avancées médicales.'
  },
  {
    id: 3,
    title: 'Environnement et durable',
    icon: '♧',
    image: environmentImage,
    description: 'Découvrez les solutions pour protéger notre planète.'
  },
  {
    id: 4,
    title: 'Exploration spatiale',
    icon: '🚀',
    image: spaceImage,
    description: 'Partez à la découverte de l’univers.'
  },
  {
    id: 5,
    title: 'Société, culture et éducation',
    icon: '♟',
    image: societyImage,
    description: 'Explorez les transformations de notre société.'
  }
]
</script>

<template>
  <section id="salles" class="rooms-section section-container">
      <h2>Cinq salles à explorer</h2>

    <div class="rooms-grid">
      <article
        v-for="room in rooms"
        :key="room.id"
        class="room-card"
        :style="{ backgroundImage: `linear-gradient(0deg, #0A1C3DEB, #17407A44), url('${room.image}')` }"
      >
        <div class="room-content">
          <span class="room-icon">{{ room.icon }}</span>
          <h3>{{ room.title }}</h3>
          <a href="#reussites" :aria-label="'Découvrir ' + room.title">
            <span>➜</span>
          </a>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped>
.rooms-section {
  padding-top: 28px;
  padding-bottom: 32px;
}

.rooms-section h2 {
  font-family: var(--font-title);
  font-size: clamp(24px, 2.4vw, 34px);
  margin: 0 0 14px;
  position: relative;
  display: inline-block;
}

.rooms-section h2::after {
  content: '';
  position: absolute;
  left: 0;
  bottom: -5px;
  width: 66px;
  height: 3px;
  background: var(--halo);
}

.rooms-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 12px;
}

.room-card {
  min-height: 122px;
  padding: 18px 14px;
  display: flex;
  align-items: flex-end;
  border: 1px solid var(--border);
  border-radius: 16px;
  background-size: cover;
  background-position: center;
  overflow: hidden;
  transition: .3s ease;
  position: relative;
}

.room-card:hover {
  transform: translateY(-7px);
  border-color: var(--halo);
  box-shadow: 0 0 20px #2A6EBA77;
}

.room-icon {
  font-size: 38px;
  color: var(--white);
  text-shadow: 0 2px 12px #091936;
}

.room-content {
  width: 100%;
  position: relative;
}

.room-content h3 {
  font-family: var(--font-title);
  font-size: clamp(15px, 1.25vw, 19px);
  line-height: 1.05;
  margin: 7px 38px 0 0;
}

.room-content p {
  font-size: 12px;
  color: var(--secondary);
  line-height: 1.5;
}

.room-content a {
  width: 34px;
  height: 34px;
  display: grid;
  place-items: center;
  position: absolute;
  right: 0;
  bottom: -4px;
  border-radius: 50%;
  background: var(--halo);
  color: var(--night);
  font-weight: 800;
}

@media (max-width: 1100px) {
  .rooms-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 650px) {
  .rooms-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 420px) {
  .rooms-grid {
    grid-template-columns: 1fr;
  }
}
</style>
