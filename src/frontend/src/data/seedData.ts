export type Category =
  | "Plumber"
  | "Electrician"
  | "AC Mechanic"
  | "Painter"
  | "Carpenter"
  | "Cleaner";

export interface Worker {
  id: string;
  name: string;
  phone: string;
  category: Category;
  skills: string[];
  bio: string;
  experienceYears: number;
  isAvailable: boolean;
  isPremium: boolean;
  rating: number;
  reviewCount: number;
  distance: string;
  avatar: string;
  earnings: number;
  completedJobs: number;
}

export interface Review {
  id: string;
  workerId: string;
  customerName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Booking {
  id: string;
  workerId: string;
  workerName: string;
  workerCategory: Category;
  description: string;
  budget: number;
  status: "pending" | "accepted" | "in_progress" | "completed" | "rejected";
  isUrgent: boolean;
  scheduledAt: string;
  createdAt: string;
  reviewLeft?: boolean;
}

export interface ChatMessage {
  id: string;
  bookingId: string;
  senderId: "customer" | "worker";
  text: string;
  time: string;
}

export const CATEGORIES: { label: Category; icon: string; color: string }[] = [
  { label: "Plumber", icon: "🔧", color: "bg-blue-50" },
  { label: "Electrician", icon: "⚡", color: "bg-yellow-50" },
  { label: "AC Mechanic", icon: "❄️", color: "bg-cyan-50" },
  { label: "Painter", icon: "🎨", color: "bg-purple-50" },
  { label: "Carpenter", icon: "🪚", color: "bg-orange-50" },
  { label: "Cleaner", icon: "🧹", color: "bg-green-50" },
];

export const WORKERS: Worker[] = [
  {
    id: "w1",
    name: "Ali Hassan",
    phone: "+923001234567",
    category: "Plumber",
    skills: ["Pipe fitting", "Leak repair", "Drainage", "Water heater"],
    bio: "Experienced plumber with 8 years in residential and commercial plumbing. Fast and reliable service.",
    experienceYears: 8,
    isAvailable: true,
    isPremium: true,
    rating: 4.9,
    reviewCount: 72,
    distance: "1.2 km",
    avatar: "👷",
    earnings: 85000,
    completedJobs: 147,
  },
  {
    id: "w2",
    name: "Bilal Ahmed",
    phone: "+923012345678",
    category: "Electrician",
    skills: ["Wiring", "Panel installation", "Fault finding", "CCTV"],
    bio: "Certified electrician specializing in home wiring and electrical troubleshooting.",
    experienceYears: 6,
    isAvailable: true,
    isPremium: false,
    rating: 4.7,
    reviewCount: 48,
    distance: "2.0 km",
    avatar: "⚡",
    earnings: 62000,
    completedJobs: 98,
  },
  {
    id: "w3",
    name: "Kamran Malik",
    phone: "+923023456789",
    category: "AC Mechanic",
    skills: ["AC installation", "Gas refilling", "Repair", "Maintenance"],
    bio: "AC specialist available 7 days a week. All brands serviced with original spare parts.",
    experienceYears: 5,
    isAvailable: true,
    isPremium: true,
    rating: 4.8,
    reviewCount: 85,
    distance: "0.8 km",
    avatar: "❄️",
    earnings: 74000,
    completedJobs: 132,
  },
  {
    id: "w4",
    name: "Rashid Khan",
    phone: "+923034567890",
    category: "Painter",
    skills: ["Interior painting", "Exterior", "Texture work", "Polish"],
    bio: "Professional painter delivering clean, long-lasting finishes. Reasonable rates.",
    experienceYears: 10,
    isAvailable: false,
    isPremium: false,
    rating: 4.5,
    reviewCount: 36,
    distance: "3.5 km",
    avatar: "🎨",
    earnings: 48000,
    completedJobs: 76,
  },
  {
    id: "w5",
    name: "Usman Tariq",
    phone: "+923045678901",
    category: "Carpenter",
    skills: ["Custom furniture", "Door fitting", "Wardrobes", "Repair"],
    bio: "Skilled carpenter for all your furniture and woodwork needs. Quality guaranteed.",
    experienceYears: 7,
    isAvailable: true,
    isPremium: false,
    rating: 4.6,
    reviewCount: 29,
    distance: "1.8 km",
    avatar: "🪚",
    earnings: 55000,
    completedJobs: 63,
  },
  {
    id: "w6",
    name: "Asif Raza",
    phone: "+923056789012",
    category: "Cleaner",
    skills: [
      "Deep cleaning",
      "Sofa cleaning",
      "Office cleaning",
      "Post-construction",
    ],
    bio: "Thorough and professional cleaning services for homes and offices.",
    experienceYears: 3,
    isAvailable: true,
    isPremium: false,
    rating: 4.4,
    reviewCount: 21,
    distance: "2.5 km",
    avatar: "🧹",
    earnings: 32000,
    completedJobs: 44,
  },
  {
    id: "w7",
    name: "Tariq Hussain",
    phone: "+923067890123",
    category: "Plumber",
    skills: ["Bathroom fitting", "Pipe repair", "Tank installation"],
    bio: "Quick response plumber available for urgent calls anytime.",
    experienceYears: 4,
    isAvailable: true,
    isPremium: false,
    rating: 4.3,
    reviewCount: 18,
    distance: "4.0 km",
    avatar: "🔩",
    earnings: 28000,
    completedJobs: 39,
  },
  {
    id: "w8",
    name: "Naveed Shah",
    phone: "+923078901234",
    category: "Electrician",
    skills: ["Solar installation", "Generator wiring", "LED fitting"],
    bio: "Solar & generator specialist. Eco-friendly solutions for your home.",
    experienceYears: 9,
    isAvailable: false,
    isPremium: true,
    rating: 4.8,
    reviewCount: 54,
    distance: "1.5 km",
    avatar: "🔌",
    earnings: 91000,
    completedJobs: 120,
  },
];

export const REVIEWS: Review[] = [
  {
    id: "r1",
    workerId: "w1",
    customerName: "Sara Khalid",
    rating: 5,
    comment: "Ali fixed our leaking pipe in under an hour. Very professional!",
    date: "2 days ago",
  },
  {
    id: "r2",
    workerId: "w1",
    customerName: "Ahmed Baig",
    rating: 5,
    comment: "Excellent work. Clean and efficient. Will hire again.",
    date: "1 week ago",
  },
  {
    id: "r3",
    workerId: "w1",
    customerName: "Fatima Noor",
    rating: 4,
    comment: "Good service, came on time.",
    date: "2 weeks ago",
  },
  {
    id: "r4",
    workerId: "w3",
    customerName: "Omar Farooq",
    rating: 5,
    comment: "Kamran serviced my 3 ACs brilliantly. Highly recommended!",
    date: "3 days ago",
  },
  {
    id: "r5",
    workerId: "w3",
    customerName: "Zainab Ali",
    rating: 5,
    comment: "Gas refill done quickly. Fair price.",
    date: "5 days ago",
  },
  {
    id: "r6",
    workerId: "w2",
    customerName: "Hassan Rauf",
    rating: 5,
    comment: "Very knowledgeable. Fixed the short circuit same day.",
    date: "1 week ago",
  },
];

export const INITIAL_BOOKINGS: Booking[] = [
  {
    id: "b1",
    workerId: "w3",
    workerName: "Kamran Malik",
    workerCategory: "AC Mechanic",
    description: "AC gas refill and service needed for 2 units",
    budget: 3500,
    status: "accepted",
    isUrgent: false,
    scheduledAt: "Tomorrow, 10:00 AM",
    createdAt: "1 day ago",
  },
  {
    id: "b2",
    workerId: "w1",
    workerName: "Ali Hassan",
    workerCategory: "Plumber",
    description: "Kitchen sink leaking badly, urgent fix required",
    budget: 1500,
    status: "in_progress",
    isUrgent: true,
    scheduledAt: "Today, 3:00 PM",
    createdAt: "3 hours ago",
  },
  {
    id: "b3",
    workerId: "w2",
    workerName: "Bilal Ahmed",
    workerCategory: "Electrician",
    description: "Living room wiring and new socket installation",
    budget: 2000,
    status: "completed",
    isUrgent: false,
    scheduledAt: "Last Monday, 11:00 AM",
    createdAt: "1 week ago",
    reviewLeft: false,
  },
];

export const INITIAL_CHATS: ChatMessage[] = [
  {
    id: "c1",
    bookingId: "b1",
    senderId: "worker",
    text: "Assalam o Alaikum! I have confirmed your booking for tomorrow 10 AM.",
    time: "10:30 AM",
  },
  {
    id: "c2",
    bookingId: "b1",
    senderId: "customer",
    text: "Walaikum Assalam! Please bring the refrigerant gas as well.",
    time: "10:32 AM",
  },
  {
    id: "c3",
    bookingId: "b1",
    senderId: "worker",
    text: "Sure, I will bring everything needed. See you tomorrow!",
    time: "10:33 AM",
  },
];

export const WORKER_JOB_REQUESTS: Booking[] = [
  {
    id: "jreq1",
    workerId: "w1",
    workerName: "Ali Hassan",
    workerCategory: "Plumber",
    description: "Water tap replacement and pipe leak repair in bathroom",
    budget: 1200,
    status: "pending",
    isUrgent: true,
    scheduledAt: "Today ASAP",
    createdAt: "15 minutes ago",
  },
  {
    id: "jreq2",
    workerId: "w1",
    workerName: "Ali Hassan",
    workerCategory: "Plumber",
    description: "New water tank installation on rooftop",
    budget: 3000,
    status: "pending",
    isUrgent: false,
    scheduledAt: "Saturday, 9:00 AM",
    createdAt: "2 hours ago",
  },
];
