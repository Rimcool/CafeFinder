<<<<<<< HEAD
# CafeFinder - Mobile Application

☕ A vintage-styled mobile app for discovering nearby cafes, built with Expo (React Native), Firebase, and Google Places API.

## Overview

CafeFinder is a cross-platform mobile application that helps users discover cafes near their current location. The app features a classic 1990s coffee house aesthetic with warm parchment tones, serif typography, and hand-drawn ornamental details.

## Features

### Core Functionality
- **User Authentication**: Secure email/password registration and login via Firebase Authentication
- **Location-Based Discovery**: Automatic GPS location detection to find nearby cafes
- **Interactive Map**: Vintage-styled map with cafe pins showing open/closed status
- **Cafe Exploration**: Scrollable list with search and filter capabilities
- **Cafe Details**: Comprehensive information including photos, ratings, hours, and contact info
- **Favorites Management**: Save and organize favorite cafes in the cloud via Firebase Firestore
- **User Profile**: View account information and manage settings

### Technical Highlights
- **Serverless Architecture**: Built entirely with Firebase services (Auth, Firestore)
- **Real-time Data**: Live updates and synchronization across devices
- **Offline Support**: Graceful handling of network connectivity issues
- **Vintage UI Design**: Consistent 1990s coffee house aesthetic throughout
- **Cross-Platform**: Single codebase for iOS and Android via Expo

## Tech Stack

### Frontend
- **Framework**: Expo SDK 50+ / React Native 0.73+
- **Navigation**: Expo Router (file-based routing)
- **State Management**: React Context API + useState/useEffect hooks
- **UI Styling**: NativeWind (Tailwind CSS for React Native)
- **Maps**: react-native-maps with Google Maps integration
- **Location**: expo-location for GPS functionality

### Backend & Services
- **Authentication**: Firebase Authentication (email/password)
- **Database**: Firebase Firestore (NoSQL cloud database)
- **API**: Google Places API (New) for cafe data
- **Hosting**: Serverless - no custom backend required

### Development Tools
- **TypeScript**: Full type safety and development experience
- **ESLint**: Code quality and consistency
- **Environment Variables**: Secure API key management

## Project Structure

```
cafefinder/
├── app/                          # Expo application structure
│   ├── _layout.tsx              # Root layout with auth guard
│   ├── (tabs)/                  # Bottom tab navigation
│   │   ├── _layout.tsx          # Tab navigator setup
│   │   ├── index.tsx            # Map screen (TAB 1)
│   │   ├── explore.tsx          # List view with search (TAB 2)
│   │   ├── favorites.tsx        # Saved cafes list (TAB 3)
│   │   └── profile.tsx          # User profile (TAB 4)
│   ├── auth/                    # Authentication screens
│   │   ├── login.tsx            # Sign-in form
│   │   └── signup.tsx           # Registration form
│   └── cafe/                    # Dynamic routes
│       └── [id].tsx             # Cafe detail page
├── lib/                         # Business logic modules
│   ├── auth.ts                  # Firebase auth helpers
│   ├── favorites.ts             # Firestore CRUD for favorites
│   ├── firebase.ts              # Firebase initialization
│   └── places.ts                # Google Places API calls
├── context/                     # React context providers
│   └── AuthContext.tsx          # Authentication state management
├── constants/                   # Design system
│   └── theme.ts                 # Colors, typography, spacing
├── components/                  # Reusable UI components
└── assets/                      # App icons and images
```

## Installation & Setup

### Prerequisites
- Node.js (v18 or higher)
- Expo CLI
- Google Cloud account with Places API enabled
- Firebase project with Authentication and Firestore enabled

### 1. Clone and Install Dependencies
```bash
git clone <repository-url>
cd cafefinder
npm install
```

### 2. Environment Configuration
Create a `.env` file in the project root with the following variables:

```env
# Firebase Configuration
EXPO_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
EXPO_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abc123

# Google Places API
EXPO_PUBLIC_GOOGLE_PLACES_KEY=your_google_places_api_key
```

**Important**: Add `.env` to your `.gitignore` file to prevent API keys from being committed to version control.

### 3. Firebase Setup
1. Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
2. Enable Email/Password authentication under Authentication → Sign-in method
3. Create a Firestore database and start in test mode (switch to production rules before launch)
4. Register your web app and copy the firebaseConfig object
5. Paste the config values into your `.env` file

