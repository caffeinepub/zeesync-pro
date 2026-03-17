# QuickUstaad

## Current State
New project — no existing application files.

## Requested Changes (Diff)

### Add
- **Authentication**: Phone number + OTP login flow (simulated); role selection (Customer / Worker)
- **Customer Features**:
  - Home screen with category browsing (Plumber, Electrician, AC Mechanic, Painter, Carpenter, Cleaner)
  - Location-based worker listing with distance indicator
  - Worker profile pages: skills, experience, ratings, reviews, call/WhatsApp buttons
  - Job request form: description, budget, time slot, urgent toggle
  - Booking management: active and completed jobs tabs
  - Rating and review submission after job completion
  - Smart filtering: available now, top rated
- **Worker Features**:
  - Profile creation: name, skills, service categories, location
  - Availability toggle
  - Incoming job request notifications (accept/reject)
  - Worker dashboard: jobs count, earnings, ratings overview
- **Advanced Features**:
  - Urgent job option with extra charge indicator
  - In-app chat UI per booking
  - Push notification banners (simulated)
- **Monetization UI**:
  - Commission indicator on job cards
  - Premium subscription badge for workers
- **UI**: Blue and white theme, mobile-first, bottom navigation, clean cards
- **Footer**: "Developed by Mr Zeeshan Nisar" on all screens

### Modify
- N/A (new project)

### Remove
- N/A (new project)

## Implementation Plan
1. Backend: Worker profiles, job requests, bookings, ratings/reviews, chat messages, availability state
2. Select: authorization, blob-storage
3. Frontend: Mobile-first React app with bottom nav, all screens listed above, blue/white theme
