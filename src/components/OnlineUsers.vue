<template>
  <div class="online-users">
    <h3 class="text-lg font-medium mb-2">Online Users</h3>
    <div v-if="Object.keys(onlineUsers).length === 0" class="text-sm text-gray-500">
      No users online
    </div>
    <ul v-else class="space-y-2">
      <li v-for="(user, id) in onlineUsers" :key="id" class="flex items-center">
        <span class="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
        <span class="text-sm">{{ user.displayName }}</span>
        <span v-if="user.isGuest" class="text-xs ml-1 text-gray-500">(Guest)</span>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { onMounted, computed } from 'vue';
import { usePresenceStore } from '../stores/presence';

const presenceStore = usePresenceStore();
const onlineUsers = computed(() => presenceStore.onlineUsers);

onMounted(() => {
  presenceStore.initPresence();
});
</script>

<style scoped>
.online-users {
  padding: 1rem;
  background-color: var(--surface);
  border-radius: 0.5rem;
  border: 1px solid var(--border);
}
</style>