### 4. Google Cloud Setup
1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create or select your project
3. Enable the Places API (New)
4. Create an API key and restrict it to your app
5. Add the key to your `.env` file as `EXPO_PUBLIC_GOOGLE_PLACES_KEY`
6. Enable billing on your Google Cloud project

### 5. Deploy Firestore Security Rules
```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login and initialize
firebase login
firebase init firestore

# Deploy rules
firebase deploy --only firestore:rules
```

### 6. Run the Application
```bash
# Start development server
npx expo start

# Run on iOS simulator
npx expo start --ios

# Run on Android emulator
npx expo start --android
```

## Usage

1. **Sign Up/Sign In**: Create an account or sign in with existing credentials
2. **Discover Cafes**: The app automatically detects your location and shows nearby cafes
3. **Explore Options**: Use the bottom tabs to switch between Map, Explore, Favorites, and Profile
4. **Save Favorites**: Tap the heart icon on any cafe to save it to your favorites list
5. **View Details**: Tap on any cafe to see comprehensive information including photos, hours, and contact details

## Security Features

### API Key Protection
- All API keys stored in environment variables
- `.env` file excluded from version control
- Google API key restrictions (Android/iOS app restrictions)

### Firebase Security
- Authentication required for all protected routes
- Firestore security rules enforce data ownership
- Users can only access their own favorites
- HTTPS-only communication enforced

### Data Validation
- Input validation on all forms
- Firebase error code mapping to user-friendly messages
- Graceful error handling for network failures

## Performance Optimizations

### Caching Strategy
- Component state caching for API responses
- React Native image component caching for photos
- Minimal re-renders through proper state management

### Error Handling
- Comprehensive error boundaries
- User-friendly error messages
- Offline state detection and handling
- Retry mechanisms for failed API calls

### User Experience
- Loading indicators for all async operations
- Skeleton screens during data fetching
- Empty states with helpful guidance
- Smooth navigation transitions

## Design System

### Color Palette
- **Parchment** (#F5EBD2): Primary background, aged paper feel
- **Espresso** (#28180C): Headers, navigation, primary text
- **Brick Red** (#A03C14): CTAs, active states, icons
- **Mustard** (#C88C28): Stars, ornaments, highlights
- **Taupe** (#786446): Secondary text, placeholders, borders

### Typography
- **Georgia Serif**: Display and body text for vintage feel
- **Liberation Mono**: Labels and badges for typewriter aesthetic
- **Courier New**: Code snippets and technical text

### UI Patterns
- Double-border boxes with walnut-brown borders
- Ornament dividers: `───── ◈ ☕ ◈ ─────`
- Vintage status badges with clear open/closed indicators
- Consistent card-based layout throughout

## API Integration

### Google Places API
- **Nearby Search**: `/nearbysearch/json` for cafe discovery
- **Place Details**: `/details/json` for comprehensive cafe information
- **Photo URLs**: Direct CDN links for cafe images
- **Rate Limiting**: Client-side caching to minimize API calls

### Firebase Services
- **Authentication**: Email/password provider with session persistence
- **Firestore**: Real-time database for favorites with offline support
- **Security Rules**: Row-level security ensuring data privacy

## Testing

The application includes comprehensive error handling and edge case management:

- **Network Failures**: Graceful degradation with retry options
- **Permission Denial**: Clear guidance for enabling location services
- **Authentication Errors**: User-friendly error messages and recovery
- **Empty States**: Helpful guidance when no data is available
- **Form Validation**: Real-time validation with clear feedback

## Future Enhancements

Potential features for future versions:
- Social features (follow friends, see their favorites)
- User reviews and ratings within the app
- Google Sign-In or Apple Sign-In integration
- Push notifications for cafe promotions
- Offline mode with cached cafe data
- Admin dashboard for cafe owners

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes with proper TypeScript types
4. Test thoroughly on both iOS and Android
5. Submit a pull request with a clear description

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Check the troubleshooting section in the backend documentation
- Review the error handling patterns in the code
- Ensure all API keys are properly configured
- Verify Firebase project setup and security rules

---

**"Good design, like good coffee, is best experienced slowly."**
=======
# CafeFinder
>>>>>>> 3262c3eb4e3ecc182dde594f0809845cdccc5c7c
