<template>
  <div class="min-h-screen bg-slate-950 text-white">
    <nav class="flex flex-wrap gap-4 p-4 border-b border-slate-800">
      <RouterLink to="/" class="font-bold">HUMANITY 2046</RouterLink>
      <RouterLink to="/salles">Salles</RouterLink>
      <RouterLink to="/galerie">Galerie</RouterLink>
      <RouterLink to="/chronologie">Chronologie</RouterLink>
    </nav>
    <main class="p-4">
      <RouterView />
    </main>
  </div>
</template>