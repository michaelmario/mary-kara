# Karaoke Eternal - Blueprint

## Overview
A modern, web-based karaoke application built with Firebase that supports multiple media formats and provides an engaging party experience.

## Tech Stack

### Core Platform
- **Frontend**: React/Vue.js (TBD) + TypeScript
- **Backend**: Firebase Ecosystem
- **Media Processing**: WebGL 2, Web Audio API
- **Styling**: Tailwind CSS + responsive design

### Firebase Services
- **Authentication**: Firebase Auth
- **Hosting**: Firebase Hosting
- **Database**: Firestore
- **Storage**: Firebase Storage
- **Functions**: Cloud Functions (if needed)

## Feature Specifications

### 🎵 Media Support
```
MP3+G files with embedded CDG graphics
MP4 video files
WebGL 2 visualizations (Winamp/MilkDrop style)
ReplayGain tag support for volume normalization
```

### 🎤 Player Features
- High-performance music player
- Real-time visualization rendering
- Volume normalization across tracks
- No microphone integration (external audio setup)
- Mobile-optimized interface

### 🏠 Room System
```
Multiple simultaneous karaoke rooms
Password-protected room option
Dynamic queue management
Real-time synchronization
```

### 🎯 User Experience
- Fast loading on mobile browsers
- "Karaoke conditions" optimized (low light visibility)
- No ads or telemetry
- Intuitive queue system

## Architecture

### Frontend Structure
```
src/
├── components/
│   ├── player/
│   │   ├── AudioVisualizer.jsx (WebGL 2)
│   │   ├── MediaPlayer.jsx
│   │   └── LyricsDisplay.jsx
│   ├── rooms/
│   │   ├── RoomList.jsx
│   │   ├── RoomLobby.jsx
│   │   └── QueueManager.jsx
│   ├── auth/
│   │   └── AuthGuard.jsx
│   └── ui/
│       └── ResponsiveLayout.jsx
├── hooks/
│   ├── useFirestore.js
│   ├── useStorage.js
│   └── useAudio.js
├── utils/
│   ├── audio-processing.js
│   └── replaygain.js
└── services/
    ├── firebase.js
    └── media-service.js
```

### Firebase Schema

#### Firestore Collections
```javascript
// Users collection
users/{userId} {
  displayName: string,
  avatar: string, // URL to storage
  joinedAt: timestamp,
  preferences: {
    defaultVolume: number,
    theme: string
  }
}

// Rooms collection
rooms/{roomId} {
  name: string,
  hostId: string, // reference to users
  password: string | null,
  settings: {
    maxQueueLength: number,
    allowDuplicates: boolean,
    autoAdvance: boolean
  },
  createdAt: timestamp,
  isActive: boolean
}

// Queue collection (subcollection of rooms)
rooms/{roomId}/queue/{songId} {
  userId: string, // reference to users
  song: {
    title: string,
    artist: string,
    duration: number,
    filePath: string, // storage reference
    mediaType: 'mp3+g' | 'mp4'
  },
  addedAt: timestamp,
  status: 'waiting' | 'playing' | 'completed',
  position: number
}

// Songs metadata collection
songs/{songId} {
  title: string,
  artist: string,
  album: string,
  duration: number,
  filePath: string,
  mediaType: 'mp3+g' | 'mp4',
  replayGain: number, // in dB
  tags: string[],
  uploaderId: string
}
```

### Storage Structure
```
storage/
├── songs/
│   ├── mp3+g/
│   │   ├── {songId}.mp3
│   │   └── {songId}.cdg
│   └── mp4/
│       └── {songId}.mp4
└── avatars/
    └── {userId}.jpg
```

## Core Components

### 1. Media Player Engine
- **WebGL 2 Visualizer**: MilkDrop-style particle systems
- **Audio Context**: Web Audio API for processing
- **ReplayGain**: Automatic volume normalization
- **Format Support**: MP3+G decoder, MP4 video player

### 2. Room Management
- Real-time Firestore listeners
- Password protection system
- Host controls and moderation
- Dynamic queue reordering

### 3. Authentication Flow
- Firebase Auth integration
- Anonymous sessions for guests
- Social login options (Google, etc.)

## Implementation Phases

### Phase 1: Foundation
- [ ] Firebase project setup
- [ ] Basic React app structure
- [ ] Firebase Auth integration
- [ ] Simple media player (MP4 only)

### Phase 2: Core Features
- [ ] MP3+G support with CDG rendering
- [ ] WebGL 2 visualizations
- [ ] Room creation/joining
- [ ] Basic queue system

### Phase 3: Enhanced Experience
- [ ] ReplayGain implementation
- [ ] Dynamic queue management
- [ ] Mobile optimization
- [ ] Password-protected rooms

### Phase 4: Polish
- [ ] Performance optimization
- [ ] Offline support (PWA)
- [ ] Advanced visualization presets
- [ ] Comprehensive testing

## Performance Considerations

### Media Loading
- Lazy loading of large media files
- Progressive quality enhancement
- CDN distribution via Firebase Hosting

### Real-time Updates
- Efficient Firestore query patterns
- Debounced room updates
- Optimized re-renders

### Mobile Optimization
- Touch-friendly interface
- Battery-efficient visualizations
- Offline-capable PWA

## Security Rules

### Firestore Rules
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can read/write their own user doc
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Room access control
    match /rooms/{roomId} {
      allow read: if resource.data.password == null || 
        request.auth != null;
      allow write: if request.auth != null && 
        request.auth.uid == resource.data.hostId;
    }
    
    // Queue management
    match /rooms/{roomId}/queue/{songId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow delete: if request.auth != null && 
        (request.auth.uid == resource.data.userId || 
         request.auth.uid == get(/databases/$(database)/documents/rooms/$(roomId)).data.hostId);
    }
  }
}
```

### Storage Rules
```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // Song files are readable by authenticated users
    match /songs/{allPaths=**} {
      allow read: if request.auth != null;
      allow write: false; // Managed via Cloud Functions
    }
    
    // User avatars
    match /avatars/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

## Deployment

### Firebase Configuration
```javascript
// firebase.json
{
  "hosting": {
    "public": "build",
    "ignore": ["firebase.json", "**/.*", "**/node_modules/**"],
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ],
    "headers": [
      {
        "source": "**/*.@(mp3|mp4|cdg)",
        "headers": [
          {
            "key": "Cache-Control",
            "value": "max-age=31536000"
          }
        ]
      }
    ]
  }
}
```

## Success Metrics
- Sub-3 second initial load time
- Smooth 60fps visualizations on mid-range devices
- Support for 50+ concurrent rooms
- <100ms queue update latency

This blueprint provides a comprehensive foundation for building Karaoke Eternal while leveraging Firebase's scalable infrastructure for real-time features and media hosting.