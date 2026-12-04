
<template>
  <footer class="footer">
    <div class="footer-content section-container">
      <a href="#accueil" class="footer-brand">
        <img src="/logo-musee-orbite.png" alt="" />
        <strong>HUMANITY 2046</strong>
        <small>Le Musée du Futur</small>
      </a>

      <p>Découvrir · Explorer · Imaginer</p>

      <span class="copyright">
        © 2046 Humanity 2046. Tous droits réservés.
      </span>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  border-top: 1px solid var(--border);
  background: #071833A6;
  padding: 18px 0;
}

.footer-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 20px;
}

.footer-brand {
  display: flex;
  align-items: center;
  gap: 10px;
}

.footer-brand img {
  width: 54px;
  height: 36px;
  object-fit: contain;
  mix-blend-mode: screen;
}

.footer-brand strong {
  font-family: var(--font-title);
}

.footer-brand small {
  color: var(--secondary);
}

.footer-content p {
  color: var(--secondary);
}

.copyright {
  color: var(--secondary);
  font-size: 13px;
}

@media (max-width: 650px) {
  .footer-content {
    flex-direction: column;
    text-align: center;
  }
}
</style>
