<template>
  <div class="social-share">
    <button @click="toggleShareMenu" class="share-button">
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="18" cy="5" r="3"></circle>
        <circle cx="6" cy="12" r="3"></circle>
        <circle cx="18" cy="19" r="3"></circle>
        <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line>
        <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>
      </svg>
      <span>Share</span>
    </button>
    
    <div v-if="isShareMenuOpen" class="share-menu">
      <div class="share-header">
        <h3>Share {{ itemType }}</h3>
        <button @click="toggleShareMenu" class="close-button">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
      
      <div class="share-content">
        <div class="share-link">
          <input type="text" :value="shareUrl" readonly ref="linkInput" />
          <button @click="copyLink" class="copy-button">
            <span v-if="!copied">Copy</span>
            <span v-else>Copied!</span>
          </button>
        </div>
        
        <div class="share-platforms">
          <button @click="shareOnPlatform('facebook')" class="platform-button facebook">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <path d="M18.77 7.46H14.5v-1.9c0-.9.6-1.1 1-1.1h3V.5h-4.33C10.24.5 9.5 3.44 9.5 5.32v2.15h-3v4h3v12h5v-12h3.85l.42-4z"/>
            </svg>
          </button>
          
          <button @click="shareOnPlatform('twitter')" class="platform-button twitter">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <path d="M23.44 4.83c-.8.37-1.5.38-2.22.02.93-.56.98-.96 1.32-2.02-.88.52-1.86.9-2.9 1.1-.82-.88-2-1.43-3.3-1.43-2.5 0-4.55 2.04-4.55 4.54 0 .36.03.7.1 1.04-3.77-.2-7.12-2-9.36-4.75-.4.67-.6 1.45-.6 2.3 0 1.56.8 2.95 2 3.77-.74-.03-1.44-.23-2.05-.57v.06c0 2.2 1.56 4.03 3.64 4.44-.67.2-1.37.2-2.06.08.58 1.8 2.26 3.12 4.25 3.16C5.78 18.1 3.37 18.74 1 18.46c2 1.3 4.4 2.04 6.97 2.04 8.35 0 12.92-6.92 12.92-12.93 0-.2 0-.4-.02-.6.9-.63 1.96-1.22 2.56-2.14z"/>
            </svg>
          </button>
          
          <button @click="shareOnPlatform('whatsapp')" class="platform-button whatsapp">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.498 14.382c-.301-.15-1.767-.867-2.04-.966-.273-.101-.473-.15-.673.15-.197.295-.771.964-.944 1.162-.175.195-.349.21-.646.075-.3-.15-1.263-.465-2.403-1.485-.888-.795-1.484-1.77-1.66-2.07-.174-.3-.019-.465.13-.615.136-.135.301-.345.451-.523.146-.181.194-.301.297-.496.1-.21.049-.375-.025-.524-.075-.15-.672-1.62-.922-2.206-.24-.584-.487-.51-.672-.51-.172-.015-.371-.015-.571-.015-.2 0-.523.074-.797.359-.273.3-1.045 1.02-1.045 2.475s1.07 2.865 1.219 3.075c.149.195 2.105 3.195 5.1 4.485.714.3 1.27.48 1.704.629.714.227 1.365.195 1.88.121.574-.091 1.767-.721 2.016-1.426.255-.705.255-1.29.18-1.425-.074-.135-.27-.21-.57-.345m-5.446 7.443h-.016c-1.77 0-3.524-.48-5.055-1.38l-.36-.214-3.75.975 1.005-3.645-.239-.375c-.99-1.576-1.516-3.391-1.516-5.26 0-5.445 4.455-9.885 9.942-9.885 2.654 0 5.145 1.035 7.021 2.91 1.875 1.859 2.909 4.35 2.909 6.99-.004 5.444-4.46 9.885-9.935 9.885M20.52 3.449C18.24 1.245 15.24 0 12.045 0 5.463 0 .104 5.334.101 11.893c0 2.096.549 4.14 1.595 5.945L0 24l6.335-1.652c1.746.943 3.71 1.444 5.71 1.447h.006c6.585 0 11.946-5.336 11.949-11.896 0-3.176-1.24-6.165-3.495-8.411"/>
            </svg>
          </button>
          
          <button @click="shareOnPlatform('email')" class="platform-button email">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
              <polyline points="22,6 12,13 2,6"></polyline>
            </svg>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';

