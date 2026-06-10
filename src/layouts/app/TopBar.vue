<script setup lang="ts">
import PrimeToolbar from 'primevue/toolbar'
</script>
<template>
  <PrimeToolbar class="py-0 px-4 md:px-[3rem] border-0 border-b rounded-none">
    <template #start>
      <div class="logo">
        <router-link to="/">
          <span class="font-bold text-xl text-primary">JW Aide</span>
        </router-link>
      </div>
    </template>

    <template #center>
      <div class="flex gap-2">
        <!-- DASHBOARD -->
        <router-link
          :to="'/'"
          exactActiveClass="border-b border-primary !text-primary"
          class="hidden md:flex py-2"
        >
          <PrimeButton text plain>
            <div class="w-full flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M2 17.5A4.5 4.5 0 0 1 6.5 13h2.7c.63 0 .945 0 1.186.123c.211.107.384.28.491.491c.123.24.123.556.123 1.186v2.7a4.5 4.5 0 1 1-9 0m11-11a4.5 4.5 0 1 1 4.5 4.5h-3.214c-.15 0-.224 0-.287-.007a1.125 1.125 0 0 1-.992-.992C13 9.938 13 9.864 13 9.714z"
                />
                <path
                  fill="currentColor"
                  d="M2 6.5a4.5 4.5 0 0 1 9 0v3c0 .349 0 .523-.038.666a1.13 1.13 0 0 1-.796.796C10.023 11 9.85 11 9.5 11h-3A4.5 4.5 0 0 1 2 6.5m11 8c0-.349 0-.523.038-.666c.104-.388.408-.692.796-.796c.143-.038.317-.038.666-.038h3a4.5 4.5 0 1 1-4.5 4.5z"
                  opacity="0.5"
                />
              </svg>

              <span>{{ $t('labels.dashboard') }}</span>
            </div>
          </PrimeButton>
        </router-link>

        <router-link
          :to="'/congregation/publishers'"
          exactActiveClass="border-b border-primary !text-primary"
          class="hidden md:flex py-2"
        >
          <PrimeButton text plain>
            <div class="w-full flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
                <path fill="currentColor" d="M15.5 7.5a3.5 3.5 0 1 1-7 0a3.5 3.5 0 0 1 7 0" />
                <path
                  fill="currentColor"
                  d="M19.5 7.5a2.5 2.5 0 1 1-5 0a2.5 2.5 0 0 1 5 0m-15 0a2.5 2.5 0 1 0 5 0a2.5 2.5 0 0 0-5 0"
                  opacity="0.4"
                />
                <path
                  fill="currentColor"
                  d="M18 16.5c0 1.933-2.686 3.5-6 3.5s-6-1.567-6-3.5S8.686 13 12 13s6 1.567 6 3.5"
                />
                <path
                  fill="currentColor"
                  d="M22 16.5c0 1.38-1.79 2.5-4 2.5s-4-1.12-4-2.5s1.79-2.5 4-2.5s4 1.12 4 2.5m-20 0C2 17.88 3.79 19 6 19s4-1.12 4-2.5S8.21 14 6 14s-4 1.12-4 2.5"
                  opacity="0.4"
                />
              </svg>

              <span>{{ $t('labels.publisher', 2) }}</span>
            </div>
          </PrimeButton>
        </router-link>

        <router-link
          :to="'/preaching/contacts'"
          exactActiveClass="border-b border-primary !text-primary"
          class="hidden md:flex py-2"
        >
          <PrimeButton text plain>
            <div class="w-full flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
                <path fill="currentColor" d="M15.5 7.5a3.5 3.5 0 1 1-7 0a3.5 3.5 0 0 1 7 0" />
                <path
                  fill="currentColor"
                  d="M19.5 7.5a2.5 2.5 0 1 1-5 0a2.5 2.5 0 0 1 5 0m-15 0a2.5 2.5 0 1 0 5 0a2.5 2.5 0 0 0-5 0"
                  opacity="0.4"
                />
                <path
                  fill="currentColor"
                  d="M18 16.5c0 1.933-2.686 3.5-6 3.5s-6-1.567-6-3.5S8.686 13 12 13s6 1.567 6 3.5"
                />
                <path
                  fill="currentColor"
                  d="M22 16.5c0 1.38-1.79 2.5-4 2.5s-4-1.12-4-2.5s1.79-2.5 4-2.5s4 1.12 4 2.5m-20 0C2 17.88 3.79 19 6 19s4-1.12 4-2.5S8.21 14 6 14s-4 1.12-4 2.5"
                  opacity="0.4"
                />
              </svg>

              <span>{{ $t('labels.contacts') }}</span>
            </div>
          </PrimeButton>
        </router-link>

        <router-link
          :to="'/preaching/visits'"
          exactActiveClass="border-b border-primary !text-primary"
          class="hidden md:flex py-2"
        >
          <PrimeButton text plain>
            <div class="w-full flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M9.052 4.5C9 5.078 9 5.804 9 6.722v10.556c0 .918 0 1.644.052 2.222H8c-2.357 0-3.536 0-4.268-.732C3 18.035 3 16.857 3 14.5v-5c0-2.357 0-3.536.732-4.268S5.643 4.5 8 4.5z"
                  opacity="0.5"
                />
                <path
                  fill="currentColor"
                  fill-rule="evenodd"
                  d="M9.707 2.409C9 3.036 9 4.183 9 6.476v11.048c0 2.293 0 3.44.707 4.067s1.788.439 3.95.062l2.33-.406c2.394-.418 3.591-.627 4.302-1.505c.711-.879.711-2.149.711-4.69V8.948c0-2.54 0-3.81-.71-4.689c-.712-.878-1.91-1.087-4.304-1.504l-2.328-.407c-2.162-.377-3.243-.565-3.95.062m3.043 8.545c0-.434-.336-.785-.75-.785s-.75.351-.75.784v2.094c0 .433.336.784.75.784s.75-.351.75-.784z"
                  clip-rule="evenodd"
                />
              </svg>

              <span>{{ $t('labels.visits') }}</span>
            </div>
          </PrimeButton>
        </router-link>
      </div>
    </template>
  </PrimeToolbar>
</template>
