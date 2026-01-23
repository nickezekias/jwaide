<script setup lang="ts">
import PrimeToolbar from 'primevue/toolbar'
import { useRoute } from 'vue-router'

const route = useRoute()

const items = [
  {
    name: 'home',
    icon: `
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path fill="currentColor" d="M2 12.204c0-2.289 0-3.433.52-4.381c.518-.949 1.467-1.537 3.364-2.715l2-1.241C9.889 2.622 10.892 2 12 2s2.11.622 4.116 1.867l2 1.241c1.897 1.178 2.846 1.766 3.365 2.715S22 9.915 22 12.203v1.522c0 3.9 0 5.851-1.172 7.063S17.771 22 14 22h-4c-3.771 0-5.657 0-6.828-1.212S2 17.626 2 13.725z" opacity="0.5"/><path fill="currentColor" d="M11.25 18a.75.75 0 0 0 1.5 0v-3a.75.75 0 0 0-1.5 0z"/></svg>
    `,
    label: 'labels.home',
    routeName: 'home',
  },
  {
    name: 'activities',
    icon: `
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path fill="currentColor" d="M7.245 2h9.51c1.159 0 1.738 0 2.206.163a3.05 3.05 0 0 1 1.881 1.936C21 4.581 21 5.177 21 6.37v14.004c0 .858-.985 1.314-1.608.744a.946.946 0 0 0-1.284 0l-.483.442a1.657 1.657 0 0 1-2.25 0a1.657 1.657 0 0 0-2.25 0a1.657 1.657 0 0 1-2.25 0a1.657 1.657 0 0 0-2.25 0a1.657 1.657 0 0 1-2.25 0l-.483-.442a.946.946 0 0 0-1.284 0c-.623.57-1.608.114-1.608-.744V6.37c0-1.193 0-1.79.158-2.27c.3-.913.995-1.629 1.881-1.937C5.507 2 6.086 2 7.245 2" opacity="0.5"/><path fill="currentColor" d="M7 6.75a.75.75 0 0 0 0 1.5h.5a.75.75 0 0 0 0-1.5zm3.5 0a.75.75 0 0 0 0 1.5H17a.75.75 0 0 0 0-1.5zM7 10.25a.75.75 0 0 0 0 1.5h.5a.75.75 0 0 0 0-1.5zm3.5 0a.75.75 0 0 0 0 1.5H17a.75.75 0 0 0 0-1.5zM7 13.75a.75.75 0 0 0 0 1.5h.5a.75.75 0 0 0 0-1.5zm3.5 0a.75.75 0 0 0 0 1.5H17a.75.75 0 0 0 0-1.5z"/></svg>
    `,
    label: 'labels.activities',
    routeName: 'preaching.visits.activities',
  },
  /* {
    name: 'cart',
    icon: `
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path fill="currentColor" d="M3.04 2.292a.75.75 0 1 0-.498 1.416l.262.091c.667.235 1.106.39 1.429.549c.303.149.437.27.525.398c.09.132.16.314.2.677c.04.38.041.875.041 1.615V9.64c0 2.942.064 3.912.93 4.826s2.26.914 5.05.914h5.303c1.56 0 2.341 0 2.893-.45s.71-1.214 1.024-2.742l.5-2.425c.347-1.74.52-2.609.077-3.186C20.332 6 18.815 6 17.13 6H6.492a9 9 0 0 0-.044-.738c-.053-.497-.17-.95-.452-1.362c-.284-.416-.662-.682-1.102-.899c-.412-.202-.936-.386-1.553-.603z" opacity="0.5"/><path fill="currentColor" d="M7.5 18a1.5 1.5 0 1 1 0 3a1.5 1.5 0 0 1 0-3m9 0a1.5 1.5 0 1 1 0 3a1.5 1.5 0 0 1 0-3M9.374 8.26a.75.75 0 0 1 .865.615l.528 3.118a.75.75 0 1 1-1.48.25L8.76 9.125a.75.75 0 0 1 .614-.864m5.414.614a.75.75 0 1 1 1.479.25l-.528 3.118a.75.75 0 1 1-1.48-.25z"/></svg>
    `,
    label: 'labels.cart',
  }, */
  /* {
    name: 'account',
    icon: `
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="6" r="4"/><path d="M20 17.5c0 2.485 0 4.5-8 4.5s-8-2.015-8-4.5S7.582 13 12 13s8 2.015 8 4.5Z" opacity="0.5"/></g></svg>
    `,
    label: 'labels.account',
    routeName: 'accounts.guest',
  }, */
]
</script>

<template>
  <PrimeToolbar
    class="app-bottom-bar shadow-none border-0 border-t rounded-none p-0 pb-4 gap-0 bg-white dark:bg-surface-950"
  >
    <template #center>
      <div class="flex justify-between w-screen h-full px-3">
        <router-link
          v-for="item in items"
          :key="item.name"
          :to="item.routeName ? { name: item.routeName } : '#'"
          class="py-1"
        >
          <PrimeButton
            size="small"
            class="py-[0.05rem]"
            :severity="route.name == item.routeName ? 'primary' : 'secondary'"
            text
            :aria-label="item.name"
          >
            <div class="flex flex-col justify-items-center items-center gap-[0.1rem]">
              <span v-html="item.icon"></span>
              <span
                class="text-xs"
                :class="route.name == item.routeName ? 'text-primary' : 'text-secondary'"
                >{{ $t(`${item.label}`) }}</span
              >
            </div>
          </PrimeButton>
        </router-link>
      </div>
    </template>
  </PrimeToolbar>
</template>

<style scoped>
.app-bottom-bar {
  position: fixed;
  width: 100%;
  bottom: 0;
  left: 0;
  z-index: 9;
}
</style>
