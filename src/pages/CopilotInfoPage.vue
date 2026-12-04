<script setup>
import { onMounted } from 'vue'
import { loadInfo } from '../copilot/store'
import { copilot } from '../copilot/store'

onMounted(loadInfo)
</script>

<template>
  <article class="max-w-3xl space-y-8">
    <header>
      <h1 class="text-3xl font-bold">Comment marche notre copilote ?</h1>
      <p class="mt-2 text-slate-400">
        Transparence, limites et mode dégradé : tout ce qu'il faut savoir sur l'assistant IA de l'exposition.
      </p>
    </header>

    <section aria-labelledby="s-model" class="rounded-xl border border-slate-800 bg-slate-900/60 p-6">
      <h2 id="s-model" class="text-xl font-semibold">1. Le modèle utilisé</h2>
      <dl class="mt-3 grid gap-2 text-sm sm:grid-cols-[10rem_1fr]">
        <dt class="font-medium text-slate-400">Modèle</dt><dd>{{ copilot.info?.model ?? '…' }}</dd>
        <dt class="font-medium text-slate-400">Fournisseur</dt><dd>{{ copilot.info?.provider ?? '…' }}</dd>
        <dt class="font-medium text-slate-400">Hébergement</dt><dd>Serveur backend de l'exposition (proxy). La clé API ne quitte jamais ce serveur.</dd>
        <dt class="font-medium text-slate-400">Raison du choix</dt>
        <dd>Un modèle compatible OpenAI suffisant pour une tâche de classification/orientation, interchangeable (cloud ou local via Ollama) pour limiter l'empreinte carbone et garantir la continuité.</dd>
      </dl>
    </section>

    <section aria-labelledby="s-data" class="rounded-xl border border-slate-800 bg-slate-900/60 p-6">
      <h2 id="s-data" class="text-xl font-semibold">2. Les données envoyées</h2>
      <h3 class="mt-3 font-medium text-emerald-300">Envoyées au modèle</h3>
      <ul class="mt-1 list-disc pl-5 text-sm text-slate-300">
        <li v-for="d in copilot.info?.dataSent ?? []" :key="d">{{ d }}</li>
      </ul>
      <h3 class="mt-3 font-medium text-red-300">Jamais envoyées</h3>
      <ul class="mt-1 list-disc pl-5 text-sm text-slate-300">
        <li v-for="d in copilot.info?.dataNeverSent ?? []" :key="d">{{ d }}</li>
      </ul>
      <p class="mt-3 text-sm text-slate-400">Conservation : aucune persistance côté serveur ; le cache de réponses est en mémoire et expire après 10 minutes.</p>
    </section>

    <section aria-labelledby="s-calls" class="rounded-xl border border-slate-800 bg-slate-900/60 p-6">
      <h2 id="s-calls" class="text-xl font-semibold">3. Nombre d'appels IA par usage</h2>
      <table class="mt-3 w-full text-sm">
        <thead>
          <tr class="border-b border-slate-700 text-left text-slate-400">
            <th class="py-2 pr-4 font-medium">Action</th>
            <th class="py-2 font-medium">Appels IA</th>
          </tr>
        </thead>
        <tbody class="text-slate-300">
          <tr class="border-b border-slate-800"><td class="py-2 pr-4">Poser une question au copilote</td><td>1 appel (réponses identiques servies depuis le cache)</td></tr>
          <tr class="border-b border-slate-800"><td class="py-2 pr-4">Naviguer, filtrer, ouvrir une réalisation</td><td>0 appel</td></tr>
          <tr><td class="py-2 pr-4">Mode dégradé (IA coupée)</td><td>0 appel — tout reste utilisable</td></tr>
        </tbody>
      </table>
      <p class="mt-3 text-sm text-slate-400">Appels effectués depuis le démarrage du serveur : <strong>{{ copilot.info?.calls ?? '…' }}</strong></p>
    </section>

    <section aria-labelledby="s-limits" class="rounded-xl border border-slate-800 bg-slate-900/60 p-6">
      <h2 id="s-limits" class="text-xl font-semibold">4. Limites connues</h2>
      <ul class="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-300">
        <li>Le copilote ne connaît que le catalogue de l'exposition : tout le reste est hors périmètre.</li>
        <li>Les réponses peuvent contenir des erreurs ou des approximations : le badge « Confiance » et les sources citées aident à juger.</li>
        <li>Principalement conçu pour le français ; d'autres langues peuvent être mal gérées.</li>
        <li>Un sujet absent du catalogue (ex. les dinosaures) sera refusé même s'il semble pertinent.</li>
      </ul>
    </section>

    <section aria-labelledby="s-degraded" class="rounded-xl border border-slate-800 bg-slate-900/60 p-6">
      <h2 id="s-degraded" class="text-xl font-semibold">5. Le mode dégradé</h2>
      <p class="mt-3 text-sm text-slate-300">
        Le bouton « Désactiver le copilote » (ou un problème de l'API, un délai de plus de 10 secondes,
        ou un serveur injoignable) bascule l'application en mode dégradé : un message clair s'affiche
        et <strong>toutes les fonctions essentielles restent disponibles</strong> — navigation, salles,
        galerie, chronologie et fiches réalisations fonctionnent sans aucune IA.
      </p>
    </section>

    <section aria-labelledby="s-contact" class="rounded-xl border border-slate-800 bg-slate-900/60 p-6">
      <h2 id="s-contact" class="text-xl font-semibold">6. Signaler un problème</h2>
      <p class="mt-3 text-sm text-slate-300">
        Vous pouvez signaler une réponse inexacte via les boutons « Utile / Pas utile » sous chaque réponse,
        ou contacter l'équipe HUMANITY 2046 à <a class="text-sky-400 underline" href="mailto:contact@humanity2046.expo">contact@humanity2046.expo</a>.
      </p>
    </section>
  </article>
</template>
