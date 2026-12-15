import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('../views/HomeView.vue'),
      meta: {
        next: { name: '基础概念', to: '/guide' }
      }
    },
    {
      path: '/guide',
      name: 'guide',
      component: () => import('../views/FoundationsView.vue'),
      meta: {
        prev: { name: '首页', to: '/' },
        next: { name: '理论脉络', to: '/theories' },
        bridge: '从首页的整体图景出发，先看清精神分析最基础的几个概念。'
      }
    },
    {
      path: '/theories',
      name: 'theories',
      component: () => import('../views/TheoriesView.vue'),
      meta: {
        prev: { name: '基础概念', to: '/guide' },
        next: { name: '人格结构', to: '/personality' },
        bridge: '有了潜意识与梦的基本概念，接下来看看不同思想家如何沿着这些问题继续提问。'
      }
    },
    {
      path: '/personality',
      name: 'personality',
      component: () => import('../views/PersonalityView.vue'),
      meta: {
        prev: { name: '理论脉络', to: '/theories' },
        next: { name: '梦境探索', to: '/dreams' },
        bridge: '不同理论最终都回到同一个问题：心灵内部的不同力量如何相处？'
      }
    },
    {
      path: '/dreams',
      name: 'dreams',
      component: () => import('../views/DreamsView.vue'),
      meta: {
        prev: { name: '人格结构', to: '/personality' },
        next: { name: '参考资料', to: '/references' },
        bridge: '当本我、自我与超我的张力沉入睡眠，梦成为观察内在冲突的一个入口。'
      }
    },
    {
      path: '/references',
      name: 'references',
      component: () => import('../views/ReferencesView.vue'),
      meta: {
        prev: { name: '梦境探索', to: '/dreams' },
        next: { name: '探索画像', to: '/portrait' },
        bridge: '走过概念、人物、结构与梦境之后，回到源头，看看这些内容依据哪些资料。'
      }
    },
    {
      path: '/portrait',
      name: 'portrait',
      component: () => import('../views/PortraitView.vue'),
      meta: {
        prev: { name: '参考资料', to: '/references' },
        bridge: '把一路留下的选择、足迹与自述放回整体，看看它们指向哪些值得继续探索的问题。'
      }
    }
  ],
  scrollBehavior(_to, _from, savedPosition) {
    return savedPosition || { top: 0, behavior: 'smooth' }
  }
})

export default router