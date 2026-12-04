
<template>
  <section id="chronologie" class="timeline-section section-container">
    <h2 class="section-title">Chronologie 2006 – 2046</h2>

    <div class="timeline">
      <div class="timeline-line"></div>

      <div class="timeline-item historical">
        <span class="timeline-dot"></span>
        <span class="timeline-date">2006 – 2026</span>
        <div>
          <h3>Faits historiques</h3>
          <p>
            Les grandes réalisations et innovations réellement
            accomplies par l'Humanité.
          </p>
        </div>
      </div>

      <div class="timeline-item future">
        <span class="timeline-dot"></span>
        <span class="timeline-date">2027 – 2046</span>
        <div>
          <h3>Projections imaginaires</h3>
          <p>
            Des scénarios prospectifs qui imaginent les
            possibilités du futur.
          </p>
        </div>
      </div>
    </div>

    <div class="timeline-legend">
      <span><i class="historical-color"></i> Faits historiques</span>
      <span><i class="future-color"></i> Projections imaginaires</span>
    </div>
  </section>
</template>

<style scoped>
.timeline-section {
  padding-top: 12px;
  padding-bottom: 34px;
}

.timeline-section .section-title {
  font-size: clamp(25px, 2.4vw, 34px);
  margin-bottom: 24px;
  animation: timeline-float 3.2s ease-in-out infinite, clarify-text .9s ease-out both;
}

.timeline {
  display: grid;
  grid-template-columns: 58% 42%;
  align-items: center;
  gap: 0;
  position: relative;
}

.timeline-line {
  position: absolute;
  top: 50%;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(
    to right,
    var(--historical) 50%,
    var(--future) 50%
  );
}

.timeline-item {
  position: relative;
  padding: 0;
  z-index: 2;
}

.timeline-dot {
  position: absolute;
  top: 50%;
  right: 41%;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  z-index: 1;
  transform: translateY(-50%);
}

.historical .timeline-dot {
  background: var(--historical);
  box-shadow: 0 0 15px var(--historical);
  animation: timeline-pulse 2.4s ease-in-out infinite;
}

.future .timeline-dot {
  background: var(--future);
  box-shadow: 0 0 15px var(--future);
  right: 50%;
  animation: timeline-pulse 2.4s ease-in-out .6s infinite;
}

.timeline-date {
  display: inline-block;
  padding: 10px 22px;
  border-radius: 30px;
  font-weight: 700;
  margin: 0;
  animation: timeline-float 3.4s ease-in-out infinite, clarify-text .9s ease-out both;
}

.historical .timeline-date {
  color: var(--night);
  background: var(--historical);
  background: #BCE5FF;
  width: 330px;
  text-align: center;
}

.future .timeline-date {
  color: var(--future);
  border: 2px dashed var(--future);
  width: 380px;
  text-align: center;
  margin-left: auto;
  display: block;
  animation-delay: .5s, .25s;
}

.timeline-item h3,
.timeline-item p {
  display: none;
}

@keyframes timeline-float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-6px); }
}

@keyframes clarify-text {
  from { filter: blur(8px); opacity: .15; }
  to { filter: blur(0); opacity: 1; }
}

@keyframes timeline-pulse {
  0%, 100% { opacity: .8; }
  50% { opacity: 1; }
}

.timeline-legend {
  display: flex;
  gap: 25px;
  flex-wrap: wrap;
  margin-top: 35px;
  font-size: 14px;
  color: var(--secondary);
}

.timeline-legend span {
  display: flex;
  align-items: center;
  gap: 8px;
}

.timeline-legend i {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.historical-color {
  background: var(--historical);
}

.future-color {
  background: var(--future);
}

@media (max-width: 650px) {
  .timeline {
    grid-template-columns: 1fr;
    gap: 15px;
  }

  .timeline-line {
    top: 10px;
    bottom: 10px;
    left: 9px;
    right: auto;
    width: 3px;
    height: auto;
    background: linear-gradient(
      to bottom,
      var(--historical) 50%,
      var(--future) 50%
    );
  }

  .timeline-item {
    padding: 35px 0 10px 35px;
  }

  .timeline-dot {
    top: 8px;
    left: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .timeline-section .section-title,
  .timeline-date,
  .timeline-dot {
    animation: none;
  }
}
</style>