// Props
const props = defineProps({
  itemType: {
    type: String,
    default: 'item',
    validator: (value: string) => ['song', 'playlist', 'room', 'event', 'item'].includes(value)
  },
  itemId: {
    type: String,
    required: true
  },
  itemName: {
    type: String,
    default: ''
  },
  customUrl: {
    type: String,
    default: ''
  }
});

// State
const isShareMenuOpen = ref(false);
const copied = ref(false);
const linkInput = ref<HTMLInputElement | null>(null);

// Computed
const shareUrl = computed(() => {
  if (props.customUrl) return props.customUrl;
  
  const baseUrl = window.location.origin;
  let path = '';
  
  switch (props.itemType) {
    case 'song':
      path = `/library?song=${props.itemId}`;
      break;
    case 'playlist':
      path = `/playlists/${props.itemId}`;
      break;
    case 'room':
      path = `/rooms/${props.itemId}`;
      break;
    case 'event':
      path = `/events/${props.itemId}`;
      break;
    default:
      path = window.location.pathname;
  }
  
  return `${baseUrl}${path}`;
});

// Methods
const toggleShareMenu = () => {
  isShareMenuOpen.value = !isShareMenuOpen.value;
  copied.value = false;
};

const copyLink = () => {
  if (linkInput.value) {
    linkInput.value.select();
    document.execCommand('copy');
    copied.value = true;
    
    // Reset copied state after 2 seconds
    setTimeout(() => {
      copied.value = false;
    }, 2000);
  }
};

const shareOnPlatform = (platform: string) => {
  const title = encodeURIComponent(`Check out this ${props.itemType}: ${props.itemName}`);
  let shareLink = '';
  const url = encodeURIComponent(window.location.href);
  
  switch (platform) {
    case 'facebook':
      shareLink = `https://www.facebook.com/sharer/sharer.php?u=${url}`;
      break;
    case 'twitter':
      shareLink = `https://twitter.com/intent/tweet?url=${url}&text=${title}`;
      break;
    case 'whatsapp':
      shareLink = `https://api.whatsapp.com/send?text=${title}%20${url}`;
      break;
    case 'email':
      shareLink = `mailto:?subject=${title}&body=Check out this link: ${url}`;
      break;
  }
  
  if (shareLink) {
    window.open(shareLink, '_blank');
  }
};
</script>

<style scoped>
.social-share {
  position: relative;
  display: inline-block;
}

.share-button {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background-color: var(--primary);
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.share-button:hover {
  background-color: var(--accent);
}

.share-menu {
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: 0.5rem;
  width: 300px;
  background-color: var(--surface);
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 100;
  border: 1px solid var(--border);
}

.share-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid var(--border);
}

.share-header h3 {
  margin: 0;
  font-size: 1rem;
}

.close-button {
  background: none;
  border: none;
  cursor: pointer;
  color: var(--text);
}

.share-content {
  padding: 1rem;
}

.share-link {
  display: flex;
  margin-bottom: 1rem;
}

.share-link input {
  flex: 1;
  padding: 0.5rem;
  border: 1px solid var(--border);
  border-radius: 4px 0 0 4px;
  background-color: var(--background);
  color: var(--text);
}

.copy-button {
  padding: 0.5rem 1rem;
  background-color: var(--primary);
  color: white;
  border: none;
  border-radius: 0 4px 4px 0;
  cursor: pointer;
}

.share-platforms {
  display: flex;
  justify-content: space-between;
}

.platform-button {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.2s;
}

.platform-button:hover {
  transform: scale(1.1);
}

.facebook {
  background-color: #1877f2;
  color: white;
}

.twitter {
  background-color: #1da1f2;
  color: white;
}

.whatsapp {
  background-color: #25d366;
  color: white;
}

.email {
  background-color: #ea4335;
  color: white;
}
</style>