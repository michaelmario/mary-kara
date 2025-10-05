# Karaoke App - Social Music Experience

A modern, feature-rich karaoke application built with Vue 3, TypeScript, and Firebase that allows users to create and join virtual karaoke rooms, share music, and interact with other users in real-time.

![Karaoke App](app-flow-diagram.png)

## 🎵 About

Karaoke App is a web-based platform that transforms the traditional karaoke experience into a social, interactive online activity. Users can create personalized rooms, build playlists, and enjoy music with friends regardless of their physical location.

## ✨ Key Features

- **Virtual Karaoke Rooms**: Create and join private or public rooms
- **Real-time Chat**: Communicate with other participants in real-time
- **Song Voting System**: Vote for songs in the queue with automatic sorting
- **Advanced Song Search**: Filter by artist, genre, and more
- **Music Visualization**: Dynamic audio visualizers enhance the music experience
- **User Profiles**: Customize your profile and track your activity
- **Multi-language Support**: Available in English and French
- **Dark/Light Theme**: Choose your preferred visual experience
- **PWA Support**: Use the app offline with Progressive Web App capabilities
- **GDPR Compliant**: Comprehensive privacy controls and data protection

## 🚀 Getting Started

### Prerequisites

- Node.js (v14 or later)
- npm or yarn
- Firebase account (for backend services)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/karaoke-app.git
   cd karaoke-app
   ```

2. Install dependencies:
   ```bash
   npm install
   # or
   yarn install
   ```

3. Configure Firebase:
   - Create a Firebase project at [Firebase Console](https://console.firebase.google.com/)
   - Enable Authentication, Firestore, and Storage services
   - Add your Firebase configuration to `src/firebase/config.ts`
   - Ensure your domain is authorized in Firebase Authentication settings

4. Start the development server:
   ```bash
   npm run dev
   # or
   yarn dev
   ```

## 🔧 Usage

1. **Create an Account**: Sign up using email or Google authentication
2. **Create a Room**: Start your own karaoke session with custom settings
3. **Join a Room**: Enter an existing room using the room ID or from the public list
4. **Add Songs**: Search for songs and add them to the room's playlist
5. **Vote for Songs**: Upvote your favorite songs to move them up in the queue
6. **Enjoy the Experience**: Sing along, chat with others, and have fun!

## 🛠️ Technologies

- **Frontend**: Vue 3, TypeScript, Vite, Tailwind CSS
- **State Management**: Pinia
- **Backend**: Firebase (Authentication, Firestore, Storage)
- **Internationalization**: Vue I18n
- **PWA**: Vite PWA plugin
- **Testing**: Vitest

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

Built with ❤️ using Vue 3 + TypeScript + Vite
