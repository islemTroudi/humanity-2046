import { createRouter, createWebHashHistory } from 'vue-router'
import HomePage from '../pages/HomePage.vue'
import RoomsPage from '../pages/RoomsPage.vue'
import GalleryPage from '../pages/GalleryPage.vue'
import TimelinePage from '../pages/TimelinePage.vue'
import AchievementDetails from '../pages/AchievementDetails.vue'
import CopilotInfoPage from '../pages/CopilotInfoPage.vue'

export default createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', component: HomePage },
    { path: '/salles', component: RoomsPage },
    { path: '/galerie', component: GalleryPage },
    { path: '/chronologie', component: TimelinePage },
    { path: '/copilote', component: CopilotInfoPage },
    { path: '/realisation/:id', component: AchievementDetails, props: true },
  ],
  scrollBehavior: () => ({ top: 0 }),
})
