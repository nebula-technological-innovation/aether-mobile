# Aether Chat Mobile App - Agent Guidelines

## Overview
AI chat mobile application for iOS and Android platforms. React Native app with advanced AI conversation capabilities.

## Platform Support
- **iOS**: 15.0+ (iPhone/iPad)
- **Android**: 10.0+ (API 29+)
- **Architecture**: ARM64, x86_64 (simulator)

## Tech Stack
- **Framework**: React Native 0.73+
- **Language**: TypeScript
- **Navigation**: React Navigation 7.x
- **State Management**: Zustand
- **Styling**: NativeWind (Tailwind for React Native)
- **AI Integration**: OpenClaw Gateway REST API

## Development Commands
```bash
cd apps/mobile/aether-chat
npm install

# Development
npm run ios        # iOS simulator
npm run android    # Android emulator

# Build
npm run build:ios    # Build iOS app
npm run build:android # Build Android app (Gradle)

# Testing  
npm run test        # Run all tests
npm run lint        # Lint code
```

## Build Tools
- **iOS**: Xcode 15+, CocoaPods
- **Android**: Android Studio, Gradle 8+
- **Code Signing**: Automatic provisioning profiles

## App Store Deployment
```bash
# iOS App Store
fastlane ios beta    # TestFlight deployment
fastlane ios release # App Store deployment

# Android Play Store  
fastlane android beta    # Internal testing
fastlane android release # Production release
```

## Key Features
- **Real-time Chat**: WebSocket-based messaging
- **AI Models**: Access to all Aether models via OpenClaw
- **File Sharing**: Image and document sharing
- **Voice Input**: Speech-to-text integration
- **Multimodal**: Support for images and files
- **Offline Support**: Cached conversations

## API Integration
- **Base URL**: OpenClaw Gateway (http://localhost:8090)
- **Authentication**: JWT tokens
- **Real-time**: Socket.io for live updates
- **File Upload**: Multipart form data

## Performance Targets
- App launch: < 1.5 seconds
- Message send: < 200ms
- AI response: < 1 second
- Memory: < 100MB baseline

## App Store Requirements
- **Privacy**: Full privacy manifest compliance
- **Performance**: 60fps smooth scrolling
- **Battery**: < 1% battery per hour background
- **Storage**: < 50MB app size

## Available Skills
- `mobile-developer` - React Native expertise
- `security-expert` - Mobile security best practices
- `testing-expert` - Mobile testing frameworks

## Available MCPs
- `fetch` - API communication
- `stripe` - In-app purchases
- `github` - Code management

## Monetization
- **Freemium**: Basic features free
- **Pro Subscription**: $9.99/month
- **Enterprise**: Custom pricing
- **In-app Purchases**: Additional AI models

## Roadmap Alignment
- 100k+ downloads in first year
- 4.8+ star rating on app stores
- $50k+ monthly mobile revenue
- Top 100 Productivity apps rank