import { createRouter, createWebHashHistory } from 'vue-router'
import HomePage from '../pages/HomePage.vue'
import RoomsPage from '../pages/RoomsPage.vue'
import RoomPage from '../pages/RoomPage.vue'
import GalleryPage from '../pages/GalleryPage.vue'
import TimelinePage from '../pages/TimelinePage.vue'
import AchievementDetails from '../pages/AchievementDetails.vue'

export default createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', component: HomePage },
    { path: '/salles', component: RoomsPage },
    { path: '/salles/:slug', component: RoomPage, props: true },
    { path: '/galerie', component: GalleryPage },
    { path: '/chronologie', component: TimelinePage },
    { path: '/realisation/:id', component: AchievementDetails, props: true },
  ],
  scrollBehavior: () => ({ top: 0 }),
})