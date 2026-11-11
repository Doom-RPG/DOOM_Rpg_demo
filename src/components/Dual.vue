<script setup lang="ts">
import type { Component } from 'vue'
import { useIsMobile } from '@/lib/viewport'

defineProps<{ desktop: Component; mobile: Component }>()
const isMobile = useIsMobile()
</script>

<template>
  <component :is="isMobile ? mobile : desktop" />
</template>
