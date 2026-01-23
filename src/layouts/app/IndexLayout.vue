<script setup lang="ts">
import MobileTopBar from '@/layouts/app/mobile/TopBar.vue'
import TopBar from '@/layouts/app/TopBar.vue'
import BottomBar from './mobile/BottomBar.vue'
</script>

<template>
  <div class="min-h-screen flex flex-col">
    <!-- <NikkToast /> -->

    <TopBar class="hidden md:flex" />
    <MobileTopBar class="md:hidden" />

    <div class="flex flex-grow">
      <main class="flex-grow max-w-screen pb-[100vh] md:pb-32 overflow-x-hidden">
        <router-view />
      </main>
    </div>

    <BottomBar class="md:hidden" />
  </div>
</template>

<style scoped></style>
